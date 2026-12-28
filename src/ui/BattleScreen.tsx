import {useEffect,useLayoutEffect,useRef,useState,type PointerEvent as ReactPointer,type CSSProperties} from 'react'
import {House,Pause,Play,Settings,FastForward,Info,BookOpen,RotateCcw,LogOut,ChevronRight,CloudRain,CloudLightning,Flower2,Snowflake,Hand,Backpack,Shield,Smartphone} from 'lucide-react'
import {type Battle} from '../game/battle'
import {type Reward,settle,masteryKey,masteryBonus} from '../game/profile'
import {cellAt,Renderer,type Aim,type Selection} from '../art/render'
import {masteryGoals} from '../game/festival'
import {eventItemIcons} from '../art/items'
import {worldX,worldY,H,W} from '../art/scene'
import {label,makeLevel} from '../game/levels'
import {guards,goods,weathers,weatherInfo,goals,monsterFor} from '../game/content'
import {audio,sceneForLevel} from '../audio/sound'
import {Icon,LevelInfo,Pop,Portrait,type Actions} from './common'
type Dialog='pause'|'bag'|'exit'|'level'|'weather'|null
type Props=Actions&{battle:Battle;home:()=>void;covered:boolean}
export function BattleScreen({battle:b,p,update,toast,play,home,settings,help,covered}:Props){
 const canvas=useRef<HTMLCanvasElement>(null)
 const [sel,setSelection]=useState<Selection>(null)
 const selected=useRef<Selection>(null), hover=useRef<Aim|null>(null)
 const [speed,setSpeed]=useState(1),fast=useRef(1)
 const [dialog,setDialog]=useState<Dialog>(null)
 const [,redraw]=useState(0)
 const [reward,setReward]=useState<Reward|null>(null)
 const [hoverCard,setHoverCard]=useState(-1)
 const settled=useRef(false),wasActive=useRef(false)
 const portrait=(window.visualViewport?.height??window.innerHeight)>(window.visualViewport?.width??window.innerWidth)
 const effects=p.settings.effects
 const docRef=useRef({dialog,covered,portrait,effects})
 docRef.current={dialog,covered,portrait,effects}
 const dragging=useRef<null|(()=>void)>(null)
 const festival=b.festival,event=b.event
 const finish=useRef(()=>{})
 const l=b.level,ready=b.phase==='ready', endless=l.mode==='endless'
 function select(id:Selection){
 selected.current=id;setSelection(id);hover.current=null
 if(id!==null)audio.play('select')
 }
 function modal(d:Dialog){
 if(d&&b.active){b.pause();wasActive.current=true}
 if(!d&&wasActive.current&&b.paused){b.pause();wasActive.current=false}
 setDialog(d)
 }
 function openSettings(){if(b.active){modal('pause');setDialog(null)}settings()}
 function openHelp(){if(b.active){modal('pause');setDialog(null)}help()}
 function pause(){
 if(b.finished)return
 if(dialog==='pause'){modal(null);return}
 modal('pause')
 }
 function leave(){if(ready||b.finished)home();else modal('exit')}
 function begin(){
 select(null);setHoverCard(-1)
 if(ready){b.start();redraw(n=>n+1)}
 else if(b.breakTime>0)b.nextWave()
 }
 function cycle(){
 fast.current=speed===1?2:speed===2?3:1;setSpeed(fast.current)
 }
 function toggle(id:Selection){select(selected.current===id?null:id)}
 function choose(id:Selection){
 if(id==='event'){
  if(!festival)return
  if(ready){modal('level');return}
  if(festival.cooldown>0){toast(festival.action.name+' · 还需 '+Math.ceil(festival.cooldown)+' 秒');return}
 }
 if(id==='rain'&&(ready||b.starCD>0||l.goal===3)){
 toast(ready?'开战后可释放星雨':l.goal===3?'本关禁用星雨':'星雨正在冷却');return
 }
 toggle(id)
 }
 function locate(clientX:number,clientY:number){
 const r=canvas.current!.getBoundingClientRect()
 if(!r.width||!r.height)return null
 return cellAt((clientX-r.left)/r.width*W,(clientY-r.top)/r.height*H)
 }
 function place(a:Aim|null){
 if(!a||!b.playable||docRef.current.portrait||docRef.current.covered||docRef.current.dialog)return
 const {col,row}=a,id=selected.current
 if(id===null){
 const u=b.at(col,row)
 const e=b.enemies.find(v=>v.y===row&&Math.abs(v.x-col-.5)<.65)
 if(u){const g=guards[u.id];toast(g.name+' · '+Math.ceil(u.hp)+'/'+u.max+'　'+g.desc)}
 else if(e){const m=monsterFor(e.id);toast(m.name+' · '+Math.ceil(e.hp)+'/'+e.max+'　'+m.desc)}
 else toast('先在下方选择一名守卫')
 return
 }
 const msg=typeof id==='number'?b.deploy(id,col,row):id==='rain'?b.meteor(col,row):id==='event'?b.eventAction(col,row):b.recycle(col,row)
 if(msg)toast(msg)
 else{
  if(id==='event'&&event)audio.playEvent(event.id,'open')
  if(id!=='event'||!festival?.nodes.length)select(null)
  redraw(n=>n+1)
 }
 }
 function drag(e:ReactPointer<HTMLButtonElement>,id:number){
 if(e.button!==0||!e.isPrimary||dragging.current)return
 const target=e.currentTarget,pointer=e.pointerId,old=selected.current
 target.setPointerCapture(pointer)
 select(id)
 function move(ev:PointerEvent){
  if(ev.pointerId===pointer)hover.current=locate(ev.clientX,ev.clientY)
 }
 function clear(){
  dragging.current=null;hover.current=null
  target.removeEventListener('pointermove',move)
  target.removeEventListener('pointerup',end)
  target.removeEventListener('pointercancel',end)
  target.removeEventListener('lostpointercapture',end)
 }
 function cancel(){clear();select(old)}
 function end(ev:PointerEvent){
  if(ev.pointerId!==pointer)return
  if(ev.type!=='pointerup'){cancel();return}
  clear()
  const point=locate(ev.clientX,ev.clientY)
  if(point)place(point)
  else if(old===id)select(null)
 }
 dragging.current=cancel
 target.addEventListener('pointermove',move)
 target.addEventListener('pointerup',end)
 target.addEventListener('pointercancel',end)
 target.addEventListener('lostpointercapture',end)
 }
 useLayoutEffect(()=>{
  if(portrait||covered||dialog)dragging.current?.()
  if(portrait&&b.active)modal('pause')
  else if(!covered&&!dialog&&b.paused)setDialog('pause')
 },[portrait,covered,dialog,b])
 finish.current=()=>{
 if(b.finished&&!settled.current){
 settled.current=true
 let prize:Reward|null=null
 update(s=>{prize=settle(s,b.result())})
 setReward(prize);setDialog(null)
 audio.play(b.phase==='won'?'win':'lost')
 }
 }
 useLayoutEffect(()=>{
 const renderer=new Renderer(canvas.current!,b)
 let raf=0,last=performance.now(),lastHud=0
 function frame(now:number){
 const delta=Math.min(.12,Math.max(0,(now-last)/1000));last=now
 const frozen=b.paused||b.finished||docRef.current.portrait||docRef.current.covered||docRef.current.dialog!==null
 if(!frozen)b.advance(delta*fast.current)
 const dt=frozen?0:delta
 if(!frozen||!lastHud||b.effects.length){
 const events=renderer.draw(dt,selected.current,hover.current,docRef.current.effects)
 for(const e of events)audio.play(e.kind)
 if(now-lastHud>75||b.finished){redraw(n=>n+1);lastHud=now}
 }
 finish.current()
 raf=requestAnimationFrame(frame)
 }
 raf=requestAnimationFrame(frame)
 return ()=>{cancelAnimationFrame(raf);dragging.current?.()}
 },[b])
 useEffect(()=>{
 function key(e:KeyboardEvent){
 if(covered||portrait||b.finished||e.repeat||e.target instanceof HTMLInputElement)return
 if(e.key==='Escape'){if(dialog)modal(null);else if(sel!==null)select(null);else pause();return}
 if(dialog)return
 if(e.code==='Space'){e.preventDefault();if(ready)begin();else pause()}
 if(/^[1-6]$/.test(e.key))choose(p.team[+e.key-1])
 if(e.code==='KeyE')choose('event')
 if(e.code==='KeyQ')choose('rain')
 if(e.code==='KeyR')choose('recycle')
 if(e.code==='KeyF')cycle()
 }
 function blur(){if(document.hidden&&b.active)modal('pause')}
 window.addEventListener('keydown',key);document.addEventListener('visibilitychange',blur)
 return ()=>{window.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',blur)}
 },[b,covered,dialog,portrait,sel,ready,speed,p.team])
 const climax=!!b.boss||(Number.isFinite(b.total)&&b.wave>=b.total-1)||(l.mode==='endless'&&b.wave%5===4)
 const musicScene=sceneForLevel(l,b.phase==='pause'?'playing':b.phase,climax)
 const musicIntensity=musicScene==='boss'?1:musicScene==='prep'?.34:musicScene==='victory'||musicScene==='defeat'?.8:Math.min(1,.58+b.wave*.055)
 useEffect(()=>{audio.setScene(musicScene,musicIntensity)},[musicScene,musicIntensity])
 useEffect(()=>{audio.setEventTheme(l.mode==='event'?l.event:undefined)},[l.mode,l.event])
 const Weather=[null,CloudRain,Flower2,Snowflake,CloudLightning,null][l.weather]
 const win=b.phase==='won'
 const info=hoverCard>=0?hoverCard:typeof sel==='number'?sel:-1
 const eventHint=festival?(ready?festival.action.name+' · '+festival.action.aim:b.eventText+'　'+festival.action.name+(festival.cooldown>0?' '+Math.ceil(festival.cooldown)+' 秒':'可用')):''
 const challenge=event&&!p.claims.includes(masteryKey(event.id))?(festival?.mastered?'技艺达成 · 通关领奖':'技艺 · '+masteryGoals[event.mechanic]):''
 const hint=sel==='event'&&festival?festival.action.aim:sel==='recycle'?'选择守卫回收 · 备战全额返还，开战后返还 60%':sel==='rain'?'选择星雨中心 · 轰击 3 × 3 区域':
 info>=0?guards[info].name+' · '+guards[info].desc:
 b.messageTime>0?b.message:festival?(challenge&&!ready?eventHint+'　'+challenge:eventHint):ready&&p.settings.guide?(p.tutorial?'点击下方守卫，再点草地部署':'自由布阵 · '+goals[l.goal]):''
 return <div className="field">
 <div className={'arena'+(event?' festivalArena':'')} inert={portrait||covered||!!dialog||!!reward}
 style={event?{'--theme-light':event.colors[0],'--theme-base':event.colors[2]} as CSSProperties:undefined}>
 <div className="scene">
 <canvas ref={canvas} className={'world '+(sel!==null?'aiming':'')} aria-label="战场 · 五行九列" onPointerMove={e=>{hover.current=locate(e.clientX,e.clientY)}} onPointerLeave={()=>hover.current=null} onPointerUp={e=>{if(e.button===0&&e.isPrimary&&!dragging.current)place(locate(e.clientX,e.clientY))}} onContextMenu={e=>{e.preventDefault();select(null)}}/>
 {b.active&&b.upcoming.slice(0,1).map((s,i)=>s.at-b.waveTime<1.6&&<span className="incoming" key={i} style={{left:(worldX(9)+25)/W*100+'%',top:(worldY(s.row)-21)/H*100+'%'}}>!</span>)}
 </div>
 <div className="battleTop">
 <button className="round homeButton" aria-label="返回家园" title="返回家园" onClick={leave}><House fill="#fff0bf" strokeWidth={2.2}/></button>
 <button className="stageTag hud" onClick={()=>modal('level')}><div><span className={l.mode==='story'?'':'modeName'}>{label(l)}</span>{l.name}<Info size={21}/></div>
 <div className="hearts">{Array.from({length:5},(_,i)=><Icon key={i} name="heart" size={32} className={i>=b.hp?'spent':''}/>)}</div></button>
 <button className="wave hud" onClick={()=>modal('level')}>
 <div className="waveText">第 <strong>{b.wave+1}</strong> <i>/</i> {endless?'∞':b.total} 波</div>
 <div className="track"><div style={{width:((endless?b.wave%5:b.wave)+(ready?0:b.progress))/(endless?5:b.total)*100+'%'}}/>
 {Array.from({length:(endless?5:b.total)-1},(_,i)=><i key={i} className={b.wave>i?'past':''} style={{left:(i+1)*100/(endless?5:b.total)+'%'}}/>)}</div>
 <Icon name="flag" size={55}/><Icon name="skull" size={46}/></button>
 <div className="topright">
 <button className="weather hud" onClick={()=>modal('weather')}>{Weather?<Weather/>:<Icon name={l.weather===5?'moon':'sun'} size={43}/>}{weathers[l.weather]}</button>
 <button className="speed hud" aria-label="切换倍速" title="切换倍速 F" onClick={cycle}><FastForward size={26} fill="currentColor"/>{speed}×</button>
 <button className="round battleHelp" aria-label="战斗指南" onClick={openHelp}><BookOpen/></button>
 <button className="round" title="暂停 空格" aria-label="暂停" onClick={pause}><Pause fill="currentColor"/></button>
 <button className="round" aria-label="设置" onClick={openSettings}><Settings/></button>
 </div>
 </div>
 {hint&&<div className={'fieldTip '+(sel!==null?'notice':'')}>{ready&&info===-1&&<Hand size={23}/>}{hint}</div>}
 <div className="dock">
 <button className="energy" onClick={()=>modal('bag')} aria-label="战斗背包">
 <div className="halo"/><Icon name="dew" size={94}/><strong>{Math.floor(b.energy)}</strong>
 <small>+{+b.rate.toFixed(1)} / 秒</small><span><Backpack size={20}/></span></button>
 <div className="hand">
 {p.team.map((id,i)=>{
 const g=guards[id],cost=b.cost(id)
 return <button key={id} className={'gcard '+(sel===id?'active ':'')+(b.energy<cost?'poor':'')} style={{'--theme':g.theme} as CSSProperties}
 onPointerDown={e=>drag(e,id)} onClick={e=>{if(e.detail===0)toggle(id)}}
 onPointerEnter={e=>{if(e.pointerType==='mouse')setHoverCard(id)}} onPointerLeave={()=>setHoverCard(-1)} aria-label={'部署'+g.name}>
 <Portrait id={id} size={138}/><span className="cost"><Icon name="dew" size={26}/>{cost}</span><span className="key">{i+1}</span><b>{g.name}</b></button>
 })}
 </div>
 <div className="tools">
 {festival&&<button className={'skill festivalSkill '+(sel==='event'?'active':'')} aria-label={festival.action.name} aria-pressed={sel==='event'}
 title={festival.action.name+' E · '+festival.action.aim} onClick={()=>choose('event')}>
 <span><Icon name={eventItemIcons[l.index]} size={67}/>{festival.cooldown>0&&<i>{Math.ceil(festival.cooldown)}</i>}</span>{festival.action.name}</button>}
 <button onClick={()=>choose('rain')} className={'skill '+(sel==='rain'?'active':'')} title="星雨 Q · 范围攻击" aria-label="星雨">
 <span><Icon name="meteor" size={68}/>{b.starCD>0&&<i>{Math.ceil(b.starCD)}</i>}</span>星雨</button>
 <button onClick={()=>choose('recycle')} className={'skill '+(sel==='recycle'?'active':'')} title="回收 R" aria-label="回收"><span><Icon name="shovel" size={70}/></span>回收</button>
 </div>
 <div className="begin">
 {ready||b.breakTime>0?<button className="gold start" onClick={begin}><Icon name={ready?'swords':'flag'} size={55}/>{ready?'开始战斗':'迎击 '+Math.ceil(b.breakTime)}</button>:
 <div className="kills"><Icon name="skull" size={40}/>击退 <strong>{b.kills}</strong></div>}
 <button className="guideLink" onClick={openHelp}><BookOpen size={21}/>战斗指南</button>
 </div>
 </div>
 </div>
 {dialog==='pause'&&!portrait&&<Pop title="战斗暂停" close={()=>modal(null)}>
 <div className="stack">
 <p>{label(l)}　{l.name}　·　第 {b.wave+1} 波</p>
 <button className="gold" onClick={()=>modal(null)}><Play fill="currentColor"/>继续游戏</button>
 <button className="btn" onClick={()=>play(l)}><RotateCcw/>重新挑战</button>
 <button className="btn" onClick={()=>{setDialog(null);settings()}}><Settings/>游戏设置</button>
 {endless&&!ready&&<button className="btn" onClick={()=>b.retreat()}>撤离结算</button>}
 <button className="btn" onClick={leave}><LogOut/>返回家园</button>
 </div></Pop>}
 {dialog==='exit'&&<Pop title="离开战场" close={()=>modal(null)}><p>离开将放弃本场进度与收益，已使用的道具不会返还。</p><div className="row center"><button className="btn" onClick={home}>放弃对局</button><button className="gold" onClick={()=>modal(null)}>继续守护</button></div></Pop>}
 {dialog==='level'&&<Pop title={label(l)+'　'+l.name} close={()=>modal(null)} wide><LevelInfo level={l}/><button className="gold centerBtn" onClick={()=>modal(null)}><Shield/>返回战线</button></Pop>}
 {dialog==='weather'&&<Pop title={'天气 · '+weathers[l.weather]} close={()=>modal(null)}><p>{weatherInfo[l.weather]}</p><button className="btn centerBtn" onClick={()=>modal('level')}>查看本关规则<ChevronRight/></button></Pop>}
 {dialog==='bag'&&<Pop title="战斗背包" close={()=>modal(null)}>
 <p>灵露每秒自动增长，点击背包道具补给。</p>
 {goods.slice(0,2).map((g,i)=><div className="listItem" key={g.name}><Icon name={g.icon} size={68}/><div className="grow"><strong>{g.name} × {p.bag[i]}</strong><p>{g.desc}</p></div>
 <button className="btn" disabled={!p.bag[i]||i===1&&b.hp>=5} onClick={()=>{if(update(s=>{if(!s.bag[i]||!b.useItem(i))return false;s.bag[i]--}))modal(null)}}>使用</button></div>)}</Pop>}
 {reward&&<Pop title={win?'守护成功':endless?'深渊战报':'防线失守'} close={home} wide>
 <div className="result">
 {win?<div className="stars">{[0,1,2].map(i=><Icon name="star" className={i>=reward.stars?'spent':''} size={i===1?117:94} key={i}/>)}</div>:<p>{b.reason}　·　试试在薄弱战线增派守卫</p>}
 <h3>{l.name}　·　第 {b.wave+1} 波</h3>
 <p>击退 {b.kills}　 部署 {b.placed}　 用时 {Math.floor(b.time)} 秒　 得分 {reward.score}</p>
 <div className="prizes">{reward.first&&<strong>首次通关</strong>}<Icon name="coin"/>+{reward.coins}<Icon name="crystal"/>+{reward.gems}<Icon name="book"/>+{reward.xp} 赛季经验</div>
 {event&&win&&<p className="festivalReward"><strong>{event.currency} +{reward.tokens}</strong>{reward.mastery&&'（含技艺奖励 +'+masteryBonus+'）'}{reward.first&&'　'+event.badge+' · '+event.items[0]}{reward.unlocked&&'　解锁 '+guards[event.guard].name}</p>}
 {win&&l.mode==='story'&&l.index===47&&<p>树心亮起新的一圈年轮。潮群摘下面具，星舟再一次迎着春天启航。</p>}
 <div className="row center"><button className="btn" onClick={home}><House/>返回家园</button>
 <button className="btn" onClick={()=>play(l)}><RotateCcw/>再来一局</button>
 {win&&l.mode==='story'&&l.index<47&&<button className="gold" onClick={()=>play(makeLevel('story',l.index+1))}>下一关<ChevronRight/></button>}</div></div>
 </Pop>}
 {portrait&&dialog!=='exit'&&!reward&&<div className="orientationGuard battleOrientation" role="status" aria-live="polite">
 <div className="orientationCard"><Smartphone size={76} aria-hidden="true"/><h2>请横屏游玩</h2><p>战斗需要横屏来完整展示五行战线和触控操作。{ready?'旋转设备后即可布阵。':'战斗已暂停，旋转设备后可继续。'}</p><button className="gold" onClick={leave}><House/>返回家园</button></div>
 </div>}
 </div>
}


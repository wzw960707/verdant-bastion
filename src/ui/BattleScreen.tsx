import {BattleResult} from './BattleResult'
import {bossTarget} from '../art/worldMap'
import {boons} from '../game/boons'
import {memo,useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState,useSyncExternalStore,type PointerEvent as ReactPointer,type MouseEvent as ReactMouse,type CSSProperties} from 'react'
import {Ban,Play,Settings,Info,BookOpen,RotateCcw,LogOut,CloudRain,CloudLightning,Flower2,Snowflake,Hand,Backpack,Shield,Lock,ChevronUp} from 'lucide-react'
import {BuildLog,Draft} from './Draft'
import {Environment} from './Environment'
import {Guide} from './Options'
import {recipes} from '../game/reactions'
import {EvolutionPanel} from './EvolutionPanel'
import {canEvolve,canEvolveUnit,escortHint,evolutionHint,wallStatus,evolutions,type EvolutionId} from '../game/evolution'
import {type Battle,type Enemy,type Unit} from '../game/battle'
import {warningSeconds} from '../game/disaster'
import {type Reward,settle,masteryKey,maxTeamSlots} from '../game/profile'
import {cellAt,Renderer,type Aim,type Selection} from '../art/render'
import {festivalTip} from '../game/festival'
import {festivalIcons} from '../art/festival'
import {BoardView,landscapeView} from '../art/board'
import {endlessBossInterval,label,modeNames,pursuitMultiplier,levelObjective} from '../game/levels'
import {bossRushTitle} from '../game/worlds'
import {BOARD_COLS,BOARD_ROWS,elements,guards,goods,weathers,monsterFor} from '../game/content'
import {audio,sceneForLevel} from '../audio/sound'
import {battleText,Icon,LevelInfo,Pop,Portrait,type Actions} from './common'
type Dialog='pause'|'bag'|'exit'|'level'|'weather'|'help'|'evolve'|'build'|'pauseBuild'|null
function isInfoDialog(dialog:Dialog){
 return dialog==='level'||dialog==='weather'||dialog==='help'
}
type Props=Actions&{battle:Battle;home:()=>void;covered:boolean}
function useBattleSelector<T>(battle:Battle,selector:(battle:Battle)=>T){
 const subscribe=useCallback((listener:()=>void)=>battle.subscribe(listener),[battle])
 const getSnapshot=useCallback(()=>selector(battle),[battle,selector])
 return useSyncExternalStore(subscribe,getSnapshot,getSnapshot)
}
const portraitView=new BoardView(true)
// Keep CSS and hit testing tied to the same board geometry on rotation.
const landscapeStyle={
 '--scene-aspect':landscapeView.width/landscapeView.height,
 '--lane-top':landscapeView.top/landscapeView.width,
 '--lane-bottom':landscapeView.bottom/landscapeView.width
} as CSSProperties
const centre={col:Math.floor(BOARD_COLS/2),row:Math.floor(BOARD_ROWS/2)}
const directions:Record<string,[number,number]>={
 ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]
}
// Keep a live reference while inspecting an actor. A later occupant of the
// same square must never inherit the previous unit's details.
type Inspection={cell:Aim;actor?:Unit|Enemy}
type Feedback={error:string|(()=>string)}|{evolved:Unit}|Inspection
// Only the narrow balance slot abbreviates large values. The upgrade price
// and the accessible balance always show the full number of whole drops.
function dewBalance(amount:number){
 if(amount<1_000_000)return String(amount)
 const units=['万','亿','万亿']
 let i=0
 while(i<units.length-1&&amount>=10**(8+4*i))i++
 return Math.floor(amount/10**(4+4*i))+units[i]
}
function inspect(b:Battle,{cell:{col,row},actor}:Inspection){
 if(actor){
  if(actor.hp<=0)return ''
  const health=Math.ceil(actor.hp)+'/'+Math.ceil(actor.max)
  if('stage' in actor){
   const m=monsterFor(actor.id)
   if(actor.encounter)return actor.encounter.definition.name+' · '+health+' · 阶段 '+actor.encounter.phase+' · 点击发光部位集火'
   const ice=b.festival?.frozenFor(actor)
   const state=ice?'冰封 '+Math.ceil(ice)+' 秒 · 直击碎冰':b.festival?.isSoaked(actor)?'已打湿 · 下次浪涌额外推退一格':actor.hidden?'潜行中':''
   const stats=b.festival&&b.level.mode==='endless'?'攻击 '+Math.round(actor.attack)+' · 护甲 '+actor.armor:''
   return [m.name,health,stats,state].filter(Boolean).join(' · ')+'　'+m.desc
  }
  if(b.at(col,row)!==actor)return ''
  if(actor.tree)return '护送古树 · '+health+'　守住这棵古树，倒下即失败。不能升级、进化或回收。'
  const trait=b.build.traits.get(actor.id)
  const name=guards[actor.id].name+(trait?' · '+boons[trait].name:'')+wallStatus(actor)
  const detail=b.skillText(actor.id,actor.evolution,actor.battleLevel)
  const effects=[['冰封',actor.frozen],['灼烧',actor.scorch],['中毒',actor.poison],['减速',actor.jam]] as const
  const status=effects.filter(([,t])=>t>1e-9).map(([name,t])=>name+' '+Math.ceil(t-1e-9)+' 秒')
  if(b.disaster.targets(col,row))status.unshift(b.disaster.theme.name+'预警')
  const site=b.terrain.describe(col,row,b.waveTime,actor.id)
  if(actor.battleLevel>1){
   if(actor.atk)status.push('攻击 '+Number(actor.atk.toFixed(2)))
   status.push('护甲 +'+2*(actor.battleLevel-1),'射程 +'+actor.bonusRange+' 格')
  }
  return [name,health,...status].join(' · ')+'　'+detail+(site?'　'+site:'')
 }
 return b.terrain.describe(col,row,b.waveTime)||'先在下方选择一名守卫'
}

type BattleTopProps={
 battle:Battle;portrait:boolean;speed:number
 onLevel:()=>void;onWeather:()=>void;onHelp:()=>void;onPause:()=>void;onLeave:()=>void;onSettings:()=>void;onCycle:()=>void
}

const BattleTop=memo(function BattleTop({battle:b,portrait,speed,onLevel,onWeather,onHelp,onPause,onLeave,onSettings,onCycle}:BattleTopProps){
 useBattleSelector(b,x=>x.hudSignature('top'))
 const {level:l,wave,hp,warningRemaining:remaining}=b
 const warning=remaining>0,endless=l.mode==='endless'
 const trackLength=endless?endlessBossInterval:b.total,trackWave=endless?wave%trackLength:wave
 const fill=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  const bar=fill.current!
  // The bar follows HUD publications independently of the whole-second label.
  let previous=-1
  function updateWidth(){
   const alert=b.disaster.warning
   const current=endless?b.wave%trackLength:b.wave
   const fraction=alert?(alert.at-b.waveTime)/warningSeconds:(current+(b.phase==='ready'?0:b.progress))/trackLength
   if(fraction===previous)return
   previous=fraction
   bar.style.width=Math.min(1,Math.max(0,fraction))*100+'%'
  }
  updateWidth()
  const unsubscribe=b.subscribe(updateWidth)
  return ()=>{unsubscribe()}
 },[b,endless,trackLength])
 const {theme}=b.disaster
 const Weather=[null,CloudRain,Flower2,Snowflake,CloudLightning,null][l.weather]
 const weatherButton=<button className="weather hud" title="天气、地形与元素反应" aria-label={weathers[l.weather]+' · 地形与元素反应'} onClick={onWeather}>{Weather?<Weather/>:<Icon name={l.weather===5?'moon':'sun'} size={43}/>} {!portrait&&<span>{weathers[l.weather]}</span>}</button>
 const guideButton=<button className="round battleHelp" aria-label="战斗指南" onClick={onHelp}><BookOpen/></button>
 return <div className="battleTop">
  <button className="round homeButton battleControl" aria-label="返回家园" title="返回家园" onClick={onLeave}><Icon name="battleHome" size={52}/></button>
  <button className="stageTag hud" aria-label={label(l)+' '+l.name+' · 树心 '+hp+'/5'} onClick={onLevel}><div><span className={l.mode==='story'||b.challenge?'':'modeName'}>{l.kind==='echo'?(b.challenge?'深层':'年轮'):b.challenge?modeNames[l.mode].slice(0,2):l.mode==='special'?'特殊':l.mode==='rush'?'连战':label(l)}</span>{portrait&&b.event?b.event.name.split(' · ').at(-1):l.mode==='rush'?bossRushTitle:l.name}<Info size={21}/></div>
  <div className="hearts">{Array.from({length:5},(_,i)=><Icon key={i} name="heart" size={32} className={i>=hp?'spent':''}/>)}</div></button>
  <button className={'wave hud'+(warning?' danger':'')} onClick={onLevel}>
   <div className="waveText" aria-live="polite" aria-atomic="true">{warning?<>{theme.name} <strong>{remaining}s</strong></>:<>第 <strong>{wave+1}</strong> <i>/</i> {endless?'∞':b.total} 波</>}</div>
   <div className="track"><div ref={fill}/>{!warning&&Array.from({length:trackLength-1},(_,i)=>trackLength>=10&&(i+1)%5!==0?null:<i key={i} className={trackWave>i?'past':''} style={{left:(i+1)*100/trackLength+'%'}}/>)}</div>
   <Icon name="flag" size={55}/><Icon name="skull" size={46}/>
  </button>
  <div className="topright">
   {!portrait&&weatherButton}
   <button className="speed hud battleControl" data-speed={speed} aria-label="切换倍速" aria-description={'当前 '+speed+' 倍速'} aria-keyshortcuts="F" title="切换倍速" onClick={onCycle}><Icon name="battleSpeed" size={44}/>{speed}×</button>
   {!portrait&&guideButton}
   <button className="round battleControl" title="暂停" aria-label="暂停" onClick={onPause}><Icon name="battlePause" size={52}/></button>
   <button className="round battleControl" aria-label="设置" title="设置" onClick={onSettings}><Icon name="battleSettings" size={52}/></button>
  </div>
  </div>
})

type BattleHandProps={
 battle:Battle;team:number[];sel:Selection;portrait:boolean
 onDrag:(e:ReactPointer<HTMLButtonElement>,id:number)=>void;onCardClick:(id:number,e:ReactMouse<HTMLButtonElement>)=>void
 onHover:(id:number)=>void;onLeave:()=>void
}

const BattleHand=memo(function BattleHand({battle:b,team,sel,portrait,onDrag,onCardClick,onHover,onLeave}:BattleHandProps){
 useBattleSelector(b,x=>x.hudSignature('hand'))
 return <div className="hand">
  {team.map(id=>{
   const g=guards[id],cost=b.cost(id),match=b.disaster.matches(id)
   const tag=<span aria-hidden="true" className={'elementTag'+(!g.atk?' support':match?'':' weak')}>{elements[g.el]} {g.atk?b.attackPercent(id)+'%':'辅'}</span>
   return <button key={id} className={'gcard '+(b.event?.guard===id?'homeGuard ':'')+(sel===id?'active ':'')+(b.energy<cost?'poor':'')} style={{'--theme':g.theme} as CSSProperties}
    onPointerDown={e=>onDrag(e,id)} onClick={e=>onCardClick(id,e)} aria-pressed={sel===id}
    onPointerEnter={e=>{if(e.pointerType==='mouse')onHover(id)}} onPointerLeave={onLeave} aria-label={'部署'+g.name} aria-description={battleText(b.skillText(id),portrait)}>
    <Portrait id={id} profile={b.profile} size={138}/><span className="cost"><Icon name="dew" size={26}/>{cost}</span>
    {g.name.length<4?<b>{tag}{g.name}</b>:<b className={g.name.length>4?'longLabel':'mediumLabel'}>{tag}<span>{g.name.slice(0,2)}</span><span>{g.name.slice(2)}</span></b>}
   </button>
  })}
  {Array.from({length:maxTeamSlots-team.length},(_,i)=><span className="lockedSlot" key={'locked'+i} title="在守卫殿堂用晶石解锁"><Lock aria-hidden="true"/>{team.length+i+1} 号位</span>)}
 </div>
})

type BattleToolsProps={battle:Battle;sel:Selection;hasEvolution:boolean;onChoose:(id:Selection,keyboard?:boolean)=>void}
const BattleTools=memo(function BattleTools({battle:b,sel,hasEvolution,onChoose}:BattleToolsProps){
 useBattleSelector(b,x=>x.hudSignature('tools'))
 const festival=b.festival,event=b.event
 return <div className="tools">
  {festival&&event&&<button className={'skill festivalSkill '+(sel==='event'?'active':'')} aria-label={festival.action.name} aria-pressed={sel==='event'} title={festival.action.name+' · '+battleText(festival.action.aim,false)} onClick={e=>onChoose('event',e.detail===0)}><span><Icon name={festivalIcons[event.id].action} size={67}/>{festival.cooldown>0&&<i>{Math.ceil(festival.cooldown)}</i>}</span>{festival.action.name}</button>}
  <button onClick={e=>onChoose('rain',e.detail===0)} className={'skill meteorSkill '+(sel==='rain'?'active':'')} title="星雨 · 范围攻击" aria-label="星雨" aria-keyshortcuts="Q" aria-pressed={sel==='rain'}><span><Icon name="meteor" size={68}/>{b.starCD>0&&<i>{Math.ceil(b.starCD)}</i>}</span>星雨</button>
  {hasEvolution&&<button onClick={e=>onChoose('evolve',e.detail===0)} className={'skill evolutionSkill '+(sel==='evolve'?'active':'')} title="进化" aria-label="进化" aria-keyshortcuts="U" aria-pressed={sel==='evolve'}><span><Icon name="evolution" size={68}/></span>进化</button>}
  <button onClick={e=>onChoose('recycle',e.detail===0)} className={'skill '+(sel==='recycle'?'active':'')} title="回收" aria-label="回收" aria-pressed={sel==='recycle'}><span><Icon name="shovel" size={70}/></span>回收</button>
 </div>
})

type BattleEnergyProps={battle:Battle;onOpen:()=>void}
const BattleEnergy=memo(function BattleEnergy({battle:b,onOpen}:BattleEnergyProps){
 useBattleSelector(b,x=>x.hudSignature('energy'))
 const energy=Math.floor(b.energy),boosts=b.supplyStatus
 return <button className="energy" onClick={onOpen} aria-label="战斗背包" aria-description={energy+' 灵露 '+boosts} title={energy+' 灵露 · '+(boosts||'使用背包补给')}><Icon name="dew" size={94}/><strong className={energy>=10000?'largeBalance':undefined}>{dewBalance(energy)}</strong><small>+{+b.rate.toFixed(1)} / 秒</small><span><Backpack size={20}/></span></button>
})

type BattleBeginProps={battle:Battle;onBegin:()=>void}
const BattleBegin=memo(function BattleBegin({battle:b,onBegin}:BattleBeginProps){
 useBattleSelector(b,x=>x.hudSignature('begin'))
 return <div className="begin">{(b.phase==='ready'||b.breakTime>0)?<button className="gold start" onClick={onBegin}><Icon name={b.phase==='ready'?'swords':'flag'} size={55}/>{b.phase==='ready'?'开始战斗':'迎击 '+Math.ceil(b.breakTime)}</button>:<div className="kills"><Icon name="skull" size={40}/><span>击退</span> <strong>{b.kills}</strong></div>}</div>
})

function PortraitTip({text}:{text:string}){
 const [expanded,setExpanded]=useState(false)
 const toggle=useRef<HTMLButtonElement>(null)
 useEffect(()=>{
  if(!expanded)return
  function dismiss(e:PointerEvent){
   if(e.target instanceof Element&&!e.target.closest('.tipToggle,.tipDetails'))setExpanded(false)
  }
  function escape(e:KeyboardEvent){
   if(e.key!=='Escape')return
   e.preventDefault()
   setExpanded(false)
   toggle.current?.focus({preventScroll:true})
  }
  document.addEventListener('pointerdown',dismiss,true)
  document.addEventListener('keydown',escape)
  return ()=>{
   document.removeEventListener('pointerdown',dismiss,true)
   document.removeEventListener('keydown',escape)
  }
 },[expanded])
 return <>
  <button ref={toggle} className="tipToggle" aria-controls="tipDetails" aria-expanded={expanded}
   aria-label={expanded?'收起战场提示':'展开战场提示'} onClick={()=>setExpanded(value=>!value)}>
   <ChevronUp aria-hidden="true"/>
  </button>
  <div className="tipDetails" id="tipDetails" hidden={!expanded}>{text}</div>
 </>
}

type BattleFieldReadoutProps={
 battle:Battle;portrait:boolean;view:BoardView;profile:Props['p'];sel:Selection;cursor:Aim|null
 aim:Aim|null;obstacle:string|undefined;guard:Unit|undefined;hoverCard:number;feedback:Feedback|undefined;continuingEvolution:boolean
 onWeather:()=>void;onHelp:()=>void;onUpgrade:(unit:Unit,cell:Aim)=>void
}

const BattleFieldReadout=memo(function BattleFieldReadout({
 battle:b,portrait,view,profile:p,sel,cursor,aim,obstacle,guard,hoverCard,feedback,continuingEvolution,onWeather,onHelp,onUpgrade
}:BattleFieldReadoutProps){
 useBattleSelector(b,x=>x.hudSignature('field'))
 const l=b.level,endless=l.mode==='endless',ready=b.phase==='ready',festival=b.festival,event=b.event
 const leader=b.boss,encounter=leader?.encounter,bossWarning=encounter?.warning
 const info=hoverCard>=0?hoverCard:typeof sel==='number'?sel:-1
 const {theme,warning,impact}=b.disaster
 const remaining=b.warningRemaining
 const affinity='契合 '+theme.elements.map(el=>elements[el]).join('、')+' · 其他元素攻击仅 '+theme.offThemePercent+'%'
 const disasterHint=warning?`${theme.name} · ${remaining} 秒后攻击标记格 · ${theme.damage} 点伤害，${theme.effect}`:
  impact?theme.name+' · '+(impact.hits?'命中 '+impact.hits+' 名守卫':'已避开'):''
 const eventHint=festival&&event?(ready?festivalTip(event):b.eventText+'　'+festival.action.name+(festival.cooldown>0?' '+Math.ceil(festival.cooldown)+' 秒':'可用')):''
 const challenge=!endless&&event&&festival&&!p.claims.includes(masteryKey(event.id))?festival.masteryHint(b.wave):''
 const status=b.messageTime>0?b.message:eventHint
 const boosts=b.supplyStatus
 const action=typeof sel==='number'?guards[sel].name+' · '+b.elementHint(sel):sel==='rain'?'星雨':sel==='event'?festival?.action.name:sel==='evolve'?'进化':'回收'
 // Subscribe to the displayed details only while the corresponding cell or
 // actor is in view. Other enemies' health and passive income are irrelevant.
 const site=useBattleSelector(b,x=>obstacle||(aim&&typeof sel==='number'?[
  x.disaster.targets(aim.col,aim.row)?theme.name+'危险格':'',
  x.terrain.describe(aim.col,aim.row,x.waveTime,sel),
  x.enemies.some(e=>e.hp>0&&e.y===aim.row&&Math.floor(e.x)===aim.col)&&typeof x.deploymentQuote(sel,aim.col,aim.row)==='number'?'可与敌人同格部署':''
 ].filter(Boolean).join(' · '):''))
 const target=useBattleSelector(b,x=>aim&&x.at(aim.col,aim.row))
 const refund=sel==='recycle'&&target&&!target.tree?'返还 '+b.refund(target)+' 灵露（'+(ready?'备战全额':b.combatRefund+'%')+'）':''
 const evolveHint=sel==='evolve'?(target?.evolution?evolutions[target.evolution.id].name+(target.id===7?' · 引爆即施放终技':' · 查看终技与蓄力'):
  continuingEvolution?'选择下一位守卫 · 再点进化取消':'选择高亮守卫 · 点击路线立即进化'):''
 const targetHint=target?.tree&&(sel==='evolve'||sel==='recycle')?escortHint:evolveHint||refund
 const error=feedback&&'error' in feedback?feedback.error:''
 const inspection=feedback&&'cell' in feedback?feedback:undefined
 const detail=useBattleSelector(b,x=>inspection?inspect(x,inspection):typeof error==='function'?error():error)
 const actor=inspection?.actor
 useBattleSelector(b,x=>guard&&x.guardUpgradeQuote(guard).reason)
 const quote=guard&&b.guardUpgradeQuote(guard)
 const dewPreview=quote?.nextDew!==undefined?'升级后每次产露 '+quote.nextDew:''
 const evolved=feedback&&'evolved' in feedback&&feedback.evolved
 const success=evolved&&evolved.hp>0&&evolved.evolution?'进化成功 · '+evolutions[evolved.evolution.id].name+(sel==='evolve'?' · 继续选择守卫':''):''
 const last=b.fields.last,reaction=last&&last.until>b.time?recipes[last.id]:null
 const screenCell=cursor&&view.grid(cursor.col,cursor.row)
 const worldHint=b.world?.progress(b)
 const chiefHint=encounter?(bossWarning?bossWarning.skill.name+' · '+b.bossWarningRemaining+' 秒 · '+bossWarning.skill.hint:encounter.definition.name+' · 阶段 '+encounter.phase+' · '+(encounter.parts.find(part=>part.id===leader?.focus)?.name??encounter.tactic?.tip??'点选部位集火')):''
 let contextHint=''
 if(screenCell)contextHint=`${action} · 第 ${screenCell.row+1} 行 第 ${screenCell.col+1} 列　${targetHint||site||'方向键选格 · Enter 确认 · Esc 取消'}`
 else if(targetHint)contextHint=targetHint
 else if(sel==='event'&&festival)contextHint=festival.action.aim
 else if(sel==='recycle')contextHint='连续回收 · 再点回收取消 · 备战全额返还，开战后返还 '+b.combatRefund+'%'
 else if(sel==='rain')contextHint='选择星雨中心 · 轰击 3 × 3 区域'
 else if(site)contextHint=action+' · '+site
 else if(info>=0)contextHint=guards[info].name+' · '+b.skillText(info)
 else if(chiefHint)contextHint=chiefHint
 else if(disasterHint)contextHint=disasterHint
 else if(festival)contextHint=challenge&&!ready?status+'　'+challenge:status
 else if(b.messageTime>0)contextHint=b.message
 else if(worldHint)contextHint=worldHint
 else if(reaction)contextHint=reaction.name+' · '+reaction.description
 else if(boosts)contextHint=boosts
 else if(b.pursuing)contextHint='追击 · 相邻的不同属性守卫伤害 ×'+pursuitMultiplier(l)
 else if(ready&&b.challenge)contextHint=modeNames[l.mode]+' · 敌军非穿透减伤 '+Math.round(b.challenge.reduction*100)+'% · 建议搭配穿透与控制'
 else if(ready&&l.mode==='story'&&l.index>=5&&p.settings.guide)contextHint='后段敌军更强 · 进阶守卫、装备秘宝，善用局内进化与赐福'
 else if(ready&&p.settings.guide)contextHint=portrait?'上方来敌 · 点守卫升级':p.tutorial?'点下方守卫，再点草地部署 · 点场上守卫升级':'自由布阵 · '+levelObjective(l,portrait)+' · 点场上守卫升级'
 const showTheme=ready&&!encounter&&!(portrait&&festival)&&sel===null&&info===-1&&!success
 const hint=detail&&(portrait||sel===null||detail===obstacle)?'':success||(showTheme?theme.name+' · '+affinity+(contextHint?'　'+contextHint:''):contextHint)
 // Keep the current action or warning first. The full rule and live numbers
 // remain available without resizing the board or changing its hit targets.
 let summary=hint
 if(portrait&&!success){
  if(screenCell)summary=obstacle||targetHint||`第 ${screenCell.row+1} 行 第 ${screenCell.col+1} 列 · Enter 确认`
  else if(targetHint)summary=targetHint.split(' · ')[0]
  else if(sel==='recycle')summary='点选守卫回收 · 返还 '+(ready?100:b.combatRefund)+'%'
  else if(sel==='rain')summary='选择星雨中心 · 3 × 3'
  else if(site)summary=site
  else if(info>=0){
   const guard=guards[info]
   summary=guard.name+' · '+(guard.atk?'攻击'+(b.disaster.matches(info)?' ':'仅 ')+b.attackPercent(info)+'%':'辅助')
  }
  else if(warning)summary=theme.name+' · '+remaining+' 秒后命中标记格'
  else if(showTheme&&contextHint)summary=contextHint
 }
 const fullTip=detail?[quote?.reason,dewPreview,detail].filter(Boolean).join(' · '):hint
 const guardSummary=guard&&guards[guard.id].name+' '+Math.ceil(guard.hp)+'/'+Math.ceil(guard.max)
 const Weather=[null,CloudRain,Flower2,Snowflake,CloudLightning,null][l.weather]
 const weatherButton=<button className="weather hud" title="天气、地形与元素反应" aria-label={weathers[l.weather]+' · 地形与元素反应'} onClick={onWeather}>{Weather?<Weather/>:<Icon name={l.weather===5?'moon':'sun'} size={43}/>} {!portrait&&<span>{weathers[l.weather]}</span>}</button>
 const guideButton=<button className="round battleHelp" aria-label="战斗指南" onClick={onHelp}><BookOpen/></button>
 return <div className="fieldReadout">
  {portrait&&weatherButton}
  <div id="fieldTip" className={'fieldMessages'+(guard?' inspectingGuard':'')} aria-live={cursor||detail?'polite':'off'}>
   {encounter&&!detail&&sel===null&&<div className="partTargets" role="group" aria-label="首领部位">{encounter.parts.map(part=><button key={part.id} aria-pressed={leader?.focus===part.id} disabled={!part.hp} title={part===encounter.parts[0]&&encounter.tactic?'击破可解除 · '+encounter.tactic.tip:undefined} className={bossWarning?.partId===part.id?'charging':''} onClick={()=>{b.focusPart(part.id);b.publish()}}>{part.name}<span>{part.hp?Math.ceil(part.hp/part.max*100)+'%':'已破'}</span></button>)}</div>}
   {hint&&<div className={'fieldTip '+(sel!==null?'notice':'')}>{ready&&info===-1&&!cursor&&!success&&<Hand size={23}/>}{battleText(summary,portrait)}</div>}
   {detail&&<div className="toast" role="status" key={actor?.uid}>{guard?<span className="guardInfo">
    {quote?.reason&&<strong>{quote.reason}</strong>}
    <span className="guardDetails">{portrait?(quote?.reason?'':guardSummary):<>{dewPreview&&<b>{dewPreview} · </b>}{detail}</>}</span>
   </span>:battleText(detail,portrait)}</div>}
   {guard&&quote&&inspection&&<button className="gold guardUpgrade" disabled={!!quote.reason} aria-label={'升级'+guards[guard.id].name+'，当前战斗等级 '+guard.battleLevel+'，下次需要 '+quote.cost+' 灵露'} aria-description={dewPreview||undefined} title={quote.reason||(dewPreview?'提升生命、护甲和射程，'+dewPreview:'提升攻击、生命、护甲和射程')} onClick={()=>onUpgrade(guard,inspection.cell)}><span>战斗 {guard.battleLevel} 级</span><b>升级 <Icon name="dew" size={16}/>{quote.cost}</b></button>}
  </div>
  {portrait&&fullTip&&<PortraitTip text={battleText(fullTip,true)}/>}
  {portrait&&guideButton}
 </div>
})

export function BattleScreen({battle:b,p,portrait,update,play,home,settings,covered}:Props){
 const canvas=useRef<HTMLCanvasElement>(null)
 const returnFocus=useRef<HTMLElement|null>(null)
 const [feedback,inform]=useState<Feedback>()
 useEffect(()=>{
  if(!feedback)return
  const timer=window.setTimeout(()=>inform(undefined),'cell' in feedback?8000:2500)
  return ()=>clearTimeout(timer)
 },[feedback])
 function warn(error:string|(()=>string)){inform({error})}
 const [sel,setSelection]=useState<Selection>(null)
 const [cursor,setCursor]=useState<Aim|null>(null)
 const selected=useRef<Selection>(null), hover=useRef<Aim|null>(null)
 const [speed,setSpeed]=useState(1),fast=useRef(1)
 const [evolution,setEvolution]=useState<Unit>()
 const continuingEvolution=useRef(false)
 const [dialog,setDialog]=useState<Dialog>(null)
 const [reward,setReward]=useState<Reward|null>(null)
 const [hoverCard,setHoverCard]=useState(-1)
 const [draftCooldown,setDraftCooldown]=useState(false)
 useLayoutEffect(()=>{
  if(!draftCooldown)return
  const timer=window.setTimeout(()=>setDraftCooldown(false),250)
  return ()=>clearTimeout(timer)
 },[draftCooldown])
 const settled=useRef(false),wasActive=useRef(false)
 const [vertical,setVertical]=useState<BoardView>()
 const view=portrait?(vertical??portraitView):landscapeView
 const phase=useBattleSelector(b,x=>x.phase)
 const wave=useBattleSelector(b,x=>x.wave)
 const hasBoss=useBattleSelector(b,x=>!!x.boss)
 const effects=p.settings.effects,drafting=phase==='draft'
 const docRef=useRef({dialog,covered,effects,cursor})
 docRef.current={dialog,covered,effects,cursor}
 const dragging=useRef<null|(()=>void)>(null)
 const skipCardClick=useRef(false)
 const lastTap=useRef<{target:Element;cell:Aim|null;x:number;y:number;time:number}|null>(null)
 const festival=b.festival,event=b.event
 const finish=useRef(()=>{})
 const team=b.profile.team
 const hasEvolution=useBattleSelector(b,x=>team.some(canEvolve)||x.units.some(canEvolveUnit))
 const l=b.level,ready=phase==='ready', endless=l.mode==='endless'
 function aimAt(cell:Aim|null){
  inform(undefined)
  setCursor(cell)
  if(cell)canvas.current?.focus({preventScroll:true})
 }
 function select(id:Selection,keyboard=false){
  continuingEvolution.current=false
  selected.current=id;setSelection(id);hover.current=null
  aimAt(keyboard&&id!==null?centre:null)
  if(id!==null)audio.play('select')
 }
 function rememberFocus(){
  const el=document.activeElement
  if(el instanceof HTMLElement&&el.closest('.arena'))returnFocus.current=el
 }
 function suspend(){
  if(b.active||b.drafting){b.pause();wasActive.current=true}
 }
 function modal(d:Dialog){
  if(d){
   rememberFocus()
   if(!isInfoDialog(d))suspend()
  }else if(wasActive.current&&b.paused){b.pause();wasActive.current=false}
  setDialog(d)
 }
 function dismissEvolution(){
  setEvolution(undefined)
  modal(null)
 }
 function cancelEvolution(){
  dismissEvolution()
  select(null)
 }
 function evolve(id:EvolutionId){
  if(!evolution)return
  // Resuming and spending happen in the same event, before the next frame.
  dismissEvolution()
  const error=b.evolve(evolution,id)
  if(error){select(null);warn(error);return}
  b.publish()
  if(b.canEvolveAgain()){
   continuingEvolution.current=true
   returnFocus.current=canvas.current
  }else select(null)
  inform({evolved:evolution});audio.play('claim')
 }
 function upgrade(u:Unit,cell:Aim){
  if(docRef.current.covered||docRef.current.dialog||b.at(cell.col,cell.row)!==u)return
  const issue=b.upgradeGuard(u)
  if(!issue){b.publish();audio.play('claim')}
  // Keep the same guard selected for the next purchase and restart the
  // inspection timeout.
  inform({cell,actor:u})
 }
 const finishDraft=useCallback(()=>{
  setDraftCooldown(true)
  select(null)
  returnFocus.current=canvas.current
  b.publish()
 },[b])
 function openSettings(){rememberFocus();suspend();settings()}
 function pause(){
 if(b.finished)return
 if(dialog==='pause'){modal(null);return}
 modal('pause')
 }
 function leave(){if(ready||b.finished)home();else modal('exit')}
 function begin(){
 select(null);setHoverCard(-1)
 if(ready){b.start();b.publish()}
 else if(b.breakTime>0){b.nextWave();b.publish()}
 }
 function cycle(){
 inform(undefined)
 fast.current=speed===1?2:speed===2?3:1;setSpeed(fast.current)
 }
 function choose(id:Selection,keyboard=false){
 if(id==='evolve'&&!hasEvolution){warn('请先让可进化的守卫出战');return}
 if(id==='event'){
  if(!festival)return
  if(ready){modal('level');return}
  if(festival.cooldown>0){
   warn(()=>festival.cooldown>0?festival.action.name+' · 还需 '+Math.ceil(festival.cooldown)+' 秒':'')
   return
  }
 }
 if(id==='rain'&&(ready||b.starCD>0||!b.terrain.meteorAllowed)){
  warn(()=>ready?'开战后可释放星雨':!b.terrain.meteorAllowed?'本关禁用星雨':b.starCD>0?'星雨正在冷却':'')
  return
 }
 select(selected.current===id?null:id,keyboard)
 }
 function point(e:{clientX:number;clientY:number}){
  const cell=locate(e.clientX,e.clientY)
  if(cell&&cursor)setCursor(null)
  if(cell&&feedback&&'error' in feedback&&sel!==null&&
   (cell.col!==hover.current?.col||cell.row!==hover.current?.row))inform(undefined)
  return cell
 }
 function locate(clientX:number,clientY:number){
 const r=canvas.current!.getBoundingClientRect()
 if(!r.width||!r.height)return null
 const cell=cellAt((clientX-r.left)/r.width*view.width,(clientY-r.top)/r.height*view.height,view)
 const old=hover.current
 return old&&cell&&old.col===cell.col&&old.row===cell.row?old:cell
 }
 function place(a:Aim|null){
 if(!a||!b.playable||docRef.current.covered||docRef.current.dialog)return
 inform(undefined)
 const {col,row}=a,id=selected.current
 if(id==='evolve'){
  const u=b.at(col,row)
  if(!canEvolveUnit(u)){warn(u?.tree?escortHint:evolutionHint);return}
  if(b.swallowed(u)){warn('被吞噬的守卫暂时无法进化');return}
  hover.current=null
  setEvolution(u)
  modal('evolve')
  return
 }
 if(id===null){
  const actor=b.at(col,row)??b.enemies.find(v=>v.y===row&&Math.abs(v.x-col-.5)<.65)
  inform({cell:a,actor})
  return
 }
 if(typeof id==='number'){
  const error=b.deploy(id,col,row)
  if(error)warn(()=>{
   const quote=b.deploymentQuote(id,col,row)
   return typeof quote==='string'?quote:''
  })
  else b.publish()
  return
 }
 const msg=id==='rain'?b.meteor(col,row):id==='event'?b.eventAction(col,row):b.recycle(col,row)
 if(msg)warn(msg)
 else{
  if(id==='event'&&event)audio.playEvent(event.id,'open')
  if(id==='rain'||(id==='event'&&!festival?.nodes.length))select(null)
  b.publish()
 }
 }
 // A canvas is one DOM element, even when two quick clicks land in different
 // cells. Touch browsers may report detail=1 on both taps.
 function filterRepeat(e:ReactMouse<HTMLDivElement>){
  const prev=lastTap.current
  lastTap.current=null
  if(e.detail===0||e.button!==0||!(e.target instanceof Element))return
  const target=e.target.closest('.hand .gcard,canvas.world,.branch')
  if(target?.matches('.gcard')&&skipCardClick.current)return
  const cell=target===canvas.current?locate(e.clientX,e.clientY):null
  if(prev){
   const quick=e.timeStamp-prev.time<320
   const same=target===prev.target&&cell?.col===prev.cell?.col&&cell?.row===prev.cell?.row
   // A double tap can cross the dialog boundary in either direction.
   const through=((dialog==='evolve'&&prev.target===canvas.current)||
    (prev.target.matches('.branch')&&target===canvas.current))&&
    Math.hypot(prev.x-e.clientX,prev.y-e.clientY)<16
   if((same&&(quick||e.detail>1))||(quick&&through)){
    e.preventDefault();e.stopPropagation()
    return
   }
  }
  if(target)lastTap.current={target,cell,x:e.clientX,y:e.clientY,time:e.timeStamp}
 }
 function drag(e:ReactPointer<HTMLButtonElement>,id:number){
 if(e.button!==0||!e.isPrimary||dragging.current)return
 const target=e.currentTarget,pointer=e.pointerId,old=selected.current
 target.setPointerCapture(pointer)
 skipCardClick.current=false
 // Leave taps to click so the repeat filter runs before selection changes.
 function move(ev:PointerEvent){
  if(ev.pointerId!==pointer)return
  const cell=locate(ev.clientX,ev.clientY)
  if(cell&&!skipCardClick.current){
   skipCardClick.current=true
   select(id)
  }
  hover.current=cell
 }
 function clear(){
  dragging.current=null;hover.current=null
  target.removeEventListener('pointermove',move)
  target.removeEventListener('pointerup',end)
  target.removeEventListener('pointercancel',end)
  target.removeEventListener('lostpointercapture',end)
 }
 function cancel(){
  clear()
  if(skipCardClick.current)select(old)
  skipCardClick.current=true
 }
 function end(ev:PointerEvent){
  if(ev.pointerId!==pointer)return
  if(ev.type!=='pointerup'){cancel();return}
  clear()
  const point=locate(ev.clientX,ev.clientY)
  if(point){
   if(!skipCardClick.current)select(id)
   skipCardClick.current=true
   place(point)
  }else if(skipCardClick.current)select(old)
 }
 dragging.current=cancel
 target.addEventListener('pointermove',move)
 target.addEventListener('pointerup',end)
 target.addEventListener('pointercancel',end)
 target.addEventListener('lostpointercapture',end)
 }
 useLayoutEffect(()=>{
  if(covered||dialog||drafting||draftCooldown||b.finished){
   dragging.current?.()
   inform(undefined)
   return
  }
  if(b.paused){setDialog('pause');return}
  // Pop unmounts while the arena is still inert. Restore only after the
  // last dialog (including settings or help) has released the battlefield.
  returnFocus.current?.focus({preventScroll:true})
  returnFocus.current=null
 },[portrait,covered,dialog,b,drafting,draftCooldown,b.finished])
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
 // Measure the actual safe area. Browser chrome may resize it mid-battle.
 if(!portrait)return
 const el=canvas.current!
 function measure(){
  const {width,height}=el.getBoundingClientRect()
  if(width&&height)setVertical(prev=>prev&&prev.width===prev.height*(width/height)?prev:new BoardView(true,width/height))
 }
 measure()
 const resize=new ResizeObserver(measure)
 resize.observe(el)
 return ()=>resize.disconnect()
 },[portrait])
 useLayoutEffect(()=>{
 if(view===portraitView)return
 const renderer=new Renderer(canvas.current!,b,view)
 hover.current=null
 let raf=0,last=performance.now(),lastHud=0
 function frame(now:number){
 const delta=Math.min(.12,Math.max(0,(now-last)/1000));last=now
 // Reading rules blocks input, but only a suspended battle stops the clock.
 const frozen=b.paused||b.drafting||b.finished||docRef.current.covered
 if(!frozen)b.advance(delta*fast.current)
 const dt=frozen?0:delta
 if(!frozen||!lastHud||b.effects.length){
 const events=renderer.draw(dt,selected.current,docRef.current.cursor??hover.current,docRef.current.effects)
 for(const e of events)audio.play(e.kind,e.reaction)
 if(now-lastHud>75||b.finished||b.drafting){
  if(b.drafting&&isInfoDialog(docRef.current.dialog))setDialog(null)
  // Death, swallowing or a drain can remove the last affordable target.
  // Manual entry still allows inspecting routes at any balance.
  if(!frozen&&b.active&&continuingEvolution.current&&!b.canEvolveAgain())select(null)
  b.publish();lastHud=now
 }
 }
 finish.current()
 raf=requestAnimationFrame(frame)
 }
 raf=requestAnimationFrame(frame)
 return ()=>{cancelAnimationFrame(raf);dragging.current?.()}
 },[b,view])
 // Keyboard and HUD handlers share the latest committed actions. Keep the
 // callbacks passed to memoized controls stable across unrelated renders.
 const actions={covered,dialog,sel,cursor,ready,team,view,feedback,draftCooldown,
  cancelEvolution,modal,select,pause,begin,place,choose,cycle,aimAt,leave,openSettings,upgrade,drag}
 const actionsRef=useRef(actions)
 useLayoutEffect(()=>{actionsRef.current=actions})
 const hud=useMemo(()=>({
  level:()=>actionsRef.current.modal('level'),
  weather:()=>actionsRef.current.modal('weather'),
  help:()=>actionsRef.current.modal('help'),
  bag:()=>actionsRef.current.modal('bag'),
  pause:()=>actionsRef.current.pause(),
  leave:()=>actionsRef.current.leave(),
  settings:()=>actionsRef.current.openSettings(),
  cycle:()=>actionsRef.current.cycle(),
  upgrade:(unit:Unit,cell:Aim)=>actionsRef.current.upgrade(unit,cell),
  drag:(e:ReactPointer<HTMLButtonElement>,id:number)=>actionsRef.current.drag(e,id),
  cardClick:(id:number,e:ReactMouse<HTMLButtonElement>)=>{
   if(e.detail===0||!skipCardClick.current)actionsRef.current.choose(id,e.detail===0)
  },
  hover:(id:number)=>{inform(undefined);setHoverCard(id)},
  leaveCard:()=>setHoverCard(-1),
  choose:(id:Selection,keyboard?:boolean)=>actionsRef.current.choose(id,keyboard),
  begin:()=>actionsRef.current.begin()
 }),[])
 useEffect(()=>{
 function key(e:KeyboardEvent){
 const state=actionsRef.current
 if(state.covered||b.finished||e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.target instanceof HTMLElement&&(e.target.isContentEditable||e.target.matches('input,textarea,select')))return
 if(b.drafting||state.draftCooldown)return
 lastTap.current=null
 if(e.key==='Escape'&&!e.repeat){
  if(state.dialog==='evolve')state.cancelEvolution()
  else if(state.dialog)state.modal(null)
  else if(dragging.current)dragging.current()
  else if(state.sel!==null||state.feedback&&('error' in state.feedback||'cell' in state.feedback))state.select(null)
  else state.pause()
  return
 }
 if(state.dialog||dragging.current)return
 const step=directions[e.key]
 if(state.sel!==null&&step){
  e.preventDefault()
  const from=state.cursor??hover.current??centre
  state.aimAt(state.view.step(from,...step))
  return
 }
 if(e.repeat)return
 // Keep native Space / Enter activation on buttons, even during targeting.
 if(e.target===document.body||e.target===canvas.current){
  if(e.code==='Space'){e.preventDefault();if(state.ready)state.begin();else state.pause()}
  if(e.key==='Enter'&&state.sel!==null){e.preventDefault();state.place(state.cursor??hover.current)}
 }
 if(/^[1-9]$/.test(e.key)&&+e.key<=state.team.length)state.choose(state.team[+e.key-1],true)
 if(e.code==='KeyE')state.choose('event',true)
 if(e.code==='KeyQ')state.choose('rain',true)
 if(e.code==='KeyU')state.choose('evolve',true)
 if(e.code==='KeyR')state.choose('recycle',true)
 if(e.code==='KeyF')state.cycle()
 }
 function blur(){if(document.hidden&&(b.active||b.drafting))actionsRef.current.modal('pause')}
 window.addEventListener('keydown',key);document.addEventListener('visibilitychange',blur)
 return ()=>{window.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',blur)}
 },[b])
 const trackLength=endless?endlessBossInterval:b.total,trackWave=endless?wave%trackLength:wave
 const climax=hasBoss||trackWave===trackLength-1
 const musicScene=sceneForLevel(l,phase==='pause'||drafting?'playing':phase,climax)
 const musicIntensity=musicScene==='boss'?1:musicScene==='prep'?.34:musicScene==='victory'||musicScene==='defeat'?.8:Math.min(1,.58+wave*.055)
 useEffect(()=>{audio.setScene(musicScene,musicIntensity)},[musicScene,musicIntensity])
 useEffect(()=>{audio.setEventTheme(l.event)},[l.event])
 // Reserve space for targets from preparation through the last wave, even
 // while inspecting a cell or aiming a skill temporarily hides the buttons.
 const hasBossParts=l.world?.kind==='boss'||l.world?.kind==='bossRush'
 const aim=useBattleSelector(b,()=>cursor??(sel===null?null:hover.current))
 const obstacle=useBattleSelector(b,x=>aim&&typeof sel==='number'?x.deploymentObstacle(aim.col,aim.row):undefined)
 const guard=useBattleSelector(b,x=>{
  if(!feedback||!('cell' in feedback))return
  const {actor,cell}=feedback
  return actor&&'battleLevel' in actor&&!actor.tree&&actor.hp>0&&x.at(cell.col,cell.row)===actor?actor:undefined
 })
 const cursorPoint=guard?view.point(guard.x,guard.y):aim&&(cursor||obstacle)&&view.point(aim.col+.5,aim.row)
 return <div className="field" onClickCapture={filterRepeat} onContextMenu={e=>{
  if(dialog==='evolve'){e.preventDefault();lastTap.current=null;cancelEvolution()}
 }}>
 <div className={'arena'+(portrait?' portraitBattle':'')+(hasBossParts?' withBossParts':'')+(event?' festivalArena':'')+(hasEvolution?' withEvolution':'')} inert={covered||drafting||draftCooldown||!!dialog||!!reward}
 onDoubleClick={e=>{e.preventDefault();e.stopPropagation()}}
 onContextMenu={e=>{e.preventDefault();lastTap.current=null;dragging.current?.();select(null)}}
 style={event?{'--theme-light':event.colors[0],'--theme-base':event.colors[2]} as CSSProperties:undefined}>
 <div className="scene" style={portrait?undefined:landscapeStyle}>
 {/* A touch synthesizes click after pointerup. Open the panel on that final
     event so the same tap cannot also select a newly mounted branch. */}
 <canvas ref={canvas} className={'world '+(sel!==null?'aiming':'')} tabIndex={0} aria-label={portrait?'战场 · 九行五列，敌人从上方进攻，树心在下方':'战场 · 五行九列'} aria-describedby="fieldTip"
 style={obstacle?{cursor:'not-allowed'}:undefined}
 onPointerMove={e=>{hover.current=point(e)}} onPointerLeave={()=>hover.current=null}
 onClick={e=>{
  if(e.button!==0||dragging.current)return
  const leader=b.boss
  if(leader?.encounter&&selected.current===null){
   const r=e.currentTarget.getBoundingClientRect()
   const part=bossTarget(leader,view,(e.clientX-r.left)*view.width/r.width,(e.clientY-r.top)*view.height/r.height)
   if(part&&b.focusPart(part.id)){inform(undefined);b.publish();return}
  }
  place(point(e))
 }}/>
 {cursorPoint&&<span className="aimCursor" aria-hidden="true" style={{
  left:cursorPoint.x/view.width*100+'%',top:cursorPoint.y/view.height*100+'%',
  width:view.cw/view.width*100+'%',height:view.ch/view.height*100+'%',
  display:'grid',placeItems:'center',borderColor:obstacle?'#ff705d':undefined
 }}>{obstacle&&<Ban size="58%" color="#fff5d9" fill="#ae2a20" strokeWidth={3}/>}</span>}
 {b.active&&b.upcoming.slice(0,1).map(s=>{
  if(s.at-b.waveTime>=1.6)return null
  const entry=view.point(BOARD_COLS+.5,s.row)
  return <span className="incoming" key={s.row} style={{left:entry.x/view.width*100+'%',top:entry.y/view.height*100+'%'}}>!</span>
 })}
 </div>
 <BattleTop battle={b} portrait={portrait} speed={speed}
  onLevel={hud.level} onWeather={hud.weather} onHelp={hud.help}
  onPause={hud.pause} onLeave={hud.leave} onSettings={hud.settings} onCycle={hud.cycle}/>
 <BattleFieldReadout battle={b} portrait={portrait} view={view} profile={p} sel={sel} cursor={cursor}
  aim={aim} obstacle={obstacle} guard={guard} hoverCard={hoverCard} feedback={feedback} continuingEvolution={continuingEvolution.current}
  onWeather={hud.weather} onHelp={hud.help} onUpgrade={hud.upgrade}/>
 <div className="dock">
  <BattleEnergy battle={b} onOpen={hud.bag}/>
  <BattleHand battle={b} team={team} sel={sel} portrait={portrait} onDrag={hud.drag}
   onCardClick={hud.cardClick} onHover={hud.hover} onLeave={hud.leaveCard}/>
  <BattleTools battle={b} sel={sel} hasEvolution={hasEvolution} onChoose={hud.choose}/>
  <BattleBegin battle={b} onBegin={hud.begin}/>
 </div>
 </div>
 {b.build.choices.length>0&&<Draft key={wave} battle={b} open={drafting&&!covered&&!dialog}
   onChosen={finishDraft} pause={pause} review={()=>modal('build')}/>}
 {(dialog==='build'||dialog==='pauseBuild')&&
  <BuildLog battle={b} close={()=>modal(dialog==='pauseBuild'?'pause':null)}/>}
 {dialog==='pause'&&<Pop title="战斗暂停" close={()=>modal(null)}>
 <div className="stack">
 <p>{label(l)}　{l.name}　·　第 {wave+1} 波</p>
 <button className="gold" onClick={()=>modal(null)}><Play fill="currentColor"/>继续游戏</button>
 <button className="btn" onClick={()=>play(l)}><RotateCcw/>重新挑战</button>
 <button className="btn" onClick={()=>{setDialog(null);settings()}}><Settings/>游戏设置</button>
 {(b.build.total>0||b.build.chimes>0)&&<button className="btn" onClick={()=>modal('pauseBuild')}><BookOpen/>本局构筑 · {b.build.total}</button>}
 {endless&&!ready&&<button className="btn" onClick={()=>b.retreat()}>撤离结算</button>}
 <button className="btn" onClick={leave}><LogOut/>返回家园</button>
 </div></Pop>}
 {dialog==='exit'&&<Pop title="离开战场" close={()=>modal(null)}><p>离开将放弃本场进度与收益，已使用的道具不会返还。</p><div className="row center"><button className="btn" onClick={home}>放弃对局</button><button className="gold" onClick={()=>modal(null)}>继续守护</button></div></Pop>}
 {dialog==='level'&&<Pop title={label(l)+'　'+l.name} close={()=>modal(null)} wide><LevelInfo level={l} portrait={portrait}/><button className="gold centerBtn" onClick={()=>modal(null)}><Shield/>返回战线</button></Pop>}
 {dialog==='help'&&<Guide battle={b} close={()=>modal(null)}/>}
 {dialog==='evolve'&&evolution&&<EvolutionPanel battle={b} view={view} unit={evolution} close={cancelEvolution} evolve={evolve}/>}
 {dialog==='weather'&&<Environment battle={b} view={view} close={()=>modal(null)} rules={()=>modal('level')}/>}
 {dialog==='bag'&&<Pop title="战斗背包" close={()=>modal(null)} wide>
 <div className="battleSupplies">
 <p>{ready?'备战时使用的限时补给从开战起计时。':'背包打开时战斗暂停。'}同种增益生效期间不能重复使用。</p>
 {goods.map((g,i)=>{
  if(g.effect==='fertilizer')return null
  const issue=b.itemIssue(i,p)
  return <div className="listItem" key={g.effect}>
   <Icon name={g.icon} size={64}/>
   <div className="grow"><strong>{g.name} × {p.bag[i]}</strong>
    <p>{g.effect==='bottle'?`战斗中补充 ${b.bottleDew} 灵露`:g.desc}</p></div>
   <button className="btn" disabled={!!issue} aria-label={issue?g.name+'，'+issue:'使用'+g.name}
    onClick={()=>{if(update(s=>b.useItem(i,s))){inform(undefined);modal(null);b.publish()}}}>{issue||'使用'}</button>
  </div>
 })}
 </div></Pop>}
 {reward&&<BattleResult battle={b} reward={reward} p={p} home={home} play={play}/>}
 </div>
}

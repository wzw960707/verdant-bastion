import {partIds,partNames} from '../game/advancement'
import {bossTarget} from '../art/worldMap'
import {boons} from '../game/boons'
import {trioName} from '../game/powers'
import {useCallback,useEffect,useLayoutEffect,useRef,useState,type PointerEvent as ReactPointer,type MouseEvent as ReactMouse,type CSSProperties} from 'react'
import {Ban,House,Play,Settings,Info,BookOpen,RotateCcw,LogOut,ChevronRight,CloudRain,CloudLightning,Flower2,Snowflake,Hand,Backpack,Shield,Lock} from 'lucide-react'
import {BuildLog,Draft} from './Draft'
import {Environment} from './Environment'
import {recipes,reactionIds} from '../game/reactions'
import {EvolutionPanel} from './EvolutionPanel'
import {canEvolve,canEvolveUnit,escortHint,evolutionHint,wallStatus,evolutions,type EvolutionId} from '../game/evolution'
import {type Battle,type Enemy,type Unit} from '../game/battle'
import {warningSeconds} from '../game/disaster'
import {type Reward,settle,masteryKey,masteryBonus,maxTeamSlots} from '../game/profile'
import {cellAt,Renderer,type Aim,type Selection} from '../art/render'
import {festivalTip} from '../game/festival'
import {festivalIcons} from '../art/festival'
import {BoardView,landscapeView} from '../art/board'
import {endlessBossInterval,isChallenge,label,modeNames,pursuitMultiplier,nextStoryLevel,levelObjective} from '../game/levels'
import {bossRushTitle} from '../game/worlds'
import {BOARD_COLS,BOARD_ROWS,elements,guards,goods,weathers,monsterFor} from '../game/content'
import {audio,sceneForLevel} from '../audio/sound'
import {battleText,Icon,LevelInfo,Pop,Portrait,type Actions} from './common'
type Dialog='pause'|'bag'|'exit'|'level'|'weather'|'evolve'|'build'|'pauseBuild'|null
type Props=Actions&{battle:Battle;home:()=>void;covered:boolean}
const portraitView=new BoardView(true)
const centre={col:Math.floor(BOARD_COLS/2),row:Math.floor(BOARD_ROWS/2)}
const directions:Record<string,[number,number]>={
 ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]
}
// Keep a live reference while inspecting an actor. A later occupant of the
// same square must never inherit the previous unit's details.
type Inspection={cell:Aim;actor?:Unit|Enemy}
type Feedback={error:string|(()=>string)}|{upgraded:Unit}|Inspection
function inspect(b:Battle,{cell:{col,row},actor}:Inspection){
 if(actor){
  if(actor.hp<=0)return ''
  const health=Math.ceil(actor.hp)+'/'+actor.max
  if('stage' in actor){
   const m=monsterFor(actor.id)
   if(actor.encounter)return actor.encounter.definition.name+' · '+health+' · 阶段 '+actor.encounter.phase+' · 点击发光部位集火'
   const ice=b.festival?.frozenFor(actor)
   const state=ice?'冰封 '+Math.ceil(ice)+' 秒 · 直击碎冰':b.festival?.isSoaked(actor)?'已打湿 · 下次浪涌额外推退一格':actor.hidden?'潜行中':''
   const stats=b.festival&&b.level.mode==='endless'?'攻击 '+Math.round(actor.attack)+' · 护甲 '+actor.armor:''
   return [m.name,health,stats,state].filter(Boolean).join(' · ')+'　'+m.desc
  }
  if(b.at(col,row)!==actor)return ''
  if(actor.tree)return '护送古树 · '+health+'　守住这棵古树，倒下即失败。不能进化或回收。'
  const trait=b.build.traits.get(actor.id)
  const name=guards[actor.id].name+(trait?' · '+boons[trait].name:'')+wallStatus(actor)
  const detail=b.skillText(actor.id,actor.evolution)
  const effects=[['冰封',actor.frozen],['灼烧',actor.scorch],['中毒',actor.poison],['减速',actor.jam]] as const
  const status=effects.filter(([,t])=>t>1e-9).map(([name,t])=>name+' '+Math.ceil(t-1e-9)+' 秒')
  if(b.disaster.targets(col,row))status.unshift(b.disaster.theme.name+'预警')
  const site=b.terrain.describe(col,row,b.waveTime,actor.id)
  return [name,health,...status].join(' · ')+'　'+detail+(site?'　'+site:'')
 }
 return b.terrain.describe(col,row,b.waveTime)||'先在下方选择一名守卫'
}
export function BattleScreen({battle:b,p,update,play,home,settings,help,covered}:Props){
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
 const [upgrade,setUpgrade]=useState<{unit:Unit;selection?:EvolutionId}>()
 const continuingEvolution=useRef(false)
 const [dialog,setDialog]=useState<Dialog>(null)
 const [,redraw]=useState(0)
 const [reward,setReward]=useState<Reward|null>(null)
 const [hoverCard,setHoverCard]=useState(-1)
 const settled=useRef(false),wasActive=useRef(false)
 const portrait=(window.visualViewport?.height??window.innerHeight)>(window.visualViewport?.width??window.innerWidth)
 const [vertical,setVertical]=useState<BoardView>()
 const view=portrait?(vertical??portraitView):landscapeView
 const effects=p.settings.effects,drafting=b.drafting
 const docRef=useRef({dialog,covered,effects,cursor})
 docRef.current={dialog,covered,effects,cursor}
 const dragging=useRef<null|(()=>void)>(null)
 const skipCardClick=useRef(false)
 const lastTap=useRef<{target:Element;cell:Aim|null;x:number;y:number;time:number}|null>(null)
 const festival=b.festival,event=b.event
 const finish=useRef(()=>{})
 const team=b.profile.team
 const hasEvolution=team.some(canEvolve)||b.units.some(canEvolveUnit)
 const l=b.level,ready=b.phase==='ready', endless=l.mode==='endless'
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
 function suspend(){
  const el=document.activeElement
  if(el instanceof HTMLElement&&el.closest('.arena'))returnFocus.current=el
  if(b.active||b.drafting){b.pause();wasActive.current=true}
 }
 function modal(d:Dialog){
 if(d)suspend()
 if(!d&&wasActive.current&&b.paused){b.pause();wasActive.current=false}
 setDialog(d)
 }
 function dismissEvolution(){
  setUpgrade(undefined)
  modal(null)
 }
 function cancelEvolution(){
  dismissEvolution()
  select(null)
 }
 function evolve(id:EvolutionId){
  if(!upgrade)return
  // Resuming and spending happen in the same event, before the next frame.
  dismissEvolution()
  const error=b.evolve(upgrade.unit,id)
  if(error){select(null);warn(error);return}
  if(b.canEvolveAgain()){
   continuingEvolution.current=true
   returnFocus.current=canvas.current
  }else select(null)
  inform({upgraded:upgrade.unit});audio.play('claim')
 }
 const finishDraft=useCallback(()=>{
  select(null)
  returnFocus.current=canvas.current
  redraw(n=>n+1)
 },[])
 function openSettings(){suspend();settings()}
 function openHelp(){suspend();help()}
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
 return cellAt((clientX-r.left)/r.width*view.width,(clientY-r.top)/r.height*view.height,view)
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
  setUpgrade({unit:u})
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
  if(!b.canDeployAgain(id))select(null)
  if(error)warn(()=>{
   const quote=b.deploymentQuote(id,col,row)
   return typeof quote==='string'?quote:''
  })
  else redraw(n=>n+1)
  return
 }
 const msg=id==='rain'?b.meteor(col,row):id==='event'?b.eventAction(col,row):b.recycle(col,row)
 if(msg)warn(msg)
 else{
  if(id==='event'&&event)audio.playEvent(event.id,'open')
  if(id!=='event'||!festival?.nodes.length)select(null)
  redraw(n=>n+1)
 }
 }
 // A canvas is one DOM element, even when two quick clicks land in different
 // cells. Touch browsers may report detail=1 on both taps.
 function filterRepeat(e:ReactMouse<HTMLDivElement>){
  const prev=lastTap.current
  lastTap.current=null
  if(e.detail===0||e.button!==0||!(e.target instanceof Element))return
  const target=e.target.closest('.hand .gcard,canvas.world,.confirmEvolution')
  if(target?.matches('.gcard')&&skipCardClick.current)return
  const cell=target===canvas.current?locate(e.clientX,e.clientY):null
  if(prev){
   const quick=e.timeStamp-prev.time<320
   const same=target===prev.target&&cell?.col===prev.cell?.col&&cell?.row===prev.cell?.row
   // A double tap can cross the dialog boundary in either direction.
   const through=((dialog==='evolve'&&prev.target===canvas.current)||
    (prev.target.matches('.confirmEvolution')&&target===canvas.current))&&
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
  if(covered||dialog||drafting||b.finished){
   dragging.current?.()
   inform(undefined)
   return
  }
  if(b.paused){setDialog('pause');return}
  // Pop unmounts while the arena is still inert. Restore only after the
  // last dialog (including settings or help) has released the battlefield.
  returnFocus.current?.focus({preventScroll:true})
  returnFocus.current=null
 },[portrait,covered,dialog,b,drafting,b.finished])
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
 const frozen=b.paused||b.drafting||b.finished||docRef.current.covered||docRef.current.dialog!==null
 if(!frozen)b.advance(delta*fast.current)
 const dt=frozen?0:delta
 if(!frozen||!lastHud||b.effects.length){
 const events=renderer.draw(dt,selected.current,docRef.current.cursor??hover.current,docRef.current.effects)
 for(const e of events)audio.play(e.kind,e.reaction)
 if(now-lastHud>75||b.finished||b.drafting){
  // Death, swallowing or a drain can remove the last affordable target.
  // Manual entry still allows inspecting routes at any balance.
  if(!frozen&&b.active&&continuingEvolution.current&&!b.canEvolveAgain())select(null)
  redraw(n=>n+1);lastHud=now
 }
 }
 finish.current()
 raf=requestAnimationFrame(frame)
 }
 raf=requestAnimationFrame(frame)
 return ()=>{cancelAnimationFrame(raf);dragging.current?.()}
 },[b,view])
 useEffect(()=>{
 function key(e:KeyboardEvent){
 if(covered||b.finished||e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.target instanceof HTMLElement&&(e.target.isContentEditable||e.target.matches('input,textarea,select')))return
 if(b.drafting)return
 lastTap.current=null
 if(e.key==='Escape'&&!e.repeat){
  if(dialog==='evolve')cancelEvolution()
  else if(dialog)modal(null)
  else if(dragging.current)dragging.current()
  else if(sel!==null||feedback&&'error' in feedback)select(null)
  else pause()
  return
 }
 if(dialog||dragging.current)return
 const step=directions[e.key]
 if(sel!==null&&step){
  e.preventDefault()
  const from=cursor??hover.current??centre
  aimAt(view.step(from,...step))
  return
 }
 if(e.repeat)return
 // Keep native Space / Enter activation on buttons, even during targeting.
 if(e.target===document.body||e.target===canvas.current){
  if(e.code==='Space'){e.preventDefault();if(ready)begin();else pause()}
  if(e.key==='Enter'&&sel!==null){e.preventDefault();place(cursor??hover.current)}
 }
 if(/^[1-9]$/.test(e.key)&&+e.key<=team.length)choose(team[+e.key-1],true)
 if(e.code==='KeyE')choose('event',true)
 if(e.code==='KeyQ')choose('rain',true)
 if(e.code==='KeyU')choose('evolve',true)
 if(e.code==='KeyR')choose('recycle',true)
 if(e.code==='KeyF')cycle()
 }
 function blur(){if(document.hidden&&(b.active||b.drafting))modal('pause')}
 window.addEventListener('keydown',key);document.addEventListener('visibilitychange',blur)
 return ()=>{window.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',blur)}
 },[b,covered,dialog,view,sel,cursor,ready,speed,team,hasEvolution,feedback])
 const trackLength=endless?endlessBossInterval:b.total,trackWave=endless?b.wave%trackLength:b.wave
 const climax=!!b.boss||trackWave===trackLength-1
 const musicScene=sceneForLevel(l,b.phase==='pause'||b.phase==='draft'?'playing':b.phase,climax)
 const musicIntensity=musicScene==='boss'?1:musicScene==='prep'?.34:musicScene==='victory'||musicScene==='defeat'?.8:Math.min(1,.58+b.wave*.055)
 useEffect(()=>{audio.setScene(musicScene,musicIntensity)},[musicScene,musicIntensity])
 useEffect(()=>{audio.setEventTheme(l.event)},[l.event])
 const Weather=[null,CloudRain,Flower2,Snowflake,CloudLightning,null][l.weather]
 const win=b.phase==='won',nextLevel=nextStoryLevel(l)
 // Reserve space for targets from preparation through the last wave, even
 // while inspecting a cell or aiming a skill temporarily hides the buttons.
 const hasBossParts=l.world?.kind==='boss'||l.world?.kind==='bossRush'
 const leader=b.boss,encounter=leader?.encounter
 const bossWarning=encounter?.warning
 const worldHint=b.world?.progress(b)
 const chiefHint=encounter?(bossWarning?bossWarning.skill.name+' · '+Math.max(0,bossWarning.endsAt-encounter.time).toFixed(1)+' 秒 · '+bossWarning.skill.hint:
  encounter.definition.name+' · 阶段 '+encounter.phase+' · '+(encounter.parts.find(part=>part.id===leader?.focus)?.name??'点选部位集火')):''
 const info=hoverCard>=0?hoverCard:typeof sel==='number'?sel:-1
 const {theme,warning,impact}=b.disaster
 const remaining=warning?Math.ceil(warning.at-b.waveTime-1e-9):0
 const affinity='契合 '+theme.elements.map(el=>elements[el]).join('、')+' · 其他元素攻击仅 '+theme.offThemePercent+'%'
 const disasterHint=warning?`${theme.name} · ${remaining} 秒后攻击标记格 · ${theme.damage} 点伤害，${theme.effect}`:
  impact?theme.name+' · '+(impact.hits?'命中 '+impact.hits+' 名守卫':'已避开'):''
 const eventHint=festival&&event?(ready?
  festivalTip(event):
  b.eventText+'　'+festival.action.name+(festival.cooldown>0?' '+Math.ceil(festival.cooldown)+' 秒':'可用')):''
 const challenge=!endless&&event&&festival&&!p.claims.includes(masteryKey(event.id))?festival.masteryHint(b.wave):''
 const status=b.messageTime>0?b.message:eventHint
 const boosts=b.supplyStatus
 const action=typeof sel==='number'?guards[sel].name+' · '+b.elementHint(sel):sel==='rain'?'星雨':sel==='event'?festival?.action.name:sel==='evolve'?'进化':'回收'
 const aim=cursor??hover.current
 const obstacle=aim&&typeof sel==='number'&&b.deploymentObstacle(aim.col,aim.row)
 const site=obstacle||(aim&&typeof sel==='number'?[
  b.disaster.targets(aim.col,aim.row)?theme.name+'危险格':'',
  b.terrain.describe(aim.col,aim.row,b.waveTime,sel),
  b.enemies.some(e=>e.hp>0&&e.y===aim.row&&Math.floor(e.x)===aim.col)&&typeof b.deploymentQuote(sel,aim.col,aim.row)==='number'?'可与敌人同格部署':''
 ].filter(Boolean).join(' · '):'')
 const target=aim&&b.at(aim.col,aim.row)
 const refund=sel==='recycle'&&target&&!target.tree?'返还 '+b.refund(target)+' 灵露（'+(ready?'备战全额':b.combatRefund+'%')+'）':''
 const evolveHint=sel==='evolve'?(target?.evolution?evolutions[target.evolution.id].name+(target.id===7?' · 引爆即施放终技':' · 查看终技与蓄力'):
  continuingEvolution.current?'选择下一位守卫 · 再点进化取消':'选择高亮守卫 · 预览三条路线'):''
 const targetHint=target?.tree&&(sel==='evolve'||sel==='recycle')?escortHint:evolveHint||refund
 const error=feedback&&'error' in feedback?feedback.error:''
 const detail=feedback&&'cell' in feedback?inspect(b,feedback):typeof error==='function'?error():error
 const upgraded=feedback&&'upgraded' in feedback&&feedback.upgraded
 const success=upgraded&&upgraded.hp>0&&upgraded.evolution?'进化成功 · '+evolutions[upgraded.evolution.id].name+
  (sel==='evolve'?' · 继续选择守卫':''):''
 const last=b.fields.last
 const reaction=last&&last.until>b.time?recipes[last.id]:null
 const screenCell=cursor&&view.grid(cursor.col,cursor.row)
 const cursorPoint=aim&&(cursor||obstacle)&&view.point(aim.col+.5,aim.row)
 const contextHint=screenCell?`${action} · 第 ${screenCell.row+1} 行 第 ${screenCell.col+1} 列　${targetHint||site||'方向键选格 · Enter 确认 · Esc 取消'}`:
 targetHint?targetHint:sel==='event'&&festival?festival.action.aim:sel==='recycle'?'选择守卫回收 · 备战全额返还，开战后返还 '+b.combatRefund+'%':sel==='rain'?'选择星雨中心 · 轰击 3 × 3 区域':
 site?action+' · '+site:info>=0?guards[info].name+' · '+b.skillText(info):
 chiefHint?chiefHint:
 disasterHint?disasterHint:
 festival?(challenge&&!ready?status+'　'+challenge:status):b.messageTime>0?b.message:
 worldHint?worldHint:
 reaction?reaction.name+' · '+reaction.description:
 boosts?boosts:
 b.pursuing?'追击 · 相邻的不同属性守卫伤害 ×'+pursuitMultiplier(l):
 ready&&b.challenge?modeNames[l.mode]+' · 敌军非穿透减伤 '+Math.round(b.challenge.reduction*100)+'% · 建议搭配穿透与控制':
 ready&&l.mode==='story'&&l.index>=5&&p.settings.guide?'后段敌军更强 · 进阶守卫、装备秘宝，善用局内进化与赐福':
 ready&&p.settings.guide?(portrait?'敌人从上方来袭 · 选守卫布阵，保护下方树心':p.tutorial?'点下方守卫，再点草地部署 · 点天气查看地形与反应':'自由布阵 · '+levelObjective(l,portrait)+' · 点天气查看地形'):''
 // The portrait strip fits the festival briefing on its own. The stage panel keeps the full affinity rules.
 const showTheme=ready&&!encounter&&!(portrait&&festival)&&sel===null&&info===-1&&!success
 const hint=detail&&(portrait||sel===null||detail===obstacle)?'':success||(showTheme?theme.name+' · '+affinity+(contextHint?'　'+contextHint:''):contextHint)
 const weatherButton=<button className="weather hud" title="天气、地形与元素反应" aria-label={weathers[l.weather]+' · 地形与元素反应'} onClick={()=>modal('weather')}>{Weather?<Weather/>:<Icon name={l.weather===5?'moon':'sun'} size={43}/>}{!portrait&&weathers[l.weather]}</button>
 const guideButton=<button className="round battleHelp" aria-label="战斗指南" onClick={openHelp}><BookOpen/></button>
 return <div className="field" onClickCapture={filterRepeat} onContextMenu={e=>{
  if(dialog==='evolve'){e.preventDefault();lastTap.current=null;cancelEvolution()}
 }}>
 <div className={'arena'+(portrait?' portraitBattle':'')+(hasBossParts?' withBossParts':'')+(event?' festivalArena':'')+(hasEvolution?' withEvolution':'')} inert={covered||drafting||!!dialog||!!reward}
 onDoubleClick={e=>{e.preventDefault();e.stopPropagation()}}
 onContextMenu={e=>{e.preventDefault();lastTap.current=null;dragging.current?.();select(null)}}
 style={event?{'--theme-light':event.colors[0],'--theme-base':event.colors[2]} as CSSProperties:undefined}>
 <div className="scene">
 {/* A touch synthesizes click after pointerup. Open the panel on that final
     event so the same tap cannot also select a newly mounted branch. */}
 <canvas ref={canvas} className={'world '+(sel!==null?'aiming':'')} tabIndex={0} aria-label={portrait?'战场 · 九行五列，敌人从上方进攻，树心在下方':'战场 · 五行九列'} aria-describedby={hint||detail?'fieldTip':undefined}
 style={obstacle?{cursor:'not-allowed'}:undefined}
 onPointerMove={e=>{hover.current=point(e)}} onPointerLeave={()=>hover.current=null}
 onClick={e=>{
  if(e.button!==0||dragging.current)return
  if(leader?.encounter&&selected.current===null){
   const r=e.currentTarget.getBoundingClientRect()
   const part=bossTarget(leader,view,(e.clientX-r.left)*view.width/r.width,(e.clientY-r.top)*view.height/r.height)
   if(part&&b.focusPart(part.id)){inform(undefined);redraw(n=>n+1);return}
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
 <div className="battleTop">
 <button className="round homeButton battleControl" aria-label="返回家园" title="返回家园" onClick={leave}><Icon name="battleHome" size={52}/></button>
 <button className="stageTag hud" aria-label={label(l)+' '+l.name+' · 树心 '+b.hp+'/5'} onClick={()=>modal('level')}><div><span className={l.mode==='story'||b.challenge?'':'modeName'}>{b.challenge?modeNames[l.mode].slice(0,2):l.mode==='special'?'特殊':l.mode==='rush'?'连战':label(l)}</span>{portrait&&event?event.name.split(' · ').at(-1):l.mode==='rush'?bossRushTitle:l.name}<Info size={21}/></div>
 <div className="hearts">{Array.from({length:5},(_,i)=><Icon key={i} name="heart" size={32} className={i>=b.hp?'spent':''}/>)}</div></button>
 <button className={'wave hud'+(warning?' danger':'')} onClick={()=>modal('level')}>
 <div className="waveText" aria-live="polite" aria-atomic="true">{warning?
  <>{theme.name} <strong>{remaining}s</strong></>:<>第 <strong>{b.wave+1}</strong> <i>/</i> {endless?'∞':b.total} 波</>}</div>
 <div className="track"><div style={{width:(warning?(warning.at-b.waveTime)/warningSeconds:(trackWave+(ready?0:b.progress))/trackLength)*100+'%'}}/>
 {!warning&&Array.from({length:trackLength-1},(_,i)=>trackLength>=10&&(i+1)%5!==0?null:<i key={i} className={trackWave>i?'past':''} style={{left:(i+1)*100/trackLength+'%'}}/>)}</div>
 <Icon name="flag" size={55}/><Icon name="skull" size={46}/></button>
 <div className="topright">
 {!portrait&&weatherButton}
 <button className="speed hud battleControl" data-speed={speed} aria-label="切换倍速" aria-description={'当前 '+speed+' 倍速'} aria-keyshortcuts="F" title="切换倍速 F" onClick={cycle}><Icon name="battleSpeed" size={44}/>{speed}×</button>
 {!portrait&&guideButton}
 <button className="round battleControl" title="暂停 空格" aria-label="暂停" onClick={pause}><Icon name="battlePause" size={52}/></button>
 <button className="round battleControl" aria-label="设置" title="设置" onClick={openSettings}><Icon name="battleSettings" size={52}/></button>
 </div>
 </div>
 <div className="fieldReadout">
  {portrait&&weatherButton}
  <div id="fieldTip" className="fieldMessages" aria-live={cursor||detail?'polite':'off'}>
  {encounter&&!detail&&sel===null&&<div className="partTargets" role="group" aria-label="首领部位">
  {encounter.parts.map(part=><button key={part.id} aria-pressed={leader?.focus===part.id} disabled={!part.hp}
   className={bossWarning?.partId===part.id?'charging':''}
   onClick={()=>{b.focusPart(part.id);redraw(n=>n+1)}}>
   {part.name}<span>{part.hp?Math.ceil(part.hp/part.max*100)+'%':'已破'}</span></button>)}
 </div>}
 {hint&&<div className={'fieldTip '+(sel!==null?'notice':'')}>{ready&&info===-1&&!cursor&&!success&&<Hand size={23}/>}{battleText(hint,portrait)}</div>}
  {detail&&<div className="toast" role="status">{battleText(detail,portrait)}</div>}
  </div>
  {portrait&&guideButton}
 </div>
 <div className="dock">
 <button className="energy" onClick={()=>modal('bag')} aria-label="战斗背包" aria-description={boosts||undefined} title={boosts||'使用背包补给'}>
 <div className="halo"/><Icon name="dew" size={94}/><strong>{Math.floor(b.energy)}</strong>
 <small>+{+b.rate.toFixed(1)} / 秒</small><span><Backpack size={20}/></span></button>
 <div className="hand">
 {team.map((id,i)=>{
 const g=guards[id],cost=b.cost(id),match=b.disaster.matches(id)
 const tag=<span aria-hidden="true" className={'elementTag'+(!g.atk?' support':match?'':' weak')}>{elements[g.el]} {g.atk?b.attackPercent(id)+'%':'辅'}</span>
 return <button key={id} className={'gcard '+(event?.guard===id?'homeGuard ':'')+(sel===id?'active ':'')+(b.energy<cost?'poor':'')} style={{'--theme':g.theme} as CSSProperties}
 onPointerDown={e=>drag(e,id)} onClick={e=>{if(e.detail===0||!skipCardClick.current)choose(id,e.detail===0)}} aria-pressed={sel===id}
 onPointerEnter={e=>{if(e.pointerType==='mouse'){inform(undefined);setHoverCard(id)}}} onPointerLeave={()=>setHoverCard(-1)} aria-label={'部署'+g.name} aria-description={battleText(b.skillText(id),portrait)}>
 <Portrait id={id} profile={b.profile} size={138}/><span className="cost"><Icon name="dew" size={26}/>{cost}</span><span className="key">{i+1}</span>
 {g.name.length<4?<b>{tag}{g.name}</b>:<b className={g.name.length>4?'longLabel':'mediumLabel'}>{tag}<span>{g.name.slice(0,2)}</span><span>{g.name.slice(2)}</span></b>}</button>
 })}
 {Array.from({length:maxTeamSlots-team.length},(_,i)=>
  <span className="lockedSlot" key={'locked'+i} title="在守卫殿堂用晶石解锁">
   <Lock aria-hidden="true"/>{team.length+i+1} 号位
  </span>)}
 </div>
 <div className="tools">
 {festival&&event&&<button className={'skill festivalSkill '+(sel==='event'?'active':'')} aria-label={festival.action.name} aria-pressed={sel==='event'}
 title={festival.action.name+' E · '+battleText(festival.action.aim,portrait)} onClick={e=>choose('event',e.detail===0)}>
 <span><Icon name={festivalIcons[event.id].action} size={67}/>{festival.cooldown>0&&<i>{Math.ceil(festival.cooldown)}</i>}</span>{festival.action.name}</button>}
 <button onClick={e=>choose('rain',e.detail===0)} className={'skill meteorSkill '+(sel==='rain'?'active':'')} title="星雨 Q · 范围攻击" aria-label="星雨" aria-keyshortcuts="Q" aria-pressed={sel==='rain'}>
 <span><Icon name="meteor" size={68}/>{b.starCD>0&&<i>{Math.ceil(b.starCD)}</i>}</span>星雨</button>
 {hasEvolution&&<button onClick={e=>choose('evolve',e.detail===0)} className={'skill evolutionSkill '+(sel==='evolve'?'active':'')} title="进化 U" aria-label="进化" aria-keyshortcuts="U" aria-pressed={sel==='evolve'}><span><Icon name="evolution" size={68}/></span>进化</button>}
 <button onClick={e=>choose('recycle',e.detail===0)} className={'skill '+(sel==='recycle'?'active':'')} title="回收 R" aria-label="回收" aria-pressed={sel==='recycle'}><span><Icon name="shovel" size={70}/></span>回收</button>
 </div>
 <div className="begin">
 {ready||b.breakTime>0?<button className="gold start" onClick={begin}><Icon name={ready?'swords':'flag'} size={55}/>{ready?'开始战斗':'迎击 '+Math.ceil(b.breakTime)}</button>:
 <div className="kills"><Icon name="skull" size={40}/>击退 <strong>{b.kills}</strong></div>}
 <button className="guideLink" onClick={openHelp}><BookOpen size={21}/>战斗指南</button>
 </div>
 </div>
 </div>
 {b.build.choices.length>0&&<Draft key={b.wave} battle={b} open={drafting&&!covered&&!dialog}
   onChosen={finishDraft} pause={pause} review={()=>modal('build')}/>}
 {(dialog==='build'||dialog==='pauseBuild')&&
  <BuildLog battle={b} close={()=>modal(dialog==='pauseBuild'?'pause':null)}/>}
 {dialog==='pause'&&<Pop title="战斗暂停" close={()=>modal(null)}>
 <div className="stack">
 <p>{label(l)}　{l.name}　·　第 {b.wave+1} 波</p>
 <button className="gold" onClick={()=>modal(null)}><Play fill="currentColor"/>继续游戏</button>
 <button className="btn" onClick={()=>play(l)}><RotateCcw/>重新挑战</button>
 <button className="btn" onClick={()=>{setDialog(null);settings()}}><Settings/>游戏设置</button>
 {(b.build.total>0||b.build.chimes>0)&&<button className="btn" onClick={()=>modal('pauseBuild')}><BookOpen/>本局构筑 · {b.build.total}</button>}
 {endless&&!ready&&<button className="btn" onClick={()=>b.retreat()}>撤离结算</button>}
 <button className="btn" onClick={leave}><LogOut/>返回家园</button>
 </div></Pop>}
 {dialog==='exit'&&<Pop title="离开战场" close={()=>modal(null)}><p>离开将放弃本场进度与收益，已使用的道具不会返还。</p><div className="row center"><button className="btn" onClick={home}>放弃对局</button><button className="gold" onClick={()=>modal(null)}>继续守护</button></div></Pop>}
 {dialog==='level'&&<Pop title={label(l)+'　'+l.name} close={()=>modal(null)} wide><LevelInfo level={l} portrait={portrait}/><button className="gold centerBtn" onClick={()=>modal(null)}><Shield/>返回战线</button></Pop>}
 {dialog==='evolve'&&upgrade&&<EvolutionPanel battle={b} view={view} {...upgrade}
  select={selection=>setUpgrade({...upgrade,selection})} close={cancelEvolution} confirm={evolve}/>}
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
    onClick={()=>{if(update(s=>b.useItem(i,s))){inform(undefined);modal(null)}}}>{issue||'使用'}</button>
  </div>
 })}
 </div></Pop>}
 {reward&&<Pop title={win?'守护成功':endless?(event?'节日无尽战报':'深渊战报'):'防线失守'} close={home} wide>
 <div className="result">
 {win?<div className="stars">{[0,1,2].map(i=><Icon name="star" className={i>=reward.stars?'spent':''} size={i===1?117:94} key={i}/>)}</div>:<p>{b.reason}　·　{b.challenge||l.mode==='story'&&l.index>=5?'进阶主力、装备秘宝，再尝试新的进化与赐福组合':'试试在薄弱战线增派守卫'}</p>}
 <h3>{isChallenge(l.mode)&&label(l)+'　'}{l.name}　·　第 {b.wave+1} 波</h3>
 {win&&isChallenge(l.mode)&&<p>{modeNames[l.mode]}最高分　<strong>{p.records[l.key]}</strong></p>}
 <p>击退 {b.kills}　 部署 {b.placed}　 用时 {Math.floor(b.time)} 秒　 得分 {reward.score}</p>
 {b.evolved>0&&<p>{Array.from(b.evolutionCounts,([id,n])=><span key={id}>{guards[id].name}进化 <strong>{n} 次</strong>　</span>)}终技发动 <strong>{b.ultimates} 次</strong></p>}
 {b.build.total>0&&<p>本局赐福　<strong>{b.build.total} 次</strong></p>}
 {b.build.chimes>0&&<p>隐藏组合 · {trioName} ×{b.build.chimes}</p>}
 {b.fields.counts.size>0&&<p className="reactionResult">本局元素反应　<strong>{b.fields.counts.size} / {reactionIds.length}</strong>　共触发 {[...b.fields.counts.values()].reduce((sum,n)=>sum+n,0)} 次</p>}
 <div className="prizes">{reward.first&&<strong>首次通关</strong>}<Icon name="coin"/>+{reward.coins}<Icon name="crystal"/>+{reward.gems}
 {reward.xp>0&&<><Icon name="book"/>+{reward.xp} 赛季经验</>}
 {reward.badgeXp>0&&!reward.xp&&<><Icon name="star"/>+{reward.badgeXp} 徽章经验</>}</div>
 {(reward.prismStones>0||partIds.some(id=>reward.parts[id]))&&<div className="materialDrops">
  {reward.prismStones>0&&<strong>彩石 +{reward.prismStones}</strong>}
  {partIds.map(id=>reward.parts[id]>0&&<span key={id}>{partNames[id]} +{reward.parts[id]}</span>)}
 </div>}
 {reward.newAchievements.length>0&&<p>解锁成就 · {reward.newAchievements.join('、')}</p>}
 {reward.guildTasks.length>0&&<p>公会任务可领取 · {reward.guildTasks.join('、')}</p>}
 {reward.xp>0&&reward.badgeXp>0&&<p>通行证已满级 · 另获 {reward.badgeXp} 徽章经验</p>}
 {reward.newBadges.length>0&&<p><strong>收藏年轮徽章 · {reward.newBadges.join('、')}</strong></p>}
 {event&&win&&<p className="festivalReward"><Icon name={festivalIcons[event.id].currency} size={34}/><strong>{event.currency} +{reward.tokens}</strong>{reward.mastery&&'（含技艺奖励 +'+masteryBonus+'）'}{reward.first&&<><Icon name={festivalIcons[event.id].badge} size={34}/>{event.badge} · {event.items[0]}</>}{reward.unlocked&&'　解锁 '+guards[event.guard].name}</p>}
 {win&&l.mode==='story'&&!nextLevel&&<p>树心亮起新的一圈年轮。潮群摘下面具，星舟再一次迎着春天启航。</p>}
 <div className="row center"><button className="btn" onClick={home}><House/>返回家园</button>
 <button className="btn" onClick={()=>play(l)}><RotateCcw/>再来一局</button>
 {win&&l.mode==='story'&&nextLevel&&<button className="gold" onClick={()=>play(nextLevel)}>下一关<ChevronRight/></button>}</div></div>
 </Pop>}
 </div>
}

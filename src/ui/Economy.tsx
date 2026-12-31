import {appearanceFor} from '../game/skins'
import {SkinPanel} from './SkinPanel'
import {describeBonuses,relicGemPrices,relicRarities,relics,relicSetIds,relicSets,skillBonuses,type RelicId,type RelicSetId} from '../game/relics'
import {RelicBuyButton} from './RelicBuyButton'
import {squadBonuses} from '../game/loadout'
import {memo,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {Check,ChevronRight,Clock,Gift,Lock,Plus,Sparkles,Sprout} from 'lucide-react'
import {audio} from '../audio/sound'
import {claim,claimPass,claimBonus,buy,buyPlotExpansion,previewPlotExpansion,maxPlots,harvestXp,tasks,crops,cropCare,cropSeconds,careBoost,careTools,tendPlots,type CareTool,type GardenAction} from '../game/profile'
import {canStoreCrop,cropDrops,cropResources,cropStock,previewSowing} from '../game/profile'
import {badgeProgress,itemLimit,passLevels,passXpCap,seasonBadges,seasonGain,taskXp,tierXp,type Profile} from '../game/profile'
import {goods,guards,seasons,mods,modInfo} from '../game/content'
import {makeLevel,calendar} from '../game/levels'
import {Icon,Portrait,Progress,type Actions,type Page,LevelInfo,Pop} from './common'
import {paintBed,paintCrop,paintGardenEffect,paintGardenItem,paintNeeds,paintTool,type CropStage,type GardenItem} from '../art/garden'
import './supplies.css'

function experienceHint(p:Profile,source:string,amount:number){
 const {xp,badgeXp}=seasonGain(p,amount)
 if(xp&&badgeXp)return source+'可得 '+xp+' 赛季经验和 '+badgeXp+' 徽章经验。'
 if(xp)return source+'可得 '+xp+' 赛季经验，满级后转为徽章经验。'
 const {points,next}=badgeProgress(p)
 if(!next)return '本月年轮徽章已集齐。'
 return source+'可得 '+badgeXp+' 徽章经验，距「'+next.name+'」还差 '+(next.need-points)+'。'
}

export function Quests({p,update}:Actions){
 const [type,pick]=useState(0)
 const list=tasks(p,type)
 const done=(id:string)=>p.claims.includes(id)
 const completed=list.filter(t=>done(t.id)).length
 const ready=list.filter(t=>!done(t.id)&&t.value>=t.need)
 return <div className="split tasks">
 <section className="panel challenge"><Icon name="flag" size={155}/><h2>守望委托</h2>
 <div className="questTypes">{['每日任务','每周任务','成就收藏'].map((title,i)=><button className={type===i?'gold':'btn'} key={i} onClick={()=>pick(i)}>{title}</button>)}</div>
 <p>{['本地时间午夜更新','周一开启下一期任务','记录守种人的成长历程'][type]}</p>
 <span>已领取 {completed} / {list.length}</span></section>
 <section className="panel taskList">
 <div className="row between"><h2>{['今日委托','本周委托','永久成就'][type]}</h2><button className="btn" disabled={!ready.length} onClick={()=>{
 update(s=>{ready.forEach(t=>claim(s,type,t.id))},'已领取全部可用奖励');audio.play('claim')
 }}><Gift/>全部领取</button></div>
 <p>{experienceHint(p,'每领取一项任务奖励',taskXp)}</p>
 <div className="scroll">{list.map(t=><div className="listItem" key={t.id}>
 <Icon name={type===2?'star':'book'} size={68}/>
 <div className="grow"><div className="row between"><strong>{t.name}</strong>{Math.min(t.value,t.need)} / {t.need}</div><Progress value={t.value} max={t.need}/><div className="row"><Icon name="coin"/>{t.coins}<Icon name="crystal"/>{t.gems}</div></div>
 <button className="gold" disabled={done(t.id)||t.value<t.need} onClick={()=>{if(update(d=>claim(d,type,t.id),'已领取 '+t.coins+' 金币和 '+t.gems+' 幻晶'))audio.play('claim')}}>{done(t.id)?'已领取':t.value>=t.need?'领取':'进行中'}</button>
 </div>)}</div>
 </section></div>
}
function BadgeAlbum({p,close}:{p:Profile;close:()=>void}){
 const {points,earned,next}=badgeProgress(p)
 const history=Object.keys(p.seasonAlbum).filter(month=>month!==p.season&&p.seasonAlbum[month]>=seasonBadges[0].need).sort().reverse()
 return <Pop title="年轮徽章" wide close={close}>
 <div className="album">
  <div className="row between"><strong>{p.season} · {seasons[calendar().month]}</strong><span>已收藏 {earned.length} / {seasonBadges.length}</span></div>
  <Progress value={points} max={next?.need??points}/>
  <div className="row between"><span>徽章经验 {points}</span><strong>{next?'距「'+next.name+'」还差 '+(next.need-points):'本月已集齐'}</strong></div>
  <p>通行证满级后，战斗、收获和任务多出的每点经验都转为 1 点徽章经验。达标自动收藏，无需开启星辉。每月重新累计，已收藏的徽章永久保留，不影响战力。</p>
  <div className="badgeGrid">{seasonBadges.map(b=>{
   const owned=points>=b.need
   return <div key={b.name} className={'seasonBadge'+(owned?' owned':next===b?' upcoming':'')}>
    <span className="medallion"><Icon name={b.icon} size={65}/></span>
    <b>{b.name}</b><small>{owned?'已收藏':b.need+' 经验'}</small>
   </div>
  })}</div>
  {history.length>0&&<section className="albumHistory"><h3>往期收藏</h3>
   {history.map(month=><div className="row between" key={month}>
    <strong>{month} · {seasons[Number(month.slice(5))-1]}</strong>
    <span className="row">{badgeProgress(p,month).earned.map(b=><span key={b.name} className="row"><Icon name={b.icon}/>{b.name}</span>)}</span>
   </div>)}
  </section>}
 </div>
 </Pop>
}

export function Season({p,play,update,portrait}:Actions){
 const [modal,show]=useState<'level'|'album'|null>(null)
 const month=calendar().month,level=makeLevel('season'),rank=Math.floor(p.xp/tierXp)
 const {points,earned,next}=badgeProgress(p)
 return <div className="split season">
 <section className="panel challenge"><h2>{seasons[month]}</h2>
 <span className="row"><Clock/>{p.season} · 每月更新</span>
 <div className="row center"><Icon name="crown" size={116}/><h2>Lv. {rank}</h2></div>
 <Progress value={p.xp} max={passXpCap}/><span>赛季经验　{p.xp} / {passXpCap}</span>
 <button className="btn albumLink" aria-haspopup="dialog" onClick={()=>show('album')}>
  <Icon name={next?.icon??'crown'} size={50}/>
  <span>年轮徽章 {earned.length} / {seasonBadges.length}<small>{p.xp<passXpCap?'满级后收集':next?next.name+' · '+points+' / '+next.need:'本月已集齐'}</small></span>
  <ChevronRight/>
 </button>
 <p>本月远征 · {mods[month]}　{modInfo[month]}。战斗、收获和任务都能获得经验。</p>
 <button className="gold" onClick={()=>show('level')}><Icon name="swords"/>赛季远征</button>
 </section>
 <section className="panel taskList">
 <div className="row between"><h2>赛季通行证</h2><button className="btn" disabled={p.pass||p.gems<28} onClick={()=>update(s=>{if(s.pass||s.gems<28)return false;s.gems-=28;s.pass=true},'本月星辉奖励已开启')}>{p.pass?<><Check/>星辉已开启</>:<>开启星辉<Icon name="crystal"/>28</>}</button></div>
 <p>免费每级 100 金币和 5 幻晶。星辉每级额外赠送 1 件道具，仅用游戏内幻晶兑换。</p>
 <div className="scroll">{Array.from({length:passLevels},(_,i)=>{
 const tier=i+1,done=p.claims.includes('pass'+p.season+'-'+tier),bonus=p.claims.includes('bonus'+p.season+'-'+tier)
 return <div key={i} className="listItem"><strong>Lv. {tier}</strong>
 <span className="row grow"><Icon name="coin"/>100 <Icon name="crystal"/>5</span>
 <button className="btn" disabled={rank<tier||done} onClick={()=>{if(update(d=>claimPass(d,tier),'免费奖励已领取'))audio.play('claim')}}>{done?'已领取':'免费领取'}</button>
 <button className="btn" disabled={!p.pass||rank<tier||bonus} onClick={()=>update(d=>claimBonus(d,tier),'星辉道具已入背包')}><Icon name={goods[i%3].icon}/>{!p.pass?<Lock/>:bonus?'已领取':'星辉'}</button>
 </div>})}</div>
 </section>
 {modal==='level'&&<Pop title="赛季远征" wide close={()=>show(null)}><LevelInfo level={level} portrait={portrait}/><button className="gold centerBtn" onClick={()=>play(level)}>进入战场</button></Pop>}
 {modal==='album'&&<BadgeAlbum p={p} close={()=>show(null)}/>}
 </div>
}
function BedArt({slot,surplusCrop,scale,watered=false}:{slot:number;surplusCrop?:number;scale:number;watered?:boolean}){
 const ref=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{
  const c=ref.current!.getContext('2d')!
  c.setTransform(scale,0,0,scale,0,0)
  paintBed(c,slot,surplusCrop,watered)
 },[slot,surplusCrop,scale,watered])
 return <canvas className="gardenBed" ref={ref} width={320*scale} height={200*scale} aria-hidden="true"/>
}

function CropArt({crop,stage,scale=3}:{crop:number;stage:CropStage;scale?:number}){
 const ref=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{
  const c=ref.current!.getContext('2d')!
  c.setTransform(scale,0,0,scale,0,0)
  c.clearRect(0,0,160,160)
  paintCrop(c,crop,stage)
 },[crop,stage,scale])
 return <canvas className="plant" ref={ref} width={160*scale} height={160*scale} aria-hidden="true"/>
}

const tools={
 water:{name:'浇水',need:'口渴',hint:'补足水分'},
 feed:{name:'施肥',need:'缺肥',hint:'增产，记得杀虫保住果实'},
 spray:{name:'杀虫',need:'生虫',hint:'清除害虫，保护增产'}
}

function GardenIcon({name}:{name:CareTool|GardenItem}){
 const ref=useRef<HTMLCanvasElement>(null)
 const item=name==='moonFertilizer'||name==='basket'
 useLayoutEffect(()=>{
  const c=ref.current!.getContext('2d')!
  c.setTransform(3,0,0,3,96,96)
  c.clearRect(-32,-32,64,64)
  if(item)paintGardenItem(c,name)
  else paintTool(c,name)
 },[item,name])
 return <canvas ref={ref} className={item?'icon':undefined} width={192} height={192} aria-hidden="true"/>
}

function NeedArt({needs,young}:{needs:CareTool[];young:boolean}){
 const ref=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{
  const c=ref.current!.getContext('2d')!
  c.setTransform(2,0,0,2,0,0)
  c.clearRect(0,0,320,200)
  paintNeeds(c,needs,young)
 },[needs,young])
 return <canvas className="gardenNeeds" ref={ref} width={640} height={400}/>
}

type PlotEffect={at:number;type:'sow'|CareTool|'harvest';crop:number;amount:number}

// Each bed owns its animation. Tending a neighbour won't cancel this one.
function PlotFeedback({effect}:{effect:PlotEffect}){
 const ref=useRef<HTMLCanvasElement>(null)
 const [playing,setPlaying]=useState(true)
 const {type,crop,amount}=effect
 useLayoutEffect(()=>{
  if(type==='sow'){
   const timer=window.setTimeout(()=>setPlaying(false),800)
   return ()=>clearTimeout(timer)
  }
  const c=ref.current!.getContext('2d')!
  c.setTransform(2,0,0,2,0,0)
  const start=performance.now()
  let frame:number
  const draw=(now:number)=>{
   const t=(now-start)/1250
   if(t>=1){setPlaying(false);return}
   c.clearRect(0,0,320,200)
   paintGardenEffect(c,type,Math.max(0,t))
   frame=requestAnimationFrame(draw)
  }
  frame=requestAnimationFrame(draw)
  return ()=>cancelAnimationFrame(frame)
 },[type])
 if(!playing)return null
 if(type==='sow')return <span className="seedDrop"/>
 return <>
  {type==='harvest'&&<span className="pickedCrop"><CropArt crop={crop} stage="ripe"/></span>}
  <canvas ref={ref} className="gardenFx" width={640} height={400}/>
  {type==='harvest'&&<span className="harvestGain"><CropOutputs index={crop} amount={amount} gain/></span>}
 </>
}

const stageNames={seedling:'幼苗',growing:'生长中',ripe:'已成熟'}
function yieldLabel(index:number,amount?:number){
 return cropDrops(index,amount).map(d=>cropResources[d.resource].name+' × '+d.amount).join('、')
}
function CropOutputs({index,amount,named,gain}:{index:number;amount?:number;named?:boolean;gain?:boolean}){
 return <>{cropDrops(index,amount).map(drop=>{
  const {name,icon}=cropResources[drop.resource]
  return <span className="cropDrop" key={drop.resource}><Icon name={icon}/>{named&&name}{gain?'+':'×'}{drop.amount}</span>
 })}</>
}

const seedGroups=['全部','金币','晶石','彩石','零件','补给'] as const
type SeedGroup=typeof seedGroups[number]
function seedTime(seconds:number){
 if(seconds%3600===0)return seconds/3600+' 小时'
 if(seconds%1800===0&&seconds>3600)return seconds/3600+' 小时'
 return +(seconds/60).toFixed(1)+' 分钟'
}

// Filtering keeps the original save indices, including a match on a secondary
// drop. Memoization keeps the catalog independent of the one-second bed timer.
const SeedPicker=memo(function SeedPicker({coins,times,seed,selectSeed}:{
 coins:number;times:number[];seed:number;selectSeed:(i:number)=>void
}){
 const [group,setGroup]=useState<SeedGroup>('全部')
 const tray=useRef<HTMLDivElement>(null)
 const matches=(category:SeedGroup)=>crops.map((_,i)=>i).filter(i=>
  category==='全部'||cropDrops(i).some(d=>cropResources[d.resource].group===category))
 const visible=matches(group)
 function filter(category:SeedGroup){
  const next=matches(category)
  setGroup(category)
  if(!next.includes(seed))selectSeed(next[0])
  tray.current!.scrollTop=0
 }
 return <div className="seedPicker">
  <div className="seedTabs" role="group" aria-label="按收获资源筛选">
   {seedGroups.map(category=><button key={category} aria-pressed={group===category}
    onClick={()=>filter(category)}>{category}</button>)}
  </div>
  <div className="seedTray" role="group" aria-label={'选择种子，共 '+visible.length+' 种'} ref={tray}>
   {visible.map(i=>{
    const crop=crops[i],short=coins<crop.seedCost
    return <button key={crop.art} aria-pressed={seed===i} onClick={()=>selectSeed(i)}
     aria-label={crop.name+'，每株 '+crop.seedCost+' 金币，'+seedTime(times[i])+'，收获 '+yieldLabel(i)+(short?'，金币不足':'')}>
     <CropArt crop={i} stage="ripe" scale={1.5}/>
     <b>{crop.name}</b>
     <small className="seedTime"><Clock aria-hidden/>{seedTime(times[i])}</small>
     <span className={'seedPrice'+(short?' short':'')}><Icon name="coin"/>{crop.seedCost} 金币</span>
     <span className="seedRewards"><CropOutputs index={i} named/></span>
     {seed===i&&<Check className="seedCheck" aria-hidden/>}
    </button>
   })}
  </div>
 </div>
})

function countdown(seconds:number){
 const two=(n:number)=>String(n).padStart(2,'0')
 const hours=Math.floor(seconds/3600)
 return (hours?hours+':':'')+two(Math.floor(seconds/60)%60)+':'+two(seconds%60)
}

export function Garden({p,update}:Actions){
 const [seed,selectSeed]=useState(0),[now,setNow]=useState(Date.now)
 const [effects,setEffects]=useState<(PlotEffect|undefined)[]>([])
 const [expandFrom,confirmExpansion]=useState<number|null>(null)
 const offer=previewPlotExpansion(p)
 const times=useMemo(()=>crops.map((_,i)=>cropSeconds(p,i)),[p])
 const beds=p.plots.map((plant,i)=>{
  if(!plant)return null
  const bed=cropCare(plant,i,times[plant.crop],now)
  return {...bed,full:!canStoreCrop(p,plant.crop,bed.amount)}
 })
 const selected=crops[seed],sowing=previewSowing(p,seed)!
 const ready=beds.filter(b=>b?.stage==='ripe'&&!b.full).length
 const growing=beds.some(b=>b&&b.remaining)
 useEffect(()=>{
  if(!growing)return
  const refresh=()=>setNow(Date.now())
  const timer=window.setInterval(refresh,1000)
  document.addEventListener('visibilitychange',refresh)
  return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',refresh)}
 },[growing])

 function act(action:GardenAction){
  const at=Date.now(),type=action.type==='fertilize'?'harvest':action.type
  const crop=crops[action.type==='sow'?action.crop:p.plots[action.slot??0]?.crop??0]
  const count=action.slot===undefined?sowing.count:1
  const message=type==='sow'?'已种下 '+crop.name+' × '+count+'，花费 '+count*crop.seedCost+' 金币':
   type==='harvest'?(action.slot===undefined?'已收获可入库的成熟作物':'收获 '+crop.name+'，奖励已入账'):
   tools[type].name+'成功，生长进度 +'+careBoost[type]+'% · '+tools[type].hint
  let slots:number[]=[]
  const success=update(d=>{
   slots=tendPlots(d,action,at)
   return slots.length>0
  },message)
  setNow(at)
  if(!success)return
  if(type!=='sow')audio.play(type==='harvest'?'claim':type==='feed'?'heal':'select')
  if(p.settings.effects&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   setEffects(previous=>p.plots.map((plant,i)=>{
    if(!slots.includes(i))return previous[i]
    const amount=plant?cropCare(plant,i,times[plant.crop],at).amount:0
    return {at,type,crop:plant?.crop??seed,amount}
   }))
  }
 }

 return <>
 <section className="panel garden" data-effects={p.settings.effects}>
  <header className="gardenHead">
   <h2><Sprout aria-hidden/>星舟温室</h2>
   <span><GardenIcon name="moonFertilizer"/>月华肥 × {p.bag[2]}</span>
   <span><GardenIcon name="basket"/>累计收获 {p.harvest}</span>
   <div className="gardenCapacity">
    <span aria-live="polite">花圃 {p.plots.length} / {maxPlots}</span>
    {offer?<button className="btn" aria-haspopup="dialog" onClick={()=>confirmExpansion(offer.from)}>
     <Plus aria-hidden/>扩建花圃 <Icon name="crystal"/>{offer.cost} 晶石
    </button>:<strong><Check aria-hidden/>已满级</strong>}
   </div>
  </header>
  <SeedPicker coins={p.coins} times={times} seed={seed} selectSeed={selectSeed}/>
  <div className="gardenTools">
   <div className="seedSummary" aria-live="polite">
    <strong>{selected.name} · {selected.seedCost} 金币/株</strong>
    {sowing.empty>0&&sowing.missing>0?<small className="short">金币不足，还差 {sowing.missing}</small>:
     sowing.count<sowing.empty?<small>可种 {sowing.count} / {sowing.empty} 块空地</small>:
     selected.resource==='coins'?<small>每株净赚 {selected.amount-selected.seedCost} 金币</small>:
     <small><Icon name={selected.icon}/>{cropResources[selected.resource].name}库存 {cropStock(p,selected.resource)}</small>}
   </div>
   <button className="btn" disabled={!sowing.count} onClick={()=>act({type:'sow',crop:seed})}
    aria-label={'一键播种 '+sowing.count+' 株，共 '+sowing.cost+' 金币'}>
    <Sprout aria-hidden/>一键播种<small>{sowing.count}</small><Icon name="coin"/>{sowing.cost}
   </button>
   <button className="gold" disabled={!ready} onClick={()=>act({type:'harvest'})}>
    <GardenIcon name="basket"/>一键收获<small>{ready}</small>
   </button>
  </div>
  <div className={p.gardenLevel?'plots expanded':'plots'}>{p.plots.map((plant,i)=>{
   const bed=beds[i],crop=crops[plant?.crop??seed]
   const stage=bed?.stage??'empty',fx=effects[i]
   const needs=bed?.needs??[],surplus=bed&&bed.amount>crop.amount
   return <div className="plot" data-stage={stage} role="group" aria-label={'花圃 '+(i+1)} key={i}>
    <div className="plotScene" aria-hidden="true">
     <BedArt slot={i} scale={p.gardenLevel?2:3} watered={plant?.care?.water}
      surplusCrop={surplus&&stage==='ripe'?plant?.crop:undefined}/>
     {plant&&bed?<CropArt crop={plant.crop} stage={bed.stage}/>:<Plus className="sowMark"/>}
     {!!needs.length&&<NeedArt needs={needs} young={stage==='seedling'}/>}
     {fx&&p.settings.effects&&<PlotFeedback key={fx.type+fx.at} effect={fx}/>}
    </div>
    <div className="plotInfo">
     <div className="plotTitle">
      <h3>{plant?crop.name:'空花圃'}</h3>
      <span aria-live="polite" className={needs.length?'needsCare':''}>
       {needs.length?needs.map(tool=>tools[tool].need).join('·'):bed?stageNames[bed.stage]:'等待播种'}
      </span>
     </div>
     {bed&&bed.remaining>0&&<div className="growMeter">
      <span role="timer"><Clock aria-hidden/>{countdown(bed.remaining)}</span>
      <progress aria-label={crop.name+'生长进度'} value={bed.progress} max={1}/>
     </div>}
     {bed&&plant&&<span className={'plotYield'+(surplus?' surplus':'')}
      title={yieldLabel(plant.crop,bed.amount)} aria-label={yieldLabel(plant.crop,bed.amount)}>
      <CropOutputs index={plant.crop} amount={bed.amount}/>
     </span>}
    </div>
    {!bed?<button className="gold plotAction" disabled={!sowing.count} onClick={()=>act({type:'sow',crop:seed,slot:i})}>
      {sowing.count?'种下'+crop.name:'金币不足'}
     </button>:
     !bed.remaining?<button className="gold plotAction" disabled={bed.full} onClick={()=>act({type:'harvest',slot:i})}>{bed.full?'库存已满':'收获'}</button>:
     <div className="careTools">
      {careTools.map(tool=>{
       const {name,hint}=tools[tool],done=plant?.care?.[tool],active=needs.includes(tool)
       return <button key={tool} data-tool={tool} data-done={!!done} disabled={!active}
        aria-label={done?'已'+name:name}
        title={done?'已'+name:active?hint+'，生长进度 +'+careBoost[tool]+'%':'暂时无需'+name}
        onClick={()=>act({type:tool,slot:i})}>
        <GardenIcon name={tool}/>{name}{done&&<Check aria-hidden/>}
       </button>
      })}
      <button className="fertilize" disabled={!p.bag[2]||bed.full} aria-label="用月华肥催熟并收获"
       title={bed.full?'库存已满':p.bag[2]?'消耗 1 份月华肥，立即催熟并收获':'月华肥不足'}
       onClick={()=>act({type:'fertilize',slot:i})}>
       <small><GardenIcon name="moonFertilizer"/>×1</small>催熟
      </button>
     </div>}
   </div>
  })}</div>
  <p>离线也能生长。点亮的工具可免费使用，施肥增加首项产出，杀虫保住增产。催熟消耗 1 份月华肥。{experienceHint(p,'每次收获',harvestXp)}</p>
 </section>
 {offer&&expandFrom===offer.from&&<Pop title="扩建花圃" close={()=>confirmExpansion(null)}>
  <div className="gardenOrder">
   <div className="gardenPreview" aria-hidden="true">
    {Array.from({length:offer.to-offer.from},(_,i)=><BedArt key={i} slot={offer.from+i} scale={1}/>)}
   </div>
   <h3>花圃上限 {offer.from} → {offer.to}</h3>
   <p>永久增加 {offer.to-offer.from} 块空花圃，保留现有作物和照料进度。</p>
   <div className="gardenBalance"><Icon name="crystal"/>晶石余额 {p.gems}
    <strong>{offer.missing?'还差 '+offer.missing+' 晶石':'扩建后剩余 '+(p.gems-offer.cost)}</strong>
   </div>
   {!!offer.missing&&<p>种植幻晶蕨、首次通关或完成任务可获得晶石。</p>}
   <div className="row center">
    <button className="btn" onClick={()=>confirmExpansion(null)}>取消</button>
    <button className="gold" disabled={!!offer.missing} onClick={()=>{
     if(update(d=>buyPlotExpansion(d,offer.from),'温室已扩建至 '+offer.to+' 块花圃，花费 '+offer.cost+' 晶石')){
      confirmExpansion(null)
      audio.play('claim')
     }
    }}>确认扩建 · {offer.cost} 晶石</button>
   </div>
  </div>
 </Pop>}
 </>
}
type RelicShelfProps={p:Profile;shop:boolean;onBuy:(id:RelicId)=>void;openRelic:(id?:RelicId)=>void}

function RelicShelf({p,shop,onBuy,openRelic}:RelicShelfProps){
 const [setId,selectSet]=useState<RelicSetId>('oath')
 const {team:bonuses,sets}=squadBonuses(p)
 const set=relicSets[setId],progress=sets.find(s=>s.id===setId)!
 return <>
 <div className="row between relicToolbar">
  <label>套装 <select aria-label="秘宝套装" value={setId} onChange={e=>selectSet(e.target.value as RelicSetId)}>
   {relicSetIds.map(id=><option key={id} value={id}>{relicSets[id].name}</option>)}
  </select></label>
  <p>{shop?`除金币外，史诗另需 ${relicGemPrices[2]} 晶石，传说另需 ${relicGemPrices[3]} 晶石。`:'库存仅含未装备的秘宝，可在秘宝阁更换装备。'}</p>
 </div>
 <div className="wares relicWares">
 {relics.filter(item=>item.setId===setId).map(item=>
  <div key={item.id} className="ware">
   <Icon name={item.icon} size={90}/>
   <div className="relicCaption"><h3>{item.name}</h3><span>{relicRarities[item.tier]} · 库存 {p.relicState.bag[item.id]??0}</span></div>
   <p>{item.desc}</p>
   {shop?<RelicBuyButton className="gold" item={item} state={p.relicState} coins={p.coins} gems={p.gems} bonuses={bonuses} onBuy={onBuy}/>:
    <button className="btn" onClick={()=>openRelic(item.id)}><Sparkles/>{p.relicState.bag[item.id]?'前往装备':'查看详情'}</button>}
  </div>)}
 <div className="ware">
  <Icon name="book" size={90}/><div className="relicCaption"><h3>{set.name}</h3><span>出战 {progress.count} 件</span></div>
  <p>{progress.four?'已激活 4 件':progress.two?'出战 4 件':'出战 2 件'} · {describeBonuses(progress.two?set.four:set.two).join('、')}</p>
  <button className="btn" onClick={()=>openRelic()}>前往秘宝阁</button>
 </div>
 </div>
 </>
}

export function Store({p,update,shop,go,onBuy,openRelic}:Actions&RelicShelfProps&{go:(x:Page)=>void}){
 const [tab,choose]=useState(0)
 const [guard,showSkins]=useState<number|null>(null)
 return <section className="panel store">
 <div className="row between"><div className="tabs">{['补给道具','星辉秘宝','守卫外观'].map((t,i)=><button key={i} className={tab===i?'active':''} onClick={()=>choose(i)}>{t}</button>)}</div>
 <button className="btn" onClick={()=>go(shop?'bag':'shop')}><Icon name={shop?'bag':'chest'}/>{shop?'查看背包':'前往商店'}</button></div>
 {tab===1?<RelicShelf p={p} shop={shop} onBuy={onBuy} openRelic={openRelic}/>:<>
 <p>{tab===2?'选择一名出战守卫试穿皮肤或配色。其他守卫可在守卫殿堂换装。':
 (shop?'金币购买后存入背包。':'')+'点击战场的灵露图标使用补给，月华肥在温室使用。'}</p>
 <div className={'wares '+(tab===0?'supplies':'')}>
 {tab===2?p.team.map(id=>
 <div className="ware" key={id}><Portrait id={id} profile={p} size={152}/>
 <h3>{guards[id].name}</h3><p>{appearanceFor(id,p.guardSkins.equipped[id])?.name}</p>
 <button className="gold" aria-haspopup="dialog" aria-label={guards[id].name+'换装'} onClick={()=>showSkins(id)}>换装</button></div>
 ):goods.map((it,i)=>{
 const count=p.bag[i],price=it.price
 const full=count>=itemLimit
 const garden=it.effect==='fertilizer'
 const desc=it.effect==='bottle'?`战斗中补充 ${skillBonuses(squadBonuses(p).team).bottle} 灵露`:it.desc
 return <div key={it.name} className="ware">
 <Icon name={it.icon} size={147}/><h3>{it.name} <span>× {count}</span></h3><p>{desc}</p>
 {shop?<button className="gold" disabled={full||p.coins<price} aria-label={full?it.name+' 库存已满':`购买${it.name}，${price} 金币`}
  onClick={()=>{if(update(s=>buy(s,'item',i),it.name+' 已入背包'))audio.play('claim')}}>
  {full?'库存已满':<><Icon name="coin"/>{price} 购买</>}</button>:
 <button className="btn" onClick={()=>go(!count?'shop':garden?'garden':'story')}><Sparkles/>{!count?'去购买':garden?'前往温室':'前往战役'}</button>}
 </div>})}
 </div>
 </>}
 {guard!==null&&<SkinPanel key={guard} id={guard} p={p} update={update} close={()=>showSkins(null)}/>}
 </section>
}

export {EventCenter} from './EventCenter'

import {memo,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {Check,Clock,Plus,Sprout} from 'lucide-react'
import {audio} from '../audio/sound'
import {buyPlotExpansion,previewPlotExpansion,maxPlots,harvestXp,crops,cropCare,cropSeconds,careBoost,careTools,tendPlots,type CareTool,type GardenAction} from '../game/profile'
import {canStoreCrop,cropDrops,cropResources,cropStock,previewSowing} from '../game/profile'
import {Icon,type Actions,Pop} from './common'
import {paintBed,paintCrop,paintGardenEffect,paintGardenItem,paintNeeds,paintTool,type CropStage,type GardenItem} from '../art/garden'
import {experienceHint} from './experienceHint'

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

export default function Garden({p,update}:Actions){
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

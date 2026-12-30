import {teamHue} from '../game/skins'
import {relicPrice,relics as designs,skillBonuses} from '../game/relics'
import {squadBonuses} from '../game/loadout'
import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {Check,ChevronRight,Clock,Gift,Lock,Plus,Sparkles,Sprout} from 'lucide-react'
import {audio} from '../audio/sound'
import {festivalAdvice,masteryGoal} from '../game/festival'
import {masteryKey,masteryBonus,claim,claimPass,claimBonus,buy,buyEvent,claimEventTask,eventTasks,eventPrices,harvestXp,skinNames,tasks,crops,cropProgress,cropSeconds,tendPlots,type GardenAction} from '../game/profile'
import {badgeProgress,itemLimit,passLevels,passXpCap,seasonBadges,seasonGain,taskXp,tierXp,type Profile} from '../game/profile'
import {goods,guards,relics,seasons,mods,modInfo,eventDefinitions,featuredEventIndex} from '../game/content'
import {makeLevel,calendar} from '../game/levels'
import {Icon,Portrait,Progress,type Actions,type Page,LevelInfo,Pop,ThemeInfo} from './common'
import {paintBed,paintCrop,type CropStage} from '../art/garden'
import {festivalIcons} from '../art/festival'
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

export function Season({p,play,update}:Actions){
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
 {modal==='level'&&<Pop title="赛季远征" wide close={()=>show(null)}><LevelInfo level={level}/><button className="gold centerBtn" onClick={()=>play(level)}>进入战场</button></Pop>}
 {modal==='album'&&<BadgeAlbum p={p} close={()=>show(null)}/>}
 </div>
}
function BedArt({slot}:{slot:number}){
 const ref=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{
  const c=ref.current!.getContext('2d')!
  c.setTransform(3,0,0,3,0,0)
  paintBed(c,slot)
 },[slot])
 return <canvas className="gardenBed" ref={ref} width={960} height={600} aria-hidden="true"/>
}

function CropArt({crop,stage}:{crop:number;stage:CropStage}){
 const ref=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{
  const c=ref.current!.getContext('2d')!
  c.setTransform(3,0,0,3,0,0)
  c.clearRect(0,0,160,160)
  paintCrop(c,crop,stage)
 },[crop,stage])
 return <canvas className="plant" ref={ref} width={480} height={480} aria-hidden="true"/>
}

const stageNames={seedling:'幼苗',growing:'生长中',ripe:'已成熟'}
const produce={coin:'金币',crystal:'幻晶',dew:goods[0].name}
function countdown(seconds:number){
 const two=(n:number)=>String(n).padStart(2,'0')
 const hours=Math.floor(seconds/3600)
 return (hours?hours+':':'')+two(Math.floor(seconds/60)%60)+':'+two(seconds%60)
}

export function Garden({p,update}:Actions){
 const [seed,selectSeed]=useState(0),[now,setNow]=useState(Date.now)
 const [effect,setEffect]=useState<{slots:number[];sowing:boolean;plots:Profile['plots']}|null>(null)
 const times=useMemo(()=>crops.map((_,i)=>cropSeconds(p,i)),[p])
 const beds=p.plots.map(plant=>plant&&cropProgress(plant,times[plant.crop],now))
 const empty=beds.filter(b=>!b).length,ready=beds.filter(b=>b?.stage==='ripe').length
 const growing=empty+ready<beds.length
 useEffect(()=>{
  if(!growing)return
  const refresh=()=>setNow(Date.now())
  const timer=window.setInterval(refresh,1000)
  document.addEventListener('visibilitychange',refresh)
  return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',refresh)}
 },[growing])
 useEffect(()=>{
  if(!effect)return
  const timer=window.setTimeout(()=>setEffect(null),1200)
  return ()=>clearTimeout(timer)
 },[effect])

 function act(action:GardenAction){
  const at=Date.now(),sowing=action.type==='sow'
  const crop=crops[sowing?action.crop:p.plots[action.slot??0]?.crop??0]
  const message=sowing?'已种下 '+crop.name+(action.slot===undefined?' × '+empty:''):
   action.slot===undefined?'已收获所有成熟作物，奖励已入账':'收获 '+crop.name+'，奖励已入账'
  let slots:number[]=[]
  const success=update(d=>{
   slots=tendPlots(d,action,at)
   return slots.length>0
  },message)
  setNow(at)
  if(!success)return
  if(!sowing)audio.play('claim')
  if(p.settings.effects)setEffect({slots,sowing,plots:p.plots})
 }

 return <section className="panel garden">
  <header className="gardenHead">
   <h2><Sprout aria-hidden/>星舟温室</h2>
   <span><Icon name="leaf"/>月华肥 × {p.bag[2]}</span>
   <span><Icon name="harvestBasket"/>累计收获 {p.harvest}</span>
  </header>
  <div className="seedTray" role="group" aria-label="选择种子">
   {crops.map((crop,i)=><button key={crop.name} aria-pressed={seed===i} onClick={()=>selectSeed(i)}>
    <CropArt crop={i} stage="ripe"/>
    <b>{crop.name}</b>
    <small><Clock aria-hidden/>{times[i]%3600?+(times[i]/60).toFixed(1)+' 分钟':times[i]/3600+' 小时'}</small>
    <span><Icon name={crop.icon}/>{produce[crop.icon]} × {crop.amount}</span>
    {seed===i&&<Check className="seedCheck" aria-hidden/>}
   </button>)}
  </div>
  <div className="gardenTools">
   <span>选好种子，点空花圃种下</span>
   <button className="btn" disabled={!empty} onClick={()=>act({type:'sow',crop:seed})}>
    <Sprout aria-hidden/>一键播种<small>{empty}</small>
   </button>
   <button className="gold" disabled={!ready} onClick={()=>act({type:'harvest'})}>
    <Icon name="harvestBasket"/>一键收获<small>{ready}</small>
   </button>
  </div>
  <div className="plots">{p.plots.map((plant,i)=>{
   const bed=beds[i],crop=crops[plant?.crop??seed]
   const fx=effect?.slots.includes(i)?effect:null
   const picked=fx?.plots[i]
   const stage=bed?.stage??'empty'
   return <div className="plot" data-stage={stage} role="group" aria-label={'花圃 '+(i+1)} key={i}>
    <div className="plotScene" aria-hidden="true">
     <BedArt slot={i}/>
     {plant&&bed?<CropArt crop={plant.crop} stage={bed.stage}/>:<Plus className="sowMark"/>}
     {fx?.sowing&&<span className="seedDrop"/>}
     {picked&&<span className="harvestGain"><Icon name={crops[picked.crop].icon}/>+{crops[picked.crop].amount}</span>}
    </div>
    <div className="plotInfo">
     <div className="plotTitle"><h3>{plant?crop.name:'空花圃'}</h3>
      {bed&&<span>{stageNames[bed.stage]}</span>}
     </div>
     {bed?<div className="growMeter">
      {bed.remaining>0?<span role="timer"><Clock aria-hidden/>{countdown(bed.remaining)}</span>:
       <span><Icon name={crop.icon}/>{produce[crop.icon]} × {crop.amount}</span>}
      <progress aria-label={crop.name+'生长进度'} value={bed.progress} max={1}/>
     </div>:<span>等待播种</span>}
    </div>
    {!bed?<button className="gold plotAction" onClick={()=>act({type:'sow',crop:seed,slot:i})}>种下{crop.name}</button>:
     !bed.remaining?<button className="gold plotAction" onClick={()=>act({type:'harvest',slot:i})}>收获</button>:
     <button className="btn fertilize" disabled={!p.bag[2]} aria-label="用月华肥催熟并收获" onClick={()=>act({type:'fertilize',slot:i})}>
      催熟并收获<small>{p.bag[2]?'月华肥 × 1':'月华肥不足'}</small>
     </button>}
   </div>
  })}</div>
  <p>离线也能生长。{experienceHint(p,'每次收获',harvestXp)}</p>
 </section>
}
export function Store({p,update,shop,go}:Actions&{shop:boolean;go:(x:Page)=>void}){
 const [tab,choose]=useState(0)
 const items=tab===0?goods:relics,bonuses=squadBonuses(p).team
 return <section className="panel store">
 <div className="row between"><div className="tabs">{['补给道具','圣物','守卫外观'].map((t,i)=><button key={i} className={tab===i?'active':''} onClick={()=>choose(i)}>{t}</button>)}</div>
 <button className="btn" onClick={()=>go(shop?'bag':'shop')}><Icon name={shop?'bag':'chest'}/>{shop?'查看背包':'前往商店'}</button></div>
 {tab===1&&<button className="btn" onClick={()=>go('relics')}><Icon name="book"/>全部遗物与套装</button>}
 <p>{tab===2?'全队配色仅对未穿戴专属皮肤的守卫生效。':tab===1?shop?'使用战斗与任务获得的金币购买物品。':'此处展示未装备的圣物。进入守卫殿堂可装备或卸下。':
 (shop?'金币购买后存入背包。':'')+'点击战场的灵露图标使用补给，月华肥在温室使用。'}</p>
 <div className={'wares '+(tab===0?'supplies':'')}>
 {tab===2?skinNames.map((name,i)=>{
 const owned=i===0||p.skins.includes(i),inUse=p.skin===i
 return <div className="ware" key={name}><div style={{filter:'hue-rotate('+teamHue[i]+'deg)'}}><Portrait id={0} size={191}/></div>
 <h3>{name}</h3><p>{owned?'已拥有':'未解锁'}</p>
 <button className="gold" disabled={inUse||!owned&&p.gems<35} onClick={()=>update(s=>{if(!owned)return buy(s,'skin',i);s.skin=i},'已应用 '+name)}>{inUse?'使用中':owned?'使用':<><Icon name="crystal"/>35 兑换</>}</button></div>
 }):items.map((it,i)=>{
 const count=tab?p.relics[i]:p.bag[i],price=tab?relicPrice(designs[i],bonuses):it.price
 const full=tab===0&&count>=itemLimit
 const garden='effect' in it&&it.effect==='fertilizer'
 const desc='effect' in it&&it.effect==='bottle'?`战斗中补充 ${skillBonuses(bonuses).bottle} 灵露`:it.desc
 return <div key={it.name} className="ware">
 <Icon name={it.icon} size={147}/><h3>{it.name} <span>× {count}</span></h3><p>{desc}</p>
 {shop?<button className="gold" disabled={full||p.coins<price} aria-label={full?it.name+' 库存已满':`购买${it.name}，${price} 金币`}
  onClick={()=>{if(update(s=>buy(s,tab?'relic':'item',i),it.name+' 已入背包'))audio.play('claim')}}>
  {full?'库存已满':<><Icon name="coin"/>{price} 购买</>}</button>:
 <button className="btn" onClick={()=>go(tab?'team':!count?'shop':garden?'garden':'story')}><Sparkles/>{tab?'前往装备':!count?'去购买':garden?'前往温室':'前往战役'}</button>}
 </div>})}
 </div>
 </section>
}

export function EventCenter({p,play,update}:Actions){
 const recommended=featuredEventIndex(calendar().month)
 const [selected,setSelected]=useState(Math.max(0,recommended))
 const detailRef=useRef<HTMLElement>(null)
 const event=eventDefinitions[selected]||eventDefinitions[0]
 const level=makeLevel('event',selected),progress=p.eventProgress[event.id]||0,tokens=p.eventTokens[event.id]||0
 const list=eventTasks(p,event)
 const completed=p.eventBadges.includes(event.badge)
 useEffect(()=>{detailRef.current?.scrollTo({top:0})},[selected])
 return <div className="eventCenter" style={{'--event-a':event.colors[0],'--event-b':event.colors[1],'--event-c':event.colors[2]} as React.CSSProperties}>
  <section className="panel eventArchive">
   <div className="row between"><div><h2>节日与主题活动</h2><p>当期推荐与往期档案全年开放，活动资产永久保留。</p></div><div className="eventCurrency"><Icon name={festivalIcons[event.id].currency} size={34}/>{tokens} {event.currency}</div></div>
   <button className="gold mobileQuickAction eventQuickAction" onClick={()=>play(level)}><Icon name="swords"/>进入活动战场</button>
   <div className="eventCards">{eventDefinitions.map((e,i)=>{
    const owned=p.eventBadges.includes(e.badge),active=i===selected
    return <button key={e.id} aria-pressed={active} className={'eventCard '+(active?'active':'')} onClick={()=>setSelected(i)} style={{'--event-a':e.colors[0],'--event-b':e.colors[1],'--event-c':e.colors[2]} as React.CSSProperties}>
     <span className="eventRibbon">{i===recommended?'当期推荐':owned?'已收藏':'档案'}</span><Icon name={festivalIcons[e.id].action} size={66}/><b>{e.name.split(' · ')[0]}</b><small>{e.tagline}</small>
    </button>
   })}</div>
  </section>
  <section ref={detailRef} className="panel eventDetail">
   <div className="eventPoster"><div className="eventOrb"><Icon name={festivalIcons[event.id].action} size={102}/></div><div><span className="eyebrow">{event.season} · {selected===recommended?'正在轮换':'档案试炼'}</span><h2>{event.name}</h2><strong>{event.tagline}</strong></div></div>
   <p>{event.story}</p>
   <ThemeInfo level={level}/>
   <div className="eventMechanic"><Icon name={festivalIcons[event.id].action} size={48}/><div><b>{event.mechanicName}</b><p>{event.mechanicDesc}</p></div></div>
   <div className="eventMechanic festivalAdvice"><Portrait profile={p} id={event.guard} size={76}/><div>
    <b>{guards[event.guard].name} · {p.team.includes(event.guard)?'已出战':p.levels[event.guard]?'可在守卫殿堂编队':'首通解锁'}</b>
    <p>{festivalAdvice(event)}</p>
   </div></div>
   <div className="eventFacts"><span><b>专属守卫</b>{p.eventGuards.includes(event.guard)?'已解锁':'首通解锁'}</span><span><b>特色敌人</b>{event.enemyIds.length} 种 + Boss</span><span><b>收藏状态</b>{completed?'已获得徽章':'未完成首通'}</span></div>
   <div className="eventEnemies"><b>活动敌潮</b>{[...event.enemyIds,event.boss].map((id,i)=><Portrait key={id} id={id} enemy size={i===3?104:82}/>)}</div>
   <div className="row eventActions"><button className="gold" onClick={()=>play(level)}><Icon name="swords"/>进入活动战场</button><span className="eventProgress"><Icon name={festivalIcons[event.id].currency} size={27}/>星章 {progress} / 3 · {tokens} {event.currency}</span></div>
  <div className="eventMastery">
   <Icon name={festivalIcons[event.id].badge} size={42}/>
   <div><strong>{p.claims.includes(masteryKey(event.id))?'技艺挑战已完成':'技艺挑战 · 首次达成并通关 +'+masteryBonus+' '+event.currency}</strong>
   <p>{masteryGoal(event.mechanic)}</p></div>
  </div>
  <div className="eventSubgrid"><div><h3>专属委托</h3>{list.map(t=><div className="eventTask" key={t.id}><span className="grow"><b>{t.name}</b><small>{Math.min(t.value,t.need)} / {t.need} · +{t.tokens} {event.currency}</small></span><button className="btn" disabled={p.claims.includes(t.id)||t.value<t.need} onClick={()=>update(s=>claimEventTask(s,event,t.id),'活动奖励已领取')}>{p.claims.includes(t.id)?'已领取':'领取'}</button></div>)}</div><div><h3>档案商店 · 收藏 {p.eventItems[event.id].filter(Boolean).length}/3</h3>{event.items.map((name,i)=><div className="eventShop" key={name}><Icon name={festivalIcons[event.id].items[i]} size={43}/><span className="grow"><b>{name}</b><small>库存 × {p.eventItems[event.id][i]}　{eventPrices[i]} {event.currency}</small></span><button className="btn" disabled={tokens<eventPrices[i]} onClick={()=>update(s=>buyEvent(s,event,i),name+' 已兑换')}>兑换</button></div>)}</div></div>
  </section>
 </div>
}


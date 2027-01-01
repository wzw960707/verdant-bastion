import {baseBuildings,calculateBaseBonuses,upgradeBuilding} from '../game/base'
import {achievements,equippedTitle} from '../game/achievements'
import {guildState} from '../game/guild'
import {lazy,Suspense,useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Settings,BookOpen,ChevronRight,ChevronsRight} from 'lucide-react'
import {chapters,seasons,eventDefinitions,featuredEventIndex} from '../game/content'
import {worldCampaign,campaign,calendar,modeNames,label} from '../game/levels'
import {worlds} from '../game/worlds'
import {purchaseRelic,tasks,type Profile} from '../game/profile'
import {setRelicState} from '../game/loadout'
import {equipRelic,relicById,type RelicId} from '../game/relics'
import {havenArt} from '../art/haven'
import {drawClearing} from '../art/clearing'
import type {StandardIcon} from '../art/items/draw'
import {Top,Icon,Currencies,Party} from './HomeArt'
import type {Actions,Page} from './common'
import {trainingGoal} from '../game/training'
import {audio} from '../audio/sound'

const BasePanel=lazy(()=>import('./BasePanel').then(m=>({default:m.BasePanel})))
const GuildPanel=lazy(()=>import('./GuildPanel').then(m=>({default:m.GuildPanel})))
const WorldMap=lazy(()=>import('./WorldMap').then(m=>({default:m.WorldMap})))
const Story=lazy(()=>import('./Story'))
const Challenge=lazy(()=>import('./Challenges').then(m=>({default:m.Challenge})))
const Ranking=lazy(()=>import('./Challenges').then(m=>({default:m.Ranking})))
const Roster=lazy(()=>import('./Roster').then(m=>({default:m.Roster})))
const Bestiary=lazy(()=>import('./Bestiary'))
const Store=lazy(()=>import('./Economy').then(m=>({default:m.Store})))
const Garden=lazy(()=>import('./Garden'))
const Quests=lazy(()=>import('./Rewards').then(m=>({default:m.Quests})))
const Season=lazy(()=>import('./Rewards').then(m=>({default:m.Season})))
const EventCenter=lazy(()=>import('./EventCenter').then(m=>({default:m.EventCenter})))
const RelicCodex=lazy(()=>import('./RelicCodex').then(m=>({default:m.RelicCodex})))

const pages:Record<Page,string>={
 home:'翠境守望',...modeNames,story:'经典战役',worlds:'世界远征',
 team:'守卫殿堂',book:'潮群图鉴',garden:'温室',bag:'背包',shop:'林间商店',
 quests:'任务与成就',rank:'排行榜',season:'主题赛季',events:'节日活动中心',
 base:'星芽基地',guild:'公会与成就',relics:'秘宝阁'
}

function campaignProgress(page:'story'|'worlds',p:Profile){
 const levels=page==='story'?campaign:worldCampaign
 const stars=page==='story'?p.stars:p.worldStars
 const first=stars.indexOf(0)
 const frontier=first===-1?levels.length:first
 const next=levels[Math.min(frontier,levels.length-1)]
 const chapterLevels=levels.filter(level=>level.chapter===next.chapter)
 const chapterTitle=page==='story'
  ?chapters[next.chapter][0]
  :worlds[next.chapter]?.name??('远征区域 '+(next.chapter+1))
 return {
  page,title:pages[page],cleared:stars.filter(Boolean).length,
  next,chapter:next.chapter+1,chapterTitle,
  chapterCleared:chapterLevels.filter(level=>stars[level.index]).length,
  chapterTotal:chapterLevels.length,complete:first===-1,
  // First clears are appended in order. Ignore side activities and replays.
  lastClear:frontier?p.cleared.lastIndexOf(levels[frontier-1].key):-1
 }
}
type CampaignProgress=ReturnType<typeof campaignProgress>

type Shortcut=[page:Page,icon:StandardIcon,caption:string,detail:string]

function Home({p,help,settings,go,train,classic,expedition}:Pick<Actions,'p'|'help'|'settings'>&{
 go:(page:Page)=>void;train:()=>void;classic:CampaignProgress;expedition:CampaignProgress
}){
 const goal=trainingGoal(p)
 const resume=classic.complete!==expedition.complete
  ?(classic.complete?expedition:classic)
  :(expedition.lastClear>classic.lastClear||!classic.cleared&&expedition.cleared?expedition:classic)
 const guild=guildState(p),title=equippedTitle(p)
 const ready:Partial<Record<Page,boolean>>={
  guild:guild.tasks.some(t=>t.ready)||guild.boss.defeated&&!guild.boss.claimed||achievements(p,guild).some(a=>a.unlocked&&!a.claimed),
  quests:[0,1,2].some(i=>tasks(p,i).some(t=>t.value>=t.need&&!p.claims.includes(t.id)))
 }
 const {day,month}=calendar()
 const featured=eventDefinitions[featuredEventIndex(month)]
 const activities:Shortcut[]=[
  ['quests','flag','任务','每日 · 每周 · 收藏'],['events','lantern','活动',featured?'推荐 · '+featured.season:'全年档案'],
  ['season','crown','赛季',seasons[month]]
 ]
 const community:Shortcut[]=[
  ['guild','swords','公会','公会任务 · 首领战'],['rank','star','排行','本地模拟榜'],['book','book','图鉴','查看敌军情报']
 ]
 const challenges:Shortcut[]=[
  ['daily','sun',pages.daily,day],['weekly','moon',pages.weekly,'周一轮换'],['endless','skull',pages.endless,'最高 '+p.best+' 波']
 ]
 const facilities:Shortcut[]=[
  ['team','shield','守卫','编队与养成'],['base','tower','基地','升级建筑'],['garden','seed','温室','播种与收获'],
  ['bag','bag','背包','查看物资'],['relics','brassCharm','秘宝','收集与装备星辉秘宝'],['shop','chest','商店','购买补给']
 ]
 function shortcut([key,icon,caption,detail]:Shortcut){
  return <button key={key} className={'homeShortcut '+key} aria-label={pages[key]} title={pages[key]}
    aria-description={ready[key]?'有奖励可领取':detail} onClick={()=>go(key)}>
   <Icon name={icon} size={64}/><span>{caption}</span>
   {ready[key]&&<i aria-hidden="true"/>}
  </button>
 }
 return <div className={'homeView'+(p.settings.effects?'':' still')}>
  <div className="homeBoard">
   <header className="top">
    <Currencies p={p} home/>
    <div className="homeTools">
     <button className="round" onClick={help} aria-label="战斗指南"><BookOpen/></button>
     <button className="round" onClick={settings} aria-label="设置"><Settings/></button>
    </div>
   </header>
   <section className="adventureHero" aria-label="继续冒险">
    <div className="homeBrand">
     <h1>翠境守望</h1>
     <span>{title?'「'+title.name+'」':'VERDANT BASTION'}</span>
    </div>
    <div className="clearing">
     <div className="fireflies" aria-hidden="true"><i/><i/><i/><i/><i/><i/></div>
     <Party p={p}/>
    </div>
    <div className="welcome">
     <button className="gold" aria-describedby="destination" onClick={()=>go(resume.page)}>
      <Icon name="swords" size={72}/><span>开始战斗</span><ChevronsRight aria-hidden="true"/>
     </button>
     <p id="destination">{pages[resume.page]} · {resume.complete?'重温 ':''}{label(resume.next)} {resume.next.name}</p>
    </div>
   </section>
   <nav className="homeRail activities" aria-label="任务与活动">{activities.map(shortcut)}</nav>
   <nav className="homeRail community" aria-label="公会与情报">{community.map(shortcut)}</nav>
   {goal?.beginner&&<button className="homeTraining" onClick={train} title={goal.detail}>
    <Icon name="seed" size={43}/><span><small>{goal.label}</small>{goal.title}</span><ChevronRight/>
   </button>}
   <nav className="campaigns" aria-label="选择战役" aria-description="两条战役独立记录进度">
    {[classic,expedition].map(({page,title,chapter,chapterTitle,chapterCleared,chapterTotal})=>
     <button key={page} className={'campaignLink '+page} aria-label={title+'，查看当前进度'} aria-describedby={page+'Progress '+page+'Count'} onClick={()=>go(page)}>
      <Icon name={page==='story'?'flag':'gate'} size={96}/>
      <b>{title}</b>
      <span id={page+'Progress'}>第 {chapter} 章 · {chapterTitle}</span>
      <span className="campaignBar" aria-hidden="true"><i style={{width:chapterCleared/chapterTotal*100+'%'}}/></span>
      <span className="chapterCount" id={page+'Count'}>已完成 {chapterCleared} / {chapterTotal}</span>
      <ChevronRight aria-hidden="true"/>
     </button>)}
   </nav>
   <div className="menu">
    <nav className="homeChallenges" aria-label="挑战模式">{challenges.map(shortcut)}</nav>
    <nav className="homeDock" aria-label="家园功能">{facilities.map(shortcut)}</nav>
   </div>
  </div>
 </div>
}

export function Hub(a:Actions){
 const [page,go]=useState<Page>('home')
 const [initialRelic,selectRelic]=useState<RelicId>()
 const [training,setTraining]=useState(false)
 const bg=useRef<HTMLCanvasElement>(null)
 const {p}=a,home=page==='home'
 function buyRelic(id:RelicId){
  if(a.update(s=>purchaseRelic(s,id),relicById(id)!.name+' 已入背包'))audio.play('claim')
 }
 useEffect(()=>{audio.setEventTheme(undefined);audio.setScene('hub',.58)},[])
 const wide=!a.portrait
 useLayoutEffect(()=>{
  const c=bg.current!.getContext('2d')!
  if(home)drawClearing(c,wide)
  else{
   const haven=havenArt()
   c.canvas.width=haven.width
   c.canvas.height=haven.height
   c.drawImage(haven,0,0)
  }
 },[home,wide])
 const classic=campaignProgress('story',p),expedition=campaignProgress('worlds',p)
 return <div className={'hub '+(home?'':'inside')}>
 <canvas ref={bg} className="haven" aria-hidden="true"/>
 {home?<Home {...a} go={go} train={()=>{setTraining(true);go('team')}} classic={classic} expedition={expedition}/>:<>
 <Top p={p} title={page==='story'?classic.title:page==='worlds'?expedition.title:pages[page]} back={()=>{setTraining(false);selectRelic(undefined);go('home')}}/>
 <Suspense key={page} fallback={<div role="status" className="pageLoading">正在加载{pages[page]}…</div>}>
 <div className={'page page-'+page}>
 {page==='base'?<BasePanel effects={p.settings.effects} state={{levels:p.baseLevels,coins:p.coins,gems:p.gems}} onOpenRelics={()=>go('relics')}
 onUpgrade={(_,id)=>a.update(d=>{
  if(d.baseLevels[id]!==p.baseLevels[id])return false
  const next=upgradeBuilding({levels:d.baseLevels,coins:d.coins,gems:d.gems},id)
  if(!next)return false
  d.baseLevels=next.levels;d.coins=next.coins;d.gems=next.gems
 },baseBuildings.find(b=>b.id===id)!.name+' · 升级完成')}/>:
 page==='guild'?<GuildPanel p={p} update={a.update}/>:
 page==='worlds'?<WorldMap {...a} next={expedition.next.index} classic={()=>go('story')} classicTitle={classic.title}/>:
 page==='story'?<Story {...a} next={classic.next.index}/>:
 page==='daily'||page==='weekly'||page==='endless'?<Challenge {...a} mode={page}/>:
 page==='events'?<EventCenter {...a}/>:page==='team'?<Roster {...a} training={training}/>:page==='book'?<Bestiary {...a}/>:
 page==='quests'?<Quests {...a}/>:page==='garden'?<Garden {...a}/>:page==='rank'?<Ranking {...a}/>:
 page==='season'?<Season {...a}/>:
 page==='relics'?<RelicCodex state={p.relicState} coins={p.coins} gems={p.gems} team={p.team}
  initialId={initialRelic} baseBonuses={calculateBaseBonuses(p.baseLevels)} onBuy={buyRelic}
  onEquip={(guard,id)=>a.update(s=>{
   const next=equipRelic(s.relicState,guard,id)
   if(!next)return false
   setRelicState(s,next)
  },'秘宝装备已更新')}/>:
 <Store {...a} shop={page==='shop'} go={go} onBuy={buyRelic} openRelic={id=>{selectRelic(id);go('relics')}}/>}
 </div>
 </Suspense></>}
 </div>
}

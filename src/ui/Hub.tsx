import {baseBuildings,calculateBaseBonuses,upgradeBuilding} from '../game/base'
import {achievements,equippedTitle} from '../game/achievements'
import {guildState} from '../game/guild'
import {lazy,Suspense,useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Settings,BookOpen,ChevronRight,ChevronsRight} from 'lucide-react'
import {worldCampaign,label} from '../game/levels'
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
const Challenges=lazy(()=>import('./Challenges').then(m=>({default:m.Challenges})))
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
 home:'翠境守望',challenges:'挑战',worlds:'世界远征',
 team:'守卫殿堂',book:'潮群图鉴',garden:'温室',bag:'背包',shop:'林间商店',
 quests:'任务与成就',rank:'排行榜',season:'主题赛季',events:'活动中心',
 base:'星芽基地',guild:'公会与成就',relics:'秘宝阁'
}

function campaignProgress(p:Profile){
 const first=p.worldStars.indexOf(0)
 const next=first===-1?worldCampaign.at(-1)!:worldCampaign[first]
 const world=worlds[next.chapter]
 return {
  next,complete:first===-1,chapter:next.chapter+1,chapterTitle:world.name,
  chapterCleared:world.levels.filter(level=>p.worldStars[level.index]).length,
  chapterTotal:world.levels.length
 }
}
type CampaignProgress=ReturnType<typeof campaignProgress>

const sections=[
 {page:'home',label:'主线',icon:'flag',links:[]},
 {page:'events',label:'活动',icon:'lantern',links:[
  ['events','档案'],['season','赛季'],['quests','任务'],['guild','公会'],['rank','排行']
 ]},
 {page:'team',label:'养成',icon:'shield',links:[
  ['team','守卫'],['base','基地'],['garden','温室'],['bag','背包'],['relics','秘宝'],['shop','商店'],['book','图鉴']
 ]},
 {page:'challenges',label:'挑战',icon:'swords',links:[]}
] as const satisfies readonly {page:Page;label:string;icon:StandardIcon;links:readonly [Page,string][]}[]

function rewardMarkers(p:Profile):Partial<Record<Page,boolean>>{
 const guild=guildState(p)
 return {
  guild:guild.tasks.some(t=>t.ready)||guild.boss.defeated&&!guild.boss.claimed||achievements(p,guild).some(a=>a.unlocked&&!a.claimed),
  quests:[0,1,2].some(i=>tasks(p,i).some(t=>t.value>=t.need&&!p.claims.includes(t.id)))
 }
}

function Home({p,help,settings,go,train,expedition}:Pick<Actions,'p'|'help'|'settings'>&{
 go:(page:Page)=>void;train:()=>void;expedition:CampaignProgress
}){
 const goal=trainingGoal(p)
 const {next,complete,chapter,chapterTitle,chapterCleared,chapterTotal}=expedition
 const title=equippedTitle(p)
 return <div className={'homeView'+(p.settings.effects?'':' still')}>
  <div className="homeBoard">
   <header className="top">
    <div className="homeTools">
     <button className="round" onClick={settings} aria-label="设置"><Settings/></button>
     <button className="round" onClick={help} aria-label="战斗指南"><BookOpen/></button>
    </div>
    <Currencies p={p} home/>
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
     <button className="gold" aria-describedby="destination" onClick={()=>go('worlds')}>
      <Icon name="swords" size={72}/><span>开始战斗</span><ChevronsRight aria-hidden="true"/>
     </button>
     <p id="destination">{pages.worlds} · {complete?'重温 ':''}{label(next)} {next.name}</p>
    </div>
   </section>
   {goal?.beginner&&<button className="homeTraining" onClick={train} title={goal.detail}>
    <Icon name="seed" size={43}/><span><small>{goal.label}</small>{goal.title}</span><ChevronRight/>
   </button>}
   <nav className="campaigns" aria-label="主线进度">
    <button className="campaignLink worlds" aria-label={pages.worlds+'，查看当前进度'} aria-describedby="worldsProgress worldsCount" onClick={()=>go('worlds')}>
     <Icon name="gate" size={96}/>
     <b>{pages.worlds}</b>
     <span id="worldsProgress">第 {chapter} 章 · {chapterTitle}</span>
     <span className="campaignBar" aria-hidden="true"><i style={{width:chapterCleared/chapterTotal*100+'%'}}/></span>
     <span className="chapterCount" id="worldsCount">已完成 {chapterCleared} / {chapterTotal}</span>
     <ChevronRight aria-hidden="true"/>
    </button>
   </nav>
  </div>
 </div>
}

export function Hub(a:Actions){
 const [page,setPage]=useState<Page>('home')
 const [initialRelic,selectRelic]=useState<RelicId>()
 const [training,setTraining]=useState(false)
 const bg=useRef<HTMLCanvasElement>(null)
 const {p}=a,home=page==='home'
 const section=sections.find(item=>item.page===page||item.links.some(([key])=>key===page))??sections[0]
 const ready=rewardMarkers(p)
 function go(next:Page){
  setTraining(false)
  selectRelic(undefined)
  setPage(next)
 }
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
 const expedition=campaignProgress(p)
 return <>
 <nav className="primaryNav" aria-label="主导航">
  {sections.map(item=>{
   const reward=item.links.some(([key])=>ready[key])
   return <button key={item.page} aria-current={section===item?'page':undefined}
    aria-description={reward?'有奖励可领取':undefined} onClick={()=>go(item.page)}>
    <Icon name={item.icon} size={64}/>{item.label}
    {reward&&<i className="rewardMarker" aria-hidden="true"/>}
   </button>
  })}
 </nav>
 <div className={'hub '+(home?'':'inside')}>
 <canvas ref={bg} className="haven" aria-hidden="true"/>
 {home?<Home {...a} go={go} train={()=>{go('team');setTraining(true)}} expedition={expedition}/>:<>
 <header className="hubHeader">
  <Top p={p} title={pages[page]} back={()=>go('home')}/>
  {section.links.length>0&&<nav className="sectionNav" aria-label={section.label+'分类'}>
   {section.links.map(([key,caption])=>
    <button key={key} title={pages[key]} aria-label={pages[key]} aria-current={key===page?'page':undefined}
     aria-description={ready[key]?'有奖励可领取':undefined} onClick={()=>go(key)}>
     {caption}{ready[key]&&<i className="rewardMarker" aria-hidden="true"/>}
    </button>)}
  </nav>}
 </header>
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
 page==='worlds'?<WorldMap {...a} next={expedition.next.index}/>:

 page==='challenges'?<Challenges {...a}/>:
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
 <Store {...a} shop={page==='shop'} go={go} onBuy={buyRelic} openRelic={id=>{go('relics');selectRelic(id)}}/>}
 </div>
 </Suspense></>}
 </div>
 </>
}

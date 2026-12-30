import {baseBuildings,calculateBaseBonuses,upgradeBuilding} from '../game/base'
import {achievements,equippedTitle} from '../game/achievements'
import {guildState} from '../game/guild'
import {BasePanel} from './BasePanel'
import {GuildPanel} from './GuildPanel'
import {WorldMap} from './WorldMap'
import {ChapterBanner,MissionPanel,StageCard} from './Campaign'
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Settings,BookOpen,ChevronDown,ChevronRight,CalendarDays,Clock,Check,ArrowLeft,ArrowRight} from 'lucide-react'
import {chapters,monsters,seasons,weathers,mods,rng,eventDefinitions,featuredEventIndex} from '../game/content'
import {worldCampaign,campaign,campaignModes,calendar,isChallenge,makeLevel,modeNames,label,type CampaignMode,type Mode} from '../game/levels'
import {worlds} from '../game/worlds'
import {purchaseRelic,repeatGemChance,tasks,victoryGems,type Profile} from '../game/profile'
import {setRelicState} from '../game/loadout'
import {equipRelic,relicById,type RelicId} from '../game/relics'
import {havenArt} from '../art/haven'
import {type IconName} from '../art/items'
import {Top,Icon,Currencies,LevelInfo,LevelStart,Pop,Portrait,type Actions,type Page} from './common'
import {Roster,Bestiary} from './Roster'
import {trainingGoal} from '../game/training'
import {Garden,Store,Quests,Season,EventCenter} from './Economy'
import {RelicCodex} from './RelicCodex'
import {audio} from '../audio/sound'
const pages:Record<Page,string>={
 home:'翠境守望',...modeNames,story:'经典战役',worlds:'世界远征',
 team:'守卫殿堂',book:'潮群图鉴',garden:'温室',bag:'背包',shop:'林间商店',
 quests:'任务与成就',rank:'排行榜',season:'主题赛季',events:'节日活动中心',
 base:'星芽基地',guild:'公会与成就',relics:'秘宝阁'
}
type MenuGroup={title:string;short:string;icon:IconName;items:[Page,IconName][];side?:'left'|'right'}
const groups:MenuGroup[]=[
 {title:'活动与挑战',short:'活动挑战',icon:'sun',items:[
  ['events','lantern'],['season','crown'],['daily','sun'],['weekly','moon'],['endless','skull'],['rank','flag']
 ]},
 {title:'任务与公会',short:'任务公会',icon:'flag',items:[['quests','flag'],['guild','swords']]},
 {title:'家园与补给',short:'家园补给',icon:'chest',side:'left',items:[['base','tower'],['garden','seed'],['bag','bag'],['shop','chest']]},
 {title:'图鉴收藏',short:'图鉴',icon:'book',side:'right',items:[['book','book'],['relics','chest']]}
]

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

function Home({p,help,settings,go,train,classic,expedition}:Pick<Actions,'p'|'help'|'settings'>&{
 go:(page:Page)=>void;train:()=>void;classic:CampaignProgress;expedition:CampaignProgress
}){
 const goal=trainingGoal(p)
 // Match the compact stylesheet in style.css. Keep one trigger per group even after rotation.
 const [layout]=useState(()=>matchMedia('(max-width:1099px), (max-height:649px), (orientation:portrait)'))
 const [compact,setCompact]=useState(layout.matches)
 const [group,open]=useState<MenuGroup>()
 const side=compact&&group?.side
 useEffect(()=>{
  function resize(){
   setCompact(layout.matches)
   open(current=>current?.side?undefined:current)
  }
  layout.addEventListener('change',resize)
  return ()=>layout.removeEventListener('change',resize)
 },[layout])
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
 const subtitles:Partial<Record<Page,string>>={
  events:featured?'推荐 · '+featured.season:'全年档案',season:seasons[month],daily:day,weekly:'周一轮换',endless:'最高 '+p.best+' 波',rank:'本地模拟榜',
  quests:'每日 · 每周 · 收藏',guild:'公会任务 · 首领战',base:'升级建筑',garden:'播种与收获',bag:'查看物资',shop:'购买补给',
  book:'查看敌军情报',relics:'收集与装备星辉秘宝'
 }
 return <>
 <div className="homeView" onClickCapture={e=>{
  if(side&&!(e.target as Element).closest('.sideNav button'))open(undefined)
 }} onKeyDown={e=>{
  if(side&&e.key==='Escape'){
   e.currentTarget.querySelector<HTMLButtonElement>('.sideToggle[aria-expanded="true"]')?.focus()
   open(undefined)
  }
 }}>
  <div className="top"><Icon name="tower" size={95}/><div><h1>翠境守望</h1><small>{title?'「'+title.name+'」':'VERDANT BASTION'}</small></div><Currencies p={p}/>
   {goal?.beginner&&<button className="homeTraining" onClick={train} title={goal.detail}>
    <Icon name="seed" size={43}/><span><small>{goal.label}</small>{goal.title}</span><ChevronRight/>
   </button>}
   <button className="round" onClick={help} aria-label="战斗指南"><BookOpen/></button><button aria-label="设置" className="round" onClick={settings}><Settings/></button>
  </div>
  <div className="adventure">
   {compact&&groups.filter(item=>item.side).map(item=>{
    const expanded=group===item,id='shortcuts-'+item.side
    return <nav key={item.side} className={'sideNav '+item.side} aria-label={item.title}>
     <button className="sideToggle" aria-expanded={expanded} aria-controls={id} onClick={()=>open(expanded?undefined:item)}>
      <Icon name={item.icon} size={42}/><span>{item.title}</span><ChevronDown aria-hidden="true"/>
     </button>
     <div className="sideLinks" id={id}>
      {expanded&&item.items.map(([key,icon])=><button key={key} aria-description={subtitles[key]} onClick={()=>go(key)}>
       <Icon name={icon} size={36}/><span>{pages[key]}</span>
      </button>)}
     </div>
    </nav>
   })}
   <section className="adventureHero" aria-labelledby="continueHeading">
    <div className="party" aria-hidden="true">{[p.team[4],p.team[0],p.team[3]].map((i,j)=><Portrait profile={p} key={j} id={i} size={j===1?238:180}/>)}</div>
    <div className="welcome">
     <span className="welcomeKicker" id="continueHeading">继续你的守望</span>
     <button className="gold" aria-describedby="destination" onClick={()=>go(resume.page)}><Icon name="swords" size={64}/><span>继续冒险</span><ChevronRight/></button>
     <p id="destination">{pages[resume.page]} · {resume.complete?'重温 ':''}{label(resume.next)} {resume.next.name}</p>
     <div className="resumeChapter" aria-label={'第 '+resume.chapter+' 章 · '+resume.chapterTitle+' · 本章进度 '+resume.chapterCleared}>
      <span>第 {resume.chapter} 章 · {resume.chapterTitle}</span><b>{compact?resume.chapterCleared+' / '+resume.chapterTotal:'本章进度 · '+resume.chapterCleared}</b>
      <i aria-hidden="true"><em style={{width:resume.chapterCleared/resume.chapterTotal*100+'%'}}/></i>
     </div>
    </div>
   </section>
   <nav className="campaigns" aria-label="选择战役" aria-describedby="campaignNote">
    {[classic,expedition].map(({page,title,chapter,chapterTitle,chapterCleared,chapterTotal})=>
     <button key={page} className={'campaignLink '+page} aria-label={title+'，查看当前进度'} aria-describedby={page+'Progress'} onClick={()=>go(page)}>
      <Icon name={page==='story'?'flag':'gate'} size={78}/>
      <b>{title}</b>
      <span id={page+'Progress'}>第 {chapter} 章 · {chapterTitle}<span className="chapterCount">已完成 {chapterCleared} / {chapterTotal}</span></span>
      <span className="campaignBar" aria-hidden="true"><i style={{width:chapterCleared/chapterTotal*100+'%'}}/></span>
      <ChevronRight/>
     </button>)}
    <p id="campaignNote">两条战役独立记录进度，点击卡片查看地图</p>
   </nav>
  </div>
  <nav className="menu" aria-label="家园功能">
   <button aria-label={pages.team} onClick={()=>go('team')}><Icon name="shield" size={70}/><span>{pages.team}</span></button>
   {groups.filter(item=>!compact||!item.side).map(item=>{
    const reward=item.items.some(([key])=>ready[key])
    return <button key={item.title} aria-label={item.title} aria-haspopup="dialog" aria-description={reward?'有奖励可领取':undefined} onClick={()=>open(item)}>
     <Icon name={item.icon} size={70}/><span className="menuLabel">{item.title}</span><span className="menuShort">{item.short}</span>
     {reward&&<i/>}
    </button>
   })}
  </nav>
 </div>
 {group&&!side&&<Pop title={group.title} wide close={()=>open(undefined)}>
  <nav className="modeNav" aria-label={group.title}>
   {group.items.map(([key,icon])=><button key={key} className={'modeLink'+(key==='events'?' featured':'')} aria-label={pages[key]}
    aria-description={ready[key]?'有奖励可领取':subtitles[key]} onClick={()=>go(key)}>
    <Icon name={icon} size={72}/><span>{pages[key]}<small>{subtitles[key]}</small></span><ChevronRight/>
    {ready[key]&&<i/>}
   </button>)}
  </nav>
 </Pop>}
 </>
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
 useLayoutEffect(()=>{bg.current!.getContext('2d')!.drawImage(havenArt(),0,0)},[])
 const classic=campaignProgress('story',p),expedition=campaignProgress('worlds',p)
 return <div className={'hub '+(home?'':'inside')}>
 <canvas width={2400} height={1410} ref={bg} className="haven"/>
 {home?<Home {...a} go={go} train={()=>{setTraining(true);go('team')}} classic={classic} expedition={expedition}/>:<>
 <Top p={p} title={page==='story'?classic.title:page==='worlds'?expedition.title:pages[page]} back={()=>{setTraining(false);selectRelic(undefined);go('home')}}/>
 <div className={'page page-'+page} key={page}>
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
 </div></>}
 </div>
}
const stageIcons=['seed','dew','sun','shield','moon','crystal','flag'] as const
function Story({p,play,next}:Actions&{next:number}){
 const [idx,select]=useState(next)
 const [mode,setMode]=useState<CampaignMode>('story')
 const level=makeLevel(mode,idx),ch=level.chapter
 const challenge=isChallenge(mode)
 const cleared=challenge?campaign.filter(s=>p.cleared.includes(mode+'-'+s.index)).length:p.stars.filter(Boolean).length
 function change(n:number){select(campaign[next].chapter===n?next:n*8)}
 return <div className="campaignView storyPage">
  <section className="panel chapter">
   <ChapterBanner chapter={ch} title={chapters[ch][0]}
    before={<button className="round" aria-label="上一章" disabled={!ch} onClick={()=>change(ch-1)}><ArrowLeft/></button>}
    after={<button className="round" aria-label="下一章" disabled={ch===chapters.length-1} onClick={()=>change(ch+1)}><ArrowRight/></button>}/>
   <div className="tabs difficulties" role="group" aria-label="关卡难度">
    {campaignModes.map(m=><button key={m} aria-pressed={mode===m} className={mode===m?'active':''} onClick={()=>setMode(m)}>
     <Icon name={m==='story'?'leaf':m==='elite'?'shield':'skull'}/>{m==='story'?'普通':modeNames[m]}
    </button>)}
   </div>
   <div className="stages">
    {campaign.slice(ch*8,ch*8+8).map((s,i)=>
     <StageCard key={s.index} number={label(s)} name={s.name} kind={i===7?'boss':'normal'}
      selected={idx===s.index} locked={s.index>next} stars={challenge?undefined:p.stars[s.index]}
      best={p.records[mode+'-'+s.index]} onSelect={()=>select(s.index)}
      art={i===7?<Portrait enemy id={s.boss} size={118}/>:<Icon name={stageIcons[i]} size={96}/>}/>
    )}
   </div>
   <div className="row campaignProgress">
    <span>{challenge?modeNames[mode]:'已通关'} {cleared} / {campaign.length}</span>
    <span className="campaignBar"><i style={{width:cleared/campaign.length*100+'%'}}/></span>
    {challenge?<span>最高分独立记录</span>:<span><Icon name="star"/>{p.stars.reduce((a,b)=>a+b,0)} / {campaign.length*3}</span>}
   </div>
  </section>
  <MissionPanel level={level} p={p} play={play} lockReason={idx>next?'通关前一关解锁':undefined}/>
 </div>
}
function Challenge({mode,p,play}:Actions&{mode:Mode}){
 const l=makeLevel(mode),end=mode==='endless',daily=mode==='daily'
 return <div className="split equal challengePage">
 <section className="panel challenge">
 <h2>{l.name}</h2>
 <div className="row center"><CalendarDays/>{daily?p.day+'　·　第 '+calendar().ordinal+' 天':end?'无限波次，随时撤离':'每周一更新挑战'}</div>
 <div className="previewMob">{l.waves[0].slice(0,3).map((s,i)=><Portrait key={i} id={s.id} size={146} enemy/>)}</div>
 <p>{daily?'树心记录了整年的潮汐。每天都会遇见全新的天气、地形与敌军组合。':end?'每五波出现一位首领。潮群的生命和攻势会逐波增强，暂停时可撤离并结算收益。':'守种人试炼每周轮换。挑战更强的敌军，争取无伤守护。'}</p>
 <h3>{end?'个人最高　'+p.best+' 波':'本期最高分　'+(p.records[l.key]||0)}</h3>
 <div className="row center">{end?'按击退数结算奖励':p.cleared.includes(l.key)?<><Check/>再次通关有 {repeatGemChance[mode]*100}% 概率获得 {victoryGems.repeat} 颗晶石</>:<><Icon name="coin"/>首胜额外 110 <Icon name="crystal"/>{victoryGems.first}</>}</div>
 </section>
 <section className="panel details"><h2>挑战情报</h2><LevelInfo level={l}/>
 {end?<p>首领按波次轮替，第一位为{monsters[l.boss].name}。</p>:<span className="row center"><Clock/>共 {l.waves.length} 波</span>}
 <LevelStart level={l} play={play}>开始挑战</LevelStart>
 </section>
 </div>
}
function Ranking({p}:Actions){
 const [mode,setMode]=useState<Mode>('season')
 const l=makeLevel(mode),rand=rng(l.seed),mine=p.records[l.key]||0
 const list=['鹿栖','云间舟','花信','北岸','枫影','蓝雀','春潮','拾光','露珠','芽尖'].map((name,i)=>({name,score:Math.floor(4500+rand()*9000+i*150),me:false}))
 if(mine)list.push({name:'我',score:mine,me:true})
 list.sort((a,b)=>b.score-a.score)
 return <div className="split">
 <section className="panel ranking"><div className="tabs">{(['season','daily','weekly','endless'] as Mode[]).map(m=><button key={m} className={mode===m?'active':''} onClick={()=>setMode(m)}>{modeNames[m]}</button>)}</div>
 <div className="scroll">{list.map((x,i)=><div key={x.name} className={'listItem '+(x.me?'highlight':'')}><strong>{i+1}</strong><Icon name={i<3?'crown':'shield'} size={40}/><b className="grow">{x.name}</b><span>{x.score} 分</span></div>)}</div></section>
 <section className="panel challenge"><Icon name="crown" size={205}/><h2>本地模拟榜</h2><strong>{weathers[l.weather]} · {mods[l.mod]}</strong><p>记录个人本期最高分，其他守种人为种子模拟对手。得分来自击退、波次、剩余树心与胜利时的速度加分。</p>
 <h3>{mine?'我的排名　第 '+(list.findIndex(a=>a.me)+1)+' 名':'本期尚未上榜'}</h3></section>
 </div>
}


import {baseBuildings,upgradeBuilding} from '../game/base'
import {achievements,equippedTitle} from '../game/achievements'
import {guildState} from '../game/guild'
import {BasePanel} from './BasePanel'
import {GuildPanel} from './GuildPanel'
import {WorldMap} from './WorldMap'
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Settings,BookOpen,Lock,ChevronRight,CalendarDays,Clock,Check,ArrowLeft,ArrowRight} from 'lucide-react'
import {chapters,monsters,seasons,weathers,mods,rng,eventDefinitions,featuredEventIndex} from '../game/content'
import {worldCampaign,campaign,campaignModes,calendar,isChallenge,makeLevel,modeNames,label,type CampaignMode,type Mode} from '../game/levels'
import {challengeBonus,tasks} from '../game/profile'
import {calculateBaseBonuses} from '../game/base'
import {setRelicState} from '../game/loadout'
import {havenArt} from '../art/haven'
import {type IconName} from '../art/items'
import {Top,Icon,Currencies,LevelInfo,Portrait,type Actions,type Page} from './common'
import {Roster,Bestiary} from './Roster'
import {Garden,Store,Quests,Season,EventCenter} from './Economy'
import {RelicCodex} from './RelicCodex'
import {audio} from '../audio/sound'
const pages:Record<Page,string>={
 home:'翠境守望',...modeNames,team:'守卫殿堂',book:'潮群图鉴',garden:'温室',bag:'背包',shop:'林间商店',
 quests:'任务与成就',rank:'排行榜',season:'主题赛季',events:'节日活动中心',
 base:'星芽基地',guild:'公会与成就',relics:'遗物图鉴',worlds:'六大世界地图'
}
const menu:[Page,IconName,string][]=[
 ['team','shield','守卫'],['book','book','图鉴'],['garden','seed','温室'],['quests','flag','任务'],
 ['bag','bag','背包'],['shop','chest','商店'],['rank','crown','排行']
]
const modes:[Page,IconName][]=[['daily','sun'],['weekly','moon'],['endless','skull'],['season','crown']]
export function Hub(a:Actions){
 const [page,go]=useState<Page>('home')
 const bg=useRef<HTMLCanvasElement>(null)
 const {p}=a,home=page==='home'
 useEffect(()=>{audio.setEventTheme(undefined);audio.setScene('hub',.58)},[])
 useLayoutEffect(()=>{bg.current!.getContext('2d')!.drawImage(havenArt(),0,0)},[])
 const firstOpen=p.stars.indexOf(0)
 const next=firstOpen===-1?campaign.length-1:firstOpen
 const frontier=p.worldStars.indexOf(0)
 const destination=worldCampaign[frontier<0?worldCampaign.length-1:frontier]
 const guild=guildState(p),title=equippedTitle(p)
 const guildReady=guild.tasks.some(t=>t.ready)||guild.boss.defeated&&!guild.boss.claimed||achievements(p,guild).some(a=>a.unlocked&&!a.claimed)
 const {day,month}=calendar()
 const featured=eventDefinitions[featuredEventIndex(month)]
 const subtitles:Partial<Record<Page,string>>={daily:day,weekly:'周一轮换',endless:'最高 '+p.best+' 波',season:seasons[month]}
 const unclaimed=[0,1,2].some(i=>tasks(p,i).some(t=>t.value>=t.need&&!p.claims.includes(t.id)))
 return <div className={'hub '+(home?'':'inside')}>
 <canvas width={2400} height={1410} ref={bg} className="haven"/>
 {home?<div className="homeView">
 <div className="top"><Icon name="tower" size={95}/><div><h1>翠境守望</h1><small>{title?'「'+title.name+'」':'VERDANT BASTION'}</small></div><Currencies p={p}/>
 <button className="round" onClick={a.help} aria-label="战斗指南"><BookOpen/></button><button aria-label="设置" className="round" onClick={a.settings}><Settings/></button></div>
 <nav className="modeNav" aria-label="活动与挑战">
 <button className="modeLink featured" onClick={()=>go('events')}>
 <Icon name="flag" size={84}/><span>节日活动<small>{featured?'推荐 · '+featured.season:'全年档案'}</small></span><ChevronRight/>
 </button>
 {modes.map(([key,icon])=><button className="modeLink" key={key} onClick={()=>go(key)}>
 <Icon name={icon} size={84}/><span>{pages[key]}<small>{subtitles[key]}</small></span><ChevronRight/></button>)}
 </nav>
 <div className="welcome"><div className="party">{[p.team[4],p.team[0],p.team[3]].map((i,j)=><Portrait profile={p} key={j} id={i} size={j===1?238:180}/>)}</div>
 <button className="gold" onClick={()=>go('story')}><Icon name="swords" size={64}/>主线战役<ChevronRight/></button>
 <p>{label(campaign[next])}　{campaign[next].name}</p></div>
 <nav className="outposts" aria-label="世界与成长">
  <button onClick={()=>go('worlds')} aria-label={pages.worlds}><Icon name="gate" size={75}/><span>六大世界<small>{label(destination)} · {destination.name}</small></span></button>
  <button onClick={()=>go('base')}><Icon name="tower" size={66}/><span>星芽基地</span></button>
  <button onClick={()=>go('relics')}><Icon name="crystal" size={62}/><span>遗物图鉴</span></button>
  <button onClick={()=>go('guild')}><Icon name="swords" size={66}/><span>公会与成就</span>{guildReady&&<i/>}</button>
 </nav>
 <nav className="menu" aria-label="家园功能">{menu.map(([key,icon,short])=>
 <button key={key} aria-label={pages[key]} onClick={()=>go(key)}>
 <Icon name={icon} size={79}/><span className="menuLabel">{pages[key]}</span><span className="menuShort">{short}</span>
 {key==='quests'&&unclaimed&&<i/>}
 </button>)}</nav>
 </div>:<>
 <Top p={p} title={pages[page]} back={()=>go('home')}/>
 <div className={'page page-'+page} key={page}>
 {page==='base'?<BasePanel effects={p.settings.effects} state={{levels:p.baseLevels,coins:p.coins,gems:p.gems}} onOpenRelics={()=>go('relics')}
 onUpgrade={(_,id)=>a.update(d=>{
  if(d.baseLevels[id]!==p.baseLevels[id])return false
  const next=upgradeBuilding({levels:d.baseLevels,coins:d.coins,gems:d.gems},id)
  if(!next)return false
  d.baseLevels=next.levels;d.coins=next.coins;d.gems=next.gems
 },baseBuildings.find(b=>b.id===id)!.name+' · 升级完成')}/>:
 page==='guild'?<GuildPanel p={p} update={a.update}/>:
 page==='worlds'?<WorldMap {...a} next={destination.index} classic={()=>go('story')}/>:
 page==='story'?<Story {...a} next={next}/>:
 page==='daily'||page==='weekly'||page==='endless'?<Challenge {...a} mode={page}/>:
 page==='events'?<EventCenter {...a}/>:page==='team'?<Roster {...a}/>:page==='book'?<Bestiary {...a}/>:
 page==='quests'?<Quests {...a}/>:page==='garden'?<Garden {...a}/>:page==='rank'?<Ranking {...a}/>:
 page==='season'?<Season {...a}/>:
 page==='relics'?<RelicCodex state={p.relicState} coins={p.coins} team={p.team} baseBonuses={calculateBaseBonuses(p.baseLevels)}
  onChange={({state,coins})=>a.update(s=>{
   if(p.coins!==s.coins)return false
   setRelicState(s,state);s.coins=coins
  },coins<p.coins?'遗物已入藏':'遗物装备已更新')}/>:
 <Store {...a} shop={page==='shop'} go={go}/>}
 </div></>}
 </div>
}
function Story({p,play,next}:Actions&{next:number}){
 const [idx,setIdx]=useState(next),[ch,setCh]=useState(Math.floor(next/8))
 const details=useRef<HTMLElement>(null)
 const [mode,setMode]=useState<CampaignMode>('story')
 const l=makeLevel(mode,idx)
 const bonus=isChallenge(mode)?challengeBonus[mode]:undefined
 const cleared=campaign.filter(s=>p.cleared.includes(mode+'-'+s.index)).length
 function change(n:number){setCh(n);setIdx(n*8)}
 function chooseStage(index:number){setIdx(index);requestAnimationFrame(()=>details.current?.scrollIntoView({block:'start',behavior:'smooth'}))}
 function entry(quick=false){
  return <button className={'gold'+(quick?' mobileQuickAction':'')} disabled={idx>next} onClick={()=>play(l)}>
   {idx>next?<><Lock/>{quick?'尚未解锁':'通关主线前一关解锁'}</>:<><Icon name="swords"/>{quick?'进入战场':bonus?'开始'+modeNames[mode]:'进入战场'}</>}
  </button>
 }
 return <div className="split storyPage">
 <section className="panel chapter">
 <div className="row between"><button className="round" aria-label="上一章" disabled={!ch} onClick={()=>change(ch-1)}><ArrowLeft/></button><h2>第 {ch+1} 章 · {chapters[ch][0]}</h2><button className="round" aria-label="下一章" disabled={ch===5} onClick={()=>change(ch+1)}><ArrowRight/></button></div>
 <div className="chapterControls">
 <div className="tabs difficulties" role="group" aria-label="关卡难度">
  {campaignModes.map(m=><button key={m} aria-pressed={mode===m} className={mode===m?'active':''}
   onClick={()=>setMode(m)}>{m==='story'?'普通':modeNames[m]}</button>)}
 </div>
 {entry(true)}
 </div>
 <div className="stages">{campaign.slice(ch*8,ch*8+8).map((s,i)=>{
 const locked=s.index>next,stars=p.stars[s.index],best=p.records[mode+'-'+s.index]
 return <button key={s.index} className={'stage '+(idx===s.index?'active':'')+(locked?' locked':'')} onClick={()=>chooseStage(s.index)}>
 <span>{label(s)}</span>{i===7?<Portrait enemy id={s.boss} size={118}/>:<Icon name={(['seed','dew','sun','shield','moon','crystal','flag'] as const)[i]} size={94}/>}
 <b>{s.name}</b>{locked?<Lock size={26}/>:bonus?<small>{best?best+' 分':'未通关'}</small>:<div>{[0,1,2].map(n=><Icon key={n} size={29} name="star" className={n>=stars?'spent':''}/>)}</div>}</button>})}</div>
 <div className="row between">{bonus?<><span>{modeNames[mode]}　{cleared} / 48</span><span>最高分独立记录</span></>:
 <><span>战役进度　{p.stars.filter(Boolean).length} / 48</span><span className="row"><Icon name="star"/>{p.stars.reduce((a,b)=>a+b,0)} / 144</span></>}</div></section>
 <section ref={details} className="panel details">
 <h2>{label(l)}　{l.name}</h2>
 <LevelInfo key={l.key} level={l}/>
 <div className="row center"><Icon name="flag"/> {l.waves.length} 波　{l.waves.flat().length} 名敌军</div>
 {bonus&&<div className="row center challengePayout">
  <span>{p.cleared.includes(l.key)?'最高分 '+p.records[l.key]:'首通未领取'}</span>
  <strong>通关额外</strong><Icon name="coin"/>+{bonus.coins}<Icon name="crystal"/>+{bonus.gems}
 </div>}
 {entry()}
 </section>
 </div>
}
function Challenge({mode,p,play}:Actions&{mode:Mode}){
 const l=makeLevel(mode),end=mode==='endless',daily=mode==='daily'
 return <div className="split equal challengePage">
 <section className="panel challenge">
 <h2>{l.name}</h2><button className="gold mobileQuickAction" onClick={()=>play(l)}><Icon name="swords"/>开始挑战</button><div className="row center"><CalendarDays/>{daily?p.day+'　·　第 '+calendar().ordinal+' 天':end?'无限波次，随时撤离':'每周一更新挑战'}</div>
 <div className="previewMob">{l.waves[0].slice(0,3).map((s,i)=><Portrait key={i} id={s.id} size={146} enemy/>)}</div>
 <p>{daily?'树心记录了整年的潮汐。每天都会遇见全新的天气、地形与敌军组合。':end?'每五波出现一位首领。潮群的生命和攻势会逐波增强，暂停时可撤离并结算收益。':'守种人试炼每周轮换。挑战更强的敌军，争取无伤守护。'}</p>
 <h3>{end?'个人最高　'+p.best+' 波':'本期最高分　'+(p.records[l.key]||0)}</h3>
 <div className="row center">{end?'按击退数结算奖励':p.cleared.includes(l.key)?<><Check/>已领取首次奖励，可重复挑战</>:<><Icon name="coin"/>首胜额外 110 <Icon name="crystal"/>10</>}</div>
 </section>
 <section className="panel details"><h2>挑战情报</h2><LevelInfo level={l}/>
 {end?<p>首领按波次轮替，第一位为{monsters[l.boss].name}。</p>:<span className="row center"><Clock/>共 {l.waves.length} 波</span>}
 <button className="gold" onClick={()=>play(l)}><Icon name="swords"/>开始挑战</button></section>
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


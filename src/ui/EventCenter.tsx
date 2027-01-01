import {useEffect,useMemo,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import {Check,Infinity as InfinityIcon,Lock} from 'lucide-react'
import {chapterScenes,chapterTint} from '../art/chapter'
import {echoArchive,echoBadges,echoChapter,echoChapters,echoRoute,echoUnlocked,makeEchoLevel} from '../game/echo'
import {ChapterBanner,MissionPanel,StageCard,StagePicture} from './Campaign'
import {festivalIcons} from '../art/festival'
import {eventDefinitions,featuredEventIndex,guards,monsterFor} from '../game/content'
import {eventActions,festivalAdvice,festivalEndlessRules,masteryGoal} from '../game/festival'
import {calendar,campaign,label,makeLevel} from '../game/levels'
import {buyEvent,claimEventTask,eventPrices,eventTasks,masteryBonus,masteryKey,repeatGemChance,victoryGems} from '../game/profile'
import {Icon,LevelStart,Pop,Portrait,ThemeInfo,type Actions} from './common'

export function EventCenter(actions:Actions){
 const [group,selectGroup]=useState<'festival'|'echo'>('festival')
 const chapter=echoChapter()
 const groups=<nav className="archiveGroups" aria-label="活动档案">
  <button aria-pressed={group==='festival'} onClick={()=>selectGroup('festival')}>
   <Icon name="lantern"/>节日活动 · {eventDefinitions.length}
  </button>
  <button aria-pressed={group==='echo'} onClick={()=>selectGroup('echo')}>
   {echoUnlocked(actions.p)?<Icon name="forest/star"/>:<Lock/>}{echoArchive.name}
  </button>
 </nav>
 return group==='echo'
  ?<EchoArchive key={chapter} {...actions} groups={groups} chapter={chapter}/>
  :<FestivalArchive {...actions} groups={groups}/>
}

function FestivalArchive({p,play,update,groups}:Actions&{groups:ReactNode}){
 const recommended=featuredEventIndex(calendar().month)
 const [selected,setSelected]=useState(Math.max(0,recommended))
 const detailRef=useRef<HTMLElement>(null)
 const event=eventDefinitions[selected]||eventDefinitions[0]
 const art=festivalIcons[event.id]
 const level=makeLevel('event',selected),endless=makeLevel('endless',event.id)
 const progress=p.eventProgress[event.id]||0,tokens=p.eventTokens[event.id]||0
 const action=eventActions[event.mechanic],boss=monsterFor(event.boss)
 const list=eventTasks(p,event)
 const completed=p.eventBadges.includes(event.badge)
 useEffect(()=>{detailRef.current?.scrollTo({top:0})},[selected])
 return <div className="eventCenter" style={{'--event-a':event.colors[0],'--event-b':event.colors[1],'--event-c':event.colors[2]} as React.CSSProperties}>
  <section className="panel eventArchive">
   {groups}
   <div className="row between"><div><h2>节日档案</h2><p>活动全年开放，奖励永久保留。再次通关有 {repeatGemChance.event*100}% 概率获得 {victoryGems.repeat} 颗晶石。</p></div><div className="eventCurrency"><Icon name={art.currency} size={38}/>{tokens} {event.currency}</div></div>
   <div className="eventCards">{eventDefinitions.map((e,i)=>{
    const owned=p.eventBadges.includes(e.badge),active=i===selected
    return <button key={e.id} aria-pressed={active} className={'eventCard '+(active?'active':'')} onClick={()=>setSelected(i)} style={{'--event-a':e.colors[0],'--event-b':e.colors[1],'--event-c':e.colors[2]} as React.CSSProperties}>
     <Icon name={festivalIcons[e.id].action} size={74}/>
     <b>{e.name.split(' · ')[0]}</b>
     <span className="eventRibbon">{i===recommended?'当期推荐':owned?'已收藏':'档案'}</span>
     <small>{e.mechanicName}</small>
    </button>
   })}</div>
  </section>
  <section ref={detailRef} className="panel eventDetail">
   <div className="eventPoster"><div className="eventOrb"><Icon name={art.action} size={114}/></div><div><span className="eyebrow">{event.season} · {selected===recommended?'正在轮换':'档案试炼'}</span><h2>{event.name}</h2><strong>{event.tagline}</strong></div></div>
   <div className="row eventActions" role="group" aria-label="选择活动模式" aria-describedby="festivalAdvice">
    <LevelStart level={level} play={play}>进入活动战场</LevelStart>
    <button className="btn" aria-describedby="festivalEndlessRules" onClick={()=>play(endless)}><InfinityIcon/>{label(endless)}</button>
    <span className="eventProgress">标准 {level.waves.length} 波 · 星章 {progress} / 3　无尽最高分 {p.records[endless.key]??0}</span>
   </div>
   <div className="eventMechanic festivalAdvice"><Portrait profile={p} id={event.guard} size={76}/><div>
    <b>{guards[event.guard].name} · {p.team.includes(event.guard)?'已出战':p.levels[event.guard]?'可在守卫殿堂编队':'首通解锁'}</b>
    <p id="festivalAdvice"><strong>想稳过标准战场、在节日无尽中守得更久，必须依靠节日专属守卫与节日机制。</strong>{festivalAdvice(event)}</p>
    {!p.eventGuards.length&&<p>首次挑战时，用契合元素的守卫配合「{action.name}」，通关后即可招募{guards[event.guard].name}。</p>}
   </div></div>
   <p id="festivalEndlessRules"><strong>节日无尽</strong>　{festivalEndlessRules}</p>
   <p>{event.story}</p>
   <div className="eventMechanic eventRules" aria-live="polite">
    <Icon name={art.action} size={48}/>
    <div>
     <div className="row between">
      <b>{event.mechanicName}</b>
      <strong>{action.name} · 冷却 {action.cooldown} 秒</strong>
     </div>
     <p>{event.mechanicDesc}</p>
    </div>
   </div>
   <ThemeInfo level={level}/>
   <div className="eventFacts"><span><b>专属守卫</b>{p.eventGuards.includes(event.guard)?'已解锁':'首通解锁'}</span><span><b>特色敌人</b>{event.enemyIds.length} 种 + Boss</span><span><b>收藏状态</b>{completed?'已获得徽章':'未完成首通'}</span></div>
   <div className="eventEnemies"><b>活动敌潮</b>{[...event.enemyIds,event.boss].map((id,i)=><Portrait key={id} id={id} enemy size={i===3?104:82}/>)}</div>
   <p><strong>{boss.name}</strong>　{boss.desc}</p>
  <div className="eventMastery">
   <Icon name={art.badge} size={50}/>
   <div><strong>{p.claims.includes(masteryKey(event.id))?'技艺挑战已完成':'技艺挑战 · 首次达成并通关标准战场 +'+masteryBonus+' '+event.currency}</strong>
   <p>{masteryGoal(event.mechanic)}</p></div>
  </div>
  <div className="eventSubgrid"><div><h3>专属委托</h3>{list.map(t=><div className="eventTask" key={t.id}><span className="grow"><b>{t.name}</b><small>{Math.min(t.value,t.need)} / {t.need} · +{t.tokens} {event.currency}</small></span><button className="btn" disabled={p.claims.includes(t.id)||t.value<t.need} onClick={()=>update(s=>claimEventTask(s,event,t.id),'活动奖励已领取')}>{p.claims.includes(t.id)?'已领取':'领取'}</button></div>)}</div><div><h3>档案商店 · 收藏 {p.eventItems[event.id].filter(Boolean).length}/3</h3>{event.items.map((name,i)=><div className="eventShop" key={name}><Icon name={art.items[i]} size={48}/><span className="grow"><b>{name}</b><small>库存 × {p.eventItems[event.id][i]}　{eventPrices[i]} {event.currency}</small></span><button className="btn" disabled={tokens<eventPrices[i]} onClick={()=>update(s=>buyEvent(s,event,i),name+' 已兑换')}>兑换</button></div>)}</div></div>
  </section>
 </div>
}

function EchoArchive({p,play,portrait,groups,chapter}:Actions&{groups:ReactNode;chapter:number}){
 const [deep,setDeep]=useState(false)
 const [album,showAlbum]=useState(false)
 const current=echoChapters[chapter],scene=chapterScenes[chapter]
 const route=echoRoute(chapter,deep),locked=!echoUnlocked(p)
 const [slot,select]=useState(()=>Math.max(0,route.keys.findIndex(key=>!p.cleared.includes(key))))
 const level=useMemo(()=>makeEchoLevel(current.stages[slot],deep),[current,slot,deep])
 const cleared=route.keys.filter(key=>p.cleared.includes(key)).length
 const count=echoBadges.filter(badge=>p.eventBadges.includes(badge)).length
 return <div className="campaignView echoPage" style={{'--region':chapterTint(scene)} as CSSProperties}>
  <section className="panel chapter" aria-label={echoArchive.name}>
   {groups}
   <ChapterBanner chapter={chapter} title={current.name} after={
    <button className="echoMode" role="switch" aria-label="深层年轮" aria-checked={deep} disabled={locked} onClick={()=>setDeep(!deep)}>
     <i aria-hidden="true"/>深层年轮
     <small>{deep?level.waves.length+' 波 · 精英规则':'双周轮换 · 六章循环'}</small>
    </button>}/>
   <div className="stages" role="group" aria-label={deep?'深层年轮关卡':'年轮回廊关卡'}>
    {current.stages.map((index,i)=>
     <StageCard key={index} number={chapter+1+'-'+(i+1)} name={campaign[index].name} kind={i===7?'boss':'normal'}
      selected={slot===i} locked={locked} best={p.records[route.keys[i]]} onSelect={()=>select(i)}
      art={<StagePicture scene={scene} stage={i} boss={i===7?campaign[index].boss:undefined}/>}/>
    )}
   </div>
   <button className="campaignProgress row" aria-haspopup="dialog" onClick={()=>showAlbum(true)}>
    <span>通关 {cleared}/{route.keys.length}</span>
    <span className="campaignBar"><i style={{width:cleared/route.keys.length*100+'%'}}/></span>
    <span>{p.eventBadges.includes(route.badge)&&<Check/>}{route.badge}</span>
    <strong>印记 {count}/{echoBadges.length}</strong>
   </button>
  </section>
  <MissionPanel level={level} portrait={portrait} p={p} play={play}
   lockReason={locked?'通关世界 1 第 8 关解锁':undefined}/>
  {album&&<Pop title="年轮印记" close={()=>showAlbum(false)}>
   <p>每两周轮换一章。普通与深层各通关 8 关，分别获得对应印记。进度永久保留。</p>
   <p>每关首通获得 {echoArchive.firstGems} 颗晶石，再次通关有 {echoArchive.repeatChance*100}% 概率获得 {victoryGems.repeat} 颗晶石。</p>
   <div className="echoAlbum">{echoChapters.flatMap(c=>[c.normal,c.deep]).map(({badge,keys})=>{
    const owned=p.eventBadges.includes(badge)
    return <div key={badge} data-owned={owned}>
     <b>{badge}</b>{owned?<Check aria-label="已获得"/>:<span>{keys.filter(k=>p.cleared.includes(k)).length} / {keys.length}</span>}
    </div>
   })}</div>
   <p><strong>{count===echoBadges.length?'已解锁':'集齐 '+echoBadges.length+' 枚印记解锁'}称号「{echoArchive.title}」</strong></p>
  </Pop>}
 </div>
}

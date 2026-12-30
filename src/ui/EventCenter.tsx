import {useEffect,useRef,useState} from 'react'
import {Infinity as InfinityIcon} from 'lucide-react'
import {festivalIcons} from '../art/festival'
import {eventDefinitions,featuredEventIndex,guards,monsterFor} from '../game/content'
import {eventActions,festivalAdvice,festivalEndlessRules,masteryGoal} from '../game/festival'
import {calendar,label,makeLevel} from '../game/levels'
import {buyEvent,claimEventTask,eventPrices,eventTasks,masteryBonus,masteryKey,repeatGemChance,victoryGems} from '../game/profile'
import {Icon,LevelStart,Portrait,ThemeInfo,type Actions} from './common'

export function EventCenter({p,play,update}:Actions){
 const recommended=featuredEventIndex(calendar().month)
 const [selected,setSelected]=useState(Math.max(0,recommended))
 const detailRef=useRef<HTMLElement>(null)
 const event=eventDefinitions[selected]||eventDefinitions[0]
 const level=makeLevel('event',selected),endless=makeLevel('endless',event.id)
 const progress=p.eventProgress[event.id]||0,tokens=p.eventTokens[event.id]||0
 const action=eventActions[event.mechanic],boss=monsterFor(event.boss)
 const list=eventTasks(p,event)
 const completed=p.eventBadges.includes(event.badge)
 useEffect(()=>{detailRef.current?.scrollTo({top:0})},[selected])
 return <div className="eventCenter" style={{'--event-a':event.colors[0],'--event-b':event.colors[1],'--event-c':event.colors[2]} as React.CSSProperties}>
  <section className="panel eventArchive">
   <div className="row between"><div><h2>节日与主题活动</h2><p>活动全年开放，奖励永久保留。再次通关有 {repeatGemChance.event*100}% 概率获得 {victoryGems.repeat} 颗晶石。</p></div><div className="eventCurrency"><Icon name={festivalIcons[event.id].currency} size={34}/>{tokens} {event.currency}</div></div>
   <div className="eventCards">{eventDefinitions.map((e,i)=>{
    const owned=p.eventBadges.includes(e.badge),active=i===selected
    return <button key={e.id} aria-pressed={active} className={'eventCard '+(active?'active':'')} onClick={()=>setSelected(i)} style={{'--event-a':e.colors[0],'--event-b':e.colors[1],'--event-c':e.colors[2]} as React.CSSProperties}>
     <span className="eventRibbon">{i===recommended?'当期推荐':owned?'已收藏':'档案'}</span><Icon name={festivalIcons[e.id].action} size={66}/><b>{e.name.split(' · ')[0]}</b><small>{e.mechanicName}</small>
    </button>
   })}</div>
  </section>
  <section ref={detailRef} className="panel eventDetail">
   <div className="eventPoster"><div className="eventOrb"><Icon name={festivalIcons[event.id].action} size={102}/></div><div><span className="eyebrow">{event.season} · {selected===recommended?'正在轮换':'档案试炼'}</span><h2>{event.name}</h2><strong>{event.tagline}</strong></div></div>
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
    <Icon name={festivalIcons[event.id].action} size={48}/>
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
   <Icon name={festivalIcons[event.id].badge} size={42}/>
   <div><strong>{p.claims.includes(masteryKey(event.id))?'技艺挑战已完成':'技艺挑战 · 首次达成并通关标准战场 +'+masteryBonus+' '+event.currency}</strong>
   <p>{masteryGoal(event.mechanic)}</p></div>
  </div>
  <div className="eventSubgrid"><div><h3>专属委托</h3>{list.map(t=><div className="eventTask" key={t.id}><span className="grow"><b>{t.name}</b><small>{Math.min(t.value,t.need)} / {t.need} · +{t.tokens} {event.currency}</small></span><button className="btn" disabled={p.claims.includes(t.id)||t.value<t.need} onClick={()=>update(s=>claimEventTask(s,event,t.id),'活动奖励已领取')}>{p.claims.includes(t.id)?'已领取':'领取'}</button></div>)}</div><div><h3>档案商店 · 收藏 {p.eventItems[event.id].filter(Boolean).length}/3</h3>{event.items.map((name,i)=><div className="eventShop" key={name}><Icon name={festivalIcons[event.id].items[i]} size={43}/><span className="grow"><b>{name}</b><small>库存 × {p.eventItems[event.id][i]}　{eventPrices[i]} {event.currency}</small></span><button className="btn" disabled={tokens<eventPrices[i]} onClick={()=>update(s=>buyEvent(s,event,i),name+' 已兑换')}>兑换</button></div>)}</div></div>
  </section>
 </div>
}

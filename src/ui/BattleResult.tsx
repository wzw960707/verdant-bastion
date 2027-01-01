import {ChevronRight,Clock3,House,RotateCcw,Shield,Swords,Trophy} from 'lucide-react'
import {festivalIcons} from '../art/festival'
import type {IconName} from '../art/items'
import {partIds,partNames,type PartId} from '../game/advancement'
import type {Battle} from '../game/battle'
import {guards} from '../game/content'
import {echoArchive,echoComplete,nextEchoLevel} from '../game/echo'
import {isChallenge,label,modeNames,nextStoryLevel} from '../game/levels'
import {trioName} from '../game/powers'
import {masteryBonus,type Reward} from '../game/profile'
import {reactionIds} from '../game/reactions'
import {Icon,Pop,Portrait,type Actions} from './common'

type Props=Pick<Actions,'p'|'play'>&{battle:Battle;reward:Reward;home:()=>void}
const partIcons={sproutCore:'forest/seed',elementCore:'elementCore',mithrilGear:'isles/gear'} satisfies Record<PartId,IconName>

function VictoryStars({stars,effects}:{stars:number;effects:boolean}){
 return <div className="victoryStars" role="img" aria-label={`通关星级 ${stars} / 3 星`} data-effects={effects}>
  <svg viewBox="-170 0 340 96" aria-hidden="true">
   {[-1,1].map(side=><g key={side} transform={`scale(${side} 1)`}>
    <path d="M43 78Q119 91 149 29" fill="none" stroke="#e9bc65"/>
    <path fill="#ffdc84" d="M148 34Q143 17 158 11Q159 24 148 34 M140 47Q129 36 140 21Q146 36 140 47
     M141 47Q149 34 166 35Q160 47 141 47 M127 61Q120 48 127 38Q135 48 127 61
     M127 62Q142 50 155 56Q144 67 127 62 M111 72Q104 62 112 51Q121 61 111 72
     M109 73Q124 67 138 76Q123 83 109 73 M82 80Q97 75 111 86Q94 91 82 80"/>
    <path fill="#fff8c3" d="M110 8L113 17L121 20L113 23L110 32L107 23L99 20L107 17Z M63 1L65 6L70 8L65 10L63 15L61 10L56 8L61 6Z"/>
   </g>)}
  </svg>
  {[2,1,3].map(rank=><span key={rank} className={rank<=stars?'earned':'unearned'}>
   <Icon name="star" size={110}/>
  </span>)}
 </div>
}

function VictorySummary({battle:b,reward,p}:Pick<Props,'battle'|'reward'|'p'>){
 const l=b.level
 return <div className="victorySummary">
  <VictoryStars stars={reward.stars} effects={p.settings.effects}/>
  <h3 className="victoryStage">
   <span>{(l.mode==='story'||isChallenge(l.mode))&&label(l)+'　'}{l.name}</span>
   <span>第 {b.wave+1} 波</span>
  </h3>
  <dl className="victoryStats" aria-label="战绩">
   <div><dt><Swords/>击退</dt><dd>{b.kills}</dd></div>
   <div><dt><Shield/>部署</dt><dd>{b.placed}</dd></div>
   <div><dt><Clock3/>用时</dt><dd>{Math.floor(b.time)}<span> 秒</span></dd></div>
   <div><dt><Trophy/>得分</dt><dd>{reward.score}</dd></div>
  </dl>
 </div>
}

function VictoryLoot({reward:r,event}:{reward:Reward;event:Battle['event']}){
 const xp=r.xp||r.badgeXp
 const festival=event&&festivalIcons[event.id]
 return <section className="victoryLoot" aria-label="战利品">
  <h3><Icon name="chest" size={46}/>战利品</h3>
  <ul className="lootGrid">
   <li data-loot="gold"><Icon name="coin" size={70}/><span><strong>+{r.coins}</strong> 金币</span></li>
   {r.gems>0&&<li data-loot="violet"><Icon name="crystal" size={70}/><span><strong>+{r.gems}</strong> 晶石</span></li>}
   {r.prismStones>0&&<li data-loot="aqua"><Icon name="prismStones" size={70}/><span><strong>+{r.prismStones}</strong> 彩石</span></li>}
   {xp>0&&<li data-loot="blue"><Icon name={r.xp?'book':'star'} size={70}/><span><strong>+{xp}</strong> {r.xp?'赛季经验':'徽章经验'}</span></li>}
   {partIds.map(id=>r.parts[id]>0&&<li key={id} data-loot="part">
    <Icon name={partIcons[id]} size={70}/><span><strong>+{r.parts[id]}</strong> {partNames[id]}</span>
   </li>)}
   {r.first&&<li data-loot="first"><Icon name="crown" size={70}/><strong>首次通关</strong></li>}
   {event&&festival&&<>
    <li data-loot="fest"><Icon name={festival.currency} size={70}/><span><strong>+{r.tokens}</strong> {event.currency}</span></li>
    {r.first&&<>
     <li data-loot="fest"><Icon name={festival.items[0]} size={70}/><span><strong>+1</strong> {event.items[0]}</span></li>
     <li data-loot="fest"><Icon name={festival.badge} size={70}/><strong>{event.badge}</strong></li>
    </>}
    {r.unlocked&&<li data-loot="fest"><Portrait id={event.guard} size={80}/><span>解锁 <strong>{guards[event.guard].name}</strong></span></li>}
   </>}
  </ul>
 </section>
}

export function BattleResult({battle:b,reward:r,p,home,play}:Props){
 const l=b.level,win=b.phase==='won',event=b.event
 const title=win?'守护成功':l.mode==='endless'?(event?'节日无尽战报':'深渊战报'):'防线失守'
 const next=win&&(l.kind==='echo'?nextEchoLevel(l):nextStoryLevel(l))
 const details=<div className="resultDetails">
  {win&&isChallenge(l.mode)&&<p><Icon name="crown"/>{l.kind==='echo'?'深层年轮':modeNames[l.mode]}最高分 <strong>{p.records[l.key]}</strong></p>}
  {b.evolved>0&&<>
   {Array.from(b.evolutionCounts,([id,n])=><p key={id}>{win&&<Portrait id={id} profile={p} size={36}/>}{guards[id].name}进化 <strong>{n} 次</strong></p>)}
   <p>{win&&<Icon name="bolt"/>}终技发动 <strong>{b.ultimates} 次</strong></p>
  </>}
  {b.build.total>0&&<p>{win&&<Icon name="leaf"/>}本局赐福 <strong>{b.build.total} 次</strong></p>}
  {b.build.chimes>0&&<p>{win&&<Icon name="frost"/>}隐藏组合 · {trioName} ×{b.build.chimes}</p>}
  {b.fields.counts.size>0&&<p className="reactionResult">{win&&<Icon name="elementSeal"/>}本局元素反应 <strong>{b.fields.counts.size} / {reactionIds.length}</strong>　共触发 {[...b.fields.counts.values()].reduce((sum,n)=>sum+n,0)} 次</p>}
 </div>
 const honors=<div className="resultHonors">
  {r.echoBadge&&<p><Icon name="forest/star"/><strong>获得印记 · {r.echoBadge}</strong></p>}
  {r.echoBadge&&echoComplete(p)&&<p><Icon name="crown"/>解锁称号「{echoArchive.title}」</p>}
  {r.mastery&&event&&<p><Icon name={festivalIcons[event.id].action}/><span>{event.currency}含技艺奖励 <strong>+{masteryBonus}</strong></span></p>}
  {r.newAchievements.length>0&&<p>{win&&<Icon name="ruins/crown"/>}<span>解锁成就 · <strong>{r.newAchievements.join('、')}</strong></span></p>}
  {r.guildTasks.length>0&&<p>{win&&<Icon name="flag"/>}<span>公会任务可领取 · {r.guildTasks.join('、')}</span></p>}
  {r.xp>0&&r.badgeXp>0&&<p>{win&&<Icon name="star"/>}<span>通行证已满级 · 另获 {r.badgeXp} 徽章经验</span></p>}
  {r.newBadges.length>0&&<p>{win&&<Icon name="forest/star"/>}<strong>收藏年轮徽章 · {r.newBadges.join('、')}</strong></p>}
 </div>
 const actions=<div className={win?'victoryActions':'row center'}>
  <button className="btn" onClick={home}><House/>返回家园</button>
  <button className={win&&!next?'gold':'btn'} onClick={()=>play(l)}><RotateCcw/>再来一局</button>
  {next&&<button className="gold" onClick={()=>play(next)}>下一关<ChevronRight/></button>}
 </div>
 return <Pop title={title} close={home} wide>
  {win?<>
   <div className="victory" tabIndex={0} role="region" aria-label="战绩与战利品">
    <VictorySummary battle={b} reward={r} p={p}/>
    {details}
    <VictoryLoot reward={r} event={event}/>
    {honors}
    {l.world&&l.mode==='story'&&!next&&<p className="storyEnding">树心亮起新的一圈年轮。潮群摘下面具，星舟再一次迎着春天启航。</p>}
   </div>
   {actions}
  </>:<div className="result">
   <p>{b.reason}　·　{b.challenge||l.mode==='story'&&l.index>=5?'进阶主力、装备秘宝，再尝试新的进化与赐福组合':'试试在薄弱战线增派守卫'}</p>
   <h3>{isChallenge(l.mode)&&label(l)+'　'}{l.name}　·　第 {b.wave+1} 波</h3>
   <p>击退 {b.kills}　 部署 {b.placed}　 用时 {Math.floor(b.time)} 秒　 得分 {r.score}</p>
   {details}
   <div className="prizes"><Icon name="coin"/>+{r.coins}<Icon name="crystal"/>+{r.gems}
    {r.xp>0&&<><Icon name="book"/>+{r.xp} 赛季经验</>}
    {r.badgeXp>0&&!r.xp&&<><Icon name="star"/>+{r.badgeXp} 徽章经验</>}
   </div>
   {(r.prismStones>0||partIds.some(id=>r.parts[id]))&&<div className="materialDrops">
    {r.prismStones>0&&<strong><Icon name="prismStones"/>彩石 +{r.prismStones}</strong>}
    {partIds.map(id=>r.parts[id]>0&&<span key={id}><Icon name={partIcons[id]}/>{partNames[id]} +{r.parts[id]}</span>)}
   </div>}
   {honors}
   {actions}
  </div>}
 </Pop>
}

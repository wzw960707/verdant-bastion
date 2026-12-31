import {advanceGuard,MAX_ADVANCEMENT,partNames,PASSIVE_RANK,previewAdvancement,specialties} from '../game/advancement'
import {BossPortrait} from './BossPortrait'
import {SkinPanel} from './SkinPanel'
import {relicById} from '../game/relics'
import {evolutions,pathsFor} from '../game/evolution'
import {useEffect,useRef,useState} from 'react'
import {trainingGoal} from '../game/training'
import './training.css'
import {ArrowLeftRight,Check,ChevronLeft,ChevronRight,Heart,Hourglass,Lock,Swords,Cog,Leaf,ChevronsUp} from 'lucide-react'
import {elements,guards,relics,allMonsters,behaviors,eventById,ranks} from '../game/content'
import {buyTeamSlot,equip,maxTeamSlots,previewTeamSlot,replaceTeamGuard,teamSlotCosts,previewTalent,setTalent,stats,talentCosts,upgrade,upgradeCost,victoryGems} from '../game/profile'
import {audio} from '../audio/sound'
import {El,Icon,GuardCard,Portrait,Checked,Pop,type Actions} from './common'

// Measure after selection. A short entry can already be fully in view.
function useDetailPanel(autoReveal=false){
 const ref=useRef<HTMLElement>(null)
 function reveal(){
  requestAnimationFrame(()=>{
   const panel=ref.current
   if(!panel)return
   const page=panel.closest('.page')
   if(getComputedStyle(panel).overflowY==='auto')panel.scrollTop=0
   if(!page||getComputedStyle(page).overflowY!=='auto')return
   const bounds=page.getBoundingClientRect(),entry=panel.getBoundingClientRect()
   if(entry.bottom<=bounds.bottom-8&&entry.top>=bounds.top)return
   panel.scrollIntoView({
    block:entry.height>bounds.height?'start':'nearest',
    behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
   })
  })
 }
 useEffect(()=>{if(autoReveal)reveal()},[autoReveal])
 return {ref,reveal}
}

type GuardPanelProps=Pick<Actions,'p'|'update'>&{id:number}
function GemShortage({missing}:{missing:number}){
 if(missing<=0)return null
 return <small className="gemShortage">还差 {missing} 晶石。普通关仅首通奖励晶石，至少 {victoryGems.first} 颗。重复挑战推荐节日活动。日常和周常任务、成就及温室幻晶蕨也可获得晶石。</small>
}

const talentOptions=[
 {value:1,name:'锐意',effect:'攻击 +15%，行动速度 +8%',icon:'swords'},
 {value:2,name:'坚毅',effect:'最大生命 +40%',icon:'shield'},
] as const
function Talents({p,id,update}:GuardPanelProps){
 return <>
  <p>守卫达到 2 级后可选一项天赋。首次解锁 {talentCosts.unlock} 晶石，每次切换 {talentCosts.switch} 晶石。</p>
  {talentOptions.map(({value,name,effect,icon})=>{
   const {current,active,cost,reason,canActivate}=previewTalent(p,id,value)!
   const action=current?'切换':'解锁'
   function activate(){
    if(update(d=>setTalent(d,id,value,current),`已${action}「${name}」 · 消耗 ${cost} 晶石`))audio.play('claim')
   }
   return <button className={'listItem '+(active?'highlight':'')} key={value} aria-pressed={active}
    disabled={!canActivate} onClick={activate}>
    <Icon name={icon} size={45}/><div className="grow"><strong>{name}</strong><small>{effect}</small></div>
    {active?<Check/>:!canActivate?<Lock/>:null}
    <span>{reason||`${action} ${cost} 晶石`}</span>
   </button>
  })}
  {p.levels[id]>=2&&<GemShortage missing={(p.talents[id]?talentCosts.switch:talentCosts.unlock)-p.gems}/>}
 </>
}

const partArt={sproutCore:Leaf,elementCore:()=><Icon name="elementCore" size={25}/>,mithrilGear:Cog}
function Advancement({p,id,update}:GuardPanelProps){
 const {rank,cost,reason,canAdvance,current,next}=previewAdvancement(p,id)!
 const part=specialties[id].part,Part=partArt[part]
 const now=stats(p,id),after=next&&stats(p,id,undefined,rank+1)
 const passive=current.passive
 function advance(){
  if(!cost)return
  const unlock=rank+1===PASSIVE_RANK?' · 解锁「'+passive.name+'」':rank+1===MAX_ADVANCEMENT?' · 强化「'+passive.name+'」':''
  if(update(d=>advanceGuard(d,id,rank),guards[id].name+' 已进阶至 '+(rank+1)+' 阶'+unlock+' · 消耗 '+cost.gems+' 晶石'))audio.play('claim')
 }
 return <div className="advancement">
  <div className="rankHeader"><strong>突破 {rank} / {MAX_ADVANCEMENT} 阶</strong>
   <span className="rankMarks" aria-hidden="true">{Array.from({length:MAX_ADVANCEMENT},(_,i)=><i key={i} className={i<rank?'lit':''}/>)}</span>
   <span>{cost?'库存 / 所需':'当前库存'}</span>
  </div>
  <div className="rankMaterials">
   <span className={cost&&p.coins<cost.coins?'short':''}><Icon name="coin" size={25}/>金币<b>{p.coins}{cost&&' / '+cost.coins}</b></span>
   <span className={cost&&p.gems<cost.gems?'short':''}><Icon name="crystal" size={25}/>晶石<b>{p.gems}{cost&&' / '+cost.gems}</b></span>
   <span className={cost&&p.prismStones<cost.prismStones?'short':''}><Icon name="prismStones" size={25}/>彩石<b>{p.prismStones}{cost&&' / '+cost.prismStones}</b></span>
   <span className={cost&&p.parts[part]<cost.parts?'short':''}><Part/>{partNames[part]}<b>{p.parts[part]}{cost&&' / '+cost.parts}</b></span>
  </div>
  {after&&<div className="rankChanges"><span>生命 {now.hp} → {after.hp}</span>
   {now.atk>0&&<span>攻击 {now.atk} → {after.atk}</span>}
   <span>间隔 {now.cd.toFixed(2)} → {after.cd.toFixed(2)} 秒</span>
  </div>}
  <div className="rankPassive"><strong>{passive.name}</strong> · {passive.unlocked?rank===MAX_ADVANCEMENT?'已强化':'已解锁，五阶强化':'二阶解锁'}　{passive.description}
   {next&&rank+1===MAX_ADVANCEMENT&&<span> → {next.passive.description}</span>}
  </div>
  <div className="rankAction"><small>{reason||'材料齐备'}</small>
   <button className="gold" disabled={!canAdvance} onClick={advance}><ChevronsUp/>{cost?'一键进阶至 '+(rank+1)+' 阶':'已达最高阶'}</button>
  </div>
  {cost&&p.levels[id]>0&&<GemShortage missing={cost.gems-p.gems}/>}
  <small>通关可得彩石与三种零件，精英、深渊及击败首领可获得更多。</small>
 </div>
}

// Keep coin recruits together in the catalogue without changing their save IDs.
const rosterOrder=guards.map((_,id)=>id).sort((a,b)=>Number(!!guards[a].event)-Number(!!guards[b].event))

function TeamSlots({p,update,id,select}:GuardPanelProps&{select:(id:number)=>void}){
 const offer=previewTeamSlot(p)
 const bench=rosterOrder.filter(i=>p.levels[i]&&!p.team.includes(i))
 const [candidate,pick]=useState<number>()
 function unlock(){
  if(!offer||candidate===undefined)return
  if(update(d=>buyTeamSlot(d,offer.index,candidate),`第 ${offer.index+1} 出战位已解锁 · ${guards[candidate].name}出战`)){
   pick(undefined)
   audio.play('claim')
  }
 }
 return <div className="teamSlots" role="group" aria-label="出战编队">
  <div className="row between">
   <strong>出战位 {p.team.length} / {maxTeamSlots}</strong>
   <small>{offer?offer.missing?`解锁第 ${offer.index+1} 位还差 ${offer.missing} 晶石`:'点击金色锁位解锁':'出战位已全部解锁'}</small>
  </div>
  <div className="teamLine">
   {teamSlotCosts.map((cost,index)=>{
    const member=p.team[index],next=offer?.index===index
    if(member!==undefined)return <button key={index} aria-label={`第 ${index+1} 出战位 · ${guards[member].name}`}
     onClick={()=>select(member)}><Portrait id={member} profile={p} size={66}/><span>{index+1}</span></button>
    return <button key={index} className={next?'nextSlot':''} disabled={!next||!bench.length}
     aria-label={`解锁第 ${index+1} 出战位，${cost} 晶石`} aria-haspopup="dialog"
     onClick={()=>pick(bench.includes(id)?id:bench[0])}>
     <Lock/><b><Icon name="crystal" size={21}/>{cost}</b>
    </button>
   })}
  </div>
  {offer&&candidate!==undefined&&<Pop title={`解锁第 ${offer.index+1} 出战位`} close={()=>pick(undefined)} wide>
   <p>选择一名已招募的守卫。解锁后永久增加一个出战位，之后可以免费替换守卫。</p>
   <div className="slotCandidates">{bench.map(i=>
    <button key={i} aria-pressed={candidate===i} onClick={()=>pick(i)}>
     <Portrait id={i} profile={p} size={58}/>{guards[i].name}
    </button>)}</div>
   <div className="row between slotPurchase">
    <strong>持有 {p.gems} 晶石</strong>
    <button className="gold" disabled={!!offer.missing} onClick={unlock}>解锁并出战 <Icon name="crystal"/>{offer.cost}</button>
   </div>
   <GemShortage missing={offer.missing}/>
  </Pop>}
 </div>
}

export function Roster({p,update,training=false}:Actions&{training?:boolean}){
 const goal=trainingGoal(p),info=useDetailPanel(training)
 const [skins,showSkins]=useState(false)
 const [id,set]=useState(training&&goal?goal.id:0),[swap,show]=useState(false)
 const [selectedTab,choose]=useState(training&&goal?goal.tab:0),[follow,guide]=useState(training)
 const tab=follow&&goal?.beginner&&id===goal.id?goal.tab:selectedTab
 const g=guards[id],s=stats(p,id),lv=p.levels[id],owned=lv>0,team=p.team.includes(id),cost=upgradeCost(lv),slot=p.equipment[id]
 const worn=relicById(p.relicState.equipment[id]??'')
 const requiresClear=!owned&&!!g.event
 function enhance(){
 if(update(d=>upgrade(d,id),g.name+(lv?'升级成功':'已加入守卫殿堂')))audio.play('claim')
 }
 function select(i:number){set(i);guide(false);choose(tab);info.reveal()}
 return <div className="split roster">
 <section className="panel">
 <div className="row between"><h2>守卫名册</h2><strong>{p.levels.filter(Boolean).length} / {guards.length}</strong></div>
 <TeamSlots p={p} id={id} update={update} select={select}/>
 <aside className="training" aria-label="培养指引">
  {goal?<button className="trainingFocus" aria-live="polite" onClick={()=>{
   set(goal.id);choose(goal.tab);guide(true);info.reveal()
  }}>
   <Portrait id={goal.id} profile={p} size={62}/>
   <span><small>{goal.label}</small><b>{goal.title}</b><span>{goal.detail}</span></span><ChevronRight/>
  </button>:<strong>出战守卫已全部满级、满阶</strong>}
  <div className="trainingSources">
   <span><b><Icon name="coin" size={24}/>金币</b>通关、首通奖励<br/>每日与每周任务</span>
   <span><b><Icon name="crystal" size={24}/>晶石</b>主线首通、节日活动<br/>任务、成就、幻晶蕨</span>
   <span><b><Icon name="prismStones" size={24}/>彩石</b>普通通关 +3<br/>每击败首领 +2</span>
   <span><b><Cog/>零件</b>通关掉落三种<br/>精英、深渊更多</span>
  </div>
 </aside>
 <div className="rosterGrid">{rosterOrder.map(i=><GuardCard profile={p} key={i} id={i} level={p.levels[i]} active={i===id} onClick={()=>select(i)}>{p.team.includes(i)&&<Checked/>}</GuardCard>)}</div>
 <p>勾选表示正在出战。常规守卫可用 {upgradeCost(0)} 金币招募，活动守卫需首通对应主题。</p>
 </section>
 <section ref={info.ref} className="panel heroInfo">
 <div className="heroHead"><Portrait id={id} profile={p} size={201}/><div><h2>{g.name} <El el={g.el}/></h2><strong>{owned?'Lv. '+lv+' · '+p.advancementRanks[id]+' 阶':'尚未招募'}　<Icon name="dew" size={27}/>{s.cost} 灵露</strong><p>{g.story}</p></div></div>
 <div className="attributes"><span><Heart/>{s.hp}</span><span><Swords/>{s.atk}</span><span><Hourglass/>{s.cd.toFixed(2)} 秒</span></div>
 <div className="tabs">{['技能','天赋','秘宝','进阶'].map((t,i)=><button className={tab===i?'active':''} key={i} aria-pressed={tab===i} onClick={()=>{guide(false);choose(i)}}>{t}</button>)}
 <button aria-haspopup="dialog" onClick={()=>showSkins(true)}>皮肤</button></div>
 <div key={id+'-'+tab} className="grow scroll">
 {tab===3?<Advancement p={p} id={id} update={update}/>:tab===0?<div className="skillInfo"><h3>{g.skill}</h3><p>{g.describe(s.cd)}</p>{pathsFor(id).length>0&&<p>局内进化三选一　{pathsFor(id).map(path=>evolutions[path].name).join('、')}。{id===2&&'护送古树不能进化。'}</p>}<p>升级可提高基础属性，最高 10 级。进阶可解锁专属被动。</p><p>已装备　{worn?.name??'无'}</p>{s.passive.unlocked&&<p><strong>{s.passive.name}</strong> · {s.passive.description}</p>}</div>:tab===1?<Talents p={p} id={id} update={update}/>:<>
 {worn&&slot<0&&<button className="listItem highlight" onClick={()=>update(d=>equip(d,id,-1),'已卸下秘宝')}>
 <Icon name={worn.icon} size={47}/><div className="grow"><strong>{worn.name}</strong><small>{worn.desc}</small></div>卸下</button>}
 {relics.map((r,i)=><button className={'listItem '+(slot===i?'highlight':'')} key={i} disabled={!owned||slot!==i&&!p.relics[i]} onClick={()=>update(d=>equip(d,id,slot===i?-1:i),slot===i?'已卸下秘宝':'秘宝已装备')}>
 <Icon name={r.icon} size={47}/><div className="grow"><strong>{r.name} × {p.relics[i]}</strong><small>{r.desc}</small></div><span>{slot===i?'卸下':p.relics[i]?'装备':'未持有'}</span></button>)}</>}
 </div>
 <div className="row between"><button className="btn" disabled={!owned||team} onClick={()=>show(true)}><ArrowLeftRight/>{team?'已出战':'替换出战'}</button>
 <button className="gold" onClick={enhance} disabled={requiresClear||lv===10||p.coins<cost}>{requiresClear?<><Lock/>{eventById(g.event!)?.season}首通</>:lv>=10?'已满级':<>{owned?'守卫升级':'招募'}<Icon name="coin"/>{cost}</>}</button></div>
 </section>
 {skins&&<SkinPanel key={id} id={id} p={p} update={update} close={()=>showSkins(false)}/>}
 {swap&&<Pop title="选择要替换的守卫" wide close={()=>show(false)}><div className="row center swaps">{p.team.map((k,i)=><GuardCard profile={p} key={k} id={k} onClick={()=>{if(update(d=>replaceTeamGuard(d,i,id),'阵容更新成功'))show(false)}}/>)}</div></Pop>}
 </div>
}

const speciesPerPage=12 // Three rows of four, including partial pages.
export function Bestiary({p}:Actions){
 const info=useDetailPanel()
 const [filter,change]=useState(0),[page,turn]=useState(0),[selected,select]=useState(0)
 const list=allMonsters.filter(m=>filter===0||filter===1&&p.seen.includes(m.id)||filter===2&&m.boss||filter>2&&m.el===filter-3)
 const pages=Math.max(1,Math.ceil(list.length/speciesPerPage))
 const slice=list.slice(page*speciesPerPage,(page+1)*speciesPerPage)
 const m=list.find(m=>m.id===selected)??list[0]
 function jump(i:number){
 turn(i);select(list[i*speciesPerPage]?.id??0)
 }
 return <div className="split bestiary">
 <section className="panel">
 <div className="tabs filters" role="group" aria-label="筛选潮群">{['全部','已遇见','首领',...elements].map((v,i)=><button key={i} className={i===filter?'active':''} aria-pressed={i===filter} onClick={()=>{change(i);turn(0);select(-1)}}>{v}</button>)}</div>
 <div className="mobGrid">
 {slice.map(a=>{
  const rank=a.boss||a.event?'':ranks[a.rank]
  const name=a.name.slice(rank.length)
  return <button key={a.id} className={'stage '+(a.id===m?.id?'active':'')} aria-label={a.name} aria-pressed={a.id===m?.id} onClick={()=>{select(a.id);info.reveal()}}>
   {p.seen.includes(a.id)&&<Checked/>}{a.rush?<BossPortrait id={a.id} size={117}/>:<Portrait enemy id={a.id} size={117}/>}
   <b className={name.length>5?'longName':undefined}>{rank?<><span className="fullSpecies">{a.name}</span>
    <span className="compactSpecies" hidden><span className="mobRank">{rank}</span>{name}</span></>:name}</b>
  </button>
 })}
 {!slice.length&&<p>完成一次战斗后，遇见的物种将在这里记录。</p>}
 </div>
 <div className="row between">
  <strong>已遇见 {p.seen.length} / {allMonsters.length}</strong>
  <div className="row bookPager">
   <button aria-label="上一页" className="round" disabled={!page} onClick={()=>jump(page-1)}><ChevronLeft/></button>
   <span>{page+1} / {pages}</span>
   <button aria-label="下一页" className="round" disabled={page===pages-1} onClick={()=>jump(page+1)}><ChevronRight/></button>
  </div>
 </div>
 </section>
 <section ref={info.ref} className="panel challenge" aria-live="polite" aria-atomic="true">
 {m?<>{m.rush?<BossPortrait id={m.id} size={266}/>:<Portrait id={m.id} size={266} enemy/>}<h2>{m.name} <El el={m.el}/></h2>
 <strong>No. {String(m.id+1).padStart(3,'0')}　{m.boss?'三阶段首领':m.event?eventById(m.event)?.mechanicName:behaviors[m.family]}　{p.seen.includes(m.id)?'已遇见':'未遇见'}</strong>
 <p>{m.desc}</p><div className="attributes"><span><Heart/>{m.hp}</span><span><Swords/>{m.atk}</span><span>{m.speed.toFixed(2)} 格/秒</span></div>
 <div className="row">建议克制 <El el={(m.el+4)%5}/></div></>:<Icon name="book" size={192}/>}
 </section></div>
}


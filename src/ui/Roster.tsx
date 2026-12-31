import {advanceGuard,MAX_ADVANCEMENT,partNames,PASSIVE_RANK,previewAdvancement,specialties} from '../game/advancement'
import {BossPortrait} from './BossPortrait'
import {SkinPanel} from './SkinPanel'
import {relicById} from '../game/relics'
import {evolutions,pathsFor} from '../game/evolution'
import {useEffect,useRef,useState,type CSSProperties} from 'react'
import {trainingGoal} from '../game/training'
import './training.css'
import {ArrowLeftRight,ArrowUp,Check,ChevronLeft,ChevronRight,Heart,Hourglass,Lock,Swords,Cog,Leaf,ChevronsUp,Ticket,Users,Sparkles,Shield} from 'lucide-react'
import {elements,guards,relics,allMonsters,behaviors,eventById,ranks} from '../game/content'
import {buyTeamSlot,cropResources,equip,GEM_UPGRADE_LEVEL,guardBonuses,maxTeamSlots,previewTeamSlot,replaceTeamGuard,teamSlotCosts,previewTalent,previewUpgrade,setTalent,stats,talentCosts,upgrade,upgradeCost,victoryGems} from '../game/profile'
import {audio} from '../audio/sound'
import {El,Icon,GuardCard,Portrait,Checked,Pop,type Actions} from './common'

const scrollBehavior=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'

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
    behavior:scrollBehavior()
   })
  })
 }
 useEffect(()=>{if(autoReveal)reveal()},[autoReveal])
 return {ref,reveal}
}

type GuardPanelProps=Pick<Actions,'p'|'update'>&{id:number}
type GuardStats=ReturnType<typeof stats>
const statValue=(value:number)=>Number(value.toFixed(2))

function GuardAttributes({current,next,owned}:{current:GuardStats;next?:GuardStats;owned:boolean}){
 function value(before:number,after:number){
  if(before===after)return statValue(after)
  // A small gain can be real even if both totals display the same hundredth.
  return <em>{statValue(after)}{statValue(before)===statValue(after)&&' ↑'}</em>
 }
 return <table className="guardStats" aria-label="守卫属性与升级预览">
  <thead><tr><th scope="col">属性</th>
   <th scope="col"><Heart/>生命</th><th scope="col"><Swords/>攻击</th><th scope="col"><Hourglass/>间隔</th>
  </tr></thead>
  <tbody>
   <tr><th scope="row">{owned?'当前':'招募后'}</th>
    <td>{statValue(current.hp)}</td><td>{statValue(current.atk)}</td><td>{current.cd.toFixed(2)} 秒</td>
   </tr>
   {next&&<tr><th scope="row">升级后</th>
    <td>{value(current.hp,next.hp)}</td><td>{value(current.atk,next.atk)}</td><td>{next.cd.toFixed(2)} 秒</td>
   </tr>}
  </tbody>
 </table>
}

function GemShortage({missing}:{missing:number}){
 if(missing<=0)return null
 return <small className="gemShortage">还差 {missing} 晶石。普通关仅首通奖励晶石，至少 {victoryGems.first} 颗。重复挑战推荐节日活动。日常和周常任务、成就及温室幻晶蕨也可获得晶石。</small>
}

const talentOptions=[
 {value:1,name:'锐意',effect:'攻击 +15%，行动速度 +8%',icon:'swords'},
 {value:2,name:'坚毅',effect:'最大生命 +40%',icon:'shield'},
] as const
function Talents({p,id,update}:GuardPanelProps){
 return <div className="talents">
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
    <span>{active?<Check/>:!canActivate?<Lock/>:null}{reason||`${action} ${cost} 晶石`}</span>
   </button>
  })}
  {p.levels[id]>=2&&<GemShortage missing={(p.talents[id]?talentCosts.switch:talentCosts.unlock)-p.gems}/>}
 </div>
}

const partArt={sproutCore:Leaf,elementCore:()=><Icon name="elementCore" size={25}/>,mithrilGear:Cog}
function Advancement({p,id,update}:GuardPanelProps){
 const {rank,cost,reason,canAdvance,current,next}=previewAdvancement(p,id)!
 const part=specialties[id].part,Part=partArt[part]
 const now=stats(p,id),after=next&&stats(p,id,undefined,rank+1)
 const passive=current.passive
 const materials=[
  {name:'金币',art:<Icon name="coin"/>,stock:p.coins,need:cost?.coins},
  {name:'晶石',art:<Icon name="crystal"/>,stock:p.gems,need:cost?.gems},
  {name:'彩石',art:<Icon name="prismStones"/>,stock:p.prismStones,need:cost?.prismStones},
  {name:partNames[part],art:<Part/>,stock:p.parts[part],need:cost?.parts},
 ]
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
  <div className={materials.some(m=>m.stock>=10000)?'rankMaterials largeStock':'rankMaterials'}>
   {materials.map(({name,art,stock,need})=>
    <span key={name} className={need&&stock<need?'short':''}>
     <span>{art}{name}</span>
     <b>{stock}{need!==undefined&&<small> / {need}</small>}</b>
    </span>
   )}
  </div>
  {after&&<div className="rankChanges"><span>生命 <b>{statValue(now.hp)} → <em>{statValue(after.hp)}</em></b></span>
   {now.atk>0&&<span>攻击 <b>{statValue(now.atk)} → <em>{statValue(after.atk)}</em></b></span>}
   <span>间隔（秒）<b>{now.cd.toFixed(2)} → <em>{after.cd.toFixed(2)}</em></b></span>
  </div>}
  <div className="rankPassive"><strong>{passive.name}</strong><small>{passive.unlocked?rank===MAX_ADVANCEMENT?'已强化':'已解锁，五阶强化':'二阶解锁'}</small>
   <p>{passive.description}{next&&rank+1===MAX_ADVANCEMENT&&<span> → {next.passive.description}</span>}</p>
  </div>
  <div className="rankAction"><small>{cost?reason||'材料齐备':'进阶完成'}</small>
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
  <div className="rosterTitle">
   <h2><Users/>出战编队</h2><b>{p.team.length} / {maxTeamSlots}</b>
   <small>{offer?offer.missing?`第 ${offer.index+1} 位还差 ${offer.missing} 晶石`:'点击金色锁位解锁':'已全部解锁'}</small>
  </div>
  <div className="teamLine">
   {teamSlotCosts.map((cost,index)=>{
    const member=p.team[index],next=offer?.index===index
    if(member!==undefined)return <button key={index} aria-label={`第 ${index+1} 出战位 · ${guards[member].name}`} aria-pressed={member===id}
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

function TrainingSources(){
 return <aside className="trainingSources" aria-label="材料来源">
  <h3>材料来源</h3>
  <span><b><Icon name="coin"/>金币</b>通关、首通奖励<br/>每日与每周任务</span>
  <span><b><Icon name="crystal"/>晶石</b>主线首通、节日活动<br/>任务、成就、幻晶蕨</span>
  <span><b><Icon name="prismStones"/>彩石</b>普通通关 +3<br/>每击败首领 +2</span>
  <span><b><Cog/>零件</b>通关掉落三种<br/>精英、深渊更多</span>
 </aside>
}

function Skills({id,s,worn}:{id:number;s:GuardStats;worn?:string}){
 const g=guards[id],paths=pathsFor(id)
 return <div className="skillInfo">
  <div className="skillText">
   <h3><Sparkles/>{g.skill}</h3>
   <p>{g.describe(s.cd)}</p>
  </div>
  {s.passive.unlocked&&<div className="rankPassive"><strong>{s.passive.name}</strong><p>{s.passive.description}</p></div>}
  {paths.length>0&&<div className="skillPaths">
   <strong>局内进化三选一</strong>
   <div>{paths.map(path=><span key={path}>{evolutions[path].name}</span>)}</div>
   {id===2&&<small>护送古树不能进化。</small>}
  </div>}
  <div className="skillGear"><small>已装备</small>{worn??'无'}</div>
  <small>用金币升至 {GEM_UPGRADE_LEVEL} 级，之后用晶石继续升级，等级不限。每级增幅逐渐减小，↑ 表示增幅小于 0.01。进阶可解锁专属被动。</small>
 </div>
}

export function Roster({p,update,training=false}:Actions&{training?:boolean}){
 const goal=trainingGoal(p),info=useDetailPanel(training)
 const catalog=useRef<HTMLElement>(null)
 const [skins,showSkins]=useState(false)
 const [id,set]=useState(training&&goal?goal.id:0),[swap,show]=useState(false)
 const [selectedTab,choose]=useState(training&&goal?goal.tab:0),[follow,guide]=useState(training)
 const tab=follow&&goal?.beginner&&id===goal.id?goal.tab:selectedTab
 const g=guards[id],lv=p.levels[id],owned=lv>0,team=p.team.includes(id),slot=p.equipment[id]
 const offer=previewUpgrade(p,id),bonuses=guardBonuses(p,id)
 const s=stats(p,id,bonuses),next=owned&&offer?stats(p,id,bonuses,p.advancementRanks[id],offer.nextLevel):undefined
 const resource=offer&&cropResources[offer.currency]
 const worn=relicById(p.relicState.equipment[id]??'')
 function enhance(){
  if(!offer?.canUpgrade||!resource)return
  const result=owned?`已升至 ${offer.nextLevel} 级`:'已加入守卫殿堂'
  if(update(d=>upgrade(d,id,lv),`${g.name}${result} · 消耗 ${offer.cost} ${resource.name}`))audio.play('claim')
 }
 function select(i:number){set(i);guide(false);choose(tab);info.reveal()}
 function returnToCatalog(){
  const card=catalog.current?.querySelector<HTMLButtonElement>('.rosterGrid .active')
  card?.focus({preventScroll:true})
  card?.scrollIntoView({block:'center',behavior:scrollBehavior()})
 }
 function openTab(index:number){
  guide(false)
  choose(index)
  // A taller tab can push the new action below the fold, especially in landscape.
  requestAnimationFrame(()=>info.ref.current?.querySelector('.tabs')?.scrollIntoView({
   block:'start',behavior:scrollBehavior()
  }))
 }
 return <div className="split roster">
 <section ref={catalog} className="panel rosterCatalog" aria-label="守卫名册">
  <TeamSlots p={p} id={id} update={update} select={select}/>
  <aside className="training" aria-label="培养指引">
   {goal?<button className="trainingFocus" aria-live="polite" onClick={()=>{
    set(goal.id);choose(goal.tab);guide(true);info.reveal()
   }}>
    <Portrait id={goal.id} profile={p} size={62}/>
    <span><small>{goal.label}</small><b>{goal.title}</b><span>{goal.detail}</span></span><ChevronRight/>
   </button>:<strong><Check/>队伍培养目标已完成</strong>}
  </aside>
  <div className="rosterTitle">
   <h2><Shield/>守卫名册</h2><b>{p.levels.filter(Boolean).length} / {guards.length}</b>
   <small><Checked/>已出战</small>
  </div>
  <div className="rosterGrid">
   {rosterOrder.map(i=><GuardCard profile={p} key={i} id={i} level={p.levels[i]} active={i===id} onClick={()=>select(i)}>{p.team.includes(i)&&<Checked/>}</GuardCard>)}
   <div className="recruitGuide">
    <span><Lock/>常规招募</span><b>{upgradeCost(0)} 金币</b>
    <span><Ticket/>活动守卫</span><b>主题首通</b>
   </div>
  </div>
  <TrainingSources/>
 </section>
 <section ref={info.ref} className="panel heroInfo" aria-label="守卫详情" style={{'--theme':g.theme} as CSSProperties}>
  <div className="heroHead">
   <div className="heroArt"><Portrait id={id} profile={p} size={201}/></div>
   <div className="heroBio">
    <div className="heroTitle"><h2>{g.name} <El el={g.el}/></h2>
     <button className="toCatalog" onClick={returnToCatalog} aria-label="返回守卫名册"><ArrowUp/>名册</button>
    </div>
    <strong>{owned?'Lv. '+lv+' · '+p.advancementRanks[id]+' 阶':'尚未招募'}<span><Icon name="dew" size={27}/>{s.cost} 灵露</span></strong>
    <p>{g.story}</p>
   </div>
  </div>
  <GuardAttributes current={s} next={next} owned={owned}/>
  <div className="tabs" role="group" aria-label="守卫养成">
   {['技能','天赋','秘宝','进阶'].map((t,i)=><button className={tab===i?'active':''} key={i} aria-pressed={tab===i} onClick={()=>openTab(i)}>{t}</button>)}
   <button aria-haspopup="dialog" onClick={()=>showSkins(true)}>皮肤</button>
  </div>
  <div key={id+'-'+tab} className="grow scroll">
   {tab===3?<Advancement p={p} id={id} update={update}/>:tab===0?<Skills id={id} s={s} worn={worn?.name}/>:tab===1?<Talents p={p} id={id} update={update}/>:<>
    {worn&&slot<0&&<button className="listItem highlight" onClick={()=>update(d=>equip(d,id,-1),'已卸下秘宝')}>
     <Icon name={worn.icon} size={47}/><div className="grow"><strong>{worn.name}</strong><small>{worn.desc}</small></div><span>卸下</span></button>}
    {relics.map((r,i)=><button className={'listItem '+(slot===i?'highlight':'')} key={i} disabled={!owned||slot!==i&&!p.relics[i]} onClick={()=>update(d=>equip(d,id,slot===i?-1:i),slot===i?'已卸下秘宝':'秘宝已装备')}>
     <Icon name={r.icon} size={47}/><div className="grow"><strong>{r.name} × {p.relics[i]}</strong><small>{r.desc}</small></div><span>{slot===i?'卸下':p.relics[i]?'装备':'未持有'}</span></button>)}
   </>}
  </div>
  <div className="row heroActions">
   <button className="btn" disabled={!owned||team} onClick={()=>show(true)}>{team?<Check/>:<ArrowLeftRight/>}{team?'已出战':'替换出战'}</button>
   <button className="gold levelUp" onClick={enhance} disabled={!offer?.canUpgrade}>
    {!offer||!resource?'等级超出计算范围':offer.requiresClear?<><Lock/>{eventById(g.event!)?.season}首通</>:<>
     <span>{owned?`升至 ${offer.nextLevel} 级`:'招募'}</span>
     <span><Icon name={resource.icon}/>{offer.cost} {resource.name}</span>
     {offer.missing>0&&<small>还差 {offer.missing} {resource.name}</small>}
    </>}
   </button>
  </div>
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


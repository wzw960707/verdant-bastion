import {relicById} from '../game/relics'
import {evolutions,pathsFor} from '../game/evolution'
import {useRef,useState} from 'react'
import {ArrowLeftRight,Check,ChevronLeft,ChevronRight,Heart,Hourglass,Lock,Swords} from 'lucide-react'
import {elements,guards,relics,allMonsters,behaviors,eventById,ranks} from '../game/content'
import {equip,stats,upgrade,upgradeCost} from '../game/profile'
import {audio} from '../audio/sound'
import {El,Icon,GuardCard,Portrait,Checked,Pop,type Actions} from './common'

// Measure after selection. A short entry can already be fully in view.
function useDetailPanel(){
 const ref=useRef<HTMLElement>(null)
 function reveal(){
  requestAnimationFrame(()=>{
   const panel=ref.current
   if(!panel)return
   const page=panel.closest('.page')
   if(!page||getComputedStyle(page).overflowY!=='auto') {
    if(getComputedStyle(panel).overflowY==='auto')panel.scrollTop=0
    return
   }
   const bounds=page.getBoundingClientRect(),entry=panel.getBoundingClientRect()
   if(entry.bottom<=bounds.bottom-8&&entry.top>=bounds.top)return
   panel.scrollIntoView({
    block:entry.height>bounds.height?'start':'nearest',
    behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
   })
  })
 }
 return {ref,reveal}
}

export function Roster({p,update}:Actions){
 const info=useDetailPanel()
 const [id,set]=useState(0),[swap,show]=useState(false),[tab,choose]=useState(0)
 const g=guards[id],s=stats(p,id),lv=p.levels[id],owned=lv>0,team=p.team.includes(id),cost=upgradeCost(lv),slot=p.equipment[id]
 const worn=relicById(p.relicState.equipment[id]??'')
 const requiresClear=!owned&&!!g.event
 function enhance(){
 if(update(d=>upgrade(d,id),g.name+(lv?'进阶成功':'已加入守卫殿堂')))audio.play('claim')
 }
 return <div className="split roster">
 <section className="panel">
 <div className="row between"><h2>守卫名册</h2><strong>{p.levels.filter(Boolean).length} / {guards.length}</strong></div>
 <div className="rosterGrid">{guards.map((_,i)=><GuardCard key={i} id={i} level={p.levels[i]} active={i===id} onClick={()=>{set(i);info.reveal()}}>{p.team.includes(i)&&<Checked/>}</GuardCard>)}</div>
 <p>勾选标记为出战守卫。活动守卫在对应主题首通后解锁，可加入六人编队。</p>
 </section>
 <section ref={info.ref} className="panel heroInfo">
 <div className="heroHead"><Portrait id={id} size={201}/><div><h2>{g.name} <El el={g.el}/></h2><strong>{owned?'Lv. '+lv:'尚未招募'}　<Icon name="dew" size={27}/>{s.cost} 灵露</strong><p>{g.story}</p></div></div>
 <div className="attributes"><span><Heart/>{s.hp}</span><span><Swords/>{s.atk}</span><span><Hourglass/>{s.cd.toFixed(2)} 秒</span></div>
 <div className="tabs">{['技能','天赋','圣物'].map((t,i)=><button className={tab===i?'active':''} key={i} onClick={()=>choose(i)}>{t}</button>)}</div>
 <div className="grow scroll">
 {tab===0?<div className="skillInfo"><h3>{g.skill}</h3><p>{g.describe(s.cd)}</p>{pathsFor(id).length>0&&<p>局内进化三选一　{pathsFor(id).map(path=>evolutions[path].name).join('、')}。{id===2&&'护送古树不能进化。'}</p>}<p>进阶可提高基础生命和攻击力，最高 10 级。</p><p>已装备　{worn?.name??'无'}</p></div>:tab===1?<><p>达到 2 级后解锁，可随时切换一项天赋。</p>
 {[['锐意','攻击 +15%，行动速度 +8%'],['坚毅','最大生命 +40%']].map(([name,effect],i)=><button className={'listItem '+(p.talents[id]===i+1?'highlight':'')} key={name} disabled={lv<2} onClick={()=>update(d=>{d.talents[id]=i+1},'天赋已激活')}><Icon name={i?'shield':'swords'} size={45}/><div className="grow"><strong>{name}</strong><small>{effect}</small></div>{p.talents[id]===i+1?<Check/>:lv<2?<Lock/>:null}</button>)}</>:<>
 {worn&&slot<0&&<button className="listItem highlight" onClick={()=>update(d=>equip(d,id,-1),'已卸下遗物')}>
 <Icon name={worn.icon} size={47}/><div className="grow"><strong>{worn.name}</strong><small>{worn.desc}</small></div>卸下</button>}
 {relics.map((r,i)=><button className={'listItem '+(slot===i?'highlight':'')} key={i} disabled={!owned||slot!==i&&!p.relics[i]} onClick={()=>update(d=>equip(d,id,slot===i?-1:i),slot===i?'已卸下圣物':'圣物已装备')}>
 <Icon name={r.icon} size={47}/><div className="grow"><strong>{r.name} × {p.relics[i]}</strong><small>{r.desc}</small></div><span>{slot===i?'卸下':p.relics[i]?'装备':'未持有'}</span></button>)}</>}
 </div>
 <div className="row between"><button className="btn" disabled={!owned||team} onClick={()=>show(true)}><ArrowLeftRight/>{team?'已出战':'替换出战'}</button>
 <button className="gold" onClick={enhance} disabled={requiresClear||lv===10||p.coins<cost}>{requiresClear?<><Lock/>{eventById(g.event!)?.season}首通</>:lv>=10?'已满级':<>{owned?'守卫进阶':'招募'}<Icon name="coin"/>{cost}</>}</button></div>
 </section>
 {swap&&<Pop title="选择要替换的守卫" wide close={()=>show(false)}><div className="row center swaps">{p.team.map((k,i)=><GuardCard key={k} id={k} onClick={()=>{update(d=>{d.team[i]=id},'阵容更新成功');show(false)}}/>)}</div></Pop>}
 </div>
}

export function Bestiary({p}:Actions){
 const info=useDetailPanel()
 const [filter,change]=useState(0),[page,turn]=useState(0),[selected,select]=useState(0)
 const list=allMonsters.filter(m=>filter===0||filter===1&&p.seen.includes(m.id)||filter===2&&m.boss||filter>2&&m.el===filter-3)
 const pages=Math.max(1,Math.ceil(list.length/12))
 const slice=list.slice(page*12,page*12+12)
 const m=list.find(m=>m.id===selected)??list[0]
 function jump(i:number){
 turn(i);select(list[i*12]?.id??0)
 }
 return <div className="split bestiary">
 <section className="panel">
 <div className="tabs filters" role="group" aria-label="筛选潮群">{['全部','已遇见','首领',...elements].map((v,i)=><button key={i} className={i===filter?'active':''} aria-pressed={i===filter} onClick={()=>{change(i);turn(0);select(-1)}}>{v}</button>)}</div>
 <div className="mobGrid">
 {slice.map(a=>{
  const rank=a.boss||a.event?'':ranks[a.rank]
  const name=a.name.slice(rank.length)
  return <button key={a.id} className={'stage '+(a.id===m?.id?'active':'')} aria-label={a.name} aria-pressed={a.id===m?.id} onClick={()=>{select(a.id);info.reveal()}}>
   {p.seen.includes(a.id)&&<Checked/>}<Portrait enemy id={a.id} size={117}/>
   <b className={name.length>5?'longName':undefined}>{rank?<><span className="fullSpecies">{a.name}</span>
    <span className="compactSpecies" hidden><span className="mobRank">{rank}</span>{name}</span></>:name}</b>
  </button>
 })}
 {!slice.length&&<p>完成一次战斗后，遇见的物种将在这里记录。</p>}
 </div>
 <div className="row between"><strong>已遇见 {p.seen.length} / {allMonsters.length}</strong><div className="row"><button aria-label="上一页" className="round" disabled={!page} onClick={()=>jump(page-1)}><ChevronLeft/></button>{page+1} / {pages}<button aria-label="下一页" className="round" disabled={page===pages-1} onClick={()=>jump(page+1)}> <ChevronRight/></button></div></div>
 </section>
 <section ref={info.ref} className="panel challenge" aria-live="polite" aria-atomic="true">
 {m?<><Portrait id={m.id} size={266} enemy/><h2>{m.name} <El el={m.el}/></h2>
 <strong>No. {String(m.id+1).padStart(3,'0')}　{m.boss?'三阶段首领':m.event?eventById(m.event)?.mechanicName:behaviors[m.family]}　{p.seen.includes(m.id)?'已遇见':'未遇见'}</strong>
 <p>{m.desc}</p><div className="attributes"><span><Heart/>{m.hp}</span><span><Swords/>{m.atk}</span><span>{m.speed.toFixed(2)} 格/秒</span></div>
 <div className="row">建议克制 <El el={(m.el+4)%5}/></div></>:<Icon name="book" size={192}/>}
 </section></div>
}


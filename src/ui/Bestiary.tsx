import {useState} from 'react'
import {ChevronLeft,ChevronRight,Heart,Swords} from 'lucide-react'
import {allMonsters,behaviors,elements,eventById,ranks} from '../game/content'
import {BossPortrait,Checked,El,Icon,Portrait,type Actions} from './common'
import {useDetailPanel} from './useDetailPanel'

const speciesPerPage=12 // Three rows of four, including partial pages.
export default function Bestiary({p}:Actions){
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

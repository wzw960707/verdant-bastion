import type {CSSProperties} from 'react'
import {choiceKeys} from './choiceKeys'
import {Check} from 'lucide-react'
import type {Battle,Unit} from '../game/battle'
import {evolutions,evolutionAttack,pathsFor,type EvolutionId} from '../game/evolution'
import {guards} from '../game/content'
import {bellDew,bellHeal,volleySize} from '../game/skills'
import {Icon,Pop,Portrait} from './common'

type Props={battle:Battle;unit:Unit;selection?:EvolutionId;select:(id:EvolutionId)=>void;close:()=>void;confirm:(id:EvolutionId)=>void}

export function EvolutionPanel({battle:b,unit:u,selection,select,close,confirm}:Props){
 const current=u.evolution,paths=pathsFor(u.id),s=b.build.stacks
 const selected=current?.id??selection
 const cost=selected?evolutions[selected].cost:0
 const canBuy=selected&&!current&&cost<=b.energy
 function purchase(){
  if(canBuy&&selected)confirm(selected)
 }
 const navigate=choiceKeys('.branch',selected?paths.indexOf(selected):-1,i=>select(paths[i]),purchase)
 return <Pop title={guards[u.id].name+'进化'} close={close} wide onKeyDown={current?undefined:navigate}>
  <div className="evolution">
   <div className="draftLead">
    <span>第 {u.y+1} 行第 {Math.floor(u.x)+1} 列 · {current?'已进化 · 蓄力 '+current.rounds%evolutions[current.id].period+' / '+evolutions[current.id].period:'仅此守卫生效，三选一'}</span>
    <span><Icon name="dew"/>{Math.floor(b.energy)}</span>
   </div>
   <div className="branches">
    {paths.map((id,i)=>{
     const path=evolutions[id]
     return <button key={id} className="branch" aria-pressed={selected===id}
      style={{'--accent':path.color} as CSSProperties} disabled={!!current}
      aria-keyshortcuts={String(i+1)} onClick={()=>select(id)}>
      <span className="branchHeading">
       <Portrait id={u.id} size={124} form={id}/>
       <span><b>{path.name}</b><span className="branchCost"><Icon name="dew" size={28}/>{path.cost}</span></span>
      </span>
      <span>{evolutionAttack(id,s)}</span>
      <span><b>被动</b>　{path.passive}</span>
      <span className="ultimate"><b>{path.ultimate} · 每 {path.period} {u.id===1?'次产露':'轮'}</b>{path.burst}</span>
      {selected===id&&<Check className="boonCheck" aria-hidden="true"/>}
     </button>
    })}
   </div>
   <div className="draftFooter">
    <div>{u.id===1?`原产露 ${bellDew(s)}、周围治疗 ${bellHeal(s)}。鸣响附潮或消耗森、雷印。`:
     `每第三轮对主目标加射 ${volleySize(s)-1} 箭。`}进化费计入回收。</div>
    {current?<button className="gold" onClick={close}>返回战场</button>:
     <button className="gold confirmEvolution" disabled={!canBuy} onClick={purchase}>
      {cost>b.energy?'还差 '+Math.ceil(cost-b.energy)+' 灵露':selected?'进化 · '+cost+' 灵露':'选择路线'}
     </button>}
   </div>
  </div>
 </Pop>
}

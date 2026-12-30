import type {BoardView} from '../art/board'
import type {CSSProperties} from 'react'
import {choiceKeys} from './choiceKeys'
import {Check} from 'lucide-react'
import type {Battle,Unit} from '../game/battle'
import {wallStatus,evolutions,evolutionAttack,evolutionDetails,pathsForUnit,type EvolutionId} from '../game/evolution'
import {guards} from '../game/content'
import {bellDew,bellHeal,bladeReach,drainText,lanceText,magnetBoost,pulseText,windRadius,windSplash,windText,mineRadius,mineSplash,remedyRadius,volleySize,wallDefense,chainLimit} from '../game/skills'
import {battleText,Icon,Pop,Portrait} from './common'

type Props={battle:Battle;view:BoardView;unit:Unit;selection?:EvolutionId;select:(id:EvolutionId)=>void;close:()=>void;confirm:(id:EvolutionId)=>void}

export function EvolutionPanel({battle:b,view,unit:u,selection,select,close,confirm}:Props){
 const {row,col}=view.grid(Math.floor(u.x),u.y)
 const dewFactor=b.dewFactor(u.id)
 const current=u.evolution,paths=pathsForUnit(u),s=b.build.stacks
 if(!paths.length)return null
 const selected=current?.id??(selection&&paths.includes(selection)?selection:undefined)
 const status=current&&(u.id===7?'引爆即施放终技':
  '蓄力 '+current.rounds%evolutions[current.id].period+' / '+evolutions[current.id].period+wallStatus(u))
 const cost=selected?b.evolutionCost(selected):0
 const quote=selected&&!current?b.evolutionQuote(u,selected):undefined
 const canBuy=typeof quote==='number'
 function purchase(){
  if(canBuy&&selected)confirm(selected)
 }
 const navigate=choiceKeys('.branch',selected?paths.indexOf(selected):-1,i=>select(paths[i]),purchase)
 return <Pop title={guards[u.id].name+'进化'} close={close} wide onKeyDown={current?undefined:navigate}>
  <div className="evolution">
   <div className="draftLead">
    <span>第 {row+1} 行第 {col+1} 列 · {current?'已进化 · '+status:'仅此守卫生效，三选一'}</span>
    <span><Icon name="dew"/>{Math.floor(b.energy)}</span>
   </div>
   <div className="branches">
    {paths.map((id,i)=>{
     const path=evolutions[id],{passive,burst}=evolutionDetails(id,dewFactor)
     return <button key={id} className="branch" aria-pressed={selected===id}
      style={{'--accent':path.color} as CSSProperties} disabled={!!current}
      aria-keyshortcuts={String(i+1)} onClick={()=>select(id)}>
      <span className="branchHeading">
       <Portrait profile={b.profile} id={u.id} size={124} form={id}/>
       <span><b>{path.name}</b><span className="branchCost"><Icon name="dew" size={28}/>{b.evolutionCost(id)}</span></span>
      </span>
      <span>{battleText(u.id>=8&&u.id<=11?path.attack:evolutionAttack(id,s,dewFactor),view.portrait)}</span>
      <span><b>被动</b>　{battleText(passive,view.portrait)}</span>
      <span className="ultimate"><b>{path.ultimate} · {u.id===7?'引爆时':`每 ${path.period} ${u.id===1?'次产露':'轮'}`}</b>{battleText(burst,view.portrait)}</span>
      {selected===id&&<Check className="boonCheck" aria-hidden="true"/>}
     </button>
    })}
   </div>
   <div className="draftFooter">
    <div>{u.id===1?`原产露 ${bellDew(s)*dewFactor}、周围治疗 ${bellHeal(s)}。鸣响附潮或消耗森、雷印。`:
     u.id===2?wallDefense(s):
     u.id===3?`直击点燃 3 秒，每秒伤害 ${10+12*s.burn}。溅射威力 62%。`:
     u.id===4?'减速 48%，每第三轮击中已减速目标冻结 1 秒。':
     u.id===5?`前两路从本线或邻线起跳，跳距 ${2.6+s.jump} 格。基础上限 ${chainLimit(s)} 敌。`:
     u.id===6?`主疗选 ${remedyRadius} 格内生命比例最低的伤员。治疗、射击同轮只蓄力一次。`:
     u.id===7?`引爆后退场。原半径 ${mineRadius} 格，溅射 ${mineSplash*100}%。`:
     u.id===8?lanceText(s)+'每轮命中多敌只蓄力一次。无目标时保留蓄力。':
     u.id===9?`${windText(s,selected)}原半径 ${windRadius} 格，溅射 ${windSplash*100}%。`:
     u.id===10?pulseText(s)+`邻格攻速 +${magnetBoost(selected)}%，同类取最高。`:
     u.id===11?drainText(s)+`原范围前后 ${bladeReach} 格。每轮只蓄力一次。`:
     guards[u.id].role==='lotus'||guards[u.id].role==='iris'?battleText(guards[u.id].describe(u.cd,s),view.portrait):
     `每第三轮对主目标加射 ${volleySize(s)-1} 箭。`}进化费计入回收。</div>
    {current?<button className="gold" onClick={close}>返回战场</button>:
     <button className="gold confirmEvolution" disabled={!canBuy} onClick={purchase}>
      {!selected?'选择路线':cost>b.energy?'还差 '+Math.ceil(cost-b.energy)+' 灵露':
       typeof quote==='string'?quote:'进化 · '+cost+' 灵露'}
     </button>}
  </div></div>
 </Pop>
}

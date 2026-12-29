import {choiceKeys} from './choiceKeys'
import {Check,Layers} from 'lucide-react'
import type {Battle} from '../game/battle'
import {boonIds,boons,rarities,type Boon,type BoonId} from '../game/boons'
import {guards} from '../game/content'
import {trioName} from '../game/powers'
import {Icon,Pop} from './common'

type Props={
 battle:Battle;selected:number;select:(index:number)=>void;confirm:()=>void
 pause:()=>void;review:()=>void
}

function description(b:Battle,id:BoonId){
 if(id==='pollen'&&b.festival)return '日铃灵每次额外产露 '+12*b.dewFactor(1)+' 点（已计入活动削弱）。'
 return boons[id].description
}

function Kind({card:c}:{card:Boon}){
 return <small className="boonKind">{rarities[c.tier]} · {c.category}</small>
}

export function Draft({battle:b,selected,select,confirm,pause,review}:Props){
 const {choices,stacks,total}=b.build
 return <Pop title="潮间赐福" close={pause} wide pause onKeyDown={choiceKeys('.boon',selected,select,confirm)}>
  <div className="draft">
   <div className="draftLead">
    <span>第 {b.wave+1} 波已守住 · 选一项本局强化</span>
    <span><Icon name="dew"/>{Math.floor(b.energy)}</span>
   </div>
   <div className="boonGrid">
    {choices.map(({id,card,guard},i)=>
     <button key={id} className="boon" data-tier={card.tier} data-category={card.category}
      aria-pressed={selected===i} aria-keyshortcuts={String(i+1)} onClick={()=>select(i)}>
      <span className="boonArt"><Icon name={card.icon} size={80}/></span>
      <Kind card={card}/>
      <b>{card.name}</b>
      <span className="boonDescription">{guard!==undefined&&guards[guard].name+' · '}{description(b,id)}</span>
      <span className="boonFoot">
       <kbd>{i+1}</kbd>{card.max>1?'第 '+(stacks[id]+1)+' / '+card.max+' 层':card.group==='core'?'本局限一个核心':card.group?'本局限一份契约':card.trait?'守卫词条':card.temporary?'单波生效':'限选一次'}
      </span>
      {selected===i&&<Check className="boonCheck" aria-hidden="true"/>}
     </button>)}
   </div>
   <div className="draftFooter">
    <button className="btn" onClick={review}><Layers/>本局构筑 · {total}</button>
    <span>选卡时战斗暂停</span>
    <button className="gold confirmBoon" disabled={selected<0} onClick={confirm}><Check/>确认并继续</button>
   </div>
  </div>
 </Pop>
}

export function BuildLog({battle:b,close}:{battle:Battle;close:()=>void}){
 const {stacks,total}=b.build
 return <Pop title="本局构筑" wide close={close}>
  <div className="buildLog">
   <p>{total?'已获得 '+total+' 次赐福。':'尚未获得赐福。'}每波结束三选一，最后一波直接结算。重开后清空。核心与契约各限一种。词条对同名守卫整局生效，每种守卫限一条。</p>
   {b.build.chimes>0&&<p><strong>隐藏组合 · {trioName} ×{b.build.chimes}</strong>　日铃灵毗邻芽弓手和霜翼龙，产露时对本行前敌造成 36 点伤害并减速 2 秒。</p>}
   {b.build.spirits.length>0&&<p>召唤灵驻守树心旁，每波战斗时行动，不占部署格。至多三只，森芽灵额外加入。</p>}
   {boonIds.filter(id=>stacks[id]).map(id=>{
    const c=boons[id],guard=Array.from(b.build.traits).find(([,trait])=>trait===id)?.[0]
    return <div key={id} data-tier={c.tier}><Icon name={c.icon} size={60}/>
     <div><b>{c.name}{stacks[id]>1?' ×'+stacks[id]:''}</b> <Kind card={c}/><p>{guard!==undefined&&guards[guard].name+' · '}{description(b,id)}</p></div>
    </div>
   })}
  </div>
  <button className="gold centerBtn" onClick={close}>返回</button>
 </Pop>
}

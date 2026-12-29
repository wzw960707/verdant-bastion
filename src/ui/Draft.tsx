import {useLayoutEffect,useRef,useState,type RefObject} from 'react'
import {Check,Crown,Diamond,Gem,Layers,Sparkles,Timer,TriangleAlert} from 'lucide-react'
import type {Battle} from '../game/battle'
import {boonIds,boons,rarities,type Boon,type BoonId,type Choice} from '../game/boons'
import {guards} from '../game/content'
import {trioName} from '../game/powers'
import {choiceKeys} from './choiceKeys'
import {Icon,Pop} from './common'

type Props={
 battle:Battle;open:boolean;confirm:(choice:Choice)=>void
 pause:()=>void;review:()=>void
}

const draftMs=5000
const emblems=[Diamond,Gem,Sparkles,Crown] as const

// Keep the clock independent of both combat speed and the HUD's redraws.
function DraftTimer({choice,confirm,budget}:{choice:Choice;confirm:Props['confirm'];budget:RefObject<number>}){
 const [remaining,setRemaining]=useState(draftMs)
 useLayoutEffect(()=>{
  const deadline=performance.now()+budget.current
  let timer:number
  function tick(){
   const left=deadline-performance.now()
   if(left<=0){confirm(choice);return}
   setRemaining(left)
   timer=window.setTimeout(tick,Math.min(left,100))
  }
  tick()
  return ()=>{
   clearTimeout(timer)
   budget.current=Math.max(0,deadline-performance.now())
  }
 },[choice,confirm,budget])
 return <div className="draftTimer" role="timer" aria-atomic="true" data-urgent={remaining<=2000}>
  <Timer aria-hidden="true"/><strong>{Math.ceil(remaining/1000)} 秒</strong>后自动选择「{choice.card.name}」
  <div className="draftTrack" aria-hidden="true"><i style={{transform:'scaleX('+remaining/draftMs+')'}}/></div>
 </div>
}

function description(b:Battle,id:BoonId){
 if(id==='pollen'&&b.festival)return '日铃灵每次额外产露 '+12*b.dewFactor(1)+' 点（已计入活动削弱）。'
 return boons[id].description
}

function limit(c:Boon,stack:number){
 if(c.max>1)return '第 '+(stack+1)+' / '+c.max+' 层'
 if(c.group)return c.group==='core'?'本局限一个核心':'本局限一份契约'
 return c.trait?'守卫词条':c.temporary?'单波生效':'限选一次'
}

export function Draft({battle:b,open,confirm,pause,review}:Props){
 // The same hand survives a pause or a visit to the build log.
 const [selected,select]=useState(-1)
 const budget=useRef(draftMs)
 const {choices,stacks,total}=b.build
 if(!open||!choices.length)return null
 const automatic=choices.find(({card})=>card.category!=='风险')??choices[0]
 const picked=choices[selected]
 function accept(){if(picked)confirm(picked)}
 return <Pop title="潮间赐福" close={pause} wide pause onKeyDown={choiceKeys('.boon',selected,select,accept)}>
  <div className="draft">
   <div className="draftLead">
    <span>第 {b.wave+1} 波已守住</span>
    <div className="draftStatus">
     {picked?<div role="status"><Check aria-hidden="true"/>已选择「{picked.card.name}」</div>:
      <DraftTimer choice={automatic} confirm={confirm} budget={budget}/>}
    </div>
    <span><Icon name="dew"/>{Math.floor(b.energy)}</span>
   </div>
   <div className="boonGrid">
    {choices.map(({id,card,guard},i)=>{
     const Emblem=emblems[card.tier]
     return <button key={id} className="boon" data-tier={card.tier} data-category={card.category}
      aria-pressed={selected===i} aria-keyshortcuts={String(i+1)} onClick={()=>select(i)}>
      <small className="boonTier"><Emblem aria-hidden="true"/>{rarities[card.tier]}</small>
      <span className="boonKey" aria-hidden="true">{selected===i?<Check/>:<kbd>{i+1}</kbd>}</span>
      <span className="boonArt"><Icon name={card.icon} size={96}/></span>
      <span className="boonTitle">
       <b>{card.name}</b>
       <small className="boonCategory">{card.category==='风险'&&<TriangleAlert aria-hidden="true"/>}{card.category}</small>
      </span>
      <span className="boonDescription">
       {guard!==undefined&&guards[guard].name+' · '}
       {description(b,id).split(/(\d+(?:\.\d+)?%?)/g).map((part,j)=>j%2?<strong key={j}>{part}</strong>:part)}
      </span>
      <span className="boonFoot">{limit(card,stacks[id])}</span>
     </button>
    })}
   </div>
   <div className="draftFooter">
    <button className="btn" onClick={review}><Layers/>本局构筑 · {total}</button>
    <span>{picked?'战斗已暂停 · 等待确认':'手动选卡可停止倒计时'}</span>
    <button className="gold confirmBoon" disabled={!picked} onClick={accept}><Check/>确认并继续</button>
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
     <div><b>{c.name}{stacks[id]>1?' ×'+stacks[id]:''}</b> <small className="boonKind">{rarities[c.tier]} · {c.category}</small><p>{guard!==undefined&&guards[guard].name+' · '}{description(b,id)}</p></div>
    </div>
   })}
  </div>
  <button className="gold centerBtn" onClick={close}>返回</button>
 </Pop>
}

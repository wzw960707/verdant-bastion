import {useLayoutEffect,useRef,useState} from 'react'
import {Check,ChevronsUp,Crown,Diamond,Gem,GitBranch,Layers,Sparkles,Timer,TriangleAlert} from 'lucide-react'
import {DRAFT_SECONDS,type Battle} from '../game/battle'
import {boonEvolution,boonIds,boons,rarities,type Boon,type BoonId} from '../game/boons'
import {guards} from '../game/content'
import {trioName} from '../game/powers'
import {draftKeys} from './choiceKeys'
import {Icon,Pop} from './common'

type Props={
 battle:Battle;open:boolean;onChosen:()=>void
 pause:()=>void;review:()=>void
}

const emblems=[Diamond,Gem,Sparkles,Crown] as const

function DraftTimer({battle:b,onChosen,seconds,setSeconds}:Pick<Props,'battle'|'onChosen'>&{
 seconds:number;setSeconds:(value:number)=>void
}){
 const bar=useRef<HTMLElement>(null)
 useLayoutEffect(()=>{
  // A remount after pause or review resumes the same hand without billing
  // hidden time. Only the fill needs a new value on every animation frame.
  let previous=performance.now(),frame:number
  function paint(){
   bar.current!.style.transform='scaleX('+b.draftRemaining/DRAFT_SECONDS+')'
   setSeconds(Math.ceil(b.draftRemaining))
  }
  function tick(){
   const now=performance.now()
   const dt=(now-previous)/1000
   if(b.advanceDraft(Math.min(dt, 0.25))){onChosen();return}
   if(!b.drafting)return
   previous=now
   paint()
   frame=requestAnimationFrame(tick)
  }
  paint()
  frame=requestAnimationFrame(tick)
  return ()=>cancelAnimationFrame(frame)
 },[b,onChosen,setSeconds])
 return <div className="draftTimer" role="timer" aria-atomic="true" aria-live={seconds<=1?'polite':'off'} data-urgent={seconds<=1}>
  <Timer aria-hidden="true"/><strong>{seconds} 秒</strong>后自动选择「{b.automaticBoon?.card.name}」
  <div className="draftTrack" aria-hidden="true"><i ref={bar}/></div>
 </div>
}

function description(b:Battle,id:BoonId){
 if(id==='pollen'&&b.festival)return '日铃灵每次额外产露 '+12*b.dewFactor(1)+' 点（已计入活动削弱）。'
 return boons[id].description
}

function limit(c:Boon,stack:number){
 if(c.max>1)return (stack+1)+'/'+c.max+' 层'
 if(c.group)return c.group==='core'?'核心限一':'契约限一'
 return c.trait?'守卫词条':c.temporary?'单波生效':'限选一次'
}

function PathLabel({id}:{id:BoonId}){
 const path=boonEvolution[id]
 if(!path)return null
 const evolved=path.parents.length>0
 const Symbol=evolved?ChevronsUp:GitBranch
 return <small className="boonPath" data-evolved={evolved}>
  <Symbol aria-hidden="true"/>{path.school}{!evolved?'起点':path.next.length?'进化':'终阶'}
 </small>
}

function nextBranches(id:BoonId){
 const next=boonEvolution[id]?.next
 return next?.length?'后续分支 · '+next.map(key=>boons[key].name).join('、'):undefined
}

export function Draft({battle:b,open,onChosen,pause,review}:Props){
 const [seconds,setSeconds]=useState(()=>Math.ceil(b.draftRemaining))
 const {choices,stacks,total}=b.build
 if(!open||!choices.length)return null
 const automatic=b.automaticBoon
 return <Pop title="潮间赐福" close={pause} wide pause onKeyDown={draftKeys}>
  <div className="draft">
   <div className="draftLead">
    <span>第 {b.wave+1} 波已守住</span>
    <div className="draftStatus">
     <DraftTimer battle={b} onChosen={onChosen} seconds={seconds} setSeconds={setSeconds}/>
    </div>
    <span><Icon name="dew"/>{Math.floor(b.energy)}</span>
   </div>
   <div className="boonGrid">
    {choices.map((choice,i)=>{
     const {id,card,guard}=choice
     const Emblem=emblems[card.tier],urgent=choice===automatic&&seconds<=1
     return <button key={id} className="boon" data-tier={card.tier} data-category={card.category}
      data-automatic={choice===automatic} data-urgent={urgent} aria-keyshortcuts={String(i+1)} aria-description={nextBranches(id)}
      onClick={()=>{if(b.chooseBoon(choice))onChosen()}}>
      <small className="boonTier"><Emblem aria-hidden="true"/>{rarities[card.tier]}</small>
      <span className="boonKey" aria-hidden="true"><span>{i+1}</span><Check/></span>
      <span className="boonArt"><Icon name={card.icon} size={96} variant="boon" tier={card.tier} category={card.category}/></span>
      <span className="boonTitle">
       <b>{card.name}</b>
       <small className="boonCategory">{card.category==='风险'&&<TriangleAlert aria-hidden="true"/>}{card.category}</small>
      </span>
      <span className="boonDescription">
       {guard!==undefined&&guards[guard].name+' · '}
       {description(b,id).split(/(\d+(?:\.\d+)?%?)/g).map((part,j)=>j%2?<strong key={j}>{part}</strong>:part)}
      </span>
      <span className="boonFoot">
       {choice===automatic&&<small className="boonAuto"><Timer aria-hidden="true"/>{urgent?'1 秒后自动选择':'自动'}</small>}
       <PathLabel id={id}/>
       {limit(card,stacks[id])}
      </span>
     </button>
    })}
   </div>
   <div className="draftFooter">
    <button className="btn" onClick={review}><Layers/>本局构筑 · {total}</button>
    <span>轻点一张卡片领取</span>
   </div>
  </div>
 </Pop>
}

export function BuildLog({battle:b,close}:{battle:Battle;close:()=>void}){
 const {stacks,total}=b.build
 return <Pop title="本局构筑" wide close={close}>
  <div className="buildLog">
   <p>{total?'已获得 '+total+' 次赐福。':'尚未获得赐福。'}首波后首次三选一，之后每隔 2 波一次，末波直接结算。重开后清空。</p>
   <p>选中流派起点后，后续有机会出现两种进化分支。任选其一即可解锁传说终阶。原有效果保留，重复选取可叠层。</p>
   <p>核心与契约各限一种。词条对同名守卫整局生效，每种守卫限一条。</p>
   {b.build.chimes>0&&<p><strong>隐藏组合 · {trioName} ×{b.build.chimes}</strong>　日铃灵毗邻芽弓手和霜翼龙，产露时对本行前敌造成 36 点伤害并减速 2 秒。</p>}
   {b.build.spirits.length>0&&<p>召唤灵驻守树心旁，每波战斗时行动，不占部署格。至多三只，森芽灵额外加入。</p>}
   {boonIds.filter(id=>stacks[id]).map(id=>{
    const c=boons[id],guard=Array.from(b.build.traits).find(([,trait])=>trait===id)?.[0]
    return <div key={id} data-tier={c.tier}><Icon name={c.icon} size={60} variant="boon" tier={c.tier} category={c.category}/>
     <div>
      <b>{c.name}{c.max>1?' · '+stacks[id]+'/'+c.max+' 层':''}</b> <small className="boonKind">{rarities[c.tier]} · {c.category}</small>
      <p>{guard!==undefined&&guards[guard].name+' · '}{c.max>1?'每层 · ':''}{description(b,id)}</p>
      {boonEvolution[id]&&<div className="buildPath"><PathLabel id={id}/>{nextBranches(id)}</div>}
     </div>
    </div>
   })}
  </div>
  <button className="gold centerBtn" onClick={close}>返回</button>
 </Pop>
}

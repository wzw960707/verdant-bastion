import {useState,type CSSProperties} from 'react'
import {ArrowLeft,ArrowRight} from 'lucide-react'
import {chapterScenes,chapterTint} from '../art/chapter'
import {chapters} from '../game/content'
import {campaign,campaignModes,isChallenge,label,makeLevel,modeNames,type CampaignMode} from '../game/levels'
import {ChapterBanner,MissionPanel,StageCard,StagePicture} from './Campaign'
import {Icon,type Actions} from './common'

export default function Story({p,play,portrait,next}:Actions&{next:number}){
 const [idx,select]=useState(next)
 const [mode,setMode]=useState<CampaignMode>('story')
 const level=makeLevel(mode,idx),ch=level.chapter,scene=chapterScenes[ch]
 const challenge=isChallenge(mode)
 const cleared=challenge?campaign.filter(s=>p.cleared.includes(mode+'-'+s.index)).length:p.stars.filter(Boolean).length
 function change(n:number){select(campaign[next].chapter===n?next:n*8)}
 return <div className="campaignView storyPage">
  <section className="panel chapter" style={{'--region':chapterTint(scene)} as CSSProperties}>
   <ChapterBanner chapter={ch} title={chapters[ch][0]}
    before={<button className="round" aria-label="上一章" disabled={!ch} onClick={()=>change(ch-1)}><ArrowLeft/></button>}
    after={<button className="round" aria-label="下一章" disabled={ch===chapters.length-1} onClick={()=>change(ch+1)}><ArrowRight/></button>}/>
   <div className="tabs difficulties" role="group" aria-label="关卡难度">
    {campaignModes.map(m=><button key={m} aria-pressed={mode===m} className={mode===m?'active':''} onClick={()=>setMode(m)}>
     <Icon name={m==='story'?'leaf':m==='elite'?'shield':'skull'}/>{m==='story'?'普通':modeNames[m]}
    </button>)}
   </div>
   <div className="stages">
    {campaign.slice(ch*8,ch*8+8).map((s,i)=>
     <StageCard key={s.index} number={label(s)} name={s.name} kind={i===7?'boss':'normal'}
      selected={idx===s.index} locked={s.index>next} stars={challenge?undefined:p.stars[s.index]}
      best={p.records[mode+'-'+s.index]} onSelect={()=>select(s.index)}
      art={<StagePicture scene={scene} stage={i} boss={i===7?s.boss:undefined}/>}/>
    )}
   </div>
   <div className="row campaignProgress">
    <span>{challenge?modeNames[mode]:'已通关'} {cleared} / {campaign.length}</span>
    <span className="campaignBar"><i style={{width:cleared/campaign.length*100+'%'}}/></span>
    {challenge?<span>最高分独立记录</span>:<span><Icon name="star"/>{p.stars.reduce((a,b)=>a+b,0)} / {campaign.length*3}</span>}
   </div>
  </section>
  <MissionPanel level={level} portrait={portrait} p={p} play={play} lockReason={idx>next?'通关前一关解锁':undefined}/>
 </div>
}

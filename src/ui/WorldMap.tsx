import {useMemo,useRef,useState,type CSSProperties} from 'react'
import {ChevronLeft,ChevronRight,Lock,Check} from 'lucide-react'
import {campaignModes,isCampaign,isChallenge,label,makeWorldLevel,modeNames,worldKey,type WorldMode} from '../game/levels'
import {worlds,bossRush,specialChallenges,mainLevels,type WorldLevel} from '../game/worlds'
import {challengeBonus} from '../game/profile'
import {bossForm,bosses} from '../game/bosses'
import type {IconName} from '../art/items'
import {Icon,LevelInfo,type Actions} from './common'
import {BossPortrait} from './BossPortrait'

const regions:[IconName,string][]=[
 ['leaf','#b2f37e'],['fire','#ffaf6d'],['frost','#a6eaff'],['bolt','#ebc0ff'],['tower','#ffdc88'],['gate','#dcacfc']
]
const modes:WorldMode[]=[...campaignModes,'special','rush']
const modesText={story:'普通',elite:'精英',abyss:'深渊',special:'特殊挑战',rush:'首领连战'}
// Split routes at their actual strongholds. Not every route is eight stages.
const routes=worlds.map(w=>{
 const sections:WorldLevel[][]=[]
 let start=0
 w.levels.forEach((l,i)=>{
  if(l.kind==='boss'){sections.push(w.levels.slice(start,i+1));start=i+1}
 })
 return sections
})

export function WorldMap({p,play,next,classic,classicTitle}:Actions&{next:number;classic:()=>void;classicTitle:string}){
 const [index,select]=useState(next)
 const [mode,setMode]=useState<WorldMode>('story')
 const [special,setSpecial]=useState(0)
 const current=mainLevels[index]
 const chapter=worlds.findIndex(w=>w.id===current.worldId),world=worlds[chapter]
 const route=routes[chapter].findIndex(list=>list.includes(current))
 const stages=routes[chapter][route]
 const challenges=specialChallenges.filter(s=>s.worldId===world.id)
 const selectIndex=mode==='special'?specialChallenges.indexOf(challenges[special]):mode==='rush'?0:index
 const level=useMemo(()=>makeWorldLevel(mode,selectIndex),[mode,selectIndex])
 const locked=isCampaign(mode)&&index>next
 const cleared=p.cleared.includes(level.key)
 const bonus=isChallenge(mode)?challengeBonus[mode]:undefined
 const details=useRef<HTMLElement>(null)
 const [icon,tint]=regions[chapter]
 function chooseWorld(i:number){
  const w=worlds[i]
  select((w.levels.find(s=>!p.worldStars[s.index])??w.levels[0]).index)
  setSpecial(0)
  if(mode==='rush')setMode('story')
 }
 function showDetail(){
  requestAnimationFrame(()=>{
   const section=details.current
   if(!section)return
   section.scrollTop=0
   if(section.getBoundingClientRect().top>window.innerHeight*.48)
    section.scrollIntoView({block:'start',behavior:'smooth'})
  })
 }
 function start(quick=false){
  return <button className={'gold'+(quick?' mapQuick':'')} disabled={locked} onClick={()=>play(level)}>
   {locked?<><Lock/>先通关前一关</>:<><Icon name="swords"/>{mode==='story'?'进入战场':'开始'+modeNames[mode]}</>}
  </button>
 }
 return <div className="split worldAtlas" style={{'--region':tint} as CSSProperties}>
  <section className="panel atlasList">
   <div className="atlasTitle">
    <h2><Icon name={icon}/>{world.name}</h2>
    <strong>已通关 {p.worldStars.filter(Boolean).length} / {mainLevels.length}</strong>
    <button className="atlasClassic" onClick={classic}>{classicTitle}<ChevronRight/></button>
   </div>
   <nav className="atlasRegions" aria-label="六大世界">
    {worlds.map((w,i)=><button key={w.id} aria-pressed={i===chapter&&mode!=='rush'} onClick={()=>chooseWorld(i)}
     style={{'--region':regions[i][1]} as CSSProperties}>
     <Icon name={regions[i][0]} size={52}/><span>{w.name}<small>{w.levels.filter(s=>p.worldStars[s.index]).length} / {w.levels.length}</small></span>
    </button>)}
   </nav>
   <div className="tabs atlasModes" role="group" aria-label="关卡难度">
    {modes.map(m=><button key={m} className={mode===m?'active':''} aria-pressed={mode===m} onClick={()=>setMode(m)}>{modesText[m]}</button>)}
   </div>
   {isCampaign(mode)?<>
    <div className="atlasRoute">
     <button className="round" disabled={!route} aria-label="上一路线" onClick={()=>select(routes[chapter][route-1][0].index)}><ChevronLeft/></button>
     <b>路线 {route+1} / {routes[chapter].length}　{stages[0].number} — {stages.at(-1)!.number} 关</b>
     <span><Icon name="star" size={28}/>{world.levels.reduce((n,l)=>n+p.worldStars[l.index],0)} / {world.levels.length*3}</span>
     <button className="round" disabled={route===routes[chapter].length-1} aria-label="下一路线" onClick={()=>select(routes[chapter][route+1][0].index)}><ChevronRight/></button>
    </div>
    <div className="routeNodes">
     {stages.map(s=>{
      const best=p.records[worldKey(mode,s)],blocked=s.index>next
      return <button className={'routeNode '+s.kind} key={s.id} aria-pressed={s===current}
       onClick={()=>{select(s.index);showDetail()}}>
       <span className="routeNumber">{chapter+1}-{s.number}</span>
       {s.kind==='boss'?<BossPortrait id={s.boss} size={82}/>:<Icon name={s.kind==='elite'?'shield':icon} size={61}/>}
       <span className="nodeName">{s.name}</span>
       <span className="nodeMeta">{blocked?<Lock/>:mode==='story'?<>{[0,1,2].map(i=><Icon key={i} name="star" size={21} className={i<p.worldStars[s.index]?'':'spent'}/>)}</>:best?'已通关':'未通关'}</span>
       {s.kind!=='normal'&&<small>{s.kind==='boss'?'首领':'精英'}</small>}
      </button>
     })}
    </div>
   </>:mode==='special'?<div className="specialNodes">
    {challenges.map((s,i)=><button key={s.id} aria-pressed={special===i} onClick={()=>{setSpecial(i);showDetail()}}>
     <Icon name={(['flag','boat','crystal','shield'] as const)[i]} size={62}/>
     <span>{s.name}<small>{s.waves.length} 波</small></span>
     {p.cleared.includes(s.id)?<Check/>:<ChevronRight/>}
    </button>)}
   </div>:<div className="thrones">
    {bossRush.objective.bosses.map((id,i)=><div key={id}><BossPortrait id={id} size={92}/><small>{i+1} · {bosses[bossForm(id)].name}</small></div>)}
   </div>}
   {start(true)}
  </section>
  <section ref={details} className="panel atlasDetails">
   <h2>{mode!=='rush'&&label(level)+'　'}{level.name}</h2>
   <div className="atlasFacts"><Icon name="flag"/>{level.waves.length} 波 · {level.waves.flat().length} 名敌军
    {cleared&&<strong>最高 {p.records[level.key]} 分</strong>}</div>
   <LevelInfo key={level.key} level={level}/>
   {bonus&&<div className="atlasFacts">通关额外 <Icon name="coin"/>+{bonus.coins} <Icon name="crystal"/>+{bonus.gems}</div>}
   {start()}
  </section>
 </div>
}

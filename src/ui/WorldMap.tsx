import {useMemo,useState,type CSSProperties} from 'react'
import {ChevronLeft,ChevronRight,Check} from 'lucide-react'
import {campaignModes,isCampaign,makeWorldLevel,worldKey,type WorldMode} from '../game/levels'
import {worlds,bossRush,bossRushTitle,specialChallenges,mainLevels,type WorldLevel} from '../game/worlds'
import {bossForm,bosses} from '../game/bosses'
import type {IconName} from '../art/items'
import {Icon,Pop,type Actions} from './common'
import {ChapterBanner,MissionPanel,StageCard} from './Campaign'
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

export function WorldMap({p,play,portrait,next,classic,classicTitle}:Actions&{next:number;classic:()=>void;classicTitle:string}){
 const [index,select]=useState(next)
 const [mode,setMode]=useState<WorldMode>('story')
 const [special,setSpecial]=useState(0)
 const [picking,setPicking]=useState(false)
 const current=mainLevels[index]
 const chapter=worlds.findIndex(w=>w.id===current.worldId),world=worlds[chapter]
 const route=routes[chapter].findIndex(list=>list.includes(current))
 const stages=routes[chapter][route]
 const challenges=specialChallenges.filter(s=>s.worldId===world.id)
 const selectIndex=mode==='special'?specialChallenges.indexOf(challenges[special]):mode==='rush'?0:index
 const level=useMemo(()=>makeWorldLevel(mode,selectIndex),[mode,selectIndex])
 const locked=isCampaign(mode)&&index>next
 const tint=regions[level.chapter][1]
 function chooseWorld(i:number){
  const w=worlds[i]
  select((w.levels.find(s=>!p.worldStars[s.index])??w.levels[0]).index)
  setSpecial(0)
  if(mode==='rush')setMode('story')
  setPicking(false)
 }
 function chooseRoute(i:number){
  const list=routes[chapter][i]
  select(list.some(s=>s.index===next)?next:list[0].index)
 }
 return <div className="campaignView worldAtlas" style={{'--region':tint} as CSSProperties}>
  <section className="panel atlasList">
   <ChapterBanner chapter={chapter} onSwitchWorld={()=>setPicking(true)} rush={mode==='rush'} title={mode==='rush'?bossRushTitle:world.name}
    after={<button className="atlasClassic" onClick={classic}>{classicTitle}<ChevronRight/></button>}/>
   <div className="tabs atlasModes" role="group" aria-label="关卡难度">
    {modes.map(m=><button key={m} className={mode===m?'active':''} aria-pressed={mode===m} onClick={()=>setMode(m)}>{modesText[m]}</button>)}
   </div>
   {isCampaign(mode)?<>
    <div className="atlasRoute">
     <button className="round" disabled={!route} aria-label="上一路线" onClick={()=>chooseRoute(route-1)}><ChevronLeft/></button>
     <b>路线 {route+1} / {routes[chapter].length}</b>
     <span className="routeRange">第 {stages[0].number} – {stages.at(-1)!.number} 关</span>
     <span className="routeStars"><Icon name="star"/>{world.levels.reduce((n,l)=>n+p.worldStars[l.index],0)} / {world.levels.length*3}</span>
     <button className="round" disabled={route===routes[chapter].length-1} aria-label="下一路线" onClick={()=>chooseRoute(route+1)}><ChevronRight/></button>
    </div>
    <div className={'routeNodes'+(stages.length===9?' longRoute':'')}>
     {stages.map(s=><StageCard key={s.id} world number={chapter+1+'-'+s.number} name={s.name} kind={s.kind}
      selected={s===current} locked={s.index>next} stars={mode==='story'?p.worldStars[s.index]:undefined}
      best={p.records[worldKey(mode,s)]} onSelect={()=>select(s.index)}
      art={<Icon name={s.icon} size={76}/>}/>
     )}
    </div>
   </>:mode==='special'?<div className="specialNodes">
    {challenges.map((s,i)=><button key={s.id} aria-pressed={special===i} onClick={()=>setSpecial(i)}>
     <Icon name={s.icon} size={72}/>
     <span>{s.name}<small>{s.waves.length} 波</small></span>
     {p.cleared.includes(s.id)?<Check/>:<ChevronRight/>}
    </button>)}
   </div>:<div className="thrones" tabIndex={0} role="region" aria-label="连战首领一览">
    {bossRush.objective.bosses.map((id,i)=><div key={id}><BossPortrait id={id} size={110}/><small>{i+1} · {bosses[bossForm(id)].name}</small></div>)}
   </div>}
  </section>
  <MissionPanel level={level} portrait={portrait} p={p} play={play} lockReason={locked?'先通关前一关':undefined}/>
  {picking&&<Pop title="切换世界" close={()=>setPicking(false)} wide>
   <div className="atlasProgress">远征总进度 <strong>已通关 {p.worldStars.filter(Boolean).length} / {mainLevels.length}</strong></div>
   <nav className="atlasRegions" aria-label="六大世界">
    {worlds.map((w,i)=><button key={w.id} aria-pressed={i===chapter&&mode!=='rush'} onClick={()=>chooseWorld(i)}
     style={{'--region':regions[i][1]} as CSSProperties}>
     <Icon name={regions[i][0]} size={64}/>
     <span>{w.name}<small>已通关 {w.levels.filter(s=>p.worldStars[s.index]).length} / {w.levels.length}</small></span>
    </button>)}
   </nav>
  </Pop>}
 </div>
}

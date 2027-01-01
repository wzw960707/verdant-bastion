import {chapters} from './content'
import {calendar,deepEchoWaveCount,makeLevel,type Level} from './levels'
import type {Profile} from './profile'

export const echoArchive={
 kind:'echo',name:'年轮回廊',title:'年轮守卫',stageCount:8,deepWaves:deepEchoWaveCount,firstGems:6,repeatChance:.1
} as const

export const echoUnlocked=(p:Profile)=>p.worldStars[7]>0

// Local calendar days keep the same rotation across daylight saving changes.
export function echoChapter(date=new Date()){
 const weekOfYear=Math.floor((calendar(date).ordinal-1)/7)
 return Math.floor(weekOfYear/2)%chapters.length
}

// Receipts follow the chapter and difficulty across rotations, never the date.
export const echoChapters=chapters.map(([name],chapter)=>{
 const stages=Array.from({length:echoArchive.stageCount},(_,i)=>chapter*echoArchive.stageCount+i)
 const route=(deep:boolean)=>({
  badge:(deep?'深层·':'年轮·')+name,
  keys:stages.map(i=>(deep?'echo-deep-':'echo-')+i)
 })
 return {name,stages,normal:route(false),deep:route(true)}
})
export const echoBadges=echoChapters.flatMap(c=>[c.normal.badge,c.deep.badge])
export const echoRecordKeys=new Set(echoChapters.flatMap(c=>[...c.normal.keys,...c.deep.keys]))
export const echoComplete=(p:Profile)=>echoBadges.every(badge=>p.eventBadges.includes(badge))

export function echoRoute(chapter:number,deep:boolean){
 const c=echoChapters[chapter]
 return deep?c.deep:c.normal
}

export function makeEchoLevel(index:number,deep=false,date=new Date()){
 const level=makeLevel(deep?'elite':'story',index,date)
 const route=echoRoute(level.chapter,deep)
 return {...level,kind:echoArchive.kind,key:route.keys[level.index%echoArchive.stageCount]}
}

export function nextEchoLevel(level:Level,date=new Date()){
 if(level.kind==='echo'&&level.chapter===echoChapter(date)&&(level.index+1)%echoArchive.stageCount)
  return makeEchoLevel(level.index+1,level.mode==='elite',date)
}

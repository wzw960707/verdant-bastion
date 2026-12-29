import {bossId,chapters,clamp,mobId,rng,seasons,terrains,weathers,eventDefinitions,eventById,type EventId,type EventMechanic} from './content'
export type Mode='story'|'daily'|'weekly'|'season'|'endless'|'event'
export type Spawn={id:number;row:number;at:number;x?:number}
export type Level={mode:Mode;index:number;key:string;name:string;seed:number;chapter:number;weather:number;terrain:number;tiles:number[];mod:number;goal:number;boss:number;waves:Spawn[][];scale:number;day:string;event?:EventId}
export const modeNames={story:'主线战役',daily:'每日秘境',weekly:'周常试炼',season:'赛季远征',endless:'无尽深渊',event:'特别活动'}
const dayMs=86400000
const pad=(n:number)=>String(n).padStart(2,'0')
export function calendar(date=new Date()){
 const y=date.getFullYear(),m=date.getMonth(),d=date.getDate(),serial=Math.floor(Date.UTC(y,m,d)/dayMs)
 const day=y+'-'+pad(m+1)+'-'+pad(d), week=serial-(date.getDay()+6)%7
 return {day,serial,week,month:m,season:day.slice(0,7),ordinal:serial-Date.UTC(y,0,1)/dayMs+1}
}
// Each entry describes one formation. A cycle rotates between waves, while
// the spacing within a group stays readable from the incoming lane preview.
const formations:Record<EventMechanic,{rows:number[];gap:number;group:number}>={
 lantern:{rows:[0,0,0,2,2,4,4],gap:.46,group:3},
 river:{rows:[0,1,2,3,4,3,2,1],gap:.93,group:4},
 moonphase:{rows:[0,4,1,3,2,2],gap:.61,group:2},
 disguise:{rows:[1,1,3,3,0,4,2],gap:.39,group:2},
 ice:{rows:[0,2,4,0,2,4,1,3],gap:1.04,group:4},
 waterpark:{rows:[1,2,3,2,4,3,0,1],gap:.43,group:4},
 starpath:{rows:[4,2,0,1,3,2],gap:.71,group:3},
 harvest:{rows:[0,2,4,2,1,3],gap:.81,group:3}
}
export const campaignPatterns=[
 {name:'逐行推进',rows:[0,1,2,3,4],group:5,pace:1},
 {name:'两翼夹击',rows:[0,4,1,3,2],group:2,pace:.7},
 {name:'中路突围',rows:[2,1,2,3,0,4],group:3,pace:.6},
 {name:'隔行齐射',rows:[0,2,4,1,3],group:3,pace:.4},
 {name:'双队接力',rows:[0,0,3,3,1,4,2],group:2,pace:.5},
 {name:'回旋进军',rows:[0,1,2,3,4,3,2,1],group:4,pace:.76}
]
export function campaignPattern(level:Level,wave:number){
 const {index,goal,mod,waves}=level
 // Splitting elites add another push. Spread the final escort on no-leak maps.
 if(goal===4&&mod===10&&wave===waves.length-1)return campaignPatterns[1]
 return campaignPatterns[index<3?0:1+(index-3+wave+Math.floor(index/8))%5]
}
// From chapter three the pressure comes in denser formations. Once all
// reinforcements have arrived, mixed-element neighbours can finish the wave.
const pursuitByChapter=[1,1,1.5,2,2.5,2.5]
export const pursuitMultiplier=(level:Level)=>level.mode==='story'?pursuitByChapter[level.chapter]:1
function storyWaves(chapter:number,goal:number,mod:number){
 // Give fewer waves to no-meteor, no-leak, fortified and splitting groups.
 return chapter>=3&&(goal===3||goal===4||mod===4||mod===10)?4:5
}
export function waveFor(level:Level,n:number){
 const {mode,seed,index,boss}=level, rand=rng(seed+n*131),int=(cap:number)=>Math.floor(rand()*cap),event=level.event&&eventById(level.event)
 const story=mode==='story', first=story&&index===0, endless=mode==='endless'
 if(mode==='event'&&event){
  const count=Math.min(22,7+n*3), wave:Spawn[]=[]
  const {rows,gap,group}=formations[event.mechanic]
  const rotate=event.mechanic==='harvest'?0:(n+index)%5
  const interval=1.24-n*.07
  for(let i=0;i<count;i++){
   const row=(rows[i%rows.length]+rotate)%5
   const at=Math.floor(i/group)*group*interval+(i%group)*gap
   const slot=i%group===0?(n<2?0:2):int(3)
   wave.push({id:event.enemyIds[slot],row,at})
  }
  if(n===4)wave.push({id:event.boss,row:rows[0],at:4+group*.5})
  return wave.sort((a,b)=>a.at-b.at)
 }
 const cap=story?Math.min(16,2+index):16
 const count=first?[4,5,6,7,9][n]:Math.min(30,(story?5+Math.floor(index/5):endless?6:9)+n*2)
 const wave:Spawn[]=[]
 if(first&&n===0)return [
 {id:mobId(0,4),row:0,at:0,x:7.5},{id:mobId(1,4),row:1,at:0,x:8.55},
 {id:mobId(2,4),row:2,at:0,x:7.15},{id:mobId(0,4),row:3,at:0,x:8.05},
 {id:mobId(1,4),row:4,at:0,x:7.55}]
 const offset=int(5)
 const pattern=campaignPattern(level,n)
 const pace=first?1.35:Math.max(.62,1.16-n*.05)*(pursuitMultiplier(level)>1?.77:1)
 for(let i=0;i<count;i++){
 const family=int(cap)
 const rank=first?0:story&&index<6?(i===count-1&&n>=2?1:0):int(10)<2?2:int(10)<4?1:0
 let id=mobId(family,int(5),rank)
 // The final half of the campaign guarantees encounters with the whole regular bestiary.
 if(story&&index>=24&&n===0&&i<10)id=((index-24)*10+i)*137%240
 if(story&&index>=3){
  const {rows,group}=pattern
  const within=i%group
  const row=(rows[i%rows.length]+Math.floor(i/rows.length)+offset)%5
  wave.push({id,row,at:(i-within+within*pattern.pace)*pace})
 }else wave.push({id,row:(i+offset+Math.floor(i/5))%5,at:i*pace})
 }
 const isBoss=endless?(n+1)%5===0:n===level.waves.length-1
 if(isBoss)wave.push({id:endless&&n>=5?bossId(Math.floor(n/5)%12,int(5)):boss,row:2,at:Math.min(6,count*.65)})
 return wave.sort((a,b)=>a.at-b.at)
}
export function makeLevel(mode:Mode='story',index=0,date=new Date()):Level{
 const {day,serial,week,season,month}=calendar(date)
 const story=mode==='story',daily=mode==='daily',seasonMode=mode==='season',eventMode=mode==='event',endless=mode==='endless'
 index=clamp(Math.floor(index),0,story?47:eventMode?eventDefinitions.length-1:0)
 const event=eventMode?eventDefinitions[index]:undefined
 const id=story?index:daily?serial:seasonMode?date.getFullYear()*12+month:eventMode?index:endless?17:week
 const seed=(id+13)*7919+(['story','daily','weekly','season','endless','event'].indexOf(mode)+1)*27457
 const rand=rng(seed), int=(n:number)=>Math.floor(rand()*n)
 const chapter=story?Math.floor(index/8):eventMode?event!.featuredMonth%6:seasonMode?month%6:int(6)
 const terrain=story?index%7:daily?1+(serial%6):eventMode?(index%6)+1:1+int(6)
 const weather=story?(chapter+index)%6:daily?(serial+Math.floor(serial/6)*2)%6:eventMode?event!.weather:seasonMode?month%6:int(6)
 const mod=story?index%12:daily?(serial*5+Math.floor(serial/12)*2)%12:eventMode?event!.mod:seasonMode?month:int(12)
 const goal=story?(index<3?0:[0,1,2,0,3,0,4,0][index%8]):endless?0:eventMode?0:int(5)
 const boss=story?bossId(index%8===7?chapter:(index+6)%12,chapter%5):daily?bossId(serial%12,Math.floor(serial/12)%5):eventMode?event!.boss:bossId(int(12),int(5))
 const tiles:number[]=[]
 if(terrain)while(tiles.length<6){const t=int(5)*9+2+int(6);if(!tiles.includes(t)&&t!==20)tiles.push(t)}
 const key=mode+'-'+(story?index:daily?day:eventMode?event!.id:seasonMode?season:endless?'best':week)
 const name=story?chapters[chapter][index%8+2]:eventMode?event!.name:seasonMode?seasons[month]:endless?'无尽深渊':weathers[weather]+' · '+terrains[terrain]+(daily?'秘境':'试炼')
 const level:Level={mode,key,day,index,chapter,seed,terrain,weather,mod,tiles,name,boss,goal,
 // The campaign slope and finale bump are calibrated against the automated
 // fresh-roster simulation so chapter transitions do not create avoidable
 // difficulty spikes.
 scale:story?(index===0?.72:.88+index*.024+(index%8===7?.08:0)):endless?.92:daily?1.06:eventMode?1.14:seasonMode?1.27:1.43,
 waves:new Array(endless?1:story?storyWaves(chapter,goal,mod):eventMode?5:6),event:event?.id}
 level.waves=Array.from(level.waves,(_,i)=>waveFor(level,i))
 return level
}
export const campaign=Array.from({length:48},(_,i)=>makeLevel('story',i))
export function label(level:Level){return level.mode==='story'?(level.chapter+1)+'-'+(level.index%8+1):modeNames[level.mode]}


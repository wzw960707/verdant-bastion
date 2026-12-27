import {bossId,chapters,clamp,mobId,rng,seasons,terrains,weathers} from './content'
export type Mode='story'|'daily'|'weekly'|'season'|'endless'
export type Spawn={id:number;row:number;at:number;x?:number}
export type Level={mode:Mode;index:number;key:string;name:string;seed:number;chapter:number;weather:number;terrain:number;tiles:number[];mod:number;goal:number;boss:number;waves:Spawn[][];scale:number;day:string}
export const modeNames={story:'主线战役',daily:'每日秘境',weekly:'周常试炼',season:'赛季远征',endless:'无尽深渊'}
const dayMs=86400000
const pad=(n:number)=>String(n).padStart(2,'0')
export function calendar(date=new Date()){
 const y=date.getFullYear(),m=date.getMonth(),d=date.getDate(),serial=Math.floor(Date.UTC(y,m,d)/dayMs)
 const day=y+'-'+pad(m+1)+'-'+pad(d), week=serial-(date.getDay()+6)%7
 return {day,serial,week,month:m,season:day.slice(0,7),ordinal:serial-Date.UTC(y,0,1)/dayMs+1}
}
export function waveFor(level:Level,n:number){
 const {mode,seed,index,boss}=level, rand=rng(seed+n*131),int=(cap:number)=>Math.floor(rand()*cap)
 const story=mode==='story', first=story&&index===0, endless=mode==='endless'
 const cap=story?Math.min(16,2+index):16
 const count=first?[4,5,6,7,9][n]:Math.min(30,(story?5+Math.floor(index/5):endless?6:9)+n*2)
 const wave:Spawn[]=[]
 if(first&&n===0)return [
 {id:mobId(0,4),row:0,at:0,x:7.5},{id:mobId(1,4),row:1,at:0,x:8.55},
 {id:mobId(2,4),row:2,at:0,x:7.15},{id:mobId(0,4),row:3,at:0,x:8.05},
 {id:mobId(1,4),row:4,at:0,x:7.55}]
 const offset=int(5)
 for(let i=0;i<count;i++){
 const family=int(cap)
 const rank=first?0:story&&index<6?(i===count-1&&n>=2?1:0):int(10)<2?2:int(10)<4?1:0
 let id=mobId(family,int(5),rank)
 // The final half of the campaign guarantees encounters with the whole regular bestiary.
 if(story&&index>=24&&n===0&&i<10)id=((index-24)*10+i)*137%240
 wave.push({id,row:(i+offset+Math.floor(i/5))%5,at:i*(first?1.35:Math.max(.62,1.16-n*.05))})
 }
 const isBoss=endless?(n+1)%5===0:n===level.waves.length-1
 if(isBoss)wave.push({id:endless&&n>=5?bossId(Math.floor(n/5)%12,int(5)):boss,row:2,at:Math.min(6,count*.65)})
 return wave.sort((a,b)=>a.at-b.at)
}
export function makeLevel(mode:Mode='story',index=0,date=new Date()):Level{
 const {day,serial,week,season,month}=calendar(date)
 const story=mode==='story',daily=mode==='daily',event=mode==='season',endless=mode==='endless'
 index=story?clamp(Math.floor(index),0,47):0
 const id=story?index:daily?serial:event?date.getFullYear()*12+month:endless?17:week
 const seed=(id+13)*7919+(['story','daily','weekly','season','endless'].indexOf(mode)+1)*27457
 const rand=rng(seed), int=(n:number)=>Math.floor(rand()*n)
 const chapter=story?Math.floor(index/8):event?month%6:int(6)
 const terrain=story?index%7:daily?1+(serial%6):1+int(6)
 const weather=story?(chapter+index)%6:daily?(serial+Math.floor(serial/6)*2)%6:event?month%6:int(6)
 const mod=story?index%12:daily?(serial*5+Math.floor(serial/12)*2)%12:event?month:int(12)
 const goal=story?(index<3?0:[0,1,2,0,3,0,4,0][index%8]):endless?0:int(5)
 const boss=story?bossId(index%8===7?chapter:(index+6)%12,chapter%5):daily?bossId(serial%12,Math.floor(serial/12)%5):bossId(int(12),int(5))
 const tiles:number[]=[]
 if(terrain)while(tiles.length<6){const t=int(5)*9+2+int(6);if(!tiles.includes(t)&&t!==20)tiles.push(t)}
 const key=mode+'-'+(story?index:daily?day:event?season:endless?'best':week)
 const name=story?chapters[chapter][index%8+2]:event?seasons[month]:endless?'无尽深渊':weathers[weather]+' · '+terrains[terrain]+(daily?'秘境':'试炼')
 const level:Level={mode,key,day,index,chapter,seed,terrain,weather,mod,tiles,name,boss,goal,
 // The campaign slope and finale bump are calibrated against the automated
 // fresh-roster simulation so chapter transitions do not create avoidable
 // difficulty spikes.
 scale:story?(index===0?.72:.88+index*.024+(index%8===7?.08:0)):endless?.92:daily?1.06:event?1.27:1.43,
 waves:new Array(endless?1:story?5+Math.floor(index/16):6)}
 level.waves=Array.from(level.waves,(_,i)=>waveFor(level,i))
 return level
}
export const campaign=Array.from({length:48},(_,i)=>makeLevel('story',i))
export function label(level:Level){return level.mode==='story'?(level.chapter+1)+'-'+(level.index%8+1):modeNames[level.mode]}


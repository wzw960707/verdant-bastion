import {worlds,mainLevels,specialChallenges,bossRush,describeObjective,type WorldLevel,type SpecialChallenge,type BossRush} from './worlds'
import {BOARD_ROWS,goals,monsters} from './content'
import {bossForm,bosses} from './bosses'
import {bossId,chapters,clamp,mobId,rng,seasons,terrains,weathers,eventDefinitions,eventById,type EventId,type EventMechanic} from './content'
export const campaignModes=['story','elite'] as const
export type CampaignMode=typeof campaignModes[number]
export type ChallengeMode=Exclude<CampaignMode,'story'>
export type Mode=CampaignMode|'special'|'rush'|'daily'|'weekly'|'season'|'endless'|'event'
export type Spawn={id:number;row:number;at:number;x?:number;guardian?:string}
export type Expedition=WorldLevel|SpecialChallenge|BossRush
export type Level={kind?:'echo';world?:Expedition;mode:Mode;index:number;key:string;name:string;seed:number;chapter:number;weather:number;terrain:number;tiles:number[];mod:number;goal:number;boss:number;waves:Spawn[][];scale:number;day:string;event?:EventId}
export const festivalWaveCount=20,deepEchoWaveCount=20,endlessBossInterval=5
export const modeNames={special:'特殊挑战',rush:'首领连战',story:'主线战役',elite:'精英挑战',daily:'每日秘境',weekly:'周常试炼',season:'赛季远征',endless:'无尽深渊',event:'特别活动'}
export const isChallenge=(mode:Mode):mode is ChallengeMode=>mode==='elite'
export const isCampaign=(mode:Mode):mode is CampaignMode=>mode==='story'||isChallenge(mode)
export const challengeRules={
 elite:{extra:2,pace:.84,health:1.18,attack:1.5,reduction:.18}
} as const
const dayMs=86400000
const pad=(n:number)=>String(n).padStart(2,'0')
export function calendar(date=new Date()){
 const y=date.getFullYear(),m=date.getMonth(),d=date.getDate(),serial=Math.floor(Date.UTC(y,m,d)/dayMs)
 const day=y+'-'+pad(m+1)+'-'+pad(d), week=serial-(date.getDay()+6)%7
 return {day,serial,week,month:m,season:day.slice(0,7),ordinal:serial-Date.UTC(y,0,1)/dayMs+1}
}
// Script the first pack by enemy slot. Every wave offers a target for the
// event skill even when the seeded reinforcements roll a different mix.
const formations:Record<EventMechanic,{rows:number[];gap:number;opening:(0|1|2)[]}>={
 lantern:{rows:[0,0,0,2,2,4,4],gap:.46,opening:[2,1,0]},       // Armored Nian leads a tight file.
 river:{rows:[0,1,2,3,4,3,2,1],gap:.93,opening:[0,1,2,0]},    // Stealth on both flanks, poison inside.
 moonphase:{rows:[0,4,1,3,2,2],gap:.61,opening:[0,2]},
 disguise:{rows:[1,1,3,3,0,4,2],gap:.39,opening:[0,1]},      // A ghost and a visible decoy.
 ice:{rows:[0,0,1,2,4,2,4,3],gap:.78,opening:[0,1,2,0]},     // Shards can reach the next lane.
 waterpark:{rows:[1,2,3,2,4,3,0,1],gap:.43,opening:[2,1,0,1]},
 starpath:{rows:[4,2,0,1,3,2],gap:.71,opening:[0,2,1]},
 harvest:{rows:[0,2,4,2,1,3],gap:.81,opening:[0,2,1]}        // One thief per plot.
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
// Linked formations keep their pursuit bonus on the corresponding challenges.
const pursuitByChapter=[1,1,1.5,2,2.5,2.5]
export const pursuitMultiplier=(level:Level)=>isCampaign(level.mode)?pursuitByChapter[level.chapter]:1

const storyWaves=(index:number)=>index<5?10:15
// Normalize separately: the original campaign has 48 stages, the new one 200.
function campaignDepth(level:Level){
 return clamp(level.index/((level.world?mainLevels.length:campaign.length)-1),0,1)
}
function waveProgress(level:Level,wave:number){
 return clamp(wave/Math.max(1,level.waves.length-1),0,1)
}
// Each world gives five stages to learn its element. The archive uses its own
// continuous 48-stage progression, with the same grace period at the start.
export const hasElementPressure=(level:Level)=>isCampaign(level.mode)&&
 (level.world&&'number' in level.world?level.world.number:level.index+1)>=6
// Keep the opener free for setup. Reach 7/8 of the peak by mid-wave
// progression, without granting immunity even on the last elite stage.
export function repeatResistance(level:Level,wave:number){
 if(!hasElementPressure(level))return 0
 const progress=waveProgress(level,wave)
 const difficulty=level.mode==='elite'?.02:0
 return (1-(1-progress)**3)*(.84+.1*campaignDepth(level)+difficulty)
}
// Elites and bosses hit harder as the siege progresses. Keep this separate
// from health growth so a front line buys time without extending every fight.
export function eliteAttackFactor(level:Level,wave:number){
 if(!hasElementPressure(level))return 1
 return 1+.25*campaignDepth(level)*waveProgress(level,wave)
}
export function waveScale(level:Level,wave:number){
 if(level.mode==='endless')return 1+wave*.095
 // Rush keeps the player's board and boons. Ramp from 1× to 12×, with
 // most of the growth after the party has had time to build out its lanes.
 if(level.mode==='rush'){
  const progress=waveProgress(level,wave)
  return 1+2*progress+9*progress**2
 }
 if(!isCampaign(level.mode))return 1
 if(level.world){
  if(level.index<5)return 1
  // Bring pressure forward through the middle worlds, then taper as
  // permanent upgrades reach their caps. Within a stage the ramp is
  // quadratic, leaving the opening budget intact.
  const depth=campaignDepth(level)
  return 1+14*depth*(2-depth)*waveProgress(level,wave)**2
 }
 const progress=Math.min(1,wave/(storyWaves(level.index)-1))
 const depth=campaignDepth(level)
 return 1+progress*progress*(.2+9*depth*depth)+(isChallenge(level.mode)?wave*.045:0)
}
// Standalone generation is seeded. A live battle supplies its own boss lane roll.
export function waveFor(level:Level,n:number,bossRandom?:()=>number){
 if(level.world)return level.waves[n]??[]
 const {mode,seed,index,boss}=level, rand=rng(seed+n*131),int=(cap:number)=>Math.floor(rand()*cap),event=level.event&&eventById(level.event)
 const main=isCampaign(mode), first=mode==='story'&&index===0, endless=mode==='endless'
 const challenge=isChallenge(mode)?challengeRules[mode]:undefined
 const isBoss=endless?(n+1)%endlessBossInterval===0:n===level.waves.length-1
 const wave:Spawn[]=[]
 function finish(id:number,scriptedRow:number,at:number){
  if(endless&&n>0){
   // Spread four seconds across all gaps, including the boss, so the mean
   // gap keeps shrinking. Scale packs together to preserve festival timing.
   const gaps=wave.length-1+(isBoss?1:0)
   const duration=Math.min(16,4+gaps*.5),last=wave[wave.length-1].at
   if(last>duration)for(const s of wave)s.at=s.at/last*duration
  }
  if(isBoss){
   const row=endless?Math.floor((bossRandom??rand)()*BOARD_ROWS):scriptedRow
   wave.push({id,row,at})
  }
  return wave.sort((a,b)=>a.at-b.at)
 }
 if(event){
  const size=7+n*3,count=endless?size:Math.min(22,size)
  const {rows,gap,opening}=formations[event.mechanic],group=opening.length
  const rotate=event.mechanic==='harvest'?0:(n+index)%5
  // Even at peak density the next pack must start after the scripted opener.
  const interval=Math.max(.72,1.24-n*.07)
  for(let i=0;i<count;i++){
   const row=(rows[i%rows.length]+rotate)%5
   const at=Math.floor(i/group)*group*interval+(i%group)*gap
   const slot=opening[i]??(i%group===0?(n<2?0:2):int(3))
   wave.push({id:event.enemyIds[slot],row,at})
  }
  return finish(event.boss,rows[0],4+group*.5)
 }
 const cap=main?Math.min(16,2+index+(challenge?.extra??0)):16
 const count=first?5+n:main?
  5+Math.floor(index/5)+Math.floor(n*(index<5&&!challenge?1.3:1.9))+(challenge?.extra??0):
  endless?6+n*2:Math.min(30,9+n*2)
 if(first&&n===0)return [
 {id:mobId(0,4),row:0,at:0,x:7.5},{id:mobId(1,4),row:1,at:0,x:8.55},
 {id:mobId(2,4),row:2,at:0,x:7.15},{id:mobId(0,4),row:3,at:0,x:8.05},
 {id:mobId(1,4),row:4,at:0,x:7.55}]
 const offset=int(5)
 const pattern=campaignPattern(level,n)
 // Cap the arrival window so larger formations create pressure rather than idle time.
 const pace=first?1.2-n*.05:main?
  Math.min(16/(count-1),Math.max(.35,1.16-index*.009-n*.036))*(challenge?.pace??1):
  Math.max(.62,1.16-n*.05)
 const eliteChance=main&&index>=24&&n>=10?4:2
 for(let i=0;i<count;i++){
 const family=int(cap)
 const rank=first?0:mode==='story'&&index<5?(i===count-1&&n>=2?1:0):int(10)<eliteChance?2:int(10)<4?1:0
 let id=mobId(family,int(5),rank)
 // The final half of the campaign guarantees encounters with the whole regular bestiary.
 if(main&&index>=24&&n===0&&i<10)id=((index-24)*10+i)*137%240
 if(main&&index>=3){
  const {rows,group}=pattern
  const within=i%group
  const row=(rows[i%rows.length]+Math.floor(i/rows.length)+offset)%5
  wave.push({id,row,at:(i-within+within*pattern.pace)*pace})
 }else wave.push({id,row:(i+offset+Math.floor(i/5))%5,at:i*pace})
 }
 const leader=isBoss&&endless&&n>=endlessBossInterval?bossId(Math.floor(n/endlessBossInterval)%12,int(5)):boss
 return finish(leader,2,Math.min(6,count*.65))
}
// Numeric endless selections still open the original abyss. An event ID
// selects that festival's map and roster with an independent endless record.
export function makeLevel(mode:'endless',eventId:EventId,date?:Date):Level
export function makeLevel(mode?:Mode,index?:number,date?:Date):Level
export function makeLevel(mode:Mode='story',selection:number|EventId=0,date=new Date()):Level{
 let index=typeof selection==='number'?selection:eventDefinitions.findIndex(e=>e.id===selection)
 if(mode==='special'||mode==='rush')return makeWorldLevel(mode,index,date)
 const {day,serial,week,season,month}=calendar(date)
 const main=isCampaign(mode),daily=mode==='daily',seasonMode=mode==='season',endless=mode==='endless'
 const eventMode=mode==='event'||(endless&&typeof selection==='string')
 index=clamp(Math.floor(index),0,main?47:eventMode?eventDefinitions.length-1:0)
 const event=eventMode?eventDefinitions[index]:undefined
 const id=main?index:daily?serial:seasonMode?date.getFullYear()*12+month:eventMode?index:endless?17:week
 // Share the map seed across difficulties, including fixed tiles and weather.
 const seedMode=main?'story':eventMode?'event':mode
 const seed=(id+13)*7919+(['story','daily','weekly','season','endless','event'].indexOf(seedMode)+1)*27457
 const rand=rng(seed), int=(n:number)=>Math.floor(rand()*n)
 const chapter=main?Math.floor(index/8):eventMode?event!.featuredMonth%6:seasonMode?month%6:int(6)
 const terrain=main?index%7:daily?1+(serial%6):eventMode?(index%6)+1:1+int(6)
 const weather=main?(chapter+index)%6:daily?(serial+Math.floor(serial/6)*2)%6:eventMode?event!.weather:seasonMode?month%6:int(6)
 const mod=main?index%12:daily?(serial*5+Math.floor(serial/12)*2)%12:eventMode?event!.mod:seasonMode?month:int(12)
 const goal=main?(index<3?0:[0,1,2,0,3,0,4,0][index%8]):endless?0:eventMode?0:int(5)
 const boss=main?bossId(index%8===7?chapter:(index+6)%12,chapter%5):daily?bossId(serial%12,Math.floor(serial/12)%5):eventMode?event!.boss:bossId(int(12),int(5))
 const tiles:number[]=[]
 if(terrain)while(tiles.length<6){const t=int(5)*9+2+int(6);if(!tiles.includes(t)&&t!==20)tiles.push(t)}
 const key=mode+'-'+(main?index:daily?day:eventMode?event!.id:seasonMode?season:endless?'best':week)
 const name=main?chapters[chapter][index%8+2]:eventMode?event!.name:seasonMode?seasons[month]:endless?'无尽深渊':weathers[weather]+' · '+terrains[terrain]+(daily?'秘境':'试炼')
 const base=index===0?.72:.88+index*.026+1.3*(index/47)**3+(index%8===7?.08:0)
 const scale=main?base*(isChallenge(mode)?challengeRules[mode].health:1):
  eventMode?1.14:endless?.92:daily?1.06:seasonMode?1.27:1.43
 // Deep archive stages keep their 20 waves. World stages use their own schedules.
 const count=mode==='story'?storyWaves(index):isChallenge(mode)?deepEchoWaveCount:endless?1:eventMode?festivalWaveCount:6
 const level:Level={mode,key,day,index,chapter,seed,terrain,weather,mod,tiles,name,boss,goal,scale,
  waves:new Array(count),event:event?.id}
 level.waves=Array.from(level.waves,(_,i)=>waveFor(level,i))
 return level
}
export const campaign=Array.from({length:48},(_,i)=>makeLevel('story',i))
export function label(level:Level){
 if(level.mode==='endless'&&level.event)return '节日无尽'
 const number=(level.chapter+1)+'-'+(level.world&&'number' in level.world?level.world.number:level.index%8+1)
 if(level.kind==='echo')return (level.mode==='elite'?'深层年轮 ':'年轮回廊 ')+number
 return level.mode==='story'?number:modeNames[level.mode]+(isChallenge(level.mode)?' '+number:'')
}


// World IDs are independent of global indices, including across difficulty modes.
export type WorldMode=CampaignMode|'special'|'rush'
export function worldKey(mode:WorldMode,stage:Expedition){
 return isChallenge(mode)?mode+'-'+stage.id:stage.id
}
export function makeWorldLevel(mode:WorldMode='story',index=0,date=new Date()):Level{
 const pool=mode==='special'?specialChallenges:mode==='rush'?[bossRush]:mainLevels
 index=clamp(Math.floor(index)||0,0,pool.length-1)
 const stage=pool[index]
 const chapter='worldId' in stage?worlds.findIndex(w=>w.id===stage.worldId):worlds.length-1
 const {name,seed,weather,mod}=stage
 const boss=stage.kind==='boss'?stage.boss:stage.kind==='bossRush'?stage.objective.bosses[0]:-1
 const rule=isChallenge(mode)?challengeRules[mode]:undefined
 // Keep every scripted spawn, including a single boss on the final wave.
 const waves=rule?stage.waves.map((wave,n)=>{
  const escorts=wave.filter(s=>!monsters[s.id].boss)
  const extra=Array.from({length:rule.extra},(_,i)=>{
   const spawn=escorts[(n+i)%escorts.length]
   // Reinforcements copy a species, never its unique guardian title.
   return {id:spawn.id,row:(spawn.row+2+i)%5,at:spawn.at+.38}
  })
  return [...wave,...extra].map(s=>({...s,at:s.at*rule.pace})).sort((a,b)=>a.at-b.at)
 }):stage.waves
 return {world:stage,mode,index,key:worldKey(mode,stage),name,seed,chapter,weather,mod,boss,
  day:calendar(date).day,goal:0,terrain:0,tiles:[],waves,scale:stage.scale*(rule?.health??1)}
}
export const worldCampaign=mainLevels.map(stage=>makeWorldLevel('story',stage.index))
export const worldRecordKeys=new Set([
 ...mainLevels.flatMap(stage=>campaignModes.map(mode=>worldKey(mode,stage))),
 ...specialChallenges.map(stage=>stage.id),bossRush.id,
])
export function nextStoryLevel(l:Level){
 if(l.world&&l.mode==='story')return worldCampaign[l.index+1]
}
export function levelObjective(l:Level,portrait=false){
 const goal=l.world?.objective
 if(!goal)return goals[l.goal]
 if(goal.kind==='protect'&&portrait)return '禁止敌人踏入'+goal.tiles.map(id=>
  '第 '+(9-id%9)+' 行第 '+(Math.floor(id/9)+1)+' 列').join('、')
 if(goal.kind==='kill'&&monsters[goal.enemyId].boss)
  return '击败'+bosses[bossForm(goal.enemyId)].name+'，守住树心'
 return describeObjective(goal)
}
export const mapNames={hex:'六角林阵',islands:'浮岛栈桥',dynamic:'变轨迷阵'}

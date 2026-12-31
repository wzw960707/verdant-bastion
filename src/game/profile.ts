import {advancementEffects,emptyParts,grantAdvancementDrops,MAX_ADVANCEMENT,partNames,readParts} from './advancement'
import {createGuardSkins,guardColors,unlockGuardSkins,validGuardSkins} from './skins'
import {allMonsters,clamp,goods,guards,relics,eventDefinitions,rng,type EventId,type EventDefinition} from './content'
import {calendar,isChallenge,worldRecordKeys,type Level,type Mode} from './levels'
import {mainLevels} from './worlds'
import {createBaseLevels,readBaseLevels} from './base'
import {applyGuardBonuses,applyResourceBonuses,buyRelic,combineBonuses,createRelicState,equipRelic,growthTime,readRelicState,relicById,relics as designs,type Bonuses,type RelicId} from './relics'
import {setRelicState,squadBonuses} from './loadout'
import {achievementDefinitions,syncAchievements} from './achievements'
import {guildState} from './guild'
export {masteryKey} from './content'
import {masteryKey} from './content'
export const SAVE_VERSION=9
export const KEY='verdant-bastion.v2', BACKUP=KEY+'.bak'
export const itemLimit=100_000_000
const startingItems=[2,1,2]
const startingTeam=[0,1]
// The first extra slot is within reach after one story clear (35 + 12).
export const teamSlotCosts=[0,0,40,60,90,120] as const
export const maxTeamSlots=teamSlotCosts.length
// Use the same inventory slots, labels and icons as the store. Moon fertilizer
// is deliberately excluded so instant harvests cannot produce more fertilizer.
function supply(slot:0|1|3|4|5|6|7){
 const {name,icon}=goods[slot]
 return {name,icon,slot,group:'补给'} as const
}
export const cropResources={
 coins:{name:'金币',icon:'coin',group:'金币',currency:'coins'},
 gems:{name:'晶石',icon:'crystal',group:'晶石',currency:'gems'},
 prismStones:{name:'彩石',icon:'prismStones',group:'彩石',currency:'prismStones'},
 sproutCore:{name:partNames.sproutCore,icon:'seed',group:'零件',part:'sproutCore'},
 elementCore:{name:partNames.elementCore,icon:'elementCore',group:'零件',part:'elementCore'},
 mithrilGear:{name:partNames.mithrilGear,icon:'brassCharm',group:'零件',part:'mithrilGear'},
 bottle:supply(0),heart:supply(1),spring:supply(3),rage:supply(4),
 shield:supply(5),freeze:supply(6),element:supply(7)
} as const
type CropResource=keyof typeof cropResources
type CropDrop={resource:CropResource;amount:number}
function crop<Art extends string>(art:Art,name:string,minutes:number,seedCost:number,resource:CropResource,amount:number,extra?:CropDrop){
 return {art,name,time:minutes*60,seedCost,resource,icon:cropResources[resource].icon,amount,extra}
}
// Plot saves store indices. Append new varieties and keep the original three
// in place. Longer cycles can yield a second, fixed resource alongside the
// primary harvest. Even a tended coin crop earns less than a moon fertilizer.
export const crops=[
 crop('berry','星莓',30,2,'coins',8),
 crop('fern','幻晶蕨',360,12,'gems',1),
 crop('dew','朝露花',60,16,'bottle',1),
 crop('shoot','虹棱笋',120,18,'prismStones',2),
 crop('lotus','青芽莲',120,20,'sproutCore',1),
 crop('orchid','焰芯兰',90,22,'elementCore',1),
 crop('sunflower','银齿葵',60,24,'mithrilGear',1),
 crop('peach','蜜心桃',90,26,'heart',1),
 crop('bamboo','涌泉竹',120,30,'spring',1),
 crop('pepper','赤焰椒',180,36,'rage',1),
 crop('acorn','盾壳果',180,34,'shield',1),
 crop('bell','霜铃草',120,28,'freeze',1),
 crop('butterfly','符纹蝶',150,32,'element',1),
 crop('wheat','金穗麦',120,10,'coins',26,{resource:'bottle',amount:1}),
 crop('lantern','月灯笼',600,38,'gems',2,{resource:'coins',amount:8}),
 crop('mushroom','棱光菇',480,44,'prismStones',4,{resource:'gems',amount:1}),
 crop('vine','荧星藤',360,52,'sproutCore',2,{resource:'prismStones',amount:2}),
 crop('thistle','雷晶蓟',330,54,'elementCore',2,{resource:'prismStones',amount:2}),
 crop('pine','时轮松',300,56,'mithrilGear',2,{resource:'prismStones',amount:2}),
 crop('shell','潮汐莲',240,50,'bottle',2,{resource:'heart',amount:1}),
 crop('aurora','极光鸢尾',330,58,'freeze',1,{resource:'element',amount:1}),
 crop('dragon','龙鳞果',420,64,'rage',1,{resource:'shield',amount:1})
] as const
export function cropDrops(index:number,amount=crops[index].amount):CropDrop[]{
 const {resource,extra}=crops[index]
 const primary={resource,amount}
 return extra?[primary,extra]:[primary]
}
// At two unboosted fern harvests a day, each new row earns 6 gems.
// Its own output pays for the first expansion in 10 days, the second in 20.
const gardenTiers=[{plots:3,cost:0},{plots:6,cost:60},{plots:9,cost:120}] as const
export const maxPlots=gardenTiers.at(-1)!.plots
const emptyPlots=(count:number)=>Array<Plant|null>(count).fill(null)
export const eventPrices=[60,90,120] as const
export const harvestXp=3
export const taskXp=30
export const passLevels=20,tierXp=100,passXpCap=passLevels*tierXp
// Cumulative overflow milestones, independent of both pass reward tracks.
export const seasonBadges=[
 {name:'初芽',icon:'seed',need:300},
 {name:'晨露',icon:'dew',need:1000},
 {name:'流萤',icon:'firefly',need:2400},
 {name:'金穗',icon:'grain',need:5500},
 {name:'星芒',icon:'star',need:10000},
 {name:'森冠',icon:'crown',need:13000}
] as const
const badgeXpCap=seasonBadges.at(-1)!.need
const eventTokens=()=>Object.fromEntries(eventDefinitions.map(e=>[e.id,0])) as Record<EventId,number>
const eventItems=()=>Object.fromEntries(eventDefinitions.map(e=>[e.id,[0,0,0]])) as Record<EventId,number[]>
const eventProgress=()=>Object.fromEntries(eventDefinitions.map(e=>[e.id,0])) as Record<EventId,number>
// Regular feeding uses compost. The separate moon fertilizer item still
// offers an immediate harvest, including on old saves with no care record.
export const careTools=['water','feed','spray'] as const
export type CareTool=typeof careTools[number]
export const careBoost={water:10,feed:15,spray:5} as const
type PlantCare=Record<CareTool,boolean>
export interface Plant{crop:number;time:number;care?:PlantCare}
export function fresh(){
 const levels=guards.map((_,i):number=>i<6?1:0)
 return {guardSkins:createGuardSkins(levels),v:SAVE_VERSION,baseLevels:createBaseLevels(),relicState:createRelicState(),
 worldStars:Array<number>(mainLevels.length).fill(0),unlockedAchievements:[] as string[],
 prismStones:0,parts:emptyParts(),advancementRanks:guards.map(()=>0),
 coins:420,gems:35,teamSlots:startingTeam.length,team:[...startingTeam],
 levels,talents:guards.map(()=>0),equipment:guards.map(()=>-1),
 bag:goods.map((_,i)=>startingItems[i]??0),relics:[1,0,0,0],stars:Array<number>(48).fill(0),
 gardenLevel:0,plots:emptyPlots(gardenTiers[0].plots),
 seen:[] as number[],claims:[] as string[],cleared:[] as string[],
 records:{} as Record<string,number>,lastRun:'',runs:[] as string[],
 kills:0,wins:0,harvest:0,placed:0,best:0,tutorial:true,
 season:calendar().season,xp:0,pass:false,seasonAlbum:{} as Record<string,number>,
 day:'',daily:[0,0,0],week:0,weekly:[0,0,0],
 eventTokens:eventTokens(),eventEarned:eventTokens(),eventItems:eventItems(),eventBadges:[] as string[],eventGuards:[] as number[],eventProgress:eventProgress(),activeEvent:'' as EventId|'',
 settings:{music:.28,sound:.62,effects:true,guide:true}}
}
export type Profile=ReturnType<typeof fresh>
export function badgeProgress(p:Profile,season=p.season){
 const points=p.seasonAlbum[season]??0
 const earned=seasonBadges.filter(b=>points>=b.need)
 return {points,earned,next:seasonBadges.at(earned.length)}
}
export function newBadgeNames(p:Profile,before:number){
 const points=p.seasonAlbum[p.season]??0
 return seasonBadges.filter(b=>before<b.need&&points>=b.need).map(b=>b.name)
}
export function seasonGain(p:Profile,value:number){
 const xp=Math.min(Math.max(0,passXpCap-p.xp),Math.max(0,value))
 const remaining=badgeXpCap-(p.seasonAlbum[p.season]??0)
 return {xp,badgeXp:Math.min(remaining,Math.max(0,value-xp))}
}
function addSeasonXp(p:Profile,value:number){
 const gain=seasonGain(p,value)
 p.xp+=gain.xp
 // One monthly total is also the permanent collection record. A reward
 // crossing a threshold can unlock several badges without a second claim.
 const before=p.seasonAlbum[p.season]??0
 if(gain.badgeXp)p.seasonAlbum[p.season]=before+gain.badgeXp
 return {...gain,newBadges:gain.badgeXp?newBadgeNames(p,before):[]}
}
export function rollover(p:Profile,date=new Date()){
 const c=calendar(date)
 if(p.day!==c.day){p.day=c.day;p.daily=[0,0,0]}
 if(p.week!==c.week){p.week=c.week;p.weekly=[0,0,0]}
 if(p.season!==c.season){p.season=c.season;p.xp=0;p.pass=false}
 return p
}
function validInt(x:unknown,max=100000000,min=0){return typeof x==='number'&&Number.isSafeInteger(x)&&x>=min&&x<=max}
// Levels are independent of the inventory limit. Zero denotes an unrecruited guard.
function validGuardLevel(level:number){return Number.isSafeInteger(level)&&level>=0}
function recruited(p:Profile,id:number){
 return validInt(id,guards.length-1)&&validGuardLevel(p.levels[id])&&p.levels[id]>0
}
function validTeam(p:Profile){
 return validInt(p.teamSlots,maxTeamSlots,startingTeam.length)&&p.team.length===p.teamSlots&&
  new Set(p.team).size===p.teamSlots&&p.team.every(id=>recruited(p,id))
}
export function decode(raw:string){
 const x=JSON.parse(raw)
 if(!x||!validInt(x.v,SAVE_VERSION,1)||!Array.isArray(x.levels)||!Array.isArray(x.stars))throw Error('存档版本或格式不符')
 const p=fresh()
 const invalid=()=>{throw Error('存档数据不完整或已损坏')}
 // Older saves always had six slots. Only v1 could omit the lineup.
 // Keep a separate capacity so a truncated team cannot erase paid slots.
 if(x.v<9){
  x.teamSlots=6
  if(x.v===1&&x.team===undefined)x.team=[0,1,2,3,4,5]
 }
 if(!validInt(x.teamSlots,maxTeamSlots,startingTeam.length))invalid()
 p.team=Array(x.teamSlots)
 // Before v8 only the starter row existed. Check the paid tier separately
 // so a truncated garden cannot pass as a smaller, valid purchase.
 if(x.v<8&&x.gardenLevel===undefined)x.gardenLevel=0
 if(!validInt(x.gardenLevel,x.v<8?0:gardenTiers.length-1))invalid()
 if(x.gardenLevel)p.plots=emptyPlots(gardenTiers[x.gardenLevel].plots)
 // Only the exact pre-v5 bag is eligible for padding. A short v5 bag is corrupt.
 if(x.v<5&&Array.isArray(x.bag)&&x.bag.length===3)x.bag=x.bag.concat(p.bag.slice(3))
 // Only expand known historical rosters. Never interpret a truncated
 // current save as an older roster, or shift the festival IDs (12–19).
 const legacySize=x.levels.length
 if(x.v<3&&legacySize===12||x.v<7&&legacySize===20){
  for(const key of ['levels','talents','equipment','advancementRanks'] as const){
   if(x[key]===undefined&&(x.v===1||key==='advancementRanks'&&x.v<4))continue
   if(key==='advancementRanks'&&x.v<4&&x[key]?.length===guards.length)continue
   if(!Array.isArray(x[key])||x[key].length!==legacySize)invalid()
   x[key]=x[key].concat(p[key].slice(legacySize))
  }
  for(const slots of [x.guardSkins?.equipped,x.relicState?.equipment]){
   if(Array.isArray(slots)&&slots.length===legacySize)slots.push(...Array(guards.length-legacySize).fill(null))
  }
 }
 const optionalFields=new Set(['baseLevels','relicState','worldStars','unlockedAchievements','eventEarned','eventTokens','eventItems','eventBadges','eventGuards','eventProgress','activeEvent','seasonAlbum'])
 if(x.v<6)optionalFields.add('guardSkins')
 // v1–v3 have no advancement inventory. A missing v4 field signals
 // truncation and must not silently erase already earned materials.
 if(x.v<4)for(const key of ['parts','prismStones','advancementRanks'])optionalFields.add(key)
 for(const key of Object.keys(p) as (keyof Profile)[]){
 if(x[key]===undefined&&(x.v===1||optionalFields.has(key)))continue
 const value=x[key], def=p[key]
 if(typeof value!==typeof def||value===null)invalid()
 if(typeof def==='number'&&!validInt(value))invalid()
 if(typeof def==='string'&&value.length>160)invalid()
 if(Array.isArray(def)&&(!Array.isArray(value)||value.length>100000||def.length&&value.length!==def.length))invalid()
 Object.assign(p,{[key]:value})
 }
 p.v=SAVE_VERSION
 const monthKey=/^\d{4}-(0[1-9]|1[0-2])$/
 if(p.season&&!monthKey.test(p.season)||p.xp>passXpCap)invalid()
 if(Array.isArray(p.seasonAlbum)||Object.entries(p.seasonAlbum).some(([month,points])=>!monthKey.test(month)||!validInt(points,badgeXpCap)))invalid()
 if(!p.levels.every(validGuardLevel))invalid()
 const arrays:[number[],number,number?][]=[[p.advancementRanks,MAX_ADVANCEMENT],[p.talents,2],[p.equipment,3,-1],[p.seen,allMonsters.length-1],[p.stars,3],[p.worldStars,3],[p.daily,1e8],[p.weekly,1e8],[p.relics,1e8],[p.bag,itemLimit]]
 for(const [a,max,min] of arrays)if(a.some(v=>!validInt(v,max,min)))invalid()
 p.parts=readParts(p.parts)
 if(p.advancementRanks.some((rank,id)=>rank>0&&!p.levels[id]))invalid()
 p.baseLevels=readBaseLevels(p.baseLevels)
 // v1/v2 already deducted equipped copies from the bag. Import exactly once.
 setRelicState(p,x.v<3||x.relicState===undefined?createRelicState(p):readRelicState(x.relicState))
 const ids=new Set(achievementDefinitions.map(a=>a.id))
 if(p.unlockedAchievements.some(id=>!ids.has(id)))invalid()
 p.unlockedAchievements=[...new Set(p.unlockedAchievements)]
 if(p.seen.some(id=>allMonsters[id]?.id!==id))invalid()
 p.seen=[...new Set(p.seen)]
 if(!validTeam(p))invalid()
 for(const plant of p.plots){
  if(plant===null)continue
  if(!validInt(plant.crop,crops.length-1)||!validInt(plant.time,1e14))invalid()
  const care=plant.care
  if(care!==undefined&&(!care||Object.keys(care).length!==careTools.length||
   careTools.some(tool=>typeof care[tool]!=='boolean')))invalid()
 }
 if([...p.claims,...p.cleared,...p.runs].some(t=>typeof t!=='string'||t.length>160))invalid()
 if(!p.eventTokens||eventDefinitions.some(e=>!validInt(p.eventTokens[e.id],1e8)))invalid()
 if(!p.eventItems||eventDefinitions.some(e=>!Array.isArray(p.eventItems[e.id])||p.eventItems[e.id].length!==3||p.eventItems[e.id].some(v=>!validInt(v,1e8))))invalid()
 if(!Array.isArray(p.eventBadges)||p.eventBadges.some(v=>typeof v!=='string'||!eventDefinitions.some(e=>e.badge===v)))invalid()
 if(!Array.isArray(p.eventGuards)||p.eventGuards.some(v=>!validInt(v,guards.length-1)||!guards[v].event))invalid()
 if(!p.eventProgress||eventDefinitions.some(e=>!validInt(p.eventProgress[e.id],1e8)))invalid()
 if(p.activeEvent!==''&&!eventDefinitions.some(e=>e.id===p.activeEvent))invalid()
 for(const e of eventDefinitions){
  // Grandfather guards bought with coins before recruitment was gated.
  if(p.levels[e.guard]&&!p.eventGuards.includes(e.guard))p.eventGuards.push(e.guard)
  if(p.eventGuards.includes(e.guard))p.levels[e.guard]=Math.max(1,p.levels[e.guard])
  if(x.eventEarned===undefined){
   // Old inventories contain one free first-clear item and one per task.
   const spent=eventTasks(p,e).reduce((sum,t,i)=>{
    const free=Number(i===0&&p.cleared.includes('event-'+e.id))+Number(p.claims.includes(t.id))
    return sum+eventPrices[i]*Math.max(0,p.eventItems[e.id][i]-free)
   },0)
   p.eventEarned[e.id]=Math.min(1e8,p.eventTokens[e.id]+spent)
  }
  if(!validInt(p.eventEarned[e.id]))invalid()
  p.eventEarned[e.id]=Math.max(p.eventEarned[e.id],p.eventTokens[e.id])
 }
 // Reconcile festival recruits before granting missing level rewards.
 if(x.guardSkins===undefined)p.guardSkins=createGuardSkins(p.levels)
 else{
  if(!validGuardSkins(p))invalid()
  guards.forEach((_,id)=>unlockGuardSkins(p,id))
 }
 if(x.v<6){
  // Import purchases once. Only guards previously showing the old colour
  // inherit it. A later recruit or a reset always starts in original colours.
  const {skins=[],skin=0}=x
  const max=guardColors.length-1
  if(!Array.isArray(skins)||skins.length>100000||skins.some(i=>!validInt(i,max,1))||
     !validInt(skin,max)||skin!==0&&!skins.includes(skin))invalid()
  const {unlocked,equipped}=p.guardSkins
  for(const i of skins){
   const id=guardColors[i].id
   if(id&&!unlocked.includes(id))unlocked.push(id)
  }
  if(skin)equipped.forEach((id,i)=>{
   if(id===null&&p.levels[i])equipped[i]=guardColors[skin].id
  })
 }
 const s=p.settings
 if([s.music,s.sound].some(n=>!Number.isFinite(n)||n<0||n>1)||[s.guide,s.effects].some(b=>typeof b!=='boolean'))invalid()
 if(Array.isArray(p.records)||Object.entries(p.records).some(([k,v])=>!worldRecordKeys.has(k)&&!/^(?:(?:story|daily|weekly|season|endless|event)-[\w-]+|(?:elite|abyss)-(?:[0-9]|[1-3][0-9]|4[0-7]))$/.test(k)||!validInt(v)))invalid()
 syncAchievements(p)
 return p
}
export class SaveConflict extends Error {}
export function save(p:Profile,storage:Storage=localStorage,expected?:string|null){
 const data=JSON.stringify(p)
 decode(data) // Never rotate a known-good backup for an unreadable new record.
 const old=storage.getItem(KEY)
 if(data===old)return data
 if(expected!==undefined&&expected!==old)throw new SaveConflict('另一页面已更改存档')
 if(old){
 let valid=true
 try{decode(old)}catch{valid=false}
 if(valid)storage.setItem(BACKUP,old)
 }
 storage.setItem(KEY,data)
 return data
}
export function load(storage?:Storage){
 let warning=''
 for(const key of [KEY,BACKUP]){
 try{
 const raw=(storage||localStorage).getItem(key)
 if(raw)return {profile:rollover(decode(raw)),warning:key===BACKUP?'已从上一份备份恢复进度':''}
 }catch{warning='无法读取记录，暂用新档，请检查浏览器存储'}
 }
 return {profile:rollover(fresh()),warning}
}
// Keep the exact record we opened, including a corrupt primary when we
// recovered from backup. Reject a stale writer before rotating either copy.
export function openProfile(storage?:Storage){
 let snapshot:string|null=null
 try{snapshot=(storage??localStorage).getItem(KEY)}catch{ /* load reports the error */ }
 return {...load(storage),write(p:Profile){snapshot=save(p,storage,snapshot)}}
}

export type Result={run:string;level:Level;won:boolean;wave:number;kills:number;placed:number;hp:number;seen:number[];time:number;escaped:number;bossKills?:number;mastered?:boolean}
export const masteryBonus=20
function earnTokens(p:Profile,id:EventId,amount:number){
 p.eventEarned[id]=Math.max(p.eventEarned[id],p.eventTokens[id])+amount
 p.eventTokens[id]+=amount
}
export const victoryCoins={base:65,firstBonus:110} as const
export const victoryGems={first:12,repeat:2} as const
export const repeatGemChance={
 story:0,elite:.10,abyss:.15,event:.60,
 daily:.10,weekly:.10,season:.10,special:.10,rush:.10,endless:0,
} as const satisfies Record<Mode,number>
export const challengeBonus={
 elite:{coins:120,gems:6},
 abyss:{coins:240,gems:12}
} as const
function battleGems({level:{mode},won,kills}:Result,first:boolean,random:()=>number){
 // Endless has no final wave. All other kill and difficulty gems require a first clear.
 if(mode==='endless')return Math.floor(kills/120)
 if(!won)return 0
 if(first)return victoryGems.first+Math.floor(kills/120)+(isChallenge(mode)?challengeBonus[mode].gems:0)
 const chance=repeatGemChance[mode]
 return chance>0&&random()<chance?victoryGems.repeat:0
}
export function settle(p:Profile,r:Result,random=Math.random){
 if(p.runs.includes(r.run))return null
 p.lastRun=r.run;p.runs.push(r.run)
 const {level:l,won,kills,wave}=r
 const before=guildState(p)
 const bonuses=squadBonuses(p).team
 const endless=l.mode==='endless'
 const first=won&&!p.cleared.includes(l.key)
 const stars=won?1+Number(r.hp>=4)+Number(!r.escaped):0
 const score=Math.max(0,Math.floor(kills*50+wave*250+r.hp*150+(won?Math.max(0,5000-r.time*10):0)))
 const bonus=won&&isChallenge(l.mode)?challengeBonus[l.mode]:undefined
 const eventReward=l.mode==='event'?eventDefinitions.find(e=>e.id===l.event):undefined
 const mastery=!!(eventReward&&won&&r.mastered&&!p.claims.includes(masteryKey(eventReward.id)))
 const {coins,gems,xp,tokens}=applyResourceBonuses({
  coins:(won?victoryCoins.base:0)+(first?victoryCoins.firstBonus:0)+Math.floor(kills*.9)+(bonus?.coins??0),
  gems:battleGems(r,first,random),
  xp:(won?65:0)+kills,won,first,
  tokens:eventReward&&won?(first?80:12)+Math.floor(kills/10)+(mastery?masteryBonus:0):0,
 },bonuses)
 if(first)p.cleared.push(l.key)
 if(l.mode==='story'){
  const progress=l.world?p.worldStars:p.stars
  progress[l.index]=Math.max(stars,progress[l.index])
 }
 if(endless&&!l.event)p.best=Math.max(p.best,wave)
 if(won||endless)p.records[l.key]=Math.max(score,p.records[l.key]||0)
 let unlocked=false
 if(eventReward&&won){
   p.eventProgress[eventReward.id]=Math.max(p.eventProgress[eventReward.id],stars)
   if(mastery)p.claims.push(masteryKey(eventReward.id))
   earnTokens(p,eventReward.id,tokens)
   p.eventItems[eventReward.id][0]+=first?1:0
   if(first&&!p.eventBadges.includes(eventReward.badge))p.eventBadges.push(eventReward.badge)
   if(first&&!p.eventGuards.includes(eventReward.guard)){unlocked=true;p.eventGuards.push(eventReward.guard);p.levels[eventReward.guard]=Math.max(1,p.levels[eventReward.guard]);unlockGuardSkins(p,eventReward.guard)}
 }
 p.wins+=+won;p.kills+=kills;p.placed+=r.placed;p.coins+=coins;p.gems+=gems
 const materials=grantAdvancementDrops(p,r)
 const experience=addSeasonXp(p,xp)
 p.seen=[...new Set([...p.seen,...r.seen])];p.tutorial=false
 for(const period of [p.daily,p.weekly]){period[0]+=kills;period[1]+=+won;period[2]+=r.placed}
 // Guild progress is a projection of daily/weekly counters and durable
 // receipts. A second counter here would diverge at midnight or on replay.
 const after=guildState(p)
 const guildTasks=after.tasks.filter((t,i)=>t.ready&&!before.tasks[i].ready).map(t=>t.name)
 const newAchievements=syncAchievements(p,after)
 return {coins,gems,...materials,...experience,guildTasks,newAchievements,stars,score,first,tokens,unlocked,mastery,event:eventReward?.id}
}
export type Reward=NonNullable<ReturnType<typeof settle>>
export type EventTask={id:string;event:EventId;name:string;value:number;need:number;tokens:number;item:number}
export function eventTasks(p:Profile,event:EventDefinition):EventTask[]{
 const progress=p.eventProgress[event.id]||0, token=Math.max(p.eventEarned[event.id],p.eventTokens[event.id])
 return [
  {id:'event/'+event.id+'/play',event:event.id,name:'通关活动战场',value:Number(progress>0),need:1,tokens:25,item:0},
  {id:'event/'+event.id+'/stars',event:event.id,name:'取得活动星章',value:progress,need:3,tokens:40,item:1},
  {id:'event/'+event.id+'/token',event:event.id,name:'收集主题货币',value:token,need:100,tokens:60,item:2}
 ]
}
export function claimEventTask(p:Profile,event:EventDefinition,id:string){
 const t=eventTasks(p,event).find(x=>x.id===id)
 if(!t||t.value<t.need||p.claims.includes(id))return false
 earnTokens(p,event.id,t.tokens);p.eventItems[event.id][t.item]++;p.claims.push(id);return true
}
export type Task={id:string;name:string;value:number;need:number;coins:number;gems:number}
export function tasks(p:Profile,type:number):Task[]{
 const mk=(name:string,value:number,need:number,coins:number,gems:number,i:number)=>({name,value,need,coins,gems,id:['day'+p.day,'week'+p.week,'award'][type]+'-'+i})
 if(type<2)return ['击退潮群','战斗胜利','部署守卫'].map((name,i)=>mk(name,(type?p.weekly:p.daily)[i],(type?[250,6,42]:[30,1,6])[i],type?180:55,type?12:3,i))
 const entries:[string,number,number[]][]=[['累计击退',p.kills,[10,200,1000,5000,20000]],['星章收集',[...p.stars,...p.worldStars].reduce((a,b)=>a+b),[1,12,36,72,144]],['物种发现',p.seen.length,[5,50,150,240,300]],['温室收获',p.harvest,[1,10,50,150,365]],['深渊波次',p.best,[3,5,10,20,40]],['守卫集结',p.levels.filter(Boolean).length,[7,8,9,10,12]]]
 return entries.flatMap(([name,value,tiers],i)=>tiers.map((need,j)=>mk(name+' · '+['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ'][j],value,need,80+j*50,5+j*3,i*5+j)))
}
export function claim(p:Profile,type:number,id:string){
 const t=tasks(p,type).find(t=>t.id===id)
 if(!t||t.value<t.need||p.claims.includes(id))return false
 p.coins+=t.coins;p.gems+=t.gems;p.claims.push(id);addSeasonXp(p,taskXp);return true
}
export function claimPass(p:Profile,tier:number){
 const id='pass'+p.season+'-'+tier
 if(!validInt(tier,passLevels,1)||p.xp<tier*tierXp||p.claims.includes(id))return false
 p.coins+=100;p.gems+=5;p.claims.push(id);return true
}
export function purchaseRelic(p:Profile,id:RelicId){
 const order=buyRelic(p.relicState,id,p,squadBonuses(p).team)
 if(!order)return false
 setRelicState(p,order.state)
 p.coins=order.coins
 p.gems=order.gems
 return true
}
export function buy(p:Profile,type:'relic'|'item',i:number){
 if(type==='relic'){
  return validInt(i,relics.length-1)&&purchaseRelic(p,designs[i].id)
 }
 if(type!=='item'||!validInt(i,goods.length-1)||!validInt(p.bag[i],itemLimit-1))return false
 const cost=goods[i].price
 if(p.coins<cost)return false
 p.coins-=cost;p.bag[i]++;return true
}
export function buyEvent(p:Profile,event:EventDefinition,i:number){
 if(!validInt(i,2)||!eventDefinitions.some(e=>e.id===event.id))return false
 const price=eventPrices[i]
 if((p.eventTokens[event.id]||0)<price)return false
 p.eventEarned[event.id]=Math.max(p.eventEarned[event.id],p.eventTokens[event.id])
 p.eventTokens[event.id]-=price;p.eventItems[event.id][i]++;return true
}
export function equip(p:Profile,g:number,i:number){
 if(!p.levels[g]||!validInt(i,3,-1))return false
 const state=equipRelic(p.relicState,g,i<0?null:designs[i].id)
 if(!state)return false
 setRelicState(p,state)
 return true
}
export const GEM_UPGRADE_LEVEL=15
export function upgradeCost(level:number){
 if(level===0)return 300
 if(level<GEM_UPGRADE_LEVEL)return 70*level
 // Start at 5, 6, 7… gems. Taper the slope so even very late upgrades
 // stay within the wallet's capacity without capping the level.
 return 5+Math.round(10_000*Math.log1p((level-GEM_UPGRADE_LEVEL)/10_000))
}
export function previewUpgrade(p:Profile,id:number){
 if(!validInt(id,guards.length-1))return null
 const level=p.levels[id]
 if(!validGuardLevel(level)||!Number.isSafeInteger(level+1))return null
 const currency:'coins'|'gems'=level<GEM_UPGRADE_LEVEL?'coins':'gems'
 const cost=upgradeCost(level),stock=p[currency]
 const requiresClear=!level&&!!guards[id].event
 const missing=Math.max(0,cost-stock)
 return {level,nextLevel:level+1,currency,cost,missing,requiresClear,
  canUpgrade:!requiresClear&&validInt(stock)&&missing===0}
}
export function upgrade(p:Profile,id:number,expectedLevel?:number){
 const offer=previewUpgrade(p,id)
 // A stale coin offer must never spend gems after crossing level 15.
 if(!offer?.canUpgrade||expectedLevel!==undefined&&offer.level!==expectedLevel)return false
 p[offer.currency]-=offer.cost
 p.levels[id]=offer.nextLevel
 unlockGuardSkins(p,id)
 return true
}

function canJoinTeam(p:Profile,id:number){
 return recruited(p,id)&&!p.team.includes(id)
}

export function replaceTeamGuard(p:Profile,index:number,id:number){
 if(!validTeam(p)||!validInt(index,p.teamSlots-1)||!canJoinTeam(p,id))return false
 p.team[index]=id
 return true
}

export function previewTeamSlot(p:Profile){
 if(!validTeam(p)||p.teamSlots===maxTeamSlots||!validInt(p.gems))return null
 const index=p.teamSlots,cost=teamSlotCosts[index]
 return {index,cost,missing:Math.max(0,cost-p.gems)}
}

// Bind the price and the new guard to the displayed slot in one transaction.
export function buyTeamSlot(p:Profile,index:number,id:number){
 const offer=previewTeamSlot(p)
 if(!offer||offer.index!==index||offer.missing||!canJoinTeam(p,id))return false
 p.gems-=offer.cost
 p.team.push(id)
 p.teamSlots++
 return true
}

// A first story clear covers the unlock and rank one.
export const talentCosts={unlock:8,switch:2} as const
export function previewTalent(p:Profile,id:number,talent:number){
 if(!validInt(id,guards.length-1)||!validInt(talent,2,1))return null
 const current=p.talents[id],level=p.levels[id]
 if(!validInt(current,2)||!validGuardLevel(level))return null
 const active=current===talent
 const cost=active?0:current?talentCosts.switch:talentCosts.unlock
 const reason=!level?'请先招募守卫':level<2?'需达到 2 级':active?'已激活':
  !validInt(p.gems)?'库存无效':p.gems<cost?'晶石不足':''
 return {current,active,cost,reason,canActivate:!reason}
}

export function setTalent(p:Profile,id:number,talent:number,expectedTalent?:number){
 const preview=previewTalent(p,id,talent)
 if(!preview?.canActivate||expectedTalent!==undefined&&preview.current!==expectedTalent)return false
 p.gems-=preview.cost
 p.talents[id]=talent
 return true
}

export function previewPlotExpansion(p:Profile){
 const level=p.gardenLevel
 if(!validInt(level,gardenTiers.length-2)||!validInt(p.gems))return null
 const from=gardenTiers[level].plots
 if(p.plots.length!==from)return null
 const {plots:to,cost}=gardenTiers[level+1]
 return {from,to,cost,missing:Math.max(0,cost-p.gems)}
}

// Bind the purchase to the capacity shown at confirmation. A second click
// on an old offer must never purchase the next, more expensive row.
export function buyPlotExpansion(p:Profile,expectedPlots:number){
 const offer=previewPlotExpansion(p)
 if(!offer||offer.from!==expectedPlots||offer.missing)return false
 p.gems-=offer.cost
 p.plots.push(...emptyPlots(offer.to-offer.from))
 p.gardenLevel++
 return true
}

export function cropSeconds(p:Profile,index:number){
 return growthTime(crops[index].time,squadBonuses(p).team)
}
export function cropProgress(plant:Plant,seconds:number,now:number){
 const duration=seconds*1000
 const boost=careTools.reduce((sum,tool)=>sum+(plant.care?.[tool]?careBoost[tool]:0),0)
 const elapsed=now-plant.time+(now>=plant.time?Math.round(duration*boost/100):0)
 const progress=clamp(elapsed/duration,0,1)
 const remaining=Math.max(0,Math.ceil((duration-elapsed)/1000))
 const stage=progress===1?'ripe':progress<1/3?'seedling':'growing'
 return {progress,remaining,stage} as const
}

// Replay the same needs offline and on every reload without ticking the save.
// Rotate the first request across beds sown together. Later requests arrive
// independently, so leaving one unanswered never blocks the other tools.
export function cropCare(plant:Plant,slot:number,seconds:number,now:number){
 const growth=cropProgress(plant,seconds,now)
 const random=rng(plant.time^Math.imul(plant.crop+1,0x9e3779b1))
 const first=(Math.floor(random()*3)+slot)%3
 const second=(first+(random()<.5?1:2))%3
 const order=[careTools[first],careTools[second],careTools[3-first-second]]
 const age=now-plant.time
 const due=[0,Math.round(12000+random()*12000),Math.round(seconds*1000*(.35+random()*.2))]
 const pending=order.filter((tool,i)=>age>=due[i]&&!plant.care?.[tool])
 // Pests eat the extra fruit. Unattended beds retain their original offline
 // yield and duration, even for crops with only one unit of base produce.
 const infested=pending.includes('spray')
 const base=crops[plant.crop].amount
 const bonus=plant.care?.feed&&!infested?Math.ceil(base/4):0
 return {...growth,needs:growth.remaining?pending:[],infested,amount:base+bonus}
}

export function previewSowing(p:Profile,index:number){
 if(!validInt(index,crops.length-1)||!validInt(p.coins))return null
 const {seedCost}=crops[index]
 const empty=p.plots.filter(plant=>!plant).length
 const count=Math.min(empty,Math.floor(p.coins/seedCost))
 return {empty,count,cost:count*seedCost,missing:Math.max(0,seedCost-p.coins)}
}

export function cropStock(p:Profile,resource:CropResource){
 const target=cropResources[resource]
 if('slot' in target)return p.bag[target.slot]
 if('part' in target)return p.parts[target.part]
 return p[target.currency]
}

// Each yield has distinct destinations. Check every one before consuming
// fertilizer, removing the plant or crediting either half of a mixed harvest.
export function canStoreCrop(p:Profile,index:number,amount:number){
 return validInt(p.harvest,itemLimit-1)&&cropDrops(index,amount).every(drop=>
  validInt(cropStock(p,drop.resource),itemLimit-drop.amount))
}

export function grow(p:Profile,slot:number,crop:number,now=Date.now(),fertilize=false){
 if(!validInt(slot,p.plots.length-1)||!validInt(crop,crops.length-1)||!validInt(now,1e14))return false
 const plant=p.plots[slot]
 if(!plant){
  const {seedCost}=crops[crop]
  if(fertilize||!validInt(p.coins,itemLimit,seedCost))return false
  p.coins-=seedCost
  p.plots[slot]={crop,time:now}
  return true
 }
 const {remaining,amount}=cropCare(plant,slot,cropSeconds(p,plant.crop),now)
 if(now<plant.time||remaining&&(!fertilize||!validInt(p.bag[2],itemLimit,1)))return false
 if(!canStoreCrop(p,plant.crop,amount))return false
 if(remaining)p.bag[2]--
 for(const drop of cropDrops(plant.crop,amount)){
  const target=cropResources[drop.resource]
  if('slot' in target)p.bag[target.slot]+=drop.amount
  else if('part' in target)p.parts[target.part]+=drop.amount
  else p[target.currency]+=drop.amount
 }
 p.plots[slot]=null;p.harvest++;addSeasonXp(p,harvestXp);return true
}
export type GardenAction=
 |{type:'sow';crop:number;slot?:number}
 |{type:'harvest';slot?:number}
 |{type:CareTool|'fertilize';slot:number}

// A batch shares a timestamp and a save. Never toggle a bed into the opposite
// action, even if its contents changed since the last UI update.
export function tendPlots(p:Profile,action:GardenAction,now=Date.now()){
 const changed:number[]=[]
 if(!validInt(now,1e14))return changed
 p.plots.forEach((plant,slot)=>{
  if(action.slot!==undefined&&slot!==action.slot)return
  if(action.type==='sow'){
   if(!plant&&grow(p,slot,action.crop,now))changed.push(slot)
  }else if(plant){
   const tool=action.type
   if(tool==='harvest'||tool==='fertilize'&&action.slot===slot){
    if(grow(p,slot,plant.crop,now,tool==='fertilize'))changed.push(slot)
   }else if(tool!=='fertilize'&&action.slot===slot){
    const bed=cropCare(plant,slot,cropSeconds(p,plant.crop),now)
    if(!bed.needs.includes(tool))return
    plant.care??={water:false,feed:false,spray:false}
    plant.care[tool]=true
    changed.push(slot)
   }
  }
 })
 return changed
}
export function guardBonuses(p:Profile,i:number,squad=squadBonuses(p)):Bonuses{
 // Bench previews also include the wearer's own item, never its team aura.
 const slot=p.team.indexOf(i)
 const worn=p.relicState.equipment[i]
 const legacy=designs[p.equipment[i]]
 if(slot>=0&&(!legacy||legacy.id===worn))return squad.slots[slot]
 const item=legacy??(worn?relicById(worn):undefined)
 return item?.scope==='wearer'?combineBonuses(squad.team,item.effects):squad.team
}
export function stats(p:Profile,i:number,bonuses=guardBonuses(p,i),rank=p.advancementRanks[i],level=p.levels[i]){
 const g=guards[i],t=p.talents[i],lv=clamp(level-1,0,GEM_UPGRADE_LEVEL-1)
 const growth=advancementEffects(i,rank)
 const result=applyGuardBonuses({
  hp:g.hp*(1+lv*.085)*(t===2?1.4:1)*(1+growth.health/100),
  atk:g.atk*(1+lv*.075)*(t===1?1.15:1)*(1+growth.attack/100),
  cd:g.cd/(t===1?1.08:1)/(1+growth.haste/100),cost:g.cost
 },combineBonuses(bonuses,{discount:growth.discount,armor:growth.armor,entryHeal:growth.entryHeal}))
 // Scale the fully equipped level-15 stats once, retaining fractional gains
 // in combat. At 40 extra levels the bonus is 7.5%, tending to 15% in total.
 const extra=Math.max(0,level-GEM_UPGRADE_LEVEL)
 const scale=1+.15*(extra/(extra+40))
 return {...result,hp:result.hp*scale,atk:result.atk*scale,passive:growth.passive,dew:growth.dew}
}

export function claimBonus(p:Profile,tier:number){
 const id='bonus'+p.season+'-'+tier
 if(!p.pass||!validInt(tier,passLevels,1)||p.xp<tier*tierXp||p.claims.includes(id))return false
 p.bag[(tier-1)%3]++;p.claims.push(id);return true
}


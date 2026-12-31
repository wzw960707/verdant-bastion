import {setImmediate as yieldToRunner} from 'node:timers/promises'
import {afterEach,describe,expect,test} from 'vitest'
import {BOARD_COLS,guards,mobId} from '../src/game/content'
import {advanceGuard} from '../src/game/advancement'
import {themeFor} from '../src/game/disaster'
import {Battle,MAX_EFFECTS,MAX_SHOTS,STEP} from '../src/game/battle'
import {evolutionIds,evolutions,type EvolutionId} from '../src/game/evolution'
import {campaign,makeLevel,makeWorldLevel,repeatResistance,waveScale,worldCampaign} from '../src/game/levels'
import {badgeProgress,buy,claim,equip,fresh,grow,harvestXp,rollover,settle,setTalent,tasks,upgrade,type Profile} from '../src/game/profile'
import {pickBoon,castMeteor,fullSquad,squadFor} from './battleActions'

// Each case simulates hundreds of thousands of fixed steps synchronously.
// Let the worker process pending result acknowledgements between cases.
afterEach(async()=>{await yieldToRunner()})

const positions:[number,number][]=[
 [0,0],[0,1],[0,2],[0,3],[0,4],[1,2],[1,0],[1,1],[1,3],[1,4],
 [2,2],[2,0],[2,1],[2,3],[2,4]
]

// Keep all five elements for evolution and pursuit. Lead with a matching
// attacker instead of spending the initial budget on off-theme bows.
const byChapter=[[0,1,3,4,5],[5,1,0,3,4],[3,1,0,4,5],[4,1,3,0,5],[0,1,5,4,3],[5,1,3,4,0]]
// World chapters use different affinities. The sixth column intercepts
// archers and artillery while the bell funds rear damage and evolution.
const worldFormations=[[0,1,3,5,4,2],[3,1,5,4,0,2],[3,1,4,5,0,2],[5,1,4,3,0,2],[5,1,3,4,0,2],[5,1,3,4,0,2]]
const extendedPositions=positions.concat(Array.from({length:BOARD_COLS-3},(_,i)=>i+3)
 .flatMap(col=>[2,0,4,1,3].map((row):[number,number]=>[col,row])))

function deployNext(b:Battle,columns?:number[]){
 const order=columns?new Set(columns):[0,5,4,3].filter(id=>b.disaster.matches(id))
 for(const id of order){
  for(const [col,row] of columns?extendedPositions:positions){
   // Two chain casters on the second and fourth lanes cover all five.
   if(id===5&&col===0&&row%2===0&&(!b.at(0,1)||!b.at(0,3)))continue
   if(columns&&columns[col]!==id)continue
   if(!b.at(col,row)&&b.deploy(id,col,row)==='')return true
  }
 }
 return false
}

// An expendable trap belongs in the path of a visible enemy. Use the same
// placement and timing for all three branches, with no future wave lookup.
function deployMine(b:Battle){
 for(const e of b.enemies){
  // Skip near-dead enemies that may fall before the trap can arm.
  if(e.hidden||e.hp<e.max*.25)continue
  const col=Math.floor(e.x)-1,dx=e.x-(col+.5)
  if(col>=0&&col<BOARD_COLS&&dx>=.54&&dx<.95&&b.deploy(7,col,e.y)==='')return true
 }
 return false
}

function tryMeteor(b:Battle){
 if(b.level.goal===3||b.starCD>0||!b.enemies.length)return false
 castMeteor(b,b.enemies.reduce((a,z)=>a.x<=z.x?a:z))
 return true
}

type Controls={deployInterval:number;meteorInterval:number;columns?:number[];evolution?:EvolutionId;develop?:boolean}
const timings:Controls[]=[
 {deployInterval:.2,meteorInterval:20},
 {deployInterval:.8,meteorInterval:22}
]
/** A deliberately conservative player model that only uses the normal UI actions. */
function simulate(level:ReturnType<typeof makeLevel>,profile=fresh(),{deployInterval,meteorInterval,columns,evolution,develop}=timings[0]){
 const b=new Battle(level,profile)
 const guard=evolution===undefined?undefined:evolutions[evolution].guard
 // Preserve the mixed columns while exercising a route outside the formation.
 const extra=guard!==undefined&&columns&&!columns.includes(guard)
 // Give the later recruits a chance to charge before filling the field with chain lightning.
 const chargeEarly=guard!==undefined&&guard>=8
 const openingColumns=chargeEarly?columns?.slice(0,3):columns
 // A two-sided melee attack needs contact. Deploy closer to the
 // entrance than a ranged recruit, keeping the same central lane.
 const extraColumns=guard!==undefined&&['aura','blade','wall'].includes(guards[guard].role)?[8,7,6]:[6,5,4,3]
 // Hold enough for one replacement fox after the upgrade.
 // Preserve all earlier formations' budgets.
 const budget=chargeEarly&&evolution?125+evolutions[evolution].cost:260
 let nextDeploy=0,nextMeteor=0
 b.start()
 while(b.active&&b.time<900){
  if(b.time>=nextDeploy){
   let deployed=false
   if(extra&&b.build.total&&b.energy>=budget+b.cost(guard)&&!b.evolved&&!b.units.some(u=>u.id===guard&&!u.tree)){
    if(guard===7)deployed=deployMine(b)
    else for(const col of extraColumns)if(!b.deploy(guard,col,2)){deployed=true;break}
   }
   if(!deployed)deployNext(b,b.evolved?columns:openingColumns)
   if(develop&&b.build.total>=2&&b.energy>=240){
    const paths:EvolutionId[]=['thorn','nectar','bastion','sunfall','mist','arc']
    const u=b.units.find(a=>!a.tree&&!a.evolution)
    if(u&&b.evolve(u,paths[u.id]))throw Error('Cannot evolve '+u.id)
   }
   nextDeploy=b.time+deployInterval
   if(evolution&&!b.evolved&&b.energy>=budget&&b.build.total){
    const unit=b.units.find(u=>u.id===guard&&!u.tree&&u.y===2)??b.units.find(u=>u.id===guard&&!u.tree)
    if(unit){
     const error=b.evolve(unit,evolution)
     if(error)throw Error(level.key+' '+evolution+' '+error)
    }
   }
  }
  if(b.time>=nextMeteor&&tryMeteor(b))nextMeteor=b.time+meteorInterval
  b.advance(1/15);pickBoon(b)
 }
 return b
}

// Spend only earned currency in the progression runs. Spread upgrades across
// the squad and equip the free sun seal before buying additional relics.
function prepare(p:Profile){
 for(const id of p.team){
  if(p.equipment[id]>=0)continue
  const relic=id===1?1:id===2?2:0
  if(p.relics[relic]||buy(p,'relic',relic))equip(p,id,relic)
 }
 for(let lv=1;lv<10;lv++)for(const id of p.team){
  if(p.levels[id]===lv)upgrade(p,id)
 }
 for(const id of p.team)if(p.levels[id]>=2&&!p.talents[id])setTalent(p,id,1)
}

// Independent route probes use the same loadout at a given chapter depth.
function routeProfile(index:number,guard:number){
 const p=squadFor(guard)
 if(guard>=6){p.team[2]=guard;p.team[5]=5}
 const level=Math.min(10,1+Math.floor((index+1)/5))
 for(const id of p.team){
  p.levels[id]=level
  if(level>=2)p.talents[id]=1
  if(level>=3)p.equipment[id]=id===1?1:id===2?2:0
 }
 return p
}

const participation=[
 // Each pair of expectations covers skipping quests, then claiming all available quests.
 {name:'light',every:3,visits:1,capDays:[22,16],badges:[2,3],lastBadge:[28,28]},
 {name:'daily',every:1,visits:2,capDays:[8,6],badges:[5,6],lastBadge:[30,29]},
 {name:'frequent',every:1,visits:48,capDays:[5,4],badges:[6,6],lastBadge:[23,20]}
]

function activeEconomy(days:number,plan:typeof participation[number],collectTasks=false){
 const p=fresh(),crop=[0,0,1]
 const earned={garden:0,battles:0,tasks:0},applied={...earned}
 const badgeDays:number[]=[]
 let capDay:number|null=null
 // All three plots mature before the first visit. Use local calendar days
 // so a negative UTC offset cannot split January's pass across two months.
 crop.forEach((id,slot)=>grow(p,slot,id,new Date(2026,11,31,18).getTime()))
 for(let d=1;d<=days;d++){
  const date=new Date(2027,0,d)
  rollover(p,date)
  if((d-1)%plan.every)continue
  const beforeHarvest=p.harvest,beforeXp=p.xp
  for(let visit=0;visit<plan.visits;visit++){
   const now=date.getTime()+visit*86400000/plan.visits
   for(const [slot,id] of crop.entries())if(grow(p,slot,id,now))grow(p,slot,id,now)
  }
  earned.garden+=(p.harvest-beforeHarvest)*harvestXp
  applied.garden+=p.xp-beforeXp
  prepare(p)
  const level=campaign[p.wins]
  const battle=simulate(level,p,{...timings[0],columns:byChapter[level.chapter]})
  expect(battle.phase).toBe('won')
  const reward=settle(p,battle.result())!
  earned.battles+=65+battle.kills
  applied.battles+=reward.xp
  if(collectTasks){
   const before=p.xp
   for(const type of [0,1,2])for(const t of tasks(p,type)){
    if(claim(p,type,t.id))earned.tasks+=30
   }
   applied.tasks+=p.xp-before
  }
  if(p.xp===2000&&capDay===null)capDay=d
  const count=badgeProgress(p).earned.length
  while(badgeDays.length<count)badgeDays.push(d)
 }
 return {p,earned,applied,capDay,badgeDays}
}

describe('formation and progression balance',()=>{
 test('world pressure follows wave progress and stage depth, without changing tutorials or timed modes',()=>{
  for(const level of [campaign[4],worldCampaign[4],makeLevel('daily'),makeLevel('event'),makeLevel('rush'),makeLevel('special')]){
   expect(repeatResistance(level,level.waves.length-1)).toBe(0)
  }
  expect(waveScale(worldCampaign[4],9)).toBe(1)
  const mid=worldCampaign[99],last=worldCampaign.at(-1)!
  for(const level of [mid,last]){
   const final=level.waves.length-1
   expect(waveScale(level,0)).toBe(1)
   expect(repeatResistance(level,0)).toBe(0)
   expect(waveScale(level,final/2)).toBeLessThan(waveScale(level,final))
   expect(repeatResistance(level,final)).toBeGreaterThan(.8)
   expect(repeatResistance(level,final)).toBeLessThan(1)
  }
  expect(waveScale(mid,mid.waves.length-1)).toBeLessThan(waveScale(last,last.waves.length-1))
  const pressure=(mode:'story'|'elite'|'abyss')=>repeatResistance(makeWorldLevel(mode,mid.index),5)
  expect(pressure('story')).toBeLessThan(pressure('elite'))
  expect(pressure('elite')).toBeLessThan(pressure('abyss'))
 })

 test('switching elements clears repeat resistance while piercing only bypasses armour',()=>{
  const b=new Battle({...campaign[47],weather:0,mod:0,terrain:0,tiles:[]},fresh())
  b.enemies=[]
  b.wave=Math.floor(b.total/2)
  expect(b.deploy(0,0,0)).toBe('')
  expect(b.deploy(4,0,1)).toBe('')
  const [bow,ice]=b.units
  const target=b.spawn(mobId(0,0),0,6)
  const hit=(u=bow,piercing=false)=>{
   const before=target.hp
   b.strike(u,target,100,piercing)
   return before-target.hp
  }
  const resistance=.94*.875
  const forest=100*(1-resistance*.25)
  const relay=1.28*(1+resistance*.5)
  expect(hit()).toBeCloseTo(forest)
  expect(hit()).toBeCloseTo(forest*(1-resistance))
  expect(hit(bow,true)).toBeCloseTo(forest*(1-resistance)*.5)
  expect(hit(ice)).toBeCloseTo(100*relay)
  expect(hit()).toBeCloseTo(forest*relay)
  const counter=b.spawn(mobId(0,1),0,6)
  b.strike(bow,counter,100)
  expect(counter.max-counter.hp).toBeCloseTo(180)
  const before=counter.hp
  b.strike(bow,counter,100)
  expect(before-counter.hp).toBeCloseTo(180*(1-resistance))
 })

 test.each([4,5])('ranged family %i hits the front even if the rear guard was deployed first',family=>{
  for(const wallFirst of [true,false]){
   const b=new Battle({...campaign[1],weather:0,mod:0,tiles:[]},fresh())
   b.enemies=[]
   for(const id of wallFirst?[2,0]:[0,2])expect(b.deploy(id,id===2?3:1,0)).toBe('')
   const rear=b.at(1,0)!,front=b.at(3,0)!
   const enemy=b.spawn(mobId(family,0),0,3.7)
   enemy.timer=0
   b.start()
   b.advance(STEP)
   expect(front.max-front.hp).toBeCloseTo(enemy.attack)
   expect(rear.hp).toBe(rear.max)
   expect(b.recycle(3,0)).toBe('')
   enemy.timer=0
   b.advance(STEP)
   expect(rear.max-rear.hp).toBeCloseTo(enemy.attack)
  }
 })

 // Use all nine columns, favourable elements, real meteor centres and the
 // same boon policy as the mixed control. Sample at regular intervals.
 const sample=[...campaign.slice(24).filter((_,i)=>i%3===0),...worldCampaign.slice(80).filter((_,i)=>i%6===0)]
 test.each([0,3,4,5])('level-one guard %i cannot sweep matching mid/late maps alone',id=>{
  const maps=sample.filter(l=>themeFor(l).elements.includes(guards[id].el))
  const columns=Array<number>(BOARD_COLS).fill(id)
  const wins:string[]=[]
  for(const level of maps){
   const b=simulate(level,fresh(),{...timings[0],columns})
   expect(b.finished,level.key).toBe(true)
   expect(b.placed,level.key).toBeGreaterThan(0)
   if(b.phase==='won')wins.push(level.key)
  }
  console.info('single guard',{id,maps:maps.length,wins})
  expect(maps.length).toBeGreaterThanOrEqual(4)
  expect(wins.length,wins.join(', ')).toBeLessThanOrEqual(maps.length/4)
 },60000)

 test.each([3,8])('stacking fire guard %i fails even on previously favourable maps',id=>{
  const columns=Array<number>(BOARD_COLS).fill(id)
  for(const level of [campaign[16],campaign[19],campaign[24],worldCampaign[79]]){
   const b=simulate(level,squadFor(id),{...timings[0],columns})
   expect(b.placed,level.key).toBeGreaterThan(0)
   expect(b.phase,level.key).toBe('lost')
  }
 },15000)

 test('a mixed squad can earn its upgrades and advance through every world',async()=>{
  const p=fresh()
  for(const level of worldCampaign){
   if(level.index%10===0)await yieldToRunner()
   prepare(p)
   for(let rank=0;rank<5;rank++)for(const id of p.team){
    if(p.advancementRanks[id]===rank)advanceGuard(p,id)
   }
   const b=simulate(level,p,{...timings[1],columns:worldFormations[level.chapter],develop:true})
   expect(b.phase,level.key+' wave '+(b.wave+1)).toBe('won')
   expect(b.evolved,level.key).toBeGreaterThan(0)
   expect(settle(p,b.result())?.first,level.key).toBe(true)
  }
  expect(p.team.every(id=>p.advancementRanks[id]>0)).toBe(true)
  expect(p.team.every(id=>p.talents[id]===1)).toBe(true)
  expect(p.worldStars.every(Boolean)).toBe(true)
 },240000)
})

describe('measured campaign and event balance',()=>{
 test('automatic meteor casts use clickable centres on both sides of the board',()=>{
  for(const [x,col] of [[-.04,0],[.99,0],[1,1],[8.99,8],[9,8],[9.4,8]]){
   const b=new Battle(campaign[0],fresh())
   b.enemies=[]
   b.start()
   const target=b.spawn(b.level.boss,4,x)
   expect(tryMeteor(b)).toBe(true)
   expect(b.effects.find(e=>e.kind==='rain')).toMatchObject({x:col+.5,y:4})
   expect(target.hp).toBeLessThan(target.max)
  }
 })

 test.each(evolutionIds)('one %s evolution per stage in the mixed formation',evolution=>{
  const guard=evolutions[evolution].guard
  const runs=campaign.map(level=>simulate(level,routeProfile(level.index,guard),{...timings[0],columns:byChapter[level.chapter],evolution}))
  expect(runs).toHaveLength(48)
  console.info('evolution campaign',{evolution,ultimates:runs.reduce((n,b)=>n+b.ultimates,0),
   maxSeconds:Math.max(...runs.map(b=>b.time)).toFixed(1),
   averageSeconds:(runs.reduce((sum,b)=>sum+b.time,0)/runs.length).toFixed(1)})
  expect(runs.some(b=>b.ultimates>0),evolution+' never activated a finisher').toBe(true)
  for(const b of runs){
   expect(b.evolved,b.level.key).toBe(1)
   if(guard===7)expect(b.ultimates,b.level.key).toBe(1)
   if(guard===8||guard===9||guard===10||guard===11)expect(b.ultimates,b.level.key).toBeGreaterThan(0)
   expect(b.evolutionCounts.get(evolutions[evolution].guard),b.level.key).toBe(1)
   expect(b.phase,b.level.key).toBe('won')
   expect(b.escaped,b.level.key).toBe(0)
   expect(b.time,b.level.key).toBeLessThanOrEqual(b.total*32)
   expect(b.seen.has(b.level.boss),b.level.key).toBe(true)
  }
 },60000)

 // Compare fixed and theme-aware level-one controls across all 48 maps, including
 // the intended late defeats after the switch to 10/15-wave campaigns.
 test.each(timings.flatMap(t=>[
  {...t,formation:'theme-matched attackers'},
  {...t,formation:'bow, sun and fire columns',columns:[0,1,3]}
 ]))('starter defences in $formation at $deployInterval s deployment',timing=>{
  const runs=campaign.map(level=>simulate(level,fresh(),timing))
  expect(runs).toHaveLength(48)
  for(const b of runs){
   expect(b.finished,b.level.key).toBe(true)
   if(b.level.index<5){
    expect(b.phase,b.level.key).toBe('won')
    expect(b.result().wave,b.level.key).toBe(10)
   }else if(b.level.index>=40)expect(b.phase,b.level.key).toBe('lost')
  }
  console.info('starter control',{formation:timing.formation,deploy:timing.deployInterval,
   wins:runs.filter(b=>b.phase==='won').length,escaped:runs.reduce((n,b)=>n+b.escaped,0)})
 },60000)

 test.each(timings)('earned upgrades clear all 48 stages at $deployInterval s deployment',timing=>{
  const p=fresh()
  for(const level of campaign){
   prepare(p)
   const b=simulate(level,p,{...timing,columns:[...byChapter[level.chapter],2]})
   const stage=level.key
   expect(b.phase,stage).toBe('won')
   expect(b.result().wave,stage).toBe(level.index<5?10:15)
   expect(b.build.total,stage).toBe(Math.floor(b.total/2))
   expect(b.time,stage).toBeLessThanOrEqual(b.total*32)
   expect(b.time,stage).toBeGreaterThanOrEqual(60)
   expect(b.enemies,stage).toHaveLength(0)
   expect(b.seen.has(level.boss),stage).toBe(true)
   expect(settle(p,b.result())?.first).toBe(true)
   expect(p.coins).toBeGreaterThanOrEqual(0)
  }
  expect(p.stars.every(Boolean)).toBe(true)
  expect(new Set(campaign.map(l=>l.weather)).size).toBeGreaterThan(4)
  expect(new Set(campaign.map(l=>l.terrain)).size).toBeGreaterThan(4)
 },60000)

 test.each(['elite','abyss'] as const)('%s maps allow a developed formation to defeat wave 20',mode=>{
  for(const index of [0,4,5,14,23,31,39,44,46,47]){
   const level=makeLevel(mode,index)
   const b=simulate(level,routeProfile(47,0),{...timings[0],columns:[...byChapter[level.chapter],2],develop:true})
   expect(b.phase,level.key).toBe('won')
   expect(b.build.total).toBe(10)
   expect(b.evolved).toBeGreaterThan(0)
   expect(b.seen.has(level.boss)).toBe(true)
  }
 },60000)

 test('all 2028 daily seeds are completable with the same baseline roster',async()=>{
  const failures:string[]=[]
  for(let day=0;day<366;day++){
   if(day&&day%30===0)await yieldToRunner()
   const level=makeLevel('daily',0,new Date(2028,0,day+1))
   // Without meteors the snowstorm's single-target dragons need splash.
   // Bells fund matching fire foxes in the third column for frost shocks.
   const formation=level.goal===3&&level.weather===3?[4,1,3]:undefined
   const battle=simulate(level,fresh(),{...timings[0],columns:formation})
   if(battle.phase!=='won')failures.push(level.day)
  }
  console.info('daily simulation',{days:366,failures:failures.length})
  expect(failures).toEqual([])
 },30000)

 test('weekly and seasonal modes remain bounded under stress',()=>{
  const upgraded=fresh();upgraded.levels=upgraded.levels.map(()=>10)
  for(let week=0;week<53;week++){
   const date=new Date(2028,0,1+week*7)
   expect(simulate(makeLevel('weekly',0,date),structuredClone(upgraded)).phase).toBe('won')
  }
  for(let month=0;month<12;month++){
   const date=new Date(2028,month,1)
   expect(simulate(makeLevel('season',0,date),structuredClone(upgraded)).phase).toBe('won')
  }
 })

 test('endless mode remains bounded under stress across multiple boss waves',()=>{
  // The rift deployment plan uses fire and bolt, both outside the two starter slots.
  const upgraded=fullSquad()
  upgraded.levels=upgraded.levels.map(()=>10)
  const b=new Battle(makeLevel('endless',0,new Date(2028,0,1)),upgraded)
  let nextDeploy=0,nextMeteor=0
  b.start()
  for(let frame=0;frame<9000&&b.active;frame++){
   if(b.time>=nextDeploy){deployNext(b);nextDeploy=b.time+.2}
   if(b.time>=nextMeteor&&tryMeteor(b))nextMeteor=b.time+20
   b.advance(STEP);pickBoon(b)
   expect(b.effects.length).toBeLessThanOrEqual(MAX_EFFECTS)
   expect(b.shots.length).toBeLessThanOrEqual(MAX_SHOTS)
   expect(b.enemies.length).toBeLessThan(96)
   expect(b.units.length).toBeLessThan(40)
  }
  expect(b.time).toBeGreaterThan(250)
  expect(b.phase).toBe('playing')
  expect(b.bossKills).toBeGreaterThanOrEqual(2)
  console.info('endless pressure',{frames:9000,seconds:Math.round(b.time),wave:b.wave+1,enemies:b.enemies.length,shots:b.shots.length,effects:b.effects.length,units:b.units.length})
  expect(b.seen.size).toBeLessThanOrEqual(300)
 })
})

describe('long-cycle economy',()=>{
 test.each(participation)('$name participation separates pass XP by source over 30 days',plan=>{
  for(const [i,collectTasks] of [false,true].entries()){
   const {p,earned,applied,capDay,badgeDays}=activeEconomy(30,plan,collectTasks)
   const total=earned.garden+earned.battles+earned.tasks
   const {points,earned:badges}=badgeProgress(p)
   console.info('season participation',{name:plan.name,collectTasks,capDay,wins:p.wins,harvest:p.harvest,earned,applied,points,badgeDays})
   expect(capDay).toBe(plan.capDays[i])
   expect(p.xp).toBe(Math.min(2000,total))
   expect(applied.garden+applied.battles+applied.tasks).toBe(p.xp)
   expect(points).toBe(Math.min(13000,total-p.xp))
   expect(badges).toHaveLength(plan.badges[i])
   expect(badgeDays.at(-1)).toBe(plan.lastBadge[i])
   expect(p.wins).toBe(30/plan.every)
   expect(p.harvest).toBe(plan.visits===48?3000:p.wins*plan.visits*3)
  }
 },15000)

 test('7, 30 and full-campaign curves stay inside intended bounds',()=>{
  const {p:week}=activeEconomy(7,participation[2]),{p:month}=activeEconomy(30,participation[2]),{p:campaignEnd}=activeEconomy(48,participation[2])
  console.info('economy curves',{
   day7:{coins:week.coins,gems:week.gems,xp:week.xp,harvest:week.harvest,wins:week.wins},
   day30:{coins:month.coins,gems:month.gems,xp:month.xp,harvest:month.harvest,wins:month.wins},
   campaign:{coins:campaignEnd.coins,gems:campaignEnd.gems,xp:campaignEnd.xp,harvest:campaignEnd.harvest,wins:campaignEnd.wins}
  })
  expect(week.xp).toBeLessThanOrEqual(2000)
  expect(month.xp).toBeLessThanOrEqual(2000)
  expect(campaignEnd.xp).toBeLessThanOrEqual(2000)
  expect(month.coins).toBeLessThan(50000)
  expect(campaignEnd.coins).toBeLessThan(70000)
  expect(month.gems).toBeLessThan(700)
  expect(campaignEnd.gems).toBeLessThan(1100)
  expect(campaignEnd.wins).toBe(48)
  expect(campaignEnd.levels.slice(0,6).every(level=>level===10)).toBe(true)
  expect(campaignEnd.harvest).toBeGreaterThan(month.harvest)
 },30000)
})

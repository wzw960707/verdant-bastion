import {describe,expect,test} from 'vitest'
import {BOARD_COLS} from '../src/game/content'
import {Battle,MAX_EFFECTS,MAX_SHOTS,STEP} from '../src/game/battle'
import {evolutionIds,evolutions,type EvolutionId} from '../src/game/evolution'
import {campaign,makeLevel} from '../src/game/levels'
import {badgeProgress,claim,fresh,grow,harvestXp,rollover,settle,tasks,upgrade} from '../src/game/profile'
import {pickBoon,castMeteor,squadFor} from './battleActions'

const positions:[number,number][]=[
 [0,0],[0,1],[0,2],[0,3],[0,4],[1,2],[1,0],[1,1],[1,3],[1,4],
 [2,2],[2,0],[2,1],[2,3],[2,4]
]

function deployNext(b:Battle,columns?:number[]){
 for(const id of b.profile.team){
  for(const [col,row] of positions){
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

type Controls={deployInterval:number;meteorInterval:number;columns?:number[];evolution?:EvolutionId}
const timings:Controls[]=[
 {deployInterval:.2,meteorInterval:20},
 {deployInterval:.8,meteorInterval:22}
]
/** A deliberately conservative player model that only uses the normal UI actions. */
function simulate(level:ReturnType<typeof makeLevel>,profile=fresh(),{deployInterval,meteorInterval,columns,evolution}=timings[0]){
 const b=new Battle(level,profile)
 const guard=evolution===undefined?undefined:evolutions[evolution].guard
 // The three original columns must stay intact. Add exactly one frontline
 // guard for a route that isn't part of the usual bow / bell / fox formation.
 const extra=guard!==undefined&&columns&&!columns.includes(guard)
 // The lion costs 175 up front. Keep enough to replace one fox after
 // paying for the chosen route. Preserve all earlier formations' budgets.
 const budget=guard===8&&evolution?125+evolutions[evolution].cost:260
 let nextDeploy=0,nextMeteor=0
 b.start()
 while(b.active&&b.time<900){
  if(b.time>=nextDeploy){
   let deployed=false
   if(extra&&b.build.total&&b.energy>=budget+b.cost(guard)&&!b.evolved&&!b.units.some(u=>u.id===guard&&!u.tree)){
    if(guard===7)deployed=deployMine(b)
    else for(const col of [6,5,4,3])if(!b.deploy(guard,col,2)){deployed=true;break}
   }
   if(!deployed)deployNext(b,columns)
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

const participation=[
 // Each pair of expectations covers skipping quests, then claiming all available quests.
 {name:'light',every:3,visits:1,capDays:[null,22],badges:[0,1]},
 {name:'daily',every:1,visits:2,capDays:[14,8],badges:[3,4]},
 {name:'frequent',every:1,visits:48,capDays:[5,4],badges:[5,6]}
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
  for(const id of p.team)while(upgrade(p,id)){}
  const battle=simulate(campaign[p.wins],p)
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
  const runs=campaign.map(level=>simulate(level,squadFor(guard),{...timings[0],columns:[0,1,3],evolution}))
  expect(runs).toHaveLength(48)
  console.info('evolution campaign',{evolution,ultimates:runs.reduce((n,b)=>n+b.ultimates,0),
   maxSeconds:Math.max(...runs.map(b=>b.time)).toFixed(1),
   averageSeconds:(runs.reduce((sum,b)=>sum+b.time,0)/runs.length).toFixed(1)})
  expect(runs.some(b=>b.ultimates>0),evolution+' never activated a finisher').toBe(true)
  for(const b of runs){
   expect(b.evolved,b.level.key).toBe(1)
   if(guard===7)expect(b.ultimates,b.level.key).toBe(1)
   if(guard===8)expect(b.ultimates,b.level.key).toBeGreaterThan(0)
   expect(b.evolutionCounts.get(evolutions[evolution].guard),b.level.key).toBe(1)
   expect(b.phase,b.level.key).toBe('won')
   expect(b.escaped,b.level.key).toBe(0)
   expect(b.time,b.level.key).toBeLessThanOrEqual(180)
   expect(b.seen.has(b.level.boss),b.level.key).toBe(true)
  }
 },15000)

 test.each(timings.flatMap(t=>[
  {...t,formation:'team order'},
  {...t,formation:'bow, sun and fire columns',columns:[0,1,3]}
 ]))('a fresh roster clears the campaign in $formation at $deployInterval s deployment and $meteorInterval s meteor intervals',timing=>{
  const runs=campaign.map(level=>simulate(level,fresh(),timing))
  console.info('campaign simulation',{
   ...timing,
   wins:runs.filter(b=>b.phase==='won').length,
   escaped:runs.reduce((sum,b)=>sum+b.escaped,0),
   maxSeconds:Math.max(...runs.map(b=>b.time)).toFixed(1),
   averageSeconds:(runs.reduce((sum,b)=>sum+b.time,0)/runs.length).toFixed(1)
  })
  for(const b of runs){
   const stage=b.level.key
   expect(b.phase,stage).toBe('won')
   expect(b.escaped,stage).toBe(0)
   expect(b.time,stage).toBeLessThanOrEqual(180)
   // The pre-built tutorial can finish a few seconds under a minute.
   if(b.level.index>0)expect(b.time,stage).toBeGreaterThanOrEqual(60)
   expect(b.enemies,stage).toHaveLength(0)
   expect(b.seen.has(b.level.boss),stage).toBe(true)
  }
  expect(new Set(campaign.map(l=>l.weather)).size).toBeGreaterThan(4)
  expect(new Set(campaign.map(l=>l.terrain)).size).toBeGreaterThan(4)
 },15000)

 test('all 2028 daily seeds are completable with the same baseline roster',()=>{
  const failures:string[]=[]
  for(let day=0;day<366;day++){
   const date=new Date(2028,0,day+1),battle=simulate(makeLevel('daily',0,date))
   if(battle.phase!=='won')failures.push(date.toISOString().slice(0,10))
  }
  console.info('daily simulation',{days:366,failures:failures.length})
  expect(failures).toEqual([])
 },30000)

 test('weekly, seasonal and endless modes remain bounded under stress',()=>{
  const upgraded=fresh();upgraded.levels=upgraded.levels.map(()=>10)
  for(let week=0;week<53;week++){
   const date=new Date(2028,0,1+week*7)
   expect(simulate(makeLevel('weekly',0,date),structuredClone(upgraded)).phase).toBe('won')
  }
  for(let month=0;month<12;month++){
   const date=new Date(2028,month,1)
   expect(simulate(makeLevel('season',0,date),structuredClone(upgraded)).phase).toBe('won')
  }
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
   if(capDay!==null)expect(badgeDays.at(-1)).toBeGreaterThanOrEqual(25)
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

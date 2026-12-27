import {describe,expect,test} from 'vitest'
import {Battle,MAX_EFFECTS,MAX_SHOTS,STEP} from '../src/game/battle'
import {campaign,makeLevel} from '../src/game/levels'
import {fresh,grow,rollover,settle,upgrade} from '../src/game/profile'

const positions:[number,number][]=[
 [0,0],[0,1],[0,2],[0,3],[0,4],[1,2],[1,0],[1,1],[1,3],[1,4],
 [2,2],[2,0],[2,1],[2,3],[2,4]
]

function deployNext(b:Battle){
 for(const id of b.profile.team){
  for(const [col,row] of positions){
   if(!b.at(col,row)&&b.deploy(id,col,row)==='')return true
  }
 }
 return false
}

/** A deliberately conservative player model that only uses the normal UI actions. */
function simulate(level:ReturnType<typeof makeLevel>,profile=fresh(),limit=900){
 const b=new Battle(level,profile)
 let nextDeploy=0,nextMeteor=0
 b.start()
 while(b.active&&b.time<limit){
  if(b.time>=nextDeploy){deployNext(b);nextDeploy=b.time+.2}
  if(b.time>=nextMeteor&&b.enemies.length){
   const lead=b.enemies.slice().sort((a,z)=>a.x-z.x)[0]
   if(b.meteor(Math.floor(lead.x),lead.y)==='')nextMeteor=b.time+20
  }
  b.advance(1/15)
 }
 return b
}

function activeEconomy(days:number){
 const p=fresh(),start=Date.UTC(2027,0,1),crop=[0,0,1]
 for(let d=0;d<days;d++){
  const date=new Date(start+d*86400000),dayStart=date.getTime()
  rollover(p,date)
  for(let slot=0;slot<3;slot++)if(!p.plots[slot])grow(p,slot,crop[slot],dayStart)
  // Harvest as soon as each plot is ready. This intentionally models a
  // high-engagement ceiling so the test catches inflation that casual play
  // would never expose.
  for(let offset=1800000;offset<=86400000;offset+=1800000){
   const now=dayStart+offset
   for(let slot=0;slot<3;slot++)if(grow(p,slot,crop[slot],now))grow(p,slot,crop[slot],now)
  }
  for(const id of p.team)while(upgrade(p,id)){}
  if(d<campaign.length){
   const battle=simulate(campaign[d],p)
   expect(battle.phase).toBe('won')
   settle(p,battle.result())
  }
 }
 return p
}

describe('measured campaign and event balance',()=>{
 test('a normal fresh-roster strategy clears every mainline level',()=>{
  const runs=campaign.map(level=>simulate(level))
  console.info('campaign simulation',{
   wins:runs.filter(b=>b.phase==='won').length,
   maxSeconds:Math.max(...runs.map(b=>Math.round(b.time))),
   averageSeconds:Math.round(runs.reduce((sum,b)=>sum+b.time,0)/runs.length)
  })
  expect(runs.every(b=>b.phase==='won')).toBe(true)
  expect(Math.max(...runs.map(b=>b.time))).toBeLessThan(900)
  expect(runs.every(b=>b.enemies.length===0)).toBe(true)
  expect(new Set(campaign.map(l=>l.weather)).size).toBeGreaterThan(4)
  expect(new Set(campaign.map(l=>l.terrain)).size).toBeGreaterThan(4)
 })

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
   expect(simulate(makeLevel('weekly',0,date),structuredClone(upgraded),900).phase).toBe('won')
  }
  for(let month=0;month<12;month++){
   const date=new Date(2028,month,1)
   expect(simulate(makeLevel('season',0,date),structuredClone(upgraded),900).phase).toBe('won')
  }
  const b=new Battle(makeLevel('endless',0,new Date(2028,0,1)),upgraded)
  let nextDeploy=0,nextMeteor=0
  b.start()
  for(let frame=0;frame<9000&&b.active;frame++){
   if(b.time>=nextDeploy){deployNext(b);nextDeploy=b.time+.2}
   if(b.time>=nextMeteor&&b.enemies.length){
    const lead=b.enemies.slice().sort((a,z)=>a.x-z.x)[0]
    if(b.meteor(Math.floor(lead.x),lead.y)==='')nextMeteor=b.time+20
   }
   b.advance(STEP)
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
 test('7, 30 and full-campaign curves stay inside intended bounds',()=>{
  const week=activeEconomy(7),month=activeEconomy(30),campaignEnd=activeEconomy(48)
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

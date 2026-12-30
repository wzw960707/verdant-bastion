import {describe,expect,test} from 'vitest'
import {playFestival,deployFestivalGuard} from './festivalScenario'
import {pickBoon,castMeteor} from './battleActions'
import {Battle,STEP} from '../src/game/battle'
import {eventDefinitions,type EventMechanic} from '../src/game/content'
import {makeLevel} from '../src/game/levels'
import {decode,fresh,settle,stats} from '../src/game/profile'

function expectFirstWave(b:Battle){
 expect(b.festival?.masteryProgress).toBe(1)
 expect(b.result().mastered).toBe(false)
 expect(b.festival?.masteryHint(b.wave)).toContain('本波已计入')
}

function field(kind:EventMechanic){
 const i=eventDefinitions.findIndex(e=>e.mechanic===kind)
 const b=new Battle(makeLevel('event',i),fresh())
 b.enemies=[]
 b.start()
 return b
}

describe('player-directed festival mechanics',()=>{
 test.each(eventDefinitions.map((event,i)=>[event.id,i] as const))('%s scales only guard attack and production, including the home advantage',(_,i)=>{
  const p=fresh(),home=eventDefinitions[i].guard,guest=eventDefinitions[(i+1)%eventDefinitions.length].guard
  p.levels[home]=p.levels[guest]=p.levels[0]=4
  p.talents[0]=1;p.equipment[0]=0
  p.team.splice(4,2,home,guest)
  const before=structuredClone(p),b=new Battle(makeLevel('event',i),p)
  for(const [row,id,factor] of [[0,0,.8],[1,home,1.2],[2,guest,1],[3,1,.8]]){
   expect(b.deploy(id,0,row)).toBe('')
   const u=b.at(0,row)!,base=stats(p,id)
   const element=b.disaster.matches(id)?1:.5
   expect(u.atk).toBeCloseTo(base.atk*factor*element)
   expect(b.attackPercent(id)).toBe(factor*element*100)
   expect(u.max).toBe(base.hp)
   expect(u.cd).toBe(base.cd)
  }
  expect(b.skillText(0)).toContain('攻击 -20%')
  expect(b.skillText(0)).toContain(b.disaster.matches(0)?'合计攻击 80%':'合计攻击仅 40%')
  expect(b.skillText(home)).toContain('主场攻击 +20%')
  expect(b.skillText(guest)).toContain('免节日惩罚')
  expect(b.skillText(1)).toContain('产露 12')
  const energy=b.energy
  b.at(0,3)!.timer=0;b.start();b.advance(STEP)
  expect(b.energy-energy-b.rate*STEP).toBeCloseTo(12)
  expect(b.effects.some(f=>f.kind==='gain'&&f.text==='+12')).toBe(true)
  expect(p).toEqual(before)
  const ordinary=new Battle(makeLevel('story',1),p)
  expect(ordinary.deploy(0,0,0)).toBe('')
  expect(ordinary.at(0,0)!.atk).toBe(stats(p,0).atk)
  expect(ordinary.skillText(1)).toContain('产露 24')
 })
 test('nectar production halves pollen, mark bonus and ultimate together, leaving healing intact',()=>{
  const b=field('lantern')
  expect(b.deploy(1,0,0)).toBe('')
  const u=b.at(0,0)!
  expect(b.evolve(u,'nectar')).toBe('')
  b.build.stacks.pollen=1
  u.evolution!.rounds=3;u.timer=0;u.hp=70
  const e=b.spawn(302,0,6)
  e.mark=4;e.markTime=1
  const before=b.energy
  b.advance(STEP)
  expect(b.energy-before-b.rate*STEP).toBeCloseTo((34+12+8+30)/2)
  expect(b.effects.some(f=>f.text==='琥珀蜜雨 +42')).toBe(true)
  expect(u.hp).toBeCloseTo(70+8+3*STEP)
 })
 test('edge firecrackers use three valid columns, stagger hits and heal only inside the light',()=>{
  const b=field('lantern')
  b.deploy(0,0,2);b.deploy(0,0,3)
  const [inside,outside]=b.units
  inside.hp=outside.hp=80
  const enemies=[0,1,2,3].map(x=>b.spawn(302,2,x+.5))
  expect(b.eventAction(0,2)).toBe('')
  expect(b.festival?.zone).toEqual({col:1,row:2})
  expect(enemies[1].hp).toBeLessThan(enemies[1].max)
  expect(enemies[0].hp).toBe(enemies[0].max)
  b.advance(.8)
  expect(enemies.slice(0,3).every(e=>e.hp<e.max)).toBe(true)
  expect(enemies[3].hp).toBe(enemies[3].max)
  expectFirstWave(b)
  expect(inside.hp).toBeGreaterThan(outside.hp)
  expect(b.eventAction(8,2)).toContain('冷却')
  b.advance(6)
  expect(b.festival?.zone).toBeNull()
 })
 test('dragon boat cleanses, reveals and anchors a chosen row through the next tide',()=>{
  const b=field('river')
  b.deploy(0,0,2)
  b.advance(4)
  const u=b.units[0],a=b.spawn(304,2,8),other=b.spawn(305,0,8)
  u.poison=2
  expect(a.hidden).toBe(true)
  expect(b.eventAction(8,2)).toBe('')
  expectFirstWave(b)
  expect(u.poison).toBe(0)
  expect(a.hidden).toBe(false)
  expect(a.x).toBeGreaterThan(8)
  b.advance(4.1)
  expect(a.y).toBe(2)
  expect(other.y).toBe(1)
 })
 test('moon phases change at wave boundaries and a moonlit lane bypasses eclipse range',()=>{
  const b=field('moonphase'),f=b.festival!
  const normal=b.rate
  f.onWaveClear(b);f.onWaveClear(b)
  expect(b.rate).toBeGreaterThan(normal)
  f.onWaveClear(b)
  expect(f.eclipse).toBe(true)
  b.deploy(0,0,2);b.spawn(309,2,8)
  b.advance(.2)
  expect(b.units[0].casts).toBe(0)
  b.eventAction(3,2);b.advance(STEP)
  expect(b.units[0].casts).toBe(1)
 })
 test('sugar protects a real guard once, counters the attacker and rejects empty targets',()=>{
  const b=field('disguise')
  expect(b.eventAction(2,2)).toContain('守卫')
  expect(b.festival?.cooldown).toBe(0)
  expect(b.deploy(0,2,2)).toBe('')
  const u=b.units[0],e=b.spawn(313,2,3)
  expect(b.eventAction(2,2)).toBe('')
  expect(u.cloaked).toBe(true)
  e.timer=0;b.advance(STEP)
  expect(u.cloaked).toBe(false)
  expectFirstWave(b)
  expect(u.hp).toBe(u.max)
  expect(e.hp).toBeLessThan(e.max)
 })
 test('ice slides exactly one free cell and the shield absorbs a hit',()=>{
  const b=field('ice')
  b.deploy(0,0,1)
  const u=b.units[0]
  b.eventAction(0,1)
  expect(b.at(1,1)).toBe(u)
  expect(u.shielded).toBe(true)
  expect(b.festival?.mastered).toBe(false)
  const e=b.spawn(317,1,2)
  e.timer=0;b.advance(STEP)
  expect(u.shielded).toBe(false)
  expect(b.festival?.mastered).toBe(true)
  expect(u.hp).toBe(u.max)
  const blocked=field('ice')
  blocked.deploy(0,0,1);blocked.deploy(0,1,1);blocked.eventAction(0,1)
  expect(blocked.at(0,1)?.shielded).toBe(true)
 })
 test('ice shields in place when a rock blocks the slide',()=>{
  const b=field('ice')
  const {col,row}=b.terrain.stones.find(s=>s.kind==='rock')!
  expect(b.deploy(0,col-1,row)).toBe('')
  expect(b.eventAction(col-1,row)).toBe('')
  expect(b.at(col-1,row)?.shielded).toBe(true)
  expect(b.at(col,row)).toBeUndefined()
 })
 test('water gun chooses the first target by distance and bounces at most twice',()=>{
  const b=field('waterpark')
  const group=[0,1,2,3].map(row=>b.spawn(321,row,5))
  expect(b.eventAction(5,4)).not.toBe('')
  expect(b.eventAction(5,0)).toBe('')
  expectFirstWave(b)
  expect(group.map(e=>e.hp<e.max)).toEqual([true,true,true,false])
  expect(b.effects.filter(e=>e.kind==='ray')).toHaveLength(3)
 })
 test('three distinct rows expose a route, refresh star rain and leave a brief trace',()=>{
  const b=field('starpath'),f=b.festival!
  b.starCD=9
  const a=b.spawn(324,1,6.5)
  b.eventAction(6,1)
  expect(a.hidden).toBe(false)
  expect(b.eventAction(2,1)).not.toBe('')
  expect(f.nodes).toHaveLength(1)
  b.eventAction(4,2)
  b.pause()
  expect(b.eventAction(2,3)).not.toBe('')
  b.advance(10);expect(f.nodes).toHaveLength(2)
  b.pause();b.eventAction(2,3)
  expect(b.starCD).toBe(0)
  expectFirstWave(b)
  expect(a.hp).toBeLessThan(a.max)
  expect(f.nodes).toHaveLength(0)
  expect(f.visibleNodes).toHaveLength(3)
  b.advance(1.3)
  expect(f.visibleNodes).toHaveLength(0)
 })
 test('wheat grows by waves and can be harvested or stolen once',()=>{
  const b=field('harvest'),f=b.festival!
  for(let i=0;i<3;i++)f.onWaveClear(b)
  expect(f.plots.map(p=>p.age)).toEqual([3,3,3])
  const before=b.energy
  expect(b.eventAction(4,2)).toBe('')
  expect(f.mastered).toBe(true)
  expect(b.energy-before).toBe(100)
  expect(f.plots[1].available).toBe(false)
  const thief=b.spawn(328,0,3.5)
  b.advance(STEP)
  expect(thief.shield).toBeGreaterThan(0)
  expect(f.plots[0].available).toBe(false)
  expect(f.plots[2].age).toBe(3)
 })
})

describe('archive progression and rule stability',()=>{
 test.each(eventDefinitions.map((e,i)=>[e.id,i] as const))('%s rewards a real starter-team challenge in the required waves',(_,i)=>{
  const run=playFestival(i)
  // With this starter formation, sugar and water gun score in waves 1 and 3.
  // Harvest also needs three waves for the wheat to ripen.
  const expectedWave=['disguise','waterpark','harvest'].includes(run.kind)?3:2
  expect(run.masteryWave).toBe(expectedWave)
  expect(run.tokens).toBe(107)
  expect(run.hp).toBe(5)
 })
 test('successful casts count at most once in a wave, with no carryover to a different run',()=>{
  const b=field('river'),f=b.festival!
  const reveal=(row:number)=>{
   const target=b.spawn(304,row,7)
   expect(target.hidden).toBe(true)
   expect(b.eventAction(4,row)).toBe('')
   expect(target.hidden).toBe(false)
   f.cooldown=0
  }
  reveal(0);reveal(1)
  expectFirstWave(b)
  expect(b.eventAction(4,1)).toBe('') // already revealed
  expectFirstWave(b)
  const p=fresh()
  expect(settle(p,{...b.result(),won:true})?.tokens).toBe(80)
  const replay=new Battle(b.level,decode(JSON.stringify(p)))
  expect(replay.festival?.masteryProgress).toBe(0)
  expect(replay.festival?.masteryHint(0)).toContain('0/2')
 })
 test('missed star routes and hits with star rain ready still work but give no mastery',()=>{
  const b=field('starpath'),f=b.festival!
  const link=(col:number)=>{
   for(const row of [0,1,2])expect(b.eventAction(col,row)).toBe('')
   expect(b.starCD).toBe(0)
   f.cooldown=0
  }
  const target=b.spawn(325,2,7)
  b.starCD=6;link(0)
  expect(f.masteryProgress).toBe(0)
  expect(target.hp).toBe(target.max)
  link(6)
  expect(target.hp).toBeLessThan(target.max)
  expect(f.masteryProgress).toBe(0)
  b.starCD=6;link(6)
  expectFirstWave(b)
 })
 test('a qualifying action in a later wave completes the challenge even when a wave is skipped',()=>{
  const b=field('waterpark'),f=b.festival!
  const fire=()=>{
   b.enemies=[]
   for(const row of [0,1,2])b.spawn(321,row,5)
   expect(b.eventAction(5,0)).toBe('')
  }
  fire()
  expectFirstWave(b)
  b.wave=2;f.cooldown=0
  expect(f.masteryHint(b.wave)).toContain('一发水枪')
  fire()
  expect(f.mastered).toBe(true)
  expect(f.masteryProgress).toBe(2)
  expect(f.masteryHint(b.wave)).toContain('通关领奖')
  const p=fresh(),win={...b.result(),won:true}
  expect(settle(p,win)?.mastery).toBe(true)
  expect(settle(decode(JSON.stringify(p)),{...win,run:'replay'})?.mastery).toBe(false)
 })
 test.each(eventDefinitions.map((e,i)=>[e.id,i] as const))('%s can be cleared and reloaded with theme-matched starters and no festival skills',(_,i)=>{
  const profile=fresh(),b=new Battle(makeLevel('event',i),profile)
  b.start()
  while(b.active&&b.time<480){
   deployFestivalGuard(b)
   if(!b.starCD&&b.enemies.length)castMeteor(b,b.enemies.reduce((a,z)=>a.x<z.x?a:z))
   b.advance(.5);pickBoon(b);b.effects.length=0
  }
  expect(b.phase).toBe('won')
  expect(b.seen.has(b.level.boss)).toBe(true)
  const reward=settle(profile,b.result())!
  expect(reward.tokens).toBe(80+Math.floor(b.kills/10))
  expect(decode(JSON.stringify(profile))).toEqual(profile)
 })
 test('a skill bonus needs a win and survives replay, reload and another clear',()=>{
  const b=field('moonphase'),p=fresh()
  b.festival!.onWaveClear(b);b.festival!.onWaveClear(b)
  expect(b.eventAction(2,2)).toBe('')
  const result=b.result()
  expect(result.mastered).toBe(true)
  expect(settle(p,result)?.tokens).toBe(0)
  const win={...result,won:true,run:'clear'}
  expect(settle(p,win)?.tokens).toBe(100)
  expect(settle(p,win)).toBeNull()
  const restored=decode(JSON.stringify(p))
  expect(settle(restored,{...win,run:'again'})?.tokens).toBe(12)
  expect(restored.eventEarned['moon-tide']).toBe(112)
 })
 test('a weekly trial keeps its rules across New Year',()=>{
  const a=makeLevel('weekly',0,new Date(2026,11,31)),z=makeLevel('weekly',0,new Date(2027,0,1))
  expect({...a,day:z.day}).toEqual(z)
 })
})

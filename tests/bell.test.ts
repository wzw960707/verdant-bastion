import {expect,test} from 'vitest'
import {Battle,STEP} from '../src/game/battle'
import {canEvolve,evolutionAttack,evolutionIds,evolutions,evolutionText,pathsFor,ultimateReady,type EvolutionId} from '../src/game/evolution'
import {guards} from '../src/game/content'
import {campaign,makeLevel} from '../src/game/levels'
import {PASSIVE_RANK} from '../src/game/advancement'
import {fresh,stats} from '../src/game/profile'
import {fullSquad,pickBoon} from './battleActions'

const routes=[
 {id:'nectar',price:90,dew:34,heal:8,period:4},
 {id:'lotus',price:100,dew:24,heal:16,period:3},
 {id:'tide',price:110,dew:16,heal:16,period:4}
] as const
function setup(id?:EvolutionId){
 const b=new Battle({...campaign[1],mod:0,goal:0,weather:0,terrain:0,tiles:[],
  waves:[[{id:0,row:0,at:0},{id:0,row:0,at:800}]]},fullSquad())
 b.enemies=[]
 function deploy(id:number,x:number,y:number){
  expect(b.deploy(id,x,y)).toBe('')
  const u=b.at(x,y)!
  u.timer=90
  return u
 }
 const bell=deploy(1,1,2)
 if(id)expect(b.evolve(bell,id)).toBe('')
 b.start()
 const enemy=(row:number,x:number,mark=-1)=>{
  const e=b.spawn(0,row,x)
  e.speed=0;e.hp=e.max=1000;e.mark=mark;e.markTime=mark<0?0:2
  return e
 }
 function ring(){
  bell.timer=0
  const before=b.energy,rate=b.rate
  b.advance(STEP)
  return b.energy-before-rate*STEP
 }
 return {b,bell,deploy,enemy,ring}
}

test('battle levels increase only the upgraded bell’s next and subsequent drops',()=>{
 const {b,bell,deploy,ring}=setup()
 const sibling=deploy(1,0,1)
 expect(ring()).toBeCloseTo(24)
 const {timer,cd,max}=bell
 for(const amount of [28,32,36]){
  const before=b.energy
  const {cost,nextDew}=b.guardUpgradeQuote(bell)
  expect(nextDew).toBe(amount)
  expect(b.upgradeGuard(bell)).toBe('')
  expect(b.energy).toBeCloseTo(before-cost)
  expect(bell).toMatchObject({timer,cd,atk:0})
  expect(bell.max).toBeGreaterThan(max)
  expect(b.skillText(1,bell.evolution,bell.battleLevel)).toContain('每次产露 '+amount+'、')
  expect(ring()).toBeCloseTo(amount)
  expect(b.effects.some(f=>f.kind==='gain'&&f.text==='+'+amount)).toBe(true)
 }
 expect(b.skillText(1)).toContain('每次产露 24、')
 sibling.timer=0
 const before=b.energy
 b.advance(STEP)
 expect(b.energy-before-b.rate*STEP).toBeCloseTo(24)
 expect(b.recycle(1,2)).toBe('')
 expect(b.deploy(1,1,2)).toBe('')
 expect(b.at(1,2)!.battleLevel).toBe(1)
})

test('upgrade preview and payout apply the festival and advancement multipliers once',()=>{
 const p=fresh()
 p.advancementRanks[1]=PASSIVE_RANK
 const b=new Battle(makeLevel('event',0),p)
 expect(b.deploy(1,0,0)).toBe('')
 const bell=b.at(0,0)!
 b.start()
 expect(b.evolve(bell,'nectar')).toBe('')
 b.build.stacks.pollen=1
 expect(b.guardUpgradeQuote(bell).nextDew).toBe(14.375) // (34 + 12 + 4) × 1.15 × 0.25
 expect(b.upgradeGuard(bell)).toBe('')
 expect(b.skillText(1,bell.evolution,bell.battleLevel)).toContain('产露 14.375、治疗 8')
 bell.evolution!.rounds=3
 bell.timer=0
 const before=b.energy
 b.advance(STEP)
 expect(b.energy-before-b.rate*STEP).toBeCloseTo((34+12+4+30)*1.15*.25)
 expect(b.effects.some(f=>f.text==='琥珀蜜雨 +23')).toBe(true)
})

test('the registry and purchase boundary agree for starters and recruited guards and reject foreign routes',()=>{
 expect(pathsFor(0)).toEqual(['wind','thorn','moon'])
 expect(pathsFor(1)).toEqual(routes.map(r=>r.id))
 expect(evolutionIds).toHaveLength(guards.length*3)
 const b=new Battle(campaign[0],fresh())
 for(const id of guards.keys()){
  expect(canEvolve(id)).toBe(true)
  expect(pathsFor(id)).toHaveLength(3)
 }
 const before=structuredClone([b.units,b.energy,b.effects,b.evolved,b.message])
 for(const u of b.units)for(const id of evolutionIds){
  if(evolutions[id].guard===u.id)continue
  expect(b.evolve(u,id)).not.toBe('')
 }
 expect([b.units,b.energy,b.effects,b.evolved,b.message]).toEqual(before)
})

for(const {id,price,dew,heal,period} of routes){
 test(id+' keeps per-level drops across evolution and adds pollen once',()=>{
  const {b,bell,ring}=setup()
  expect(b.upgradeGuard(bell)).toBe('')
  expect(b.evolve(bell,id)).toBe('')
  b.build.stacks.pollen=1
  expect(ring()).toBeCloseTo(dew+4+12)
  expect(b.upgradeGuard(bell)).toBe('')
  expect(ring()).toBeCloseTo(dew+8+12)
  expect(b.skillText(1,bell.evolution,bell.battleLevel)).toContain('产露 '+(dew+8+12)+'、治疗 '+heal)
 })
 test(id+' keeps the original timer and stats, never grants dew on evolution or ready recycling',()=>{
  const p=fresh()
  p.equipment[1]=1;p.levels[1]=6;p.talents[1]=1
  // A delayed wave isolates the equipment timer from bioelectric fields and drafts.
  const before=structuredClone(p),b=new Battle({...campaign[0],waves:[[{row:0,id:0,at:60}]]},p)
  const free=b.at(0,1)!,start=b.energy
  expect(b.evolve(free,id)).toBe('')
  expect(b.refund(free)).toBe(price)
  expect(b.at(0,3)!.evolution).toBeUndefined()
  expect(b.recycle(0,1)).toBe('')
  expect(b.energy).toBe(start)
  for(let i=0;i<5;i++){
   expect(b.deploy(1,0,1)).toBe('')
   const paid=b.at(0,1)!
   expect(paid.evolution).toBeUndefined()
   expect(b.evolve(free,id)).not.toBe('')
   expect(b.evolve(paid,id)).toBe('')
   expect(b.evolve(paid,id)).toContain('已经进化')
   expect(b.energy).toBe(start-50-price)
   expect(b.refund(paid)).toBe(50+price)
   expect(b.evolutionCounts.get(1)).toBe(1)
   expect(b.recycle(0,1)).toBe('')
   expect(b.evolutionCounts.size).toBe(0)
   expect(b.energy).toBe(start)
   expect(b.placed).toBe(0)
  }
  const other=b.at(0,3)!
  b.start();b.advance(1)
  const {timer,cd,hp,uid}=other
  expect(timer).toBeCloseTo(stats(p,1).cd-1)
  b.energy=price-.01
  expect(b.evolve(other,id)).toContain('还需 1')
  b.energy=price;b.pause()
  expect(b.evolve(other,id)).not.toBe('')
  b.pause()
  expect(b.evolve(other,id)).toBe('')
  expect(b.energy).toBe(0)
  expect(other).toMatchObject({timer,cd,hp,uid,evolution:{id,rounds:0}})
  b.advance(timer-.08)
  expect(other.evolution!.rounds).toBe(0)
  b.advance(.12)
  expect(other.evolution!.rounds).toBe(1)
  expect(p).toEqual(before)
 })
 test(id+' rounds the combined discounted price only once and never refunds free deployment',()=>{
  for(const rate of [60,85]){
   const b=new Battle(campaign[0],fresh())
   b.start()
   b.build.stacks.rebate=rate===85?1:0
   b.build.stacks.coupon=1
   b.build.traits.set(1,'frugal')
   for(const [col,paid] of [[0,0],[1,26]]){
    if(paid)expect(b.deploy(1,col,1)).toBe('')
    const u=b.at(col,1)!
    expect(u.paid).toBe(paid)
    expect(b.evolve(u,id)).toBe('')
    const before=b.energy,expected=Math.floor((paid+price)*rate/100)
    expect(b.refund(u)).toBe(expected)
    expect(b.recycle(col,1)).toBe('')
    expect(b.energy-before).toBe(expected)
    expect(b.recycle(col,1)).not.toBe('')
    expect(b.energy-before).toBe(expected)
   }
   expect(b.evolved).toBe(2)
   expect(b.energy).toBeLessThan(200)
  }
 })
 test(id+' stacks pollen and warm bell exactly once and reports the live amounts',()=>{
  for(const pollen of [0,1])for(const warmth of [0,1]){
   const {b,deploy,bell,ring}=setup(id)
   const neighbour=deploy(0,0,1),far=deploy(4,5,4)
   b.build.stacks.pollen=pollen;b.build.stacks.bell=warmth
   const actualDew=dew+12*pollen,actualHeal=heal+20*warmth
   bell.hp=50;neighbour.hp=100
   expect(ring()).toBeCloseTo(actualDew)
   expect(bell.hp).toBe(50+actualHeal+(id==='lotus'?44:0))
   expect(neighbour.hp).toBe(100+actualHeal)
   expect(far.hp).toBe(far.max)
   expect(bell.timer).toBeCloseTo(bell.cd)
   expect(bell.evolution!.rounds).toBe(1)
   const text=evolutionAttack(id,b.build.stacks)
   expect(text).toContain('产露 '+actualDew+'、治疗 '+actualHeal)
   expect(evolutionText(bell.evolution!,b.build.stacks)).toContain(text)
   expect(b.skillText(1)).toContain('产露 '+(24+pollen*12))
  }
 })
 test(id+' applies tide to an unmarked front, consumes forest or lightning once, and preserves other marks',()=>{
  for(const mark of [-1,0,1,2,3,4]){
   const {b,enemy,ring}=setup(id)
   const back=enemy(2,8.4),front=enemy(2,7.6,mark)
   const hidden=enemy(2,5.1,0),entry=enemy(2,9.55,0),behind=enemy(2,.7,0)
   hidden.hidden=true
   b.build.stacks.memory=1
   const pair=mark===0||mark===4
   expect(ring()).toBeCloseTo(dew+(id==='nectar'&&pair?8:0))
   expect(front.mark).toBe(pair?-1:mark<0?1:mark)
   expect(front.markTime).toBeCloseTo((pair?0:mark<0?5:2)-STEP)
   expect(front.hp).toBe(1000-(mark===0?24:mark===4?4:0)-(id==='tide'?18:0))
   expect(b.fields.counts.size).toBe(pair?1:0)
   if(pair){
    expect(b.fields.counts.get(mark===0?'life':'current')).toBe(1)
    expect(ring()).toBeCloseTo(dew)
    expect(front.mark).toBe(1)
   }
   expect(back.mark).toBe(-1)
   for(const e of [hidden,entry,behind])expect(e.mark).toBe(0)
  }
 })
 test(id+' triggers the trio once on its own lane, including with an evolved archer',()=>{
  const {b,deploy,enemy,ring}=setup(id)
  const archer=deploy(0,0,1),frost=deploy(4,1,3)
  expect(b.evolve(archer,'wind')).toBe('')
  const side=enemy(1,6)
  ring()
  expect(b.build.chimes).toBe(0)
  const front=enemy(2,5)
  ring()
  expect(b.build.chimes).toBe(1)
  expect(front.hp).toBe(1000-36-(id==='tide'?18:0))
  expect(front.slow).toBeGreaterThan(1.9)
  expect(side.slow).toBeLessThanOrEqual(0)
  frost.hp=0;ring()
  expect(b.build.chimes).toBe(1)
  expect(b.recycle(0,1)).toBe('')
  deploy(4,1,3);ring()
  expect(b.build.chimes).toBe(1)
 })
 test(id+' keeps its own charge through real wave drafts and clears it on restart',()=>{
  const p=fullSquad(),b=new Battle(campaign[0],p)
  const u=b.at(0,1)!
  expect(b.evolve(u,id)).toBe('')
  expect(b.deploy(0,3,0)).toBe('')
  b.start()
  let drafts=0
  while(b.active&&b.time<b.total*32){
   b.advance(.1)
   if(!b.drafting)continue
   const n=u.evolution!.rounds
   expect(ultimateReady(u.evolution!)).toBe((n+1)%period===0)
   expect(b.evolve(b.at(0,3)!,id)).not.toBe('')
   b.advance(60);pickBoon(b)
   expect(u.evolution!.rounds).toBe(n)
   drafts++
  }
  expect(drafts).toBe(Math.floor(b.total/2))
  expect(b.phase).toBe('won')
  expect(b.ultimates).toBeGreaterThan(0)
  expect(b.ultimates).toBe(Math.floor(u.evolution!.rounds/period))
  expect(b.evolve(b.at(0,3)!,id)).not.toBe('')
  const next=new Battle(campaign[0],p)
  expect(next.evolved).toBe(0)
  expect(next.ultimates).toBe(0)
  expect(next.at(0,1)!.evolution).toBeUndefined()
 })
}

test('nectar earns the reaction reward and the fourth harvest together, even if effects are not rendered',()=>{
 const {b,bell,enemy,ring}=setup('nectar')
 const e=enemy(2,6)
 expect(ring()).toBeCloseTo(34)
 expect(e.slow).toBeGreaterThan(1.9)
 expect(e.root).toBeLessThanOrEqual(0)
 ring();ring()
 expect(ultimateReady(bell.evolution!)).toBe(true)
 e.mark=4;e.markTime=2
 b.build.stacks.pollen=b.build.stacks.alchemy=1
 expect(ring()).toBeCloseTo(34+12+30+8+16)
 expect(e.root).toBeGreaterThan(1.9)
 expect(b.ultimates).toBe(1)
 expect(ring()).toBeCloseTo(46)
})

test('lotus compares post-heal health fractions, clears poison, respects healing modifiers and cannot revive',()=>{
 const {b,bell,deploy,ring}=setup('lotus')
 const far=deploy(0,4,0),other=deploy(4,4,4),dead=deploy(0,3,2)
 dead.hp=0;far.hp=85;other.hp=91;bell.hp=76
 other.poison=far.poison=4
 b.build.stacks.nurse=b.build.stacks.hunger=1
 ring()
 expect(far.hp).toBeCloseTo(85+44*1.4*.5)
 expect(bell.hp).toBeCloseTo(76+16*1.4*.5)
 expect(far.poison).toBeLessThanOrEqual(0)
 expect(other.poison).toBeGreaterThan(0)
 expect(dead.hp).toBe(0)
 expect(b.units).not.toContain(dead)
 ring()
 far.poison=other.poison=4;other.hp=other.max-1
 const before=far.hp
 ring()
 expect(far.hp).toBeCloseTo(before+44*1.4*.5)
 expect(other.hp).toBe(other.max)
 expect(far.poison).toBeLessThanOrEqual(0)
 expect(other.poison).toBeLessThanOrEqual(0)
 expect(b.ultimates).toBe(1)
})

test('tide rings once per reachable lane, normal then ultimate, and leaves unrelated marks intact',()=>{
 const {b,bell,enemy,ring}=setup('tide')
 const back=enemy(1,8),hidden=enemy(3,5),behind=enemy(0,1)
 hidden.hidden=true
 const targets=[0,1,2,3,4].map(row=>enemy(row,6,2))
 targets[3].shield=10
 ring()
 expect(targets.map(e=>e.hp)).toEqual([1000,982,982,992,1000])
 bell.evolution!.rounds=3
 ring()
 expect(targets.map(e=>e.hp)).toEqual([946,928,928,938,946])
 expect(targets.every(e=>e.mark===2)).toBe(true)
 expect([back,hidden,behind].every(e=>e.hp===1000&&e.mark===-1)).toBe(true)
 expect(b.ultimates).toBe(1)
})

test('tide resolves neighbouring marks and keeps the normal field cap and reaction deduplication',()=>{
 const {b,enemy,ring}=setup('tide')
 const fronts=[enemy(1,5,0),enemy(2,8,4),enemy(3,5,0)]
 b.build.stacks.alchemy=1
 expect(ring()).toBeCloseTo(16+16*2)
 expect(fronts.every(e=>e.mark===-1)).toBe(true)
 expect(b.fields.counts.get('life')).toBe(1)
 expect(b.fields.counts.get('current')).toBe(1)
 expect(b.fields.active).toHaveLength(2)
})

test('a newly revealed enemy becomes eligible on the next pulse only',()=>{
 const {b,enemy,ring}=setup('tide')
 const hidden=enemy(1,5.5,0),lead=enemy(2,6,4)
 hidden.hidden=true
 ring()
 expect(b.fields.counts.get('current')).toBe(1)
 expect(lead.mark).toBe(-1)
 expect(hidden.hidden).toBe(false)
 expect(hidden.mark).toBe(0)
 expect(hidden.hp).toBe(996)
 ring()
 expect(hidden.mark).toBe(-1)
 expect(b.fields.counts.get('life')).toBe(1)
 expect(hidden.hp).toBe(996-24-18)
})

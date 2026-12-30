import {expect,test} from 'vitest'
import {Battle,MAX_EFFECTS,STEP} from '../src/game/battle'
import {guards,mobId} from '../src/game/content'
import {campaign} from '../src/game/levels'
import {evolutionAttack,evolutions,evolutionText,pathsForUnit,ultimateReady} from '../src/game/evolution'
import {decode,fresh,settle} from '../src/game/profile'
import {pickBoon,squadFor} from './battleActions'

const attack=guards[7].atk

const routes=[
 {id:'magma',cost:85,power:1.8},
 {id:'silk',cost:80,power:.75},
 {id:'comet',cost:95,power:1}
] as const

// Leave the next spawn pending so clearing a test target cannot pause the step.
function field(){
 const b=new Battle({...campaign[1],mod:0,weather:0,terrain:0,tiles:[],
  waves:[[{row:0,id:0,at:0},{row:0,id:0,at:500}]]},squadFor(7))
 b.enemies=[]
 expect(b.deploy(7,2,2)).toBe('')
 const u=b.at(2,2)!
 b.start()
 function enemy(row=2,x=3.2,family=0){
  const e=b.spawn(mobId(family,2),row,x)
  e.timer=60;e.speed=0;e.attack=0;e.hp=e.max=1000
  return e
 }
 return {b,u,enemy}
}

test('only a real recruit can pay for a mushroom in the tutorial formation',()=>{
 expect(new Battle(campaign[0],fresh()).deploy(7,2,2)).toContain('出战')
 const p=squadFor(7),b=new Battle(campaign[0],p)
 expect(p.team).toEqual([0,1,2,3,4,7])
 expect([p.coins,p.levels[7],b.energy]).toEqual([120,1,200])
 expect(b.units.some(a=>a.id===7)).toBe(false)
 expect(b.deploy(7,2,2)).toBe('')
 const u=b.at(2,2)!
 expect(pathsForUnit(u)).toEqual(routes.map(r=>r.id))
 expect(b.evolve(u,'coral')).toContain('不属于')
 expect(b.evolve(b.at(2,1)!,'magma')).toContain('不属于')
 expect([b.energy,b.at(2,2)?.paid,b.placed]).toEqual([150,50,1])
 expect(b.recycle(2,2)).toBe('')
 expect([b.energy,b.placed]).toEqual([200,0])
})

for(const stacks of [0,1])test('a base mine detonates once on contact and leaves in the same step, spore '+stacks,()=>{
 const {b,u,enemy}=field()
 b.build.stacks.spore=stacks
 const side=enemy(1),far=enemy(4),outside=enemy(2,4.69)
 const hidden=enemy(2,2.6)
 hidden.hidden=true;hidden.root=10
 b.advance(1)
 expect([u.casts,u.hp]).toEqual([0,110])
 const other=enemy(2,3.3),front=enemy(),lower=enemy(3)
 b.advance(STEP)
 expect([u.casts,u.hp,b.ultimates,b.at(2,2)]).toEqual([1,0,0,undefined])
 expect(b.units).not.toContain(u)
 expect(front.max-front.hp).toBe(attack)
 expect(front.mark).toBe(2)
 for(const e of [side,lower,other,hidden]){
  expect(e.max-e.hp).toBeCloseTo(attack*.62)
  expect(e.mark).toBe(-1)
 }
 for(const e of [front,side,lower,other])expect(e.root+STEP).toBeCloseTo(stacks?4:2)
 expect(hidden.root).toBeGreaterThan(8)
 for(const e of [far,outside]){
  expect(e.hp).toBe(e.max)
  expect(e.root).toBeLessThanOrEqual(0)
 }
 expect(b.recycle(2,2)).not.toBe('')
 b.advance(2)
 expect([u.casts,b.shots.length,front.hp]).toEqual([1,0,1000-attack])
 for(const kind of ['cast','boom'])expect(b.effects.filter(e=>e.kind===kind)).toHaveLength(1)
})

test('a single detonation does not catch new children from either direct or splash kills',()=>{
 const {b,enemy}=field()
 enemy(2,3.1,6).hp=1
 enemy(1,3.2,6).hp=1
 b.advance(.2)
 expect(b.kills).toBe(2)
 expect(b.enemies).toHaveLength(4)
 for(const e of b.enemies){
  expect(e.child).toBe(true)
  expect(e.hp).toBe(e.max)
  expect(e.root).toBeLessThanOrEqual(0)
  expect(e.mark).toBe(-1)
 }
})

test('a real spore choice updates the live skill from two to four seconds and resets on restart',()=>{
 const p=squadFor(7)
 // The prior kill count seeds the same third-run hand as in the browser.
 p.kills=74
 for(let i=0;i<2;i++){
  const run=new Battle(campaign[0],p)
  run.start()
  while(run.active&&run.time<run.total*32){run.advance(.2);pickBoon(run)}
  expect(run.phase).toBe('won')
  expect(settle(p,run.result())).toBeTruthy()
 }
 expect(p.kills).toBe(274)
 const b=new Battle(campaign[0],p)
 expect(b.deploy(7,2,2)).toBe('')
 b.start();b.advance(90)
 const offer=b.build.choices.find(c=>c.id==='spore')!
 expect(offer?.card.name).toBe('菌丝网')
 const initial=b.skillText(7)
 expect(offer.card.description).toContain('从 2 秒延长至 4 秒')
 for(const {id} of routes)expect(evolutionAttack(id,b.build.stacks)).toContain('定身 2 秒')
 expect(b.chooseBoon(offer)).toBe(true)
 expect(b.chooseBoon(offer)).toBe(false)
 for(const {id} of routes)expect(evolutionAttack(id,b.build.stacks)).toContain('定身 4 秒')
 const u=b.at(2,2)!
 expect(b.evolve(u,'silk')).toBe('')
 const e=b.spawn(mobId(0,2),1,3.1)
 e.hp=e.max=1000
 b.advance(STEP)
 expect(e.root+STEP).toBeCloseTo(4)
 expect(b.ultimates).toBe(1)
 expect(b.skillText(7)).toContain('定身 4 秒')
 expect(initial).toContain('定身 2 秒')
 expect(initial).toBe(b.elementHint(7)+' · '+guards[7].desc)
 expect(new Battle(campaign[0],p).skillText(7)).toBe(initial)
})

for(const {id,cost,power} of routes){
 // The first tick of fire damage is applied during the same enemy step.
 const ignition=id==='comet'?10*STEP:0
 test(id+' stays primed without a target and spends its only finisher on first contact',()=>{
  const {b,u,enemy}=field()
  expect(b.evolve(u,id)).toBe('')
  const form=u.evolution!
  expect(ultimateReady(form)).toBe(true)
  expect(evolutionText(form,b.build.stacks)).toContain('定身 2 秒')
  expect(evolutionText(form,b.build.stacks)).not.toContain('0/1')
  const hidden=enemy()
  hidden.hidden=true;hidden.root=10
  enemy(4);enemy(2,5);enemy(2,1.5)
  b.advance(2)
  expect([u.casts,form.rounds,b.ultimates]).toEqual([0,0,0])
  const e=enemy(),side=enemy(1)
  b.build.stacks.spore=1
  expect(evolutionText(form,b.build.stacks)).toContain('定身 4 秒')
  b.pause();b.advance(1)
  expect(e.hp).toBe(1000)
  b.pause();b.advance(STEP)
  expect([u.hp,u.casts,form.rounds,b.ultimates]).toEqual([0,1,1,1])
  expect(b.at(2,2)).toBeUndefined()
  expect(e.hp).toBeCloseTo(1000-attack*power-ignition)
  expect(side.hp).toBeCloseTo(1000-attack*.62*power)
  for(const target of [e,side])expect(target.root+STEP).toBeCloseTo(4)
  expect(b.effects.filter(f=>f.text===evolutions[id].ultimate)).toHaveLength(1)
  expect(b.effects.filter(f=>f.kind==='cast')).toMatchObject([{mine:id,x:2.5,y:2,toX:e.x,toY:e.y}])
  expect(b.recycle(2,2)).not.toBe('')
  expect(b.evolve(u,id)).not.toBe('')
  b.advance(1)
  expect([b.ultimates,b.evolved,u.casts,b.shots.length]).toEqual([1,1,1,0])
 })

 test(id+' preserves the startup timer and works even when the renderer queue is full',()=>{
  const {b,u,enemy}=field()
  const e=enemy()
  b.advance(.1)
  const timer=u.timer
  expect(timer).toBeGreaterThan(0)
  expect(b.evolve(u,id)).toBe('')
  expect(u.timer).toBe(timer)
  while(b.effects.length<MAX_EFFECTS)b.fx('hit',0,0)
  b.advance(STEP)
  expect(b.ultimates).toBe(0)
  b.advance(STEP)
  expect(e.hp).toBeCloseTo(1000-u.atk*power-ignition)
  expect([u.hp,b.ultimates,b.effects.length]).toEqual([0,1,MAX_EFFECTS])
 })

 test(id+' charges once, refunds the discounted purchase and resets on redeploy and restart',()=>{
  const p=squadFor(7),saved=structuredClone(p)
  const b=new Battle({...campaign[1],terrain:6,tiles:[20],mod:0},p)
  expect(evolutions[id]).toMatchObject({guard:7,period:1,cost})
  const initial=b.energy
  expect(b.deploy(7,2,2)).toBe('')
  const first=b.at(2,2)!
  expect(first.paid).toBe(25)
  expect(b.evolve(first,id)).toBe('')
  expect(b.evolve(first,id)).toContain('已经进化')
  expect(b.energy).toBe(initial-25-cost)
  expect(b.refund(first)).toBe(25+cost)
  expect(b.recycle(2,2)).toBe('')
  expect([b.energy,b.placed,b.evolved]).toEqual([initial,0,0])
  expect(b.deploy(7,2,2)).toBe('')
  const live=b.at(2,2)!
  expect(live.evolution).toBeUndefined()
  expect(b.evolve(first,id)).not.toBe('')
  b.start()
  b.energy=cost-.1
  expect(b.evolve(live,id)).toContain('还需 1')
  expect([b.energy,b.evolved,live.evolution]).toEqual([cost-.1,0,undefined])
  b.energy=cost
  expect(b.evolve(live,id)).toBe('')
  expect(b.energy).toBe(0)
  expect(b.refund(live)).toBe(Math.floor((25+cost)*.6))
  b.build.stacks.rebate=1
  expect(b.recycle(2,2)).toBe('')
  expect(b.energy).toBe(Math.floor((25+cost)*.85))
  expect([...b.evolutionCounts]).toEqual([[7,1]])
  expect(b.ultimates).toBe(0)
  expect(p).toEqual(saved)
  const again=new Battle(campaign[0],decode(JSON.stringify(p)))
  expect(again.deploy(7,2,2)).toBe('')
  expect(again.at(2,2)!.evolution).toBeUndefined()
  expect(again.evolved+again.ultimates+again.build.total).toBe(0)
 })

 test(id+' removes one-shot actors before enemies act and never re-hits a split family',()=>{
  const {b,u,enemy}=field()
  expect(b.evolve(u,id)).toBe('')
  const primary=enemy(2,3,6),splash=enemy(1,3,6)
  primary.hp=splash.hp=1
  primary.timer=0;primary.attack=999
  u.timer=0
  b.advance(STEP)
  expect([b.kills,b.ultimates,b.enemies.length]).toEqual([2,1,4])
  expect(b.enemies.every(e=>e.child&&e.hp===e.max&&e.root<=0&&e.burn<=0&&e.mark<0)).toBe(true)
  expect(b.units).not.toContain(u)
 })

 test(id+' wins a real opening with one paid detonation and no saved run state',()=>{
  const p=squadFor(7),b=new Battle(campaign[0],p)
  expect(b.deploy(7,6,2)).toBe('')
  const u=b.at(6,2)!
  expect(b.evolve(u,id)).toBe('')
  b.start()
  let picks=0
  while(b.active&&b.time<b.total*32){
   b.advance(.2)
   if(b.drafting){pickBoon(b);picks++}
  }
  expect([b.phase,picks,b.escaped,b.placed,b.evolved,b.ultimates,u.casts]).toEqual(['won',Math.floor(b.total/2),0,1,1,1,1])
  expect([...b.evolutionCounts]).toEqual([[7,1]])
  expect(settle(p,b.result())).toBeTruthy()
  const save=JSON.stringify(p)
  expect(save).not.toMatch(/magma|silk|comet|evolution|ultimates/)
  const restored=decode(save)
  expect(restored.team).toEqual([0,1,2,3,4,7])
  expect(settle(restored,b.result())).toBeNull()
  const next=new Battle(campaign[0],restored)
  expect(next.ultimates+next.evolved).toBe(0)
 })
}

test('magma picks a shielded contact first, bypasses its shell and shield but keeps splash mitigation',()=>{
 const {b,u,enemy}=field()
 const front=enemy(2,2.9,2),primary=enemy(2,3.1,2),back=enemy(2,3.3),outside=enemy(1,3.11)
 front.shield=0;primary.shield=back.shield=100
 expect(b.evolve(u,'magma')).toBe('')
 u.timer=0;b.advance(STEP)
 expect([primary.hp,primary.shield,primary.mark]).toEqual([1000-attack*1.8,100,2])
 expect(front.hp).toBeCloseTo(1000-attack*1.8*.62*.72)
 expect(back.hp).toBeCloseTo(1100-attack*1.8*.62)
 expect([outside.hp,back.mark]).toEqual([1000,-1])
})

test('silk catches the adjacent front, reaches two lanes from the blast and preserves longer roots',()=>{
 const {b,u,enemy}=field()
 const local=enemy(2,3.25),adjacent=enemy(1,3),across=enemy(3,3),outside=enemy(4,3)
 across.root=6
 expect(b.evolve(u,'silk')).toBe('')
 u.timer=0;b.advance(STEP)
 expect(adjacent.hp).toBeCloseTo(1000-attack*.75)
 expect(adjacent.mark).toBe(2)
 for(const target of [local,across])expect(target.hp).toBeCloseTo(1000-attack*.62*.75)
 expect([outside.hp,local.mark]).toEqual([1000,-1])
 expect(across.root+STEP).toBeCloseTo(6)
 for(const target of [local,adjacent,across])expect(target.slow-target.root).toBeCloseTo(3)
 b.advance(2)
 expect(adjacent.root).toBeLessThanOrEqual(0)
 expect(adjacent.slow).toBeGreaterThan(2.9)
})

test('comet includes the exact reach, burns only the farthest and hits the line and circle overlap once',()=>{
 const {b,u,enemy}=field()
 const behind=enemy(2,2.4),early=enemy(2,2.6),overlap=enemy(2,4)
 const primary=enemy(2,4.9),beyond=enemy(2,4.91),side=enemy(1,4.9)
 expect(b.evolve(u,'comet')).toBe('')
 u.timer=0;b.advance(STEP)
 expect(primary.mark).toBe(2)
 expect(primary.hp).toBeCloseTo(1000-attack-10*STEP)
 expect(primary.burn+STEP).toBeCloseTo(3)
 for(const e of [early,overlap]){
  expect([e.hp,e.mark]).toEqual([1000-attack,-1])
  expect(e.root+STEP).toBeCloseTo(2)
  expect(e.burn).toBeLessThanOrEqual(0)
 }
 for(const e of [beyond,side])expect(e.hp).toBeCloseTo(1000-attack*.62)
 expect(behind.hp).toBe(1000)
})

for(const core of ['inferno','eclipse'] as const)test(core+' splitting the main target early cannot add children to the blast',()=>{
 const {b,u,enemy}=field()
 const target=enemy(2,3,6),other=enemy(1,3)
 target.burn=2;target.mark=2;target.markTime=2;target.hp=1
 b.build.stacks[core]=1
 expect(b.evolve(u,'magma')).toBe('')
 u.timer=0;b.advance(STEP)
 const children=b.enemies.filter(e=>e.child)
 expect([b.kills,children.length]).toEqual([1,2])
 expect(children.every(e=>e.hp===e.max&&e.root<=0)).toBe(true)
 expect(other.hp).toBeCloseTo(1000-attack*1.8*.62-(core==='inferno'?26:0))
})

test('a frost mark still widens shock, halves shields once and leaves only the direct fire mark',()=>{
 const {b,u,enemy}=field()
 const primary=enemy(),splash=enemy(3,4),outside=enemy(4)
 primary.mark=3;primary.markTime=5
 splash.shield=100
 expect(b.evolve(u,'magma')).toBe('')
 u.timer=0;b.advance(STEP)
 expect(splash.hp).toBeCloseTo(1050-attack*1.8*.95)
 expect(splash.root+STEP).toBeCloseTo(2)
 expect([splash.shield,splash.mark,primary.mark,outside.hp]).toEqual([0,-1,2,1000])
 expect(b.effects.filter(f=>f.text==='震爆')).toHaveLength(1)
})

test('a mine killed before contact does not explode and a replacement has its own finisher',()=>{
 const {b,u,enemy}=field()
 expect(b.evolve(u,'magma')).toBe('')
 u.hp=.1;u.poison=2;u.timer=0
 const e=enemy()
 b.advance(STEP)
 expect([e.hp,u.casts,b.ultimates]).toEqual([1000,0,0])
 expect(b.deploy(7,2,2)).toBe('')
 const next=b.at(2,2)!
 expect(next.evolution).toBeUndefined()
 expect(b.evolve(next,'silk')).toBe('')
 b.advance(.2)
 expect([b.evolved,b.ultimates,next.casts,u.casts]).toEqual([2,1,1,0])
 expect(b.effects.filter(f=>f.mine).map(f=>f.mine)).toEqual(['silk'])
})

test('two recruits wait for their own triggers and preserve separate cast and report records',()=>{
 const {b,u,enemy}=field()
 expect(b.deploy(7,1,0)).toBe('')
 const next=b.at(1,0)!
 expect(b.evolve(u,'comet')).toBe('')
 expect(b.evolve(next,'magma')).toBe('')
 const first=enemy(2,4.7)
 b.advance(.2)
 expect([first.mark,b.ultimates,u.casts,next.casts]).toEqual([2,1,1,0])
 expect(b.at(1,0)).toBe(next)
 const second=enemy(0,2.2)
 b.advance(STEP)
 expect(second.hp).toBe(1000-attack*1.8)
 expect([b.ultimates,b.placed,b.units.length]).toEqual([2,2,0])
 expect([...b.evolutionCounts]).toEqual([[7,2]])
})

test('evolved mines keep the usual elemental reaction and spend the stone before leaving the board',()=>{
 const {b,u,enemy}=field()
 const e=enemy()
 const stone=b.terrain.stones[0]
 stone.col=2;stone.row=2;stone.kind='wind'
 expect(b.evolve(u,'magma')).toBe('')
 u.timer=0;b.advance(STEP)
 expect(e.mark).toBe(2)
 expect(b.fields.counts.get('firestorm')).toBe(1)
 expect(stone.readyAt).toBeGreaterThan(b.time)
 expect(b.at(2,2)).toBeUndefined()
})

import {expect,test} from 'vitest'
import {Battle,MAX_EFFECTS,MAX_SHOTS,STEP} from '../src/game/battle'
import {bossId,guards,mobId} from '../src/game/content'
import {evolutionAttack,evolutions,evolutionText,pathsForUnit,ultimateReady} from '../src/game/evolution'
import {campaign,makeLevel} from '../src/game/levels'
import {decode,fresh,settle} from '../src/game/profile'
import {playFestival} from './festivalScenario'
import {chooseOpeningPath,pickBoon,squadFor} from './battleActions'

const attack=guards[9].atk

function field(moon=false){
 const b=new Battle({...(moon?makeLevel('event',2):campaign[25]),mod:0,weather:0,terrain:0,tiles:[],
  waves:[[{row:0,id:0,at:0},{row:0,id:0,at:500}],[{row:0,id:0,at:500}]]},squadFor(9))
 b.enemies=[]
 expect(b.deploy(9,2,2)).toBe('')
 const u=b.at(2,2)!
 b.start()
 function enemy(x:number,row=2,family=0){
  const e=b.spawn(family===-1?bossId(0,3):mobId(family,3),row,x)
  e.timer=60;e.speed=0;e.attack=0;e.hp=e.max=1000
  return e
 }
 return {b,u,enemy}
}

test('only a paid rabbit can replace the sixth starter and deploy for 125 dew',()=>{
 expect(new Battle(campaign[0],fresh()).deploy(9,2,2)).toContain('出战')
 const p=squadFor(9),b=new Battle(campaign[0],p)
 expect(p.team).toEqual([0,1,2,3,4,9])
 expect([p.kills,p.coins,p.levels[9],b.energy]).toEqual([0,120,1,200])
 expect(b.deploy(9,2,2)).toBe('')
 expect([b.energy,b.at(2,2)?.paid,b.placed]).toEqual([75,125,1])
 expect(b.recycle(2,2)).toBe('')
 expect([b.energy,b.placed]).toEqual([200,0])
})

for(const reverse of [false,true])test('wind centres splash on impact before pushing anyone, reversed spawn order '+reverse,()=>{
 const {b,u,enemy}=field()
 const main=enemy(5),behind=enemy(4,1),inside=enemy(6.48),outside=enemy(6.5)
 if(reverse)b.enemies.reverse()
 b.advance(6*STEP)
 expect([u.casts,b.shots.length,b.shots[0].to]).toEqual([1,1,main])
 expect(main.hp).toBe(1000)
 b.advance(.4)
 expect([main.hp,main.mark,main.x]).toEqual([1000-attack,3,5.88])
 for(const [e,x] of [[behind,4],[inside,6.48]] as const){
  expect(e.x).toBeCloseTo(x+.88)
  expect(e.hp).toBeCloseTo(1000-attack*.62)
  expect(e.mark).toBe(-1)
 }
 expect([outside.hp,outside.x,outside.mark]).toEqual([1000,6.5,-1])
 expect(b.effects.find(f=>f.kind==='boom')).toMatchObject({x:5,y:2})
})

for(const gust of [0,1])test('wind pushes through a shield without piercing it, respecting boss and entry caps, gust '+gust,()=>{
 const {b,u,enemy}=field()
 b.build.stacks.gust=gust
 const shell=enemy(5,2,2),boss=enemy(5,1,-1)
 shell.shield=100
 u.timer=0;b.advance(.5)
 expect(shell.hp).toBe(1000)
 expect(shell.shield).toBeCloseTo(100-attack*.72)
 expect(shell.x).toBeCloseTo(5+.88*(gust?1.45:1))
 expect(boss.x).toBeCloseTo(5+.15*(gust?1.45:1))
 const edge=enemy(9.54)
 shell.hp=boss.hp=0
 u.timer=0;b.advance(1.3)
 expect([edge.x,u.casts]).toEqual([9.7,2])
 b.advance(3)
 expect(u.casts).toBe(2)
})

test('a five-wave path from zero kills updates 逆流 only on confirming 飓风 and resets on restart',()=>{
 const p=squadFor(9),b=new Battle(campaign[0],p)
 expect(b.deploy(9,2,2)).toBe('')
 b.start()
 chooseOpeningPath(b)
 const choice=b.build.choices.find(c=>c.id==='gust')!
 expect([p.kills,b.wave,choice.card.name]).toEqual([0,4,'飓风'])
 expect(choice.card.description).toContain('45%')
 expect(b.skillText(9)).toContain('击退 0.88 格，首领 0.15 格')
 expect(b.skillText(9)).not.toContain('飓风')
 expect(b.chooseBoon(choice)).toBe(true)
 expect(b.chooseBoon(choice)).toBe(false)
 expect(b.skillText(9)).toContain('飓风 +45%')
 expect(b.skillText(9)).toContain('击退 1.276 格，首领 0.2175 格')
 expect(new Battle(campaign[0],p).skillText(9)).toBe(b.elementHint(9)+' · '+guards[9].desc)
})

const routes=[
 {id:'gale',cost:90,period:3,power:1.5,push:1.32},
 {id:'kite',cost:100,period:4,power:.8,push:.88},
 {id:'rime',cost:95,period:3,power:1,push:.44}
] as const

test('a failed shot cannot consume the ready cooldown or charge, including a hidden or dead target',()=>{
 const {b,u,enemy}=field()
 const hidden=enemy(7)
 hidden.hidden=true
 enemy(2.09);enemy(9.55);enemy(5,1);enemy(4).hp=0
 b.advance(2)
 expect([u.casts,b.shots.length]).toEqual([0,0])
 const target=enemy(4.5)
 b.advance(STEP)
 expect([u.timer,u.casts,b.shots[0].to]).toEqual([u.cd,1,target])
 const next=enemy(4.6)
 target.hp=0
 b.advance(.6)
 expect([b.shots.length,next.hp,next.x]).toEqual([0,1000,4.6])
})

for(const {id,cost,period,power,push} of routes){
 test(id+' validates ownership, real payment, discounted recycling and unsaved instance state',()=>{
  const p=squadFor(9),saved=structuredClone(p)
  const b=new Battle({...campaign[1],terrain:6,tiles:[20],mod:0},p)
  const before=b.energy
  expect(b.deploy(9,2,2)).toBe('')
  const u=b.at(2,2)!
  expect(u.paid).toBe(63)
  expect(pathsForUnit(u)).toEqual(routes.map(r=>r.id))
  expect(b.evolve(u,'mist')).toContain('不属于')
  expect(evolutions[id]).toMatchObject({guard:9,cost,period})
  expect(b.evolve(u,id)).toBe('')
  expect(b.evolve(u,id)).toContain('已经进化')
  expect(b.energy).toBe(before-63-cost)
  expect(b.recycle(2,2)).toBe('')
  expect([b.energy,b.evolved,b.placed]).toEqual([before,0,0])
  expect(b.deploy(9,2,2)).toBe('')
  const next=b.at(2,2)!
  expect(next.evolution).toBeUndefined()
  b.start()
  expect(b.evolve(u,id)).not.toBe('')
  b.energy=cost-.1
  expect(b.evolve(next,id)).toContain('还需 1')
  expect([b.energy,next.evolution,b.evolved]).toEqual([cost-.1,undefined,0])
  b.energy=cost
  expect(b.evolve(next,id)).toBe('')
  expect(b.refund(next)).toBe(Math.floor((63+cost)*.6))
  b.build.stacks.rebate=1
  expect(b.recycle(2,2)).toBe('')
  expect(b.energy).toBe(Math.floor((63+cost)*.85))
  expect([...b.evolutionCounts]).toEqual([[9,1]])
  expect(p).toEqual(saved)
 })

 test(id+' keeps a base shot in flight intact and resolves the next shot as fired after recycling',()=>{
  const {b,u,enemy}=field()
  const main=enemy(6),side=enemy(6,1)
  b.advance(.2)
  expect(b.shots[0].flight).toBeUndefined()
  const due=u.timer
  expect(b.evolve(u,id)).toBe('')
  const form=u.evolution!
  expect([u.timer,u.casts,form.rounds]).toEqual([due,1,0])
  b.advance(.6)
  expect([main.x,main.hp,side.x]).toEqual([6.88,1000-attack,6.88])
  expect(side.hp).toBeCloseTo(1000-attack*.62)
  expect(main.root).toBeLessThanOrEqual(0)
  form.rounds=period-1
  u.timer=0;b.advance(STEP)
  expect(b.shots[0].flight).toEqual({id,burst:true})
  expect([u.casts,form.rounds,b.ultimates]).toEqual([2,period,1])
  expect(b.recycle(2,2)).toBe('')
  expect(b.deploy(9,2,2)).toBe('')
  b.at(2,2)!.timer=20
  b.advance(.8)
  expect(main.x).toBeCloseTo(6.88+push)
  expect(main.hp).toBeCloseTo(1000-attack-attack*power)
  expect(side.hp).toBeCloseTo(1000-attack*.62-attack*power*(id==='gale'?0:id==='kite'?.85:.62))
  if(id==='rime')expect(side.root).toBeGreaterThan(1.6)
  expect(b.ultimates).toBe(1)
 })

 test(id+' holds a charged shot through a draft, an empty wave and a full projectile queue',()=>{
  const {b,u,enemy}=field()
  expect(b.evolve(u,id)).toBe('')
  const form=u.evolution!
  form.rounds=period-1
  b.cursor=b.level.waves[0].length
  b.advance(STEP)
  expect(b.drafting).toBe(true)
  const due=u.timer
  b.advance(5)
  expect(u.timer).toBe(due)
  pickBoon(b);b.advance(4.5)
  expect([b.wave,u.casts,ultimateReady(form)]).toEqual([1,0,true])
  const e=enemy(6)
  for(let i=0;i<MAX_SHOTS;i++)b.shoot(u,e,0)
  b.advance(STEP)
  expect([u.casts,form.rounds,b.shots.length,b.ultimates]).toEqual([0,period-1,MAX_SHOTS,0])
  b.shots=[]
  while(b.effects.length<MAX_EFFECTS)b.fx('hit',0,0)
  b.pause();b.advance(1)
  expect(b.shots).toHaveLength(0)
  b.pause();b.advance(STEP)
  expect([u.casts,form.rounds,b.ultimates,ultimateReady(form)]).toEqual([1,period,1,false])
  b.advance(.7)
  expect(e.x).toBeCloseTo(6+push)
  expect(b.effects).toHaveLength(MAX_EFFECTS)
 })

 test(id+' honours moon eclipse, entry, visibility and the festival attack penalty even during a finisher',()=>{
  const {b,u,enemy}=field(true)
  b.festival!.phase=3
  expect(b.evolve(u,id)).toBe('')
  u.evolution!.rounds=period-1
  const hidden=enemy(5.5),far=enemy(6.01)
  hidden.hidden=true
  enemy(9.55)
  b.advance(1)
  expect([b.ultimates,u.casts]).toEqual([0,0])
  const limit=enemy(6)
  b.advance(STEP)
  expect(b.shots[0].to).toBe(limit)
  expect(b.shots[0].atk).toBeCloseTo(guards[u.id].atk*.25*power)
  expect([far.mark,hidden.mark,b.ultimates]).toEqual([-1,-1,1])
 })

 test(id+' multiplies its own push by 飓风 once, keeps live descriptions and skips new children',()=>{
  const {b,u,enemy}=field()
  expect(b.evolve(u,id)).toBe('')
  const form=u.evolution!
  form.rounds=period-1
  const main=enemy(5),split=enemy(5.5,2,6)
  split.hp=1
  main.mark=2;main.markTime=4;main.burn=3
  b.build.stacks.inferno=1
  expect(evolutionAttack(id,b.build.stacks)).not.toContain('飓风')
  b.build.stacks.gust=1
  expect(evolutionText(form,b.build.stacks)).toContain('飓风 +45%')
  expect(evolutionAttack(id,b.build.stacks)).toContain('击退 '+ +(push*1.45).toFixed(5)+' 格')
  b.advance(.6)
  expect(main.x).toBeCloseTo(5+push*1.45)
  expect([main.mark,u.casts,b.ultimates,b.kills]).toEqual([3,1,1,1])
  const children=b.enemies.filter(e=>e.child)
  expect(children).toHaveLength(2)
  // Newborns move in the enemy step. Reconstruct their spawn coordinates.
  for(const [i,e] of children.entries())expect(e.x+e.speed*e.age).toBeCloseTo(5.5+.35*i)
  expect(children.every(e=>e.hp===e.max&&e.mark===-1&&e.root<=0)).toBe(true)
  expect(b.effects.filter(f=>f.text===evolutions[id].ultimate)).toHaveLength(1)
 })

 test(id+' wins a real ten-wave opening, charges per shot and settles only once',()=>{
  const p=squadFor(9),b=new Battle(campaign[0],p)
  expect(b.deploy(9,2,2)).toBe('')
  const u=b.at(2,2)!
  expect(b.evolve(u,id)).toContain('还需 '+(cost-75))
  b.start()
  let prior=0
  while(b.active&&b.time<b.total*32){
   b.advance(.2);pickBoon(b)
   if(!b.evolved&&b.energy>=cost){
    prior=u.casts
    expect(b.evolve(u,id)).toBe('')
   }
  }
  expect([b.phase,b.escaped,b.build.total,b.placed,b.evolved]).toEqual(['won',0,5,1,1])
  expect(b.ultimates).toBeGreaterThan(0)
  expect(u.evolution!.rounds).toBe(u.casts-prior)
  expect(b.ultimates).toBe(Math.floor((u.casts-prior)/period))
  expect(settle(p,b.result())).toBeTruthy()
  const restored=decode(JSON.stringify(p))
  expect(settle(restored,b.result())).toBeNull()
  const again=new Battle(campaign[0],restored)
  expect(again.deploy(9,2,2)).toBe('')
  expect(again.at(2,2)!.evolution).toBeUndefined()
  expect(again.evolved+again.ultimates+again.build.total).toBe(0)
 })
}

test('gale trades its circle for a single shove, then sweeps only its lane beyond impact',()=>{
 const {b,u,enemy}=field()
 const ahead=enemy(5),side=enemy(5,1),far=enemy(8),outside=enemy(9.55)
 expect(b.evolve(u,'gale')).toBe('')
 b.advance(.7)
 expect([ahead.x,ahead.hp,side.hp,far.hp]).toEqual([6.32,1000-attack*1.5,1000,1000])
 u.evolution!.rounds=2;u.timer=0;b.advance(STEP)
 const passed=enemy(5.9),overlap=enemy(6.4)
 b.advance(.7)
 for(const e of [passed,side,outside])expect(e.hp).toBe(1000)
 for(const e of [overlap,far]){
  expect([e.hp,e.mark]).toEqual([1000-attack*1.5,-1])
 }
 expect([ahead.hp,b.ultimates]).toEqual([1000-attack*3,1])
})

test('kite helps adjacent lanes, then acquires a remote front with an enlarged blast',()=>{
 const {b,u,enemy}=field()
 expect(b.evolve(u,'kite')).toBe('')
 const local=enemy(6),adjacent=enemy(4,1),remote=enemy(3,4),edge=enemy(5.2,4),outside=enemy(5.21,4)
 b.advance(.2)
 expect(b.shots[0].to).toBe(adjacent)
 b.advance(.5)
 expect(adjacent.hp).toBeCloseTo(1000-attack*.8)
 expect([local.hp,remote.hp]).toEqual([1000,1000])
 u.evolution!.rounds=3;u.timer=0;b.advance(STEP)
 expect(b.shots[0].to).toBe(remote)
 b.advance(.5)
 expect(edge.hp).toBeCloseTo(1000-attack*.8*.85)
 expect([edge.mark,outside.hp]).toEqual([-1,1000])
})

test('rime favours high health, preserves longer roots and extends control to the entire circle',()=>{
 const {b,u,enemy}=field()
 expect(b.evolve(u,'rime')).toBe('')
 const front=enemy(4),main=enemy(5),back=enemy(6),side=enemy(5,1)
 front.hp=500
 b.advance(.2)
 expect(b.shots[0].to).toBe(main)
 b.advance(.4)
 expect(main.root).toBeGreaterThan(.6)
 for(const e of [front,side,back])expect(e.root).toBeLessThanOrEqual(0)
 main.hp=main.max;main.root=5;u.evolution!.rounds=2;u.timer=0
 b.advance(.6)
 expect(main.root).toBeCloseTo(4.4)
 for(const e of [front,side,back])expect(e.root).toBeGreaterThan(1.5)
})

test('the pool-party guard keeps her own chain and doubled lane push without inheriting rabbit forms',()=>{
 const p=fresh()
 playFestival(5,p)
 expect(p.eventGuards).toContain(17)
 p.team[0]=17
 const b=new Battle({...makeLevel('event',5),tiles:[],weather:0,mod:0,
  waves:[[{row:0,id:0,at:500}]]},decode(JSON.stringify(p)))
 expect(b.deploy(17,2,2)).toBe('')
 const u=b.at(2,2)!
 expect(pathsForUnit(u)).toHaveLength(3)
 for(const {id} of routes)expect(b.evolve(u,id)).toContain('不属于')
 b.start()
 const main=b.spawn(mobId(0,1),2,4),side=b.spawn(mobId(0,1),1,4)
 for(const e of [main,side]){e.hp=e.max=1000;e.speed=0}
 expect(b.eventAction(3,2)).toBe('')
 b.build.stacks.gust=1
 const origin=main.x,hp=side.hp
 b.advance(.6)
 expect(main.x).toBeCloseTo(origin+.88*1.45*2)
 expect(side.hp).toBeCloseTo(hp-u.atk*(.65+.62))
 expect([u.casts,b.ultimates,side.mark]).toEqual([1,0,-1])
})

test('a gale finisher resolves the shock circle and line overlap once and leaves off-line shields intact beyond it',()=>{
 const {b,u,enemy}=field()
 expect(b.evolve(u,'gale')).toBe('')
 const main=enemy(5),overlap=enemy(5.3),line=enemy(8),side=enemy(5,1),outside=enemy(8,1)
 main.mark=2;main.markTime=3
 for(const e of b.enemies)e.shield=200
 u.evolution!.rounds=2
 b.advance(.6)
 expect([main.shield,overlap.shield,line.shield,outside.shield]).toEqual([100-attack*1.5,100-attack*1.5,200-attack*1.5,200])
 expect(side.shield).toBeCloseTo(100-attack*1.5*.95)
 expect([overlap.mark,side.mark,main.mark,main.x]).toEqual([-1,-1,3,6.32])
 expect(overlap.x).toBeCloseTo(5.3+.88)
 expect(b.effects.filter(f=>f.text==='震爆')).toHaveLength(1)
})

test('two rabbits use separate charge counters, and a paid upgrade does not bypass an elemental stone cooldown',()=>{
 const {b,u,enemy}=field()
 expect(b.deploy(9,1,0)).toBe('')
 const second=b.at(1,0)!
 const stone=b.terrain.stones[0]
 stone.col=2;stone.row=2;stone.kind='wind'
 expect(b.evolve(u,'rime')).toBe('')
 expect(b.evolve(second,'gale')).toBe('')
 const first=enemy(4.5)
 b.advance(.6)
 expect([u.casts,second.casts,b.fields.counts.get('blizzard')]).toEqual([1,0,1])
 expect(first.slow).toBeGreaterThan(0)
 const ready=stone.readyAt
 expect(ready).toBeGreaterThan(b.time)
 second.evolution!.rounds=2
 enemy(5,0)
 u.timer=0
 b.advance(.6)
 expect([u.evolution!.rounds,second.evolution!.rounds,b.ultimates]).toEqual([2,3,1])
 expect([...b.evolutionCounts]).toEqual([[9,2]])
 expect([stone.readyAt,b.fields.counts.get('blizzard')]).toEqual([ready,1])
})

test('a target moving in flight carries the blast to its new position, leaving the original neighbours untouched',()=>{
 const {b,u,enemy}=field()
 const main=enemy(6),original=enemy(6,1),moved=enemy(3.5,3)
 b.advance(.2)
 expect(b.shots[0].to).toBe(main)
 main.x=3.5
 b.advance(.2)
 expect([u.casts,original.hp,original.x]).toEqual([1,1000,6])
 expect(moved.hp).toBeCloseTo(1000-attack*.62)
 expect(moved.x).toBeCloseTo(3.5+.88)
 expect(b.effects.find(f=>f.kind==='boom')).toMatchObject({x:3.5,y:2})
})

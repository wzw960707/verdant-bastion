import {expect,test} from 'vitest'
import {Battle,MAX_EFFECTS,STEP} from '../src/game/battle'
import {bossId,guards,mobId} from '../src/game/content'
import {evolutionAttack,evolutionText,evolutions,pathsForUnit,ultimateReady} from '../src/game/evolution'
import {campaign,makeLevel} from '../src/game/levels'
import {decode,fresh,settle} from '../src/game/profile'
import {fullSquad,openingOffer,pickBoon,squadFor} from './battleActions'
import {playFestival} from './festivalScenario'

const attack=guards[10].atk

// A lightning-compatible stage with no stones or moving targets. Keep the
// next spawn pending so that killing a splitter never ends a test early.
function field(col=2){
 const wave=[{row:0,id:0,at:0},{row:0,id:0,at:500}]
 const b=new Battle({...campaign[8],goal:0,mod:0,weather:0,tiles:[],waves:[wave,wave]},squadFor(10))
 b.enemies=[]
 b.terrain.stones.length=0
 expect(b.deploy(10,col,2)).toBe('')
 const u=b.at(col,2)!
 function enemy(dx=0,row=2,family=0){
  const e=b.spawn(family<16?mobId(family,4):bossId(0,4),row,u.x+dx)
  e.hp=e.max=1000;e.timer=60;e.speed=0;e.attack=0
  return e
 }
 function act(){
  b.start()
  u.timer=0
  b.advance(STEP)
 }
 return {b,u,enemy,act}
}

test('the recruited magnet pays the actual opening cost and keeps its aura at full strength off theme',()=>{
 expect(new Battle(campaign[0],fresh()).deploy(10,2,2)).toContain('出战')
 const p=squadFor(10),b=new Battle(campaign[0],p)
 expect([p.team,p.coins,b.energy]).toEqual([[0,1,2,3,4,10],120,200])
 expect(b.deploy(10,2,2)).toBe('')
 const u=b.at(2,2)!,neighbour=b.at(1,2)!
 expect([b.energy,u.paid,u.atk,b.attackPercent(10)]).toEqual([75,125,attack*.5,50])
 b.start();u.timer=neighbour.timer=1;b.advance(STEP)
 expect(u.timer).toBeCloseTo(1-STEP)
 expect(neighbour.timer).toBeCloseTo(1-1.3*STEP)
})

for(const halo of [0,1])test('base pulse checks both edges and diagonals, not a circle, halo '+halo,()=>{
 for(const col of [2,5,6]){
  const {b,u,enemy,act}=field(col)
  b.build.stacks.halo=halo
  const x=1.1+halo,y=1+halo
  const inside=[enemy(-x,2-y),enemy(0),enemy(x,2+y)]
  const outside=[enemy(-x-.001),enemy(x+.001),enemy(.1)]
  if(!halo)outside.push(enemy(0,0))
  outside[2].hidden=true;outside[2].root=3
  act()
  expect([u.atk,u.casts,b.ultimates,b.shots.length]).toEqual([attack,1,0,0])
  for(const e of inside)expect([e.max-e.hp,e.mark]).toEqual([attack,4])
  for(const e of outside)expect([e.hp,e.mark]).toEqual([1000,-1])
  expect(b.effects.filter(f=>f.kind==='ray').map(f=>f.toX)).toEqual(inside.map(e=>e.x))
 }
})

function haloOpening(){
 // Replace the frost dragon so the owl stays in the opening formation.
 // This lineup can draw halo on wave five with zero lifetime kills.
 const p=squadFor(10,4),b=new Battle(campaign[0],p)
 expect(b.deploy(10,6,2)).toBe('')
 function offerHalo(){
  b.start()
  return openingOffer(b,'interest','heavy','halo')
 }
 return {p,b,u:b.at(6,2)!,offerHalo}
}

test('a real 环鸣 offer updates attack reach only, never the support area, and resets on restart',()=>{
 const {p,b,u,offerHalo}=haloOpening()
 const initial=b.skillText(10)
 expect(initial).toContain('邻格攻速 +30%')
 expect(initial).toContain('前后 1.1 格，跨线 1 格')
 expect(initial).toBe(b.elementHint(10)+' · '+guards[10].desc)
 const offer=offerHalo()
 expect([p.kills,b.wave,b.build.total,b.drafting]).toEqual([0,4,2,true])
 expect(offer.card.name).toBe('环鸣')
 expect(offer.card.description).toContain('支援范围不变')
 expect(b.chooseBoon(offer)).toBe(true)
 expect(b.chooseBoon(offer)).toBe(false)
 expect(b.skillText(10)).toContain('环鸣')
 expect(b.skillText(10)).toContain('前后 2.1 格，跨线 2 格')
 for(const a of b.units)a.timer=10
 expect(b.deploy(0,5,1)).toBe('')
 expect(b.deploy(0,4,0)).toBe('')
 const near=b.at(5,1)!,far=b.at(4,0)!
 near.timer=far.timer=1
 const target=b.spawn(mobId(0,4),4,8.6)
 target.hp=target.max=1000
 u.timer=0;b.advance(STEP)
 expect(target.mark).toBe(4)
 // Heavy slows both archers by 12%. Only the adjacent one gets the aura.
 const tick=STEP*.88
 expect(near.timer).toBeCloseTo(1-tick*1.3,6)
 expect(far.timer).toBeCloseTo(1-tick,6)
 expect(new Battle(campaign[0],p).skillText(10)).toBe(initial)
})

test('duplicate magnets neither stack nor boost themselves and losing an emitter immediately removes its aura',()=>{
 const {b,u}=field()
 expect(b.deploy(10,3,2)).toBe('')
 expect(b.deploy(0,3,3)).toBe('')
 const other=b.at(3,2)!,bow=b.at(3,3)!
 b.start();u.timer=other.timer=bow.timer=1;b.advance(STEP)
 for(const a of [u,other,bow])expect(a.timer).toBeCloseTo(1-STEP*1.3)
 expect(b.recycle(3,2)).toBe('')
 b.advance(STEP)
 expect(u.timer).toBeCloseTo(1-STEP*2.3)
 expect(bow.timer).toBeCloseTo(1-STEP*2.6)
 u.hp=0;b.advance(STEP)
 expect(bow.timer).toBeCloseTo(1-STEP*3.6)
})

test('the base magnet waits through a draft and locks its victims before a split',()=>{
 const {b,u,enemy}=field()
 const far=enemy(1.11),hidden=enemy()
 hidden.root=5;hidden.hidden=true
 b.start();b.advance(1)
 expect(u.casts).toBe(0)
 b.enemies=[];b.cursor=2;b.advance(STEP)
 expect(b.drafting).toBe(true)
 const due=u.timer
 b.advance(20)
 expect(u.timer).toBe(due)
 pickBoon(b);b.advance(4)
 expect([b.wave,u.casts,far.mark,hidden.mark]).toEqual([1,0,-1,-1])
 enemy(-.5,2,6).hp=1
 const other=enemy(.2)
 b.advance(STEP)
 expect([u.casts,u.timer,other.mark,b.kills]).toEqual([1,u.cd,4,1])
 const children=b.enemies.filter(e=>e.child)
 expect(children).toHaveLength(2)
 for(const e of children)expect([e.hp,e.mark]).toEqual([e.max,-1])
})

const routes=[
 {id:'lodestar',cost:105,period:3,power:2.2},
 {id:'dynamo',cost:100,period:4,power:1.2},
 {id:'vortex',cost:95,period:3,power:.85}
] as const

for(const {id,cost,period,power} of routes){
 test(id+' charges per cast, never for an empty field, and keeps its timer through evolution and draft',()=>{
  const {b,u,enemy,act}=field()
  const first=enemy(.5)
  act()
  expect([first.hp,u.casts,u.timer]).toEqual([1000-attack,1,u.cd])
  expect(b.evolve(u,id)).toBe('')
  const form=u.evolution!
  expect([form.rounds,u.casts,u.timer]).toEqual([0,1,u.cd])
  b.advance(.5)
  expect(first.hp).toBe(1000-attack)
  enemy(-.2,1);enemy(.1,3)
  for(let i=1;i<period;i++){
   act()
   expect([form.rounds,b.ultimates,u.casts]).toEqual([i,0,i+1])
  }
  expect(ultimateReady(form)).toBe(true)
  b.enemies=[];b.cursor=2;b.advance(STEP)
  expect(b.drafting).toBe(true)
  const due=u.timer
  b.advance(10)
  expect(u.timer).toBe(due)
  pickBoon(b);b.advance(4)
  expect(b.wave).toBe(1)
  const hidden=enemy(.1)
  hidden.hidden=true;hidden.root=3
  enemy(2);enemy().hp=0
  b.advance(.3)
  expect([form.rounds,b.ultimates,u.casts]).toEqual([period-1,0,period])
  const target=enemy()
  b.pause();b.advance(2)
  expect(target.mark).toBe(-1)
  b.pause();b.advance(STEP)
  expect([form.rounds,b.ultimates,u.casts,hidden.mark,target.mark]).toEqual([period,1,period+1,-1,4])
  expect(b.effects.filter(f=>f.text===evolutions[id].ultimate)).toHaveLength(1)
  expect(evolutionText(form,b.build.stacks)).toContain('0/'+period)
 })

 test(id+' snapshots the enlarged field on both sides, and can strike with an exhausted effects queue',()=>{
  const {b,u,enemy,act}=field()
  expect(b.evolve(u,id)).toBe('')
  u.evolution!.rounds=period-1
  const a=enemy(-2.1,0),z=enemy(2.1,4),outside=enemy(2.101)
  b.start();b.advance(.3)
  expect([u.casts,u.evolution!.rounds,b.ultimates]).toEqual([0,period-1,0])
  expect(evolutionAttack(id,b.build.stacks)).toContain('前后 1.1 格')
  b.build.stacks.halo=1
  expect(evolutionText(u.evolution!,b.build.stacks)).toContain('环鸣·前后 2.1 格，跨线 2 格')
  while(b.effects.length<MAX_EFFECTS)b.fx('hit',0,0)
  act()
  for(const e of [a,z])expect(e.max-e.hp).toBeCloseTo(u.atk*power)
  expect([outside.mark,b.effects.length,b.ultimates,u.casts]).toEqual([-1,MAX_EFFECTS,1,1])
 })

 test(id+' never retargets new children with direct strikes or the thunder core',()=>{
  const {b,u,enemy,act}=field()
  expect(b.evolve(u,id)).toBe('')
  u.evolution!.rounds=period-1
  b.build.stacks.thunder=1
  const split=enemy(-.1,2,6),side=enemy(.1,1)
  split.hp=1
  act()
  expect([u.casts,b.kills,side.mark]).toEqual([1,1,4])
  const children=b.enemies.filter(e=>e.child)
  expect(children).toHaveLength(2)
  for(const e of children)expect([e.hp,e.mark]).toEqual([e.max,-1])
  expect(b.effects.filter(f=>f.magnet===id&&f.burst)).toHaveLength(2)
 })

 test(id+' checks ownership, pays only once, and refunds discounted deployment plus evolution together',()=>{
  const p=squadFor(10),saved=structuredClone(p)
  const b=new Battle({...campaign[1],terrain:6,tiles:[20],mod:0},p)
  const initial=b.energy
  expect(evolutions[id]).toMatchObject({guard:10,period,cost})
  expect(b.deploy(10,2,2)).toBe('')
  const u=b.at(2,2)!
  expect(pathsForUnit(u)).toEqual(routes.map(r=>r.id))
  expect(u.paid).toBe(63)
  expect(b.evolve(u,'arc')).toContain('不属于')
  expect(b.evolve(u,id)).toBe('')
  expect(b.evolve(u,id)).toContain('已经进化')
  expect(b.energy).toBe(initial-63-cost)
  expect(b.refund(u)).toBe(63+cost)
  expect(b.recycle(2,2)).toBe('')
  expect([b.energy,b.placed,b.evolved]).toEqual([initial,0,0])
  expect(b.deploy(10,2,2)).toBe('')
  const live=b.at(2,2)!
  b.start()
  expect(b.evolve(u,id)).not.toBe('')
  b.energy=cost-.1
  expect(b.evolve(live,id)).toContain('还需 1')
  expect([live.evolution,b.energy,b.evolved]).toEqual([undefined,cost-.1,0])
  b.energy=cost
  expect(b.evolve(live,id)).toBe('')
  expect(b.refund(live)).toBe(Math.floor((63+cost)*.6))
  b.build.stacks.rebate=1
  expect(b.recycle(2,2)).toBe('')
  expect(b.energy).toBe(Math.floor((63+cost)*.85))
  expect([...b.evolutionCounts]).toEqual([[10,1]])
  expect(p).toEqual(saved)
 })

 test(id+' completes the opening after a real fifth-wave halo purchase without persisting its form',()=>{
  const {p,b,u,offerHalo}=haloOpening()
  expect(b.evolve(u,id)).toContain('还需 '+(cost-75))
  expect(b.chooseBoon(offerHalo())).toBe(true)
  const before=u.casts
  expect(before).toBeGreaterThan(0)
  expect(b.evolve(u,id)).toBe('')
  while(b.active&&b.time<b.total*32){b.advance(.2);pickBoon(b)}
  expect([b.phase,b.escaped,b.build.total,b.placed,b.evolved]).toEqual(['won',0,5,1,1])
  expect(b.ultimates).toBeGreaterThan(0)
  expect(b.ultimates).toBe(Math.floor((u.casts-before)/period))
  expect(settle(p,b.result())).toBeTruthy()
  const save=JSON.stringify(p)
  expect(save).not.toMatch(/lodestar|dynamo|vortex|evolution|ultimates/)
  const restored=decode(save)
  expect(settle(restored,b.result())).toBeNull()
  const again=new Battle(campaign[0],restored)
  expect(again.deploy(10,6,2)).toBe('')
  expect(again.at(6,2)!.evolution).toBeUndefined()
  expect(again.evolved+again.ultimates+again.build.total).toBe(0)
 })
}

test('lodestar chooses the strongest shield, breaks ties towards home, and keeps armour mitigation',()=>{
 const {b,u,enemy,act}=field()
 expect(b.evolve(u,'lodestar')).toBe('')
 const rear=enemy(.8),shell=enemy(.1,2,2),front=enemy(-.6)
 shell.shield=rear.shield=45;front.shield=10
 act()
 expect(shell.shield).toBe(0)
 expect(shell.hp).toBeCloseTo(1010-attack*2.2*.72)
 expect([rear.mark,front.mark]).toEqual([-1,-1])
 act()
 expect(rear.hp).toBeCloseTo(1010-attack*2.2)
 expect(front.shield).toBe(10)
 act()
 expect(front.hp).toBeCloseTo(1000-attack*2.2)
 expect(shell.hp).toBeCloseTo(1010-attack*2.2*.72*2)
 expect(rear.hp).toBeCloseTo(1010-attack*2.2*2)
 expect(b.ultimates).toBe(1)
})

test('dynamo picks each front once even if lightning kills it, never substitutes the second enemy',()=>{
 const {b,u,enemy,act}=field()
 expect(b.evolve(u,'dynamo')).toBe('')
 const back=enemy(.9),front=enemy(-.6),side=enemy(-.4,1),next=enemy(.7,1)
 b.build.stacks.thunder=1
 side.hp=1
 act()
 expect([b.kills,front.mark,back.mark,next.mark]).toEqual([1,4,-1,-1])
 expect(b.effects.filter(e=>e.magnet)).toHaveLength(1)
})

test('dynamo only heals and clears interference on living neighbours, even after halo',()=>{
 const {b,u,enemy,act}=field()
 expect(b.evolve(u,'dynamo')).toBe('')
 for(const [x,y] of [[3,1],[2,1],[3,2],[4,0]])expect(b.deploy(0,x,y)).toBe('')
 const near=b.at(3,1)!,dead=b.at(2,1)!,full=b.at(3,2)!,far=b.at(4,0)!
 for(const a of b.units){a.jam=3;a.timer=1}
 u.hp=100;near.hp=far.hp=90;dead.hp=0
 b.build.stacks.halo=b.build.stacks.nurse=1
 u.evolution!.rounds=3
 enemy(2,0)
 act()
 expect([u.hp,near.hp,dead.hp,full.hp,far.hp]).toEqual([100,146,0,full.max,90])
 expect([near.jam<=0,full.jam<=0,u.jam>0,far.jam>0]).toEqual([true,true,true,true])
 expect(near.timer).toBeCloseTo(1-STEP*1.45)
 expect(far.timer).toBeCloseTo(1-STEP*.5)
})

test('dynamo never heals the escort or clears its interference',()=>{
 const b=new Battle(campaign[10],squadFor(10))
 const tree=b.at(2,2)!
 expect(tree.tree).toBe(true)
 expect(b.deploy(10,1,2)).toBe('')
 const u=b.at(1,2)!
 expect(b.evolve(u,'dynamo')).toBe('')
 u.evolution!.rounds=3;u.timer=0
 tree.hp=500;tree.jam=3
 b.spawn(mobId(0,4),2,2)
 b.start();b.advance(STEP)
 expect(b.ultimates).toBe(1)
 expect(tree.jam).toBeGreaterThan(2)
 expect(tree.hp).toBeLessThan(501)
})

for(const reverse of [false,true])test('strongest neighbour wins independently of unit order, reverse '+reverse,()=>{
 const {b,u}=field()
 expect(b.deploy(10,3,2)).toBe('')
 const other=b.at(3,2)!
 expect(b.evolve(reverse?other:u,'dynamo')).toBe('')
 expect(b.evolve(reverse?u:other,'vortex')).toBe('')
 expect(b.deploy(0,3,3)).toBe('')
 const ally=b.at(3,3)!
 b.start();u.timer=other.timer=ally.timer=1
 b.advance(STEP)
 expect(ally.timer).toBeCloseTo(1-STEP*1.45)
 expect((reverse?other:u).timer).toBeCloseTo(1-STEP*1.3)
 expect((reverse?u:other).timer).toBeCloseTo(1-STEP*1.45)
 expect(b.recycle(reverse?3:2,2)).toBe('')
 b.advance(STEP)
 expect(ally.timer).toBeCloseTo(1-STEP*(1.45+1.3))
})

test('vortex respects existing control, pushes bosses less and stores pre-push coordinates',()=>{
 const {b,u,enemy,act}=field(7)
 expect(b.evolve(u,'vortex')).toBe('')
 const front=enemy(-1),boss=enemy(1,2,16)
 act()
 expect(front.slow+STEP).toBeCloseTo(1.2)
 expect([front.x,boss.x]).toEqual([6.5,8.5])
 front.root=4;boss.slow=5
 b.build.stacks.halo=1
 const edge=enemy(2.04,4),outside=enemy(2.05,4)
 u.evolution!.rounds=2;b.effects=[]
 act()
 expect(front.root+STEP).toBeCloseTo(4)
 expect(boss.slow+STEP).toBeCloseTo(5)
 expect(boss.root+STEP).toBeCloseTo(1.5)
 expect([front.x,boss.x,edge.x,outside.mark]).toEqual([7.1,8.65,9.7,-1])
 expect(b.effects.filter(e=>e.magnet).map(e=>e.toX)).toEqual([6.5,8.5,9.54])
})

for(const festival of [0,6,7])test('the real event aura keeps its native attack and cannot buy magnet paths, event '+festival,()=>{
 const p=fullSquad()
 playFestival(festival,p)
 const id=12+festival
 expect(p.eventGuards).toContain(id)
 p.team[5]=id
 const b=new Battle({...makeLevel('event',festival),tiles:[],mod:0,weather:0,
  waves:[[{row:0,id:0,at:500}]]},decode(JSON.stringify(p)))
 expect(b.deploy(id,2,2)).toBe('')
 const u=b.at(2,2)!
 expect(pathsForUnit(u)).toHaveLength(3)
 for(const route of routes)expect(b.evolve(u,route.id)).toContain('不属于')
 const target=b.spawn(mobId(0,guards[id].el),4,4.5)
 target.hp=target.max=1000;target.speed=0
 b.start();b.advance(.2)
 expect(u.casts).toBe(0)
 b.build.stacks.halo=1;b.advance(STEP)
 expect([u.casts,target.mark,b.ultimates]).toEqual([1,guards[id].el,0])
 expect(target.hp).toBeCloseTo(1000-u.atk)
 expect(b.effects.some(f=>f.magnet)).toBe(false)
})

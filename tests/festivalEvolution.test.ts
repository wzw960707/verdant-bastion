import {expect,test} from 'vitest'
import {Battle,MAX_SHOTS,STEP} from '../src/game/battle'
import {eventDefinitions,eventGuards,guards,mobId} from '../src/game/content'
import {canEvolve,canEvolveUnit,evolutions,pathsFor,pathsForUnit,ultimateReady} from '../src/game/evolution'
import {festivalPaths,type FestivalId} from '../src/game/festivalEvolution'
import {campaign,makeLevel} from '../src/game/levels'
import {squadFor} from './battleActions'

const ids=Object.keys(festivalPaths) as FestivalId[]

function field(id:FestivalId,home=false){
 const {guard,period}=festivalPaths[id]
 const level=home?makeLevel('event',eventDefinitions.findIndex(e=>e.guard===guard)):campaign[1]
 const b=new Battle({...level,tiles:[],terrain:0,weather:0,mod:0,goal:0,
  waves:[[{row:0,id:0,at:0},{row:0,id:0,at:500}]]},squadFor(guard))
 b.enemies=[]
 expect(b.deploy(guard,2,2)).toBe('')
 const u=b.at(2,2)!
 expect(b.evolve(u,id)).toBe('')
 b.start()
 function enemy(x=3.2,row=2){
  const e=b.spawn(mobId(0,guards[guard].el),row,x)
  e.hp=e.max=5000;e.speed=0;e.timer=60;e.attack=0
  return e
 }
 function ally(col=1,row=2){
  expect(b.deploy(0,col,row)).toBe('')
  const a=b.at(col,row)!
  a.timer=60
  return a
 }
 function cast(burst=false){
  if(burst)u.evolution!.rounds=period-1
  u.timer=0
  b.advance(STEP)
  // Let shots reach the target without starting a second action.
  if(b.shots.length)b.advance(.25)
 }
 return {b,u,enemy,ally,cast}
}

test('each festival unlock owns three distinct, fully described forms',()=>{
 expect(ids).toHaveLength(eventGuards.length*3)
 expect(new Set(ids.map(id=>festivalPaths[id].name)).size).toBe(ids.length)
 expect(new Set(ids.map(id=>festivalPaths[id].icon)).size).toBe(ids.length)
 for(const {guard,id:event} of eventDefinitions){
  const paths=pathsFor(guard)
  expect(guards[guard].event).toBe(event)
  expect(canEvolve(guard)).toBe(true)
  expect(paths).toHaveLength(3)
  expect(new Set(paths.map(id=>evolutions[id].color)).size).toBe(3)
  expect(new Set(paths.map(id=>festivalPaths[id as FestivalId].crest)).size).toBe(3)
  for(const id of paths){
   expect(ids).toContain(id)
   const path=evolutions[id]
   expect(path.guard).toBe(guard)
   expect(path.cost).toBeGreaterThan(0)
   for(const text of [path.attack,path.passive,path.ultimate,path.burst])expect(text.length).toBeGreaterThan(1)
  }
 }
})

test.each(eventDefinitions)('$name checks ownership, funds, lifetime and refunds on a real event stage',({guard})=>{
 const b=new Battle({...makeLevel('event',eventDefinitions.findIndex(e=>e.guard===guard)),tiles:[]},squadFor(guard))
 const initial=b.energy
 const col=[0,1,2,3].find(x=>!b.deploymentObstacle(x,2))!
 expect(b.deploy(guard,col,2)).toBe('')
 const u=b.at(col,2)!,paths=pathsForUnit(u)
 const before=b.energy,price=b.evolutionCost(paths[1])
 expect(canEvolveUnit(u)).toBe(true)
 expect(b.evolve(u,'wind')).toContain('不属于')
 expect(b.evolve(u,pathsFor(guard===12?13:12)[0])).toContain('不属于')
 expect(b.energy).toBe(before)
 b.energy=price-.1
 expect(b.evolve(u,paths[1])).toContain('还需 1')
 expect(b.evolved).toBe(0)
 b.energy=before
 expect(b.evolve(u,paths[1])).toBe('')
 expect(b.evolve(u,paths[2])).toContain('已经进化')
 expect(b.energy).toBe(before-price)
 expect(b.evolutionCounts.get(guard)).toBe(1)
 expect(b.recycle(col,2)).toBe('')
 expect([b.energy,b.evolved]).toEqual([initial,0])
 expect(b.evolve(u,paths[0])).not.toBe('')
})

test.each(ids)('%s charges once per action, retains charge while idle and casts its own finisher',id=>{
 const {b,u,enemy,cast}=field(id)
 const {period,name,ultimate}=festivalPaths[id]
 const hidden=enemy(6)
 hidden.hidden=true
 cast()
 expect([u.evolution!.rounds,b.ultimates]).toEqual([0,0])
 const first=enemy(),second=enemy(3.4)
 for(let i=1;i<=period;i++){
  first.x=3.2;second.x=3.4
  expect(ultimateReady(u.evolution!)).toBe(i===period)
  const before=first.hp
  cast()
  expect(first.hp).toBeLessThan(before)
  expect(u.evolution!.rounds).toBe(i)
  expect(b.ultimates).toBe(i===period?1:0)
 }
 expect(b.effects.filter(f=>f.text===ultimate)).toHaveLength(1)
 const detail=b.skillText(u.id,u.evolution)
 expect(detail).toContain(name)
 expect(detail).toContain(ultimate+' 0/'+period)
 expect(b.evolved).toBe(1)
})

test('lantern warmth uses the strongest aura, firecrackers burn, red packets pay once per sweep',()=>{
 const a=field('hearth'),friend=a.ally()
 friend.hp-=100
 expect(a.b.deploy(12,0,2)).toBe('')
 a.b.advance(STEP)
 expect(friend.hp).toBeCloseTo(friend.max-100+8*STEP)
 friend.scorch=2
 a.enemy();a.cast(true)
 expect(friend.scorch).toBe(0)
 expect(friend.hp).toBeGreaterThan(friend.max-53)
 const f=field('firecracker'),e=f.enemy()
 f.cast()
 expect(e.burn).toBeCloseTo(2-STEP)
 f.cast(true)
 expect(e.burn).toBeCloseTo(5-STEP)
 const r=field('redPacket'),two=[r.enemy(),r.enemy(3.3,1)]
 const before=r.b.energy
 r.cast();r.cast(true)
 expect(r.b.energy-before-2*r.b.rate*STEP).toBeCloseTo(24)
 for(const other of two)expect(other.root).toBeCloseTo(1-STEP)
})

test('singers heal with or without a shot and retain dragon boat knockback',()=>{
 const a=field('mugwort'),first=a.ally(),second=a.ally(1,1)
 first.hp-=120;second.hp-=100
 first.poison=second.poison=2
 a.cast()
 expect([first.hp,first.poison,a.u.evolution!.rounds]).toEqual([first.max-48,0,1])
 expect(second.poison).toBeGreaterThan(0)
 a.enemy();a.cast(true)
 expect(first.hp).toBe(first.max)
 expect(second.poison).toBe(0)
 expect(a.b.ultimates).toBe(1)
 const d=field('drum',true)
 expect(d.b.eventAction(2,2)).toBe('')
 const e=d.enemy()
 d.cast(true)
 expect(e.x).toBeCloseTo(3.2+.5+1)
 expect(e.root).toBeGreaterThan(1)
 const f=field('ferry'),patient=f.ally(),other=f.enemy(3.2,1)
 patient.jam=3;patient.hp-=120
 f.cast(true)
 expect(patient.jam).toBeLessThanOrEqual(0)
 expect(patient.shielded).toBe(true)
 expect(patient.hp).toBe(patient.max-120+92)
 expect(other.hp).toBeLessThan(other.max)
})

test('moon chords add a bounce, pierce the strongest enemy or bind the chain and heal',()=>{
 const m=field('moonbow',true)
 m.b.festival!.phase=2
 const targets=[m.enemy(),m.enemy(3.3),m.enemy(3.5,1),m.enemy(3.6,3)]
 m.cast()
 expect(targets[3].max-targets[3].hp).toBeCloseTo(m.u.atk*.85*1.35)
 const u=field('umbra'),weak=u.enemy(),strong=u.enemy(6.5,1)
 weak.hp=1000;strong.shield=200
 u.cast(true)
 expect(weak.hp).toBe(1000)
 expect(strong.hp).toBeLessThan(strong.max)
 expect(strong.shield).toBe(170)
 const c=field('cassia'),ally=c.ally(),e=c.enemy()
 ally.hp-=80;c.cast(true)
 expect([ally.hp,e.root>1,e.slow>1]).toEqual([ally.max-35,true,true])
})

test('candy traps exclude ghosts, pumpkin splash burns and the midnight cloak counters once',()=>{
 const t=field('toffee'),e=t.enemy(5.5),side=t.enemy(5.4,1),hidden=t.enemy(5.6,3)
 hidden.hidden=true
 t.cast(true);t.b.advance(.3)
 expect([e.root>1,side.root>1,hidden.root>0]).toEqual([true,true,false])
 const p=field('pumpkin'),far=p.enemy(5.1)
 p.enemy();p.cast(true)
 expect(far.burn).toBeGreaterThan(5)
 const m=field('masquerade'),attacker=m.enemy()
 expect(m.b.damageUnit(m.u,10,attacker)).toBe(false)
 expect(m.u.cloaked).toBe(false)
 m.cast(true)
 expect(m.u.cloaked).toBe(true)
 expect(m.b.damageUnit(m.u,10,attacker)).toBe(false)
 expect(m.b.damageUnit(m.u,10,attacker)).toBe(true)
})

test('winter couriers resist sliding and choose between control, protection and a longer piercing sweep',()=>{
 const s=field('snowmail'),e=s.enemy()
 s.u.hp-=100;s.cast(true)
 expect(s.u.hp).toBeCloseTo(s.u.max-40+6*STEP)
 expect(e.root).toBeGreaterThan(1.9)
 s.b.slide(s.u,-1)
 expect(s.u.x).toBe(2.5)
 const c=field('cocoa'),a=c.ally()
 a.frozen=2;c.enemy();c.cast(true)
 expect([c.u.shielded,a.shielded,a.frozen]).toEqual([true,true,0])
 const p=field('express'),far=p.enemy(4)
 far.shield=200;p.cast(true)
 expect(far.shield).toBe(175)
 expect(far.max-far.hp).toBeCloseTo(p.u.atk*1.75)
})

test('pool jets refract beyond the splash, multiply lane push or set up the next surge',()=>{
 const p=field('prismJet'),chain=Array.from({length:5},(_,i)=>p.enemy(3.2+1.55*i))
 p.cast(true)
 for(const e of chain.slice(1))expect(e.max-e.hp).toBeCloseTo(p.u.atk*.65)
 const r=field('breaker',true)
 r.enemy(7)
 expect(r.b.eventAction(6,2)).toBe('')
 const e=r.enemy()
 r.cast()
 expect(e.x).toBeCloseTo(3.2+.88*2*1.25)
 const b=field('buoy',true),next=b.enemy(3.2,1)
 b.cast(true)
 expect(b.b.festival!.isSoaked(next)).toBe(true)
 expect(next.root).toBeGreaterThan(1)
 const before=next.x
 b.b.festival!.tick(b.b,8)
 expect(next.x-before).toBeCloseTo(1.3)
 expect(b.b.festival!.isSoaked(next)).toBe(false)
})

test('stargazers accelerate allies, reduce star rain cooldown once, or extend the pulse',()=>{
 const t=field('timefly'),friend=t.ally()
 t.b.advance(STEP)
 expect(friend.timer).toBeCloseTo(60-1.35*STEP)
 friend.jam=3;t.enemy();t.cast(true)
 expect(friend.shielded).toBe(true)
 expect(friend.jam).toBeLessThanOrEqual(0)
 const c=field('starclock')
 c.b.starCD=10;c.enemy();c.enemy(3.4);c.cast(true)
 expect(c.b.starCD).toBeCloseTo(7-STEP)
 const w=field('starwing'),far=w.enemy(4.5)
 w.cast(true)
 expect(far.root).toBeGreaterThan(1)
})

test('harvest buffs use the highest bonus, double with ripe wheat and support distinct melee styles',()=>{
 const g=field('granary',true),friend=g.ally(),e=g.enemy()
 expect(g.b.deploy(19,0,2)).toBe('')
 g.b.strike(friend,e,100)
 expect(e.max-e.hp).toBeCloseTo(115)
 g.b.festival!.plots[0].age=3
 g.b.strike(friend,e,100)
 expect(e.max-e.hp).toBeCloseTo(245)
 const r=field('reaper'),weak=r.enemy()
 weak.hp=1000;weak.shield=200;r.cast(true)
 expect(1000-weak.hp).toBeCloseTo(r.u.atk*1.3*1.4)
 expect(weak.shield).toBe(200)
 const s=field('scarecrow'),targets=[s.enemy(),s.enemy(3.4)]
 s.u.hp-=80;s.cast(true)
 expect(s.u.hp).toBe(s.u.max-44)
 for(const target of targets)expect(target.root).toBeGreaterThan(1.9)
})

test('a full shot queue preserves charge and an airborne candy spell survives recycling',()=>{
 const {b,u,enemy}=field('toffee'),e=enemy(5)
 const shot=b.shoot(u,e,1)!
 b.shots=Array(MAX_SHOTS).fill(shot)
 u.timer=0;u.evolution!.rounds=2
 b.advance(STEP)
 expect(b.ultimates).toBe(0)
 b.shots=[];b.advance(STEP)
 expect(b.shots[0].flight).toEqual({id:'toffee',burst:true})
 expect(b.recycle(2,2)).toBe('')
 b.advance(.5)
 expect(e.root).toBeGreaterThan(1)
})

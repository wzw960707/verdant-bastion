import {expect,test} from 'vitest'
import {Battle,MAX_EFFECTS,STEP} from '../src/game/battle'
import {guards,mobId} from '../src/game/content'
import {campaign} from '../src/game/levels'
import {evolutionAttack,evolutions,evolutionText,pathsForUnit,ultimateReady} from '../src/game/evolution'
import {decode,fresh,settle} from '../src/game/profile'
import {chooseOpeningPath,pickBoon,squadFor} from './battleActions'

const attack=guards[11].atk

function field(col=4){
 const b=new Battle({...campaign[1],mod:0,weather:0,terrain:0,tiles:[],
  waves:[[{row:0,id:0,at:0},{row:0,id:0,at:500}],[{row:0,id:0,at:0},{row:0,id:0,at:500}]]},squadFor(11))
 b.enemies=[]
 b.terrain.stones.length=0
 expect(b.deploy(11,col,2)).toBe('')
 const u=b.at(col,2)!
 b.start()
 function enemy(x:number,row=2,family=0){
  const e=b.spawn(mobId(family,0),row,x)
  e.hp=e.max=2000;e.attack=e.speed=0;e.timer=60
  return e
 }
 function act(){u.timer=0;b.advance(STEP)}
 return {b,u,enemy,act}
}

test('the opening requires a paid recruit and the sixth roster slot',()=>{
 expect(new Battle(campaign[0],fresh()).deploy(11,8,2)).toContain('出战')
 const p=squadFor(11),b=new Battle(campaign[0],p)
 expect(p.team).toEqual([0,1,2,3,4,11])
 expect([p.coins,p.levels[11],b.energy]).toEqual([120,1,200])
 expect(b.deploy(11,8,2)).toBe('')
 expect([b.energy,b.at(8,2)!.paid]).toEqual([100,100])
 expect(b.recycle(8,2)).toBe('')
 expect([b.energy,b.placed]).toEqual([200,0])
})

for(const siphon of [0,1])test('the base sweep hits both corners, armour and shields once and drains per live target, siphon '+siphon,()=>{
 const {b,u,enemy,act}=field()
 b.build.stacks.siphon=siphon
 const right=enemy(5.6,3),shell=enemy(3.4,1,2),shield=enemy(4.5)
 shield.shield=80
 const others=[enemy(3.399),enemy(5.601),enemy(4,0),enemy(4,4),enemy(4)]
 others[4].hidden=true;others[4].root=2
 u.hp=100;act()
 expect([u.casts,u.timer,u.atk,b.shots.length]).toEqual([1,u.cd,attack,0])
 expect([right.hp,shield.hp,shield.shield]).toEqual([2000-attack,2000,80-attack])
 expect(shell.hp).toBeCloseTo(2000-attack*.72)
 expect([right.mark,shell.mark,shield.mark]).toEqual([0,0,0])
 for(const e of others)expect([e.hp,e.mark]).toEqual([2000,-1])
 expect(u.hp).toBe(100+3*(siphon?28:8))
 expect(b.effects.filter(e=>e.kind==='ray').map(e=>e.toX)).toEqual([3.4,4.5,5.6])
})

test('one sweep cannot hit a newborn with a later inferno splash or drain from it',()=>{
 const {b,u,enemy,act}=field()
 const splitter=enemy(4,2,6),burning=enemy(4.4)
 splitter.hp=1;burning.burn=3
 b.build.stacks.inferno=1
 u.hp=100;act()
 expect([b.kills,u.casts,u.hp]).toEqual([1,1,116])
 expect(b.enemies.filter(e=>e.child).map(e=>e.max-e.hp)).toEqual([0,0])
 expect(burning.hp).toBeCloseTo(2000-attack-26-10*STEP)
})

test('idle and hidden enemies spend nothing, a fresh target can trigger a sweep in the same cell',()=>{
 const {b,u,enemy}=field(8)
 const hidden=enemy(8.5)
 hidden.hidden=true;enemy(9.55);enemy(7.399);enemy(8,4)
 u.hp=100;b.advance(.5)
 expect([u.hp,u.casts]).toEqual([100,0])
 const contact=enemy(8.5),entrance=enemy(9.549)
 b.advance(STEP)
 expect([contact.hp,entrance.hp,u.hp,u.casts]).toEqual([2000-attack,2000-attack,116,1])
})

test('a new player can take 青刃回春 on the fifth wave and see the same values on the field',()=>{
 const p=squadFor(11),b=new Battle(campaign[0],p)
 expect(b.deploy(11,8,2)).toBe('')
 const u=b.at(8,2)!
 b.start();chooseOpeningPath(b)
 expect([b.wave,p.kills,b.drafting]).toEqual([4,0,true])
 const choice=b.build.choices.find(c=>c.id==='siphon')!
 expect(choice.card.description).toContain('从 8 提高到 28')
 expect(b.skillText(11)).toContain(guards[11].desc)
 expect(b.skillText(11)).toContain('前后 1.1 格')
 expect(b.chooseBoon(choice)).toBe(true)
 expect(b.chooseBoon(choice)).toBe(false)
 expect(b.skillText(11)).toContain('青刃回春')
 expect(b.skillText(11)).toContain('基础吸血 28')
 for(const a of b.units)a.timer=10
 const before=u.casts
 const e=b.spawn(mobId(0,0),2,9.4)
 u.hp=100;u.timer=0;b.advance(STEP)
 expect([u.casts,u.hp,e.mark]).toEqual([before+1,128,0])
 expect(new Battle(campaign[0],p).skillText(11)).toContain('基础吸血 8')
})

const routes=[
 {id:'cleave',period:3,cost:110,power:1.8,burst:2.2},
 {id:'blossom',period:4,cost:105,power:1.15,burst:1.15},
 {id:'grove',period:3,cost:90,power:.85,burst:.85},
] as const

for(const {id,period,cost,power,burst} of routes){
 test(id+' respects identity, discounted purchase, combined refunds and fresh deployments',()=>{
  const p=squadFor(11),initial=structuredClone(p)
  const b=new Battle({...campaign[1],mod:0,terrain:6,tiles:[20]},p)
  const start=b.energy
  expect(b.deploy(11,2,2)).toBe('')
  const u=b.at(2,2)!
  expect(u.paid).toBe(50)
  expect(pathsForUnit(u)).toEqual(routes.map(r=>r.id))
  expect(evolutions[id]).toMatchObject({guard:11,cost,period})
  expect(b.evolve(u,'royal')).toContain('不属于')
  expect(b.evolve(u,id)).toBe('')
  expect(b.evolve(u,id)).toContain('已经进化')
  expect([b.energy,b.refund(u)]).toEqual([start-50-cost,50+cost])
  expect(b.recycle(2,2)).toBe('')
  expect([b.energy,b.evolved,b.placed]).toEqual([start,0,0])
  expect(b.deploy(11,2,2)).toBe('')
  const freshUnit=b.at(2,2)!
  b.start();b.energy=cost-.1
  expect(b.evolve(freshUnit,id)).toContain('还需 1')
  expect(freshUnit.evolution).toBeUndefined()
  b.energy=cost
  expect(b.evolve(u,id)).not.toBe('')
  expect(b.evolve(freshUnit,id)).toBe('')
  expect(b.refund(freshUnit)).toBe(Math.floor((50+cost)*.6))
  b.build.stacks.rebate=1
  expect(b.recycle(2,2)).toBe('')
  expect(b.energy).toBe(Math.floor((50+cost)*.85))
  expect([...b.evolutionCounts]).toEqual([[11,1]])
  expect(p).toEqual(initial)
 })
 test(id+' preserves cooldown and a stored finisher across a draft, pause, wave and freeze',()=>{
  const {b,u,enemy,act}=field()
  const a=enemy(5)
  act()
  expect(b.evolve(u,id)).toBe('')
  const form=u.evolution!
  b.advance(.3)
  expect([u.casts,form.rounds,a.hp]).toEqual([1,0,2000-attack])
  for(let i=1;i<period;i++){
   const hp=a.hp
   act()
   expect(hp-a.hp).toBeCloseTo(attack*power)
   expect([form.rounds,u.casts,b.ultimates]).toEqual([i,i+1,0])
  }
  expect(ultimateReady(form)).toBe(true)
  b.cursor=2;b.enemies=[];b.advance(STEP)
  expect(b.drafting).toBe(true)
  const timer=u.timer
  b.advance(10)
  expect(u.timer).toBe(timer)
  pickBoon(b);b.advance(4)
  expect(b.wave).toBe(1)
  const hidden=enemy(4.4)
  hidden.hidden=true;hidden.root=5
  enemy(4.5,0)
  b.advance(.3)
  expect([form.rounds,u.casts,b.ultimates]).toEqual([period-1,period,0])
  const target=enemy(4.5)
  b.pause();b.advance(3);b.pause()
  u.frozen=STEP;b.advance(STEP)
  expect(target.hp).toBe(2000)
  b.advance(STEP)
  expect([form.rounds,b.ultimates,target.mark]).toEqual([period,1,0])
  expect(b.effects.filter(f=>f.text===evolutions[id].ultimate)).toHaveLength(1)
  expect(b.effects.some(f=>f.blade===id&&f.burst)).toBe(true)
 })
 test(id+' locks a full sweep before a split, drains per contact, and never depends on the effects queue',()=>{
  const {b,u,enemy,act}=field()
  expect(b.evolve(u,id)).toBe('')
  const form=u.evolution!
  expect(evolutionAttack(id,b.build.stacks)).toContain('基础吸血 8')
  b.build.stacks.siphon=1
  expect(evolutionText(form,b.build.stacks)).toContain('青刃回春·每击基础吸血 28')
  form.rounds=period-1;u.hp=100
  while(b.effects.length<MAX_EFFECTS)b.fx('hit',0,0)
  const split=enemy(4.1,2,6),second=enemy(4.7)
  split.hp=1
  act()
  expect([u.hp,u.casts,b.ultimates,b.kills,b.effects.length]).toEqual([156+(id==='grove'?60:0),1,1,1,MAX_EFFECTS])
  expect(second.hp).toBeCloseTo(2000-attack*burst)
  const children=b.enemies.filter(e=>e.child)
  expect(children).toHaveLength(2)
  for(const e of children)expect([e.mark,e.hp]).toEqual([-1,e.max])
 })
 test(id+' enters the opening from a new save, earns siphon and clears without persisting a form',()=>{
  const p=squadFor(11),b=new Battle(campaign[0],p)
  expect(b.deploy(11,8,2)).toBe('')
  const u=b.at(8,2)!
  b.start();chooseOpeningPath(b)
  expect(b.chooseBoon(b.build.choices.find(c=>c.id==='siphon')!)).toBe(true)
  expect(b.evolve(u,id)).toBe('')
  while(b.active&&b.time<b.total*32){b.advance(.2);pickBoon(b)}
  expect([b.phase,b.build.total,b.evolved,b.escaped]).toEqual(['won',5,1,0])
  expect(b.ultimates).toBeGreaterThan(0)
  expect(b.ultimates).toBe(Math.floor(u.evolution!.rounds/period))
  expect(settle(p,b.result())).toBeTruthy()
  const restored=decode(JSON.stringify(p))
  expect(settle(restored,b.result())).toBeNull()
  const again=new Battle(campaign[0],restored)
  expect(again.deploy(11,8,2)).toBe('')
  expect(again.at(8,2)!.evolution).toBeUndefined()
  expect(again.evolved+again.ultimates+again.build.total).toBe(0)
 })
}

test('cleave breaks equal health ties toward home, strikes through shells and holds its lane',()=>{
 const {b,u,enemy,act}=field()
 expect(b.evolve(u,'cleave')).toBe('')
 const right=enemy(6.6),left=enemy(2.4,2,2),outside=enemy(2.399),side=enemy(4,1)
 left.shield=90
 act()
 expect([left.hp,left.shield,right.hp,side.mark]).toEqual([2000-attack*1.8,90,2000,-1])
 act()
 expect(right.hp).toBe(2000-attack*1.8)
 act()
 expect([right.hp,left.hp,left.shield,outside.hp,side.hp]).toEqual([2000-attack*4,2000-attack*4,90,2000,2000])
})

test('blossom selects the closest foe per lane, requires contact for the five-lane attack and retains longer roots',()=>{
 const {b,u,enemy,act}=field()
 expect(b.evolve(u,'blossom')).toBe('')
 const far=enemy(5.4),home=enemy(3.6),next=enemy(3.5),side=enemy(4,1),other=enemy(4.1,3)
 const north=enemy(5,0),south=enemy(3.4,4)
 side.slow=3
 act()
 for(const e of [home,side,other]){
  expect(e.hp).toBeCloseTo(2000-attack*1.15)
  expect(e.slow+STEP).toBeCloseTo(e===side?3:1.2)
 }
 for(const e of [far,next,north,south])expect(e.mark).toBe(-1)
 for(const e of [far,home,next,side,other])e.hp=0
 u.evolution!.rounds=3;act()
 expect(b.ultimates).toBe(0)
 north.root=5
 const trigger=enemy(4.2,3)
 b.advance(STEP)
 expect([trigger.mark,south.mark,north.mark,b.ultimates]).toEqual([0,0,0,1])
 expect(south.root+STEP).toBeCloseTo(1.5)
 expect(north.root+STEP).toBeCloseTo(5)
})

test('grove heals by missing ratio once per swing and cleanses nearby allies without reviving them',()=>{
 const {b,u,enemy,act}=field()
 expect(b.evolve(u,'grove')).toBe('')
 for(const [x,y] of [[3,1],[4,1],[5,1],[2,2]])expect(b.deploy(0,x,y)).toBe('')
 const low=b.at(3,1)!,smaller=b.at(4,1)!,dead=b.at(5,1)!,far=b.at(2,2)!
 low.max=400;low.hp=100;smaller.hp=80;dead.hp=0;far.hp=1
 for(const a of b.units)a.timer=10
 enemy(4);enemy(4.3);enemy(4.7,1)
 u.hp=100;act()
 expect([low.hp,smaller.hp,u.hp,dead.hp,far.hp]).toEqual([124,80,124,0,1])
 u.evolution!.rounds=2
 for(const a of [low,smaller,u,far])a.poison=2
 b.build.stacks.nurse=1;b.build.stacks.hunger=1
 act()
 expect(low.hp).toBeCloseTo(124+42)
 expect(smaller.hp).toBeCloseTo(80+42)
 expect(u.hp).toBeCloseTo(124-10*STEP+3*8*.7+42)
 expect([u.poison,low.poison,smaller.poison]).toEqual([0,0,0])
 expect(far.poison).toBeGreaterThan(1)
 expect(dead.hp).toBe(0)
})

import {expect,test} from 'vitest'
import {Battle,MAX_SHOTS,STEP} from '../src/game/battle'
import {guards,mobId} from '../src/game/content'
import {canEvolveUnit,evolutionAttack,evolutions,evolutionText,pathsFor,pathsForUnit,ultimateReady} from '../src/game/evolution'
import {campaign,makeLevel} from '../src/game/levels'
import {decode,fresh,settle,upgrade} from '../src/game/profile'
import {pickBoon,squadFor} from './battleActions'
import {playFestival} from './festivalScenario'

const routes=[
 {id:'pearl',price:90,heal:52,period:3},
 {id:'conch',price:95,heal:52,period:4},
 {id:'coral',price:100,heal:32,period:4}
] as const
type Route=typeof routes[number]['id']

function field(id?:Route){
 const b=new Battle({...makeLevel('event',2),mod:0,weather:0,terrain:0,tiles:[],
  waves:[[{row:0,id:0,at:0},{row:0,id:0,at:500}]]},squadFor(6))
 b.enemies=[]
 function deploy(x:number,y:number,guard=0){
  expect(b.deploy(guard,x,y)).toBe('')
  const unit=b.at(x,y)!
  unit.timer=60
  return unit
 }
 const u=deploy(1,2,6)
 if(id)expect(b.evolve(u,id)).toBe('')
 b.start()
 const enemy=(row=2,x=4)=>{
  const e=b.spawn(mobId(0,1),row,x)
  e.speed=0;e.attack=0;e.timer=60;e.hp=e.max=1000
  return e
 }
 function act(burst=false){
  if(burst)u.evolution!.rounds=evolutions[id!].period-1
  u.timer=0
  b.advance(STEP)
 }
 return {b,u,deploy,enemy,act}
}

test('a newly recruited foam healer replaces one starter, with no implicit unlock or free placement',()=>{
 const freshRun=new Battle(campaign[0],fresh())
 expect(freshRun.deploy(6,3,0)).toContain('出战')
 const p=squadFor(6)
 expect(p.coins).toBe(120)
 expect(p.team).toEqual([0,1,2,3,4,6])
 expect(p.levels[6]).toBe(1)
 const b=new Battle(campaign[0],p)
 expect(b.units.some(u=>u.id===6)).toBe(false)
 expect(b.deploy(6,3,0)).toBe('')
 const u=b.at(3,0)!
 expect(pathsForUnit(u)).toEqual(routes.map(r=>r.id))
 expect(b.evolve(u,'mist')).toContain('不属于')
 expect(b.evolve(b.at(2,3)!,'pearl')).toContain('不属于')
 b.energy=89.5
 expect(b.evolve(u,'pearl')).toContain('还需 1')
 expect([b.energy,b.evolved,u.evolution]).toEqual([89.5,0,undefined])
})

test('a real river clear unlocks a second healer whose projectile alone pushes in the boat lane',()=>{
 const p=fresh()
 expect(upgrade(p,13)).toBe(false)
 playFestival(1,p)
 expect(p.eventGuards).toContain(13)
 expect(upgrade(p,6)).toBe(true)
 p.team.splice(0,2,6,13)
 const b=new Battle({...makeLevel('event',1),tiles:[],weather:0,mod:0,
  waves:[[{id:0,row:0,at:500}]]},decode(JSON.stringify(p)))
 expect(guards[6].role).toBe(guards[13].role)
 expect(pathsFor(13)).toEqual(['mugwort','drum','ferry'])
 expect(b.deploy(6,1,2)).toBe('')
 expect(b.deploy(13,0,2)).toBe('')
 const foam=b.at(1,2)!,singer=b.at(0,2)!
 expect(canEvolveUnit(singer)).toBe(true)
 const before=b.energy
 for(const {id} of routes)expect(b.evolve(singer,id)).toContain('不属于')
 expect(b.energy).toBe(before)
 expect(b.evolve(foam,'pearl')).toBe('')
 b.start()
 expect(b.eventAction(3,2)).toBe('')
 const target=b.spawn(mobId(0,1),2,6)
 target.speed=0;target.hp=1000
 foam.timer=0;singer.timer=20
 b.advance(.4)
 expect(target.x).toBe(6)
 singer.timer=0;singer.hp=50
 b.build.stacks.remedy=1
 b.advance(.5)
 expect(singer.hp).toBe(147)
 expect(target.x).toBe(6.5)
 expect(b.ultimates).toBe(0)
 expect([...b.evolutionCounts]).toEqual([[6,1]])
})

test('an unevolved healer skips the fallen, respects range and heals the lowest fraction while shooting once',()=>{
 const {b,u,deploy,enemy,act}=field()
 const dead=deploy(0,1),far=deploy(4,2),other=deploy(1,0),patient=deploy(3,1,6)
 dead.hp=0;far.hp=1;other.hp=60;patient.hp=70
 const e=enemy()
 act()
 expect([dead.hp,far.hp,other.hp,patient.hp]).toEqual([0,1,60,122])
 expect(b.shots.map(s=>s.to)).toEqual([e])
 expect(b.shots[0].flight).toBeUndefined()
 expect(u.casts).toBe(1)
 expect(u.timer).toBe(u.cd)
 b.advance(.5)
 expect(patient.hp).toBe(122)
 expect(e.hp).toBe(e.max-u.atk)
})

for(const {id,price,heal,period} of routes){
 test(id+' charges once for healing, firing or both, with real cooldowns and one finisher',()=>{
  const {b,u,deploy,enemy,act}=field(id)
  const ally=deploy(0,2)
  act()
  expect(u.evolution!.rounds).toBe(0)
  expect(u.timer).toBeLessThanOrEqual(0)
  ally.hp=10
  act()
  expect([u.casts,u.evolution!.rounds,ally.hp]).toEqual([0,1,10+heal])
  expect(u.timer).toBe(u.cd)
  b.pause();b.advance(4);b.pause()
  expect(u.timer).toBe(u.cd)
  ally.hp=ally.max
  enemy()
  b.advance(u.cd-.1)
  expect(u.evolution!.rounds).toBe(1)
  b.advance(.2)
  expect([u.casts,u.evolution!.rounds]).toEqual([1,2])
  while(!ultimateReady(u.evolution!))act()
  ally.hp=10
  act()
  expect(ally.hp).toBe(62)
  expect([u.casts,u.evolution!.rounds,b.ultimates]).toEqual([period-1,period,1])
  expect(b.effects.filter(f=>f.text===evolutions[id].ultimate)).toHaveLength(1)
  expect(b.shots.at(-1)!.flight).toEqual({id,burst:true})
  expect(b.shots[0].flight).toEqual({id,burst:false})
 })

 test(id+' uses the live remedy preview, applies incoming healing once, caps health and allows self-care',()=>{
  const {b,u,deploy,act}=field(id)
  const ally=deploy(2,2)
  const s=b.build.stacks
  expect(evolutionAttack(id,s)).toContain('主疗 '+heal)
  s.remedy=s.nurse=s.hunger=1
  expect(evolutionText(u.evolution!,s)).toContain('主疗 '+(heal+45))
  ally.hp=10
  act()
  expect(ally.hp).toBeCloseTo(10+(heal+45)*1.4*.5)
  ally.hp=ally.max-1
  act()
  expect(ally.hp).toBe(ally.max)
  u.hp=30
  act(true)
  expect(u.hp).toBeCloseTo(30+97*.7)
  expect(u.casts).toBe(0)
 })

 test(id+' ignores stealth, eclipse, targets behind or outside the field, and never blocks a heal on a full queue',()=>{
  const {b,u,enemy,act}=field(id)
  b.festival!.phase=3
  const hidden=enemy(2,3)
  hidden.hidden=true;hidden.root=5
  enemy(2,1);enemy(2,9.55);enemy(2,5.1);enemy(0,3)
  act()
  expect(b.shots).toHaveLength(0)
  expect(u.evolution!.rounds).toBe(0)
  const visible=enemy(2,5)
  for(let i=0;i<MAX_SHOTS;i++)b.shoot(u,visible,0)
  act()
  expect(u.evolution!.rounds).toBe(0)
  u.hp=30
  act()
  expect([u.casts,u.hp,u.evolution!.rounds,b.shots.length]).toEqual([0,30+heal,1,MAX_SHOTS])
  b.shots.pop()
  act()
  expect(b.shots.at(-1)!.to).toBe(visible)
  expect(u.casts).toBe(1)
 })

 test(id+' cannot rewrite a base water shot or reset its owner’s cooldown mid-flight',()=>{
  const {b,u,enemy,deploy,act}=field()
  const e=enemy(),other=enemy(3),ally=deploy(2,2)
  act()
  const old=structuredClone(u)
  ally.hp=40
  expect(b.evolve(u,id)).toBe('')
  expect(u).toMatchObject(old)
  expect(b.shots[0].flight).toBeUndefined()
  b.advance(.5)
  expect(e.hp).toBe(e.max-u.atk)
  expect(e.mark).toBe(1)
  expect(other.hp).toBe(other.max)
  expect(ally.hp).toBe(40)
  expect(u.evolution!.rounds).toBe(0)
 })

 test(id+' refunds only actual spend, undoes preparation and leaves no permanent state after restart',()=>{
  const p=squadFor(6),prior=structuredClone(p)
  const b=new Battle({...campaign[1],tiles:[19],terrain:6,mod:0},p)
  const initial=b.energy
  expect(b.deploy(6,1,2)).toBe('')
  const u=b.at(1,2)!
  expect(u.paid).toBe(50)
  expect(evolutions[id]).toMatchObject({guard:6,cost:price,period})
  expect(b.evolve(u,id)).toBe('')
  expect(b.evolve(u,id)).toContain('已经进化')
  expect(b.refund(u)).toBe(50+price)
  expect(b.recycle(1,2)).toBe('')
  expect([b.energy,b.evolved,b.placed]).toEqual([initial,0,0])
  expect(b.deploy(6,1,2)).toBe('')
  const live=b.at(1,2)!
  expect(live.evolution).toBeUndefined()
  expect(b.evolve(u,id)).not.toBe('')
  b.start()
  expect(b.evolve(live,id)).toBe('')
  expect(b.refund(live)).toBe(Math.floor((price+50)*.6))
  b.build.stacks.rebate=1
  const before=b.energy
  expect(b.recycle(1,2)).toBe('')
  expect(b.energy-before).toBe(Math.floor((price+50)*.85))
  expect([...b.evolutionCounts]).toEqual([[6,1]])
  expect(p).toEqual(prior)
  const again=new Battle(campaign[0],decode(JSON.stringify(p)))
  expect(again.deploy(6,3,0)).toBe('')
  expect(again.at(3,0)!.evolution).toBeUndefined()
  expect(again.evolved+again.ultimates+again.shots.length).toBe(0)
 })
}

test('pearl lifts interference on the primary patient, then all nearby wounded, and holds only the front enemy',()=>{
 const {b,u,deploy,enemy,act}=field('pearl')
 const lower=deploy(2,2),other=deploy(3,1),out=deploy(3,0),dead=deploy(0,1)
 lower.hp=20;other.hp=50;out.hp=10;dead.hp=0
 lower.jam=other.jam=out.jam=dead.jam=8
 const rear=enemy(2,5),front=enemy(2,3)
 act()
 expect([lower.hp,other.hp,out.hp,dead.hp]).toEqual([72,50,10,0])
 expect(lower.jam).toBeLessThanOrEqual(0)
 expect(other.jam).toBeGreaterThan(7)
 expect(b.shots.map(s=>s.to)).toEqual([front])
 b.advance(.35)
 expect(front.hp).toBeCloseTo(1000-u.atk*.75)
 expect(front.root).toBeLessThanOrEqual(0)
 act(true)
 expect([lower.hp,other.hp,out.hp]).toEqual([124,102,10])
 expect(other.jam).toBeLessThanOrEqual(0)
 expect(out.jam).toBeGreaterThan(7)
 expect(b.recycle(1,2)).toBe('')
 b.advance(.35)
 expect(front.root).toBeGreaterThan(1.7)
 expect(rear.hp).toBe(1000)
})

test('conch follows a moving front and heals the actual impact lane once, even after the source is gone',()=>{
 const {b,u,deploy,enemy,act}=field('conch')
 const a=deploy(5,0),c=deploy(6,0),old=deploy(5,1),dead=deploy(7,0,1)
 const local=enemy(2,6),front=enemy(1,4)
 a.hp=c.hp=old.hp=50;dead.hp=0
 b.build.stacks.remedy=b.build.stacks.hunger=b.build.stacks.nurse=1
 act()
 expect(b.shots.map(s=>s.to)).toEqual([front])
 expect(a.hp).toBe(50)
 front.y=0
 b.advance(.6)
 expect(front.hp).toBeCloseTo(1000-u.atk*1.3)
 expect(local.hp).toBe(1000)
 expect(a.hp).toBeCloseTo(50+14*.7)
 expect(c.hp).toBeCloseTo(a.hp)
 expect([old.hp,dead.hp]).toEqual([50,0])
 front.y=1
 u.poison=old.poison=8
 act(true)
 expect(u.poison).toBe(0)
 expect(old.poison).toBeGreaterThan(7)
 expect(b.recycle(1,2)).toBe('')
 const hp=old.hp
 old.poison=0
 b.advance(.6)
 expect(old.hp).toBeCloseTo(hp+36*.7)
})

test('coral selects the first marked enemy, snapshots splash victims and does not mark, reveal or pierce them',()=>{
 const {b,u,enemy,act}=field('coral')
 const front=enemy(2,3),back=enemy(2,6),main=enemy(2,4)
 back.mark=main.mark=1;back.markTime=main.markTime=3
 const side=enemy(3,4.5),hidden=enemy(1,4),outside=enemy(3,5)
 hidden.hidden=true;hidden.root=3
 side.shield=20
 act()
 expect(b.shots.map(s=>s.to)).toEqual([main])
 b.advance(.5)
 expect(main.hp).toBe(1000-u.atk)
 expect(front.hp).toBeCloseTo(1000-u.atk*.6)
 expect(front.mark).toBe(-1)
 expect(side.shield).toBeCloseTo(20-u.atk*.6)
 expect([outside.hp,hidden.hp,back.hp]).toEqual([1000,1000,1000])
 main.id=mobId(6,1);main.hp=u.atk/2
 act(true)
 expect(b.recycle(1,2)).toBe('')
 b.advance(.5)
 expect(back.hp).toBeCloseTo(1000-u.atk*1.2)
 expect(hidden.hp).toBe(1000)
 const children=b.enemies.filter(e=>e.child)
 expect(children).toHaveLength(2)
 expect(children.every(e=>e.hp===e.max)).toBe(true)
})

test('foam keeps the ordinary escort heal, including the hunger penalty but never the guard nurse bonus',()=>{
 const b=new Battle({...campaign[10],mod:0,weather:0,terrain:0,tiles:[]},squadFor(6))
 b.enemies=[]
 expect(b.deploy(6,1,2)).toBe('')
 const tree=b.at(2,2)!,u=b.at(1,2)!
 expect(tree.tree).toBe(true)
 expect(b.evolve(u,'pearl')).toBe('')
 const s=b.build.stacks
 s.hunger=s.nurse=s.remedy=1
 tree.hp=200;u.timer=0
 b.start();b.advance(STEP)
 expect(tree.hp).toBeCloseTo(200+(6*STEP+97)*.5)
 expect(tree.shielded).toBe(false)
})

for(const {id} of routes)test(id+' keeps ordinary tide reactions and never transfers a lost projectile to a different target',()=>{
 const {b,enemy,act}=field(id)
 const main=enemy(),other=enemy(2,4.5)
 main.mark=0;main.markTime=3
 act(true)
 main.hp=0
 b.advance(STEP)
 expect(b.shots).toHaveLength(0)
 expect(other.hp).toBe(1000)
 expect(b.fields.active).toHaveLength(0)
 other.mark=0;other.markTime=3
 act()
 b.advance(.6)
 expect(other.mark).toBe(1)
 expect(b.fields.counts.get('life')).toBe(1)
 expect(other.root).toBeGreaterThan(1)
})

test('an opening clear records one paid foam evolution, freezes it at each draft and persists only the recruitment',()=>{
 const p=squadFor(6),b=new Battle(campaign[0],p)
 expect(b.deploy(6,2,2)).toBe('')
 const u=b.at(2,2)!
 expect(b.evolve(u,'conch')).toBe('')
 b.start()
 let picks=0
 while(b.active&&b.time<b.total*32){
  b.advance(.2)
  if(b.drafting){
   const rounds=u.evolution!.rounds
   b.advance(20)
   expect(u.evolution!.rounds).toBe(rounds)
   pickBoon(b);picks++
  }
 }
 expect([b.phase,picks,b.escaped,b.placed,b.evolved]).toEqual(['won',Math.floor(b.total/2),0,1,1])
 expect(b.ultimates).toBeGreaterThan(0)
 expect(b.ultimates).toBe(Math.floor(u.evolution!.rounds/4))
 expect(settle(p,b.result())).toBeTruthy()
 const saved=JSON.stringify(p)
 expect(saved).not.toMatch(/conch|evolution|ultimates|flight/)
 const restored=decode(saved)
 expect(settle(restored,b.result())).toBeNull()
 const restart=new Battle(campaign[0],restored)
 expect(restart.deploy(6,2,2)).toBe('')
 expect(restart.at(2,2)!.evolution).toBeUndefined()
 expect(restart.evolved+restart.ultimates).toBe(0)
})

test('a real remedy draft updates all three previews and the next heal without changing the profile',()=>{
 const p=squadFor(6)
 // The prior kill count seeds the same third-run hand as in the browser.
 p.kills=74
 // Two legal wins on the tutorial set the draft stream for the third run.
 for(let run=0;run<2;run++){
  const b=new Battle(campaign[0],p)
  expect(b.deploy(6,2,2)).toBe('')
  expect(b.evolve(b.at(2,2)!,'conch')).toBe('')
  b.start()
  while(b.active&&b.time<b.total*32){b.advance(.2);pickBoon(b)}
  expect(b.phase).toBe('won')
  expect(settle(p,b.result())).toBeTruthy()
 }
 const before=structuredClone(p),b=new Battle(campaign[0],p)
 expect(b.deploy(6,2,2)).toBe('')
 const u=b.at(2,2)!
 b.start();b.advance(90)
 const offer=b.build.choices.find(c=>c.id==='remedy')!
 expect(offer?.card.name).toBe('回潮')
 expect(b.skillText(6)).toContain('基础回复 52')
 expect(b.chooseBoon(offer)).toBe(true)
 expect(b.skillText(6)).toContain('基础回复 97')
 for(const {id,heal} of routes)expect(evolutionAttack(id,b.build.stacks)).toContain('主疗 '+(heal+45))
 expect(b.evolve(u,'coral')).toBe('')
 // The first fog hit is still ticking while the coral healer acts.
 expect(u.poison).toBeGreaterThan(STEP)
 u.hp=20;u.timer=0
 b.advance(STEP)
 expect(u.hp).toBeCloseTo(20-10*STEP+77)
 expect(p).toEqual(before)
 expect(new Battle(campaign[0],p).skillText(6)).toContain('基础回复 52')
})

test('the same formation can field two independent healers, with no inherited shots, charge or branch after death',()=>{
 const {b,u,deploy,enemy,act}=field('pearl')
 const second=deploy(2,2,6)
 expect(b.evolve(second,'conch')).toBe('')
 const target=enemy(2,6)
 act(true)
 expect([second.casts,second.evolution!.rounds]).toEqual([0,0])
 u.hp=0
 b.advance(STEP)
 expect(b.at(1,2)).toBeUndefined()
 const freshUnit=deploy(1,2,6)
 expect(freshUnit.evolution).toBeUndefined()
 expect(freshUnit.casts).toBe(0)
 b.advance(.8)
 expect(target.root).toBeGreaterThan(1.5)
 expect(second.evolution).toEqual({id:'conch',rounds:0})
 expect([...b.evolutionCounts]).toEqual([[6,2]])
 expect(b.ultimates).toBe(1)
})

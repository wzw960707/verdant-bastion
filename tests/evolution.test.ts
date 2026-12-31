import {expect,test} from 'vitest'
import {Battle,MAX_SHOTS,STEP} from '../src/game/battle'
import {canEvolveUnit,evolutions,pathsFor,pathsForUnit,ultimateReady,type EvolutionId} from '../src/game/evolution'
import {campaign,makeLevel,makeWorldLevel} from '../src/game/levels'
import {bossId} from '../src/game/content'
import {buyRelic,equipRelic} from '../src/game/relics'
import {specialChallenges} from '../src/game/worlds'
import {fresh,stats} from '../src/game/profile'
import {fullSquad,pickBoon} from './battleActions'

function range(id?:EvolutionId,level=campaign[1]){
 const b=new Battle({...level,weather:0,mod:0,goal:0,terrain:0,tiles:[],
  waves:[[{at:0,row:4,id:0},{at:900,row:4,id:0}]]},fresh())
 b.enemies=[]
 expect(b.deploy(0,0,2)).toBe('')
 const u=b.units[0]
 b.start()
 if(id)expect(b.evolve(u,id)).toBe('')
 const target=(row:number,x:number,hp=1000,kind=0)=>{
  const e=b.spawn(kind,row,x)
  e.hp=e.max=hp;e.speed=0
  return e
 }
 const fire=()=>{u.timer=0;b.advance(STEP)}
 return {b,u,target,fire}
}

const archerIds=pathsFor(0)
test('a second guard can take the last affordable branch without sharing the first choice',()=>{
 const b=new Battle(campaign[0],fresh())
 const first=b.at(1,0)!,second=b.at(1,4)!
 b.energy=190
 expect(b.evolve(first,'thorn')).toBe('')
 expect(b.energy).toBe(80)
 const before=structuredClone([b.units,b.effects,b.energy,b.evolved])
 expect(b.canEvolveAgain()).toBe(true)
 expect(b.evolutionQuote(second,'wind')).toContain('还需 10')
 expect(b.evolutionQuote(second,'moon')).toBe(80)
 expect(b.evolve(first,'moon')).toContain('已经')
 expect([b.units,b.effects,b.energy,b.evolved]).toEqual(before)
 expect(b.evolve(second,'moon')).toBe('')
 expect(first.evolution?.id).toBe('thorn')
 expect(second.evolution?.id).toBe('moon')
 expect(b.evolutionCounts.get(0)).toBe(2)
 expect(b.energy).toBe(0)
 expect(b.canEvolveAgain()).toBe(false)
})

test('discounted quotes work during a paused preview, purchases only after resume',()=>{
 const p=fresh()
 p.relicState=equipRelic(buyRelic(p.relicState,'molt',10000)!.state,0,'molt')!
 const b=new Battle(campaign[0],p),bow=b.at(1,0)!
 const cost=b.evolutionCost('moon')
 expect(cost).toBeLessThan(evolutions.moon.cost)
 b.start()
 b.energy=cost-.01
 expect(b.canEvolveAgain()).toBe(false)
 b.energy=cost
 b.pause()
 expect(b.evolutionQuote(bow,'moon')).toBe(cost)
 expect(b.canEvolveAgain()).toBe(false)
 expect(b.evolve(bow,'moon')).toContain('无法进化')
 b.pause()
 expect(b.canEvolveAgain()).toBe(true)
 expect(b.evolve(bow,'moon')).toBe('')
 expect(b.energy).toBe(0)
 expect(b.canEvolveAgain()).toBe(false)
})

test('a large balance cannot extend a chain past the cumulative challenge budget',()=>{
 const i=specialChallenges.findIndex(s=>s.objective.kind==='resources')
 const b=new Battle(makeWorldLevel('special',i),fresh())
 const goal=b.world!.stage.objective
 if(goal.kind!=='resources')throw new Error('Expected a resource challenge')
 expect(b.deploy(0,0,0)).toBe('')
 expect(b.deploy(0,0,1)).toBe('')
 expect(b.deploy(0,0,2)).toBe('')
 b.energy=500
 b.world!.spent=goal.limit-170
 expect(b.evolve(b.at(0,0)!,'wind')).toBe('')
 expect(b.canEvolveAgain()).toBe(true)
 expect(b.evolutionQuote(b.at(0,1)!,'wind')).toContain('上限')
 expect(b.evolve(b.at(0,1)!,'moon')).toBe('')
 expect(b.world!.spent).toBe(goal.limit)
 expect(b.recycle(0,0)).toBe('')
 expect(b.evolve(b.at(0,2)!,'moon')).toContain('上限')
 expect(b.canEvolveAgain()).toBe(false)
 expect(b.energy).toBeGreaterThan(100)
})

test('only living unevolved guards with routes count, even outside the current team',()=>{
 const b=new Battle({...campaign[1],goal:2,terrain:0,tiles:[]},fresh())
 expect(b.at(2,2)?.tree).toBe(true)
 expect(b.canEvolveAgain()).toBe(false)
 expect(b.deploy(0,0,0)).toBe('')
 const u=b.at(0,0)!
 const lantern={...u,id:12,uid:++b.nextId,x:1.5}
 b.units.push(lantern)
 u.hp=0
 expect(b.canEvolveAgain()).toBe(true)
 expect(b.evolve(lantern,'hearth')).toBe('')
 expect(b.canEvolveAgain()).toBe(false)
 u.hp=u.max
 b.profile.team=b.profile.team.filter(id=>id!==u.id)
 expect(b.canEvolveAgain()).toBe(true)
 expect(b.evolve(u,'wind')).toBe('')
 expect(b.energy).toBeGreaterThan(100)
 expect(b.canEvolveAgain()).toBe(false)
})

test('a swallowed last guard is unavailable until released',()=>{
 const b=new Battle(makeWorldLevel('story',1),fresh())
 expect(b.deploy(0,0,0)).toBe('')
 const u=b.at(0,0)!,boss=b.spawn(bossId(5,0),2)
 b.start()
 expect(b.canEvolveAgain()).toBe(true)
 b.advance(4)
 expect(b.swallowed(u)).toBe(true)
 expect(b.canEvolveAgain()).toBe(false)
 expect(b.evolutionQuote(u,'moon')).toContain('吞噬')
 b.hurt(boss,10000,0,true,'maw')
 expect(b.canEvolveAgain()).toBe(true)
})

for(const id of archerIds){
 const path=evolutions[id]
 test(id+' is local to one unit, keeps stats, costs exactly once and resets on restart',()=>{
  const p=fresh()
  p.levels[0]=5;p.talents[0]=1;p.equipment[0]=1
  const before=structuredClone(p)
  const b=new Battle(campaign[0],p),bow=b.at(1,0)!
  expect(b.deploy(0,3,0)).toBe('')
  const paid=b.at(3,0)!,start=b.energy
  const {atk,cd,max,timer,uid}=paid
  expect(b.evolve(paid,id)).toBe('')
  expect(b.energy).toBe(start-path.cost)
  expect(bow.evolution).toBeUndefined()
  expect(paid).toMatchObject({atk,cd,max,timer,uid,paid:stats(p,0).cost})
  for(const other of archerIds)expect(b.evolve(paid,other)).toContain('已经')
  expect(b.energy).toBe(start-path.cost)
  expect(b.placed).toBe(1)
  expect(b.refund(paid)).toBe(75+path.cost)
  expect(b.recycle(3,0)).toBe('')
  expect(b.placed).toBe(0)
  expect(b.energy).toBe(200)
  expect(b.evolved).toBe(0)
  expect(b.evolve(bow,id)).toBe('')
  expect(b.recycle(1,0)).toBe('')
  expect(b.energy).toBe(200)
  expect(b.placed).toBe(0)
  expect(b.deploy(0,1,0)).toBe('')
  expect(b.at(1,0)!.evolution).toBeUndefined()
  expect(b.evolve(bow,id)).not.toBe('')
  expect(p).toEqual(before)
  expect(new Battle(b.level,p).units.every(v=>!v.evolution)).toBe(true)
 })
 test(id+' refunds the actual discounted deployment plus evolution at the combat rate, rounded once',()=>{
  for(const rebate of [0,1]){
   const {b}=range()
   b.build.stacks.coupon=1
   b.build.stacks.rebate=rebate
   b.build.traits.set(0,'frugal')
   expect(b.deploy(0,0,0)).toBe('')
   const u=b.at(0,0)!
   expect(u.paid).toBe(39)
   expect(b.evolve(u,id)).toBe('')
   const before=b.energy
   expect(b.recycle(0,0)).toBe('')
   expect(b.energy-before).toBe(Math.floor((39+path.cost)*(rebate?.85:.6)))
   expect(b.placed).toBe(2)
  }
 })
 test(id+' respects hidden, range, eclipse, cooldown and no-target rules',()=>{
  const {b,u,fire,target}=range(id,makeLevel('event',2))
  b.festival!.phase=3
  target(2,2).hidden=true
  target(2,.05)
  target(2,9.56)
  target(2,4.5)
  fire()
  expect(u.evolution!.rounds).toBe(0)
  expect(u.casts).toBe(0)
  expect(b.eventAction(1,2)).toBe('')
  fire()
  expect(u.casts).toBe(1)
  expect(u.timer).toBeCloseTo(u.cd*(id==='thorn'?1.25:1))
  b.advance(.1)
  expect(u.evolution!.rounds).toBe(1)
 })
 test(id+' carries its own charge across real drafts and finishes the opening with a fresh profile',()=>{
  const b=new Battle(campaign[0],fullSquad()),u=b.at(1,0)!
  expect(b.evolve(u,id)).toBe('')
  expect(b.deploy(0,3,0)).toBe('')
  b.start()
  let drafts=0
  while(b.active&&b.time<b.total*32){
   b.advance(.1)
   if(!b.drafting)continue
   const rounds=u.evolution!.rounds
   expect(b.evolve(b.at(1,4)!,'moon')).not.toBe('')
   b.advance(30)
   pickBoon(b)
   expect(u.evolution!.rounds).toBe(rounds)
   drafts++
  }
  expect(b.phase).toBe('won')
  expect(drafts).toBe(Math.floor(b.total/2))
  expect(b.ultimates).toBeGreaterThan(0)
  expect(b.ultimates).toBe(Math.floor(u.evolution!.rounds/path.period))
  expect(b.evolve(b.at(1,4)!,'moon')).not.toBe('')
  expect(b.result().placed).toBe(1)
  expect(b.profile).not.toHaveProperty('evolutions')
 })
}

test('invalid evolution commands are side-effect free, including stale and foreign references',()=>{
 const b=new Battle(campaign[0],fresh()),bow=b.at(1,0)!
 b.start()
 b.energy=79.9
 const snapshot=()=>JSON.stringify([b.units,b.energy,b.placed,b.evolved,b.effects,b.message])
 const before=snapshot()
 expect(b.evolve(bow,'moon')).toContain('还需 1')
 expect(b.evolve(bow,'constructor' as EvolutionId)).not.toBe('')
 expect(b.evolve({...bow},'wind')).not.toBe('')
 expect(b.evolve(b.at(0,1)!,'wind')).toContain('不属于')
 expect(b.evolve(new Battle(campaign[0],fresh()).at(1,0)!,'wind')).not.toBe('')
 expect(snapshot()).toBe(before)
 b.energy=80;b.pause()
 expect(b.evolve(bow,'moon')).not.toBe('')
 b.pause()
 bow.hp=0
 expect(b.evolve(bow,'moon')).not.toBe('')
 expect(b.energy).toBe(80)
})

test('wind prioritizes its own lane, then supports both sides and all rows on the fifth volley',()=>{
 const {b,u,target,fire}=range('wind')
 const low=target(3,4),high=target(1,5),own=target(2,8)
 target(1,6);target(4,5);target(0,8)
 fire()
 expect(b.shots.map(s=>s.to)).toEqual([own,high,low])
 expect(b.shots.map(s=>s.atk)).toEqual([u.atk*.85,u.atk*.6,u.atk*.6])
 own.hp=0;b.shots=[]
 fire()
 expect(b.shots.map(s=>s.to)).toEqual([low,high])
 b.shots=[];u.evolution!.rounds=4
 expect(ultimateReady(u.evolution!)).toBe(true)
 b.build.stacks.volley=1
 fire()
 expect(b.shots.map(s=>s.to.y)).toEqual([3,3,3,0,1,4])
 expect(b.shots.slice(3).every(s=>s.atk===u.atk)).toBe(true)
 expect(b.ultimates).toBe(1)
 b.shots=Array.from({length:MAX_SHOTS-1},()=>({...b.shots[0]}))
 fire()
 expect(b.shots).toHaveLength(MAX_SHOTS)
})

test('thorn pierces the nearest three without spending shields, and the fourth spear pierces the whole lane',()=>{
 const {b,u,target,fire}=range('thorn')
 const rear=target(2,7),side=target(1,4)
 const front=[target(2,5),target(2,4),target(2,6,1000,2)]
 for(const e of front)e.shield=500
 fire()
 for(const e of front){expect(e.hp).toBe(1000-u.atk);expect(e.shield).toBe(500)}
 expect(rear.hp).toBe(1000)
 u.evolution!.rounds=3
 fire()
 expect(rear.hp).toBe(1000-u.atk*1.6)
 expect(side.hp).toBe(1000)
 expect(b.ultimates).toBe(1)
})

test('moon binds the healthiest target on impact only and bursts once even in a three-arrow volley',()=>{
 const {b,u,target,fire}=range('moon')
 const near=target(2,3.1),main=target(2,4.1,1200),side=target(1,4.1),far=target(0,4.1),hidden=target(3,5.1,1000,10)
 fire()
 expect(b.shots[0].to).toBe(main)
 expect(main.root).toBeLessThanOrEqual(0)
 b.advance(.6)
 expect(main.root).toBeGreaterThan(.45)
 expect(side.root).toBeLessThanOrEqual(0)
 u.evolution!.rounds=3;u.casts=2;b.build.stacks.volley=1
 fire()
 expect(b.shots.map(s=>s.binding)).toEqual(['bloom',undefined,undefined])
 b.advance(.8)
 expect(hidden.hidden).toBe(true)
 expect(main.root).toBeGreaterThan(1.65)
 for(const e of [near,side]){
  expect(e.hp).toBe(1000-u.atk)
  expect(e.root).toBeCloseTo(main.root)
 }
 for(const e of [far,hidden])expect(e.hp).toBe(1000)
 expect(b.ultimates).toBe(1)
})

test('arrows already in flight keep their original effect before evolution and after recycling',()=>{
 const {b,u,target,fire}=range()
 const e=target(2,4)
 u.casts=1;fire()
 const timer=u.timer
 expect(b.evolve(u,'moon')).toBe('')
 expect(u.timer).toBe(timer)
 expect(u.casts).toBe(2)
 b.advance(.65)
 expect(e.root).toBeLessThanOrEqual(0)
 fire()
 expect(b.shots).toHaveLength(2)
 b.recycle(0,2)
 b.advance(.65)
 expect(e.root).toBeGreaterThan(0)
})

test('wind side arrows advance from finite launch points and actually hit their assigned rows',()=>{
 const {b,u,target,fire}=range('wind')
 const targets=[target(2,3),target(1,3),target(3,3)]
 fire()
 expect(b.shots.every(s=>Number.isFinite(s.x)&&Number.isFinite(s.y))).toBe(true)
 b.advance(.6)
 expect(b.shots).toHaveLength(0)
 expect(targets.map(e=>e.max-e.hp)).toEqual([u.atk*.85,u.atk*.6,u.atk*.6])
})

function wallRange(id?:EvolutionId){
 const b=new Battle({...campaign[1],weather:0,mod:0,goal:0,terrain:0,tiles:[],
  waves:[[{at:999,row:2,id:0}]]},fullSquad())
 b.enemies=[];b.units=[];b.energy=2000
 expect(b.deploy(2,2,2)).toBe('')
 const u=b.at(2,2)!
 b.start()
 if(id)expect(b.evolve(u,id)).toBe('')
 const foe=(row=u.y,x=u.x+.55,hp=5000)=>{
  const e=b.spawn(0,row,x);e.hp=e.max=hp;e.speed=0;e.timer=99
  return e
 }
 const step=()=>b.advance(STEP)
 return {b,u,foe,step}
}

test('the escort ancient tree is never an evolution target or recyclable guard',()=>{
 const b=new Battle({...campaign[1],goal:2,weather:0,mod:0,terrain:0,tiles:[],
  waves:[[{at:999,row:2,id:0}]]},fresh())
 const tree=b.units.find(u=>u.tree)!
 expect(tree.id).toBe(2)
 expect(canEvolveUnit(tree)).toBe(false)
 expect(pathsForUnit(tree)).toEqual([])
 const snapshot=structuredClone([b.energy,b.effects,b.evolved])
 expect(b.evolve(tree,'bastion')).toContain('古树')
 expect(b.recycle(2,2)).toContain('古树')
 expect(b.refund(tree)).toBe(0)
 expect([b.energy,b.effects,b.evolved]).toEqual(snapshot)
})

test('wall routes dispatch to melee actions and keep their own local state',()=>{
 for(const id of ['bastion','bramble','root'] as const){
  const {b,u,foe,step}=wallRange(id),e=foe()
  u.timer=0
  step()
  expect(e.hp).toBeLessThan(e.max)
  expect(u.casts).toBe(1)
  if(id==='bastion')expect(u.wallBlocks).toBe(1)
  else expect(u.wallBlocks).toBe(0)
  expect(b.shots).toHaveLength(0)
 }
})

test('bastion layers cap at two and each direct hit consumes exactly one layer',()=>{
 const {b,u,foe,step}=wallRange('bastion'),e=foe()
 u.evolution!.rounds=3
 u.timer=0
 step()
 expect(u.wallBlocks).toBe(2)
 expect(e.hp).toBeLessThan(e.max)
 for(const left of [1,0]){
  e.timer=0
  const before=u.hp
  step()
  expect(u.wallBlocks).toBe(left)
  expect(u.hp).toBeGreaterThanOrEqual(before)
 }
 e.timer=0
 const before=u.hp
 step()
 expect(u.wallBlocks).toBe(0)
 expect(u.hp).toBeLessThan(before)
 b.wallBlock(u,5)
 expect(u.wallBlocks).toBe(2)
})

test('bramble takes a direct hit, roots the attacker and counterattacks once',()=>{
 const {u,foe,step}=wallRange('bramble'),e=foe()
 u.timer=0
 step()
 expect(e.hp).toBeLessThan(e.max)
 const before=e.hp
 e.timer=0
 u.hp=500
 step()
 expect(u.hp).toBeLessThan(500+1)
 expect(e.hp).toBeCloseTo(before-u.atk*.72-e.attack*.35,5)
 expect(e.root).toBeGreaterThan(.7)
})

test('root sweeps adjacent lanes and heals itself once per melee round',()=>{
 const {u,foe,step}=wallRange('root')
 const own=foe(2,u.x+.7),side=foe(1,u.x+.7)
 u.evolution!.rounds=3;u.hp=500;u.timer=0
 step()
 expect(own.hp).toBeLessThan(own.max)
 expect(side.hp).toBeLessThan(side.max)
 expect(u.hp).toBeGreaterThan(590)
})

test('root ultimate adds the burst heal to nearby allies without reviving anyone',()=>{
 const {b,u,foe,step}=wallRange('root')
 expect(b.deploy(0,1,2)).toBe('')
 const ally=b.at(1,2)!;ally.hp=80
 const own=foe(2,u.x+.7),side=foe(1,u.x+.7)
 u.evolution!.rounds=3;u.hp=500;u.timer=0
 const dead=b.deploy(0,0,2)=== ''?b.at(0,2)!:undefined
 if(dead)dead.hp=0
 step()
 expect(own.hp).toBeLessThan(own.max)
 expect(side.hp).toBeLessThan(side.max)
 expect(u.hp).toBeGreaterThan(500+90)
 expect(ally.hp).toBeGreaterThan(80)
 if(dead)expect(dead.hp).toBe(0)
 expect(b.ultimates).toBe(1)
})

test('wall evolution fee is included once in combat recycling and retains its route count',()=>{
 const {b,u}=wallRange()
 const start=b.energy
 expect(b.evolve(u,'root')).toBe('')
 const before=b.energy
 expect(b.recycle(2,2)).toBe('')
 expect(b.energy-before).toBe(Math.floor((100+evolutions.root.cost)*.6))
 // Combat reports retain a route that was used before recycling.
 expect(b.evolutionCounts.get(2)).toBe(1)
 expect(b.energy-start).toBe(Math.floor((100+evolutions.root.cost)*.6)-evolutions.root.cost)
})

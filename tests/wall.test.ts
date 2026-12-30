import {expect,test} from 'vitest'
import {pickBoon} from './battleActions'
import {Battle,STEP} from '../src/game/battle'
import {canEvolve,canEvolveUnit,evolutionIds,evolutionText,pathsFor,pathsForUnit,ultimateReady} from '../src/game/evolution'
import {campaign,makeLevel} from '../src/game/levels'
import {fresh} from '../src/game/profile'

const paths=['bastion','bramble','root'] as const
type Path=typeof paths[number]
const prices={bastion:100,bramble:105,root:95}

function arena(path?:Path,escort=false,event?:number){
 const b=new Battle({...event===undefined?campaign[1]:makeLevel('event',event),
  goal:escort?2:0,mod:0,weather:0,terrain:0,tiles:[],
  waves:[[{id:0,row:0,at:0},{id:0,row:0,at:800}]]},fresh())
 b.enemies=[]
 const deploy=(id:number,col:number,row:number)=>{
  expect(b.deploy(id,col,row)).toBe('')
  const u=b.at(col,row)!
  u.timer=90
  return u
 }
 const u=deploy(2,3,2)
 if(path)expect(b.evolve(u,path)).toBe('')
 b.start()
 const foe=(row=2,dx=.55,kind=0)=>{
  const e=b.spawn(kind,row,u.x+dx)
  e.attack=40;e.speed=0;e.timer=90;e.hp=e.max=5000;e.shield=0
  return e
 }
 const act=()=>{u.timer=0;b.advance(STEP)}
 return {b,u,deploy,foe,act}
}

test('an escort and a rockwood can coexist without sharing identity, eligibility, armour or shields',()=>{
 expect(pathsFor(2)).toEqual(paths)
 const {b,u,act,foe}=arena(undefined,true)
 const tree=b.at(2,2)!
 expect(canEvolve(tree)).toBe(false)
 expect(pathsForUnit(tree)).toEqual([])
 expect(canEvolveUnit(u)).toBe(true)
 expect(pathsForUnit(u)).toEqual(paths)
 const before=structuredClone([b.energy,b.units,b.effects,b.evolved])
 for(const id of evolutionIds)expect(b.evolve(tree,id)).toContain('古树')
 expect(b.recycle(2,2)).toContain('古树')
 expect(b.refund(tree)).toBe(0)
 expect([b.energy,b.units,b.effects,b.evolved]).toEqual(before)
 expect(b.evolve(u,'bastion')).toBe('')
 u.evolution!.rounds=3
 foe();act()
 expect(u.wallBlocks).toBe(2)
 expect(tree).toMatchObject({wallBlocks:0,shielded:false})
 expect(tree.evolution).toBeUndefined()
 expect(b.evolved).toBe(1)
 tree.hp=0;b.advance(STEP)
 expect(b.phase).toBe('lost')
})

for(const path of paths){
 test(path+' retains 35% bark damage, adds thorn and earth once, and never shoots an arrow',()=>{
  for(const wall of [0,1])for(const earth of [0,1]){
   const {b,u,foe}=arena(path)
   b.build.stacks.wall=wall;b.build.stacks.earth=earth
   const e=foe()
   e.timer=0
   b.advance(STEP)
   expect(u.hp).toBe(u.max-40)
   expect(e.max-e.hp).toBeCloseTo(40*(.35+.5*wall+.9*earth)+(path==='bramble'?u.atk*.72:0))
   expect(e.mark).toBe(-1)
   expect(b.shots).toEqual([])
   expect(u.evolution!.rounds).toBe(0)
   expect(evolutionText(u.evolution!,b.build.stacks)).toContain(wall?'85%':'35%')
  }
 })
 test(path+' rejects stale owners and preserves health, cooldown and payment on a mid-fight upgrade',()=>{
  for(const rebate of [0,1]){
   const p=fresh(),before=structuredClone(p),b=new Battle(campaign[0],p)
   const free=b.at(4,2)!,cost=prices[path]
   expect(b.evolve(free,path)).toBe('')
   expect(b.refund(free)).toBe(cost)
   expect(b.recycle(4,2)).toBe('')
   expect(b.energy).toBe(200)
   expect(b.evolved).toBe(0)
   b.build.stacks.coupon=1;b.build.stacks.rebate=rebate
   b.build.traits.set(2,'frugal')
   expect(b.deploy(2,4,2)).toBe('')
   const paid=b.at(4,2)!
   expect(paid.paid).toBe(51)
   b.start();paid.hp=520;paid.casts=5;paid.timer=.8
   const saved=b.energy
   b.pause()
   expect(b.evolve(paid,path)).not.toBe('')
   b.pause()
   expect(b.evolve(free,path)).not.toBe('')
   expect(b.evolve(paid,'wind')).not.toBe('')
   expect(b.energy).toBe(saved)
   b.energy=cost-.1
   expect(b.evolve(paid,path)).toContain('还需 1')
   b.energy=cost
   expect(b.evolve(paid,path)).toBe('')
   expect(b.evolve(paid,'root')).toContain('已经进化')
   expect(paid).toMatchObject({hp:520,casts:5,timer:.8,evolution:{id:path,rounds:0}})
   expect(b.energy).toBe(0)
   const refund=Math.floor((51+cost)*(rebate?.85:.6))
   expect(b.refund(paid)).toBe(refund)
   expect(b.recycle(4,2)).toBe('')
   expect(b.recycle(4,2)).not.toBe('')
   expect(b.energy).toBe(refund)
   expect(b.evolutionCounts.get(2)).toBe(1)
   expect(b.deploy(2,4,2)).toBe('')
   const next=b.at(4,2)!
   expect(next.evolution).toBeUndefined()
   expect(next.wallBlocks).toBe(0)
   expect(p).toEqual(before)
   expect(new Battle(b.level,p).evolved).toBe(0)
  }
 })
}

test('tree armour is spent before a shield, activates parry but not bark, thorn or poison',()=>{
 const {b,u,foe,act,deploy}=arena('bastion')
 const ally=deploy(0,2,1),far=deploy(0,0,1),dead=deploy(0,4,3)
 dead.hp=0
 const e=foe(2,.52,7)
 u.evolution!.rounds=3;act()
 expect(u.wallBlocks).toBe(2)
 expect(ally.shielded).toBe(true)
 expect(dead.shielded||far.shielded).toBe(false)
 expect(b.ultimates).toBe(1)
 u.shielded=true
 b.build.stacks.wall=b.build.stacks.parry=b.build.stacks.earth=1
 for(const layers of [1,0,0]){
  e.timer=0
  const hp=e.hp
  b.advance(STEP)
  expect(u.wallBlocks).toBe(layers)
  expect(u.hp).toBe(u.max)
  expect(u.poison).toBeLessThanOrEqual(0)
  expect(hp-e.hp).toBeCloseTo(80+40*.9)
  expect(e.slow).toBeGreaterThan(1)
 }
 expect(u.shielded).toBe(false)
 e.timer=0;b.advance(STEP)
 expect(u.hp).toBe(u.max-40)
 expect(u.poison).toBe(3)
})

test('tree armour cannot forge or consume ice festival credit for an active shield',()=>{
 const {b,u,foe,act}=arena('bastion',false,4)
 expect(b.eventAction(3,2)).toBe('')
 const e=foe()
 act()
 e.timer=0;b.advance(STEP)
 expect(u.shielded).toBe(true)
 expect(b.festival!.mastered).toBe(false)
 e.timer=0;b.advance(STEP)
 expect(u.shielded).toBe(false)
 expect(b.festival!.mastered).toBe(true)
})

test('poison and artillery splash cannot proc a direct-hit passive',()=>{
 for(const id of ['bastion','bramble'] as const){
  const {b,u,foe,deploy}=arena(id)
  const primary=deploy(0,3,1)
  const e=foe(1,1.6,5)
  if(id==='bastion')b.wallBlock(u,1)
  u.poison=2;u.hp=600;e.timer=0
  b.advance(STEP)
  expect(primary.hp).toBe(primary.max-40)
  expect(u.hp).toBeCloseTo(600-4*STEP-22)
  expect(e.hp).toBe(e.max)
  expect(e.root).toBeLessThanOrEqual(0)
  expect(u.wallBlocks).toBe(id==='bastion'?1:0)
 }
})

test('the third real swing primes exactly one enhanced counter and idle ticks cannot prime or consume it',()=>{
 const {b,u,foe,act}=arena('bramble')
 u.evolution!.rounds=2
 const e=foe(2,2,4)
 act()
 expect(ultimateReady(u.evolution!)).toBe(true)
 expect(b.ultimates).toBe(0)
 e.timer=0;b.advance(STEP)
 expect(e.max-e.hp).toBeCloseTo(.72*u.atk+.35*40)
 e.x=u.x+.5
 const before=e.hp
 act()
 expect(before-e.hp).toBeCloseTo(u.atk*1.3)
 expect(b.ultimates).toBe(1)
 e.x=u.x+2;act()
 u.shielded=true
 for(const ratio of [0,1.35,.72]){
  const hp=e.hp
  e.root=0;e.timer=0;b.advance(STEP)
  expect(hp-e.hp).toBeCloseTo(ratio?u.atk*ratio+40*.35:0)
  if(ratio)expect(e.root).toBeCloseTo(.8)
 }
})

test('one sweep heals once even with many targets, healing modifiers, a dead ally and a full effect queue',()=>{
 const {b,u,foe,act,deploy}=arena('root')
 const near=deploy(0,4,3),far=deploy(0,1,2),dead=deploy(0,2,1)
 near.hp=far.hp=60;dead.hp=0;u.hp=300
 const targets=[foe(1,1.3),foe(3,.45),foe(2,.25),foe(2,.8)]
 const hidden=foe(2,.2);hidden.hidden=true
 const missed=[hidden,foe(1,1.36),foe(0,.5),foe(2,-.41)]
 b.build.stacks.hunger=b.build.stacks.nurse=1
 u.evolution!.rounds=3
 for(let i=0;i<250;i++)b.fx('wave',1,1)
 act()
 expect(u.hp).toBeCloseTo(300+(30+68+6*STEP)*.7)
 expect(near.hp).toBeCloseTo(60+68*.7)
 expect(far.hp).toBe(60)
 expect(dead.hp).toBe(0)
 expect(targets.every(e=>e.hp<e.max&&e.mark===0)).toBe(true)
 expect(missed.every(e=>e.hp===e.max)).toBe(true)
 expect(b.ultimates).toBe(1)
})

test('ordinary root melee waits for a visible enemy, reaches the adjacent lane and heals only on contact',()=>{
 const {u,foe,act}=arena('root')
 u.hp=400
 const far=foe(2,1.36)
 act()
 expect(u.evolution!.rounds).toBe(0)
 expect(u.hp).toBeCloseTo(400+6*STEP)
 const side=foe(1,1.1)
 act()
 expect(side.hp).toBe(side.max-u.atk)
 expect(far.hp).toBe(far.max)
 expect(u.hp).toBeCloseTo(400+12*STEP+30)
})

test('each route survives a real draft and carries its charge through the four-second intermission',()=>{
 for(const path of paths){
  const b=new Battle(campaign[0],fresh())
  const u=b.at(4,2)!
  expect(b.evolve(u,path)).toBe('')
  expect(b.deploy(0,3,0)).toBe('')
  b.start()
  let picks=0
  while(b.active&&b.time<b.total*32){
   b.advance(.2)
   if(!b.drafting)continue
   const {rounds}=u.evolution!
   const before=[u.timer,u.hp,u.wallBlocks,u.counterPower,b.ultimates]
   b.advance(30)
   expect(b.evolve(u,path)).toContain('当前无法')
   expect([u.timer,u.hp,u.wallBlocks,u.counterPower,b.ultimates]).toEqual(before)
   pickBoon(b)
   expect(b.breakTime).toBe(4)
   expect(u.evolution!.rounds).toBe(rounds)
   picks++
  }
  expect(picks).toBe(Math.floor(b.total/2))
  expect(b.phase).toBe('won')
  expect(b.ultimates).toBe(Math.floor(u.evolution!.rounds/(path==='bramble'?3:4)))
  expect(b.evolved).toBe(1)
  expect(b.evolve(u,path)).toContain('当前无法')
  expect(b.result()).not.toHaveProperty('evolution')
 }
})

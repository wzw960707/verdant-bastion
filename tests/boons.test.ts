import {boonEvolution,boonIds,boons,categories} from '../src/game/boons'
import {addSpirit} from '../src/game/spirits'
import {describe,expect,test} from 'vitest'
import {Battle,STEP} from '../src/game/battle'
import {makeLevel} from '../src/game/levels'
import {fresh,settle} from '../src/game/profile'
import {fullSquad,pickBoon} from './battleActions'

function between(seed=23,mode:'story'|'event'|'endless'='story'){
 const level=makeLevel(mode,mode==='story'?4:2)
 const wave=[{id:0,row:0,at:0}]
 const b=new Battle({...level,goal:0,mod:0,weather:0,waves:[wave,wave,wave],seed},fresh())
 b.start()
 b.meteor(8,0)
 b.advance(600)
 expect(b.drafting).toBe(true)
 return b
}

describe('wave draft transitions',()=>{
 test('pre-rolls one safe choice per hand and never re-rolls on review or pause',()=>{
  const positions=new Set<number>()
  for(let seed=0;seed<32;seed++){
   const b=between(seed),choice=b.automaticBoon!
   const hand=b.build.choices
   expect(hand).toContain(choice)
   expect(choice.card.category).not.toBe('风险')
   positions.add(hand.indexOf(choice))
   expect(between(seed).automaticBoon?.id).toBe(choice.id)
   b.advanceDraft(2)
   b.pause()
   expect(b.advanceDraft(5)).toBe(false)
   b.pause()
   b.build.offer(b)
   expect(b.automaticBoon).toBe(choice)
   expect(b.advanceDraft(1)).toBe(true)
   expect(b.build.stacks[choice.id]).toBe(1)
   expect(b.automaticBoon).toBeUndefined()
   expect(b.chooseBoon(choice)).toBe(false)
  }
  expect(positions).toEqual(new Set([0,1,2]))
 })
 test('freezes everything until a real offer is accepted once, even after a huge frame',()=>{
  const b=between(10,'event')
  const hand=b.build.choices
  expect(new Set(hand.map(c=>c.id)).size).toBe(3)
  expect(b.time).toBeCloseTo(STEP)
  expect(b.breakTime).toBe(0)
  expect(b.festival!.phase).toBe(1)
  const snapshot=()=>JSON.stringify([b.result(),b.energy,b.fields,b.starCD,b.terrain,b.festival,b.effects])
  const before=snapshot()
  expect(b.chooseBoon({...hand[0]})).toBe(false)
  expect(b.useItem(0)).toBe(false)
  expect(b.eventAction(2,1)).not.toBe('')
  expect(b.meteor(2,1)).not.toBe('')
  expect(b.deploy(0,0,0)).not.toBe('')
  b.advance(60);b.nextWave();b.start()
  b.pause();b.advance(60)
  expect(b.chooseBoon(hand[1])).toBe(false)
  b.pause()
  expect(b.drafting).toBe(true)
  expect(b.build.choices).toBe(hand)
  expect(snapshot()).toBe(before)
  expect(b.chooseBoon(hand[0])).toBe(true)
  expect(b.chooseBoon(hand[1])).toBe(false)
  expect(b.build.choices).toHaveLength(0)
  expect(b.build.total).toBe(1)
  expect(b.breakTime).toBe(4)
  b.advance(4-STEP)
  expect(b.wave).toBe(0)
  b.pause();b.advance(60);b.pause()
  b.advance(STEP)
  expect(b.wave).toBe(1)
  expect(b.waveTime).toBe(0)
  expect(b.enemies).toHaveLength(1)
  b.hurt(b.enemies[0],10000,0)
  b.advance(STEP)
  expect(b.festival!.phase).toBe(2)
  expect([b.drafting,b.breakTime]).toEqual([false,4])
  expect(b.chooseBoon(hand[0])).toBe(false)
  pickBoon(b)
  b.nextWave();b.nextWave()
  expect(b.wave).toBe(2)
  b.hurt(b.enemies[0],10000,0)
  b.advance(STEP)
  expect(b.phase).toBe('won')
  expect(b.build.total).toBe(1)
  expect(b.build.choices).toHaveLength(0)
  expect(settle(b.profile,b.result())).not.toBeNull()
  expect(settle(b.profile,b.result())).toBeNull()
  const next=new Battle(b.level,b.profile)
  expect(next.build.total).toBe(0)
  expect(Object.values(next.build.stacks).every(n=>!n)).toBe(true)
 })
 test('a paid contract is charged once, excludes its rivals and requires the full cost',()=>{
  for(let i=0;i<2000;i++){
   const b=between(i)
   const choice=b.build.choices.find(c=>c.id==='tithe')
   if(!choice)continue
   b.energy=119
   expect(b.chooseBoon(choice)).toBe(false)
   b.energy=120
   expect(b.chooseBoon(choice)).toBe(true)
   expect(b.chooseBoon(choice)).toBe(false)
   expect(b.energy).toBe(0)
   expect(b.build.eligible(b,'haste')).toBe(false)
   return
  }
  throw Error('paid contract unreachable')
 })
 test('endless retreat while drafting cannot advance or claim a card after settlement',()=>{
  const b=between(2,'endless')
  const choice=b.build.choices[0]
  b.pause();b.retreat()
  expect(b.automaticBoon).toBeUndefined()
  expect(b.finished).toBe(true)
  expect(b.result().wave).toBe(1)
  expect(b.chooseBoon(choice)).toBe(false)
  expect(b.build.total).toBe(0)
  expect(settle(b.profile,b.result())).not.toBeNull()
  expect(settle(b.profile,b.result())).toBeNull()
 })
})

describe('weighted boon catalogue',()=>{
 test('every ordinary card can actually be offered and taken, including companions, contracts and guard traits',()=>{
  const remaining=new Set(boonIds.filter(id=>!boons[id].temporary&&!boonEvolution[id]?.parents.length))
  const total=remaining.size
  expect(total).toBeGreaterThan(100)
  expect(new Set(boonIds.map(id=>boons[id].name)).size).toBe(boonIds.length)
  expect(new Set(boonIds.map(id=>boons[id].category))).toEqual(new Set(categories))
  expect(new Set(boonIds.map(id=>boons[id].tier)).size).toBe(4)
  const targets=new Set<number>()
  for(let seed=0;seed<6000&&remaining.size;seed++){
   const level=makeLevel('story',1)
   const p=fullSquad()
   if(seed%5===0)p.team=[6,7,8,9,10,11]
   if(seed%5===1)p.team=[12,13,14,15,16,17]
   p.levels.fill(1)
   const b=new Battle({...level,chapter:seed%6,weather:4,mod:0,seed,
    waves:[[{id:0,row:4,at:0}], [10,160,level.boss].map((id,i)=>({id,at:i,row:1}))]},p)
   expect(b.deploy(p.team[0],0,1)).toBe('')
   b.units[0].hp-=20
   if(seed%2)addSpirit(b,'glint')
   b.start()
   expect(b.meteor(8,4)).toBe('')
   b.advance(STEP)
   const hand=b.build.choices
   expect(new Set(hand.map(c=>c.id)).size).toBe(3)
   for(const c of hand){
    expect(b.build.eligible(b,c.id)).toBe(true)
    expect(c.card.weight).toBeGreaterThan(0)
    if(c.card.trait){
     expect(p.team).toContain(c.guard)
     targets.add(c.guard!)
    }
   }
   const c=hand.find(c=>remaining.has(c.id))
   if(!c)continue
   expect(b.chooseBoon(c)).toBe(true)
   expect(b.build.stacks[c.id]).toBe(1)
   expect(b.build.total).toBe(1)
   if(c.guard!==undefined)expect(b.build.traits.get(c.guard)).toBe(c.id)
   if(c.card.group)for(const id of boonIds.filter(id=>boons[id].group===c.card.group)){
    expect(b.build.eligible(b,id)).toBe(false)
   }
   remaining.delete(c.id)
  }
  expect([...remaining]).toEqual([])
  expect(targets.size).toBeGreaterThan(2)
  console.log('Reached and accepted',total,'distinct non-reserve boons')
 })
 test('availability checks current resources, battle rules, roster, living team, future enemies and stacking',()=>{
  const p=fullSquad()
  p.levels.fill(1);p.team=[0,2,4,9,10,11]
  const level=makeLevel('story',4)
  const b=new Battle({...level,goal:3,weather:0,waves:[[{id:10,at:0,row:1}],[{id:0,at:0,row:1}]]},p)
  for(const id of ['renew','recharge','starfall','dawn','orbit','prison','lunar','casting','glyph','seal','conductor','volley','veteran','guild','shatter','life','lava','pollen','cinder','chorus','jump','inferno','glint','thunder'] as const){
   expect(b.build.eligible(b,id),id).toBe(['glyph','volley','cinder','glint','thunder'].includes(id))
  }
  b.energy=0
  expect(b.build.eligible(b,'tithe')).toBe(false)
  b.build.stacks.sunlight=boons.sunlight.max
  expect(b.build.eligible(b,'sunlight')).toBe(false)
  for(const id of ['petal','scout','spark'] as const)addSpirit(b,id)
  expect(b.build.eligible(b,'glint')).toBe(false)
  expect(b.build.eligible(b,'grove')).toBe(true)
 })
 test('identical seeds reproduce offers and previewed recipients without drawing on the enemy or weather stream',()=>{
  const run=(seed:number)=>{
   const b=between(seed)
   const first=b.build.choices
   b.build.offer(b)
   expect(b.build.choices).toBe(first)
   return first.map(c=>[c.id,c.guard])
  }
  const samples=Array.from({length:40},(_,i)=>run(i))
  expect(samples).toEqual(Array.from({length:40},(_,i)=>run(i)))
  expect(new Set(samples.map(a=>JSON.stringify(a))).size).toBeGreaterThan(30)
 })
 test('endless play still gets three choices when every permanent buff is capped, without stacking reserves',()=>{
  const b=between(28,'endless')
  pickBoon(b)
  for(const id of boonIds)if(!boons[id].temporary)b.build.stacks[id]=boons[id].max
  for(let i=0;i<50;i++){
   b.nextWave()
   b.cursor=1000
   b.enemies=[]
   b.advance(STEP)
   // The reserve expires on the intervening clear, before the next draft.
   expect(b.drafting).toBe(false)
   expect(b.build.stacks.banner+b.build.stacks.sprint+b.build.stacks.vigil).toBe(0)
   b.nextWave()
   b.cursor=1000
   b.enemies=[]
   b.advance(STEP)
   const hand=b.build.choices
   expect(hand.map(c=>c.id).sort()).toEqual(['banner','sprint','vigil'])
   expect(b.chooseBoon(hand[i%3])).toBe(true)
   expect(b.build.stacks.banner+b.build.stacks.sprint+b.build.stacks.vigil).toBe(1)
  }
  expect(b.build.total).toBe(51)
 })
})

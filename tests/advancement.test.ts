import {fullSquad} from './battleActions'
import {describe,expect,test} from 'vitest'
import {
 advanceGuard,advancementCost,advancementDrops,advancementEffects,emptyParts,
 MAX_ADVANCEMENT,MATERIAL_LIMIT,partIds,PASSIVE_RANK,previewAdvancement,specialties,
} from '../src/game/advancement'
import {Battle,STEP} from '../src/game/battle'
import {bossId,guards,mobId} from '../src/game/content'
import {makeLevel,makeWorldLevel} from '../src/game/levels'
import {
 BACKUP,KEY,SAVE_VERSION,decode,equip,fresh,load,rollover,save,settle,stats,upgrade,type Result,
} from '../src/game/profile'

function funded(){
 const p=fullSquad()
 p.coins=10000
 p.gems=100
 p.prismStones=1000
 for(const part of partIds)p.parts[part]=1000
 return p
}
function win(overrides:Partial<Result>={}):Result{
 return {run:'adv-1',level:makeWorldLevel(),won:true,wave:10,kills:15,hp:5,placed:3,
  time:30,escaped:0,seen:[],...overrides}
}

describe('guard advancement',()=>{
 test('every guard, including festival recruits, has an independent named passive and a component',()=>{
  expect(specialties).toHaveLength(guards.length)
  expect(new Set(specialties.map(s=>s.name)).size).toBe(guards.length)
  expect(new Set(specialties.map(s=>s.part))).toEqual(new Set(partIds))
  for(const [id,s] of specialties.entries()){
   expect(advancementCost(id,0)?.part).toBe(s.part)
   expect(advancementEffects(id,PASSIVE_RANK-1).passive.unlocked).toBe(false)
   expect(advancementEffects(id,PASSIVE_RANK).passive.power).toBe(s.value)
   expect(advancementEffects(id,MAX_ADVANCEMENT).passive.power).toBe(2*s.value)
  }
 })
 test('five atomic upgrades deduct all four prices and preserve levels, equipment and other inventories',()=>{
  const p=funded()
  expect(equip(p,0,0)).toBe(true)
  for(let rank=0;rank<MAX_ADVANCEMENT;rank++){
   const before=structuredClone(p),a=stats(p,0)
   const preview=previewAdvancement(p,0)!
   expect(preview.canAdvance).toBe(true)
   const cost=preview.cost!
   expect(cost.gems).toBe([4,8,16,28,44][rank])
   expect(advanceGuard(p,0,rank)).toBe(true)
   before.coins-=cost.coins
   before.gems-=cost.gems
   before.prismStones-=cost.prismStones
   before.parts[cost.part]-=cost.parts
   before.advancementRanks[0]++
   expect(p).toEqual(before)
   expect(stats(p,0).hp).toBeGreaterThan(a.hp)
   expect(stats(p,0).atk).toBeGreaterThan(a.atk)
   expect(stats(p,0).cd).toBeLessThan(a.cd)
   expect(advanceGuard(p,0,rank)).toBe(false)
   expect(p).toEqual(before)
   expect(decode(JSON.stringify(p))).toEqual(p)
  }
  expect(p.gems).toBe(0)
  const before=structuredClone(p)
  expect(advanceGuard(p,0)).toBe(false)
  expect(previewAdvancement(p,0)).toMatchObject({cost:null,next:null,canAdvance:false})
  expect(p).toEqual(before)
 })
 test.each(['coins','gems','prismStones','parts'] as const)('one missing %s refuses the entire transaction',key=>{
  const p=funded(),cost=advancementCost(0,0)!
  if(key==='parts')p.parts[cost.part]=cost.parts-1
  else p[key]=cost[key]-1
  const before=structuredClone(p)
  expect(advanceGuard(p,0)).toBe(false)
  expect(previewAdvancement(p,0)?.reason).toContain('不足')
  expect(p).toEqual(before)
 })
 test('the final breakthrough checks the gem balance again without consuming any materials on failure',()=>{
  const p=funded()
  p.advancementRanks[0]=MAX_ADVANCEMENT-1
  const {gems}=previewAdvancement(p,0)!.cost!
  for(const balance of [gems-1,-1,NaN,Infinity,gems+.5,MATERIAL_LIMIT+1]){
   p.gems=balance
   const before=structuredClone(p)
   expect(previewAdvancement(p,0)).toMatchObject({canAdvance:false,reason:balance===gems-1?'晶石不足':'库存无效'})
   expect(advanceGuard(p,0)).toBe(false)
   expect(p).toEqual(before)
  }
 })
 test('exact price works, including for a newly recruited guard',()=>{
  const p=funded()
  for(const id of [-1,1.5,NaN,guards.length,6,12])expect(advanceGuard(p,id)).toBe(false)
  expect(upgrade(p,6)).toBe(true)
  const cost=advancementCost(6,0)!
  p.coins=cost.coins;p.gems=cost.gems;p.prismStones=cost.prismStones;p.parts[cost.part]=cost.parts
  expect(advanceGuard(p,6)).toBe(true)
  expect([p.coins,p.gems,p.prismStones,p.parts[cost.part]]).toEqual([0,0,0,0])
 })
 test('advancing never adds an unearned second source of natural dew',()=>{
  const p=funded()
  advanceGuard(p,1)
  const b=new Battle(makeLevel(),p)
  expect(b.rate).toBeCloseTo(5.5)
 })
 test('combat uses rank stats once, with a conditional opening shot, dew production and armor',()=>{
  const p=funded()
  for(const id of [0,1,2])for(let i=0;i<PASSIVE_RANK;i++)advanceGuard(p,id)
  const battle=new Battle(makeLevel(),p)
  const archer=battle.at(1,0)!,wall=battle.at(4,2)!
  expect(archer.max).toBe(stats(p,0).hp)
  expect(archer.atk).toBe(stats(p,0).atk)
  expect(archer.cd).toBe(stats(p,0).cd)
  expect(battle.dewFactor(1)).toBeCloseTo(1.15)
  battle.damageUnit(wall,100)
  expect(wall.max-wall.hp).toBeCloseTo(90)
  const first=battle.spawn(mobId(0,0),0,6)
  const second=battle.spawn(mobId(0,0),0,7)
  second.hp=second.max*.5
  battle.strike(archer,first,10)
  battle.strike(archer,second,10)
  expect(first.max-first.hp).toBeCloseTo(11.8)
  expect(second.max*.5-second.hp).toBeCloseTo(10)
 })
})

describe('advancement migration and integrity',()=>{
 test.each([1,2,3])('v%i migrates with zero balances, without resetting the squad or world',v=>{
  const p=rollover(fullSquad())
  equip(p,0,0)
  p.worldStars[0]=3
  const migrated=decode(JSON.stringify({...p,v,prismStones:undefined,parts:undefined,advancementRanks:undefined}))
  expect(migrated.v).toBe(SAVE_VERSION)
  // Loading also backfills the first three-star honor for old saves.
  expect(migrated).toEqual({...p,unlockedAchievements:['secret-1']})
  expect(migrated.parts).toEqual(emptyParts())
  expect(migrated.advancementRanks).toHaveLength(guards.length)
 })
 test('a v1 squad without festival slots is padded, then the new data survives the next load',()=>{
  const p=decode(JSON.stringify({v:1,levels:fresh().levels.slice(0,12),stars:fresh().stars}))
  settle(p,win())
  expect(advanceGuard(p,0)).toBe(true)
  expect(decode(JSON.stringify(p))).toEqual(p)
 })
 test('reject corrupt balances, component keys, out-of-range ranks, and ranks on locked guards',()=>{
  const p=fresh()
  for(const bad of [-1,1.1,'1',null,MATERIAL_LIMIT+1,undefined]){
   expect(()=>decode(JSON.stringify({...p,prismStones:bad}))).toThrow()
   expect(()=>decode(JSON.stringify({...p,parts:{...p.parts,sproutCore:bad}}))).toThrow()
  }
  for(const parts of [[],null,{},undefined,{...p.parts,unknown:5}]){
   expect(()=>decode(JSON.stringify({...p,parts}))).toThrow()
  }
  for(const ranks of [[],undefined,[-1,1],p.advancementRanks.map((_,id)=>id===6?1:0),
   ...[-1,0.5,MAX_ADVANCEMENT+1].map(rank=>p.advancementRanks.map(()=>rank))]){
   expect(()=>decode(JSON.stringify({...p,advancementRanks:ranks}))).toThrow()
  }
 })
 test('backup survives an invalid write and restores an advanced unit with its remaining stock',()=>{
  const data=new Map<string,string>()
  const storage={getItem:(key:string)=>data.get(key)??null,setItem:(k:string,v:string)=>data.set(k,v)} as unknown as Storage
  const p=rollover(funded())
  advanceGuard(p,0)
  save(p,storage)
  const backup=structuredClone(p)
  advanceGuard(p,0)
  save(p,storage)
  p.parts.sproutCore=-1
  expect(()=>save(p,storage)).toThrow()
  expect(decode(data.get(BACKUP)!)).toEqual(backup)
  data.set(KEY,'invalid')
  expect(load(storage).profile).toEqual(backup)
 })
})

describe('advancement material drops',()=>{
 test('victory supports the first rank, with increasing rewards in elite and abyss, and one credit per run',()=>{
  const p=fresh()
  const rewards=(['story','elite','abyss'] as const).map(mode=>{
   const r=win({level:makeWorldLevel(mode),run:mode})
   const reward=settle(p,r)!
   const snapshot=structuredClone(p)
   expect(settle(p,r)).toBeNull()
   expect(p).toEqual(snapshot)
   return reward
  })
  expect(rewards.map(r=>r.prismStones)).toEqual([3,6,9])
  for(const part of partIds){
   expect(rewards[1].parts[part]).toBeGreaterThan(rewards[0].parts[part])
   expect(rewards[2].parts[part]).toBeGreaterThan(rewards[1].parts[part])
   expect(p.parts[part]).toBe(rewards.reduce((n,r)=>n+r.parts[part],0))
  }
  const elite=makeWorldLevel('story',3)
  expect(advancementDrops(win({level:elite})).prismStones).toBe(6)
  expect(advancementDrops(win({level:makeLevel('abyss')})).prismStones).toBe(9)
  expect(p.prismStones).toBe(18)
  expect(decode(JSON.stringify(p))).toEqual(p)
 })
 test('a sighting or escaped boss is not a kill; losing after defeating a boss keeps only the kill drops',()=>{
  const p=fresh(),level=makeLevel('endless')
  const battle=new Battle(level,p)
  battle.start()
  const escape=battle.spawn(bossId(0,0),0,-1)
  battle.advance(STEP)
  expect(escape.hp).toBe(0)
  expect(advancementDrops(battle.result())).toEqual({prismStones:0,parts:emptyParts()})
  const boss=battle.spawn(bossId(0,0),0)
  battle.hurt(boss,boss.max+1,1,true)
  battle.hurt(boss,boss.max+1,1,true)
  battle.retreat()
  expect(battle.result().bossKills).toBe(1)
  const reward=settle(p,battle.result())!
  expect(reward.prismStones).toBe(2)
  expect(Object.values(reward.parts)).toEqual([1,1,1])
  expect(settle(p,battle.result())).toBeNull()
 })
 test('multipart breaks are not kills and consecutive bosses stack once each',()=>{
  const p=fresh(),b=new Battle(makeWorldLevel('rush'),p)
  const boss=b.boss!,part=boss.encounter!.parts[0]
  b.hurt(boss,part.hp,0,true,part.id)
  expect(part.hp).toBe(0)
  expect(b.result().bossKills).toBe(0)
  b.hurt(boss,boss.max,0,true)
  const next=b.spawn(bossId(4,4),1)
  b.hurt(next,next.max,0,true)
  expect(b.result().bossKills).toBe(2)
  expect(settle(p,b.result())?.prismStones).toBe(4)
 })
 test('credits stop at the save limit, with no phantom payout',()=>{
  const p=fresh()
  p.parts.sproutCore=MATERIAL_LIMIT
  p.prismStones=MATERIAL_LIMIT-1
  const reward=settle(p,win())!
  expect(reward.parts.sproutCore).toBe(0)
  expect(reward.prismStones).toBe(1)
  expect(decode(JSON.stringify(p)).prismStones).toBe(MATERIAL_LIMIT)
 })
})

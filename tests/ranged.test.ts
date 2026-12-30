import {expect,test} from 'vitest'
import {fullSquad,pickBoon} from './battleActions'
import {Battle,MAX_SHOTS,STEP} from '../src/game/battle'
import {evolutionAttack,evolutions,pathsFor,ultimateReady,type EvolutionId} from '../src/game/evolution'
import {campaign,makeLevel} from '../src/game/levels'
import {decode,settle} from '../src/game/profile'
import {mobId} from '../src/game/content'

const families=[
 {guard:3,ids:['blaze','sunfall','twins']},
 {guard:4,ids:['mist','shard','aurora']},
 {guard:5,ids:['arc','quasar','orbit']}
] as const

function field(id:EvolutionId,base=false){
 const guard=evolutions[id].guard
 const b=new Battle({...makeLevel('event',2),mod:0,weather:0,terrain:0,tiles:[],
  waves:[[{row:0,id:0,at:0},{row:0,id:0,at:500}]]},fullSquad())
 b.enemies=[]
 expect(b.deploy(guard,0,2)).toBe('')
 const u=b.at(0,2)!
 if(!base)expect(b.evolve(u,id)).toBe('')
 b.start()
 function enemy(row:number,x:number,hp=2000){
  const e=b.spawn(mobId(0,guard-1),row,x)
  e.hp=e.max=hp;e.speed=0;e.timer=60;e.attack=0
  return e
 }
 const fire=(burst=false)=>{
  if(burst)u.evolution!.rounds=evolutions[id].period-1
  u.timer=0;b.advance(STEP)
 }
 const hit=(burst=false)=>{fire(burst);b.advance(.65)}
 return {b,u,enemy,fire,hit}
}

for(const {guard,ids} of families){
 test('guard '+guard+' owns three exactly priced routes and no other route',()=>{
  expect(pathsFor(guard)).toEqual(ids)
  const p=fullSquad(),save=JSON.stringify(p)
  for(const id of ids){
   const b=new Battle(campaign[0],p)
   const u=b.units.find(a=>a.id===guard)!
   const before=structuredClone(u),price=evolutions[id].cost
   expect(b.evolve(u,'moon')).not.toBe('')
   expect(b.evolve(u,id)).toBe('')
   expect(u).toMatchObject(before)
   expect(b.energy).toBe(200-price)
   expect(b.refund(u)).toBe(price)
   expect(b.recycle(Math.floor(u.x),u.y)).toBe('')
   expect(b.energy).toBe(200)
   expect(b.evolved).toBe(0)
   const paid=field(id)
   paid.b.build.stacks.rebate=1
   expect(paid.b.refund(paid.u)).toBe(Math.floor((paid.u.paid+price)*.85))
   expect(paid.b.recycle(0,2)).toBe('')
   expect(paid.b.evolutionCounts.get(guard)).toBe(1)
  }
  expect(JSON.stringify(p)).toBe(save)
  expect(decode(save)).toEqual(p)
  expect(new Battle(campaign[0],p).units.every(u=>!u.evolution)).toBe(true)
 })
 for(const id of ids)test(id+' freezes charges, observes eclipse and stealth, attacks once per cooldown and fires one ultimate per period',()=>{
  const {b,u,enemy,fire}=field(id)
  b.festival!.phase=3
  const hidden=enemy(2,3)
  hidden.hidden=true
  enemy(2,9.56);enemy(2,.05);enemy(2,6)
  fire()
  expect(u.casts).toBe(0)
  hidden.hp=0
  const near=enemy(2,3.6,9000)
  b.pause();b.advance(2);b.pause()
  expect(u.evolution!.rounds).toBe(0)
  const {period}=evolutions[id]
  for(let i=1;i<=period+1;i++){
   expect(ultimateReady(u.evolution!)).toBe(i===period)
   fire()
   expect(u.timer).toBeCloseTo(u.cd*(id==='sunfall'?1.25:1))
   b.advance(.6)
   expect(u.casts).toBe(i)
   expect(u.evolution!.rounds).toBe(i)
   expect(b.ultimates).toBe(Math.floor(i/period))
  }
  expect(near.hp).toBeLessThan(near.max)
  expect(b.effects.some(e=>e.text===evolutions[id].ultimate)).toBe(true)
 })
}

test('blaze spreads real burning through the same wildfire radius and keeps a longer existing burn',()=>{
 const {b,enemy,hit}=field('blaze')
 const primary=enemy(2,2),near=enemy(1,2),outer=enemy(2,4),far=enemy(4,4)
 near.burn=9
 hit()
 expect(primary.burn).toBeGreaterThan(2)
 expect(near.burn).toBeGreaterThan(8)
 expect(outer.burn).toBeLessThanOrEqual(0)
 b.build.stacks.wildfire=1
 hit()
 expect(outer.burn).toBeGreaterThan(2)
 expect(far.burn).toBeLessThanOrEqual(0)
 hit(true)
 expect(far.burn).toBeGreaterThan(5)
 expect(primary.burn).toBeGreaterThan(5)
 expect(evolutionAttack('blaze',b.build.stacks)).toContain('2.18')
})

test('sunfall prefers the largest current health, bypasses armour and shields and snapshots its multiplier',()=>{
 const {b,u,enemy,fire}=field('sunfall')
 const small=enemy(2,1),boss=enemy(2,3.5,3000)
 boss.id=mobId(2,2);boss.shield=700
 fire(true)
 expect(b.shots.map(s=>s.to)).toEqual([boss])
 expect(boss.hp).toBe(boss.max)
 expect(b.recycle(0,2)).toBe('')
 // During this same step, armour reduces the burn tick to 72% and the shield absorbs it.
 b.shots[0].x=boss.x
 b.advance(STEP)
 expect(boss.hp).toBeCloseTo(boss.max-u.atk*1.8)
 expect(boss.shield).toBeCloseTo(700-10*STEP*.72)
 b.advance(STEP)
 expect(boss.shield).toBeCloseTo(700-20*STEP*.72)
 expect(small.hp).toBe(small.max)
})

test('twins fire at distinct ends of the lane, single targets get one full hit and burning adds a flat bonus',()=>{
 const {b,u,enemy,fire}=field('twins')
 const back=enemy(2,4),front=enemy(2,1.2)
 enemy(2,2.5)
 fire()
 expect(b.shots.map(s=>s.to)).toEqual([front,back])
 expect(b.shots.every(s=>s.atk===u.atk*.75)).toBe(true)
 b.advance(.7)
 b.enemies=[back]
 back.hp=back.max;back.burn=5
 fire(true)
 expect(b.shots.map(s=>s.atk)).toEqual([u.atk])
 const flight=b.shots[0]
 flight.x=back.x
 b.advance(STEP)
 expect(back.hp).toBeCloseTo(back.max-u.atk-60-20*STEP)
})

test('mist slows revealed neighbours without secondary damage, extends hoarfrost and never shortens a root',()=>{
 const {b,enemy,hit}=field('mist')
 const main=enemy(2,2),side=enemy(1,2.6),far=enemy(0,2),hidden=enemy(3,2)
 hidden.hidden=true;hidden.root=20;main.root=6
 b.build.stacks.hoarfrost=1
 hit(true)
 expect(main.root).toBeGreaterThan(5)
 expect(side.root).toBeGreaterThan(.9)
 expect(side.slow).toBeGreaterThan(4)
 expect(side.hp).toBe(side.max)
 expect(far.slow).toBeLessThanOrEqual(0)
 expect(hidden.slow).toBeLessThanOrEqual(0)
 expect(evolutionAttack('mist',b.build.stacks)).toContain('4.6')
})

test('shards hit the first two in order, then four on burst with a frozen-target bonus',()=>{
 const {b,u,enemy,fire}=field('shard')
 const line=[4,2,6,3,1].map(x=>enemy(2,x))
 const side=enemy(1,3)
 line[1].root=4
 fire()
 expect(b.shots).toHaveLength(0)
 expect(line[4].hp).toBeCloseTo(2000-u.atk*.8)
 expect(line[1].hp).toBeCloseTo(2000-u.atk*.8*1.5)
 expect(line[3].hp).toBe(2000)
 fire(true)
 expect(line.filter(e=>e.root>1)).toHaveLength(4)
 expect(line[2].hp).toBe(2000)
 expect(side.hp).toBe(2000)
})

test('aurora protects the weakest guard on the threatened lane without reviving or selecting the escort',()=>{
 const {b,enemy,hit}=field('aurora')
 expect(b.deploy(0,1,4)).toBe('')
 expect(b.deploy(1,0,4)).toBe('')
 expect(b.deploy(0,1,2)).toBe('')
 const near=b.at(1,4)!,other=b.at(0,4)!,wrong=b.at(1,2)!
 near.hp=other.hp=70;wrong.hp=10;near.timer=wrong.timer=60
 const threat=enemy(4,3.2),local=enemy(2,4)
 hit()
 expect(near.hp).toBe(94)
 expect(other.hp).toBe(70)
 expect(threat.slow).toBeGreaterThan(1)
 expect(local.hp).toBe(local.max)
 near.hp=0
 hit(true)
 expect(near.hp).toBe(0)
 expect(other.hp).toBe(122)
 expect(other.shielded).toBe(true)
 expect(wrong.hp).toBe(10)
})

test('an ordinary projectile in flight cannot acquire a new branch when its owner evolves',()=>{
 for(const id of ['aurora','mist','blaze','sunfall','twins'] as const){
  const {b,u,fire,enemy}=field(id,true)
  const main=enemy(2,3.6),side=enemy(1,3.6)
  main.shield=500
  fire()
  expect(b.evolve(u,id)).toBe('')
  b.advance(.75)
  expect(side.burn).toBeLessThanOrEqual(0)
  expect(side.slow).toBeLessThanOrEqual(0)
  expect(main.hp).toBeGreaterThan(main.max-10)
  expect(main.shield).toBeLessThan(500)
  expect(u.evolution!.rounds).toBe(0)
 }
})

test('saturated projectiles do not spend a charge and twins respect the last slot',()=>{
 const {b,u,fire,enemy}=field('twins')
 const target=enemy(2,6)
 enemy(2,8)
 for(let i=0;i<MAX_SHOTS;i++)b.shoot(u,target,0)
 fire()
 expect(u.evolution!.rounds).toBe(0)
 b.shots.pop();fire()
 expect(b.shots).toHaveLength(MAX_SHOTS)
 expect(u.evolution!.rounds).toBe(1)
})

test('arc follows the last victim out of the original circle with no repeats and uses the jump boon',()=>{
 const {b,u,enemy,fire}=field('arc')
 b.build.stacks.jump=1
 const line=[1,3,5,7,9].map(x=>enemy(2,x))
 fire(true)
 for(const e of line)expect(e.max-e.hp).toBeCloseTo(u.atk,8)
 expect(b.shots).toHaveLength(0)
 expect(evolutionAttack('arc',b.build.stacks)).toContain('5 敌')
})

test('quasar anchors its chain on the largest shield, strips before damage and pierces on burst',()=>{
 const {u,enemy,fire}=field('quasar')
 const low=enemy(2,1.4),high=enemy(1,6),near=enemy(1,7)
 low.shield=60;high.shield=200;near.shield=120
 fire()
 expect(low.shield).toBe(60)
 expect(high.shield).toBe(200-40-u.atk)
 expect(near.shield).toBeCloseTo(120-40-u.atk*.84)
 fire(true)
 expect(high.hp).toBe(high.max-u.atk)
 expect(high.shield).toBe(200-40-u.atk-80)
})

test('orbit hits distinct fronts across the board, respects lane limit and holds enemies on burst',()=>{
 const {b,enemy,fire}=field('orbit')
 const line=Array.from({length:5},(_,i)=>enemy(i,2+i))
 const rear=enemy(0,4)
 fire()
 expect(line.map(e=>e.hp<e.max)).toEqual([true,true,true,false,false])
 expect(line[0].slow).toBeGreaterThan(1)
 b.build.stacks.jump=1
 fire()
 expect(line[3].hp).toBeLessThan(line[3].max)
 expect(line[4].hp).toBe(line[4].max)
 fire(true)
 expect(line.every(e=>e.root>1)).toBe(true)
 expect(rear.hp).toBe(rear.max)
})

for(const v of [1,2])test('legacy v'+v+' starts with all six guards, settles once and saves no temporary forms',()=>{
 const freshProfile=fullSquad()
 const {stars,levels,talents,equipment}=freshProfile
 const minimal={v,stars,levels:levels.slice(0,12)}
 const legacy=v===1?minimal:{...freshProfile,...minimal,talents:talents.slice(0,12),
  equipment:equipment.slice(0,12),seasonAlbum:undefined,eventGuards:undefined,eventTokens:undefined}
 if(v===2)expect(()=>decode(JSON.stringify(minimal))).toThrow('存档数据不完整或已损坏')
 const p=decode(JSON.stringify(legacy))
 const b=new Battle(campaign[0],p),save=structuredClone(p)
 const ids=['wind','lotus','bastion','blaze','mist','orbit'] as const
 const starters=ids.map((_,id)=>b.units.find(u=>u.id===id)!)
 expect(b.deploy(0,3,0)).toBe('')
 b.start()
 let next=0,picks=0
 while(b.active&&b.time<b.total*32){
  const id=ids[next]
  if(id&&b.energy>=evolutions[id].cost){
   expect(b.evolve(starters[next],id)).toBe('')
   next++
  }
  b.advance(.1)
  if(b.drafting){pickBoon(b);picks++}
 }
 expect(picks).toBe(Math.floor(b.total/2))
 expect(b.phase).toBe('won')
 expect(b.escaped).toBe(0)
 expect(next).toBe(6)
 expect(b.evolved).toBe(6)
 expect(b.ultimates).toBe(starters.reduce((sum,u,i)=>sum+Math.floor(u.evolution!.rounds/evolutions[ids[i]].period),0))
 expect(p).toEqual(save)
 const result=b.result()
 expect(settle(p,result)).toBeTruthy()
 const saved=JSON.stringify(p)
 expect(saved).not.toMatch(/evolution|wallBlocks|counterPower|ultimates/)
 const restored=decode(saved)
 expect(settle(restored,result)).toBeNull()
 expect(restored).toEqual(p)
 const again=new Battle(campaign[0],restored)
 expect(again.units.every(u=>!u.evolution&&!u.wallBlocks&&!u.counterPower)).toBe(true)
 expect(again.evolved+again.ultimates).toBe(0)
})

test('a frozen enemy in a burning lane still triggers shock once and the secondary burn never creates extra marks',()=>{
 const {b,enemy,hit}=field('blaze')
 const e=enemy(2,2),other=enemy(1,2)
 e.mark=3;e.markTime=3;other.mark=1;other.markTime=3
 b.build.stacks.shatter=1
 other.shield=e.shield=80
 hit(true)
 expect(e.shield+other.shield).toBe(0)
 expect(e.mark).toBe(2)
 expect(other.mark).toBe(1)
 expect(other.burn).toBeGreaterThan(5)
 expect(b.effects.filter(f=>f.text==='震爆')).toHaveLength(1)
})

test('aurora never shields the escort in place of an injured ally',()=>{
 const b=new Battle({...campaign[10],weather:0,terrain:0,tiles:[],mod:0},fullSquad())
 b.enemies=[]
 expect(b.deploy(4,0,2)).toBe('')
 const tree=b.at(2,2)!,dragon=b.at(0,2)!
 tree.hp=50;dragon.hp=100
 expect(b.evolve(dragon,'aurora')).toBe('')
 dragon.evolution!.rounds=2
 const e=b.spawn(0,2,4);e.speed=0
 b.start();b.advance(.9)
 expect(dragon.shielded).toBe(true)
 expect(tree.shielded).toBe(false)
 expect(tree.hp).toBeCloseTo(50+.9*6)
})

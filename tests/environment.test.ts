import {fullSquad,pickBoon} from './battleActions'
import {describe,expect,test} from 'vitest'
import {Battle,MAX_EFFECTS,STEP} from '../src/game/battle'
import {BOARD_COLS,bossId,mobId,react} from '../src/game/content'
import {campaign,makeLevel} from '../src/game/levels'
import {fresh} from '../src/game/profile'
import {affinities,MAX_FIELDS,reactionIds,recipes,type Reaction} from '../src/game/reactions'
import {activationTime,changes,stones,tunnelIn,tunnelOut} from '../src/game/terrain'

// A long gap keeps the current wave open even if the test kills the target.
function field(chapter=0,weather=0){
 const b=new Battle({...campaign[chapter*8],chapter,mod:0,weather,goal:0,terrain:0,tiles:[],
  waves:[[{row:4,id:0,at:0},{row:4,id:0,at:999}],[{row:1,id:0,at:0}]]},fullSquad())
 b.units=[];b.enemies=[];b.energy=5000
 b.start()
 return b
}
function guard(b:Battle,id:number,col:number,row:number){
 expect(b.deploy(id,col,row)).toBe('')
 const u=b.at(col,row)!
 u.timer=90
 return u
}
function setup(id:Reaction){
 const b=field()
 const [a,z]=recipes[id].pair.map(el=>affinities.indexOf(el)).sort((x,y)=>x-y)
 const site=b.terrain.stones.find(s=>stones[s.kind].element===z)
 const unitFor=(el:number)=>[0,1,3,4,5][el]
 const col=site?.kind==='rock'?site.col+1:site?.col??0
 const u=guard(b,unitFor(a),col,site?.row??2)
 // The tide mark comes from the starting sun guard or a water projectile.
 const target=b.spawn(bossId(1,0),u.y,5.5)
 const other=b.spawn(mobId(2,0),u.y===0?1:u.y-1,5.5)
 const far=b.spawn(0,u.y===0?4:0,1)
 if(!site){target.mark=z;target.markTime=3}
 u.hp-=80
 b.strike(u,target,1)
 return {b,u,target,other,far}
}

describe('eight environmental reactions',()=>{
 test('recipes are symmetric, unique and separate from the five-element counter cycle',()=>{
  expect(reactionIds).toHaveLength(8)
  for(const id of reactionIds){
   const [a,z]=recipes[id].pair.map(el=>affinities.indexOf(el))
   expect(react(a,z)).toBe(id);expect(react(z,a)).toBe(id)
  }
  expect(react(3,2)).toBe('shock');expect(react(4,2)).toBe('relay')
  for(const a of [-1,0,8,Infinity,NaN,.5])expect(react(a,0)).toBeUndefined()
  expect(react(5,1)).toBeUndefined()
 })

 test.each(reactionIds)('%s spawns from a hit, freezes with pause, and expires on time',id=>{
  const {b}=setup(id)
  expect(b.fields.active.map(f=>f.id)).toEqual([id])
  expect(b.fields.counts.get(id)).toBe(1)
  expect(b.effects.some(e=>e.kind==='reaction'&&e.reaction===id)).toBe(true)
  b.advance(.5)
  b.pause()
  const paused=structuredClone([b.fields.active,b.terrain.stones,b.enemies])
  b.advance(10)
  expect([b.fields.active,b.terrain.stones,b.enemies]).toEqual(paused)
  b.pause();b.advance(recipes[id].duration-.5-STEP)
  expect(b.fields.active).toHaveLength(1)
  b.advance(STEP)
  expect(b.fields.active).toHaveLength(0)
 })

 test('wind eye gives fire a travelling burn and ice a persistent slow, not friendly fire',()=>{
  const {b,other,far}=setup('firestorm')
  expect(other.burn).toBeGreaterThan(0);expect(far.burn).toBe(0)
  const entrant=b.spawn(0,other.y,3.8)
  entrant.root=3
  b.advance(2)
  expect(b.fields.active[0].x).toBeCloseTo(4.4)
  expect(entrant.burn).toBeGreaterThan(0)
  const snow=setup('blizzard')
  expect(snow.other.slow).toBeGreaterThan(0)
  expect(snow.far.slow).toBe(0)
  snow.b.advance(2)
  expect(snow.other.slow).toBeGreaterThan(0)
 })

 test('frozen ground roots each entrant once and does not shorten a previous root',()=>{
  const {b,other,far}=setup('frozen')
  expect(other.root).toBe(1)
  const late=b.spawn(0,other.y,5.2)
  const rooted=b.spawn(0,other.y,5.5);rooted.root=4
  b.advance(1.2)
  expect(other.root).toBeLessThanOrEqual(0)
  expect(late.root).toBeGreaterThan(0);expect(rooted.root).toBeCloseTo(2.8)
  expect(far.root).toBeLessThanOrEqual(0)
 })

 test('current chains first, then reveals and shocks hidden enemies entering its radius',()=>{
  const {b,target,far}=setup('current')
  const mole=b.spawn(10,target.y,target.x)
  expect(mole.hidden).toBe(true)
  expect(b.effects.some(e=>e.kind==='ray')).toBe(true)
  b.advance(.5)
  expect(mole.hidden).toBe(false)
  expect(mole.max-mole.hp).toBe(4)
  expect(far.hp).toBe(far.max)
 })

 test('lava drains shield before dealing damage, void pierces once without spending the shield',()=>{
  const {b,other,far}=setup('lava')
  other.shield=24
  const hp=other.hp
  b.advance(.5);expect(other.shield).toBeCloseTo(24-10-7*.72);expect(other.hp).toBe(hp)
  b.advance(.5);expect(other.shield).toBe(0);expect(other.hp).toBeCloseTo(hp-7*.72)
  expect(far.hp).toBe(far.max)
  const v=setup('void')
  const start=v.other.hp
  v.other.shield=100
  v.b.advance(1-STEP);expect(v.other.hp).toBe(start)
  v.b.advance(STEP);expect(v.other.hp).toBe(start-48);expect(v.other.shield).toBe(100)
  v.b.advance(2);expect(v.other.hp).toBe(start-48)
 })

 test('life restores nearby living units and bio changes actual timers only inside its zone',()=>{
  const {b,u,target}=setup('life')
  const adjacent=guard(b,0,1,2),dead=guard(b,0,0,3),far=guard(b,0,4,2)
  adjacent.hp=far.hp=50;dead.hp=0
  expect(target.root).toBe(1.6)
  b.advance(.5)
  expect(adjacent.hp).toBe(56);expect(far.hp).toBe(50);expect(dead.hp).toBe(0)
  expect(u.hp).toBe(u.max-68)
  const bio=setup('bio')
  const close=guard(bio.b,0,1,2),outside=guard(bio.b,0,3,2)
  bio.b.advance(.5)
  expect(close.timer).toBeCloseTo(89.4);expect(outside.timer).toBeCloseTo(89.5)
 })

 test('sun consumes a compatible mark once and leaves an unrelated mark intact',()=>{
  for(const mark of [-1,0,2,3,4]){
   const b=field()
   const sun=guard(b,1,0,2)
   const front=b.spawn(0,2,5)
   front.mark=mark;front.markTime=2
   sun.timer=0;b.advance(STEP)
   if(mark===0){
    expect(front.root).toBeGreaterThan(1.5)
    expect(front.max-front.hp).toBe(24)
    expect(b.fields.counts.get('life')).toBe(1)
   }
   if(mark===4)expect(b.fields.counts.get('current')).toBe(1)
   expect(front.mark).toBe(mark<0?1:mark===0||mark===4?-1:mark)
  }
 })

 test('a site cools down even if its guard is replaced, and recycled projectiles cannot claim it',()=>{
  const {b,u,target}=setup('void')
  const col=Math.floor(u.x)
  expect(b.recycle(col,u.y)).toBe('')
  const next=guard(b,3,col,u.y)
  b.advance(2)
  b.strike(next,target,1)
  expect(b.fields.active).toHaveLength(0)
  b.advance(2)
  b.strike(u,target,1)
  expect(b.fields.active).toHaveLength(0)
  b.strike(next,target,1)
  expect(b.fields.active).toHaveLength(1)
  b.strike(next,target,1)
  expect(b.fields.counts.get('void')).toBe(2)
 })

 test('no duplicate bursts or unbounded fields, even if the visual queue is full',()=>{
  const b=field(),u=guard(b,0,0,0)
  for(let i=0;i<MAX_EFFECTS;i++)b.fx('hit',1,1)
  const target=b.spawn(0,1,2.1)
  expect(b.fields.trigger(b,'void',u,target)).toBe(true)
  expect(b.fields.trigger(b,'void',u,target)).toBe(false)
  for(const id of reactionIds)for(const y of [0,2,4])for(const x of [1,5,9]){
   b.fields.trigger(b,id,u,b.spawn(0,y,x))
  }
  expect(b.fields.active).toHaveLength(MAX_FIELDS)
  expect(b.effects).toHaveLength(MAX_EFFECTS)
  b.advance(1)
  expect(target.max-target.hp).toBeGreaterThanOrEqual(48)
 })

 test('a full team of the six initial recruits triggers all eight reactions by normal deployment and automatic combat',()=>{
  const found=new Set<Reaction>()
  for(const [first,second] of [[0,1],[0,5],[4,5],[1,5],[3,3],[4,4]]){
   const b=field()
   b.terrain.stones.forEach(({kind,col,row})=>{
    expect(b.deploy(first,kind==='rock'?col+1:col,row)).toBe('')
    if(first!==second)expect(b.deploy(second,0,row)).toBe('')
    b.spawn(bossId(0,0),row,7.7)
   })
   b.advance(12)
   for(const id of b.fields.counts.keys())found.add(id)
  }
  expect(found).toEqual(new Set(reactionIds))
 })
})

describe('changing ground, paths and weather',()=>{
 test('all site rolls stay in bounds, clear of objective, legacy terrain and each other, and repeat on replay',()=>{
  const modes=['daily','weekly','season','event','endless'] as const
  const levels=[...campaign,...modes.flatMap(mode=>Array.from({length:16},(_,i)=>makeLevel(mode,i,new Date(2028,i,2))))]
  const types=new Set()
  for(const l of levels){
   const b=new Battle(l,fullSquad()),again=new Battle(l,fullSquad())
   const {terrain:t}=b
   expect(t.stones.map(s=>s.kind)).toEqual(['wind','rock','ruins'])
   expect(t.stones).toEqual(again.terrain.stones)
   expect(t.change).toEqual(again.terrain.change)
   const positions=new Set()
   for(let wave=0;wave<5;wave++){
    t.nextWave(wave)
    expect(!!t.change).toBe(l.mode!=='event')
    const cells=t.change?[...t.stones,t.change]:t.stones
    const indices=cells.map(c=>c.row*BOARD_COLS+c.col)
    expect(new Set(indices).size).toBe(cells.length)
    for(const i of indices)expect(i>=0&&i<45&&i!==20&&!l.tiles.includes(i)).toBe(true)
    if(t.change){types.add(t.change.kind);positions.add(indices.at(-1))}
   }
   if(t.change)expect(positions.size).toBeGreaterThanOrEqual(3)
  }
  expect(types).toEqual(new Set(Object.keys(changes)))
 })

 test.each([0,1,4])('chapter index %i telegraphs the new ground and then changes actual production or cadence',chapter=>{
  const b=field(chapter),c=b.terrain.change!
  const u=guard(b,0,c.col,c.row)
  const normal=b.rate
  b.advance(activationTime-STEP)
  expect(u.timer).toBeCloseTo(90-activationTime+STEP)
  expect(b.rate).toBe(normal)
  b.advance(STEP)
  const before=u.timer
  b.advance(1)
  // The spring and the surge activate together. Its slow affects the guard, not the spring.
  expect(before-u.timer).toBeCloseTo(chapter===0?.8:chapter===4?1.25:.5)
  if(chapter===1)expect(u.jam).toBeGreaterThan(0)
  expect(b.rate).toBe(normal+(chapter===1?3:0))
  b.recycle(c.col,c.row)
  expect(b.rate).toBe(normal)
 })

 test('life protects a guard in the marsh only for the field duration',()=>{
  const b=field(),c=b.terrain.change!
  const u=guard(b,0,c.col,c.row)
  b.advance(6)
  expect(b.terrain.speed(b,u)).toBe(.8)
  const e=b.spawn(0,c.row,7)
  e.mark=1;e.markTime=2;b.strike(u,e)
  expect(b.terrain.speed(b,u)).toBe(1)
  b.advance(3)
  expect(b.terrain.speed(b,u)).toBe(.8)
 })

 test.each([2,3,5])('chapter index %i affects ground enemies only, gate is single-use and reserved for elites',chapter=>{
  const b=field(chapter),{col,row}=b.terrain.change!
  b.advance(6)
  const air=b.spawn(mobId(3,0,2),row,col+.5)
  const normal=b.spawn(0,row,col+.5)
  const elite=b.spawn(mobId(0,0,2),row,col+.5)
  const second=b.spawn(mobId(0,0,2),row,col+.5)
  for(const e of b.enemies)e.shield=0
  b.advance(.2)
  expect(air.hp).toBe(air.max);expect(air.slow).toBeLessThan(0)
  expect(air.x).toBeLessThan(col+.5)
  if(chapter===2)expect(elite.max-elite.hp).toBeCloseTo(4.4)
  if(chapter===3)expect(elite.slow).toBeGreaterThan(0)
  if(chapter===5){
   expect(elite.x).toBeGreaterThan(col+2)
   expect(b.terrain.change?.spent).toBe(true)
   for(const e of [normal,second])expect(e.x).toBeLessThan(col+.5)
  }
 })

 test('a mole opens a temporary shortcut for one follower, which an in-bounds meteor can seal',()=>{
  const b=field(),row=2
  const dig=()=>{
   b.spawn(10,row,4.8)
   b.advance(STEP)
   expect(b.terrain.tunnels.has(row)).toBe(true)
  }
  dig()
  const flying=b.spawn(3,row,tunnelIn)
  const boss=b.spawn(bossId(0,0),row,tunnelIn)
  const a=b.spawn(0,row,tunnelIn),z=b.spawn(0,row,tunnelIn)
  b.advance(STEP)
  expect(a.x).toBeCloseTo(tunnelOut,1)
  for(const e of [z,flying,boss])expect(e.x).toBeCloseTo(tunnelIn,1)
  expect(b.terrain.tunnels.size).toBe(0)
  dig()
  expect(b.meteor(9,row)).not.toBe('')
  expect(b.terrain.tunnels.size).toBe(1)
  expect(b.meteor(4,row)).toBe('')
  expect(b.terrain.tunnels.size).toBe(0)
  dig();b.advance(7)
  expect(b.terrain.tunnels.size).toBe(0)
 })

 test('thunder has both polarities, reproducible rolls, a four-second duration and no effect on the protected tree',()=>{
  const factors=new Set<number>()
  for(let seed=0;seed<25;seed++){
   const run=()=>{
    const b=new Battle({...campaign[2],weather:4,seed,goal:2,waves:[[{id:0,row:4,at:0},{id:0,row:4,at:100}]]},fresh())
    const u=guard(b,0,0,0)
    b.start();b.advance(7)
    expect(b.terrain.charge?.uid).toBe(u.uid)
    const factor=b.terrain.charge!.factor
    expect(b.units.filter(a=>a.tree)).toHaveLength(1)
    expect(b.terrain.speed(b,b.units.find(a=>a.tree)!)).toBe(1)
    const timer=u.timer
    b.pause();b.advance(4);b.pause()
    b.advance(1)
    expect(timer-u.timer).toBeCloseTo(factor)
    b.advance(3)
    expect(b.terrain.charge).toBeUndefined()
    return factor
   }
   const factor=run()
   expect(run()).toBe(factor)
   factors.add(factor)
  }
  expect(factors).toEqual(new Set([.8,1.35]))
 })

 test('wave skip clears tunnels and active fields, relocates ground, keeps the reaction log',()=>{
  const {b}=setup('life')
  const plot=b.terrain.change
  b.terrain.tunnels.set(0,b.time+7)
  b.cursor=b.level.waves[0].length;b.enemies=[]
  b.advance(STEP)
  pickBoon(b)
  expect(b.breakTime).toBeGreaterThan(0)
  b.nextWave()
  expect(b.terrain.tunnels.size).toBe(0)
  expect(b.terrain.change).not.toEqual(plot)
  expect(b.fields.active).toHaveLength(0)
  expect(b.fields.counts.get('life')).toBe(1)
  expect(b.terrain.activeAt(b,plot!.col,plot!.row)).toBeUndefined()
 })

 test('frame subdivision never changes movement, weather rolls or reaction histories',()=>{
  const run=(fps:number)=>{
   const b=new Battle({...campaign[0],weather:4},fresh())
   b.start()
   for(let i=0;i<fps*16;i++){b.advance(1/fps);pickBoon(b)}
   return {enemies:b.enemies,units:b.units,active:b.fields.active,counts:b.fields.counts,charge:b.terrain.charge,stones:b.terrain.stones}
  }
  expect(run(30)).toEqual(run(120))
 })
})

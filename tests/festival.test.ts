import {describe,expect,test} from 'vitest'
import {playFestival,deployFestivalGuard} from './festivalScenario'
import {pickBoon,castMeteor} from './battleActions'
import {Battle,STEP} from '../src/game/battle'
import {eventDefinitions,monsterFor,type EventMechanic} from '../src/game/content'
import {makeLevel,waveFor} from '../src/game/levels'
import {decode,fresh,masteryBonus,settle,stats} from '../src/game/profile'

function expectFirstWave(b:Battle){
 expect(b.festival?.masteryProgress).toBe(1)
 expect(b.result().mastered).toBe(false)
 expect(b.festival?.masteryHint(b.wave)).toContain('本波已计入')
}

function field(kind:EventMechanic){
 const i=eventDefinitions.findIndex(e=>e.mechanic===kind)
 const b=new Battle(makeLevel('event',i),fresh())
 b.enemies=[]
 b.start()
 return b
}

describe('player-directed festival mechanics',()=>{
 test.each(eventDefinitions.flatMap(({id},i)=>[makeLevel('event',i),makeLevel('endless',id)]))('$key scales only guard attack and production, including the home advantage',level=>{
  const i=level.index
  const p=fresh(),home=eventDefinitions[i].guard,guest=eventDefinitions[(i+1)%eventDefinitions.length].guard
  p.levels[home]=p.levels[guest]=p.levels[0]=4
  p.talents[0]=1;p.equipment[0]=0
  const before=structuredClone(p),b=new Battle(level,p)
  const special=structuredClone(p)
  special.team.splice(0,2,home,guest)
  const featured=new Battle(level,special)
  for(const [battle,row,id,factor] of [[b,0,0,.25],[b,1,1,.25],[featured,0,home,1.2],[featured,1,guest,1]] as const){
   expect(battle.deploy(id,0,row)).toBe('')
   const u=battle.at(0,row)!,base=stats(battle.profile,id)
   const element=battle.disaster.matches(id)?1:.5
   expect(u.atk).toBeCloseTo(base.atk*factor*element)
   expect(battle.attackPercent(id)).toBe(factor*element*100)
   expect(battle.dewFactor(id)).toBe(battle===featured?1:.25)
   expect(u.max).toBe(base.hp)
   expect(u.cd).toBe(base.cd)
  }
  expect(b.skillText(0)).toContain('非节日守卫攻击 -75%、产露 -75%')
  expect(b.skillText(0)).toContain(b.disaster.matches(0)?'合计攻击 25%':'合计攻击仅 12.5%')
  expect(featured.skillText(home)).toContain('主场攻击 +20%')
  expect(featured.skillText(guest)).toContain('免节日惩罚')
  expect(b.skillText(1)).toContain('每次产露 6、邻格基础治疗 16')
  const energy=b.energy
  b.at(0,1)!.timer=0;b.start();b.advance(STEP)
  expect(b.energy-energy-b.rate*STEP).toBeCloseTo(6)
  expect(b.effects.some(f=>f.kind==='gain'&&f.text==='+6')).toBe(true)
  expect(p).toEqual(before)
 })
 test.each([makeLevel('story',1),makeLevel('endless')])('$key keeps normal attack and production outside festivals',level=>{
  const p=fresh(),ordinary=new Battle(level,p)
  expect(ordinary.deploy(0,0,0)).toBe('')
  expect(ordinary.at(0,0)!.atk).toBe(stats(p,0).atk*(ordinary.disaster.matches(0)?1:.5))
  expect(ordinary.skillText(0)).not.toContain('非节日守卫')
  expect(ordinary.skillText(1)).toContain('产露 24')
 })
 test('nectar production quarters pollen, mark bonus and ultimate together, leaving healing intact',()=>{
  const b=field('lantern')
  expect(b.deploy(1,0,0)).toBe('')
  const u=b.at(0,0)!
  expect(b.evolve(u,'nectar')).toBe('')
  b.build.stacks.pollen=1
  expect(b.skillText(1,u.evolution)).toContain('产露 -75%')
  expect(b.skillText(1,u.evolution)).toContain('产露 11.5、治疗 8')
  u.evolution!.rounds=3;u.timer=0;u.hp=70
  const e=b.spawn(302,0,6)
  e.mark=4;e.markTime=1
  const before=b.energy
  b.advance(STEP)
  expect(b.energy-before-b.rate*STEP).toBeCloseTo((34+12+8+30)/4)
  expect(b.effects.some(f=>f.text==='琥珀蜜雨 +21')).toBe(true)
  expect(u.hp).toBeCloseTo(70+8+3*STEP)
 })
 test('edge firecrackers use three valid columns, stagger hits and heal only inside the light',()=>{
  const b=field('lantern')
  b.deploy(0,0,2);b.deploy(0,0,3)
  const [inside,outside]=b.units
  inside.hp=outside.hp=80
  const enemies=[0,1,2,3].map(x=>b.spawn(302,2,x+.5))
  expect(b.eventAction(0,2)).toBe('')
  expect(b.festival?.zone).toEqual({col:1,row:2})
  expect(enemies[1].hp).toBeLessThan(enemies[1].max)
  expect(enemies[0].hp).toBe(enemies[0].max)
  b.advance(.8)
  expect(enemies.slice(0,3).every(e=>e.hp<e.max)).toBe(true)
  expect(enemies[3].hp).toBe(enemies[3].max)
  expectFirstWave(b)
  expect(inside.hp).toBeGreaterThan(outside.hp)
  expect(b.eventAction(8,2)).toContain('冷却')
  b.advance(6)
  expect(b.festival?.zone).toBeNull()
 })
 test('dragon boat cleanses, reveals and anchors a chosen row through the next tide',()=>{
  const b=field('river')
  b.deploy(0,0,2)
  b.advance(4)
  const u=b.units[0],a=b.spawn(304,2,8),other=b.spawn(305,0,8)
  u.poison=2
  expect(a.hidden).toBe(true)
  expect(b.eventAction(8,2)).toBe('')
  expectFirstWave(b)
  expect(u.poison).toBe(0)
  expect(a.hidden).toBe(false)
  expect(a.x).toBeGreaterThan(8)
  b.advance(4.1)
  expect(a.y).toBe(2)
  expect(other.y).toBe(1)
 })
 test('moon phases change at wave boundaries and a moonlit lane bypasses eclipse range',()=>{
  const b=field('moonphase'),f=b.festival!
  const normal=b.rate
  f.onWaveClear(b);f.onWaveClear(b)
  expect(b.rate).toBeGreaterThan(normal)
  f.onWaveClear(b)
  expect(f.eclipse).toBe(true)
  b.deploy(0,0,2);b.spawn(309,2,8)
  b.advance(.2)
  expect(b.units[0].casts).toBe(0)
  b.eventAction(3,2);b.advance(STEP)
  expect(b.units[0].casts).toBe(1)
 })
 test('sugar protects a real guard once, counters the attacker and rejects empty targets',()=>{
  const b=field('disguise')
  expect(b.eventAction(2,2)).toContain('守卫')
  expect(b.festival?.cooldown).toBe(0)
  expect(b.deploy(0,2,2)).toBe('')
  const u=b.units[0],e=b.spawn(313,2,3)
  expect(b.eventAction(2,2)).toBe('')
  expect(u.cloaked).toBe(true)
  e.timer=0;b.advance(STEP)
  expect(u.cloaked).toBe(false)
  expectFirstWave(b)
  expect(u.hp).toBe(u.max)
  expect(e.hp).toBeLessThan(e.max)
 })
 test('ice slides exactly one free cell and the shield absorbs a hit',()=>{
  const b=field('ice')
  b.deploy(0,0,1)
  const u=b.units[0]
  b.eventAction(0,1)
  expect(b.at(1,1)).toBe(u)
  expect(u.shielded).toBe(true)
  expect(b.festival?.mastered).toBe(false)
  const e=b.spawn(317,1,2)
  e.timer=0;b.advance(STEP)
  expect(u.shielded).toBe(false)
  expect(b.festival?.mastered).toBe(true)
  expect(u.hp).toBe(u.max)
  const blocked=field('ice')
  blocked.deploy(0,0,1);blocked.deploy(0,1,1);blocked.eventAction(0,1)
  expect(blocked.at(0,1)?.shielded).toBe(true)
 })
 test('ice shields in place when a rock blocks the slide',()=>{
  const b=field('ice')
  const {col,row}=b.terrain.stones.find(s=>s.kind==='rock')!
  expect(b.deploy(0,col-1,row)).toBe('')
  expect(b.eventAction(col-1,row)).toBe('')
  expect(b.at(col-1,row)?.shielded).toBe(true)
  expect(b.at(col,row)).toBeUndefined()
 })
 test('water gun chooses the first target by distance and bounces at most twice',()=>{
  const b=field('waterpark')
  const group=[0,1,2,3].map(row=>b.spawn(321,row,5))
  expect(b.eventAction(5,4)).not.toBe('')
  expect(b.eventAction(5,0)).toBe('')
  expectFirstWave(b)
  expect(group.map(e=>e.hp<e.max)).toEqual([true,true,true,false])
  expect(b.effects.filter(e=>e.kind==='ray')).toHaveLength(3)
 })
 test('three distinct rows expose a route, refresh star rain and leave a brief trace',()=>{
  const b=field('starpath'),f=b.festival!
  b.starCD=9
  const a=b.spawn(324,1,6.5)
  b.eventAction(6,1)
  expect(a.hidden).toBe(false)
  expect(b.eventAction(2,1)).not.toBe('')
  expect(f.nodes).toHaveLength(1)
  b.eventAction(4,2)
  b.pause()
  expect(b.eventAction(2,3)).not.toBe('')
  b.advance(10);expect(f.nodes).toHaveLength(2)
  b.pause();b.eventAction(2,3)
  expect(b.starCD).toBe(0)
  expectFirstWave(b)
  expect(a.hp).toBeLessThan(a.max)
  expect(f.nodes).toHaveLength(0)
  expect(f.visibleNodes).toHaveLength(3)
  b.advance(1.3)
  expect(f.visibleNodes).toHaveLength(0)
 })
 test('wheat grows by waves and can be harvested or stolen once',()=>{
  const b=field('harvest'),f=b.festival!
  for(let i=0;i<3;i++)f.onWaveClear(b)
  expect(f.plots.map(p=>p.age)).toEqual([3,3,3])
  const before=b.energy
  expect(b.eventAction(4,2)).toBe('')
  expect(f.mastered).toBe(true)
  expect(b.energy-before).toBe(100)
  expect(f.plots[1].available).toBe(false)
  const thief=b.spawn(328,0,3.5)
  b.advance(STEP)
  expect(thief.shield).toBeGreaterThan(0)
  expect(f.plots[0].available).toBe(false)
  expect(f.plots[2].age).toBe(3)
 })
})

// Exercise the normal fixed-step engine without queued reinforcements or
// random tile damage masking an effect. Keep at least one enemy alive.
function skirmish(kind:EventMechanic){
 const b=field(kind)
 b.cursor=b.level.waves[0].length
 b.level.tiles=[]
 return b
}

describe('festival timing and counterplay',()=>{
 test('a firecracker strips Nian armor, pushes once and interrupts a phase change only on hit',()=>{
  const b=skirmish('lantern')
  const boss=b.spawn(303,2,5.5),armored=b.spawn(302,2,4.5),outside=b.spawn(302,3,5.5)
  boss.hp=boss.max*.75;boss.shield=200
  const before=boss.hp
  expect(b.eventAction(5,2)).toBe('')
  expect(boss.shield).toBe(0)
  expect(boss.x).toBe(6.5)
  b.advance(.8)
  expect(boss.stage).toBe(1)
  expect(boss.hp).toBeCloseTo(before-125) // now standing on the third fuse
  expect(boss.shield).toBe(0)
  expect(b.festival?.zone).toEqual({col:5,row:2})
  expect(armored.shield).toBe(0)
  expect(armored.x).toBeGreaterThan(5.3)
  expect(outside.shield).toBeGreaterThan(0)
  expectFirstWave(b)
  const missed=skirmish('lantern'),other=missed.spawn(303,2,5.5)
  other.hp=other.max*.65
  missed.eventAction(5,1);missed.advance(STEP)
  expect(missed.festival?.zone).toBeNull()
  expect(other.shield).toBe(140)
 })
 test('catching a tide locks both banks and grants three seconds of real haste to the boat lane',()=>{
  const b=skirmish('river'),f=b.festival!
  const near=b.spawn(305,0,7),anchor=b.spawn(305,1,7),moving=b.spawn(305,2,7)
  for(const e of b.enemies)e.root=30
  b.advance(2.1)
  expect(b.eventAction(4,1)).toBe('')
  b.advance(5.9)
  expect([near.y,anchor.y,moving.y]).toEqual([0,1,3])
  expect(f.drumming).toBe(true)
  expect(f.duration).toBe(3)
  expect(b.deploy(0,0,1)).toBe('')
  expect(b.deploy(0,0,3)).toBe('')
  const [fast,normal]=b.units
  fast.timer=normal.timer=10
  const shot=b.shoot(fast,moving,1)!
  const {x,y}=shot
  b.advance(.2)
  expect(Math.hypot(shot.x-x,shot.y-y)).toBeCloseTo(shot.speed*2.4*.2)
  expect(10-fast.timer).toBeCloseTo(1.6*(10-normal.timer))
  b.advance(2.8)
  expect(f.drumming).toBe(false)
  expect(f.zone).toBeNull()
  b.advance(5)
  expect([near.y,anchor.y,moving.y]).toEqual([0,0,2])
 })
 test('moon cycles within a wave, freezes on pause and resets its clock on a boss transition',()=>{
  const b=skirmish('moonphase'),f=b.festival!,boss=b.spawn(311,4,8)
  boss.root=100
  const base=b.rate
  b.advance(6)
  expect(f.cycleFraction).toBeCloseTo(.5)
  b.pause();b.advance(36)
  expect(f.phase).toBe(0)
  expect(f.cycleFraction).toBeCloseTo(.5)
  b.pause();b.advance(6)
  expect(f.phase).toBe(1)
  expect(b.deploy(0,0,0)).toBe('')
  const u=b.units[0]
  u.timer=100;b.advance(1)
  expect(u.timer).toBeCloseTo(98.75)
  b.advance(11)
  expect(f.fullMoon).toBe(true)
  expect(b.rate).toBeCloseTo(base+5*.65)
  const before=b.energy
  expect(b.eventAction(0,0)).toBe('')
  expect(b.energy-before).toBeCloseTo(65)
  expect(f.mastered).toBe(true)
  b.advance(12)
  expect(f.eclipse).toBe(true)
  expect(b.rate).toBe(base)
  b.advance(12)
  expect(f.phase).toBe(0)
  b.advance(4)
  boss.hp=boss.max*.6;b.advance(STEP)
  expect(f.eclipse).toBe(true)
  expect(f.cycleFraction).toBe(1)
  boss.hp=boss.max*.3;b.advance(STEP)
  expect(f.fullMoon).toBe(true)
  expect(b.wave).toBe(0)
 })
 test('pumpkin light enables targeting, covers new arrivals and only distant ghosts vanish when it fades',()=>{
  const b=skirmish('disguise')
  expect(b.deploy(0,0,1)).toBe('')
  const u=b.units[0],far=b.spawn(312,1,8),dark=b.spawn(312,3,8)
  far.root=dark.root=20
  b.advance(.3)
  expect(u.casts).toBe(0)
  expect(b.eventAction(0,1)).toBe('')
  expect(far.hidden).toBe(false)
  expect(dark.hidden).toBe(true)
  b.advance(STEP)
  expect(u.casts).toBe(1)
  u.timer=50
  const late=b.spawn(312,1,8),near=b.spawn(312,1,5.2),decoy=b.spawn(313,1,8)
  expect(late.hidden).toBe(false)
  b.advance(8-STEP)
  expect(b.festival?.zone).toBeNull()
  expect([far.hidden,late.hidden,near.hidden,decoy.hidden]).toEqual([true,true,false,false])
  expect(u.cloaked).toBe(true) // the sugar lasts until a hit or wave clear
  b.festival!.onWaveClear(b)
  expect(u.cloaked).toBe(false)
 })
 test('ice stops movement and attacks, then a strike bursts once without chaining or clearing roots',()=>{
  const b=skirmish('ice'),f=b.festival!
  expect(b.deploy(0,0,0)).toBe('')
  const u=b.units[0]
  u.frozen=u.jam=2;u.timer=50
  const target=b.spawn(317,0,7),other=b.spawn(317,0,8),adjacent=b.spawn(317,1,7),distant=b.spawn(317,2,7)
  expect(b.eventAction(0,0)).toBe('')
  expect(u.frozen+u.jam).toBe(0)
  expect(f.frozenFor(target)).toBe(3)
  expect(f.frozenFor(adjacent)).toBe(0)
  b.advance(1)
  expect(target.x).toBe(7)
  expect(target.timer).toBe(.5)
  expect(f.frozenFor(target)).toBeCloseTo(2)
  b.hurt(target,1,2)
  expect(f.frozenFor(target)).toBeGreaterThan(0)
  target.root=5
  b.strike(u,target,1)
  expect(f.frozenFor(target)).toBe(0)
  expect(target.root).toBe(5)
  expect(f.frozenFor(other)).toBeGreaterThan(0)
  b.strike(u,target,1)
  expect(other.max-other.hp).toBe(60)
  expect(adjacent.max-adjacent.hp).toBe(60)
  expect(distant.hp).toBe(distant.max)
  b.advance(2)
  expect(f.frozenFor(other)).toBe(0)
  expect(other.hp).toBe(other.max-60)
 })
 test('only the slide shield freezes a melee attacker and earns mastery',()=>{
  const b=skirmish('ice'),f=b.festival!
  b.deploy(0,0,0);b.deploy(0,0,1)
  const [sliding,ordinary]=b.units
  ordinary.shielded=true
  const a=b.spawn(317,0,2.1),z=b.spawn(317,1,1)
  expect(b.eventAction(0,0)).toBe('')
  expect(f.frozenFor(a)).toBe(0)
  expect(b.damageUnit(ordinary,20,z)).toBe(false)
  expect(f.frozenFor(z)).toBe(0)
  expect(f.mastered).toBe(false)
  expect(b.damageUnit(sliding,20,a)).toBe(false)
  expect(f.frozenFor(a)).toBe(3)
  expect(f.mastered).toBe(true)
 })
 test('pool surge spends each splash mark once, anchors the chosen lane and only moves a free lead guard',()=>{
  const b=skirmish('waterpark'),f=b.festival!
  const wet=[1,2,3].map(row=>b.spawn(321,row,5))
  const dry=b.spawn(321,0,1),edge=b.spawn(321,4,9.6)
  for(const e of b.enemies)e.root=30
  b.advance(3)
  for(const [col,row] of [[1,1],[1,2],[0,3],[1,3]]){
   expect(b.deploy(0,col,row)).toBe('')
   b.at(col,row)!.timer=100
  }
  expect(b.eventAction(5,1)).toBe('')
  expect(wet.every(e=>f.isSoaked(e))).toBe(true)
  expect(f.isSoaked(dry)).toBe(false)
  const x=wet[0].x
  b.advance(5)
  expect(wet[0].x).toBeCloseTo(x+1.85)
  expect(wet[1].x).toBeCloseTo(x+1.3)
  expect(wet.every(e=>!f.isSoaked(e))).toBe(true)
  expect(dry.x).toBeCloseTo(1.3)
  expect(edge.x).toBe(9.7)
  expect(b.units.map(u=>u.x)).toEqual([1.5,.5,.5,1.5])
  b.advance(8)
  expect(wet[0].x).toBeCloseTo(x+1.85+.3)
  expect(b.units[0].x).toBe(.5)
 })
 test('lightning hits the connecting segments, never their extensions or a second time at a bend',()=>{
  const b=skirmish('starpath')
  const mid=b.spawn(324,1,3.5),bend=b.spawn(325,4,6.5),miss=b.spawn(325,3,8)
  b.starCD=5
  b.eventAction(2,0);b.eventAction(6,4)
  expect(mid.hp).toBe(mid.max)
  expect(b.eventAction(0,2)).toBe('')
  expect(mid.max-mid.hp).toBe(105)
  expect(mid.hidden).toBe(false)
  expect(bend.max-bend.hp).toBe(105)
  expect(miss.hp).toBe(miss.max)
  expectFirstWave(b)
 })
 test('harvesting a threatened plot grants the displayed bonus and stops thieves on that lane only',()=>{
  const b=skirmish('harvest'),f=b.festival!
  const thief=b.spawn(328,0,5),other=b.spawn(328,2,7)
  b.advance(STEP)
  expect(f.plots.map(p=>p.threatened)).toEqual([true,false,false])
  expect(f.harvestValue(f.plots[0])).toBe(32)
  const before=b.energy
  expect(b.eventAction(3,0)).toBe('')
  expect(b.energy-before).toBeCloseTo(32)
  expect(thief.root).toBe(2)
  expect(other.root).toBeLessThanOrEqual(0)
  expect(f.plots[0].threatened).toBe(false)
  expect(f.mastered).toBe(false)
  b.advance(3)
  expect(b.eventAction(3,0)).toContain('麦穗')
  expect(thief.shield).toBe(0)
 })
 test('scripted opening packs fit the skill every wave and are stable across dates',()=>{
  for(const [i,event] of eventDefinitions.entries()){
   const level=makeLevel('event',i,new Date(2026,0,1))
   expect(makeLevel('event',i,new Date(2027,5,1)).waves).toEqual(level.waves)
   for(const wave of level.waves){
    expect(wave.every((s,j)=>Number.isFinite(s.at)&&s.at>=0&&(!j||s.at>=wave[j-1].at))).toBe(true)
    const [a,b,c]=wave
    const rows=[a.row,b.row,c.row]
    switch(event.mechanic){
     case 'lantern':
      expect(new Set(rows).size).toBe(1)
      expect(a.id).toBe(event.enemyIds[2])
      break
     case 'river':
      expect([a.id,c.id]).toEqual([event.enemyIds[0],event.enemyIds[2]])
      break
     case 'moonphase':expect(a.row).not.toBe(b.row);break
     case 'disguise':
      expect(a.row).toBe(b.row)
      expect([a.id,b.id]).toEqual(event.enemyIds.slice(0,2))
      break
     case 'ice':expect(a.row).toBe(b.row);break
     case 'waterpark':expect(c.at-a.at).toBeLessThan(1);break
     case 'starpath':expect(new Set(rows).size).toBe(3);break
     case 'harvest':expect(rows).toEqual([0,2,4]);break
    }
   }
  }
 })
})

describe('festival endless battles',()=>{
 test.each(eventDefinitions.map((e,i)=>[e.id,i] as const))('%s keeps its map, skill and roster beyond wave 20',(id,i)=>{
  const event=eventDefinitions[i],standard=makeLevel('event',i)
  const level=makeLevel('endless',id,new Date(2026,0,1))
  expect(level).toMatchObject({mode:'endless',event:id,index:i,key:'endless-'+id,boss:event.boss,
   weather:event.weather,mod:event.mod,seed:standard.seed,tiles:standard.tiles})
  expect(level.waves).toEqual([standard.waves[0]])
  const b=new Battle(level,fresh()),normal=new Battle(standard,fresh())
  expect(b.total).toBe(Infinity)
  expect(b.festival?.kind).toBe(event.mechanic)
  expect(b.festival?.attackFactor(event.guard)).toBe(1.2)
  expect(b.disaster.theme).toEqual(normal.disaster.theme)
  expect(b.terrain.change).toBeUndefined()
  const replay=makeLevel('endless',id,new Date(2027,7,1))
  for(const n of [0,1,4,5,9,18,19,20,24,99,9999,10000]){
   const wave=waveFor(level,n)
   expect(wave).toEqual(waveFor(replay,n))
   expect(wave.length).toBeGreaterThan(0)
   expect(wave.length).toBeLessThanOrEqual(23)
   expect(wave.every((s,j)=>monsterFor(s.id).event===id&&s.row>=0&&s.row<5&&
    Number.isFinite(s.at)&&s.at>=0&&(!j||s.at>=wave[j-1].at))).toBe(true)
   expect(wave.filter(s=>s.id===event.boss)).toHaveLength((n+1)%5===0?1:0)
  }
 })

 test('health, attack and armor grow on successive waves for mobs, elites, bosses and summoned enemies',()=>{
  const event=eventDefinitions[0],b=new Battle(makeLevel('endless',event.id),fresh())
  for(const id of [...event.enemyIds,event.boss]){
   for(const child of [false,true]){
    b.wave=0
    let last=b.spawn(id,0,8,child)
    for(const wave of [1,2,19,20,21,99,100,9999,10000]){
     b.wave=wave
     const enemy=b.spawn(id,0,8,child)
     expect(enemy.hp).toBe(enemy.max)
     expect(enemy.max).toBeGreaterThan(last.max)
     expect(enemy.attack).toBeGreaterThan(last.attack)
     expect(enemy.armor).toBeGreaterThan(last.armor)
     if(id===event.enemyIds[2])expect(enemy.shield).toBeGreaterThan(last.shield)
     last=enemy
    }
   }
  }
 })

 test('armor reduces actual damage, piercing bypasses it and other modes keep their normal defenses',()=>{
  const event=eventDefinitions[0],b=new Battle(makeLevel('endless',event.id),fresh())
  b.wave=50
  const target=b.spawn(event.enemyIds[0],2)
  expect(target.armor).toBe(100)
  b.hurt(target,80,0)
  expect(target.max-target.hp).toBe(40)
  target.shield=100
  b.hurt(target,80,0,true)
  expect(target.max-target.hp).toBe(120)
  expect(target.shield).toBe(100)
  for(const level of [makeLevel('event',0),makeLevel('endless')]){
   const other=new Battle(level,fresh())
   other.wave=19
   expect(other.spawn(level.boss,2).armor).toBe(0)
  }
 })

 test('the scheduler reaches wave 26, keeps summoning themed reinforcements and settles only its own record',()=>{
  const p=fresh(),event=eventDefinitions[0],level=makeLevel('endless',event.id)
  const b=new Battle(level,p)
  const bossWaves=new Set<number>()
  b.start()
  expect(b.eventAction(8,0)).toBe('')
  // Clear each arriving group with piercing damage, letting bosses change phase first.
  while(b.active&&b.wave<25&&b.time<600){
   for(const e of b.enemies){
    if(e.id===event.boss)bossWaves.add(b.wave+1)
    b.hurt(e,e.id===event.boss&&e.stage===0?e.max*.4:e.max,0,true)
   }
   b.advance(1)
   pickBoon(b)
   if(b.breakTime)b.nextWave()
   b.effects.length=0
  }
  expect(b.wave+1).toBe(26)
  expect([...bossWaves]).toEqual([5,10,15,20,25])
  expect(b.bossKills).toBe(5)
  expect(b.seen).toEqual(new Set([...event.enemyIds,event.boss]))
  expect(level.waves).toHaveLength(1)
  expect(b.active).toBe(true)
  b.pause();b.retreat()
  expect(b.reason).toBe('已安全撤离')
  const result=b.result(),reward=settle(p,result)!
  expect(reward).toMatchObject({gems:Math.floor(b.kills/120),tokens:0,first:false,mastery:false,unlocked:false})
  expect(settle(p,result)).toBeNull()
  expect(p.records).toEqual({[level.key]:reward.score})
  expect(p.best).toBe(0)
  expect(p.eventProgress[event.id]).toBe(0)
  expect(p.cleared).toEqual([])
  expect(decode(JSON.stringify(p))).toEqual(p)
 })
})

describe('archive progression and rule stability',()=>{
 test.each(eventDefinitions.map((e,i)=>[e.id,i] as const))('%s rewards a real starter-team challenge in the required waves',(_,i)=>{
  const run=playFestival(i)
  // Slower kills allow a full moon and a melee shield block in the opening wave.
  // Wheat needs three clears to ripen. Other challenges require two distinct waves.
  const expectedWave=run.kind==='harvest'?3:['moonphase','ice'].includes(run.kind)?1:2
  expect(run.masteryWave).toBe(expectedWave)
  expect(run.tokens).toBe(80+Math.floor(run.kills/10)+masteryBonus)
  expect(run.hp).toBe(5)
 })
 test('successful casts count at most once in a wave, with no carryover to a different run',()=>{
  const b=field('river'),f=b.festival!
  const reveal=(row:number)=>{
   const target=b.spawn(304,row,7)
   expect(target.hidden).toBe(true)
   expect(b.eventAction(4,row)).toBe('')
   expect(target.hidden).toBe(false)
   f.cooldown=0
  }
  reveal(0);reveal(1)
  expectFirstWave(b)
  expect(b.eventAction(4,1)).toBe('') // already revealed
  expectFirstWave(b)
  const p=fresh()
  expect(settle(p,{...b.result(),won:true})?.tokens).toBe(80)
  const replay=new Battle(b.level,decode(JSON.stringify(p)))
  expect(replay.festival?.masteryProgress).toBe(0)
  expect(replay.festival?.masteryHint(0)).toContain('0/2')
 })
 test('missed star routes and hits with star rain ready still work but give no mastery',()=>{
  const b=field('starpath'),f=b.festival!
  const link=(col:number)=>{
   for(const row of [0,1,2])expect(b.eventAction(col,row)).toBe('')
   expect(b.starCD).toBe(0)
   f.cooldown=0
  }
  const target=b.spawn(325,2,7)
  b.starCD=6;link(0)
  expect(f.masteryProgress).toBe(0)
  expect(target.hp).toBe(target.max)
  link(6)
  expect(target.hp).toBeLessThan(target.max)
  expect(f.masteryProgress).toBe(0)
  b.starCD=6;link(6)
  expectFirstWave(b)
 })
 test('a qualifying action in a later wave completes the challenge even when a wave is skipped',()=>{
  const b=field('waterpark'),f=b.festival!
  const fire=()=>{
   b.enemies=[]
   for(const row of [0,1,2])b.spawn(321,row,5)
   expect(b.eventAction(5,0)).toBe('')
  }
  fire()
  expectFirstWave(b)
  b.wave=2;f.cooldown=0
  expect(f.masteryHint(b.wave)).toContain('一发水枪')
  fire()
  expect(f.mastered).toBe(true)
  expect(f.masteryProgress).toBe(2)
  expect(f.masteryHint(b.wave)).toContain('通关领奖')
  const p=fresh(),win={...b.result(),won:true}
  expect(settle(p,win)?.mastery).toBe(true)
  expect(settle(decode(JSON.stringify(p)),{...win,run:'replay'})?.mastery).toBe(false)
 })
 test.each(eventDefinitions.map((e,i)=>[e.id,i] as const))('%s can be cleared and reloaded with an unlocked festival attacker and no festival skills',(_,i)=>{
  const profile=fresh(),moon=eventDefinitions.findIndex(e=>e.mechanic==='moonphase')
  playFestival(moon,profile)
  const moonGuard=eventDefinitions[moon].guard
  expect(profile.eventGuards).toContain(moonGuard)
  profile.team[0]=moonGuard
  const b=new Battle(makeLevel('event',i),profile)
  b.start()
  while(b.active&&b.time<b.total*40){
   deployFestivalGuard(b,moonGuard)
   if(!b.starCD&&b.enemies.length)castMeteor(b,b.enemies.reduce((a,z)=>a.x<z.x?a:z))
   b.advance(.5);pickBoon(b);b.effects.length=0
  }
  expect(b.phase).toBe('won')
  expect(b.seen.has(b.level.boss)).toBe(true)
  const reward=settle(profile,b.result())!
  expect(reward.tokens).toBe((i===moon?12:80)+Math.floor(b.kills/10))
  expect(decode(JSON.stringify(profile))).toEqual(profile)
 })
 test('a skill bonus needs a win and survives replay, reload and another clear',()=>{
  const b=field('moonphase'),p=fresh()
  b.festival!.onWaveClear(b);b.festival!.onWaveClear(b)
  expect(b.eventAction(2,2)).toBe('')
  const result=b.result()
  expect(result.mastered).toBe(true)
  expect(settle(p,result)?.tokens).toBe(0)
  const win={...result,won:true,run:'clear'}
  expect(settle(p,win)?.tokens).toBe(100)
  expect(settle(p,win)).toBeNull()
  const restored=decode(JSON.stringify(p))
  expect(settle(restored,{...win,run:'again'})?.tokens).toBe(12)
  expect(restored.eventEarned['moon-tide']).toBe(112)
 })
 test('a weekly trial keeps its rules across New Year',()=>{
  const a=makeLevel('weekly',0,new Date(2026,11,31)),z=makeLevel('weekly',0,new Date(2027,0,1))
  expect({...a,day:z.day}).toEqual(z)
 })
})

import {describe,expect,test} from 'vitest'
import {Battle,STEP} from '../src/game/battle'
import {makeWorldLevel,nextStoryLevel,worldCampaign,worldRecordKeys,campaign,makeLevel} from '../src/game/levels'
import {mainLevels,specialChallenges,worlds} from '../src/game/worlds'
import {fresh,decode,rollover,settle,stats} from '../src/game/profile'
import {advanceGuard} from '../src/game/advancement'
import {guildState,attackGuildBoss,claimGuildTask} from '../src/game/guild'
import {claimAchievement} from '../src/game/achievements'
import {setRelicState} from '../src/game/loadout'
import {buyRelic,equipRelic} from '../src/game/relics'
import {mobId} from '../src/game/content'
import {pickBoon,castMeteor} from './battleActions'

describe('assembled world routes',()=>{
 test('all routes keep the original spawn data, challenge keys and the correct next world',()=>{
  expect(worldCampaign.length).toBeGreaterThanOrEqual(200)
  expect(worldRecordKeys.size).toBe(mainLevels.length*2+specialChallenges.length+1)
  for(const [i,l] of worldCampaign.entries()){
   expect(l.name).toBe(mainLevels[i].name)
   expect(l.waves).toBe(mainLevels[i].waves)
   expect(nextStoryLevel(l)).toBe(worldCampaign[i+1])
   expect(l.world&&'worldId' in l.world&&l.world.worldId).toBe(worlds[l.chapter].id)
   const elite=makeWorldLevel('elite',i)
   expect(elite.waves).toHaveLength(l.waves.length)
   expect(elite.waves[0].length).toBeGreaterThan(l.waves[0].length)
   expect(elite.scale).toBeGreaterThan(l.scale)
   expect(worldRecordKeys.has(l.key)).toBe(true)
   expect(worldRecordKeys.has(elite.key)).toBe(true)
  }
  expect(nextStoryLevel(campaign[0])).toBeUndefined()
  expect(nextStoryLevel(makeWorldLevel('special'))).toBeUndefined()
 })
 test('starter team clears a real world, advances, and restores guild, honors and materials together',()=>{
  const p=rollover(fresh()),b=new Battle(worldCampaign[0],p)
  b.start()
  while(b.active&&b.time<500){
   const lead=b.enemies.filter(e=>e.hp>0).sort((a,z)=>a.x-z.x)[0]
   if(lead&&!b.starCD)castMeteor(b,lead)
   if(b.energy>=b.cost(0)){
    outer:for(const x of [0,1,2,3])for(const y of [0,4,2,1,3])if(!b.deploy(0,x,y))break outer
   }
   b.advance(.5)
   pickBoon(b)
   b.effects.length=0
  }
  expect(b.phase).toBe('won')
  const prize=settle(p,b.result())!
  expect(prize.newAchievements).toContain('初战告捷')
  expect(prize.guildTasks).toContain('守至天明')
  expect(p.worldStars[0]).toBeGreaterThan(0)
  expect(p).not.toHaveProperty('stars')
  expect(advanceGuard(p,0)).toBe(true)
  expect(claimAchievement(p,'dawn')).toBe(true)
  expect(claimGuildTask(p,guildState(p).tasks.find(t=>t.ready)!.id)).toBe(true)
  expect(attackGuildBoss(p,guildState(p).boss.attackId!)).toBe(true)
  const restored=decode(JSON.stringify(p))
  expect(guildState(restored).boss.attacks).toBe(1)
  expect(claimAchievement(restored,'dawn')).toBe(false)
  expect(settle(restored,b.result())).toBeNull()
  expect(restored).toEqual(p)
 })
 test('island gaps, vertical turns and spent portals are per attempt',()=>{
  const level=worldCampaign.find(l=>l.world?.map.kind==='islands'&&l.world.map.tiles.some(t=>t.element==='portal'))!
  const b=new Battle(level,fresh()),run=b.world!
  expect(b.deploy(0,3,2)).toContain('浮岛')
  const portal=level.world!.map.tiles.find(t=>t.element==='portal')!
  const lane=run.paths.findIndex(path=>path.includes(portal.id))
  const e=b.spawn(mobId(0,0),lane,8.5)
  for(let i=0;i<300&&!run.portals.size;i++){
   run.move(e,.1);run.cross(b,e,.1)
  }
  expect(run.portals.has(portal.id)).toBe(true)
  expect(new Battle(level,fresh()).world!.portals.size).toBe(0)
  run.nextWave(1)
  expect(run.portals.size).toBe(0)
 })
 test('resource challenges count actual spending even if the entire cost is refunded',()=>{
  const i=specialChallenges.findIndex(l=>l.objective.kind==='resources')
  const b=new Battle(makeWorldLevel('special',i),fresh())
  for(let n=0;n<16;n++){
   expect(b.deploy(0,0,0)).toBe('')
   expect(b.recycle(0,0)).toBe('')
  }
  expect(b.world!.spent).toBe(1200)
  expect(b.deploy(0,0,0)).toContain('上限')
 })
 test('switches the path at a phase boundary, fails a timed run and rejects a breached tile',()=>{
  const timed=new Battle(makeWorldLevel('special',0),fresh())
  timed.start()
  timed.time=150
  timed.advance(STEP)
  expect(timed.phase).toBe('lost')
  const b=new Battle(makeWorldLevel('special',2),fresh())
  const {map,objective}=b.world!.stage
  b.world!.nextWave(map.phases[1].fromWave)
  expect(b.world!.paths).toBe(map.phases[1].paths)
  if(objective.kind!=='protect')throw Error('expected protect')
  const id=objective.tiles[0]
  const e=b.spawn(mobId(0,0),Math.floor(id/9))
  e.x=id%9+.5
  b.start()
  b.advance(STEP)
  expect(b.phase).toBe('lost')
 })
})

describe('encounters and permanent loadout',()=>{
 test('warning, called shot, interrupt, phases, death and settlement are synchronized',()=>{
  const p=fresh(),b=new Battle(makeWorldLevel('rush'),p)
  const e=b.boss!,boss=e.encounter!
  b.start()
  b.advance(2.1)
  expect(boss.warning).toBeDefined()
  const part=boss.parts.find(part=>part.id===boss.warning!.partId)!
  expect(b.focusPart(part.id)).toBe(true)
  b.hurt(e,part.hp,1,true,e.focus)
  expect(part.hp).toBe(0)
  expect(e.focus).toBeUndefined()
  expect(boss.warning).toBeUndefined()
  expect(e.hp).toBe(boss.max)
  b.hurt(e,e.max*.3,1,true)
  expect(e.stage).toBe(1)
  b.hurt(e,e.max*.3,1,true)
  expect(boss.phase).toBe(3)
  expect(b.bossKills).toBe(0)
  b.hurt(e,e.max,1,true)
  expect(b.result().bossKills).toBe(1)
  expect(b.world!.kills.get(e.id)).toBe(1)
 })
 test('new relic designs and base training stack once and persist independently of classic inventory',()=>{
  const p=fresh()
  p.baseLevels={...p.baseLevels,training:1,lab:1}
  const order=buyRelic(p.relicState,'twin-leaves',p.coins)!
  setRelicState(p,equipRelic(order.state,0,'twin-leaves')!)
  p.coins=order.coins
  const restored=decode(JSON.stringify(p))
  expect(stats(restored,0).atk).toBe(17) // 15 base, +9% relic and +3% training
  const b=new Battle(makeLevel(),restored)
  expect(b.at(1,0)?.atk).toBe(17)
  expect(b.rate).toBeCloseTo(5.5*1.04+.5)
  expect(restored.relics).toEqual([1,0,0,0])
 })
})

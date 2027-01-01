import {castMeteor,fullSquad,pickBoon} from './battleActions'
import {describe,expect,test,vi} from 'vitest'
import {Battle,STEP} from '../src/game/battle'
import {boons,boonEvolution} from '../src/game/boons'
import {campaign,makeLevel,pursuitMultiplier,worldCampaign} from '../src/game/levels'
import {buy,buyTeamSlot,decode,fresh,replaceTeamGuard,settle} from '../src/game/profile'
import {BOARD_COLS,BOARD_ROWS,eventDefinitions,mobId,bossId,goods,guards} from '../src/game/content'
function empty(i=0){
 const b=new Battle(campaign[i],fullSquad())
 b.enemies=[];b.units=[];b.energy=1500
 return b
}
describe('wave boon countdown',()=>{
 function offer(){
  // The first card is a risk card for this hand. An oversized combat
  // frame must leave the entire selection window available.
  const b=new Battle({...campaign[0],waves:[[],[],[],[]],seed:10},fullSquad())
  b.start()
  b.advance(60)
  expect(b.drafting).toBe(true)
  expect(b.draftRemaining).toBe(3)
  return b
 }
 test.each([1,2,3])('%d× combat leaves three real seconds to pick the displayed safe boon',(speed)=>{
  const b=offer(),[risk,safe,other]=b.build.choices
  expect(risk.card.category).toBe('风险')
  expect(safe.card.category).not.toBe('风险')
  expect(b.automaticBoon).toBe(safe)
  const before=[b.time,b.waveTime,b.energy,b.starCD]
  b.advance(1.5*speed)
  expect(b.draftRemaining).toBe(3)
  expect(b.advanceDraft(1.5)).toBe(false)
  expect(b.draftRemaining).toBeCloseTo(1.5)
  expect(b.advanceDraft(1.499)).toBe(false)
  expect([b.time,b.waveTime,b.energy,b.starCD]).toEqual(before)
  expect(b.build.total).toBe(0)
  expect(b.advanceDraft(.001)).toBe(true)
  expect(b.advanceDraft(60)).toBe(false)
  expect(b.chooseBoon(other)).toBe(false)
  expect(b.build.stacks[safe.id]).toBe(1)
  expect([b.draftRemaining,b.build.total,b.breakTime,b.wave]).toEqual([0,1,4,0])
 })
 test('pause preserves spent time and a late frame cannot skip preparation',()=>{
  const b=offer(),hand=b.build.choices
  b.advanceDraft(.75)
  b.pause()
  expect(b.advanceDraft(30)).toBe(false)
  b.pause()
  expect(b.build.choices).toBe(hand)
  expect(b.draftRemaining).toBe(2.25)
  b.advanceDraft(1)
  expect(b.draftRemaining).toBe(1.25)
  expect(b.advanceDraft(30)).toBe(true)
  expect([b.breakTime,b.wave,b.build.total]).toEqual([4,0,1])
 })
 test('a manual pick wins before expiry and the next hand has a fresh clock',()=>{
  const b=offer(),choice=b.build.choices[2]
  b.advanceDraft(2.999)
  expect(b.chooseBoon(choice)).toBe(true)
  expect(b.advanceDraft(.01)).toBe(false)
  expect(b.build.stacks[choice.id]).toBe(1)
  expect(b.build.total).toBe(1)
  b.nextWave()
  b.advance(STEP)
  expect(b.chooseBoon(choice)).toBe(false)
  expect([b.wave,b.phase,b.draftRemaining,b.breakTime]).toEqual([1,'playing',0,4])
  expect(b.build.choices).toHaveLength(0)
  expect(b.advanceDraft(3)).toBe(false)
  b.advance(4)
  expect(b.wave).toBe(2)
  expect(b.drafting).toBe(true)
  expect(b.draftRemaining).toBe(3)
  for(let i=0;i<90;i++)b.advanceDraft(STEP)
  expect(b.build.total).toBe(2)
  b.nextWave()
  b.advance(STEP)
  expect(b.phase).toBe('won')
  expect(b.advanceDraft(3)).toBe(false)
  expect(b.draftRemaining).toBe(0)
 })
})
describe('wave rewards and branch evolution',()=>{
 test.each([[1,[]],[2,[1]],[5,[1,3]],[10,[1,3,5,7,9]],[15,[1,3,5,7,9,11,13]]] as const)(
  '%i waves draft after the opener and every two clears, never at settlement',(count,expected)=>{
   const b=new Battle({...campaign[0],waves:Array.from({length:count},()=>[])},fresh())
   const offered:number[]=[]
   b.start()
   for(let wave=1;wave<=count;wave++){
    b.advance(STEP)
    expect(b.wave+1).toBe(wave)
    if(b.drafting){
     offered.push(wave)
     expect(new Set(b.build.choices.map(c=>c.id)).size).toBe(3)
     pickBoon(b)
    }
    expect(b.build.choices).toHaveLength(0)
    expect(b.draftRemaining).toBe(0)
    if(wave<count){
     expect(b.breakTime).toBe(4)
     b.nextWave()
    }
   }
   expect(offered).toEqual(expected)
   expect([b.phase,b.build.total,b.breakTime]).toEqual(['won',expected.length,0])
  })
 test('a real opening can evolve twice while preserving the base and the other branch',()=>{
  const b=new Battle(campaign[0],fullSquad())
  b.start()
  expect(b.build.eligible(b,'dusk')).toBe(false)
  expect(b.build.eligible(b,'zenith')).toBe(false)
  for(const id of ['finish','dusk','relay','resonance','zenith'] as const){
   b.advance(90)
   expect(b.wave).toBe(2*b.build.total)
   const choice=b.build.choices.find(c=>c.id===id)!
   expect(choice,id).toBeDefined()
   expect(b.chooseBoon(choice)).toBe(true)
   expect(b.chooseBoon(choice)).toBe(false)
   expect(b.build.eligible(b,'sunrise')).toBe(true)
   expect(b.build.eligible(b,'zenith')).toBe(id!=='finish')
  }
  expect(b.build.stacks).toMatchObject({finish:1,dusk:1,zenith:1})
  expect(b.build.eligible(b,'earth')).toBe(true)
  b.advance(90)
  expect(b.phase).toBe('won')
  const restart=new Battle(b.level,b.profile)
  expect(restart.build.eligible(restart,'dusk')).toBe(false)
  expect(restart.build.eligible(restart,'zenith')).toBe(false)
 })
 test('evolution offers depend on the seed and recheck prerequisites and caps before purchase',()=>{
  const sample=(seed:number)=>{
   const b=new Battle({...campaign[0],seed,waves:[[],[]]},fullSquad())
   b.build.stacks.sunlight=1
   b.build.stacks.sunrise=boons.sunrise.max-1
   b.start();b.advance(STEP)
   const upgrades=b.build.choices.filter(c=>boonEvolution[c.id]?.parents.length)
   expect(upgrades.length).toBeLessThanOrEqual(1)
   const choice=upgrades[0]
   if(!choice)return 'none'
   if(choice.id==='sunrise'){
    b.build.stacks.sunlight=0
    expect(b.chooseBoon(choice)).toBe(false)
    b.build.stacks.sunlight=1
    expect(b.chooseBoon(choice)).toBe(true)
    expect(b.build.stacks.sunrise).toBe(boons.sunrise.max)
    expect(b.build.eligible(b,'sunrise')).toBe(false)
   }
   return choice.id
  }
  const offers=Array.from({length:50},(_,i)=>sample(i))
  expect(new Set(offers)).toEqual(new Set(['none','sunrise','dusk','zenith']))
  expect(offers).toEqual(Array.from({length:50},(_,i)=>sample(i)))
 })
})
describe('battle supplies',()=>{
 function arena(){
  const p=fresh()
  p.bag.fill(2)
  const b=new Battle({...campaign[0],waves:[[],[]],mod:0,weather:0,tiles:[]},p)
  b.units=[];b.energy=1500
  b.spawn(mobId(0,0),4,8).speed=0 // keep the wave open for timed effects
  return b
 }
 test('a purchased supply survives reload and consumes only the latest inventory copy',()=>{
  const p=fresh()
  expect(buy(p,'item',3)).toBe(true)
  const saved=decode(JSON.stringify(p))
  const b=new Battle(campaign[0],saved),draft=structuredClone(saved)
  b.start();b.pause()
  const rate=b.rate
  expect(b.useItem(3,draft)).toBe(true)
  expect(b.rate).toBeCloseTo(rate+16)
  expect(saved.bag[3]).toBe(1)
  expect(decode(JSON.stringify(draft)).bag[3]).toBe(0)
  draft.bag[0]=0
  expect(b.useItem(0,draft)).toBe(false)
  expect(b.paused).toBe(true)
 })
 test('spring grants exactly 240 extra dew over 15 combat seconds, with no stacking or pause drain',()=>{
  const b=arena(),rate=b.rate,before=b.energy
  expect(b.useItem(3)).toBe(true)
  expect(b.useItem(3)).toBe(false)
  expect(b.profile.bag[3]).toBe(1)
  b.advance(30);b.start();b.advance(5);b.pause();b.advance(30)
  expect(b.supplyStatus).toBe('涌泉 10 秒')
  expect(b.energy).toBeCloseTo(before+5*(rate+16))
  b.pause();b.advance(10)
  expect(b.rate).toBeCloseTo(rate)
  expect(b.energy).toBeCloseTo(before+15*rate+240)
  expect(b.supplyStatus).toBe('')
  expect(b.useItem(3)).toBe(true)
 })
 test('rage speeds current and newly deployed guards and expires independently of spring',()=>{
  const b=arena()
  b.deploy(0,0,0);b.start()
  expect(b.useItem(3)).toBe(true)
  expect(b.useItem(4)).toBe(true)
  expect(b.useItem(4)).toBe(false)
  b.deploy(1,0,1)
  expect(b.units).toHaveLength(2)
  for(const u of b.units)u.timer=60
  b.advance(12)
  expect(b.supplyStatus).toBe('涌泉 3 秒')
  for(const u of b.units)expect(u.timer).toBeCloseTo(60-12*1.4)
  b.advance(1)
  for(const u of b.units)expect(u.timer).toBeCloseTo(60-12*1.4-1)
 })
 test('shield protects each live guard once and skips dead guards and escort trees',()=>{
  const b=arena()
  expect(b.useItem(5)).toBe(false)
  for(const col of [0,1,3,4])expect(b.deploy(0,col,0)).toBe('')
  const [a,c,dead,tree]=b.units
  dead.hp=0;tree.tree=true
  expect(b.useItem(5)).toBe(true)
  expect(b.units.map(u=>u.shielded)).toEqual([true,true,false,false])
  expect(b.useItem(5)).toBe(false)
  expect(b.profile.bag[5]).toBe(1)
  expect(b.damageUnit(a,30,b.enemies[0])).toBe(false)
  expect(a.hp).toBe(a.max)
  expect(a.shielded).toBe(false)
  expect(c.shielded).toBe(true)
  expect(b.damageUnit(a,30,b.enemies[0])).toBe(true)
  expect(a.hp).toBeLessThan(a.max)
 })
 test('freeze stops movement and attacks, preserves longer roots and excludes later arrivals',()=>{
  const b=arena()
  b.enemies[0].root=8
  expect(b.useItem(6)).toBe(false)
  b.deploy(0,0,0)
  const u=b.units[0],attacker=b.spawn(0,0,.9),walker=b.spawn(0,1,6)
  u.timer=60;attacker.timer=0
  b.start();b.pause()
  expect(b.useItem(6)).toBe(true)
  expect(b.useItem(6)).toBe(false)
  expect(b.profile.bag[6]).toBe(1)
  expect(b.enemies[0].root).toBe(8)
  expect(attacker.root).toBe(4)
  const late=b.spawn(0,2,6)
  b.pause();b.advance(4-STEP)
  expect(u.hp).toBe(u.max)
  expect(walker.x).toBe(6)
  expect(late.x).toBeLessThan(6)
  b.advance(STEP*2)
  expect(u.hp).toBeLessThan(u.max)
  expect(walker.x).toBeLessThan(6)
 })
 test('element seal only amplifies favourable strikes once, and expires after 15 seconds',()=>{
  const b=arena()
  b.deploy(0,0,0)
  const hit=(element:number)=>{
   const e=b.spawn(mobId(0,element),2,8)
   b.strike(b.units[0],e,10)
   return e.max-e.hp
  }
  const base=[0,1,4].map(hit)
  expect(b.useItem(7)).toBe(true)
  expect(b.useItem(7)).toBe(false)
  expect(hit(0)).toBeCloseTo(base[0])
  expect(hit(1)).toBeCloseTo(base[1]*1.5)
  expect(hit(4)).toBeCloseTo(base[2])
  b.start();b.advance(15)
  expect(hit(1)).toBeCloseTo(base[1])
 })
 test('instant items cap at full dew and health without double spending',()=>{
  const b=arena()
  expect(b.useItem(1)).toBe(false)
  b.hp=4
  expect(b.useItem(1)).toBe(true)
  expect(b.hp).toBe(5)
  expect(b.useItem(0)).toBe(true)
  expect(b.energy).toBe(1620)
  b.energy=9990
  expect(b.useItem(0)).toBe(true)
  expect(b.energy).toBe(9999)
  expect(b.useItem(3)).toBe(false)
  expect(b.profile.bag.slice(0,4)).toEqual([0,1,2,2])
 })
 test('invalid slots, garden fertilizer, empty stock, drafting and finished battles never spend items',()=>{
  const b=arena()
  b.profile.bag[4]=0
  const before=b.profile.bag.slice(),energy=b.energy
  for(const i of [-1,NaN,1.5,goods.length,2,4])expect(b.useItem(i)).toBe(false)
  expect(b.energy).toBe(energy)
  b.start();b.enemies=[];b.advance(STEP)
  expect(b.drafting).toBe(true)
  expect(b.useItem(3)).toBe(false)
  b.pause()
  expect(b.useItem(3)).toBe(false)
  for(const phase of ['won','lost'] as const){
   b.build.discard();b.phase=phase
   expect(b.useItem(7)).toBe(false)
  }
  expect(b.profile.bag).toEqual(before)
  expect(b.supplyStatus).toBe('')
 })
})
describe('timed campaign victories',()=>{
 const level=worldCampaign.find(l=>l.world?.objective.kind==='timed')!
 const goal=level.world!.objective
 if(goal.kind!=='timed')throw Error('expected a timed stage')
 const deadline=goal.seconds
 test('overtime keeps the battle live, and replaying on the deadline improves the best stars',()=>{
  const p=fresh()
  function finish(time:number,escaped=0){
   // Keep one enemy alive across the penultimate tick, then clear the wave.
   const b=new Battle({...level,waves:[[{id:mobId(0,0),row:2,at:0}]]},p)
   b.start()
   b.time=time-2*STEP
   b.escaped=escaped
   b.hp-=escaped
   b.advance(STEP)
   expect(b.phase).toBe('playing')
   if(b.time>deadline+1e-9)expect(b.world!.progress(b)).toContain('继续清敌可通关')
   b.hurt(b.enemies[0],1e6,0,true)
   b.advance(STEP)
   expect(b.phase).toBe('won')
   return settle(p,b.result())
  }
  expect(finish(deadline+2*STEP)).toMatchObject({stars:2,first:true})
  expect(p.worldStars[level.index]).toBe(2)
  expect(finish(deadline,1)).toMatchObject({stars:3,first:false})
  expect(finish(deadline+STEP)).toMatchObject({stars:2,first:false})
  expect(decode(JSON.stringify(p)).worldStars[level.index]).toBe(3)
 })
 test('overtime never saves a destroyed heart or grants a star on defeat',()=>{
  const b=new Battle(level,fresh())
  b.start()
  b.time=deadline
  b.advance(STEP)
  expect(b.phase).toBe('playing')
  b.hp=0
  b.advance(STEP)
  expect(b.phase).toBe('lost')
  expect(settle(b.profile,b.result())).toMatchObject({stars:0,first:false})
 })
})

describe('battle defeat',()=>{
 const atLine=-.049 // one movement step short of the -0.05 exit
 function lane(goal=0){
  // Only the first enemy is in the preview. The next one is due on step two.
  const wave=[{id:0,row:0,at:0},{id:1,row:0,at:2*STEP}]
  const b=new Battle({...campaign[1],goal,mod:0,weather:0,tiles:[],waves:[wave,wave]},fresh())
  b.enemies[0].x=atLine
  b.start()
  return b
 }
 test('the fatal breach stops the same step, pending spawns and future waves',()=>{
  const b=lane()
  b.hp=1;b.ward[0]=false
  const caller=b.spawn(mobId(11,0),1,6)
  caller.skill=0
  const next=b.spawn(0,0,atLine)
  b.advance(60)
  expect(b.phase).toBe('lost')
  expect(b.finished).toBe(true)
  expect(b.reason).toBe('树心的光熄灭了')
  expect([b.hp,b.escaped,b.time,b.waveTime,b.cursor]).toEqual([0,1,STEP,STEP,1])
  expect([caller.age,next.age]).toEqual([0,0])
  expect(b.enemies).toEqual([caller,next])
  const result=b.result()
  expect(result).toMatchObject({won:false,wave:1,kills:0,hp:0})
  b.advance(60);b.nextWave();b.pause();b.start()
  expect(b.result()).toEqual(result)
  expect(b.build.choices).toHaveLength(0)
  expect(settle(b.profile,result)).toMatchObject({stars:0,first:false})
  expect(settle(b.profile,b.result())).toBeNull()
 })
 test('an already destroyed heart cannot admit a due spawn or advance the clock',()=>{
  const b=lane()
  b.advance(STEP)
  expect([b.ward[0],b.hp,b.escaped,b.phase]).toEqual([false,5,0,'playing'])
  b.hp=0
  b.advance(60)
  expect(b.phase).toBe('lost')
  expect([b.time,b.waveTime,b.cursor,b.enemies.length]).toEqual([STEP,STEP,1,0])
  expect(b.seen.has(1)).toBe(false)
 })
 test('manual wave start cannot bypass a destroyed heart during a break',()=>{
  const b=new Battle({...campaign[1],waves:[[],[{id:1,row:1,at:0}]]},fresh())
  b.start();b.advance(STEP);pickBoon(b)
  expect(b.breakTime).toBeGreaterThan(0)
  b.hp=0;b.nextWave()
  expect([b.phase,b.wave,b.enemies.length]).toEqual(['lost',0,0])
 })
 test.each([[1,3,2],[4,5,4]])('goal %i stops at the first disallowed leak',(goal,before,after)=>{
  const b=lane(goal)
  b.hp=before;b.ward[0]=false
  b.spawn(0,0,atLine)
  b.advance(STEP)
  expect([b.phase,b.escaped,b.hp]).toEqual(['lost',1,after])
 })
 test('a lethal attack on the protected tree stops later enemies even at full heart health',()=>{
  const b=lane(2)
  b.units.find(u=>u.tree)!.hp=1
  b.spawn(0,2,3).timer=0
  const next=b.spawn(0,1,5)
  b.advance(STEP)
  expect([b.phase,b.reason,b.hp,next.age]).toEqual(['lost','古树倒下了',5,0])
 })
 test('a poisoned tree dying during guard actions stops guards, shots and enemies',()=>{
  const b=lane(2),tree=b.units.find(u=>u.tree)!
  tree.hp=.1;tree.poison=1
  expect(b.deploy(0,0,4)).toBe('')
  const guard=b.at(0,4)!,timer=guard.timer
  const arrow=b.shoot(guard,b.enemies[0],10)!,x=arrow.x
  b.advance(STEP)
  expect([b.phase,guard.timer,arrow.x,b.ward[0]]).toEqual(['lost',timer,x,true])
 })
 test('a world boss breaking through a ward takes priority over clearing the final wave',()=>{
  const level=makeLevel('rush')
  const b=new Battle({...level,waves:[[level.waves[0][0]]]},fresh())
  const boss=b.boss!
  b.world!.move(boss,30)
  boss.root=1
  b.start();b.advance(STEP)
  expect([b.phase,b.hp,b.reason]).toEqual(['lost',0,'首领突破了防线'])
  expect(b.world!.clearedWaves).toBe(0)
  expect(b.world!.status(b)).toBe('failed')
  expect(b.result()).toMatchObject({won:false,bossKills:0})
 })
 test('destroying the convoy stops the attacker before it can summon',()=>{
  const b=new Battle({...makeLevel('special',1),waves:[[]]},fresh())
  const run=b.world!,convoy=run.convoy!
  const caller=b.spawn(mobId(11,0),convoy.y)
  caller.x=convoy.x;caller.skill=0
  run.escortHp=.1
  b.start();b.advance(STEP)
  expect([b.phase,b.hp,run.escortHp,b.enemies.length]).toEqual(['lost',5,0,1])
  expect(b.reason).toContain(convoy.name)
 })
 test('entering a protected tile fails on the movement step before the next enemy acts',()=>{
  const b=new Battle({...makeLevel('special',2),waves:[[]]},fresh())
  const goal=b.world!.stage.objective
  if(goal.kind!=='protect')throw Error('expected protect')
  const id=goal.tiles[0]
  b.spawn(mobId(3,0),Math.floor(id/BOARD_COLS),id%BOARD_COLS+1.001)
  const next=b.spawn(0,3)
  b.start();b.advance(STEP)
  expect(b.world!.breachedTiles.has(id)).toBe(true)
  expect([b.phase,next.age]).toEqual(['lost',0])
 })
})
describe('fixed-step engine',()=>{
 test('late waves punish repeated elements across guards, even through armour piercing',()=>{
  const b=new Battle({...campaign[47],weather:0,mod:0,tiles:[]},fullSquad())
  b.wave=b.total-1
  b.enemies=[]
  for(const [col,id] of [0,2,5].entries())expect(b.deploy(id,col,0)).toBe('')
  const [bow,wall,bolt]=b.units
  const e=b.spawn(mobId(0,2),0,6)
  const hit=(u=bow,pierce=false)=>{
   const before=e.hp
   b.strike(u,e,100,pierce)
   return before-e.hp
  }
  expect(hit()).toBeCloseTo(100)
  expect(hit(wall)).toBeCloseTo(6) // the wall and bow share a forest streak
  e.shield=50
  expect(hit(bow,true)).toBeCloseTo(3)
  expect(hit(wall,true)).toBeCloseTo(3) // sustained hits stay above zero
  expect(e.shield).toBe(50)
  expect(hit(bolt)).toBeCloseTo(97) // reaction damage, less the remaining shield
  expect(b.fields.counts.get('bio')).toBe(1)
  expect(hit()).toBeCloseTo(147)
  expect(hit()).toBeCloseTo(6)
 })
 test('innate resistance, inverse matchups and adaptation stay distinct from the mark',()=>{
  const b=new Battle({...campaign[47],weather:0,mod:0,tiles:[]},fresh())
  b.wave=b.total-1
  expect(b.deploy(0,0,0)).toBe('')
  const pair=(el:number)=>{
   const e=b.spawn(mobId(0,el),0,6)
   const hit=()=>{
    const before=e.hp
    b.strike(b.units[0],e,100)
    return before-e.hp
   }
   return [hit(),hit()]
  }
  const [strong,repeated]=pair(1)
  expect(strong).toBeCloseTo(180)
  expect(repeated).toBeCloseTo(10.8)
  const [weak,weakRepeat]=pair(4)
  expect(weak).toBeCloseTo(30)
  expect(weakRepeat).toBeCloseTo(1.8)
  b.build.stacks.adapt=1
  const [adapted,again]=pair(4)
  expect(adapted).toBeCloseTo(120)
  expect(again).toBeCloseTo(7.2)
  const [same,stacked]=pair(0)
  expect(same).toBeCloseTo(76.5)
  expect(stacked).toBeCloseTo(4.59)
 })
 test('theme and enemy penalties stack once on actual attacks without weakening support',()=>{
  const b=new Battle({...campaign[47],weather:0,mod:0,tiles:[]},fullSquad())
  for(const [col,id] of [0,1,5].entries())expect(b.deploy(id,col,0)).toBe('')
  const [bow,bell,bolt]=b.units
  expect(b.attackPercent(bow.id)).toBe(35)
  expect(b.elementHint(bow.id)).toContain('攻击仅 35%')
  expect(b.attackPercent(bolt.id)).toBe(100)
  expect(b.dewFactor(bell.id)).toBe(1)
  const target=b.spawn(mobId(0,4),0,6)
  b.strike(bow,target)
  expect(target.max-target.hp).toBeCloseTo(guards[0].atk*.35*.3)
  const before=target.hp
  expect(b.bellMark(bell,target)).toBe(true)
  expect(before-target.hp).toBeCloseTo(24)
  expect(target.root).toBeCloseTo(1.6)
  expect(b.fields.counts.get('life')).toBe(1)
 })
 test('repeat streaks are per target and clear on mark consumption and expiry',()=>{
  const b=new Battle({...campaign[47],weather:0,mod:0,tiles:[]},fullSquad())
  b.wave=b.total-1
  b.enemies=[]
  expect(b.deploy(0,0,0)).toBe('')
  expect(b.deploy(1,1,0)).toBe('')
  const [bow,bell]=b.units
  bow.timer=bell.timer=60
  const target=b.spawn(mobId(0,2),0,6),other=b.spawn(mobId(0,2),0,7)
  const hit=(e=target)=>{
   const before=e.hp
   b.strike(bow,e,100)
   return before-e.hp
  }
  expect(hit()).toBeCloseTo(100)
  expect(hit()).toBeCloseTo(6)
  expect(hit(other)).toBeCloseTo(100)
  expect(hit()).toBeCloseTo(3)
  expect(b.bellMark(bell,target)).toBe(true)
  expect(hit()).toBeCloseTo(100)
  expect(hit()).toBeCloseTo(6)
  b.start()
  b.advance(b.markDuration+STEP)
  expect(target.mark).toBe(-1)
  expect(hit()).toBeCloseTo(100)
  expect(hit()).toBeCloseTo(6)
 })
 test('an exposed starter archer falls to an elite that the wall can hold off',()=>{
  const b=new Battle({...campaign[47],weather:0,mod:0,tiles:[]},fullSquad())
  b.wave=b.total-1
  b.enemies=[]
  expect(b.deploy(0,1,0)).toBe('')
  expect(b.deploy(2,3,0)).toBe('')
  const [bow,wall]=b.units
  expect([guards[0].atk,bow.max,guards[2].atk,wall.max]).toEqual([15,150,14,930])
  const enemy=b.spawn(mobId(4,0,2),0,3.6)
  enemy.timer=0
  b.start()
  b.advance(STEP)
  expect(wall.hp).toBeCloseTo(wall.max-enemy.attack)
  expect(wall.hp).toBeGreaterThan(0)
  expect(bow.hp).toBe(bow.max)
  expect(b.recycle(3,0)).toBe('')
  enemy.timer=0
  b.advance(STEP)
  expect(b.at(1,0)).toBeUndefined()
 })
 test('pursuit requires live mixed neighbours at impact and resets each wave',()=>{
  const wave=[{row:4,id:0,at:0},{row:4,id:0,at:1}]
  const b=new Battle({...campaign[16],waves:[wave,wave],weather:0,mod:0},fullSquad())
  b.deploy(0,0,0);b.deploy(2,0,1);b.deploy(1,1,1)
  const [bow,,sun]=b.units
  const damage=()=>{
   const target=b.spawn(mobId(0,0),3,7)
   b.strike(bow,target,10)
   return target.max-target.hp
  }
  b.start()
  expect(damage()).toBe(10)
  b.advance(1.1)
  expect(b.pursuing).toBe(true)
  expect(damage()).toBe(15) // diagonal counts, multiple neighbours do not stack
  b.deploy(3,1,0)
  expect(damage()).toBe(15)
  b.recycle(1,0)
  sun.hp=0
  expect(damage()).toBe(10) // the adjacent wall is also forest
  b.deploy(1,1,1)
  b.recycle(0,0)
  expect(damage()).toBe(10) // last arrow from a recycled shooter
  for(const e of b.enemies)e.hp=0
  b.advance(STEP)
  pickBoon(b)
  expect(b.breakTime).toBeGreaterThan(0)
  expect(b.pursuing).toBe(false)
  b.nextWave()
  expect(b.wave).toBe(1)
  expect(b.pursuing).toBe(false)
 })
 test('the pursuit bonus belongs to late campaign chapters only',()=>{
  expect([0,8,16,24,32,40].map(i=>pursuitMultiplier(campaign[i]))).toEqual([1,1,1.5,2,2.5,2.5])
  for(const mode of ['daily','weekly','season','event','endless'] as const){
   expect(pursuitMultiplier({...makeLevel(mode),chapter:5})).toBe(1)
  }
 })
 test('late waves raise health and attack, with separate challenge mitigation before shields',()=>{
  const probe=(mode:'story'|'elite',index:number,last:boolean)=>{
   const b=new Battle(makeLevel(mode,index),fresh())
   if(last)b.wave=b.total-1
   const e=b.spawn(mobId(0,0,1),0)
   e.shield=10
   b.hurt(e,100,0)
   const damage=e.max-e.hp
   b.hurt(e,10,0,true)
   expect(e.hp).toBeCloseTo(e.max-damage-10)
   return {damage,hp:e.max,atk:e.attack}
  }
  const first=probe('story',47,false),normal=probe('story',47,true)
  expect(first.hp).toBeGreaterThan(probe('story',5,false).hp)
  expect(normal.hp).toBeGreaterThan(first.hp*2)
  expect(normal.atk).toBeGreaterThan(first.atk*2)
  const elite=probe('elite',47,true)
  expect(normal.damage).toBeCloseTo(90)
  expect(elite.damage).toBeCloseTo(72)
  expect(elite.atk).toBeGreaterThan(normal.atk*1.5)
  expect(elite.hp).toBeGreaterThan(normal.hp)
 })
 test.each(['ready','playing'])('rocks block deployment in %s even with enemies, while ordinary cells allow them',phase=>{
  const b=empty()
  if(phase==='playing')b.start()
  const {col,row}=b.terrain.stones.find(s=>s.kind==='rock')!
  const before=b.energy
  expect(b.deploy(0,col,row)).toMatch(/岩石.*无法部署/)
  b.spawn(0,row,col+.5)
  b.spawn(0,row,5.5)
  const effects=b.effects.slice()
  expect(b.deploymentQuote(0,col,row)).toMatch(/岩石.*无法部署/)
  expect(b.deploy(0,col,row)).toBe(b.deploymentQuote(0,col,row))
  expect([b.energy,b.placed,b.units.length]).toEqual([before,0,0])
  expect(b.effects).toEqual(effects)
  expect(b.canDeployAgain(0)).toBe(true)
  expect(b.deploymentQuote(0,5,row)).toBe(b.cost(0,5,row))
  expect(b.deploy(0,5,row)).toBe('')
  expect([b.energy,b.placed]).toEqual([before-b.cost(0,5,row),1])
 })
 test('continuous placement stops when only rock is free and resumes after recycling',()=>{
  const b=empty()
  b.energy=5000
  for(let row=0;row<BOARD_ROWS;row++)for(let col=0;col<BOARD_COLS;col++){
   if(b.terrain.stoneAt(col,row)?.kind!=='rock')expect(b.deploy(0,col,row)).toBe('')
  }
  expect(b.energy).toBeGreaterThan(b.cost(0))
  expect(b.canDeployAgain(0)).toBe(false)
  expect(b.recycle(0,0)).toBe('')
  expect(b.canDeployAgain(0)).toBe(true)
 })
 test('all regular, festival and late recruits lose a quarter of base attack, rounded to whole points',()=>{
  const original=[20,0,18,44,22,43,18,195,44,22,13,70,18,20,47,42,18,25,21,17,22,27]
  expect(guards.map(g=>g.atk)).toEqual(original.map(atk=>Math.round(atk*.75)))
 })
 test('the opening, deployment quotes and guard traits respect replacements and paid slots',()=>{
  const p=fresh()
  expect(replaceTeamGuard(p,1,3)).toBe(true)
  const b=new Battle(campaign[0],p)
  expect([...new Set(b.units.map(u=>u.id))]).toEqual([0,3])
  const before=[b.placed,b.energy,b.units.length]
  for(const id of [1,2,4,5]){
   expect(b.deploymentQuote(id,3,0)).toContain('出战')
   expect(b.canDeployAgain(id)).toBe(false)
   expect(b.deploy(id,3,0)).toContain('出战')
  }
  expect([b.placed,b.energy,b.units.length]).toEqual(before)
  expect(b.build.eligible(b,'bell')).toBe(false)
  p.gems=40
  expect(buyTeamSlot(p,2,1)).toBe(true)
  const next=new Battle(campaign[0],decode(JSON.stringify(p)))
  expect(next.deploy(1,3,0)).toBe('')
  expect(next.build.eligible(next,'bell')).toBe(true)
  expect(next.deploy(2,4,0)).toContain('出战')
 })
 test.each([campaign[0],worldCampaign[0]])('$key no longer wins on preplaced guards alone',level=>{
  const b=new Battle(level,fresh())
  b.start()
  while(b.active&&b.time<600){b.advance(1);pickBoon(b)}
  expect(b.phase).toBe('lost')
 })
 test.each([{name:'classic',levels:campaign},{name:'world',levels:worldCampaign}])(
  'the first five $name stages are winnable with just the two starting guards and no upgrades or items',({levels})=>{
   const p=fresh()
   for(const level of levels.slice(0,5)){
    const b=new Battle(level,p)
    expect(b.units.every(u=>u.tree||p.team.includes(u.id))).toBe(true)
    b.start()
    while(b.active&&b.time<600){
     // One action per second. Cover each lane, add bells, then reinforce.
     place:for(const [col,id] of [0,1,0,0].entries()){
      for(const row of [2,1,3,0,4])if(!b.deploy(id,col,row))break place
     }
     if(!b.starCD&&level.goal!==3&&b.enemies.length)castMeteor(b,b.enemies.reduce((a,z)=>a.x<=z.x?a:z))
     b.advance(1)
     pickBoon(b)
    }
    expect(b.phase,level.key).toBe('won')
    expect(b.result().wave).toBe(b.total)
    expect(b.escaped).toBe(0)
    expect(b.units.every(u=>u.tree||p.team.includes(u.id))).toBe(true)
    expect(settle(p,b.result())?.first).toBe(true)
    if(level===campaign[0]){
     expect(b.time).toBeLessThan(180)
     expect(b.kills).toBeGreaterThanOrEqual(level.waves.flat().length)
    }
   }
   expect(p.team).toEqual([0,1])
   expect(p.levels.slice(0,2)).toEqual([1,1])
  })
 test('consecutive placements spend exactly once per free cell and stop at the last affordable guard',()=>{
  for(const active of [false,true]){
   const b=empty()
   if(active)b.start()
   b.energy=b.cost(0)*2
   expect(b.deploy(0,1,0)).toBe('')
   expect(b.canDeployAgain(0)).toBe(true)
   expect(b.deploy(0,1,0)).toBe('此处已有守卫')
   expect(b.deploy(0,2,0)).toMatch(/岩石/)
   expect(b.energy).toBe(b.cost(0))
   expect(b.canDeployAgain(0)).toBe(true)
   expect(b.deploy(0,3,0)).toBe('')
   expect(b.canDeployAgain(0)).toBe(false)
   expect(b.deploy(0,4,0)).toMatch(/灵露不足/)
   expect(b.units.map(u=>[u.id,u.x,u.y])).toEqual([[0,1.5,0],[0,3.5,0]])
   expect([b.placed,b.energy]).toEqual([2,0])
  }
 })
 test('continuing placement considers discounted free tiles and never spends dew to check',()=>{
  const b=new Battle({...campaign[0],terrain:6,tiles:[3]},fresh())
  const discount=b.cost(0,3,0)
  expect(discount).toBeLessThan(b.cost(0))
  b.energy=b.cost(0)+discount
  expect(b.deploy(0,4,0)).toBe('')
  expect(b.canDeployAgain(0)).toBe(true)
  expect([b.placed,b.energy]).toEqual([1,discount])
  expect(b.deploy(0,3,0)).toBe('')
  b.energy=discount
  expect(b.canDeployAgain(0)).toBe(false)
  expect(b.recycle(3,0)).toBe('')
  expect(b.canDeployAgain(0)).toBe(true)
 })
 test('deployment rules and recovery do not mint free resources',()=>{
 const b=new Battle(campaign[0],fullSquad())
 expect(b.recycle(1,0)).toBe('');expect(b.energy).toBe(200)
 expect(b.deploy(2,7,0)).toBe('')
 expect(b.energy).toBe(100)
 expect(b.deploy(0,7,0)).toBe('此处已有守卫')
 expect(b.recycle(7,0)).toBe('')
 expect(b.energy).toBe(200)
 expect(b.deploy(0,-1,1)).not.toBe('')
 expect(b.deploy(0,1,0)).toBe('');expect(b.deploy(0,1,0)).not.toBe('')
 b.recycle(1,0);expect(b.energy).toBe(200)
 b.deploy(0,1,0);b.start();b.recycle(1,0)
 expect(b.energy).toBe(170)
 b.pause();const snapshot=JSON.stringify(b.result())
 expect(b.deploy(0,3,1)).not.toBe('');b.advance(50)
 expect(JSON.stringify(b.result())).toBe(snapshot)
 b.pause();b.advance(1);expect(b.time).toBeCloseTo(1)
 })
 test('identical controls give identical simulation at 30 fps and 120 fps',()=>{
 const a=new Battle(campaign[0],fresh()),b=new Battle(campaign[0],fresh())
 a.start();b.start()
 for(let i=0;i<18*30;i++){a.advance(STEP);pickBoon(a)}
 for(let i=0;i<18*120;i++){b.advance(1/120);pickBoon(b)}
 expect(b.enemies).toEqual(a.enemies);expect(b.units).toEqual(a.units);expect(b.kills).toBe(a.kills)
 })
 test('off-theme frost and lightning retain half attack and trigger full freezing control',()=>{
  const b=empty()
  expect(b.deploy(4,0,0)).toBe('')
  expect(b.deploy(5,1,0)).toBe('')
  const [ice,bolt]=b.units
  expect(ice.atk).toBe(guards[4].atk*.5)
  expect(bolt.atk).toBe(guards[5].atk*.5)
  const target=b.spawn(mobId(0,1),0,5),near=b.spawn(mobId(0,1),1,5)
  b.strike(ice,target)
  b.strike(bolt,target)
  expect(target.max-target.hp).toBeCloseTo(ice.atk+bolt.atk)
  expect(b.fields.counts.get('frozen')).toBe(1)
  expect([target.root,near.root]).toEqual([1,1])
 })
 test('rooting, splash and elemental counters apply in battle',()=>{
 const b=empty();b.deploy(0,0,0);b.deploy(3,1,0)
 const a=b.spawn(bossId(1,1),0,5),near=b.spawn(1,1,5)
 a.mark=1
 b.strike(b.units[0],a,10);expect(a.root).toBeGreaterThan(0)
 expect(a.max-a.hp).toBeCloseTo(18)
 a.mark=3;b.strike(b.units[1],a,20)
 expect(a.burn).toBeGreaterThan(0);expect(near.hp).toBeLessThan(near.max)
 })
 test('meteor rejects off-board, fractional and non-finite coordinates without spending a cast',()=>{
  const b=empty()
  b.start()
  for(const [x,row] of [[.5,2],[9.4,2],[4.5,0],[4.5,4],[4.5,2]])b.spawn(mobId(0,0),row,x)
  const before=structuredClone(b.enemies),effects=structuredClone(b.effects)
  for(const [col,row] of [
   [-1,2],[9,2],[4,-1],[4,5],[4.5,2],[4,2.5],
   [NaN,2],[4,NaN],[Infinity,2],[4,-Infinity]
  ]){
   const cell='('+col+', '+row+')'
   expect(b.meteor(col,row),cell).toContain('草甸')
   expect(b.starCD,cell).toBe(0)
   expect(b.enemies,cell).toEqual(before)
   expect(b.effects,cell).toEqual(effects)
   expect(b.kills,cell).toBe(0)
  }
  expect(b.meteor(8,2)).toBe('')
  expect(b.enemies[1].hp).toBeLessThanOrEqual(0)
 })
 test('all 45 meteor centres work, including corner hits on entering and departing enemies',()=>{
  for(let row=0;row<5;row++)for(let col=0;col<9;col++){
   const b=empty()
   b.start()
   const target=b.spawn(bossId(0,0),row,col===8?9.4:col===0?-.01:col+.5)
   expect(b.meteor(col,row)).toBe('')
   expect(b.starCD).toBe(20)
   expect(b.effects.find(e=>e.kind==='rain')).toMatchObject({x:col+.5,y:row})
   expect(target.max-target.hp).toBe(300)
   expect(target.root).toBeGreaterThan(0)
  }
 })
 test('boss stages, stuns and cooldowns',()=>{
 const b=empty();b.start()
 const boss=b.spawn(bossId(0,0),2,6)
 expect(b.meteor(6,2)).toBe('')
 expect(b.meteor(6,2)).not.toBe('')
 b.advance(STEP);expect(boss.stage).toBe(1);expect(boss.shield).toBeGreaterThan(0)
 boss.hp=1;b.advance(STEP);expect(boss.stage).toBe(2)
 expect(b.enemies.length).toBeGreaterThanOrEqual(5)
 })
 test('all roles have a working action',()=>{
 for(let id=0;id<guards.length;id++){
 const b=empty()
 b.profile.levels[id]=1;b.profile.team[0]=id;b.start()
 expect(b.deploy(id,2,2)).toBe('')
 const u=b.units[0],a=b.spawn(bossId(0,1),2,id===1?8:3.11)
 b.advance(7)
 if(id===1)expect(b.energy).toBeGreaterThan(1500-50+7*b.rate+20)
 else{expect(u.casts).toBeGreaterThan(0);expect(a.hp).toBeLessThan(a.max)}
 }
 })
 test('a failed special objective ends the battle',()=>{
 const b=new Battle({...campaign[2],goal:2},fresh())
 expect(b.recycle(2,2)).not.toBe('')
 b.units.find(u=>u.tree)!.hp=0;b.start();b.advance(STEP)
 expect(b.phase).toBe('lost')
 const defeat=empty();defeat.start()
 for(let i=0;i<6;i++)defeat.spawn(mobId(0,0),0,0)
 defeat.advance(1);expect(defeat.ward[0]).toBe(false);expect(defeat.hp).toBe(0);expect(defeat.phase).toBe('lost')
 })
 test('terrain, splitting, digging, flying and stage restrictions',()=>{
 const b=empty(2);const tile=b.level.tiles[0]
 expect(b.deploy(0,tile%9,Math.floor(tile/9))).toContain('断层')
 b.start()
 const mole=b.spawn(10,1,5.1)
 b.spawn(6,1,5.4)
 b.meteor(5,1);b.advance(3)
 expect(b.seen.has(0)).toBe(true);expect(mole.hp).toBeLessThanOrEqual(0)
 const f=empty();f.start();f.deploy(2,2,1)
 const fly=f.spawn(3,1,3)
 f.advance(3);expect(fly.x).toBeLessThan(2.5)
 const noStar=new Battle({...campaign[2],goal:3},fresh());noStar.start();expect(noStar.meteor(2,1)).toContain('禁用')
 })
 test.each([makeLevel('endless'),makeLevel('endless',eventDefinitions[0].id)])('$key rolls once per boss and spawns in the previewed lane',level=>{
  for(const row of [0,BOARD_ROWS-1]){
   const b=new Battle(level,fresh())
   b.start()
   b.enemies=[]
   b.wave=3
   b.breakTime=1
   const roll=vi.spyOn(Math,'random').mockReturnValue((row+.5)/BOARD_ROWS)
   try{
    b.nextWave()
    for(let step=0;step<7/STEP&&b.upcoming[0]?.id!==level.boss;step++)b.advance(STEP)
    expect(b.upcoming[0]).toMatchObject({id:level.boss,row})
    b.advance(b.upcoming[0].at-b.waveTime+STEP)
    expect(b.boss?.y).toBe(row)
    expect(roll).toHaveBeenCalledTimes(1)
   }finally{roll.mockRestore()}
  }
 })
 test('endless retreat and no battle after settlement',()=>{
 const b=new Battle(makeLevel('endless'),fresh());b.start();b.advance(1);b.pause();b.retreat()
 expect(b.finished).toBe(true);expect(b.deploy(0,0,0)).not.toBe('');expect(b.reason).toContain('撤离')
 })
})


test('a stalled summoner can replace losses without stacking an invisible wave',()=>{
 const b=empty()
 b.start()
 const caller=b.spawn(mobId(11,3,2),3,7)
 const children=()=>b.enemies.filter(e=>e.summoner===caller.uid&&e.hp>0)
 for(let i=0;i<7;i++){caller.skill=0;b.advance(STEP)}
 expect(children()).toHaveLength(3)
 children()[0].hp=0
 caller.skill=0;b.advance(STEP)
 expect(children()).toHaveLength(3)
})

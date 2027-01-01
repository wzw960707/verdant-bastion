import {expect,test} from 'vitest'
import {Battle,MAX_EFFECTS,STEP} from '../src/game/battle'
import {guards,mobId} from '../src/game/content'
import {evolutionAttack,evolutions,evolutionText,pathsForUnit,ultimateReady} from '../src/game/evolution'
import {campaign,makeLevel} from '../src/game/levels'
import {decode,fresh,settle} from '../src/game/profile'
import {openingOffer,pickBoon,squadFor} from './battleActions'

const attack=guards[8].atk

// Keep the next spawn pending. All targets share the lion's element and
// cannot walk, so any loss of HP or shield comes from the actual action.
function field(moon=false){
 const level=moon?makeLevel('event',2):campaign[1]
 const b=new Battle({...level,mod:0,weather:0,terrain:0,tiles:[],
  waves:[[{row:0,id:0,at:0},{row:0,id:0,at:500}],[{row:0,id:0,at:0},{row:0,id:0,at:500}]]},squadFor(8))
 b.enemies=[]
 expect(b.deploy(8,2,2)).toBe('')
 const u=b.at(2,2)!
 b.start()
 function enemy(x:number,row=2,family=0){
  const e=b.spawn(mobId(family,2),row,x)
  e.timer=60;e.speed=0;e.attack=0;e.hp=e.max=1000
  return e
 }
 return {b,u,enemy}
}

test('the opening requires a recruited sixth slot and charges 175 from 200 dew',()=>{
 expect(new Battle(campaign[0],fresh()).deploy(8,2,2)).toContain('出战')
 const p=squadFor(8),b=new Battle(campaign[0],p)
 expect(p.team).toEqual([0,1,2,3,4,8])
 expect([p.coins,p.levels[8],b.energy]).toEqual([120,1,200])
 expect(b.units.some(u=>u.id===8)).toBe(false)
 expect(b.deploy(8,2,2)).toBe('')
 expect([b.energy,b.at(2,2)!.paid,b.placed]).toEqual([25,175,1])
 expect(b.recycle(2,2)).toBe('')
 expect([b.energy,b.placed]).toEqual([200,0])
})

for(const lance of [0,1])test('the base lance crosses the visible lane once, ignoring armour and shields, lance '+lance,()=>{
 const {b,u,enemy}=field()
 b.build.stacks.lance=lance
 const back=enemy(9.54),shell=enemy(6,2,2),near=enemy(2.1)
 const others=[enemy(2.09),enemy(9.55),enemy(5,1),enemy(4,3),enemy(8)]
 others[4].hidden=true
 for(const e of b.enemies)e.shield=105
 near.shield=30
 b.advance(.2)
 expect([u.casts,u.atk,b.shots.length,b.ultimates]).toEqual([1,attack,0,0])
 expect(b.effects.filter(f=>f.kind==='ray').map(f=>f.toX)).toEqual([2.1,6,9.54])
 expect(b.effects.filter(f=>f.lion)).toMatchObject([{lion:'dawn',toX:9.54,toY:2}])
 for(const e of [near,shell,back]){
  expect([e.hp,e.mark]).toEqual([1000-attack,2])
  expect(e.shield).toBe(Math.max(0,(e===near?30:105)-60*lance))
 }
 for(const e of others)expect([e.hp,e.shield,e.mark]).toEqual([1000,105,-1])
})

test('the base lance locks the line before a split and does not re-hit children on this cast',()=>{
 const {b,u,enemy}=field()
 const back=enemy(7),split=enemy(5,2,6)
 split.hp=1
 b.advance(.2)
 expect([u.casts,b.kills,back.hp]).toEqual([1,1,1000-attack])
 const children=b.enemies.filter(e=>e.child)
 expect(children).toHaveLength(2)
 for(const e of children)expect([e.hp,e.mark]).toEqual([e.max,-1])
 b.advance(u.cd)
 expect(u.casts).toBe(2)
 for(const e of children)expect(e.hp).toBeCloseTo(e.max-attack)
})

test('an empty lane spends no cooldown, then fires immediately and waits across draft and intermission',()=>{
 const {b,u,enemy}=field()
 const hidden=enemy(7)
 hidden.hidden=true
 enemy(6,1);enemy(9.55);enemy(1.5);enemy(4).hp=0
 b.advance(2)
 expect(u.casts).toBe(0)
 expect(u.timer).toBeLessThanOrEqual(0)
 expect(b.effects.some(f=>f.kind==='cast')).toBe(false)
 const target=enemy(4)
 b.advance(STEP)
 expect([u.timer,u.casts,target.hp]).toEqual([u.cd,1,1000-attack])
 b.cursor=b.level.waves[0].length;b.enemies=[]
 b.advance(STEP)
 expect(b.drafting).toBe(true)
 const due=u.timer
 b.advance(10)
 expect(u.timer).toBe(due)
 pickBoon(b);b.advance(3)
 expect([b.wave,u.casts]).toEqual([0,1])
 b.nextWave()
 expect([b.wave,u.casts,b.at(2,2)]).toEqual([1,1,u])
 const next=enemy(6)
 b.advance(STEP)
 expect([u.casts,next.hp]).toEqual([2,1000-attack])
})

function pickAndReinforce(b:Battle){
 if(!b.drafting)return
 pickBoon(b)
 // With the owl out of the squad, reinforce the fourth lane's frost
 // dragon during the last break to stop the final wave's three leaks.
 if(b.wave===b.total-2)expect(b.upgradeGuard(b.at(2,3)!)).toBe('')
}

function eclipseOffer(){
 const p=squadFor(8)
 // Two real clears advance the draft seed to a first-hand lance.
 p.kills=586
 for(let i=0;i<2;i++){
  const run=new Battle(campaign[0],p)
  expect(run.deploy(8,2,2)).toBe('')
  run.start()
  while(run.active&&run.time<run.total*32){run.advance(.2);pickAndReinforce(run)}
  expect([run.phase,run.escaped,run.kills]).toEqual(['won',0,100])
  expect(settle(p,run.result())).toBeTruthy()
 }
 expect(p.kills).toBe(786)
 const b=new Battle(campaign[0],p)
 expect(b.deploy(8,2,2)).toBe('')
 b.start();b.advance(90)
 const offer=b.build.choices.find(c=>c.id==='lance')!
 expect(offer?.card.name).toBe('日蚀')
 expect(offer.card.description).toContain('60 点护盾')
 return {b,p,offer}
}

test('choosing 日蚀 strips 60 per hit without reducing the damage dealt through armour, updates the live skill and resets on restart',()=>{
 const {b,p,offer}=eclipseOffer()
 const initial=b.skillText(8),u=b.at(2,2)!
 expect(initial).toContain('穿透护盾与甲壳')
 expect(initial).not.toContain('削盾')
 expect(b.chooseBoon(offer)).toBe(true)
 expect(b.chooseBoon(offer)).toBe(false)
 // Keep all other real opening guards out of this isolated hit.
 for(const a of b.units)if(a!==u)a.timer=5
 const e=b.spawn(mobId(2,2),2,5)
 e.shield=110;e.hp=e.max=1000
 const nextCast=u.casts+1
 while(u.casts<nextCast&&b.breakTime>0)b.advance(STEP)
 expect([u.casts,e.hp,e.shield]).toEqual([nextCast,1000-attack,50])
 expect(b.skillText(8)).toContain('日蚀削盾 60')
 expect(initial).toBe(b.elementHint(8)+' · '+guards[8].desc)
 expect(new Battle(campaign[0],p).skillText(8)).toBe(initial)
})

const routes=[
 {id:'royal',cost:110,period:3,power:1.4,finisher:2},
 {id:'pinion',cost:105,period:4,power:.65,finisher:1},
 {id:'sunwheel',cost:95,period:3,power:.9,finisher:.9}
] as const

test('the lion and the fox share an element but cannot buy each other’s routes',()=>{
 const b=new Battle(campaign[1],squadFor(8))
 expect(b.deploy(8,2,2)).toBe('')
 expect(b.deploy(3,2,1)).toBe('')
 const u=b.at(2,2)!,fox=b.at(2,1)!,before=b.energy
 expect(pathsForUnit(u)).toEqual(routes.map(r=>r.id))
 for(const id of pathsForUnit(fox))expect(b.evolve(u,id)).toContain('不属于')
 for(const {id} of routes)expect(b.evolve(fox,id)).toContain('不属于')
 expect([b.energy,b.evolved]).toEqual([before,0])
})

for(const {id,cost,period,power,finisher} of routes){
 test(id+' has a separate timer, charges once per attack and waits across a wave for a real target',()=>{
  const {b,u,enemy}=field()
  const before=enemy(5)
  b.advance(.2)
  const due=u.timer
  expect([before.hp,u.casts]).toEqual([1000-attack,1])
  expect(b.evolve(u,id)).toBe('')
  const form=u.evolution!
  expect([u.timer,u.casts,form.rounds]).toEqual([due,1,0])
  b.advance(.5)
  expect(before.hp).toBe(1000-attack)
  const other=enemy(7)
  for(let i=1;i<period;i++){
   b.advance(Math.ceil(u.timer/STEP+1e-6)*STEP)
   expect([u.casts,form.rounds,b.ultimates]).toEqual([1+i,i,0])
   expect(other.hp).toBeCloseTo(1000-attack*power*i)
  }
  expect(ultimateReady(form)).toBe(true)
  b.enemies=[];b.cursor=b.level.waves[0].length;b.advance(STEP)
  expect(b.drafting).toBe(true)
  const frozen=u.timer
  b.advance(10)
  expect(u.timer).toBe(frozen)
  pickBoon(b);b.advance(4)
  expect([b.wave,form.rounds,u.casts,b.ultimates]).toEqual([1,period-1,period,0])
  const target=enemy(5)
  b.pause();b.advance(1)
  expect(target.hp).toBe(1000)
  b.pause();b.advance(STEP)
  expect([form.rounds,u.casts,b.ultimates,b.shots.length]).toEqual([period,period+1,1,0])
  expect(target.hp).toBeLessThan(1000)
  expect(b.effects.filter(e=>e.text===evolutions[id].ultimate)).toHaveLength(1)
  expect(ultimateReady(form)).toBe(false)
  expect(evolutionText(form,b.build.stacks)).toContain('0/'+period)
 })

 test(id+' respects moon eclipse range, stealth and the entry boundary even on a charged cast',()=>{
  const {b,u,enemy}=field(true)
  b.festival!.phase=3
  expect(b.evolve(u,id)).toBe('')
  const form=u.evolution!
  form.rounds=period-1
  const hidden=enemy(5.5),far=enemy(6.01),outside=enemy(9.55)
  hidden.hidden=true
  b.advance(.2)
  expect([u.casts,b.ultimates,form.rounds]).toEqual([0,0,period-1])
  const limit=enemy(6)
  b.advance(STEP)
  expect([u.casts,b.ultimates,form.rounds]).toEqual([1,1,period])
  expect(u.atk).toBeCloseTo(guards[u.id].atk*.25*.5)
  expect(limit.hp).toBeCloseTo(1000-u.atk*finisher-(id==='sunwheel'?10*STEP:0))
  for(const e of [far,hidden,outside])expect(e.hp).toBe(1000)
  // 引月 reveals the hidden target as well as restoring vision. Remove
  // the old front so even the two-target halberd can reach the far one.
  limit.hp=0
  expect(b.eventAction(0,2)).toBe('')
  expect(hidden.hidden).toBe(false)
  u.timer=0;b.advance(STEP)
  expect(far.hp).toBeLessThan(1000)
  expect(hidden.hp).toBeLessThan(1000)
  expect(outside.hp).toBe(1000)
 })

 test(id+' spends one 日蚀 per direct hit including the ultimate and never includes newborn enemies',()=>{
  const {b,u,enemy}=field()
  expect(b.evolve(u,id)).toBe('')
  const form=u.evolution!
  form.rounds=period-1
  const split=enemy(4,2,6),shell=enemy(7,2,2)
  split.hp=1;shell.shield=100
  expect(evolutionAttack(id,b.build.stacks)).not.toContain('日蚀')
  b.build.stacks.lance=1
  expect(evolutionAttack(id,b.build.stacks)).toContain('穿透护盾与甲壳。日蚀削盾 60 点')
  expect(evolutionText(form,b.build.stacks)).toContain('日蚀削盾 60')
  u.timer=0;b.advance(STEP)
  expect([u.casts,b.ultimates,b.kills]).toEqual([1,1,1])
  // Direct damage bypasses armour. The wheel's first burn tick does not.
  expect(shell.shield).toBeCloseTo(40-(id==='sunwheel'?10*STEP*.72:0))
  expect(shell.hp).toBeCloseTo(1000-attack*finisher*(id==='royal'?1.4:1))
  const children=b.enemies.filter(e=>e.child)
  expect(children).toHaveLength(2)
  expect(children.every(e=>e.hp===e.max&&e.mark<0&&e.root<=0&&e.slow<=0&&e.burn<=0)).toBe(true)
  expect(b.effects.filter(e=>e.lion)).toMatchObject([{lion:id,burst:true,toX:7,toY:2}])
 })

 test(id+' survives full effect queues and retains the first terrain trigger and elemental relay',()=>{
  const {b,u,enemy}=field()
  const stone=b.terrain.stones[0]
  stone.col=2;stone.row=2;stone.kind='wind'
  const first=enemy(4),other=enemy(7)
  first.mark=1;first.markTime=4
  expect(b.evolve(u,id)).toBe('')
  while(b.effects.length<MAX_EFFECTS)b.fx('hit',0,0)
  u.timer=0;b.advance(STEP)
  // Firestorm ignites the first target immediately, once even on sunwheel.
  expect(first.hp).toBeCloseTo(1000-attack*power*1.28-10*STEP)
  expect(other.hp).toBeCloseTo(1000-attack*power)
  expect([first.mark,other.mark,b.fields.counts.get('firestorm')]).toEqual([2,2,1])
  expect(stone.readyAt).toBeGreaterThan(b.time)
  expect([b.effects.length,u.casts,u.evolution!.rounds]).toEqual([MAX_EFFECTS,1,1])
 })

 test(id+' pays only once, refunds the actual discounted deployment and starts fresh on replacement',()=>{
  const p=squadFor(8),saved=structuredClone(p)
  const b=new Battle({...campaign[1],terrain:6,tiles:[20],mod:0},p)
  expect(evolutions[id]).toMatchObject({guard:8,cost,period})
  const initial=b.energy
  expect(b.deploy(8,2,2)).toBe('')
  const u=b.at(2,2)!
  expect(u.paid).toBe(88)
  expect(b.evolve(u,id)).toBe('')
  expect(b.evolve(u,id)).toContain('已经进化')
  expect(b.energy).toBe(initial-88-cost)
  expect(b.refund(u)).toBe(88+cost)
  expect(b.recycle(2,2)).toBe('')
  expect([b.energy,b.placed,b.evolved]).toEqual([initial,0,0])
  expect(b.deploy(8,2,2)).toBe('')
  const next=b.at(2,2)!
  b.start()
  expect(b.evolve(u,id)).not.toBe('')
  b.energy=cost-.1
  expect(b.evolve(next,id)).toContain('还需 1')
  expect([b.energy,b.evolved,next.evolution]).toEqual([cost-.1,0,undefined])
  b.energy=cost
  expect(b.evolve(next,id)).toBe('')
  expect(b.energy).toBe(0)
  expect(b.refund(next)).toBe(Math.floor((88+cost)*.6))
  b.build.stacks.rebate=1
  expect(b.recycle(2,2)).toBe('')
  expect(b.energy).toBe(Math.floor((88+cost)*.85))
  expect([...b.evolutionCounts]).toEqual([[8,1]])
  expect(p).toEqual(saved)
 })

 test(id+' earns enough in the actual opening, wins, settles once and restarts without the form',()=>{
  const p=squadFor(8),b=new Battle(campaign[0],p)
  expect(b.deploy(8,2,2)).toBe('')
  const u=b.at(2,2)!
  expect(b.evolve(u,id)).toContain('还需 '+(cost-25))
  expect(b.energy).toBe(25)
  b.start()
  let picks=0
  while(b.active&&b.time<b.total*32){
   b.advance(.2)
   if(b.drafting){picks++;pickAndReinforce(b)}
   if(!b.evolved&&b.energy>=cost)expect(b.evolve(u,id)).toBe('')
  }
  expect([b.phase,b.escaped,b.placed,b.evolved,picks]).toEqual(['won',0,1,1,Math.floor(b.total/2)])
  expect([...b.evolutionCounts]).toEqual([[8,1]])
  expect(b.ultimates).toBeGreaterThan(0)
  expect(b.ultimates).toBe(Math.floor(u.evolution!.rounds/period))
  expect(settle(p,b.result())).toBeTruthy()
  const save=JSON.stringify(p)
  expect(save).not.toMatch(/royal|pinion|sunwheel|evolution|ultimates/)
  const restored=decode(save)
  expect(settle(restored,b.result())).toBeNull()
  const again=new Battle(campaign[0],restored)
  expect(again.deploy(8,2,2)).toBe('')
  expect(again.at(2,2)!.evolution).toBeUndefined()
  expect(again.ultimates+again.evolved+again.build.total).toBe(0)
 })
}

test('royal locks two front targets before a split, with one bonus for a shield and shell together',()=>{
 const {b,u,enemy}=field()
 expect(b.evolve(u,'royal')).toBe('')
 const third=enemy(8),shell=enemy(6,2,2),split=enemy(4,2,6)
 split.hp=1;shell.shield=30
 b.build.stacks.lance=1
 u.timer=0;b.advance(STEP)
 expect([b.kills,shell.shield,third.hp]).toEqual([1,0,1000])
 expect(shell.hp).toBeCloseTo(1000-attack*1.4*1.4)
 expect(b.enemies.filter(e=>e.child&&e.mark===-1)).toHaveLength(2)
 const shield=enemy(7)
 shield.shield=20
 u.evolution!.rounds=2
 u.timer=0;b.advance(STEP)
 expect(shell.hp).toBeCloseTo(1000-attack*(1.4+2)*1.4)
 expect(shield.hp).toBeCloseTo(1000-attack*2*1.4)
 expect(third.hp).toBe(1000-attack*2)
 expect(b.ultimates).toBe(1)
})

test('a reaction killing the second royal target does not retarget its successor or strip shields on splash',()=>{
 const {b,u,enemy}=field()
 expect(b.evolve(u,'royal')).toBe('')
 const first=enemy(4),second=enemy(5),third=enemy(8),side=enemy(4,1)
 first.mark=3;first.markTime=2;second.hp=1
 side.shield=200;b.build.stacks.lance=1
 u.timer=0;b.advance(STEP)
 expect([b.kills,third.hp,side.mark,side.hp]).toEqual([1,1000,-1,1000])
 expect(side.shield).toBeCloseTo(100-attack*1.4*.95)
 expect(b.effects.filter(e=>e.lion)).toMatchObject([{toX:4}])
})

test('pinion can cast from a neighbouring lane but two remote lanes cannot spend a charged ultimate',()=>{
 const {b,u,enemy}=field()
 expect(b.evolve(u,'pinion')).toBe('')
 const north=enemy(5,0),south=enemy(4,4)
 const side=enemy(4,1),sideBack=enemy(8,1),lower=enemy(5,3)
 lower.slow=4;b.build.stacks.lance=1
 for(const e of b.enemies)e.shield=90
 u.timer=0;b.advance(STEP)
 expect([u.casts,u.evolution!.rounds,b.ultimates]).toEqual([1,1,0])
 for(const e of [side,sideBack,lower]){
  expect(e.hp).toBeCloseTo(1000-attack*.65)
  expect(e.shield).toBe(30)
  expect(e.slow+STEP).toBeCloseTo(e===lower?4:1.2)
  e.hp=0
 }
 expect(b.effects.filter(e=>e.lion).map(e=>[e.toX,e.toY])).toEqual([[8,1],[5,3]])
 u.evolution!.rounds=3
 b.advance(3)
 expect([u.casts,b.ultimates,north.hp,south.hp]).toEqual([1,0,1000,1000])
 const local=enemy(7)
 b.advance(STEP)
 expect([u.casts,b.ultimates,local.hp]).toEqual([2,1,1000-attack])
 expect(local.slow).toBeLessThanOrEqual(0)
 for(const e of [north,south]){
  expect([e.hp,e.shield]).toEqual([1000-attack,30])
  expect(e.slow+STEP).toBeCloseTo(1.2)
 }
})

test('sunwheel protects the rear, ignites only the closest and does not replace longer effects',()=>{
 const {b,u,enemy}=field()
 expect(b.evolve(u,'sunwheel')).toBe('')
 const ahead=enemy(3.5),behind=enemy(1.5),rear=enemy(.2),side=enemy(2.5,3)
 b.build.stacks.burn=1
 u.timer=0;b.advance(STEP)
 for(const e of [ahead,behind,rear]){
  expect(e.hp).toBeCloseTo(1000-attack*.9-(e===behind?22*STEP:0))
  if(e!==behind)expect(e.burn).toBeLessThanOrEqual(0)
 }
 expect(behind.burn+STEP).toBeCloseTo(3)
 expect(b.effects.filter(e=>e.lion).map(e=>e.toX)).toEqual([.2,3.5])
 rear.burn=5;rear.root=4;u.evolution!.rounds=2
 u.timer=0;b.advance(STEP)
 for(const e of [ahead,behind,rear]){
  expect(e.burn+STEP).toBeCloseTo(e===rear?5:3)
  expect(e.root+STEP).toBeCloseTo(e===rear?4:1.5)
 }
 expect([side.hp,side.mark,b.ultimates]).toEqual([1000,-1,1])
})

test('only the bidirectional wheel acquires an enemy that has already passed the lion',()=>{
 for(const {id} of routes){
  const {b,u,enemy}=field()
  expect(b.evolve(u,id)).toBe('')
  const rear=enemy(.8)
  b.advance(.2)
  expect([u.casts,rear.mark]).toEqual(id==='sunwheel'?[1,2]:[0,-1])
 }
})

test('two lions keep independent forms, cooldowns, charge and report totals',()=>{
 const {b,u,enemy}=field()
 expect(b.deploy(8,1,4)).toBe('')
 const other=b.at(1,4)!
 b.advance(4) // Two deployments and both routes cost 20 more than the starting pool.
 expect(b.evolve(u,'sunwheel')).toBe('')
 expect(b.evolve(other,'pinion')).toBe('')
 u.evolution!.rounds=2
 enemy(6,2)
 b.advance(.2)
 expect([u.casts,other.casts,other.evolution!.rounds,b.ultimates]).toEqual([1,0,0,1])
 enemy(5,3)
 b.advance(STEP)
 expect([u.evolution!.rounds,other.evolution!.rounds,other.casts,b.ultimates]).toEqual([3,1,1,1])
 expect([...b.evolutionCounts]).toEqual([[8,2]])
})

for(const reaction of ['shock','inferno'])test('the whole lance shares one victim snapshot across '+reaction+' splash',()=>{
 const {b,u,enemy}=field()
 const first=enemy(4,2,6),next=enemy(4.5),side=enemy(4.5,1)
 first.hp=1
 if(reaction==='shock'){next.mark=3;next.markTime=3}
 else{b.build.stacks.inferno=1;next.burn=3}
 b.build.stacks.lance=1
 side.shield=200
 u.timer=0;b.advance(STEP)
 const children=b.enemies.filter(e=>e.child)
 expect(children).toHaveLength(2)
 // The old neighbour remains inside the splash but is not a direct hit.
 expect(side.mark).toBe(-1)
 expect(side.shield).toBeCloseTo(reaction==='shock'?100-attack*.95:174)
 expect(children.map(e=>e.max-e.hp)).toEqual([0,0])
 expect(b.kills).toBe(1)
 // A second lion takes its own snapshot on the next step.
 expect(b.deploy(8,1,2)).toBe('')
 b.at(1,2)!.timer=0
 b.advance(STEP)
 expect(children.every(e=>e.hp<e.max)).toBe(true)
})

test('a core killing a frost-marked splitter cannot add its children to the same shock',()=>{
 const {b,u,enemy}=field()
 expect(b.evolve(u,'royal')).toBe('')
 const split=enemy(4,2,6),side=enemy(4,1)
 split.hp=1;split.mark=3;split.markTime=3
 b.build.stacks.eclipse=1
 u.timer=0;b.advance(STEP)
 expect(side.hp).toBeCloseTo(1000-attack*1.4*.95)
 const children=b.enemies.filter(e=>e.child)
 expect(children).toHaveLength(2)
 expect(children.map(e=>e.max-e.hp)).toEqual([0,0])
})

test('the winged ultimate describes its actual trigger and the wheel pins its own lane',()=>{
 expect(evolutions.pinion.burst).toContain('本行或邻行')
 expect(evolutions.sunwheel.burst).toContain('本行')
})

test('a new recruit earns 日蚀 in the first ten-wave battle and finishes with the halberd',()=>{
 const p=squadFor(8),b=new Battle(campaign[0],p)
 expect(b.deploy(8,2,2)).toBe('')
 const u=b.at(2,2)!
 b.start()
 const choice=openingOffer(b,'fracture','tax','lance')
 expect([p.kills,b.wave,b.build.total,b.drafting]).toEqual([0,4,2,true])
 expect(choice.card.name).toBe('日蚀')
 expect(b.chooseBoon(choice)).toBe(true)
 expect(b.evolve(u,'royal')).toBe('')
 const form=u.evolution!
 expect(evolutionText(form,b.build.stacks)).toContain('日蚀削盾 60 点')
 while(b.active&&b.time<b.total*32){b.advance(.2);pickAndReinforce(b)}
 expect([b.phase,b.escaped,b.build.total,b.evolved]).toEqual(['won',0,5,1])
 expect(b.ultimates).toBeGreaterThan(0)
 expect(b.ultimates).toBe(Math.floor(form.rounds/3))
 expect(settle(p,b.result())).toBeTruthy()
 expect(p.kills).toBe(100)
 expect(new Battle(campaign[0],p).skillText(8)).not.toContain('日蚀')
})

test('the 0.4-cell contact allowance is identical at every deployment column, with and without evolution',()=>{
 for(const id of [undefined,'royal','pinion'] as const)for(let col=0;col<9;col++){
  const b=new Battle({...campaign[1],mod:0,tiles:[],waves:[[{row:0,id:0,at:90}]]},squadFor(8))
  b.enemies=[]
  b.terrain.stones.length=0 // isolate the hit from firestorm burn on a wind stone
  expect(b.deploy(8,col,2)).toBe('')
  const u=b.at(col,2)!
  if(id)expect(b.evolve(u,id)).toBe('')
  b.build.stacks.lance=1
  const contact=b.spawn(mobId(2,2),2,col+.1),outside=b.spawn(mobId(2,2),2,col+.099)
  for(const e of [contact,outside]){e.shield=110;e.hp=e.max=1000;e.speed=0}
  b.start();u.timer=0;b.advance(STEP)
  expect([u.casts,contact.mark,contact.shield],(id??'base')+' at '+col).toEqual([1,2,50])
  expect([outside.hp,outside.mark,outside.shield]).toEqual([1000,-1,110])
 }
})

test('sunwheel resolves equal decimal distances towards home even when the front was spawned first',()=>{
 const {b,u,enemy}=field()
 expect(b.evolve(u,'sunwheel')).toBe('')
 const front=enemy(4.1),home=enemy(.9)
 u.timer=0;b.advance(STEP)
 expect(home.burn+STEP).toBeCloseTo(3)
 expect(front.burn).toBeLessThanOrEqual(0)
 const nearer=enemy(4.09999)
 u.timer=0;b.advance(STEP)
 expect(nearer.burn+STEP).toBeCloseTo(3)
})

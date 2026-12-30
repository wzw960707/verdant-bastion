import {describe,expect,test} from 'vitest'
import {Battle,STEP} from '../src/game/battle'
import {eventDefinitions,guards,isBoardCell,mobId} from '../src/game/content'
import {themeFor} from '../src/game/disaster'
import {campaign,makeLevel,type Level} from '../src/game/levels'
import {stats} from '../src/game/profile'
import {fullSquad,pickBoon} from './battleActions'

// A pending reinforcement keeps the wave live without incidental contact,
// terrain, climate or buffs changing the measurements.
function arena(chapter=0,extra:Partial<Level>={}){
 const wave=[{id:0,row:4,at:0},{id:0,row:4,at:500}]
 const level={...campaign[chapter*8+1],weather:0,mod:0,goal:0,tiles:[],terrain:0,waves:[wave,wave],...extra}
 const b=new Battle(level,fullSquad())
 b.enemies=[]
 return b
}

describe('theme disasters',()=>{
 const cases=[
  {kind:'fog',damage:42,cells:[13,21,22,23,31],status:'poison'},
  {kind:'surge',damage:22,cells:[18,19,20,21,22,23,24,25,26],status:'jam'},
  {kind:'lava',damage:53,cells:[21,22,23],status:'scorch'},
  {kind:'frost',damage:16,cells:[13,22,31],status:'frozen'},
  {kind:'bolt',damage:48,cells:[0,22],status:null},
  {kind:'rift',damage:30,cells:[12,14,22,30,32],status:null}
 ] as const
 for(const [chapter,{kind,cells,damage,status}] of cases.entries()){
  test(kind+' announces exact cells, resolves once and repeats on the battle clock',()=>{
   const b=arena(chapter),d=b.disaster
   expect(d.theme.kind).toBe(kind)
   expect(b.deploy(0,4,2)).toBe('')
   if(kind==='bolt')expect(b.deploy(0,0,0)).toBe('')
   const u=b.at(4,2)!
   u.timer=100
   b.start()
   b.advance(3-STEP)
   expect(d.warning).toBeUndefined()
   b.advance(STEP)
   const warning=structuredClone(d.warning!)
   expect(warning.at).toBeCloseTo(6)
   expect(warning.cells.map(c=>c.row*9+c.col).sort((a,z)=>a-z)).toEqual(cells)
   expect(b.effects.some(e=>e.kind==='warning')).toBe(true)
   b.pause();b.advance(8)
   expect(d.warning).toEqual(warning)
   b.pause()
   // A new occupant inside the footprint is hit. A neighbour outside is safe.
   if(kind!=='bolt'){
    const inside=cells.find(n=>n!==22)!
    expect(b.deploy(0,inside%9,Math.floor(inside/9))).toBe('')
    expect(b.deploy(0,0,0)).toBe('')
   }
   b.advance(3-STEP)
   expect(b.units.every(a=>a.hp===a.max)).toBe(true)
   const dew=b.energy
   b.advance(STEP)
   expect(d.warning).toBeUndefined()
   expect(d.impact).toEqual({...warning,hits:2})
   expect(dew+b.rate*STEP-b.energy).toBeCloseTo(kind==='rift'?18:0)
   if(status)expect(u[status]).toBeGreaterThan(0)
   const before=u.timer
   b.advance(1)
   expect(before-u.timer).toBeCloseTo(kind==='frost'?0:kind==='surge'?.5:1)
   b.advance(2)
   expect(u.max-u.hp).toBeCloseTo(damage)
   if(status)expect(u[status]).toBeLessThan(1e-8)
   if(kind!=='bolt')expect(b.at(0,0)!.hp).toBe(guards[0].hp)
   expect(d.impact).toBeUndefined()
   b.advance(6)
   expect(d.warning?.at).toBeCloseTo(18)
  })
 }
 test('the escort is safe, empty formations wait, and moving away dodges the marked cells',()=>{
  const b=arena(5,{goal:2}),tree=b.at(2,2)!
  b.start();b.advance(8)
  expect(b.disaster.warning).toBeUndefined()
  expect(b.deploy(0,1,1)).toBe('')
  b.advance(STEP)
  expect(b.disaster.targets(2,2)).toBe(true)
  expect(b.recycle(1,1)).toBe('')
  expect(b.deploy(0,8,4)).toBe('')
  const before=b.energy
  b.advance(3)
  expect(b.disaster.impact?.hits).toBe(0)
  expect(b.energy).toBeCloseTo(before+3*b.rate)
  expect(tree.hp).toBe(tree.max)
  expect(b.at(8,4)!.hp).toBe(guards[0].hp)
 })
 test('edge cells stay on board and a lethal strike removes the guard before it can act',()=>{
  const b=arena()
  b.deploy(0,0,0);b.start();b.advance(3)
  const cells=b.disaster.warning!.cells
  expect(cells).toHaveLength(3)
  expect(cells.every(c=>isBoardCell(c.col,c.row))).toBe(true)
  const u=b.at(0,0)!
  u.hp=1;b.advance(3)
  expect(b.at(0,0)).toBeUndefined()
  expect(b.effects.some(e=>e.kind==='down')).toBe(true)
 })
 test('wave clear cancels a warning and a full warning precedes the next hit',()=>{
  const wave=[{id:0,row:4,at:0}]
  const b=arena(3,{waves:[wave,wave]})
  b.deploy(0,1,1)
  const e=b.spawn(0,4,8)
  b.start();b.advance(4)
  expect(b.disaster.warning).toBeDefined()
  b.hurt(e,e.hp,0);b.advance(STEP)
  expect(b.drafting).toBe(true)
  expect(b.disaster.warning).toBeUndefined()
  pickBoon(b);b.advance(4)
  expect(b.wave).toBe(1)
  b.advance(3-STEP)
  expect(b.disaster.warning).toBeUndefined()
  b.advance(STEP)
  expect(b.disaster.warning?.at).toBeCloseTo(6)
 })
})

describe('element fit',()=>{
 test('campaign difficulty shares themes, weather and seasons rotate, festival guests still obey affinity',()=>{
  for(const l of campaign)for(const mode of ['elite','abyss'] as const)
   expect(themeFor(makeLevel(mode,l.index))).toEqual(themeFor(l))
  for(const mode of ['daily','weekly'] as const){
   const kinds=Array.from({length:6},(_,weather)=>themeFor({...makeLevel(mode),weather}).kind)
   expect(kinds).toEqual(['lava','surge','fog','frost','bolt','rift'])
  }
  expect(new Set(Array.from({length:12},(_,m)=>themeFor(makeLevel('season',0,new Date(2028,m,1))).kind)).size).toBe(6)
  expect(themeFor(makeLevel('endless')).kind).toBe('rift')
  const names=new Set<string>()
  for(const [i,event] of eventDefinitions.entries()){
   const theme=themeFor(makeLevel('event',i))
   expect(theme.elements).toContain(guards[event.guard].el)
   expect(guards.slice(0,6).some(g=>g.atk&&theme.elements.includes(g.el))).toBe(true)
   names.add(theme.name)
  }
  expect(names.size).toBe(8)
 })
 test('same archer deals 35% off theme, including an evolved shot after recycling',()=>{
  for(const [chapter,factor] of [[0,1],[3,.35]]){
   const b=arena(chapter),p=structuredClone(b.profile)
   expect(b.deploy(0,0,2)).toBe('')
   const u=b.at(0,2)!,base=stats(b.profile,0)
   expect(u.atk).toBeCloseTo(base.atk*factor)
   expect(u.max).toBe(base.hp)
   expect(u.cd).toBe(base.cd)
   expect(b.skillText(0)).toContain(factor===1?'森契合 · 攻击 100%':'森不契合 · 攻击仅 35%')
   expect(b.evolve(u,'wind')).toBe('')
   const e=b.spawn(mobId(0,0),2,6)
   b.start();b.advance(.2)
   expect(b.shots[0].atk).toBeCloseTo(base.atk*factor*.85)
   b.recycle(0,2);b.advance(1)
   expect(e.max-e.hp).toBeCloseTo(base.atk*factor*.85)
   expect(b.profile).toEqual(p)
  }
 })
 test('festival and affinity multiply once, support and non-guard sources stay independent',()=>{
  const p=fullSquad()
  p.levels[12]=p.levels[18]=1;p.team.splice(4,2,12,18)
  const b=new Battle(makeLevel('event',0),p)
  for(const [id,percent] of [[0,12.5],[3,25],[12,120],[18,50]]){
   expect(b.deploy(id,0,b.units.length)).toBe('')
   expect(b.units.at(-1)!.atk).toBeCloseTo(stats(p,id).atk*percent/100)
   expect(b.attackPercent(id)).toBe(percent)
  }
  expect(b.dewFactor(1)).toBe(.25)
  const e=b.spawn(303,4,7.5)
  b.start();expect(b.meteor(7,4)).toBe('')
  expect(e.max-e.hp).toBe(300)
 })
})

test('quotes and deployments accept enemy stacks during combat, reject allies, holes and unaffordable cells',()=>{
 const b=arena(0,{terrain:2,tiles:[10]})
 const a=b.spawn(0,2,3.5)
 b.spawn(10,2,3.2)
 b.start()
 const before=b.energy
 expect(b.deploymentQuote(2,3,2)).toBe(100)
 expect(b.energy).toBe(before)
 expect(b.deploy(2,3,2)).toBe('')
 const wall=b.at(3,2)!
 expect(b.deploymentQuote(0,3,2)).toBe('此处已有守卫')
 expect(b.deploy(0,3,2)).toBe('此处已有守卫')
 expect(b.energy).toBe(before-100)
 expect(b.placed).toBe(1)
 b.advance(.6)
 expect(wall.hp).toBeLessThan(wall.max)
 expect(a.hp).toBeLessThan(a.max)
 b.spawn(0,1,1.5)
 expect(b.deploy(0,1,1)).toMatch(/断层/)
 b.energy=0
 b.spawn(0,1,3.5)
 expect(b.deploy(0,3,1)).toMatch(/灵露不足/)
})

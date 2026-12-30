import {fullSquad,pickBoon} from './battleActions'
import {describe,expect,test} from 'vitest'
import {Battle} from '../src/game/battle'
import {allMonsters,eventDefinitions,featuredEventIndex,guards} from '../src/game/content'
import {makeLevel} from '../src/game/levels'
import {BACKUP,KEY,buyEvent,claimEventTask,decode,eventTasks,fresh,load,rollover,save,settle,upgrade} from '../src/game/profile'

function memory(){
 const map=new Map<string,string>()
 return {
  get length(){return map.size},key:(i:number)=>[...map.keys()][i]??null,
  getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>{map.set(k,v)},
  clear:()=>map.clear(),removeItem:(k:string)=>{map.delete(k)}
 } satisfies Storage
}
describe('festival save compatibility',()=>{
 test.each(eventDefinitions.map((e,i)=>[e.id,i] as const))('%s preserves real enemies, first clear and team on reload',(_,i)=>{
  const s=memory(),p=rollover(fresh()),e=eventDefinitions[i]
  save(p,s)
  expect(upgrade(p,e.guard)).toBe(false)
  const b=new Battle(makeLevel('event',i),p)
  b.start()
  while(b.active&&b.time<360){b.advance(.5);pickBoon(b)}
  expect(b.phase).toBe('lost')
  settle(p,b.result())
  expect(p.seen.some(id=>e.enemyIds.includes(id))).toBe(true)
  save(p,s)
  expect(load(s)).toEqual({profile:p,warning:''})
  const result={...b.result(),won:true,run:'clear',hp:5,escaped:0,seen:[...e.enemyIds,e.boss]}
  expect(settle(p,result)?.unlocked).toBe(true)
  p.team[0]=e.guard
  expect(upgrade(p,e.guard)).toBe(true)
  save(p,s)
  const restored=load(s)
  expect(restored).toEqual({profile:p,warning:''})
  expect(settle(restored.profile,result)).toBeNull()
  expect(settle(restored.profile,{...result,run:'repeat'})?.unlocked).toBe(false)
  expect(restored.profile.eventBadges).toEqual([e.badge])
  expect(restored.profile.levels[e.guard]).toBe(2)
  expect(decode(s.getItem(BACKUP)!).wins).toBe(0)
 })
 test('legacy 12-guard shapes migrate once and unrelated corruption remains invalid',()=>{
  for(const v of [1,2]){
   const p={...fullSquad(),v};p.levels[2]=8;p.equipment[2]=3;p.talents[2]=2
   for(const key of ['levels','equipment','talents'] as const)p[key].length=12
   const a=decode(JSON.stringify(p))
   expect(a.levels).toHaveLength(guards.length)
   expect([a.levels[2],a.talents[2],a.equipment[2],a.equipment[19]]).toEqual([8,2,3,-1])
   expect(decode(JSON.stringify(a))).toEqual(a)
   p.talents.pop()
   expect(()=>decode(JSON.stringify(p))).toThrow()
  }
  const s=memory(),p=fresh();p.levels[13]=2;p.team[0]=13;save(p,s)
  expect(load(s).profile.eventGuards).toEqual([13])
  const old=s.getItem(KEY)
  p.seen=[allMonsters.length]
  expect(()=>save(p,s)).toThrow()
  expect(s.getItem(KEY)).toBe(old)
  expect(s.getItem(BACKUP)).toBeNull()
 })
 test('a purchase never undoes collection, including old inventories with free items',()=>{
  const e=eventDefinitions[0],p=fresh(),b=new Battle(makeLevel('event',0),p)
  p.xp=1999
  expect(settle(p,{...b.result(),won:true,kills:70})?.xp).toBe(1)
  const [first,,currency]=eventTasks(p,e)
  expect(claimEventTask(p,e,first.id)).toBe(true)
  expect(buyEvent(p,e,0)).toBe(true)
  expect(p.eventTokens[e.id]).toBe(52)
  expect(eventTasks(p,e)[2].value).toBe(112)
  const old=decode(JSON.stringify({...p,eventEarned:undefined}))
  expect(old.eventEarned[e.id]).toBe(112)
  expect(claimEventTask(old,e,currency.id)).toBe(true)
  expect(claimEventTask(old,e,currency.id)).toBe(false)
 })
 test('all twelve months have a recommendation and the eight featured dates stay fixed',()=>{
  const picks=Array.from({length:12},(_,i)=>featuredEventIndex(i))
  expect(picks.every(i=>!!eventDefinitions[i])).toBe(true)
  eventDefinitions.forEach((e,i)=>expect(picks[e.featuredMonth]).toBe(i))
 })
})

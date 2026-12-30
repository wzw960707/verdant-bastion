import {describe,expect,test} from 'vitest'
import {Battle} from '../src/game/battle'
import {eventDefinitions,eventMonsters,guards,monsterFor} from '../src/game/content'
import {makeLevel} from '../src/game/levels'
import {buyEvent,decode,fresh,settle} from '../src/game/profile'

describe('festival event center content',()=>{
 test('ships eight distinct themes with real mechanic data and dedicated combat content',()=>{
  expect(eventDefinitions).toHaveLength(8)
  expect(new Set(eventDefinitions.map(e=>e.mechanic)).size).toBe(8)
  expect(eventDefinitions.every(e=>e.enemyIds.length===3&&e.enemyIds.every(id=>monsterFor(id).event===e.id))).toBe(true)
  expect(eventDefinitions.every(e=>monsterFor(e.boss).boss&&monsterFor(e.boss).event===e.id)).toBe(true)
  expect(eventMonsters).toHaveLength(32)
  expect(eventDefinitions.every(e=>e.guard>=12&&guards[e.guard].event===e.id)).toBe(true)
  expect(new Set(eventDefinitions.map(e=>e.badge)).size).toBe(8)
 })
 test('event levels are replayable archives with themed waves and a final boss',()=>{
  for(const [i,event] of eventDefinitions.entries()){
   const level=makeLevel('event',i,new Date(2026,6,1))
   expect(level.event).toBe(event.id)
   expect(level.key).toBe('event-'+event.id)
   expect(level.waves).toHaveLength(20)
   expect(level.waves.flat().every(s=>monsterFor(s.id).event===event.id)).toBe(true)
   expect(level.waves.flat().filter(s=>monsterFor(s.id).boss)).toHaveLength(1)
   expect(level.waves.at(-1)?.some(s=>s.id===event.boss)).toBe(true)
  }
 })
 test('each event mechanic advances during fixed-step combat',()=>{
  for(let i=0;i<eventDefinitions.length;i++){
   const b=new Battle(makeLevel('event',i),fresh())
   b.start();b.advance(9)
   expect(b.eventText.length).toBeGreaterThan(4)
   expect(b.eventPhase).toBeGreaterThanOrEqual(0)
   expect(b.kills+b.enemies.length).toBeGreaterThan(0)
  }
 })
 test('activity migration preserves v2 progress and awards are idempotent',()=>{
  const old={...fresh(),v:2,coins:987,wins:4,team:[0,1,2,3,4,5],teamSlots:undefined}
  const legacy=JSON.parse(JSON.stringify(old)) as Record<string,unknown>
  delete legacy.eventTokens;delete legacy.eventItems;delete legacy.eventBadges;delete legacy.eventGuards;delete legacy.eventProgress;delete legacy.activeEvent
  const migrated=decode(JSON.stringify(legacy))
  expect(migrated.coins).toBe(987)
  expect(migrated.eventTokens['spring-festival']).toBe(0)
  const event=eventDefinitions[0],p=fresh(),level=makeLevel('event',0)
  const result={run:'event-test',level,won:true,wave:level.waves.length,hp:5,escaped:0,time:80,kills:30,seen:[],placed:4}
  expect(settle(p,result)?.event).toBe(event.id)
  const snapshot=structuredClone(p)
  expect(settle(p,result)).toBeNull()
  expect(p).toEqual(snapshot)
  expect(p.eventGuards).toContain(event.guard)
  expect(p.eventBadges).toContain(event.badge)
  expect(decode(JSON.stringify(p)).records[level.key]).toBeGreaterThan(0)
  const before=p.eventTokens[event.id]
  expect(buyEvent(p,event,0)).toBe(true)
  expect(p.eventTokens[event.id]).toBe(before-60)
  expect(buyEvent(p,event,0)).toBe(false)
 })
})

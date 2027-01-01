import {pickBoon} from './battleActions'
import {describe,expect,test,vi} from 'vitest'
import {Battle} from '../src/game/battle'
import {allMonsters,chapters,eventDefinitions,featuredEventIndex} from '../src/game/content'
import {campaign,challengeRules,makeLevel,worldCampaign} from '../src/game/levels'
import {achievements,playerTitles,equipTitle,equippedTitle} from '../src/game/achievements'
import {echoArchive,echoBadges,echoChapter,echoChapters,echoUnlocked,makeEchoLevel,nextEchoLevel} from '../src/game/echo'
import {setRelicState} from '../src/game/loadout'
import {equipRelic} from '../src/game/relics'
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
 test('rejects truncated rosters and protects the current save on bad writes',()=>{
  const s=memory(),p=fresh()
  for(const key of ['levels','talents','equipment','advancementRanks'] as const){
   expect(()=>decode(JSON.stringify({...p,[key]:p[key].slice(0,12)}))).toThrow()
  }
  save(p,s)
  const old=s.getItem(KEY)
  p.seen=[allMonsters.length]
  expect(()=>save(p,s)).toThrow()
  expect(s.getItem(KEY)).toBe(old)
  expect(s.getItem(BACKUP)).toBeNull()
 })
 test('a purchase never undoes collection and missing currency totals are rejected',()=>{
  const e=eventDefinitions[0],p=fresh(),b=new Battle(makeLevel('event',0),p)
  p.xp=1999
  expect(settle(p,{...b.result(),won:true,kills:70})?.xp).toBe(1)
  const [first,,currency]=eventTasks(p,e)
  expect(claimEventTask(p,e,first.id)).toBe(true)
  expect(buyEvent(p,e,0)).toBe(true)
  expect(p.eventTokens[e.id]).toBe(52)
  expect(eventTasks(p,e)[2].value).toBe(112)
  expect(()=>decode(JSON.stringify({...p,eventEarned:undefined}))).toThrow()
  const restored=decode(JSON.stringify(p))
  expect(restored.eventEarned[e.id]).toBe(112)
  expect(claimEventTask(restored,e,currency.id)).toBe(true)
  expect(claimEventTask(restored,e,currency.id)).toBe(false)
 })
 test('all twelve months have a recommendation and the eight featured dates stay fixed',()=>{
  const picks=Array.from({length:12},(_,i)=>featuredEventIndex(i))
  expect(picks.every(i=>!!eventDefinitions[i])).toBe(true)
  eventDefinitions.forEach((e,i)=>expect(picks[e.featuredMonth]).toBe(i))
 })
})

describe('年轮回廊',()=>{
 const win=(index:number,deep=false,run='clear-'+index+'-'+deep)=>({
  run,level:makeEchoLevel(index,deep),won:true,kills:480,placed:7,wave:deep?20:15,
  hp:5,escaped:0,seen:[],time:170
 })
 test('每年以本地 1 月 1 日为第 0 周，每两周换章，第七期回到第一章',()=>{
  expect(echoArchive.kind).toBe('echo')
  expect(echoChapters).toHaveLength(6)
  for(const year of [2027,2028]){
   for(let period=0;period<26;period++){
    expect(echoChapter(new Date(year,0,period*14+1))).toBe(period%6)
    expect(echoChapter(new Date(year,0,period*14+14,23,59))).toBe(period%6)
   }
   expect(echoChapter(new Date(year+1,0,1))).toBe(0)
  }
 })
 test('只有世界 1 第 8 关解锁回廊，锁定状态不结算',()=>{
  const p=fresh()
  p.worldStars.fill(3,0,7)
  p.worldStars[8]=3
  const before=structuredClone(p)
  expect(echoUnlocked(p)).toBe(false)
  expect(settle(p,win(0))).toBeNull()
  expect(p).toEqual(before)
  settle(p,{...win(0),level:worldCampaign[7],run:'unlock',hp:2,escaped:3})
  expect(p.worldStars[7]).toBe(1)
  expect(echoUnlocked(p)).toBe(true)
  expect(settle(p,win(0))?.first).toBe(true)
 })
 test('每章沿用 8 张原图，深层保留精英规则且只有第 20 波有首领，连战止于当章',()=>{
  const p=fresh()
  p.worldStars[7]=1
  const keys=new Set<string>()
  for(const [chapter,c] of echoChapters.entries()){
   const date=new Date(2027,0,1+chapter*14)
   expect(c.stages).toHaveLength(8)
   for(const [slot,index] of c.stages.entries()){
    const base=campaign[index],normal=makeEchoLevel(index,false,date),deep=makeEchoLevel(index,true,date)
    expect(normal).toEqual({...makeLevel('story',index,date),kind:'echo',key:c.normal.keys[slot]})
    expect(deep).toMatchObject({kind:'echo',key:c.deep.keys[slot],mode:'elite',name:base.name,chapter,
     seed:base.seed,terrain:base.terrain,tiles:base.tiles,weather:base.weather,goal:base.goal,boss:base.boss})
    expect(new Battle(deep,p).challenge).toEqual(challengeRules.elite)
    expect(deep.waves).toHaveLength(20)
    expect(deep.waves.flat().filter(s=>allMonsters[s.id].boss)).toHaveLength(1)
    expect(deep.waves[19].some(s=>s.id===base.boss)).toBe(true)
    for(const level of [normal,deep]){
     keys.add(level.key)
     expect(level.key).not.toBe(base.key)
     const next=nextEchoLevel(level,date)
     if(slot===7)expect(next).toBeUndefined()
     else expect(next).toMatchObject({kind:'echo',mode:level.mode,index:index+1})
     expect(nextEchoLevel(level,new Date(2027,0,15+chapter*14))).toBeUndefined()
    }
   }
  }
  expect(keys.size).toBe(96)
 })
 test.each([false,true])('深层开关 %s · 首通固定 6 晶石，跨期重玩只掷一次，失败与重复结算不掷',deep=>{
  const p=fresh(),s=memory(),result=win(3,deep)
  p.worldStars[7]=2
  p.relicState={...p.relicState,bag:{...p.relicState.bag,'prism-map':1}}
  setRelicState(p,equipRelic(p.relicState,0,'prism-map')!)
  const roll=vi.fn<()=>number>().mockReturnValueOnce(.09999).mockReturnValueOnce(.1)
  expect(settle(p,{...result,run:'lost',won:false},roll)).toMatchObject({first:false,gems:0})
  expect(settle(p,result,roll)).toMatchObject({first:true,gems:6,tokens:0})
  expect(roll).not.toHaveBeenCalled()
  const replay={...result,run:'replay',level:makeEchoLevel(3,deep,new Date(2027,2,26)),kills:600}
  save(p,s)
  const restored=load(s).profile
  expect(settle(restored,result,roll)).toBeNull()
  expect(settle(restored,replay,roll)).toMatchObject({first:false,gems:2})
  expect(settle(restored,replay,roll)).toBeNull()
  expect(settle(restored,{...replay,run:'threshold'},roll)?.gems).toBe(0)
  expect(roll).toHaveBeenCalledTimes(2)
  expect(restored.gems).toBe(fresh().gems+8)
  expect(restored.cleared).toEqual([result.level.key])
  expect(restored.worldStars).toEqual(p.worldStars)
  expect(restored.eventProgress).toEqual(fresh().eventProgress)
  expect(restored.eventBadges).toEqual([])
 })
 test('普通与深层独立收集，乱序通关集齐 12 枚即解锁可佩戴的年轮守卫',()=>{
  let p=fresh()
  p.worldStars[7]=1
  expect(equipTitle(p,'echo')).toBe(false)
  for(const [chapter,c] of echoChapters.entries()){
   for(const deep of [false,true]){
    const badge=(deep?'深层·':'年轮·')+chapters[chapter][0]
    const [first,...others]=c.stages
    for(const i of others)expect(settle(p,win(i,deep))?.echoBadge).toBeUndefined()
    expect(playerTitles(p)).not.toContainEqual(expect.objectContaining({name:'年轮守卫'}))
    expect(settle(p,win(first,deep))?.echoBadge).toBe(badge)
    expect(settle(p,win(first,deep,'repeat-'+badge))?.echoBadge).toBeUndefined()
    p=decode(JSON.stringify(p))
    expect(p.eventBadges.filter(b=>b===badge)).toHaveLength(1)
   }
  }
  expect(p.eventBadges).toEqual(echoBadges)
  expect(new Set(echoBadges).size).toBe(12)
  expect(p.cleared).toHaveLength(96)
  expect(playerTitles(p)).toContainEqual(expect.objectContaining({name:'年轮守卫'}))
  expect(equipTitle(p,'echo')).toBe(true)
  expect(equippedTitle(decode(JSON.stringify(p)))?.name).toBe('年轮守卫')
  const progress=achievements(p)
  expect(progress.find(a=>a.id==='festival')?.value).toBe(0)
  expect(progress.find(a=>a.id==='chapter')?.value).toBe(0)
  expect(progress.find(a=>a.id==='journey')?.value).toBe(1)
 })
 test('只允许 8 种节日徽章与 12 种年轮印记，拒绝伪造和重复项',()=>{
  const p=fresh()
  p.eventBadges=[...eventDefinitions.map(e=>e.badge),...echoBadges]
  expect(decode(JSON.stringify(p)).eventBadges).toHaveLength(20)
  for(const extra of ['年轮·伪造','深层·','陌生徽章',null,1,echoBadges[0]]){
   expect(()=>decode(JSON.stringify({...p,eventBadges:[...p.eventBadges,extra]}))).toThrow()
  }
 })
})

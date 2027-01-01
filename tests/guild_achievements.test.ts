import {describe,expect,test} from 'vitest'
import {fresh,rollover,settle,type Result} from '../src/game/profile'
import {makeWorldLevel,worldCampaign} from '../src/game/levels'
import {eventDefinitions} from '../src/game/content'
import {
 attackGuildBoss,buyGuildItem,claimGuildBossReward,claimGuildTask,guildState
} from '../src/game/guild'
import {
 achievements,claimAchievement,equippedTitle,equipTitle,playerTitles
} from '../src/game/achievements'

const monday=new Date(2026,11,28,12)
const run=(p:ReturnType<typeof fresh>,overrides:Partial<Result>={}):void=>{
 const level=worldCampaign[0]
 const result:Result={run:'guild-test-'+p.runs.length,level,won:true,wave:level.waves.length,kills:50,
  placed:8,hp:5,seen:[],time:30,escaped:0,...overrides}
 // The normal settlement updates all battle statistics used by achievements and guild tasks.
 settle(p,result)
}

describe('guild boss and rewards',()=>{
 test('boss rotation exposes phases and repeat attacks are idempotent',()=>{
  const p=rollover(fresh(),monday)
  p.weekly[0]=200
  let state=guildState(p)
  expect(state.boss.remaining).toBe(6)
  expect(state.boss.monster.boss).toBe(true)
  for(let i=0;i<6;i++){
   const id=guildState(p).boss.attackId
   expect(id).toBeTruthy()
   expect(attackGuildBoss(p,id!)).toBe(true)
   expect(attackGuildBoss(p,id!)).toBe(false)
  }
  state=guildState(p)
  expect(state.boss.defeated).toBe(true)
  expect(state.boss.hp).toBe(0)
  expect(claimGuildBossReward(p,state.boss.chestId)).toBe(true)
  expect(claimGuildBossReward(p,state.boss.chestId)).toBe(false)
  expect(p.coins).toBe(540)
  expect(p.gems).toBe(40)
 })

 test('daily and weekly task receipts cannot be claimed twice or in a new period',()=>{
  const p=rollover(fresh(),monday)
  p.daily=[40,1,8]
  p.weekly=[300,5,8]
  const before=guildState(p)
  const ready=before.tasks.filter(task=>task.ready)
  expect(ready.length).toBe(5)
  for(const task of ready){
   expect(claimGuildTask(p,task.id)).toBe(true)
   expect(claimGuildTask(p,task.id)).toBe(false)
  }
  expect(guildState(p).contribution).toBe(110)
  rollover(p,new Date(2027,0,4,12))
  expect(guildState(p).tasks.every(task=>!task.claimed)).toBe(true)
  expect(claimGuildTask(p,ready[0].id)).toBe(false)
 })

 test('shop purchases spend contribution and enforce stock',()=>{
  const p=rollover(fresh(),monday)
  p.daily=[40,1,8]
  for(const task of guildState(p).tasks.filter(task=>task.ready))claimGuildTask(p,task.id)
  const item=guildState(p).shop.find(entry=>entry.key==='dew')!
  expect(buyGuildItem(p,item.id)).toBe(true)
  expect(p.bag[0]).toBe(3)
  expect(buyGuildItem(p,item.id)).toBe(false)
  expect(guildState(p).contribution).toBe(20)
 })
})

describe('visible and hidden achievements',()=>{
 test('both difficulties must be cleared on the same world stage for the secret title',()=>{
  const p=fresh()
  run(p,{level:worldCampaign[0]})
  run(p,{level:makeWorldLevel('elite',1)})
  expect(claimAchievement(p,'secret-2')).toBe(false)
  run(p,{level:worldCampaign[1]})
  expect(achievements(p).find(a=>a.id==='secret-2')).toMatchObject({name:'双重回响',unlocked:true})
  expect(claimAchievement(p,'secret-2')).toBe(true)
  expect(claimAchievement(p,'secret-2')).toBe(false)
  expect(playerTitles(p).some(t=>t.name==='破境者')).toBe(true)
 })
 test('hidden star achievement reveals, grants a reward once, and equips its title',()=>{
  const p=fresh()
  expect(achievements(p).find(a=>a.id==='secret-1')).toMatchObject({hidden:true,unlocked:false,value:null})
  p.worldStars[0]=3
  const unlocked=achievements(p).find(a=>a.id==='secret-1')!
  expect(unlocked).toMatchObject({hidden:true,unlocked:true,need:1,title:'晨星之子'})
  const coins=p.coins
  expect(claimAchievement(p,'secret-1')).toBe(true)
  expect(claimAchievement(p,'secret-1')).toBe(false)
  expect(p.coins).toBe(coins+60)
  expect(playerTitles(p).map(title=>title.name)).toContain('晨星之子')
  expect(equipTitle(p,'secret-1')).toBe(true)
  expect(equippedTitle(p)?.name).toBe('晨星之子')
  expect(equipTitle(p,null)).toBe(true)
  expect(equippedTitle(p)).toBeNull()
 })

 test('ordinary and hidden achievements use permanent profile records',()=>{
  const p=rollover(fresh(),monday)
  run(p)
  const first=achievements(p).find(a=>a.id==='dawn')!
  expect(first.unlocked).toBe(true)
  expect(claimAchievement(p,first.id)).toBe(true)
  p.eventBadges=eventDefinitions.slice(0,4).map(e=>e.badge)
  expect(achievements(p).find(a=>a.id==='festival')?.unlocked).toBe(true)
 })
})

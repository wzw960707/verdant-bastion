import {fullSquad} from './battleActions'
import {describe,expect,test} from 'vitest'
import {balanceSnapshot} from '../src/game/balanceSnapshot'
import {Battle} from '../src/game/battle'
import {goods} from '../src/game/content'
import {label,makeLevel,makeWorldLevel,repeatResistance,waveScale} from '../src/game/levels'
import {setRelicState} from '../src/game/loadout'
import {fresh,stats} from '../src/game/profile'
import {buyRelic,equipRelic} from '../src/game/relics'

describe('平衡快照',()=>{
 test('家园按出战顺序记录等级、进阶、套装和基地加成，排除非出战装备与存档历史',()=>{
  const p=fullSquad()
  p.team.reverse()
  p.levels[5]=7
  p.advancementRanks[5]=2
  p.talents[5]=1
  p.baseLevels={...p.baseLevels,training:1,lab:1}
  p.levels[6]=1
  for(const [guard,id] of [[5,'sun-seal'],[3,'moon-dew'],[0,'reed-pipe'],[6,'dew-cup']] as const){
   const state=buyRelic(p.relicState,id,1000)!.state
   setRelicState(p,equipRelic(state,guard,id)!)
  }
  p.runs=['excluded-history']
  p.claims=['excluded-history']
  p.parts.mithrilGear=14
  p.prismStones=8
  p.eventTokens['moon-tide']=31
  const before=structuredClone(p)
  const data=balanceSnapshot(p,null)
  expect(data.battle).toBeNull()
  expect(data.team.map(g=>g.id)).toEqual(p.team)
  expect(data.team[0]).toMatchObject({level:7,advancementRank:2,talent:1,
   stats:{atk:stats(p,5).atk,hp:stats(p,5).hp},relic:{id:'sun-seal',scope:'wearer',effects:{attack:22}}})
  expect(data.base.bonuses).toMatchObject({attack:3,dewRate:4})
  expect(data.relics.teamBonuses).toEqual({health:12,dewRate:8})
  expect(data.relics.sets).toContainEqual(expect.objectContaining({id:'oath',count:2,two:true,four:false}))
  expect(data.teamBonuses).toMatchObject({attack:3,health:17,dewRate:12,startDew:15})
  expect(data.resources).toMatchObject({prismStones:8,parts:{mithrilGear:14},eventTokens:{'moon-tide':31}})
  expect(JSON.stringify(data)).not.toContain('excluded-history')
  expect(data).not.toHaveProperty('settings')
  expect(p).toEqual(before)
 })

 test('暂停时读取对局的实际进化、灵露和已扣除的背包，快照在继续战斗后保持不变',()=>{
  const p=fresh(),b=new Battle(makeLevel(),p)
  expect(b.evolve(b.at(1,0)!,'wind')).toBe('')
  b.start()
  b.advance(.5)
  expect(b.useItem(0)).toBe(true)
  const current=structuredClone(p)
  current.bag[0]--
  b.pause()
  const before=b.result()
  const data=balanceSnapshot(current,b)
  expect(data.battle).toMatchObject({phase:'pause',wave:1,totalWaves:b.total,elapsedSeconds:.5,evolutions:1})
  expect(data.battle!.energy).toBeCloseTo(b.energy,3)
  expect(data.battle!.dewPerSecond).toBeCloseTo(b.rate,3)
  expect(data.team[0]).toMatchObject({evolutions:['wind'],deployed:3,deployCost:b.cost(0)})
  expect(data.resources.bag[goods[0].name]).toBe(current.bag[0])
  expect(Object.keys(data.resources.bag)).toHaveLength(goods.length)
  expect(b.result()).toEqual(before)
  expect(b.paused).toBe(true)
  const json=JSON.stringify(data)
  expect(JSON.parse(json)).toEqual(data)
  b.pause()
  b.advance(1)
  current.parts.sproutCore++
  current.bag[0]++
  expect(JSON.stringify(data)).toBe(json)
  expect(balanceSnapshot(current,b)).not.toEqual(data)
 })

 test('世界挑战导出真实关卡与当前波次的平衡系数，保留非零赐福与反应',()=>{
  const p=fresh(),l=makeWorldLevel('elite',79),b=new Battle(l,p)
  b.wave=4
  b.build.stacks.dew=1
  b.fields.counts.set('life',2)
  const {battle}=balanceSnapshot(p,b)
  expect(battle).toMatchObject({level:{key:l.key,label:label(l),name:l.name,mode:'elite'},
   wave:5,totalWaves:l.waves.length})
  expect(battle!.waveScale).toBeCloseTo(waveScale(l,4),3)
  expect(battle!.repeatResistance).toBeCloseTo(repeatResistance(l,4),3)
  expect(battle!.boons).toEqual({dew:1})
  expect(battle!.reactions).toEqual({life:2})
 })

 test('无尽模式明确表示没有末波，不包含关卡脚本或对局标识',()=>{
  const p=fresh(),b=new Battle(makeLevel('endless'),p)
  const data=balanceSnapshot(p,b)
  expect(data.battle?.totalWaves).toBeNull()
  expect(data.battle?.level).not.toHaveProperty('waves')
  expect(JSON.stringify(data)).not.toContain(b.run)
 })
})

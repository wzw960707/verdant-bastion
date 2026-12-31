import {describe,expect,test,vi} from 'vitest'
import {fullSquad} from './battleActions'
import {buyTeamSlot,previewTeamSlot,replaceTeamGuard,teamSlotCosts,maxTeamSlots} from '../src/game/profile'
import {buyPlotExpansion,careTools,cropCare,cropDrops,cropResources,cropStock,itemLimit,maxPlots,previewPlotExpansion,previewSowing,previewTalent,setTalent,talentCosts} from '../src/game/profile'
import {advanceGuard,MAX_ADVANCEMENT} from '../src/game/advancement'
import {claimAchievement} from '../src/game/achievements'
import {trainingGoal} from '../src/game/training'
import {SAVE_VERSION,BACKUP,KEY,badgeProgress,seasonBadges,save,load,decode,rollover,settle,claim,claimBonus,claimPass,fresh,equip,buy,grow,tasks,stats,upgrade,crops,cropSeconds,cropProgress,tendPlots,harvestXp} from '../src/game/profile'
import {campaign,makeLevel,makeWorldLevel,worldCampaign} from '../src/game/levels'
import {goods,guards} from '../src/game/content'
import {buyGuardSkin,equipGuardSkin,guardColors,skinsFor} from '../src/game/skins'
const result={run:'abc',won:true,level:campaign[0],wave:campaign[0].waves.length,hp:5,escaped:0,time:62,kills:32,seen:[1,4,67],placed:7}
function memory(){
 const data=new Map<string,string>()
 return {getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v)}} as unknown as Storage
}
describe('出战编队',()=>{
 test('新档拥有六名守卫，初始只带两名，可免费替换，培养指引跟随当前队伍',()=>{
  const p=fresh()
  expect(p.team).toEqual([0,1])
  expect(p.teamSlots).toBe(2)
  expect(p.levels.filter(Boolean)).toHaveLength(6)
  expect(trainingGoal(p)?.id).toBe(0)
  const before=structuredClone(p)
  for(const index of [-1,.5,2,5,NaN])expect(replaceTeamGuard(p,index,3)).toBe(false)
  for(const id of [-1,0,1,6,12,guards.length,NaN])expect(replaceTeamGuard(p,1,id)).toBe(false)
  expect(p).toEqual(before)
  expect(replaceTeamGuard(p,0,3)).toBe(true)
  expect(decode(JSON.stringify(p))).toEqual({...before,team:[3,1]})
  expect(trainingGoal(p)?.id).toBe(3)
  expect(replaceTeamGuard(p,0,1)).toBe(false)
  expect(replaceTeamGuard(p,0,2)).toBe(true)
  expect(trainingGoal(p)?.id).toBe(2)
 })
 test('首通后可购买第 3 位，逐次扣款、指定上阵并持久化，不能跳级或重复购买',()=>{
  const storage=memory()
  let p=rollover(fresh())
  expect(previewTeamSlot(p)).toEqual({index:2,cost:40,missing:5})
  expect(buyTeamSlot(p,2,3)).toBe(false)
  settle(p,result)
  expect(previewTeamSlot(p)?.missing).toBe(0)
  expect(teamSlotCosts.slice(2)).toEqual([40,60,90,120])
  for(const id of [3,5,2,4]){
   const index=p.team.length,cost=teamSlotCosts[index]
   if(index>2)p.gems=cost
   const before=structuredClone(p)
   expect(previewTeamSlot(p)).toEqual({index,cost,missing:0})
   expect(buyTeamSlot(p,index,id)).toBe(true)
   expect(p).toEqual({...before,gems:before.gems-cost,teamSlots:index+1,team:[...before.team,id]})
   save(p,storage)
   const loaded=load(storage)
   expect(loaded.warning).toBe('')
   expect(loaded.profile).toEqual(p)
   p=loaded.profile
  }
  expect(p.team).toHaveLength(maxTeamSlots)
  expect(p.gems).toBe(0)
  p.gems=1000
  expect(upgrade(p,6)).toBe(true)
  const full=structuredClone(p)
  expect(previewTeamSlot(p)).toBeNull()
  expect(buyTeamSlot(p,6,6)).toBe(false)
  expect(p).toEqual(full)
 })
 test('晶石、槽位或候选守卫无效时不扣费，旧报价不能购买更贵的下一位',()=>{
  const p=fresh()
  for(const gems of [39,-1,NaN,Infinity,40.5,itemLimit+1]){
   p.gems=gems
   const before=structuredClone(p)
   expect(buyTeamSlot(p,2,4)).toBe(false)
   expect(p).toEqual(before)
  }
  p.gems=300
  const before=structuredClone(p)
  for(const index of [-1,1,2.5,3,4,5,6,NaN])expect(buyTeamSlot(p,index,3)).toBe(false)
  for(const id of [-1,0,1,2.5,6,12,guards.length,NaN])expect(buyTeamSlot(p,2,id)).toBe(false)
  expect(p).toEqual(before)
  expect(buyTeamSlot(p,2,3)).toBe(true)
  const paid=structuredClone(p)
  expect(buyTeamSlot(p,2,4)).toBe(false)
  expect(p).toEqual(paid)
 })
 test.each([1,2,3,4,5,6,7,8])('v%i 保留既有六人编队、顺序及晶石',v=>{
  const p=fullSquad()
  expect(upgrade(p,6)).toBe(true)
  p.team=[6,1,5,0,2,4]
  const migrated=decode(JSON.stringify({...p,v,teamSlots:undefined}))
  expect(migrated.v).toBe(SAVE_VERSION)
  expect(migrated.teamSlots).toBe(6)
  expect(migrated.team).toEqual(p.team)
  expect(migrated.gems).toBe(p.gems)
  expect(previewTeamSlot(migrated)).toBeNull()
  expect(decode(JSON.stringify(migrated))).toEqual(migrated)
 })
 test('缺失、截断、重复、越界及未招募的编队回退到已购槽位备份',()=>{
  const p=rollover(fresh()),storage=memory()
  p.gems=40
  expect(buyTeamSlot(p,2,5)).toBe(true)
  storage.setItem(BACKUP,save(p,storage))
  for(const data of [
   {teamSlots:undefined},{teamSlots:2},{teamSlots:3.5},{teamSlots:1,team:[0]},
   {teamSlots:7,team:[0,1,2,3,4,5,6]},{team:undefined},{team:[0,1]},{team:[0,1,2,3]},
   {v:8,teamSlots:undefined},{team:[0,1,1]},{team:[0,1,6]},{team:[0,-1,2]},{team:[0,2.5,1]}
  ]){
   const raw=JSON.stringify({...p,...data})
   expect(()=>decode(raw)).toThrow()
   storage.setItem(KEY,raw)
   expect(load(storage).profile).toEqual(p)
  }
 })
})

describe('progression and persistence',()=>{
 test('first win, repeated win, and repeated settlement have different effects',()=>{
 const p=rollover(fresh())
 const reward=settle(p,result)!
 const state=structuredClone(p)
 expect(reward.first&&reward.stars===3).toBe(true)
 expect(settle(p,result)).toBeNull()
 expect(p).toEqual(state)
 expect(settle(p,{...result,run:'second',escaped:1,hp:3})!.coins).toBeLessThan(reward.coins)
 expect(p.wins).toBe(2);expect(p.seen).toHaveLength(3);expect(p.stars[0]).toBe(3)
 expect(p.daily).toEqual([64,2,14])
 expect(p.weekly).toEqual(p.daily)
 expect(decode(JSON.stringify(p))).toEqual(p)
 })
 test('challenge first clears, best scores and win bonuses survive saves without advancing the story or endless record',()=>{
  const p=rollover(fresh()),storage=memory()
  const play=(mode:'story'|'elite'|'abyss',won=true,kills=32)=>{
   const level=makeLevel(mode,47)
   const r={...result,level,run:mode+'-'+p.runs.length,won,kills,wave:level.waves.length}
   const reward=settle(p,r)!
   expect(settle(p,r)).toBeNull()
   return reward
  }
  const lost=play('abyss',false)
  expect(lost.coins).toBe(Math.floor(32*.9))
  expect(lost.gems).toBe(0)
  expect(p.records).toEqual({})
  expect(p.cleared).toEqual([])
  const elite=play('elite'),abyss=play('abyss')
  expect(elite.first&&abyss.first).toBe(true)
  expect(p.stars.every(n=>n===0)).toBe(true)
  expect(p.best).toBe(0)
  const normal=play('story')
  expect(normal.first).toBe(true)
  expect(elite.coins).toBeGreaterThan(normal.coins)
  expect(abyss.coins).toBeGreaterThan(elite.coins)
  expect(elite.gems).toBeGreaterThan(normal.gems)
  expect(abyss.gems).toBeGreaterThan(elite.gems)
  const replay=play('elite',true,1),improved=play('abyss',true,50)
  expect(replay.first||improved.first).toBe(false)
  expect(replay.coins).toBeLessThan(elite.coins)
  save(p,storage)
  const restored=load(storage).profile
  expect(restored.records).toEqual({'story-47':normal.score,'elite-47':elite.score,'abyss-47':improved.score})
  expect(restored.cleared).toEqual(['elite-47','abyss-47','story-47'])
  expect(restored.stars[47]).toBe(3)
  for(const key of ['elite-48','abyss-best','elite--1'])expect(()=>decode(JSON.stringify({...p,records:{[key]:100}}))).toThrow()
 })
 test('recovery uses a known-good backup and rejects malformed imports',()=>{
 const s=memory(),p=rollover(fresh())
 save(p,s);p.coins+=100;save(p,s)
 expect(load(s).profile.coins).toBe(520)
 s.setItem(KEY,'not json')
 expect(load(s).profile.coins).toBe(420)
 expect(load(s).warning).toContain('备份')
 save(p,s);expect(decode(s.getItem(BACKUP)!).coins).toBe(420)
 expect(()=>decode('{}')).toThrow()
 expect(decode(JSON.stringify({v:1,stars:p.stars,levels:p.levels})).v).toBe(SAVE_VERSION)
 for(const data of [{levels:[1]},{team:[0,0,0,0,0,0]},{seen:[500]},{coins:-10},{v:SAVE_VERSION+1},{settings:{}},{bag:[1,2,'3']},{records:{abc:'bad'}},{plots:[null,null,{}]}])expect(()=>decode(JSON.stringify({...p,...data}))).toThrow()
 expect(load({getItem:()=>{throw Error()}} as unknown as Storage).warning).not.toBe('')
 })
 test('tasks, achievements and each pass track prevent repeat claims',()=>{
 const p=rollover(fresh(),new Date(2026,11,27))
 expect(claim(p,0,tasks(p,0)[0].id)).toBe(false)
 settle(p,result)
 const ids=tasks(p,0).map(t=>t.id)
 for(const id of ids){expect(claim(p,0,id)).toBe(true);expect(claim(p,0,id)).toBe(false)}
 expect(claim(p,2,tasks(p,2)[0].id)).toBe(true)
 expect(claim(p,1,tasks(p,1)[0].id)).toBe(false)
 expect(claimPass(p,1)).toBe(true);expect(claimPass(p,1)).toBe(false)
 expect(claimBonus(p,1)).toBe(false);p.pass=true
 expect(claimBonus(p,1)).toBe(true);expect(claimBonus(p,1)).toBe(false)
 rollover(p,new Date(2026,11,28));expect(p.daily[0]+p.weekly[0]).toBe(0)
 expect(p.pass).toBe(true)
 rollover(p,new Date(2027,0,1));expect(p.xp).toBe(0);expect(p.pass).toBe(false)
 expect(p.kills).toBe(32)
 })
 test('relic swaps conserve inventory and progression respects balances',()=>{
 const p=fresh(),a=stats(p,0)
 expect(upgrade(p,0)).toBe(true);expect(stats(p,0).atk).toBeGreaterThan(a.atk)
 expect(buy(p,'relic',1)).toBe(true)
 expect(equip(p,0,0)).toBe(true);expect(equip(p,0,1)).toBe(true)
 expect(stats(p,0).cd).toBeLessThan(a.cd)
 expect(p.relics).toEqual([1,0,0,0])
 expect(equip(p,1,1)).toBe(false);expect(equip(p,0,-1)).toBe(true)
 expect(upgrade(p,6)).toBe(false);expect(p.coins).toBe(130)
 expect(buy(p,'item',1)).toBe(true);expect(buy(p,'item',1)).toBe(false)
 p.coins=4150 // recruit, then pay 70 × (1 + … + 10)
 for(let i=0;i<11;i++)expect(upgrade(p,7)).toBe(true)
 expect(p.levels[7]).toBe(11);expect(p.coins).toBe(0)
 expect(upgrade(p,7)).toBe(false)
 })
 test('高等级守卫可编队、换位、选择天赋并从存档和备份恢复',()=>{
  const p=rollover(fresh()),storage=memory()
  p.levels[0]=15
  p.levels[3]=120
  p.levels[4]=itemLimit+1
  p.gems=1_000_000
  expect(upgrade(p,0)).toBe(true)
  expect(replaceTeamGuard(p,1,3)).toBe(true)
  expect(buyTeamSlot(p,2,4)).toBe(true)
  expect(setTalent(p,4,1)).toBe(true)
  expect(upgrade(p,4)).toBe(true)
  save(p,storage)
  const {profile:q,warning}=load(storage)
  expect(warning).toBe('')
  expect(q.team).toEqual([0,3,4])
  expect(q.team.map(id=>q.levels[id])).toEqual([16,120,itemLimit+2])
  expect(q.gems).toBe(p.gems)
  expect(q.talents[4]).toBe(1)
  expect(upgrade(q,0)).toBe(true)
  save(q,storage)
  for(const bad of [-1,2.5,null,'16',Number.MAX_SAFE_INTEGER+1]){
   const raw=JSON.stringify({...q,levels:q.levels.map((lv,i)=>i===5?bad:lv)})
   expect(()=>decode(raw)).toThrow()
   storage.setItem(KEY,raw)
   const restored=load(storage)
   expect(restored.warning).toContain('备份')
   expect(restored.profile.levels).toEqual(p.levels)
  }
 })
 test('offline crops mature exactly once, fertilizer cannot be reused',()=>{
 const p=fresh()
 expect(grow(p,0,0,1000)).toBe(true)
 expect(grow(p,0,0,1800999)).toBe(false)
 expect(grow(p,0,0,1801000)).toBe(true)
 expect(p.coins).toBe(428-crops[0].seedCost);expect(p.harvest).toBe(1)
 grow(p,0,1,1801000);grow(p,0,1,1801001,true)
 expect(p.bag[2]).toBe(1);expect(p.gems).toBe(36)
 expect(p.harvest).toBe(2)
 })
})


describe('battle gem drops',()=>{
 test('classic and world story stages each pay once, even after reloading and improving the score',()=>{
  let p=fresh()
  const before=p.gems
  const roll=vi.fn(()=>0)
  for(const level of [campaign[0],worldCampaign[0]]){
   const win={...result,level,run:level.key,kills:240}
   expect(settle(p,win,roll)).toMatchObject({first:true,gems:14})
   p=decode(JSON.stringify(p))
   expect(settle(p,win,roll)).toBeNull()
   const replay=settle(p,{...win,run:level.key+'-replay',kills:600},roll)!
   expect(replay).toMatchObject({first:false,gems:0,coins:605})
   expect(p.records[level.key]).toBe(replay.score)
  }
  expect(p.gems).toBe(before+28)
  expect(roll).not.toHaveBeenCalled()
 })

 test.each([
  {level:makeLevel('elite'),chance:.10,firstGems:18},
  {level:makeWorldLevel('elite'),chance:.10,firstGems:18},
  {level:makeLevel('abyss'),chance:.15,firstGems:24},
  {level:makeWorldLevel('abyss'),chance:.15,firstGems:24},
  {level:makeLevel('event'),chance:.60,firstGems:12},
  ...(['daily','weekly','season','special','rush'] as const).map(mode=>({level:makeLevel(mode),chance:.10,firstGems:12})),
 ])('$level.key rolls once per repeat win and excludes the threshold',({level,chance,firstGems})=>{
  const p=fresh(),before=p.gems
  const win={...result,level}
  const roll=vi.fn<()=>number>().mockReturnValueOnce(chance-.0001).mockReturnValueOnce(chance)
  expect(settle(p,{...win,won:false,kills:360,run:'loss'},roll)?.gems).toBe(0)
  expect(settle(p,win,roll)).toMatchObject({first:true,gems:firstGems})
  expect(roll).not.toHaveBeenCalled()
  const hit={...win,kills:360,run:'hit'}
  const dropped=settle(p,hit,roll)!
  expect(dropped).toMatchObject({first:false,gems:2})
  expect(settle(p,hit,roll)).toBeNull()
  const miss={...hit,run:'miss'}
  const missed=settle(p,miss,roll)!
  expect(missed).toMatchObject({first:false,gems:0,coins:dropped.coins,tokens:dropped.tokens})
  if(level.mode==='event')expect(missed.tokens).toBe(48)
  expect(settle(p,miss,roll)).toBeNull()
  expect(roll).toHaveBeenCalledTimes(2)
  expect(p.gems).toBe(before+firstGems+2)
 })

 test('endless runs still pay for every 120 kills without a victory',()=>{
  const p=fresh()
  expect(settle(p,{...result,level:makeLevel('endless'),won:false,kills:240})?.gems).toBe(2)
 })
})

describe('talent and advancement gem economy',()=>{
 test('unlock once per guard and charge only for actual changes, including after a reload',()=>{
  const p=fresh()
  upgrade(p,0);upgrade(p,1)
  const base=stats(p,0)
  expect(talentCosts).toEqual({unlock:8,switch:2})
  p.gems=talentCosts.unlock+talentCosts.switch
  expect(previewTalent(p,0,1)).toMatchObject({cost:8,canActivate:true})
  expect(setTalent(p,0,1,0)).toBe(true)
  expect(p.gems).toBe(2)
  expect(stats(p,0).atk).toBeGreaterThan(base.atk)
  expect(stats(p,0).cd).toBeLessThan(base.cd)
  const before=structuredClone(p)
  expect(previewTalent(p,0,1)).toMatchObject({active:true,cost:0,canActivate:false})
  expect(setTalent(p,0,1)).toBe(false)
  expect(setTalent(p,0,2,0)).toBe(false)
  expect(setTalent(p,1,2)).toBe(false)
  expect(p).toEqual(before)
  const restored=decode(JSON.stringify(p))
  expect(restored).toEqual(before)
  expect(previewTalent(restored,0,2)).toMatchObject({cost:2,canActivate:true})
  expect(setTalent(restored,0,2,1)).toBe(true)
  before.talents[0]=2;before.gems=0
  expect(restored).toEqual(before)
  expect(stats(restored,0).atk).toBe(base.atk)
  expect(stats(restored,0).hp).toBeGreaterThan(base.hp)
  expect(setTalent(restored,0,1)).toBe(false)
  expect(restored).toEqual(before)
 })
 test('a legacy talent needs only the switch fee and keeps its rank, even one gem short',()=>{
  const p=fullSquad()
  upgrade(p,0)
  p.talents[0]=2;p.advancementRanks[0]=2;p.gems=talentCosts.switch-1
  const restored=decode(JSON.stringify({...p,v:6}))
  expect(restored).toEqual(p)
  expect(setTalent(restored,0,1)).toBe(false)
  expect(restored).toEqual(p)
  expect(grow(restored,0,1,0)).toBe(true)
  expect(grow(restored,0,1,cropSeconds(restored,1)*1000)).toBe(true)
  expect(setTalent(restored,0,1)).toBe(true)
  expect([restored.talents[0],restored.advancementRanks[0],restored.gems]).toEqual([1,2,0])
 })
 test('locked guards, bad selections and invalid balances cannot alter the profile',()=>{
  const p=fresh()
  upgrade(p,0)
  const before=structuredClone(p)
  for(const id of [-1,NaN,.5,guards.length,1,6,12])expect(setTalent(p,id,1)).toBe(false)
  for(const value of [-1,0,1.5,3,NaN])expect(setTalent(p,0,value)).toBe(false)
  expect(p).toEqual(before)
  for(const gems of [talentCosts.unlock-1,-1,8.5,NaN,Infinity,100_000_001]){
   p.gems=gems
   const snapshot=structuredClone(p)
   expect(previewTalent(p,0,2)?.canActivate).toBe(false)
   expect(setTalent(p,0,2)).toBe(false)
   expect(p).toEqual(snapshot)
  }
 })
 test('a first clear funds the talent and first rank, then a daily task funds a switch',()=>{
  const p=rollover(fresh())
  p.gems=0
  expect(upgrade(p,0)).toBe(true)
  expect(trainingGoal(p)?.detail).toContain('还缺 8 晶石')
  expect(settle(p,result)?.gems).toBe(12)
  expect(trainingGoal(p)?.detail).toContain('解锁需 8 晶石')
  expect(setTalent(p,0,2)).toBe(true)
  expect(advanceGuard(p,0)).toBe(true)
  expect(p.gems).toBe(0)
  expect(trainingGoal(p)?.detail).toContain('8 晶石')
  expect(previewTalent(p,0,1)?.reason).toBe('晶石不足')
  expect(settle(p,{...result,run:'replay',kills:240})?.gems).toBe(0)
  expect(setTalent(p,0,1)).toBe(false)
  expect(claim(p,0,tasks(p,0)[1].id)).toBe(true)
  expect(setTalent(p,0,1)).toBe(true)
  expect(p.gems).toBe(1)
 })
 test('ordinary story wins, daily and weekly tasks, achievements and untended crops fund all five ranks',()=>{
  const p=fresh()
  p.gems=0
  // One new stage and four replays per day, no pass, challenges or fertilizer.
  for(let day=0;day<3;day++){
   const date=new Date(2027,0,4+day)
   rollover(p,date)
   for(let i=0;i<5;i++){
    const reward=settle(p,{...result,level:campaign[day],run:`free-${day}-${i}`,bossKills:1})
    expect(reward?.gems).toBe(i===0?12:0)
   }
   const before=p.gems
   for(const t of tasks(p,0))expect(claim(p,0,t.id)).toBe(true)
   expect(p.gems-before).toBe(9)
   tendPlots(p,{type:'sow',crop:1},date.getTime())
   tendPlots(p,{type:'harvest'},date.getTime()+6*60*60*1000)
   expect(p.gems-before).toBe(12)
  }
  const before=p.gems
  for(const t of tasks(p,1))expect(claim(p,1,t.id)).toBe(true)
  expect(p.gems-before).toBe(36)
  expect(claim(p,2,tasks(p,2)[0].id)).toBe(true)
  expect(claimAchievement(p,'dawn')).toBe(true)
  expect(p.gems-before).toBe(43)
  expect(upgrade(p,0)).toBe(true)
  expect(setTalent(p,0,1)).toBe(true)
  for(let rank=0;rank<MAX_ADVANCEMENT;rank++)expect(advanceGuard(p,0,rank)).toBe(true)
  expect(p.gems).toBe(7)
  expect(decode(JSON.stringify(p))).toEqual(p)
 })
})

describe('guard appearance migration',()=>{
 const [,maple,moon,dusk]=guardColors
 test('a v5 wardrobe preserves paid designs, bench and event colours, and the original backup',()=>{
  const p=rollover(fullSquad()),storage=memory()
  const paid=skinsFor(0)[2].id,other=skinsFor(1)[2].id
  p.gems=100
  expect(buyGuardSkin(p,0,paid)).toBe(true)
  expect(equipGuardSkin(p,0,paid)).toBe(true)
  expect(buyGuardSkin(p,1,other)).toBe(true)
  expect(upgrade(p,6)).toBe(true)
  p.eventGuards.push(12)
  const legacy=JSON.stringify({...p,v:5,skins:[1,2,3],skin:3})
  storage.setItem(KEY,legacy)
  const {profile:q,warning}=load(storage)
  expect(warning).toBe('')
  expect(q.v).toBe(SAVE_VERSION)
  expect(q).not.toHaveProperty('skin')
  expect(q).not.toHaveProperty('skins')
  expect(q.gems).toBe(p.gems)
  expect(q.guardSkins.unlocked).toEqual(expect.arrayContaining([...p.guardSkins.unlocked,
   maple.id,moon.id,dusk.id,skinsFor(12)[0].id]))
  expect(q.guardSkins.equipped).toEqual(q.levels.map((lv,i)=>i===0?paid:lv?dusk.id:null))
  expect(equipGuardSkin(q,1,other)).toBe(true)
  expect(equipGuardSkin(q,6,null)).toBe(true)
  expect(equipGuardSkin(q,12,moon.id)).toBe(true)
  save(q,storage)
  expect(storage.getItem(BACKUP)).toBe(legacy)
  expect(load(storage).profile).toEqual(q)
  expect(decode(storage.getItem(BACKUP)!).guardSkins.equipped[6]).toBe(dusk.id)
 })
 test('a 12-slot v2 wardrobe keeps its paid skin and unused colour without dressing new recruits',()=>{
  const p=fullSquad(),paid=skinsFor(0)[2].id
  buyGuardSkin(p,0,paid)
  equipGuardSkin(p,0,paid)
  const legacy={...p,v:2,levels:p.levels.slice(0,12),talents:p.talents.slice(0,12),
   equipment:p.equipment.slice(0,12),skins:[1],skin:0,
   guardSkins:{...p.guardSkins,equipped:p.guardSkins.equipped.slice(0,12)}}
  const q=decode(JSON.stringify(legacy))
  expect(q.guardSkins.equipped).toHaveLength(guards.length)
  expect(q.guardSkins.equipped).toEqual(p.guardSkins.equipped)
  expect(q.guardSkins.unlocked).toEqual([...p.guardSkins.unlocked,maple.id])
  expect(decode(JSON.stringify(q))).toEqual(q)
 })
 test('rejects malformed legacy colours and missing current wardrobes',()=>{
  const p=fullSquad()
  for(const data of [{skin:2},{skin:-1},{skin:'1'},{skin:1.5},{skin:4},{skins:null},{skins:[0]},
   {skins:[4]},{skins:['1']},{skins:[1.5]},{skins:[1],skin:2}]){
   expect(()=>decode(JSON.stringify({...p,v:5,skins:[1],skin:0,...data}))).toThrow()
  }
  expect(()=>decode(JSON.stringify({...p,guardSkins:undefined}))).toThrow()
  expect(decode(JSON.stringify({...p,skin:2,skins:[2]}))).toEqual(p)
 })
})

describe('greenhouse',()=>{
 const indices=crops.map((_,i)=>i)
 test('every seed has a unique price, plant and harvest, with no instant fertilizer loop',()=>{
  expect(crops.length).toBeGreaterThanOrEqual(20)
  expect(crops.slice(0,3).map(c=>c.name)).toEqual(['星莓','幻晶蕨','朝露花'])
  for(const field of ['seedCost','name','art'] as const){
   expect(new Set(crops.map(c=>c[field])).size).toBe(crops.length)
  }
  const yields=indices.map(i=>cropDrops(i))
  expect(new Set(yields.map(drops=>JSON.stringify(drops))).size).toBe(crops.length)
  expect(new Set(yields.flat().map(d=>d.resource))).toEqual(new Set(Object.keys(cropResources)))
  for(const [i,crop] of crops.entries()){
   expect(new Set(yields[i].map(d=>d.resource)).size).toBe(yields[i].length)
   for(const n of [crop.seedCost,crop.time,...yields[i].map(d=>d.amount)]){
    expect(Number.isSafeInteger(n)&&n>0).toBe(true)
   }
   if(crop.resource==='coins'){
    expect(crop.amount).toBeGreaterThan(crop.seedCost)
    expect(crop.amount+Math.ceil(crop.amount/4)-crop.seedCost).toBeLessThan(goods[2].price)
   }
  }
 })

 test.each(indices)('crop %i charges once, saves offline and deposits only its advertised rewards',i=>{
  const p=fresh(),crop=crops[i],time=9000
  p.coins=crop.seedCost-1
  const before=structuredClone(p)
  expect(tendPlots(p,{type:'sow',crop:i},time)).toEqual([])
  expect(p).toEqual(before)
  p.coins++
  expect(tendPlots(p,{type:'sow',crop:i},time)).toEqual([0])
  expect(p.coins).toBe(0)
  const q=decode(JSON.stringify(p))
  expect(q.plots).toEqual([{crop:i,time},null,null])
  expect(tendPlots(q,{type:'sow',crop:0,slot:0},time)).toEqual([])
  const expected=fresh()
  expected.coins=0
  for(const {resource,amount} of crop.extra?[crop,crop.extra]:[crop]){
   if(resource==='coins'||resource==='gems'||resource==='prismStones')expected[resource]+=amount
   else if(resource==='sproutCore'||resource==='elementCore'||resource==='mithrilGear')expected.parts[resource]+=amount
   else expected.bag[goods.findIndex(g=>g.effect===resource)]+=amount
  }
  expected.harvest=1
  expected.xp=harvestXp
  const ripe=time+cropSeconds(q,i)*1000
  expect(tendPlots(q,{type:'harvest'},ripe)).toEqual([0])
  expect(tendPlots(q,{type:'harvest'},ripe)).toEqual([])
  expect(q).toEqual(expected)
  expect(decode(JSON.stringify(q))).toEqual(expected)
 })

 test('batch costs count affordable empty beds in slot order, ignoring occupied beds',()=>{
  const p=fresh(),index=crops.length-1,{seedCost}=crops[index]
  p.gems=60
  buyPlotExpansion(p,3)
  grow(p,1,0,0)
  p.coins=3*seedCost-1
  expect(previewSowing(p,index)).toEqual({empty:5,count:2,cost:2*seedCost,missing:0})
  expect(tendPlots(p,{type:'sow',crop:index},1)).toEqual([0,2])
  expect(p.plots[1]).toEqual({crop:0,time:0})
  expect(p.coins).toBe(seedCost-1)
  expect(previewSowing(p,index)).toEqual({empty:3,count:0,cost:0,missing:1})
  const before=structuredClone(p)
  expect(tendPlots(p,{type:'sow',crop:index,slot:4},1)).toEqual([])
  expect(tendPlots(p,{type:'sow',crop:index},1)).toEqual([])
  expect(p).toEqual(before)
 })

 test('invalid balances and planting requests cannot spend coins or create plants',()=>{
  const p=fresh(),before=structuredClone(p)
  for(const index of [-1,NaN,1.5,crops.length]){
   expect(previewSowing(p,index)).toBeNull()
   expect(tendPlots(p,{type:'sow',crop:index},0)).toEqual([])
  }
  expect(grow(p,0,1,0,true)).toBe(false)
  expect(tendPlots(p,{type:'sow',crop:0},-1)).toEqual([])
  expect(p).toEqual(before)
  for(const coins of [-1,NaN,Infinity,7.5,itemLimit+1]){
   p.coins=coins
   const snapshot=structuredClone(p)
   expect(previewSowing(p,0)).toBeNull()
   expect(grow(p,0,0,0)).toBe(false)
   expect(p).toEqual(snapshot)
  }
 })

 test('a full destination blocks the whole harvest before using fertilizer or changing any inventory',()=>{
  for(const i of indices)for(const drop of cropDrops(i)){
   const p=fresh(),target=cropResources[drop.resource]
   grow(p,0,i,0)
   const full=itemLimit-drop.amount+1
   if('slot' in target)p.bag[target.slot]=full
   else if('part' in target)p.parts[target.part]=full
   else p[target.currency]=full
   const before=structuredClone(p)
   expect(tendPlots(p,{type:'fertilize',slot:0},1)).toEqual([])
   expect(tendPlots(p,{type:'harvest'},86400000)).toEqual([])
   expect(p).toEqual(before)
   if('slot' in target)p.bag[target.slot]--
   else if('part' in target)p.parts[target.part]--
   else p[target.currency]--
   expect(tendPlots(p,{type:'fertilize',slot:0},1)).toEqual([0])
   expect(cropStock(p,drop.resource)).toBe(itemLimit)
   expect(p.bag[2]).toBe(before.bag[2]-1)
  }
 })

 test.each([1,2,3,4,5,6,7])('v%i gardens retain the original three beds, care and balance without buying a row',v=>{
  const p=fullSquad()
  p.plots[1]={crop:1,time:12345,care:{water:true,feed:false,spray:true}}
  const migrated=decode(JSON.stringify({...p,v,gardenLevel:undefined}))
  expect(migrated).toEqual(p)
  expect(migrated.plots).toHaveLength(3)
  expect(previewPlotExpansion(migrated)).toEqual({from:3,to:6,cost:60,missing:25})
 })

 test('expansions charge only gems, keep the original plants and cannot replay a stale offer',()=>{
  const storage=memory(),p=rollover(fullSquad())
  p.gems=180
  tendPlots(p,{type:'sow',crop:1},1000)
  tendPlots(p,{type:'feed',slot:2},1000+cropSeconds(p,1)*600)
  const legacy=JSON.stringify({...p,v:7,gardenLevel:undefined})
  storage.setItem(KEY,legacy)
  const first=load(storage).profile
  expect(grow(first,3,0)).toBe(false)
  expect(buyPlotExpansion(first,6)).toBe(false)
  expect(first).toEqual(p)
  expect(buyPlotExpansion(first,3)).toBe(true)
  expect(first).toEqual({...p,gardenLevel:1,gems:120,plots:[...p.plots,null,null,null]})
  save(first,storage)
  expect(storage.getItem(BACKUP)).toBe(legacy)
  const second=load(storage).profile
  expect(previewPlotExpansion(second)).toEqual({from:6,to:9,cost:120,missing:0})
  expect(buyPlotExpansion(second,3)).toBe(false)
  expect(second).toEqual(first)
  expect(buyPlotExpansion(second,6)).toBe(true)
  expect(second.gems).toBe(0)
  expect(second.plots).toHaveLength(9)
  second.gems=500
  save(second,storage)
  const full=load(storage).profile
  expect(full.gardenLevel).toBe(2)
  expect(maxPlots).toBe(9)
  expect(previewPlotExpansion(full)).toBeNull()
  expect(buyPlotExpansion(full,9)).toBe(false)
  expect(grow(full,9,0)).toBe(false)
  expect(full).toEqual(second)
 })

 test('short or invalid balances never change a bed or spend currency at either tier',()=>{
  const p=fresh()
  for(const cost of [60,120]){
   const count=p.plots.length
   for(const gems of [cost-1,-1,cost+.5,NaN,Infinity,100_000_001]){
    p.gems=gems
    const before=structuredClone(p)
    if(gems===cost-1)expect(previewPlotExpansion(p)?.missing).toBe(1)
    expect(buyPlotExpansion(p,count)).toBe(false)
    expect(p).toEqual(before)
   }
   p.gems=cost
   expect(buyPlotExpansion(p,count)).toBe(true)
   expect(p.gems).toBe(0)
  }
 })

 test('expanded beds support batch sowing, individual care and one offline payout per mature plant',()=>{
  const p=fresh(),storage=memory()
  p.gems=180
  expect(buyPlotExpansion(p,3)).toBe(true)
  expect(tendPlots(p,{type:'sow',crop:1},0)).toEqual([0,1,2,3,4,5])
  expect(buyPlotExpansion(p,6)).toBe(true)
  expect(tendPlots(p,{type:'sow',crop:1},0)).toEqual([6,7,8])
  const seconds=cropSeconds(p,1)
  for(const type of careTools)expect(tendPlots(p,{type,slot:8},seconds*600)).toEqual([8])
  save(p,storage)
  const q=load(storage).profile
  expect(q.plots).toEqual(p.plots)
  expect(tendPlots(q,{type:'harvest'},seconds*700)).toEqual([8])
  expect(q.gems).toBe(2)
  expect(tendPlots(q,{type:'harvest'},seconds*1000)).toEqual([0,1,2,3,4,5,6,7])
  expect(tendPlots(q,{type:'harvest'},seconds*1000)).toEqual([])
  expect([q.gems,q.harvest,q.xp]).toEqual([10,9,9*harvestXp])
  expect(q.plots).toEqual(Array(9).fill(null))
 })

 test('missing tiers, mismatched lengths and corrupt added beds fall back to an intact paid garden',()=>{
  const p=rollover(fullSquad()),storage=memory()
  p.gems=180
  buyPlotExpansion(p,3)
  buyPlotExpansion(p,6)
  grow(p,8,2,1000)
  const raw=save(p,storage)
  storage.setItem(BACKUP,raw)
  for(const data of [
   {gardenLevel:undefined},{gardenLevel:-1},{gardenLevel:1.5},{gardenLevel:3},{gardenLevel:'2'},
   {v:7},{v:7,gardenLevel:undefined},{gardenLevel:0},{plots:undefined},
   ...[0,3,6,8,10].map(n=>({plots:Array(n).fill(null)})),
   {plots:[...p.plots.slice(0,8),{crop:crops.length,time:0}]},
   {plots:[...p.plots.slice(0,8),{crop:0,time:0,care:{feed:true}}]}
  ]){
   const corrupt=JSON.stringify({...p,...data})
   expect(()=>decode(corrupt)).toThrow()
   storage.setItem(KEY,corrupt)
   const restored=load(storage)
   expect(restored.warning).toContain('备份')
   expect(restored.profile).toEqual(p)
  }
 })

 test('the first needs vary across a tray and later needs survive offline time without rerolling',()=>{
  const p=fresh(),start=1_800_000_000_000
  tendPlots(p,{type:'sow',crop:0},start)
  const seconds=cropSeconds(p,0)
  const needs=(slot:number,age:number)=>cropCare(p.plots[slot]!,slot,seconds,start+age).needs
  expect(needs(0,-1)).toEqual([])
  expect(p.plots.flatMap((_,i)=>needs(i,0)).sort()).toEqual([...careTools].sort())
  const initial=needs(0,0)
  expect(needs(0,11000)).toEqual(initial)
  expect(needs(0,25000)).toHaveLength(2)
  const later=needs(0,seconds*600)
  expect(later).toHaveLength(3)
  expect(later[0]).toBe(initial[0])
  const restored=decode(JSON.stringify(p))
  expect(cropCare(restored.plots[0]!,0,seconds,start+seconds*600).needs).toEqual(later)
  expect(tendPlots(restored,{type:later[1],slot:0},start)).toEqual([])
  expect(restored.plots).toEqual(p.plots)
 })

 test('watering advances a thirsty bed once and preserves the exact discounted boundary on reload',()=>{
  const p=fresh(),storage=memory(),start=4000
  p.baseLevels={...p.baseLevels,warehouse:1}
  tendPlots(p,{type:'sow',crop:0},start)
  const seconds=cropSeconds(p,0)
  const slot=p.plots.findIndex((plant,i)=>cropCare(plant!,i,seconds,start).needs.includes('water'))
  expect(tendPlots(p,{type:'water',slot},start)).toEqual([slot])
  save(p,storage)
  const q=load(storage).profile,plant=q.plots[slot]!
  expect(cropProgress(plant,seconds,start).progress).toBeCloseTo(.1)
  expect(cropCare(plant,slot,seconds,start).needs).toEqual([])
  expect(tendPlots(q,{type:'water',slot},start+1)).toEqual([])
  expect(q.plots.filter(b=>b?.care)).toHaveLength(1)
  expect(q.harvest).toBe(0)
  expect(q.bag).toEqual(fresh().bag)
  expect(tendPlots(q,{type:'harvest'},start+seconds*900-1)).toEqual([])
  expect(tendPlots(q,{type:'harvest'},start+seconds*900)).toEqual([slot])
 })

 test.each(indices)('compost boosts crop %i, pests eat its surplus unless sprayed, and only harvest pays out',crop=>{
  const p=fresh(),seconds=cropSeconds(p,crop),now=seconds*600
  p.bag[2]=0
  tendPlots(p,{type:'sow',slot:0,crop},0)
  const state=(q:typeof p)=>cropCare(q.plots[0]!,0,seconds,now)
  const stock=(q:typeof p)=>cropStock(q,crops[crop].resource)
  const before=stock(p),base=crops[crop].amount,extra=Math.ceil(base/4)
  const secondary=crops[crop].extra,initial=secondary&&cropStock(p,secondary.resource)
  expect(tendPlots(p,{type:'feed',slot:0},now)).toEqual([0])
  expect(tendPlots(p,{type:'feed',slot:0},now)).toEqual([])
  expect(state(p)).toMatchObject({progress:.75,infested:true,amount:base})
  const q=decode(JSON.stringify(p))
  expect(tendPlots(q,{type:'spray',slot:0},now)).toEqual([0])
  expect(tendPlots(q,{type:'spray',slot:0},now)).toEqual([])
  expect(state(q)).toMatchObject({progress:.8,infested:false,needs:['water'],amount:base+extra})
  expect(tendPlots(q,{type:'water',slot:0},now)).toEqual([0])
  const saved=decode(JSON.stringify(q))
  expect(state(saved)).toMatchObject({progress:.9,needs:[],amount:base+extra})
  expect([stock(saved),saved.harvest,saved.xp,saved.bag[2]]).toEqual([before,0,0,0])
  expect(tendPlots(p,{type:'harvest'},seconds*850)).toEqual([0])
  expect(stock(p)).toBe(before+base)
  expect(tendPlots(saved,{type:'harvest'},seconds*700-1)).toEqual([])
  expect(tendPlots(saved,{type:'harvest'},seconds*700)).toEqual([0])
  expect(tendPlots(saved,{type:'harvest'},seconds*1000)).toEqual([])
  expect([stock(saved),saved.harvest,saved.xp]).toEqual([before+base+extra,1,harvestXp])
  if(secondary)expect(cropStock(saved,secondary.resource)).toBe(initial!+secondary.amount)
  tendPlots(saved,{type:'sow',slot:0,crop},seconds*1000)
  expect(saved.plots[0]?.care).toBeUndefined()
 })

 test('care is local, cannot harvest ripe crops, and cannot be forged as an arbitrary bonus',()=>{
  const p=fresh(),now=cropSeconds(p,0)*1000
  p.plots[0]={crop:0,time:0}
  const legacy=decode(JSON.stringify(p))
  for(const type of careTools){
   for(const slot of [-1,0,1,3])expect(tendPlots(legacy,{type,slot},now)).toEqual([])
  }
  expect(legacy.plots).toEqual(p.plots)
  expect(legacy.harvest).toBe(0)
  for(const care of [null,{},true,{water:1,feed:false,spray:true},{water:true,feed:true,spray:true,bonus:999}]){
   expect(()=>decode(JSON.stringify({...p,plots:[{...p.plots[0],care},null,null]}))).toThrow()
  }
 })

 test.each(indices)('growth of crop %i uses the discounted time and the same boundary as harvest',crop=>{
  const p=fresh()
  p.baseLevels={...p.baseLevels,warehouse:1}
  const start=1000,seconds=cropSeconds(p,crop),duration=seconds*1000
  expect(seconds).toBeLessThan(crops[crop].time)
  tendPlots(p,{type:'sow',slot:0,crop},start)
  const plant=p.plots[0]!
  expect(cropProgress(plant,seconds,start-1000).progress).toBe(0)
  expect(cropProgress(plant,seconds,start)).toEqual({stage:'seedling',progress:0,remaining:seconds})
  expect(cropProgress(plant,seconds,start+duration/2)).toEqual({stage:'growing',progress:.5,remaining:seconds/2})
  expect(cropProgress(plant,seconds,start+duration-1).remaining).toBe(1)
  expect(tendPlots(p,{type:'harvest'},start+duration-1)).toEqual([])
  expect(cropProgress(plant,seconds,start+duration)).toEqual({stage:'ripe',progress:1,remaining:0})
  expect(tendPlots(p,{type:'harvest'},start+duration)).toEqual([0])
 })

 test('sow fills only empty beds and harvest skips growing plants, even after reloading',()=>{
  const p=fresh(),start=5000
  expect(tendPlots(p,{type:'sow',slot:1,crop:1},start)).toEqual([1])
  expect(tendPlots(p,{type:'sow',crop:0},start+1)).toEqual([0,2])
  expect(tendPlots(p,{type:'sow',crop:2},start+2)).toEqual([])
  expect(p.plots[0]).toEqual(p.plots[2])
  const q=decode(JSON.stringify(p)),now=start+1+cropSeconds(q,0)*1000
  expect(tendPlots(q,{type:'sow',crop:2},now)).toEqual([])
  expect(tendPlots(q,{type:'harvest'},now)).toEqual([0,2])
  expect(q.plots).toEqual([null,{crop:1,time:start},null])
  expect(tendPlots(q,{type:'harvest'},now)).toEqual([])
  expect(q.coins).toBe(p.coins+2*crops[0].amount)
  expect(q.xp).toBe(p.xp+2*harvestXp)
  expect(q.harvest).toBe(2)
  expect(q.bag).toEqual(p.bag)
 })

 test('mixed mature crops grant each reward exactly once without spending fertilizer',()=>{
  const p=fresh(),before=structuredClone(p)
  const planted=crops.slice(0,p.plots.length)
  planted.forEach((_,slot)=>tendPlots(p,{type:'sow',crop:slot,slot},0))
  expect(tendPlots(p,{type:'harvest'},86400000)).toEqual([0,1,2])
  expect(tendPlots(p,{type:'harvest'},86400000)).toEqual([])
  expect(p.plots).toEqual([null,null,null])
  expect(p.coins).toBe(before.coins-planted.reduce((sum,crop)=>sum+crop.seedCost,0)+crops[0].amount)
  expect(p.gems).toBe(before.gems+crops[1].amount)
  expect(p.bag[0]).toBe(before.bag[0]+crops[2].amount)
  expect(p.bag[2]).toBe(before.bag[2])
  expect(p.harvest).toBe(3)
  expect(p.xp).toBe(3*harvestXp)
 })

 test('only an explicit single-bed action can spend fertilizer',()=>{
  const p=fresh()
  p.bag[2]=1
  tendPlots(p,{type:'sow',crop:1},1000)
  expect(tendPlots(p,{type:'harvest'},1001)).toEqual([])
  expect(tendPlots(p,{type:'fertilize',slot:1},1001)).toEqual([1])
  expect(tendPlots(p,{type:'fertilize',slot:1},1001)).toEqual([])
  expect(tendPlots(p,{type:'fertilize',slot:0},1001)).toEqual([])
  expect(p.bag[2]).toBe(0)
  expect(p.plots.map(Boolean)).toEqual([true,false,true])
  expect(p.harvest).toBe(1)
 })
})

describe('supply inventory',()=>{
 test.each([1,2,3,4])('upgrades the three-slot v%i bag without replacing its original stock',v=>{
  const profile=decode(JSON.stringify({...fullSquad(),v,bag:[0,5,17]}))
  expect(profile.v).toBe(SAVE_VERSION)
  expect(profile.bag).toEqual([0,5,17,0,0,0,0,0])
  expect(decode(JSON.stringify(profile))).toEqual(profile)
 })
 test('rejects truncated, oversized and corrupt inventories',()=>{
  const p=fullSquad()
  for(const bag of [[1,2,3],p.bag.slice(0,-1),[...p.bag,0],...[-1,1.5,'1',100000001].map(n=>[...p.bag.slice(0,-1),n])]){
   expect(()=>decode(JSON.stringify({...p,bag}))).toThrow()
  }
  for(const bag of [[1,2],[1,2,3,4],[1,-1,2]])expect(()=>decode(JSON.stringify({...p,v:4,bag}))).toThrow()
 })
 test('each listed price buys exactly one matching item and persists it, even with zero coins left',()=>{
  expect(new Set(goods.map(g=>g.icon)).size).toBe(goods.length)
  expect(new Set(goods.map(g=>g.effect)).size).toBe(goods.length)
  expect(fresh().bag).toEqual([2,1,2,0,0,0,0,0])
  goods.forEach((item,i)=>{
   const p=fresh()
   expect(item.price).toBeGreaterThan(0)
   p.coins=item.price-1
   const before=structuredClone(p)
   expect(buy(p,'item',i)).toBe(false)
   expect(p).toEqual(before)
   p.coins++
   expect(buy(p,'item',i)).toBe(true)
   expect(p.coins).toBe(0)
   expect(decode(JSON.stringify(p)).bag).toEqual(before.bag.map((n,j)=>n+Number(i===j)))
  })
 })
 test('invalid slots and maxed-out stock cannot debit coins',()=>{
  const p=fresh()
  p.bag[3]=100_000_000
  const before=structuredClone(p)
  for(const i of [-1,NaN,1.25,goods.length,3])expect(buy(p,'item',i)).toBe(false)
  expect(p).toEqual(before)
 })
})

describe('season badge collection',()=>{
 const lastDay=new Date(2026,11,31,23,59)
 const nextMonth=new Date(2027,0,1)
 test.each([1,2])('a v%i save keeps its pass, rewards, claims and runs without retroactive badges',v=>{
  const p=rollover(fullSquad(),lastDay)
  settle(p,result)
  p.xp=2000;p.pass=true
  claimPass(p,20);claimBonus(p,19)
  const restored=decode(JSON.stringify({...p,v,seasonAlbum:undefined}))
  expect(restored).toEqual(p)
  expect(claimPass(restored,20)).toBe(false)
  expect(claimBonus(restored,19)).toBe(false)
  expect(settle(restored,result)).toBeNull()
  expect(restored.seasonAlbum).toEqual({})
  expect(claimPass(restored,19)).toBe(true)
  expect(claimBonus(restored,20)).toBe(true)
  expect(settle(restored,{...result,run:'new'})?.badgeXp).toBe(97)
  expect(decode(JSON.stringify(restored))).toEqual(restored)
 })
 test('battle, harvest and task split a single cap crossing without rounding or duplicate credits',()=>{
  const p=rollover(fresh(),lastDay)
  p.xp=1999
  const reward=settle(p,result)!
  expect(reward).toMatchObject({xp:1,badgeXp:96,newBadges:[]})
  expect(p.xp).toBe(2000)
  expect(settle(p,result)).toBeNull()
  expect(grow(p,0,0,0)).toBe(true)
  expect(grow(p,0,0,1)).toBe(false)
  expect(badgeProgress(p).points).toBe(96)
  expect(grow(p,0,0,1800000)).toBe(true)
  const task=tasks(p,0)[0]
  expect(claim(p,0,task.id)).toBe(true)
  expect(claim(p,0,task.id)).toBe(false)
  expect(badgeProgress(p)).toMatchObject({points:129,earned:[],next:{name:'初芽'}})
  const loss={...result,run:'loss',won:false,kills:171}
  expect(settle(p,loss)).toMatchObject({xp:0,badgeXp:171,newBadges:['初芽']})
  const restored=decode(JSON.stringify(p))
  expect(settle(restored,loss)).toBeNull()
  expect(badgeProgress(restored)).toMatchObject({points:300,earned:[{name:'初芽'}],next:{need:1000}})
  expect(restored).toEqual(p)
 })
 test('harvest and task overflow work even when each is the first to reach level 20',()=>{
  const p=rollover(fresh(),lastDay)
  p.xp=1998
  grow(p,0,0,100);grow(p,0,0,101,true)
  expect([p.xp,badgeProgress(p).points]).toEqual([2000,1])
  const q=rollover(fresh(),lastDay)
  q.xp=1980;q.daily[1]=1
  expect(claim(q,0,tasks(q,0)[1].id)).toBe(true)
  expect([q.xp,badgeProgress(q).points]).toEqual([2000,10])
 })
 test('all six badges are automatic, capped and independent of currency, combat and both pass tracks',()=>{
  const p=rollover(fresh(),lastDay),baseline=structuredClone(p)
  p.xp=2000
  const before=stats(p,0)
  const run={...result,kills:13000}
  expect(settle(p,run)).toMatchObject({xp:0,badgeXp:13000,newBadges:['初芽','晨露','流萤','金穗','星芒','森冠']})
  settle(baseline,run)
  expect({...p,xp:0,seasonAlbum:{}}).toEqual({...baseline,xp:0,seasonAlbum:{}})
  expect(p.pass).toBe(false)
  expect(stats(p,0)).toEqual(before)
  expect(badgeProgress(p)).toEqual({points:13000,earned:seasonBadges,next:undefined})
  expect(settle(p,{...result,run:'again'})).toMatchObject({xp:0,badgeXp:0,newBadges:[]})
  const {coins,gems}=p,bag=p.bag.slice()
  for(let tier=1;tier<=20;tier++){
   expect(claimPass(p,tier)).toBe(true)
   expect(claimPass(p,tier)).toBe(false)
   expect(claimBonus(p,tier)).toBe(false)
  }
  p.pass=true
  for(let tier=1;tier<=20;tier++){
   expect(claimBonus(p,tier)).toBe(true)
   expect(claimBonus(p,tier)).toBe(false)
  }
  expect([p.coins-coins,p.gems-gems]).toEqual([2000,100])
  expect(p.bag.map((n,i)=>n-bag[i])).toEqual([7,7,6,0,0,0,0,0])
  expect(claimPass(p,21)).toBe(false)
  expect(claimBonus(p,21)).toBe(false)
  expect(p.seasonAlbum).toEqual({'2026-12':13000})
 })
 test('a new month starts empty while the previous collection and settlement ids survive reload',()=>{
  const p=rollover(fresh(),lastDay)
  p.xp=2000;p.pass=true
  claimPass(p,1);claimBonus(p,1)
  const win={...result,kills:935}
  expect(settle(p,win)?.newBadges).toEqual(['初芽','晨露'])
  const restored=rollover(decode(JSON.stringify(p)),nextMonth)
  expect([restored.season,restored.xp,restored.pass]).toEqual(['2027-01',0,false])
  expect(badgeProgress(restored).points).toBe(0)
  expect(settle(restored,win)).toBeNull()
  expect(claimPass(restored,1)).toBe(false)
  expect(settle(restored,{...win,run:'jan'})).toMatchObject({xp:1000,badgeXp:0})
  expect(claimPass(restored,1)).toBe(true)
  expect(claimBonus(restored,1)).toBe(false)
  expect(settle(restored,{...win,run:'jan2',kills:1235})).toMatchObject({xp:1000,badgeXp:300,newBadges:['初芽']})
  rollover(restored,new Date(2027,0,2))
  expect(badgeProgress(restored,'2026-12').earned).toHaveLength(2)
  expect(badgeProgress(restored).earned).toHaveLength(1)
  expect(decode(JSON.stringify(restored)).seasonAlbum).toEqual({'2026-12':1000,'2027-01':300})
 })
 test('invalid album entries fail import and never displace the backup',()=>{
  const s=memory(),p=rollover(fresh())
  p.xp=2000;p.seasonAlbum[p.season]=12999
  save(p,s)
  expect(settle(p,result)).toMatchObject({badgeXp:1,newBadges:['森冠']})
  save(p,s)
  const valid=s.getItem(KEY)!,backup=s.getItem(BACKUP)!
  for(const seasonAlbum of [null,[],{'2026-13':1},{'2026-00':5},{'2026-1':1},{'2026-12':-1},{'2026-12':1.5},{'2026-12':13001},{'2026-12':'1'}]){
   expect(()=>decode(JSON.stringify({...p,seasonAlbum}))).toThrow()
  }
  p.seasonAlbum[p.season]=13001
  expect(()=>save(p,s)).toThrow()
  expect(s.getItem(KEY)).toBe(valid)
  expect(s.getItem(BACKUP)).toBe(backup)
  s.setItem(KEY,JSON.stringify(p))
  expect(badgeProgress(load(s).profile).points).toBe(12999)
 })
})

describe('storage conflicts',()=>{
 test('a stale tab cannot rotate or overwrite the newer save',async()=>{
  const {openProfile,SaveConflict}=await import('../src/game/profile')
  const s=memory(),a=openProfile(s),b=openProfile(s)
  a.profile.coins+=100;a.write(a.profile)
  a.profile.coins+=10;a.write(a.profile)
  const previous=s.getItem(BACKUP)
  b.profile.gems+=10
  expect(()=>b.write(b.profile)).toThrow(SaveConflict)
  expect(s.getItem(BACKUP)).toBe(previous)
  expect(load(s).profile.coins).toBe(530)
 })
 test('a failed quota write can retry without losing the valid record',async()=>{
  const {openProfile}=await import('../src/game/profile')
  const s=memory(),a=openProfile(s)
  a.write(a.profile)
  const set=s.setItem
  s.setItem=(key,value)=>{if(key===KEY)throw Error('quota');set(key,value)}
  a.profile.coins++
  expect(()=>a.write(a.profile)).toThrow('quota')
  expect(load(s).profile.coins).toBe(420)
  s.setItem=set;a.write(a.profile)
  expect(load(s).profile.coins).toBe(421)
 })
})

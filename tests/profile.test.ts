import {describe,expect,test} from 'vitest'
import {BACKUP,KEY,save,load,decode,rollover,settle,claim,claimBonus,claimPass,fresh,equip,buy,grow,tasks,stats,upgrade} from '../src/game/profile'
import {campaign} from '../src/game/levels'
const result={run:'abc',won:true,level:campaign[0],wave:5,hp:5,escaped:0,time:62,kills:32,seen:[1,4,67],placed:7}
function memory(){
 const data=new Map<string,string>()
 return {getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v)}} as unknown as Storage
}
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
 test('recovery uses a known-good backup and rejects malformed imports',()=>{
 const s=memory(),p=rollover(fresh())
 save(p,s);p.coins+=100;save(p,s)
 expect(load(s).profile.coins).toBe(520)
 s.setItem(KEY,'not json')
 expect(load(s).profile.coins).toBe(420)
 expect(load(s).warning).toContain('备份')
 save(p,s);expect(decode(s.getItem(BACKUP)!).coins).toBe(420)
 expect(()=>decode('{}')).toThrow()
 expect(decode(JSON.stringify({v:1,stars:p.stars,levels:p.levels})).v).toBe(2)
 for(const data of [{levels:[1]},{team:[0,0,0,0,0,0]},{seen:[500]},{coins:-10},{v:6},{settings:{}},{bag:[1,2,'3']},{records:{abc:'bad'}},{plots:[null,null,{}]}])expect(()=>decode(JSON.stringify({...p,...data}))).toThrow()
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
 expect(buy(p,'skin',1)).toBe(true);expect(buy(p,'skin',1)).toBe(false)
 expect(buy(p,'item',1)).toBe(true);expect(buy(p,'item',1)).toBe(false)
 p.coins=10000;for(let i=0;i<11;i++)upgrade(p,7)
 expect(p.levels[7]).toBe(10);expect(upgrade(p,7)).toBe(false)
 })
 test('offline crops mature exactly once, fertilizer cannot be reused',()=>{
 const p=fresh()
 expect(grow(p,0,0,1000)).toBe(true)
 expect(grow(p,0,0,1800999)).toBe(false)
 expect(grow(p,0,0,1801000)).toBe(true)
 expect(p.coins).toBe(428);expect(p.harvest).toBe(1)
 grow(p,0,1,1801000);grow(p,0,1,1801001,true)
 expect(p.bag[2]).toBe(1);expect(p.gems).toBe(36)
 expect(p.harvest).toBe(2)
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

import {describe,expect,test} from 'vitest'
import {Battle} from '../src/game/battle'
import {eventDefinitions,guards} from '../src/game/content'
import {evolutions,pathsFor} from '../src/game/evolution'
import {campaign,makeLevel} from '../src/game/levels'
import {decode,fresh,settle,stats,upgrade,type Profile} from '../src/game/profile'
import {appearanceFor,buyGuardSkin,equipGuardSkin,guardColors,guardSkins,motifNames,skinForGuard,skinsFor,validGuardSkins} from '../src/game/skins'

const reload=(p:Profile)=>decode(JSON.stringify(p))
const [first,veteran,legend]=skinsFor(0)
const [original,maple,moon,dusk]=guardColors

function swatch(hex:string){
 const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
 const max=Math.max(r,g,b),range=max-Math.min(r,g,b)
 const hue=60*(max===r?(g-b)/range:max===g?2+(b-r)/range:4+(r-g)/range)
 const linear=(v:number)=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4
 return {hue,luminance:.2126*linear(r)+.7152*linear(g)+.0722*linear(b)}
}
function hueGap(a:number,b:number){
 const delta=Math.abs(a-b)
 return Math.min(delta,360-delta)
}

describe('guard wardrobe',()=>{
 test('all regular and festival guards have independent designs and permanent IDs',()=>{
  expect(guardSkins).toHaveLength(guards.length*6)
  expect(new Set(guardSkins.map(s=>s.id)).size).toBe(guardSkins.length)
  expect(new Set(guardSkins.map(s=>s.name)).size).toBe(guardSkins.length)
  guards.forEach((_,id)=>{
   const skins=skinsFor(id)
   const keys=['recruit','veteran','legend','festival','astral','mecha']
   expect(skins.map(s=>s.id)).toEqual(keys.map(key=>'guard-'+id+'-'+key))
   expect(skins.map(s=>s.rarity)).toEqual(['稀有','史诗','传说','稀有','史诗','传说'])
   expect(skins.map(s=>s.level)).toEqual([1,3,1,2,5,8])
   expect(skins.map(s=>s.price)).toEqual([0,0,25,0,0,0])
   expect(skins.slice(3).map(s=>s.motif)).toEqual(['festival','astral','mecha'])
   expect(new Set(skins.map(s=>s.motif)).size).toBe(6)
   expect(new Set(skins.map(s=>s.colors.join())).size).toBe(6)
   for(const skin of skins){
    expect(motifNames[skin.motif]).toBeTruthy()
    expect(skinForGuard(id,skin.id)).toBe(skin)
    expect(skinForGuard((id+1)%guards.length,skin.id)).toBeUndefined()
    expect(new Set(skin.colors).size).toBe(3)
    expect(skin.colors.every(hex=>/^#[0-9a-f]{6}$/i.test(hex))).toBe(true)
    expect(skin.name.length).toBeGreaterThan(1)
   }
  })
  expect(skinsFor(-1)).toEqual([])
 })
 test.each(['festival','astral','mecha'])('%s has an individual colour ramp for every guard',motif=>{
  const series=guardSkins.filter(s=>s.motif===motif)
  expect(new Set(series.map(s=>s.colors.join())).size).toBe(guards.length)
 })
 test('each guard has six distinct fabric hues, including festival silk beside petals and fire',()=>{
  for(const [id,guard] of guards.entries()){
   const skins=skinsFor(id)
   for(const [i,skin] of skins.entries()){
    const base=swatch(skin.colors[1])
    for(const other of skins.slice(0,i)){
     const gap=hueGap(base.hue,swatch(other.colors[1]).hue)
     const warmPair=skin.motif==='festival'&&(other.motif==='blossom'||other.motif==='ember')
     expect(gap,`${guard.name} · ${skin.name} / ${other.name}`).toBeGreaterThanOrEqual(warmPair?45:30)
    }
   }
  }
 })
 test('festival trim contrasts with its silk in both hue and luminance',()=>{
  for(const skin of guardSkins.filter(s=>s.motif==='festival')){
   const [,base,trim]=skin.colors.map(swatch)
   expect(hueGap(base.hue,trim.hue),skin.name).toBeGreaterThanOrEqual(80)
   expect((trim.luminance+.05)/(base.luminance+.05),skin.name).toBeGreaterThanOrEqual(3)
  }
 })
 test('each themed design unlocks at its level for regular and festival guards',()=>{
  const p=fresh()
  p.coins=100000
  for(const [i,event] of eventDefinitions.entries()){
   const b=new Battle(makeLevel('event',i),p)
   expect(settle(p,{...b.result(),won:true})?.unlocked,event.name).toBe(true)
  }
  const gems=p.gems
  for(const [id,guard] of guards.entries()){
   if(!p.levels[id])expect(upgrade(p,id),guard.name).toBe(true)
   for(const skin of skinsFor(id).slice(3)){
    while(p.levels[id]<skin.level-1)expect(upgrade(p,id),skin.name).toBe(true)
    expect(p.guardSkins.unlocked).not.toContain(skin.id)
    expect(equipGuardSkin(p,id,skin.id)).toBe(false)
    expect(buyGuardSkin(p,id,skin.id)).toBe(false)
    expect(upgrade(p,id)).toBe(true)
    expect(equipGuardSkin(p,id,skin.id),skin.name).toBe(true)
    expect(equipGuardSkin(p,(id+1)%guards.length,skin.id)).toBe(false)
   }
  }
  expect(p.gems).toBe(gems)
  expect(p.guardSkins.unlocked).toHaveLength(guards.length*5)
  expect(reload(p).guardSkins).toEqual(p.guardSkins)
 })
 test('older wardrobes receive earned themes once without replacing purchased equipment',()=>{
  const p=fresh()
  expect(buyGuardSkin(p,0,legend.id)).toBe(true)
  expect(equipGuardSkin(p,0,legend.id)).toBe(true)
  p.levels.splice(0,4,8,5,2,1)
  const q=reload(p)
  for(const [id,level] of p.levels.entries()){
   for(const s of skinsFor(id)){
    const owned=s.price?s===legend:level>=s.level
    expect(q.guardSkins.unlocked.includes(s.id),s.name).toBe(owned)
   }
  }
  expect(q.guardSkins.equipped).toEqual(p.guardSkins.equipped)
  expect(q.gems).toBe(p.gems)
  expect(reload(q).guardSkins).toEqual(q.guardSkins)
 })
 test('a new profile has recruitment rewards, no equipped skins and independent arrays',()=>{
  const p=fresh()
  expect(p.guardSkins.unlocked).toEqual(p.team.map(i=>skinsFor(i)[0].id))
  expect(p.guardSkins.equipped).toEqual(guards.map(()=>null))
  expect(equipGuardSkin(p,0,first.id)).toBe(true)
  expect(fresh().guardSkins.equipped[0]).toBeNull()
  expect(reload(p).guardSkins).toEqual(p.guardSkins)
 })
 test('recruitment and level three grant the right skins once without spending gems',()=>{
  const p=fresh(),[rare,epic,paid]=skinsFor(6)
  expect(buyGuardSkin(p,6,paid.id)).toBe(false)
  expect(equipGuardSkin(p,6,rare.id)).toBe(false)
  expect(upgrade(p,6)).toBe(true)
  expect(equipGuardSkin(p,6,rare.id)).toBe(true)
  expect(buyGuardSkin(p,6,epic.id)).toBe(false)
  p.coins=700
  expect(upgrade(p,6)).toBe(true)
  expect(equipGuardSkin(p,6,epic.id)).toBe(false)
  expect(upgrade(p,6)).toBe(true)
  expect(equipGuardSkin(p,6,epic.id)).toBe(true)
  upgrade(p,6)
  expect(p.guardSkins.unlocked.filter(s=>s===epic.id)).toHaveLength(1)
  expect(p.gems).toBe(fresh().gems)
  expect(reload(p).guardSkins).toEqual(p.guardSkins)
 })
 test.each(eventDefinitions.map((e,i)=>[e.id,i,e.guard] as const))('%s grants an exclusive design with the guard',(_,i,id)=>{
  const p=fresh(),skin=skinsFor(id)[0]
  expect(upgrade(p,id)).toBe(false)
  expect(equipGuardSkin(p,id,skin.id)).toBe(false)
  const b=new Battle(makeLevel('event',i),p)
  expect(settle(p,{...b.result(),won:true})?.unlocked).toBe(true)
  expect(equipGuardSkin(p,id,skin.id)).toBe(true)
  expect(reload(p).guardSkins.equipped[id]).toBe(skin.id)
 })
 test('purchase is one-time, exact price works, and equipment is an independent choice',()=>{
  const p=fresh()
  p.gems=legend.price-1
  const before=structuredClone(p)
  expect(buyGuardSkin(p,0,legend.id)).toBe(false)
  expect(equipGuardSkin(p,0,legend.id)).toBe(false)
  expect(p).toEqual(before)
  p.gems=legend.price
  expect(buyGuardSkin(p,0,legend.id)).toBe(true)
  expect(p.gems).toBe(0)
  expect(p.guardSkins.equipped[0]).toBeNull()
  p.gems=100
  expect(buyGuardSkin(p,0,legend.id)).toBe(false)
  expect(p.gems).toBe(100)
  expect(equipGuardSkin(p,0,legend.id)).toBe(true)
  expect(equipGuardSkin(p,1,skinsFor(1)[0].id)).toBe(true)
  const q=reload(p)
  expect(q.guardSkins).toEqual(p.guardSkins)
  expect(equipGuardSkin(q,0,null)).toBe(true)
  expect(q.guardSkins.equipped.slice(0,2)).toEqual([null,skinsFor(1)[0].id])
  expect(equipGuardSkin(reload(q),0,legend.id)).toBe(true)
 })
 test('invalid IDs, foreign designs and non-purchasable items do not mutate the profile',()=>{
  const p=fresh(),before=structuredClone(p)
  for(const id of [-1,1.5,20,NaN,1,6]){
   expect(equipGuardSkin(p,id,first.id)).toBe(false)
   expect(buyGuardSkin(p,id,legend.id)).toBe(false)
  }
  for(const key of ['','invalid','constructor','__proto__',veteran.id]){
   expect(buyGuardSkin(p,0,key)).toBe(false)
   expect(equipGuardSkin(p,0,key)).toBe(false)
  }
  expect(buyGuardSkin(p,0,first.id)).toBe(false)
  expect(p).toEqual(before)
 })
 test('colours unlock once, but preview, equipment and reset are scoped to the chosen guard',()=>{
  const p=fresh()
  p.gems=maple.price+moon.price
  const before=structuredClone(p)
  for(const color of guardColors){
   expect(appearanceFor(0,color.id)).toBe(color)
   expect(appearanceFor(1,color.id)).toBe(color)
  }
  expect(appearanceFor(1,first.id)).toBeUndefined()
  expect(appearanceFor(0,first.id)).toBe(first)
  expect(appearanceFor(0,null)).toBe(original)
  expect(appearanceFor(0,'unknown')).toBeUndefined()
  expect(p).toEqual(before)
  expect(buyGuardSkin(p,0,maple.id)).toBe(true)
  expect(p.guardSkins.equipped).toEqual(before.guardSkins.equipped)
  expect(buyGuardSkin(p,1,maple.id)).toBe(false)
  expect(equipGuardSkin(p,1,maple.id)).toBe(true)
  expect(buyGuardSkin(p,0,moon.id)).toBe(true)
  expect(equipGuardSkin(p,0,moon.id)).toBe(true)
  expect(p.gems).toBe(0)
  p.team.reverse()
  const q=reload(p)
  expect(q.guardSkins.equipped).toEqual([moon.id,maple.id,...before.guardSkins.equipped.slice(2)])
  expect(equipGuardSkin(q,0,first.id)).toBe(true)
  expect(q.guardSkins.equipped.slice(0,2)).toEqual([first.id,maple.id])
  expect(equipGuardSkin(q,1,null)).toBe(true)
  expect(reload(q).guardSkins.equipped.slice(0,2)).toEqual([first.id,null])
  expect(equipGuardSkin(q,1,moon.id)).toBe(true)
  expect(fresh().guardSkins.unlocked).not.toContain(moon.id)
 })
 test('colour purchases and equipment reject invalid guards, locked choices and insufficient funds',()=>{
  const p=fresh(),before=structuredClone(p)
  for(const id of [-1,1.5,NaN,guards.length]){
   expect(appearanceFor(id,maple.id)).toBeUndefined()
   expect(buyGuardSkin(p,id,maple.id)).toBe(false)
   expect(equipGuardSkin(p,id,null)).toBe(false)
  }
  expect(appearanceFor(6,maple.id)).toBe(maple)
  expect(buyGuardSkin(p,6,maple.id)).toBe(false)
  expect(equipGuardSkin(p,6,null)).toBe(false)
  expect(equipGuardSkin(p,0,dusk.id)).toBe(false)
  expect(p).toEqual(before)
  p.gems=maple.price-1
  expect(buyGuardSkin(p,0,maple.id)).toBe(false)
  expect(p.gems).toBe(maple.price-1)
  p.gems++
  expect(buyGuardSkin(p,0,maple.id)).toBe(true)
  expect(equipGuardSkin(p,6,maple.id)).toBe(false)
  expect(upgrade(p,6)).toBe(true)
  expect(p.guardSkins.equipped[6]).toBeNull()
  expect(equipGuardSkin(p,6,maple.id)).toBe(true)
  expect(reload(p).guardSkins.equipped[6]).toBe(maple.id)
 })
 test('a full wardrobe can retain every design and colour at once',()=>{
  const p=fresh()
  p.levels.fill(10)
  p.gems=1000
  const q=reload(p)
  for(const skin of guardSkins.filter(s=>s.price))expect(buyGuardSkin(q,skin.guard,skin.id)).toBe(true)
  for(const color of [maple,moon,dusk])expect(buyGuardSkin(q,0,color.id)).toBe(true)
  for(const [id] of guards.entries())expect(equipGuardSkin(q,id,guardColors[id%4].id)).toBe(true)
  expect(q.guardSkins.unlocked).toHaveLength(guardSkins.length+3)
  expect(reload(q).guardSkins).toEqual(q.guardSkins)
 })
 test.each([1,2,3,4,5])('a v%i save without the wardrobe retains purchased colours and earned rewards',v=>{
  const p=fresh()
  p.levels[0]=3
  const raw=JSON.stringify({...p,v,skins:[2,3],skin:2,guardSkins:undefined})
  const q=decode(raw)
  expect(q.guardSkins.equipped).toEqual(q.levels.map(lv=>lv?moon.id:null))
  expect(q.guardSkins.unlocked).toEqual(expect.arrayContaining([moon.id,dusk.id]))
  expect(q.guardSkins.unlocked).not.toContain(maple.id)
  expect(q.guardSkins.unlocked).toContain(veteran.id)
  expect(q.guardSkins.unlocked).not.toContain(legend.id)
  expect(equipGuardSkin(q,0,veteran.id)).toBe(true)
  expect(equipGuardSkin(q,0,null)).toBe(true)
  expect(reload(q).guardSkins.equipped.slice(0,2)).toEqual([null,moon.id])
  expect(q.gems).toBe(p.gems)
 })
 test('legacy 12-guard saves receive slots for all festival guards',()=>{
  const p=fresh()
  const q=decode(JSON.stringify({v:1,stars:p.stars,levels:p.levels.slice(0,12)}))
  expect(q.guardSkins).toEqual(p.guardSkins)
 })
 test('import rejects invalid ownership, duplicate IDs, wrong slots and truncated inventories',()=>{
  const p=fresh()
  const {equipped,unlocked}=p.guardSkins
  const state=(ids:unknown[],slots:unknown[]=equipped)=>({unlocked:ids,equipped:slots})
  for(const guardSkins of [null,{},[],state(['missing']),state([1]),state([veteran.id]),
   state([skinsFor(6)[0].id]),state([...unlocked,first.id]),state(unlocked,[]),
   state([null]),state([maple.id,maple.id]),state(unlocked,[maple.id,...equipped.slice(1)]),
   state([maple.id],equipped.map((s,i)=>i===6?maple.id:s)),
   state(unlocked,[legend.id,...equipped.slice(1)]),state(unlocked,[skinsFor(1)[0].id,...equipped.slice(1)])]){
   expect(()=>decode(JSON.stringify({...p,guardSkins}))).toThrow()
  }
  expect(validGuardSkins(p)).toBe(true)
 })
 test('changing appearance never changes battle stats, upgrade costs, or branch charges',()=>{
  const plain=fresh(),dressed=fresh()
  expect(equipGuardSkin(dressed,0,first.id)).toBe(true)
  expect(buyGuardSkin(dressed,1,maple.id)).toBe(true)
  expect(equipGuardSkin(dressed,1,maple.id)).toBe(true)
  for(const path of pathsFor(0)){
   const snapshots=[plain,dressed].map(p=>{
    const b=new Battle(campaign[0],p)
    const u=b.at(1,0)!
    expect(b.evolve(u,path)).toBe('')
    b.start()
    b.advance(5)
    return [stats(p,0),b.energy,b.hp,b.kills,b.evolutionCost(path),u.evolution,u.atk,u.casts,
     b.enemies.map(e=>[e.hp,e.x,e.y])]
   })
   expect(snapshots[1],evolutions[path].name).toEqual(snapshots[0])
  }
 })
})

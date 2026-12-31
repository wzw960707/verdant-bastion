import {describe,test,expect} from 'vitest'
import {makeLevel,calendar,campaign,waveFor} from '../src/game/levels'
import {BOARD_ROWS,behaviors,eventDefinitions,guards,monsterFor,monsters,counters,react,goals,terrains,weathers,mods} from '../src/game/content'
import {cellAt} from '../src/art/render'
import {L,T,CW,CH,worldX,worldY} from '../src/art/scene'
describe('procedural world',()=>{
 test('differentiates fourteen roles and all 300 configurations',()=>{
 expect(new Set(guards.map(g=>g.role)).size).toBe(14)
 expect(new Set(monsters.map(m=>m.name)).size).toBe(300)
 expect(monsters.filter(m=>m.boss)).toHaveLength(60)
 expect(behaviors).toHaveLength(16)
 for(const m of monsters){
 expect(m.hp*m.atk*m.speed).toBeGreaterThan(0)
 expect(m.el).toBeLessThan(5)
 expect(monsters[m.id]).toBe(m)
 }
 })
 test('all 48 maps have valid waves, objectives and an actual final boss',()=>{
 const units=campaign.flatMap(l=>l.waves.flat())
 const species=new Set(units.map(s=>s.id))
 console.log('campaign:',units.length,'spawns,',species.size,'unique enemy configurations')
 expect(campaign).toHaveLength(48)
 expect(new Set(campaign.map(l=>l.name)).size).toBe(48)
 expect(units.length).toBeGreaterThan(3000)
 expect([...species].filter(i=>i<240)).toHaveLength(240)
 expect(units.every(s=>s.row>=0&&s.row<5&&s.at>=0&&monsters[s.id])).toBe(true)
 for(const l of campaign){
 expect(l.waves).toHaveLength(l.index<5?10:15)
 expect(l.waves.every(w=>w.length>0)).toBe(true)
 expect(l.waves.slice(0,-1).flat().some(s=>monsters[s.id].boss)).toBe(false)
 expect(l.waves.at(-1)?.some(s=>s.id===l.boss)).toBe(true)
 expect(l.waves.every(w=>w.every((s,i)=>!i||s.at>=w[i-1].at))).toBe(true)
 expect(goals[l.goal]&&terrains[l.terrain]&&weathers[l.weather]&&mods[l.mod]).toBeTruthy()
 expect(new Set(l.tiles).size).toBe(l.terrain?6:0)
 expect(l.tiles.every(t=>t>=0&&t<45&&t!==20)).toBe(true)
 }
 })
 test('each campaign map has two denser 20-wave challenges on the same battlefield',()=>{
  const keys=new Set<string>()
  for(const base of campaign){
   let previous=base
   for(const mode of ['elite','abyss'] as const){
    const l=makeLevel(mode,base.index)
    const {index,name,chapter,weather,terrain,tiles,mod,boss,goal}=base
    expect(l).toMatchObject({mode,index,name,chapter,weather,terrain,tiles,mod,boss,goal,key:mode+'-'+index})
    keys.add(l.key)
    expect(l.waves).toHaveLength(20)
    expect(l.waves.flat().filter(s=>monsters[s.id].boss)).toEqual([expect.objectContaining({id:boss})])
    expect(l.waves[19].some(s=>s.id===boss)).toBe(true)
    expect(l.waves.every(w=>w.every((s,i)=>s.row>=0&&s.row<5&&s.at>=0&&(!i||s.at>=w[i-1].at)))).toBe(true)
    expect(l.waves[19]).toEqual(waveFor(l,19))
    expect(l.waves.flat().length).toBeGreaterThan(previous.waves.flat().length)
    expect(l.scale).toBeGreaterThan(previous.scale)
    previous=l
   }
  }
  expect(keys.size).toBe(96)
 })
 test.each([2027,2028])('generates an entire year including leap days (%i)',y=>{
 const levels=Array.from({length:calendar(new Date(y,11,31)).ordinal},(_,i)=>makeLevel('daily',0,new Date(y,0,i+1)))
 expect(levels.length).toBe(y===2027?365:366)
 for(const key of ['key','seed','day','waves'] as const)expect(new Set(levels.map(l=>JSON.stringify(l[key]))).size).toBe(levels.length)
 expect(new Set(levels.map(l=>l.boss)).size).toBe(60)
 for(let i=1;i<levels.length;i++){
 const a=levels[i-1],b=levels[i]
 expect([a.mod!==b.mod,a.terrain!==b.terrain,a.weather!==b.weather,a.boss!==b.boss].every(Boolean)).toBe(true)
 expect(b.waves.flat().every(s=>s.id>=0&&s.id<300&&s.row<5&&s.row>=0)).toBe(true)
 }
 })
 test('local calendar, weekly and season events have stable boundaries',()=>{
 const d=(n:number,h=0)=>new Date(2026,11,n,h)
 expect(makeLevel('daily',0,d(26))).toEqual(makeLevel('daily',0,d(26,23)))
 expect(makeLevel('daily',0,d(26)).key).not.toBe(makeLevel('daily',0,d(27)).key)
 expect(makeLevel('weekly',0,d(21)).waves).toEqual(makeLevel('weekly',0,d(27)).waves)
 expect(makeLevel('weekly',0,d(27)).key).not.toBe(makeLevel('weekly',0,d(28)).key)
 expect(makeLevel('season',0,d(31)).key).not.toBe(makeLevel('season',0,d(32)).key)
 })
 const endlessLevels=[makeLevel('endless'),...eventDefinitions.map(e=>makeLevel('endless',e.id))]
 test.each(endlessLevels)('$key rolls a legal boss lane every fifth wave',level=>{
  const lanes=new Set<number>()
  for(let n=0;n<300;n++){
   const bosses=waveFor(level,n).filter(s=>monsterFor(s.id).boss)
   expect(bosses).toHaveLength((n+1)%5===0?1:0)
   if(!bosses.length)continue
   const [boss]=bosses
   if(n===4)expect(boss.id).toBe(level.boss)
   lanes.add(boss.row)
  }
  expect(lanes).toEqual(new Set(Array.from({length:BOARD_ROWS},(_,i)=>i)))
 })
 test.each(endlessLevels)('$key increases headcount and density even after boss waves',level=>{
  let count=0,meanGap=Infinity
  for(let n=0;n<300;n++){
   const wave=waveFor(level,n),last=wave.at(-1)!.at
   expect(wave.length).toBeGreaterThan(count)
   expect(wave[0].at).toBe(0)
   expect(last).toBeLessThanOrEqual(16)
   expect(wave.every((s,i)=>Number.isFinite(s.at)&&s.at>=0&&(!i||s.at>=wave[i-1].at))).toBe(true)
   const gap=last/(wave.length-1)
   expect(gap).toBeGreaterThan(0)
   expect(gap).toBeLessThan(meanGap)
   count=wave.length
   meanGap=gap
  }
  expect(level.waves).toHaveLength(1)
 })
 test('canvas targeting includes the top and left edges and excludes the bottom and right edges',()=>{
  const right=L+9*CW,bottom=T+5*CH
  expect(cellAt(L,T)).toEqual({col:0,row:0})
  expect(cellAt(right-.01,bottom-.01)).toEqual({col:8,row:4})
  for(const [x,y] of [[L-.01,T],[L,T-.01],[right,T],[L,bottom],[worldX(9.4),worldY(2)]]){
   expect(cellAt(x,y)).toBeNull()
  }
 })
 test('elements, combos and canvas coordinates are internally consistent',()=>{
 for(let i=0;i<5;i++){
 expect(counters(i,(i+1)%5)).toBe(1.8)
 expect(counters((i+1)%5,i)).toBe(.3)
 expect(counters((i+1)%5,i,.55)).toBe(.55)
 for(const offset of [0,2,3])expect(counters(i,(i+offset)%5)).toBe(1)
 for(let j=0;j<5;j++)expect(react(i,j)).toBe(react(j,i))
 for(let j=0;j<9;j++)expect(cellAt(worldX(j+.5),worldY(i))).toEqual({row:i,col:j})
 }
 expect(cellAt(0,0)).toBe(null)
 })
})


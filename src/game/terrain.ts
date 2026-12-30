import {terrainBonuses,type Bonuses} from './relics'
import type {WorldRun} from './worldRun'
import type {Build} from './boons'
import {BOARD_COLS,BOARD_ROWS,guards,isBoardCell,monsterFor,rng} from './content'
import type {Battle,Enemy,Unit} from './battle'
import type {Level} from './levels'
import {react,recipes} from './reactions'

export const stones = {
 wind:{name:'风眼',element:5,color:'#91ffe5',hint:'烬引烈焰风暴，霜引极寒风暴'},
 rock:{name:'岩石',element:6,color:'#ffda88',hint:'无法部署 · 同线邻格的烬守卫可引发熔岩'},
 ruins:{name:'暗影遗迹',element:7,color:'#ebb0ff',hint:'烬引虚空爆燃'}
} as const
type StoneKind=keyof typeof stones
type Cell={col:number;row:number}
export type Stone=Cell & {kind:StoneKind;readyAt:number}
export const changes = {
 bog:{name:'沼泽',hint:'守卫行动减慢 20%，生命领域可抵消。地面敌军减速 48%',color:'#b3ef98'},
 spring:{name:'资源泉',hint:'部署守卫后每秒额外产出 3 灵露',color:'#ffdf71'},
 vent:{name:'熔岩裂缝',hint:'裂缝喷发，地面敌军每秒受到 22 点伤害',color:'#ff9166'},
 frost:{name:'冰霜',hint:'寒冰蔓延，地面敌军减速 48%',color:'#abedff'},
 storm:{name:'风暴能量',hint:'守卫行动加快 25%，免受雷暴减速',color:'#dfbbff'},
 gate:{name:'传送门',hint:'把首名地面精英送回两格，掘机免疫',color:'#8decff'}
} as const
const enhancedHints:Record<Change['kind'],string>={
 bog:'守卫行动加快 30%，地面敌军减速 48%',
 spring:'部署守卫后每秒额外产出 9 灵露',
 vent:'地面敌军每秒受到 82 点伤害',
 frost:'地面敌军减速 48%，每秒受到 40 点伤害',
 storm:'守卫行动加快 75%，免受雷暴减速',
 gate:'传送首名地面精英并附加 210 点穿透伤害，掘机免疫'
}
const byChapter=['bog','spring','vent','frost','storm','gate'] as const
export type Change = Cell & {kind:keyof typeof changes;spent:boolean}
export const activationTime=6
export const secondsToChange=(elapsed:number)=>Math.max(0,Math.ceil(activationTime-elapsed-1e-9))
export const tunnelIn=6.5,tunnelOut=4.5
export const position=(p:Cell)=>(p.row+1)+' 行 '+(p.col+1)+' 列'
const onCell=(c:Cell,col:number,row:number)=>c.col===col&&c.row===row

export class Terrain {
 readonly stones:Stone[]=[]
 change?:Change
 readonly tunnels=new Map<number,number>()
 charge?:{uid:number;factor:number;until:number}
 private nextBolt=7
 private readonly weatherRoll:()=>number
 private readonly plots:Cell[]=[]
 readonly meteorAllowed:boolean
 get tunnelHint(){return this.meteorAllowed?'星雨命中任一洞口即可封闭':'本关禁用星雨，注意后排'}
 get stoneCooldown(){return (this.stacks.glyph?2:4)*terrainBonuses('rock',this.bonuses).stoneCooldownMultiplier}
 get changeHint(){
  const kind=this.change?.kind
  return kind?(this.stacks[kind]?enhancedHints[kind]:changes[kind].hint):''
 }
 constructor(level:Level,private readonly stacks:Build['stacks'],private readonly bonuses:Bonuses={},private readonly world?:WorldRun){
  this.meteorAllowed=level.goal!==3
  // Keep weather and map rolls independent of reinforcements and wave gifts.
  this.weatherRoll=rng(level.seed^0x76c1)
  if(world){
   for(const {element,col,row} of world.cells.values()){
    if(element==='rock'||element==='ruins'||element==='storm')
     this.stones.push({kind:element==='storm'?'wind':element,col,row,readyAt:0})
   }
   return
  }
  const roll=rng(level.seed^0x59ad)
  const opening=level.mode==='story'&&level.index===0
  const available=(col:number,row:number)=>{
   const tile=row*BOARD_COLS+col
   return !level.tiles.includes(tile)&&tile!==20&&!this.stoneAt(col,row)
  }
  // A first-game fire fox on the wind eye demonstrates a reaction even
  // before the first manual deployment. Leave the outer lanes free to try.
  if(opening)this.stones.push({kind:'wind',col:2,row:1,readyAt:0},{kind:'rock',col:2,row:0,readyAt:0},{kind:'ruins',col:2,row:4,readyAt:0})
  else for(const kind of ['wind','rock','ruins'] as const){
   const start=Math.floor(roll()*BOARD_ROWS)
   for(let i=0;i<BOARD_ROWS;i++){
    const row=(start+i)%BOARD_ROWS
    if(this.stones.some(s=>s.row===row))continue
    const col=[2,1,3].find(col=>available(col,row))!
    this.stones.push({kind,col,row,readyAt:0})
    break
   }
  }
  // Festival objectives already own the changing ground. Preserve their routes.
  if(level.mode==='event')return
  const kind=byChapter[level.chapter]
  const rear=kind==='bog'||kind==='spring'||kind==='storm'
  const start=Math.floor(roll()*BOARD_ROWS)
  for(let i=0;i<BOARD_ROWS;i++){
   const row=(start+i)%BOARD_ROWS
   const col=(rear?[1,2,3,0]:[5,6,4,7,8]).find(col=>available(col,row)&&!(kind==='gate'&&col>6))
   if(col!==undefined)this.plots.push({col,row})
  }
  this.change={kind,...this.plots[0],spent:false}
 }

 stoneAt(col:number,row:number){return this.stones.find(s=>onCell(s,col,row))}
 adjacentRock(col:number,row:number){
  return this.stones.find(s=>s.kind==='rock'&&s.row===row&&Math.abs(s.col-col)===1)
 }
 describe(col:number,row:number,waveTime:number,id?:number){
  const s=this.stoneAt(col,row)
  const nearby=!s&&this.adjacentRock(col,row)
  const rockHint=nearby?'邻近岩石'+(id!==undefined&&guards[id].el===2?' · '+recipes.lava.name:''):''
  if(this.world){
   const site=this.world.describe(col,row)
   return rockHint&&this.world.tile(col,row)?site+' · '+rockHint:site
  }
  if(this.tunnels.has(row)&&(col===Math.floor(tunnelIn)||col===Math.floor(tunnelOut)))return '地下通道 · '+this.tunnelHint
  if(s){
   const info=stones[s.kind]
   const match=id===undefined||s.kind==='rock'?undefined:react(info.element,guards[id].el)
   return info.name+' · '+(match&&match!=='relay'&&match!=='shock'?recipes[match].name:info.hint)
  }
  if(this.change&&onCell(this.change,col,row)){
   const info=changes[this.change.kind]
   const delay=secondsToChange(waveTime)
   return info.name+' · '+(this.change.spent?'本波已用':delay>0?delay+' 秒后生效':this.changeHint)
  }
  return rockHint
 }
 nextWave(wave:number){
  this.tunnels.clear()
  if(this.change)this.change={kind:this.change.kind,...this.plots[wave%this.plots.length],spent:false}
 }
 activeAt(b:Battle,x:number,row:number){
  if(this.world){
   const tile=this.world.tile(x,row)
   if(tile?.element==='storm')return 'storm'
   if(tile?.element==='resource')return 'spring'
  }
  const c=this.change
  return c&&!c.spent&&b.waveTime+1e-9>=activationTime&&onCell(c,Math.floor(x),row)?c.kind:undefined
 }
 rate(b:Battle){
  const c=this.change
  const count=this.world?b.units.filter(u=>u.hp>0&&this.activeAt(b,u.x,u.y)==='spring'&&!b.swallowed(u)).length:
   Number(!!(c?.kind==='spring'&&this.activeAt(b,c.col,c.row)&&b.at(c.col,c.row)))
  return count*(3+6*b.build.stacks.spring+(this.bonuses.springDew??0))
 }
 speed(b:Battle,u:Unit){
  const kind=this.activeAt(b,u.x,u.y)
  const factor=this.charge?.uid===u.uid?this.charge.factor:1
  if(kind==='storm')return (1.25+.5*b.build.stacks.storm)*Math.max(1,factor)
  if(kind==='bog'&&b.build.stacks.bog)return 1.3*factor
  return kind==='bog'&&!b.fields.covers('life',u)?.8*factor:factor
 }

 strike(b:Battle,u:Unit,e:Enemy){
  if(u.tree||u.hp<=0||!b.units.includes(u))return
  // Rocks are impassable for guards. Keep their reaction and cooldown on
  // the rock itself, with an occupied wind eye or ruin taking priority.
  const col=Math.floor(u.x)
  const stone=this.stoneAt(col,u.y)??this.adjacentRock(col,u.y)
  if(!stone||stone.readyAt>b.time+1e-9)return
  const id=react(stones[stone.kind].element,guards[u.id].el)
  if(id&&id!=='relay'&&id!=='shock'&&b.fields.trigger(b,id,u,e))stone.readyAt=b.time+this.stoneCooldown
 }

 cross(b:Battle,e:Enemy,dt:number){
  if(this.world)return this.world.cross(b,e,dt)
  const m=monsterFor(e.id)
  if(m.family===10&&!e.shifted&&e.x<=4.9){
   e.shifted=true
   if(!b.build.stacks.seal&&!this.tunnels.has(e.y)){
    this.tunnels.set(e.y,b.time+7)
    b.fx('tunnel',tunnelIn,e.y,4)
   }
  }
  if(m.family===3||e.hidden)return
  if(e.root<=0&&!m.boss&&m.family!==10&&this.tunnels.has(e.y)&&Math.abs(e.x-tunnelIn)<.25){
   e.x=tunnelOut
   this.tunnels.delete(e.y)
   b.fx('tunnel',e.x,e.y,4)
  }
  const ground=this.activeAt(b,e.x,e.y)
  if(ground==='gate'&&m.rank===2&&m.family!==10&&this.change){
   this.change.spent=true
   e.x=Math.min(9.4,e.x+2)
   b.fx('tunnel',e.x,e.y,1)
   if(b.build.stacks.gate||this.bonuses.gateDamage)b.hurt(e,210*b.build.stacks.gate+(this.bonuses.gateDamage??0),1,true)
  }
  if(ground==='bog'||ground==='frost')e.slow=Math.max(e.slow,.5)
  if(ground==='vent')b.hurt(e,(22+60*b.build.stacks.vent+(this.bonuses.ventDamage??0))*dt,2)
  if(ground==='frost')b.hurt(e,(40*b.build.stacks.frost+(this.bonuses.frostDamage??0))*dt,3)
 }

 seal(col:number,row:number){
  if(!isBoardCell(col,row)||Math.min(Math.abs(col+.5-tunnelIn),Math.abs(col+.5-tunnelOut))>1)return
  for(const lane of this.tunnels.keys())if(Math.abs(lane-row)<=1)this.tunnels.delete(lane)
 }

 tick(b:Battle){
  for(const [row,end] of this.tunnels)if(b.time+1e-9>=end)this.tunnels.delete(row)
  if(b.level.weather!==4)return
  const charge=this.charge
  if(charge&&(b.time+1e-9>=charge.until||!b.units.some(u=>u.uid===charge.uid&&u.hp>0)))this.charge=undefined
  if(b.time+1e-9<this.nextBolt)return
  this.nextBolt+=7
  const front=b.enemies.filter(e=>e.hp>0).sort((a,z)=>a.x-z.x)[0]
  if(front){b.fx('rain',front.x,front.y,4);b.hurt(front,120*(1+b.build.stacks.conductor),4)}
  const candidates=b.units.filter(u=>u.hp>0&&!u.tree)
  if(!candidates.length)return
  const u=candidates[Math.floor(this.weatherRoll()*candidates.length)]
  const positive=this.weatherRoll()<.5||b.build.stacks.conductor||this.activeAt(b,u.x,u.y)==='storm'
  this.charge={uid:u.uid,factor:positive?1.35:.8,until:b.time+4}
  b.fx('charge',u.x,u.y,positive?4:3)
 }
}

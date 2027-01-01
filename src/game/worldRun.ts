import type {Battle,Enemy} from './battle'
import {BOARD_COLS,monsterFor} from './content'
import type {Expedition} from './levels'
import {recipes} from './reactions'
import {stones} from './terrain'
import {crossPortal,objectiveStatus,pathsForWave,tileEffects,tileElements,withinTimeLimit,type WorldTile} from './worlds'

const col=(cell:number)=>cell%BOARD_COLS
const row=(cell:number)=>Math.floor(cell/BOARD_COLS)
const center=(cell:number)=>col(cell)+.5
type Route={path:number[];step:number;offset:number}
const length=(a:number,b:number)=>Math.max(1,Math.abs(col(a)-col(b)))

// Route cursors, spent portals and objective counters live for one attempt.
// Map definitions are shared by previews, retries and both difficulties.
export class WorldRun{
 readonly cells=new Map<number,WorldTile>()
 readonly portals=new Set<number>()
 readonly breachedTiles=new Set<number>()
 readonly kills=new Map<number,number>()
 private readonly routes=new WeakMap<Enemy,Route>()
 paths:number[][]
 spent=0
 peakGuards=0
 clearedWaves=0
 escortHp:number
 constructor(readonly stage:Expedition){
  for(const tile of stage.map.tiles)this.cells.set(tile.id,tile)
  this.paths=pathsForWave(stage.map,0)
  this.escortHp=stage.objective.kind==='escort'?stage.objective.hp:0
 }
 nextWave(n:number){
  this.paths=pathsForWave(this.stage.map,n)
  this.portals.clear()
 }
 get convoy(){
  const goal=this.stage.objective
  if(goal.kind!=='escort')return
  const id=goal.path[Math.min(this.clearedWaves,goal.path.length-1)]
  return {id,x:center(id),y:row(id),name:goal.unit,hp:this.escortHp,max:goal.hp}
 }
 tile(x:number,y:number){
  if(x>=0&&x<BOARD_COLS)return this.cells.get(y*BOARD_COLS+Math.floor(x))
 }
 describe(x:number,y:number){
  const cell=this.tile(x,y)
  if(!cell)return '浮岛间隙 · 无法部署'
  const goal=this.stage.objective
  const protectedCell=goal.kind==='protect'&&goal.tiles.includes(cell.id)
  const hint={normal:'',energy:'守卫伤害 +45%',rock:stones.rock.hint,lava:'地面敌军每秒受伤 22',
   frost:'地面敌军减速 48%',storm:'行动加快 25%，附加风元素',portal:this.portals.has(cell.id)?'本波已用':'每波首次踏入回退两格',
   resource:'驻守每秒 +3 灵露',ruins:'烬触发虚空爆燃'}[cell.element]
  return [protectedCell?'需要守护':'',tileElements[cell.element].name,hint,cell.height?'高台射程 +1':''].filter(Boolean).join(' · ')
 }
 register(e:Enemy,parent?:Enemy){
  if(monsterFor(e.id).family===3)return
  const inherited=parent&&this.routes.get(parent)
  if(inherited){
   this.routes.set(e,{...inherited})
   e.x=parent.x;e.y=parent.y
   return
  }
  const path=this.paths[e.y]
  const route={path,step:0,offset:0}
  this.routes.set(e,route)
  if(e.x<8.5){
   const delta=8.5-e.x
   e.x=8.5
   this.move(e,delta)
  }
 }
 // Position advances along edges, including vertical turns and two-cell
 // bridges. Combat uses the nearest lane, while rendering interpolates turns.
 move(e:Enemy,amount:number){
  const r=this.routes.get(e)
  if(!r){e.x-=amount;return}
  const {path}=r
  // Retreating again before re-entry must still obey the route's 9.7 limit.
  // Otherwise repeated Sphinx casts can carry it permanently out of range.
  if(e.x>8.5)amount-=e.x-8.5
  r.offset+=amount
  while(r.offset<0&&r.step>0){
   r.step--
   r.offset+=length(path[r.step],path[r.step+1])
  }
  while(r.step<path.length-1){
   const span=length(path[r.step],path[r.step+1])
   if(r.offset<span)break
   r.offset-=span
   r.step++
  }
  const a=path[r.step],b=path[r.step+1]
  if(r.offset<0||b===undefined){
   e.x=Math.min(9.7,center(a)-r.offset)
   e.y=row(a);e.displayRow=undefined
   if(r.offset<0)r.offset=0
  }else{
   const t=r.offset/length(a,b)
   e.x=center(a)+(col(b)-col(a))*t
   e.displayRow=row(a)+(row(b)-row(a))*t
   e.y=row(t<.5?a:b)
  }
 }
 // Check the destination immediately, without applying terrain or escort
 // damage twice when an enemy moves during this step.
 checkProtection(b:Battle,e:Enemy){
  const goal=this.stage.objective
  if(goal.kind!=='protect')return false
  const tile=this.tile(e.x,e.y)
  if(!tile||!goal.tiles.includes(tile.id))return false
  this.breachedTiles.add(tile.id)
  return b.checkDefeat()
 }
 cross(b:Battle,e:Enemy,dt:number){
  if(this.checkProtection(b,e))return
  const tile=this.tile(e.x,e.y)
  if(!tile)return
  const goal=this.stage.objective
  const r=this.routes.get(e)
  if(!r||e.hidden)return
  if(goal.kind==='escort'&&this.convoy?.id===tile.id){
   this.escortHp=Math.max(0,this.escortHp-e.attack*dt)
   if(!this.escortHp){b.checkDefeat();return}
  }
  if(tile.element==='portal'){
   const exit=crossPortal(tile,r.path,this.portals)
   if(exit!==undefined){
    r.step=r.path.indexOf(exit);r.offset=0
    e.x=center(exit);e.y=row(exit);e.displayRow=undefined
    b.fx('tunnel',e.x,e.y,1)
    b.hurt(e,(b.bonuses.gateDamage??0)+210*b.build.stacks.gate,1,true)
   }
  }else if(tile.element==='frost'){
   e.slow=Math.max(e.slow,.5)
   const frost=(b.bonuses.frostDamage??0)+40*b.build.stacks.frost
   if(frost)b.hurt(e,frost*dt,3)
  }else if(tile.element==='lava'){
   b.hurt(e,(tileEffects(tile).groundDps+(b.bonuses.ventDamage??0)+60*b.build.stacks.vent)*dt,2)
  }
 }
 status(b:Battle,finished=false){
  const lost=b.phase==='lost'||b.hp<=0
  return objectiveStatus(this.stage.objective,{outcome:lost?'lost':finished?'won':'playing',seconds:b.time,
   spent:this.spent,peakGuards:this.peakGuards,breachedTiles:this.breachedTiles,kills:this.kills,
   reactions:b.fields.counts,clearedWaves:this.clearedWaves,escortHp:this.escortHp})
 }
 progress(b:Battle){
  const goal=this.stage.objective
  switch(goal.kind){
   case 'defend':return ''
   case 'timed': {
    const left=Math.max(0,Math.ceil(goal.seconds-b.time-1e-9))
    if(!goal.bonusStar)return '限时清敌 · 剩余 '+left+' 秒'
    return withinTimeLimit(goal,b.time)?'限时星 · 剩余 '+left+' 秒':'限时星未达成 · 继续清敌可通关'
   }
   case 'escort': {
    const legs=Math.min(this.clearedWaves,goal.path.length-1)
    return goal.unit+' '+Math.ceil(this.escortHp)+' / '+goal.hp+' · 路段 '+legs+' / '+(goal.path.length-1)
   }
   case 'resources':return '消耗灵露 '+this.spent+' / '+goal.limit+' · 回收不抵扣'
   case 'guards':return '同时在场 '+b.units.length+' / '+goal.limit
   case 'protect':return '守护标记格 · 敌人踏入即失败'
   case 'reaction':return recipes[goal.reaction].name+' '+(b.fields.counts.get(goal.reaction)??0)+' / '+goal.count
   case 'kill':return '指定击破 '+(this.kills.get(goal.enemyId)??0)+' / '+goal.count
   case 'rush':return '王座 '+goal.bosses.filter(id=>this.kills.has(id)).length+' / '+goal.bosses.length
  }
 }
}

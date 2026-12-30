import type {Battle,Unit} from './battle'
import {BOARD_COLS,guards,isBoardCell,matchup,rng,type EventId} from './content'
import type {Cell} from './festival'
import {hasElementPressure,type Level} from './levels'

export const warningSeconds=3,firstWarning=3,disasterInterval=12
// The first five stages and standalone modes keep their existing balance.
export const standardAffinity={offThemePercent:50,weak:.55} as const
export const campaignAffinity={offThemePercent:35,weak:matchup.weak} as const
const drain=18,poisonSeconds=3,slowSeconds=3,freezeSeconds=2,scorchSeconds=3
export const poisonDps=10,scorchDps=9

// The footprint is captured once at warning time. Never follow a moving
// guard or choose a new target between the warning and the impact.
const hazards={
 fog:{name:'沼泽毒雾',color:'#c3f57a',damage:12,area:'十字五格',effect:`中毒 ${poisonSeconds} 秒，每秒失去 ${poisonDps} 生命`},
 surge:{name:'潮汐浪涌',color:'#62f5ea',damage:22,area:'整条战线',effect:`行动减慢 50%，持续 ${slowSeconds} 秒`},
 lava:{name:'熔岩喷发',color:'#ff995c',damage:26,area:'同线相邻三格',effect:`灼烧 ${scorchSeconds} 秒，每秒失去 ${scorchDps} 生命`},
 frost:{name:'暴雪冰封',color:'#a6ecff',damage:16,area:'同一深度的三条相邻战线各一格',effect:`冰封 ${freezeSeconds} 秒，暂停行动`},
 bolt:{name:'雷暴落雷',color:'#ffdf66',damage:48,area:'至多两个守卫所在格',effect:'瞬间重击'},
 rift:{name:'虚空裂隙',color:'#ecafff',damage:30,area:'中心与斜角四格',effect:`命中后共吸走至多 ${drain} 灵露`}
}
export type DisasterKind=keyof typeof hazards
type Pair=readonly [number,number]
const related:Record<DisasterKind,Pair>={
 fog:[0,2],surge:[1,4],lava:[2,1],frost:[3,2],bolt:[4,0],rift:[4,2]
}
const chapters:DisasterKind[]=['fog','surge','lava','frost','bolt','rift']
const weather:DisasterKind[]=['lava','surge','fog','frost','bolt','rift']
const seasons:DisasterKind[]=['frost','surge','fog','bolt','lava','surge','lava','rift','fog','bolt','frost','rift']
const festivals:Record<EventId,{kind:DisasterKind;name:string;elements:Pair}>={
 'spring-festival':{kind:'lava',name:'年兽焰火',elements:[2,1]},
 'dragon-boat':{kind:'surge',name:'逆江狂澜',elements:[1,0]},
 'moon-tide':{kind:'rift',name:'月蚀裂隙',elements:[4,3]},
 halloween:{kind:'fog',name:'幽林毒雾',elements:[2,1]},
 'ice-festival':{kind:'frost',name:'极夜冰封',elements:[3,2]},
 'pool-party':{kind:'surge',name:'泳池巨浪',elements:[1,4]},
 'firefly-festival':{kind:'bolt',name:'星轨落雷',elements:[4,3]},
 'harvest-night':{kind:'fog',name:'枯穗毒雾',elements:[0,4]}
}

export function themeFor(level:Level){
 const event=level.event?festivals[level.event]:undefined
 // Season modifiers are keyed by calendar month in makeLevel.
 const kind=level.world?(['fog','lava','frost','bolt','surge','rift'] as const)[level.chapter]:event?.kind??(level.mode==='season'?seasons[level.mod]:
  level.mode==='daily'||level.mode==='weekly'?weather[level.weather]:
  level.mode==='endless'?'rift':chapters[level.chapter])
 const rule=hazards[kind]
 const affinity=hasElementPressure(level)?campaignAffinity:standardAffinity
 return {...rule,...affinity,kind,name:event?.name??rule.name,elements:event?.elements??related[kind]}
}
export type Theme=ReturnType<typeof themeFor>

type Warning={cells:Cell[];at:number}
type Impact=Warning & {hits:number}
export const impactSeconds=1.2

export class Disaster {
 readonly theme:Theme
 private readonly roll:()=>number
 private next=firstWarning
 warning?:Warning
 impact?:Impact

 constructor(level:Level){
  this.theme=themeFor(level)
  this.roll=rng(level.seed^0xad71)
 }
 matches(id:number){return this.theme.elements.includes(guards[id].el)}
 targets(col:number,row:number){
  return this.warning?.cells.some(c=>c.col===col&&c.row===row)??false
 }
 reset(){
  this.warning=this.impact=undefined
  this.next=firstWarning
 }
 private footprint(targets:Unit[]){
  const take=()=>targets.splice(Math.floor(this.roll()*targets.length),1)[0]
  const u=take(),col=Math.floor(u.x),row=u.y
  const cells:Cell[]=[{col,row}]
  const add=(x:number,y:number)=>{if(isBoardCell(x,y))cells.push({col:x,row:y})}
  switch(this.theme.kind){
   case 'surge':return Array.from({length:BOARD_COLS},(_,col)=>({col,row}))
   case 'bolt':
    if(targets.length){
     const second=take()
     add(Math.floor(second.x),second.y)
    }
    break
   case 'fog':add(col-1,row);add(col+1,row);add(col,row-1);add(col,row+1);break
   case 'lava':add(col-1,row);add(col+1,row);break
   case 'frost':add(col,row-1);add(col,row+1);break
   case 'rift':for(const dx of [-1,1])for(const dy of [-1,1])add(col+dx,row+dy)
  }
  return cells
 }
 tick(b:Battle){
  if(b.breakTime>0)return
  const now=b.waveTime+1e-9
  if(this.impact&&now>=this.impact.at+impactSeconds)this.impact=undefined
  if(!this.warning){
   if(now<this.next)return
   const targets=b.units.filter(u=>!u.tree&&u.hp>0)
   if(!targets.length)return
   const cells=this.footprint(targets)
   this.warning={cells,at:b.waveTime+warningSeconds}
   this.next=b.waveTime+disasterInterval
   b.fx('warning',cells[0].col+.5,cells[0].row)
   return
  }
  if(now<this.warning.at)return
  const {kind,damage}=this.theme
  let hits=0
  for(const {col,row} of this.warning.cells){
   const u=b.at(col,row)
   if(!u||u.tree)continue
   hits++
   b.damageUnit(u,damage)
   if(u.hp<=0)continue
   if(kind==='fog')u.poison=Math.max(u.poison,poisonSeconds)
   if(kind==='surge')u.jam=Math.max(u.jam,slowSeconds)
   if(kind==='lava')u.scorch=scorchSeconds
   if(kind==='frost')u.frozen=freezeSeconds
  }
  if(hits&&kind==='rift')b.energy=Math.max(0,b.energy-drain)
  this.impact={...this.warning,hits}
  this.warning=undefined
 }
}

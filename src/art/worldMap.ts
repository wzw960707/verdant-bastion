import type {Battle,Enemy} from '../game/battle'
import {bossPartAt} from '../game/bosses'
import {BOARD_COLS,clamp} from '../game/content'
import type {TileElement} from '../game/worlds'
import type {BoardView} from './board'
import {iconCanvas,type IconName} from './items'
import {painter,type Ink} from './paint'

const markers:Record<Exclude<TileElement,'normal'>,[IconName,string]>={
 rock:['rock','#eabe65'],storm:['wind','#99ffe1'],ruins:['ruins','#edc0ff'],
 resource:['dew','#ffde6c'],portal:['gate','#92ecff'],energy:['bolt','#f9c3ff'],
 lava:['fire','#ff925c'],frost:['frost','#a1edff']
}

export function worldGround(c:Ink,b:Battle,view:BoardView){
 const run=b.world
 if(!run)return
 const {map}=run.stage
 const {box,line,dot,shade}=painter(c)
 const {cw,ch}=view
 const point=(id:number)=>view.point(id%BOARD_COLS+.5,Math.floor(id/BOARD_COLS))
 c.save()
 if(map.kind==='islands'){
  for(const col of [3,6])for(let y=0;y<5;y++){
   const p=view.point(col+.5,y)
   box(p.x-cw/2,p.y-ch/2,cw,ch,0,shade(p.y-ch/2,p.y+ch/2,'#12435b','#27667b','#144860'))
  }
  for(const [a,z] of map.bridges){
   const start=point(a),end=point(z)
   const d='M'+start.x+' '+start.y+'L'+end.x+' '+end.y
   line(d,'#4c3333',57)
   c.setLineDash([16,4])
   line(d,'#d9af6f',46)
   c.setLineDash([])
  }
 }else if(map.kind==='hex'){
  for(const {center,ring} of map.modules){
   const p=point(center)
   for(const n of ring){
    const q=point(n)
    line('M'+p.x+' '+p.y+'L'+q.x+' '+q.y,'#c7ff9d52',6)
   }
   dot(p.x,p.y,19,'#245c4370','#dbff927d',4)
  }
 }
 // Trace the actual paths. Dash direction points toward the tree.
 for(const path of run.paths){
  const d=path.map((id,i)=>{const {x,y}=point(id);return (i?'L':'M')+x+' '+y}).join('')
  line(d,'#10373347',11)
  c.setLineDash([10,18])
  c.lineDashOffset=-b.waveTime*19
  line(d,'#fff6b17a',4)
  c.setLineDash([])
 }
 for(const tile of map.tiles){
  const {x,y}=point(tile.id),kind=tile.element
  if(tile.height){
   const chevron='M'+(x-cw*.4)+' '+(y+ch*.37)+'l10 -10 10 10m-20 -10l10 -10 10 10'
   line(chevron,'#164634',8);line(chevron,'#fff2b1',4)
  }
  if(kind==='normal')continue
  const [icon,color]=markers[kind]
  const spent=run.portals.has(tile.id)
  box(x-cw/2+4,y-ch/2+4,cw-8,ch-8,18,spent?'#16304175':color+'44',color,3)
  if(!b.terrain.stoneAt(tile.col,tile.row)){
   const r=Math.min(34,cw*.3)
   dot(x,y,r,'#133433cf',color,3)
   c.drawImage(iconCanvas(icon),x-r,y-r,r*2,r*2)
   if(spent)line('M'+(x-r)+' '+(y+r)+'l'+2*r+' '+(-2*r),'#e6d9be',6)
  }
 }
 const boss=b.boss?.encounter
 if(boss)for(const tile of map.tiles){
  if(!boss.blocksPlacement(tile.col,tile.row))continue
  const {x,y}=point(tile.id)
  box(x-cw/2+3,y-ch/2+3,cw-6,ch-6,12,'#301d2fd9','#ffa458',3)
  line('M'+(x-24)+' '+(y-44)+'l28 33 -19 18 36 36','#fba454',6)
 }
 c.restore()
}

export function worldMarkers(c:Ink,b:Battle,view:BoardView){
 const run=b.world
 if(!run)return
 const {box,dot}=painter(c),goal=run.stage.objective
 if(goal.kind==='protect')for(const id of goal.tiles){
  const {x,y}=view.point(id%BOARD_COLS+.5,Math.floor(id/BOARD_COLS))
  box(x-view.cw/2+6,y-view.ch/2+6,view.cw-12,view.ch-12,14,'','#fff7a4',6)
  dot(x-27,y-27,23,'#144032','#ffc861',3)
  c.drawImage(iconCanvas('shield'),x-49,y-49,44,44)
 }
 const cart=run.convoy
 if(cart){
  const {x,y}=view.point(cart.x,cart.y)
  dot(x,y,35,'#143d3a','#ffe29b',4)
  c.drawImage(iconCanvas('boat'),x-35,y-35,70,70)
  box(x-37,y+32,74,12,5,'#2c2033')
  box(x-34,y+35,68*cart.hp/cart.max,6,3,'#ffe168')
 }
}

// The artwork, focus ring and hit test use this same transform. Keep all
// three weak points reachable at the outer lanes on a narrow portrait board.
export function bossFrame(e:Enemy,view:BoardView){
 const center=view.point(e.x,e.displayRow??e.y)
 const size=Math.min(196,view.cw*1.7)
 return {left:clamp(center.x-size/2,0,view.width-size),
  top:clamp(center.y-size*.69,view.portrait?12:view.top-6,view.bottom-size*.82),size}
}
export function bossTarget(e:Enemy,view:BoardView,x:number,y:number){
 if(!e.encounter)return
 const frame=bossFrame(e,view)
 return bossPartAt(e.encounter,(x-frame.left)*160/frame.size,(y-frame.top)*160/frame.size)
}

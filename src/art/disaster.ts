import type {Battle} from '../game/battle'
import {clamp,guards} from '../game/content'
import {impactSeconds,warningSeconds,type DisasterKind} from '../game/disaster'
import type {BoardView} from './board'
import {painter,tau,type Ink} from './paint'

// Screen-space motifs stay upright on both board orientations. Even with
// particles disabled the marked cells, countdown and hit state remain visible.
function impact(c:Ink,kind:DisasterKind,color:string,p:number,rich:boolean){
 const {move,line,oval,path,star,glow,shade}=painter(c)
 c.globalAlpha=1-p*p
 if(rich)glow(0,0,68,color+'88')
 const t=rich?p:.3
 switch(kind){
  case 'fog':
   for(let i=-2;i<=2;i++){
    const r=14+8*t+4*Math.cos(i*4)
    oval(i*19,24-37*t+8*Math.sin(i*2),r,r,'#578b44a6',color,3)
    oval(i*19-4,18-37*t+8*Math.sin(i*2),6,3,'#ecffbe')
   }
   break
  case 'surge':
   for(let i=0;i<3;i++){
    const d=`M-49 ${34-i*18-32*t}q12 -17 25 0t25 0t25 0t25 0`
    line(d,'#126598ce',14);line(d,color,8);line(d,'#e9ffff',3)
   }
   break
  case 'lava':
   for(let i=-1;i<=1;i++)move(i*25,32,i*.35,()=>{
    path('M0 5Q-20 -7 -9 -37L-2 -27Q6 -44 0 -76Q33 -31 11 -8Z',
     shade(-70,0,'#ff6438','#ef3c17','#ffda51'),'#81232f',3)
    path('M0 2Q-7 -8 2 -38Q13 -9 0 2','#fff799','')
   },1,1.2-.65*t-.2*Math.abs(i))
   break
  case 'frost':
   for(let i=0;i<6;i++)move(0,0,i*tau/6+t,()=>{
    const d='M0 0V-47M-12 -27L0 -37L12 -27'
    line(d,'#25679e',9);line(d,'#e5ffff',5)
   },.8+t*.35)
   break
  case 'bolt':{
   const d='M16 -105L-16 -27H9L-19 38M-11 -37L-37 -55M3 -13L30 0L37 19'
   line(d,'#723477',17);line(d,color,11);line(d,'#fff',5)
   star(-19,38,26*(1-t),'#fff')
   break
  }
  case 'rift':
   move(0,0,.35,()=>{
    path('M0 -55L-22 -5L-9 8L0 56L21 0L8 -10Z','#260e45',color,4)
    for(let i=0;i<3;i++)oval(0,0,47*(1-t)+9,18*(1-t)+5,'',color,3,i*tau/3-t*3)
    star(0,0,17,color,t)
   })
 }
}

export function disasterMarkers(c:Ink,b:Battle,view:BoardView,rich:boolean){
 const {warning,impact:hit,theme}=b.disaster
 const {box,path,line,move,dot}=painter(c)
 const half=view.cw/2,edge=view.ch/2
 c.save()
 c.textAlign='center'
 c.textBaseline='middle'
 for(const u of b.units){
  if(u.tree)continue
  const {x,y}=view.point(u.x,u.y)
  if(u.frozen>0){
   move(x,y,0,()=>{
    path('M-48 5L-31 -36L0 -48L28 -37L48 5L33 33H-33Z','#82ddff77','#deffff',4)
    line('M-31 -36L-17 13L-33 33M28 -37L17 13L33 33M-17 13H17','#ceffffb0',3)
   })
  }
  if(guards[u.id].atk&&!b.disaster.matches(u.id)){
   const cx=x+half-29,cy=y-24
   box(cx-26,cy-13,52,26,8,'#661e2b','#ffac87',2)
   c.fillStyle='#fff8da';c.font='900 19px sans-serif'
   c.fillText(b.attackPercent(u.id)+'%',cx,cy+1,47)
  }
  const status=u.frozen>0?'冻':u.scorch>0?'灼':u.poison>0?'毒':u.jam>0?'缓':''
  if(status){
   const cx=x-half+22,cy=y+4
   const hue=u.frozen>0?'#b0edff':u.scorch>0?'#ffac70':u.poison>0?'#c2ff6a':'#e1bcff'
   dot(cx,cy,16,'#182738',hue,3)
   c.fillStyle=hue;c.font='900 21px sans-serif'
   c.fillText(status,cx,cy+1)
  }
 }
 if(warning){
  const remaining=clamp((warning.at-b.waveTime)/warningSeconds,0,1)
  const pulse=rich?.5+.5*Math.cos(remaining*tau*4):.5
  for(const cell of warning.cells){
   const {x,y}=view.point(cell.col+.5,cell.row)
   move(x,y,0,()=>{
    const w=half-5,h=edge-5
    box(-w,-h,w*2,h*2,12,`rgba(231,45,22,${.09+.13*pulse})`,'#6d1828',7)
    c.setLineDash([12,6])
    box(-w,-h,w*2,h*2,12,'','#ff8358',4)
    c.setLineDash([])
    for(const sign of [-1,1])move(sign*w,0,0,()=>{
     line('M0 -15L-11 0L0 15','#581b31',10)
     line('M0 -15L-11 0L0 15',theme.color,6)
    },sign,1)
    dot(0,-28,19,'#761c24','#411628',3)
    c.beginPath();c.arc(0,-28,18,-tau/4,tau*(remaining-.25))
    c.strokeStyle=theme.color;c.lineWidth=4;c.stroke()
    c.fillStyle='#fff7cf';c.font='900 24px sans-serif'
    c.fillText('!',0,-26)
   })
  }
 }else if(hit){
  const p=clamp((b.waveTime-hit.at)/impactSeconds,0,1)
  for(const cell of hit.cells){
   const {x,y}=view.point(cell.col+.5,cell.row)
   move(x,y,0,()=>impact(c,theme.kind,theme.color,p,rich))
  }
 }
 c.restore()
}

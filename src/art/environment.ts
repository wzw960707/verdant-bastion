import type {Battle} from '../game/battle'
import {clamp} from '../game/content'
import {recipes,type Field} from '../game/reactions'
import {activationTime,changes,stones,tunnelIn,tunnelOut,type Change} from '../game/terrain'
import {painter,tau,type Ink} from './paint'
import {iconCanvas,type IconName} from './items'
import {CW,CH,worldX,worldY,type BoardView} from './board'

export const changeIcon:Record<Change['kind'],IconName>={
 bog:'bog',spring:'dew',vent:'fire',frost:'frost',storm:'bolt',gate:'gate'
}
const rim='#163337'

function drawChange(c:Ink,plot:Change,elapsed:number,t:number,view:BoardView){
 const {move,oval,line,path,dot,shade,star,gem}=painter(c)
 const {col,row,kind,spent}=plot
 const color=changes[kind].color
 const progress=clamp(elapsed/activationTime,0,1)
 const {x,y}=view.point(col+.5,row)
 move(x,y,0,()=>{
  const live=progress===1&&!spent
  if(spent)c.globalAlpha=.42
  const size=live?1:.52+.45*progress
  move(0,3,0,()=>{
   oval(0,0,56,43,shade(-45,43,rim+'a8',color+'55',rim+'9e'),rim+'ba',4)
   if(!live)c.setLineDash([7,8])
   oval(0,0,54,41,'',color,3)
   oval(0,-2,48,35,shade(-37,34,'#101a32a8','#12333333',color+'87'),'#fff8bd99',1.8)
   c.setLineDash([])
   if(kind==='bog'||kind==='spring'){
    for(let i=0;i<3;i++){
     const y=i*15-13
     line(`M-41 ${y}q10 -8 20 0t20 0t20 0t20 0`,color+'bc',3)
    }
    for(let i=0;i<5;i++){
     const x=i*16-32,y=17-((t*17+i*11)%34)
     dot(x,y,4,color+'77','#edffce',1.5);dot(x-1,y-1,1.5,'white')
    }
    for(const side of [-1,1])move(34*side,16,0,()=>{
     if(kind==='bog'){
      path('M-8 3L-14 -13L-3 -4L1 -26L5 -10L12 -19L7 4Z',shade(-26,5,'#ecff9f','#62ac69','#175343'),rim,2)
     }else gem(0,-4,9,['#ffffb4','#ffce49','#dd6132'])
    },side,1)
   }else if(kind==='vent'){
    path('M-49 13L-28 0L-20 -28L0 -9L37 -25L25 4L47 18L4 12L-20 30L-12 11Z','#743739','#491c30',3)
    line('M-47 13L-5 0L-18 -25M-19 28L2 4L33 -20M0 6L42 17',live?'#ffbc4e':color,5)
   }else if(kind==='gate'){
    for(const s of [-1,1])oval(s*11,0,24,34,'#5d3cd670',color,3,s*.45+t)
    for(let i=0;i<6;i++)move(0,0,i*tau/6+t,()=>gem(0,-35,5,['#f1fffc',color,'#7856f1']))
   }else{
    for(let i=0;i<6;i++)move(0,0,i*tau/6+t*.24,()=>{
     if(kind==='frost')line('M0 0V-36M-10 -20L0 -28L10 -20',color,3)
     else line('M0 -39L6 -21H-7L2 -4',color,4)
    },1,.9)
   }
  },size)
  if(!live&&!spent)star(-34,-18,5+progress*7,color,t)
  if(live&&kind==='storm')gem(-38,14,7,['#fffdd7',color,'#733ea3'])
  c.drawImage(iconCanvas(changeIcon[kind]),-24,-24,48,48)
 })
}

// Fields are drawn at the radius used for collision checks, behind all actors.
// Separate motifs keep effects legible even when their colors are similar.
function drawField(c:Ink,f:Field,rich:boolean){
 const {move,oval,star,line,dot,leaf,grad}=painter(c)
 const {color}=recipes[f.id],{radius,duration}=f.bonus
 const t=rich?f.age:0,remaining=1-f.age/duration
 move(worldX(f.x),worldY(f.y),0,()=>{
  const r=CW*radius
  oval(0,0,r,r,grad(0,0,r,color+'12',color+'35',color+'5e'),rim+'78',5)
  c.setLineDash([16,8]);c.lineDashOffset=-t*24
  oval(0,0,r-1,r-1,'',color,3)
  c.setLineDash([])
  c.beginPath();c.arc(0,0,r-8,-tau/4,tau*(remaining-.25))
  c.strokeStyle='#fffde5d4';c.lineWidth=4;c.stroke()
  if(f.id==='void'){
   const radius=r*(.22+remaining*.7)
   oval(0,0,radius,radius,'#66249045','#f1c2ff',4)
   oval(0,0,40,31,'#23102ca6',color,4)
   star(0,0,26+Math.sin(9*t)*6,'#fff',t)
  }
  for(let i=0;i<8;i++){
   const spin=f.id==='void'?-1.6:f.id==='firestorm'?1.9:f.id==='blizzard'?.7:.08
   move(0,0,t*spin+i*tau/8,()=>move(0,-r*.81,0,()=>{
    switch(f.id){
     case 'life':leaf(0,8,29,1.2);line('M-12 -4H4M-4 -12V4','#fcffe5',4);break
     case 'firestorm':line('M-49 28Q-23 -11 35 -3Q12 -1 0 12','#ff7333e8',12);line('M-40 22Q-17 -8 22 -3','#ffe889',5);break
     case 'void':line('M-30 -5L0 9L30 -5',color,6);star(0,11,8);break
     case 'lava':line('M-35 3L-20 10L-4 -10L4 4L23 -2L27 23','#a23b24',9);line('M-35 3L-20 10L-4 -10L4 4L23 -2L27 23','#ffde67',4);break
     case 'frozen':line('M-32 8L-11 -7L0 5L12 -15L33 6','#d8faff',5);star(0,6,14,'#81c8ff',t);break
     case 'current':oval(0,0,35,8,'#156b9a4f',color,3);line('M-20 5L-1 -6L3 3L20 -5','#ffffff',4);break
     case 'blizzard':for(let j=0;j<3;j++)move(0,0,j*tau/6,()=>line('M0 -14V14','#dcffff',4));line('M-63 8Q-38 -2 -16 0',color,4);break
     case 'bio':dot(-8,0,10,'#298469',color,3);line('M-3 4L11 -6L18 6L44 2','#e6ff89',4);break
    }
   }))
  }
 },1,CH/CW)
}

export function environmentGround(c:Ink,b:Battle,t:number,rich:boolean,view:BoardView){
 const {move,oval,path,line,star,shade,gem}=painter(c)
 const {terrain}=b
 c.save()
 c.beginPath();c.rect(view.left,view.top,view.right-view.left,view.bottom-view.top);c.clip()
 for(const s of terrain.stones){
  const color=stones[s.kind].color
  const {x,y}=view.point(s.col+.5,s.row)
  move(x,y,0,()=>{
   const hex='M-54 0L-27 -43H27L54 0L27 43H-27Z'
   path(hex,shade(-43,45,'#588f86','#1a4c55','#162535'),rim,6)
   line('M-48 0L-24 -38H24L48 0','#f9ffdd',3)
   line('M-47 5L-23 37H23L47 5','#102d3f',5)
   path(hex,color+'52',color,3.5)
   oval(0,0,37,35,'#112a39a6','#ffeaaa',2)
   for(const side of [-1,1])gem(43*side,0,7,['#fffac1',color,'#613569'])
   c.drawImage(iconCanvas(s.kind),-31,-31,62,62)
   if(rich)for(const sign of [-1,1])star(44*sign,5*Math.sin(t*2+sign),7,color,t)
  })
 }
 if(terrain.change)drawChange(c,terrain.change,b.waveTime,t,view)
 view.projectGround(c)
 for(const row of terrain.tunnels.keys()){
  const y=worldY(row)+23,x=worldX(tunnelOut)
  move(x,y,0,()=>{
   c.setLineDash([11,10]);c.lineDashOffset=t*30
   line(`M0 0h${(tunnelIn-tunnelOut)*CW}`,'#37243d',8)
   line(`M0 0h${(tunnelIn-tunnelOut)*CW}`,'#ffd9a0',3)
   c.setLineDash([])
   line('M138 -9L124 0L138 9','#ffec9b',6)
   for(const dx of [0,(tunnelIn-tunnelOut)*CW]){
    oval(dx,0,45,21,shade(-21,21,'#151224','#25162d','#7e4433'),'#653537',8)
    for(let i=0;i<9;i++){
     const a=i*tau/9
     oval(dx+44*Math.cos(a),22*Math.sin(a),9,5,shade(-25,25,'#ffdb91','#bf7961','#76433e'),rim,1.7,a+tau/4)
    }
    oval(dx,0,42,18,'','#ffce88',4)
   }
  })
 }
 for(const f of b.fields.active)drawField(c,f,rich)
 c.restore()
}

// The lower right corner stays clear of health bars and the pursuit chevrons.
export function environmentMarkers(c:Ink,b:Battle,view:BoardView){
 const {dot,line,box}=painter(c)
 function badge(col:number,row:number,color:string,icon:IconName,progress:number){
  const center=view.point(col+.5,row),x=center.x+view.cw/2-24,y=center.y+31
  dot(x,y,19,rim,'#0b222c',3)
  c.drawImage(iconCanvas(icon),x-15,y-15,30,30)
  c.beginPath();c.arc(x,y,18,-tau/4,tau*(progress-.25))
  c.lineWidth=3;c.strokeStyle=color;c.stroke()
 }
 for(const s of b.terrain.stones)if(b.at(s.col,s.row)){
  badge(s.col,s.row,stones[s.kind].color,s.kind,clamp(1-(s.readyAt-b.time)/4,0,1))
 }
 const plot=b.terrain.change
 if(plot&&!plot.spent&&b.at(plot.col,plot.row)){
  badge(plot.col,plot.row,changes[plot.kind].color,changeIcon[plot.kind],Math.min(1,b.waveTime/activationTime))
 }
 const charge=b.terrain.charge
 if(charge){
  const u=b.units.find(a=>a.uid===charge.uid)
  if(u){
   const center=view.point(u.x,u.y),x=center.x-view.cw/2+23,y=center.y-28,sign=charge.factor>1?1:-1,color=sign>0?'#b6ff84':'#ffad87'
   box(x-18,y-18,36,36,12,rim,color,3)
   for(const offset of [-5,5])line(`M${x-9} ${y+offset+4*sign}l9 ${-8*sign} 9 ${8*sign}`,color,4)
  }
 }
}

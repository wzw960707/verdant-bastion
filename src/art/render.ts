import {drawBoss,drawBossWarning} from './bosses'
import {bossFrame,worldGround,worldMarkers} from './worldMap'
import {drawSlash,type Slash} from './blade'
import {isRabbit} from '../game/rabbit'
import {rabbitShot} from './rabbit'
import {drawPulse,type PulseTrail} from './magnet'
import {drawLance,type LanceTrail} from './lion'
import type {MineId} from '../game/mine'
import {drawDetonation} from './mine'
import {isFoam} from '../game/foam'
import {foamShot} from './foam'
import {canEvolveUnit,evolutions,ultimateReady,type Evolution} from '../game/evolution'
import {drawSpirits} from './spirits'
import {environmentGround,environmentMarkers} from './environment'
import {disasterMarkers} from './disaster'
import {type Battle,type Effect} from '../game/battle'
import {clamp,colors,guards,monsterFor,rng} from '../game/content'
import {lanternCenter,type Cell} from '../game/festival'
import {festivalIcons} from './festival'
import {iconCanvas,elementIcons} from './items'
import {painter,tau,type Ink} from './paint'
import {sprite} from './sprites'
import {drawMoonBlade} from './sprites/blooms'
import {landscape,drawPortal} from './scene'
import {L,T,CW,CH,worldX,worldY,landscapeView,type BoardView} from './board'
export {cellAt} from './board'
export type Aim=Cell
export type Selection=number|'rain'|'recycle'|'event'|'evolve'|null
// These are tactical markings. They use the same cell coordinates and target
// checks as input and stay visible with ambient effects disabled.
function festivalGround(c:Ink,b:Battle,aiming:boolean,hover:Aim|null,t:number){
 const f=b.festival,event=b.event
 if(!f||!event)return
 const {box,line,shade,dot,glow}=painter(c)
 const [light,base,dark]=event.colors,zone=f.zone
 const width=9*CW
 c.save()
 c.beginPath();c.rect(L,T,width,5*CH);c.clip()
 if(f.eclipse)for(let row=0;row<5;row++){
  if(!f.lane(row))box(L,T+row*CH,width,CH,0,'#25164752')
 }
 if(zone){
  const y=T+zone.row*CH,warm=f.kind==='lantern'
  const x=warm?worldX(zone.col-1):L,w=warm?3*CW:width
  const fill=shade(y,y+CH,light+'66',base+'48',light+'55')
  box(x+3,y+4,w-6,CH-8,15,fill,dark+'ce',6)
  box(x+3,y+4,w-6,CH-8,15,'',light,3)
  if(warm){
   for(let i=-1;i<=1;i++){
    const cx=worldX(zone.col+i+.5),cy=worldY(zone.row)
    glow(cx,cy,73,'#ffb12ba8')
    dot(cx,cy,41,'#fff8a827','#ffec96',3)
    line(`M${cx-14} ${cy}h28M${cx} ${cy-14}v28`,'#fff9c2',7)
   }
  }else if(f.kind==='river'||f.kind==='waterpark'){
   // Flow ticks sit just inside the banks, away from feet and health bars.
   for(let i=0;i<9;i++){
    const cx=worldX(i+.38+(t*.55)%.42)
    for(const cy of [y+13,y+CH-13]){
     const d=`M${cx-8} ${cy-6}l12 6-12 6m16-12 12 6-12 6`
     line(d,dark,7);line(d,f.drumming?'#ffeb75':light,4)
    }
   }
  }
 }
 if(aiming&&b.active){
  if(f.kind==='ice'||f.kind==='disguise'){
   for(const u of b.units){
    const col=Math.floor(u.x)
    if(!f.targetError(b,col,u.y))box(worldX(col)+5,T+u.y*CH+5,CW-10,CH-10,16,light+'3e',light,5)
   }
  }else if(f.kind==='starpath'||f.kind==='waterpark'){
   for(let row=0;row<5;row++)if(f.targetError(b,0,row)){
    box(L,T+row*CH,width,CH,5,'#12203865')
   }
  }
  if(hover){
   const {col,row}=hover,invalid=f.targetError(b,col,row)
   const warm=f.kind==='lantern',lane=!invalid&&['river','moonphase','waterpark'].includes(f.kind)
   const x=lane?L:worldX(warm?lanternCenter(col)-1:col),y=T+row*CH
   const w=lane?width:warm?3*CW:CW,tint=invalid?'#ff715c':light
   c.setLineDash([13,7])
   box(x+5,y+5,w-10,CH-10,16,tint+'4d',tint,5)
   c.setLineDash([])
   if(invalid){
    const cx=worldX(col+.5),cy=worldY(row)
    line(`M${cx-16} ${cy-16}l32 32m0-32-32 32`,tint,9)
   }
  }
 }
 const nodes=f.visibleNodes
 if(nodes.length){
  const route=nodes.map(({col,row},i)=>(i?'L':'M')+worldX(col+.5)+' '+worldY(row)).join('')
  if(nodes.length>1){
   line(route,dark,12);line(route,base,8);line(route,light,4)
  }
  if(aiming&&hover&&!f.targetError(b,hover.col,hover.row)){
   const last=nodes[nodes.length-1]
   c.setLineDash([14,10])
   line(`M${worldX(last.col+.5)} ${worldY(last.row)}L${worldX(hover.col+.5)} ${worldY(hover.row)}`,light,4)
  }
 }
 c.restore()
}

// Draw small, high-contrast markers above actors. A guard on a harvest plot
// must not hide maturity or make a ripe plot look unavailable.
function festivalMarkers(c:Ink,b:Battle,aiming:boolean,t:number,view:BoardView){
 const f=b.festival,event=b.event
 if(!f||!event)return
 const {box,line,dot,star,glow}=painter(c)
 const [light,base,dark]=event.colors
 c.save()
 if(f.zone){
  const {row,col}=f.zone
  const anchor=view.point((f.kind==='lantern'?col-1:0)+.23,row)
  const x=anchor.x+(view.portrait?22:0),y=anchor.y+(view.portrait?0:22)
  dot(x,y,26,dark,light,3)
  c.drawImage(iconCanvas(festivalIcons[event.id].action),x-20,y-20,40,40)
  c.beginPath()
  c.arc(x,y,26,-tau/4,tau*(f.zoneFraction-.25))
  c.strokeStyle='#fffef1';c.lineWidth=5;c.stroke()
 }
 if(f.kind==='moonphase'||f.kind==='river'||f.kind==='waterpark'){
  // Keep the cycle clock visible even while a disaster replaces the text hint.
  const x=view.portrait?42:L-116,y=view.portrait?view.bottom+71:T+40
  dot(x,y,32,dark,base,5)
  if(f.kind==='moonphase'){
   dot(x,y,24,f.phase===0?base:light)
   if(f.phase===1||f.eclipse)dot(x+(f.eclipse?0:9),y,20,dark)
   if(f.fullMoon)star(x-16,y-15,12,'#fff')
  }else c.drawImage(iconCanvas(festivalIcons[event.id].action),x-23,y-23,46,46)
  c.beginPath()
  c.arc(x,y,32,-tau/4,tau*(f.cycleFraction-.25))
  c.strokeStyle=f.cycleFraction<=.25?'#ffbc42':light;c.lineWidth=6;c.stroke()
 }
 for(const [i,n] of f.visibleNodes.entries()){
  const {x,y}=view.point(n.col+.5,n.row)
  glow(x,y,49,base+'b5')
  dot(x,y,24,dark,light,4)
  star(x,y,21+Math.sin(t*4+i)*2,light)
  for(let j=0;j<=i;j++)dot(x+(j-i/2)*12,y+32,5,light,dark,2)
 }
 for(const p of f.plots){
  const {x,y}=view.point(p.col+.5,p.row)
  if(!p.available){
   box(x-32,y+24,64,21,10,'#281821b8','#d69068',2)
   line(`M${x-13} ${y+34}h26`,'#e8c6aa',4)
   continue
  }
  const ripe=p.age===3
  const occupied=b.at(p.col,p.row)||b.enemies.some(e=>e.y===p.row&&Math.abs(e.x-p.col-.5)<.65)
  const cx=occupied?x-38:x,cy=occupied?y+4:y-10,r=occupied?23:32
  if(ripe)glow(x,y,61,'#ffdf7099')
  if(aiming||ripe||p.threatened)box(x-view.cw/2+5,y-CH/2+5,view.cw-10,CH-10,15,'#f6bb342b',p.threatened?'#ff784f':light,4)
  dot(cx,cy,r,dark+'ea',ripe?'#fffce1':light,3)
  c.drawImage(iconCanvas(festivalIcons[event.id].items[0]),cx-r,cy-r,2*r,2*r)
  if(ripe)star(cx+r-3,cy-r+3,11+2*Math.sin(t*4))
  box(x-44,y+23,88,26,12,dark,light,2)
  for(let i=0;i<3;i++)box(x-35+i*25,y+30,20,12,5,i<p.age?'#ffdf62':'#201827',i<p.age?'#fff5cc':'#99714a',1.5)
  if(aiming||p.threatened){
   box(x+5,y-48,55,29,10,p.threatened?'#a52911':dark,light,2)
   c.fillStyle='#fff4ae';c.font='bold 22px sans-serif';c.textAlign='center'
   c.fillText('+'+f.harvestValue(p),x+32,y-26,52)
  }
 }
 c.restore()
}

class Particle{
 x=0;y=0;dx=0;dy=0;life=0;duration=0;size=0;color='';star=false
}
export const PARTICLE_POOL_SIZE=300
export const MAX_RECENT_EFFECTS=512
const choice=['#abfc3d','#58fff4','#ff853b','#99ebff','#cf83ff']
export class Renderer{
 c:Ink
 bg:HTMLCanvasElement
 particles=Array.from({length:PARTICLE_POOL_SIZE},()=>new Particle())
 private readonly slashes:Slash[]=[]
 private readonly pulses:PulseTrail[]=[]
 private readonly lances:LanceTrail[]=[]
 private readonly detonations:{id:MineId;start:number;x:number;y:number;tx:number;ty:number}[]=[]
 private readonly unfurl=new WeakMap<Evolution,number>()
 head=0;t=0
 recent:{e:Effect;t:number}[]=[]
 random=rng(194)
 constructor(readonly canvas:HTMLCanvasElement,readonly b:Battle,readonly view=landscapeView){
 const d=clamp(devicePixelRatio*Math.max(window.innerWidth,window.innerHeight)/Math.max(view.width,view.height),1,1.65)
 canvas.width=view.width*d;canvas.height=view.height*d
 this.c=canvas.getContext('2d',{alpha:false})!
 this.c.scale(canvas.width/view.width,canvas.height/view.height)
 this.bg=landscape(b.level,d,view)
 }
 private burst(e:Effect){
 const {x,y}=this.view.point(e.x,e.y)
 const n=e.kind==='rain'?52:['spawn','boom','down','block'].includes(e.kind)?21:e.kind==='hit'?6:3
 for(let i=0;i<n;i++){
 const p=this.particles[this.head++%this.particles.length]
 const a=this.random()*tau,s=(n===52?480:n>10?180:96)*(.24+this.random())
 p.x=x;p.y=y-15;p.dx=Math.cos(a)*s;p.dy=Math.sin(a)*s-65
 p.life=p.duration=.25+this.random()*.48;p.size=2+this.random()*5
 p.color=this.random()<.4?'#fffed3':choice[e.el]
 p.star=this.random()>.54
 }
 }
 private events(dt:number,fx:Effect[]){
 const c=this.c,{line,box,star,dot,glow,oval}=painter(c)
 for(const e of fx){
 if(!e.blade&&!e.lion&&!e.magnet&&e.kind!=='wave'&&e.kind!=='cast'&&e.kind!=='reaction'){
 this.recent.push({e,t:0})
 this.burst(e)
 }
 if(this.recent.length>MAX_RECENT_EFFECTS)this.recent.splice(0,this.recent.length-MAX_RECENT_EFFECTS)
 }
 const remaining:typeof this.recent=[]
 for(const f of this.recent){
 const {e,t}=f,origin=this.view.point(e.x,e.y),x=origin.x,y=origin.y-18,color=choice[e.el]
 const length=e.text?.length?.85:e.kind==='ray'?.21:.48
 f.t+=dt
 if(t>=length)continue
 remaining.push(f)
 const progress=t/length
 c.globalAlpha=1-progress
 if(e.kind==='ray'){
 const end=this.view.point(e.toX!,e.toY!),ex=end.x,ey=end.y-18
 const seg=e.el===4?9:1
 let lineData='M'+x+' '+y
 for(let k=1;k<=seg;k++){
  const jitter=k===seg?0:(this.random()-.5)*33
  lineData+='L'+(x+(ex-x)*k/seg+(this.view.portrait?jitter:0))+' '+(y+(ey-y)*k/seg+(this.view.portrait?0:jitter))
 }
 line(lineData,color,9);line(lineData,'#fff',3)
 }else if(e.text){
 c.font='900 24px sans-serif';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#154032';c.fillStyle='#fff9af'
 const margin=this.view.portrait?c.measureText(e.text).width/2+4:0
 const tx=margin?clamp(x,margin,this.view.width-margin):x,ty=Math.max(24,y-29-t*49)
 c.strokeText(e.text,tx,ty);c.fillText(e.text,tx,ty)
 }else if(e.kind==='rain'){
 const px=x+120,py=y-500
 line(`M${px} ${py}L${x} ${y}`,color,32*(1-progress));line(`M${px} ${py}L${x} ${y}`,'#ffffff',12*(1-progress))
 glow(x,y,194,color+'bd');star(x,y,110*(1-progress))
 oval(x,y,65+progress*140,36+progress*110,'',color,6)
 }else if(e.kind==='warning'){box(0,0,this.view.width,this.view.height,0,'#ee28701f')}
 else if(e.kind==='hit')star(x,y,23*(1-progress),color)
 else{glow(x,y,80,color+'9a');oval(x,y+25,35+progress*63,14+progress*34,'',color,4)}
 }
 this.recent=remaining
 for(const p of this.particles)if(p.life>0){
 p.x+=dt*p.dx;p.y+=dt*p.dy;p.dy+=190*dt;p.life-=dt
 c.globalAlpha=Math.max(0,p.life/p.duration)
 if(p.star)star(p.x,p.y,p.size*1.55,p.color,p.life*3)
 else dot(p.x,p.y,p.size,p.color)
 }
 c.globalAlpha=1
 }
 draw(dt:number,select:Selection,hover:Aim|null,rich=true){
 const c=this.c,b=this.b,t=this.t+=dt,view=this.view
 const {width:W,height:H,portrait}=view
 const brush=painter(c),{box,oval,move,star,glow,grad,line,shade}=brush
 c.drawImage(this.bg,0,0,W,H)
 if(b.dark)box(0,0,W,H,0,'#150c5a65')
 if(b.level.weather===1||b.level.weather===4)box(0,0,W,H,0,'#0d417036')
 if(rich){
 const x=portrait?W/2:72,y=portrait?view.bottom+56:worldY(2)-22
 glow(x,y,(portrait?62:97)+Math.sin(t*2)*13,'#36ffdb65')
 star(x-3+Math.sin(t)*19,y-18+Math.cos(t)*18,12+Math.sin(t*3)*4)
 }
 for(let i=0;i<5;i++){
 const {x:lane}=view.point(0,i)
 drawPortal(c,portrait?lane:1493,portrait?view.top-58:worldY(i)-7,t+i,portrait)
 if(portrait){
  const arrow=`M${lane-14} ${view.top-30}l14 8 14-8`
  line(arrow,'#42214d',10);line(arrow,'#ffc4fa',5)
 }
 if(b.ward[i]){
 const x=portrait?lane:181,y=(portrait?view.bottom+30:worldY(i)-12)+Math.sin(t*2+i)*3
 glow(x,y,36,'#acfff670');c.drawImage(iconCanvas('shield'),x-25,y-25,50,50)
 }
 }
 if(b.build.spirits.length)drawSpirits(c,b.build.spirits,t,rich,view)
 worldGround(c,b,view)
 environmentGround(c,b,rich?t:0,rich,view)
 const encounter=b.boss?.encounter
 if(encounter)drawBossWarning(c,encounter,view)
 let preview=false
 c.save()
 view.projectGround(c)
 c.beginPath();c.rect(L,T,9*CW,5*CH);c.clip()
 if(b.festival)festivalGround(c,b,select==='event',hover,rich?t:0)
 if(select==='evolve'&&b.playable){
  for(const u of b.units)if(canEvolveUnit(u)){
   const col=Math.floor(u.x),aimed=hover?.col===col&&hover.row===u.y
   const hue=u.evolution?evolutions[u.evolution.id].color:'#ffec88'
   box(worldX(col)+4,T+u.y*CH+4,CW-8,CH-8,18,hue+(aimed?'77':'36'),hue,aimed?6:3)
  }
 }
 if(hover&&select!==null&&select!=='event'&&select!=='evolve'&&b.playable){
 const x=worldX(hover.col),y=T+hover.row*CH
 const ok=typeof select!=='number'||typeof b.deploymentQuote(select,hover.col,hover.row)==='number'
 const tint=select==='rain'||!ok?'#ff8e47':'#fff8ae'
 if(select!=='rain')box(L,y,CW*9,CH,13,tint+'38')
 const offset=select==='rain'?1:0
 const horizontal=select==='rain'?Math.floor(1.65+(b.bonuses.meteorWidth??0)):0
 box(x-horizontal*CW,y-offset*CH,CW*(1+2*horizontal),CH*(1+2*offset),13,tint+'68',tint,4)
 preview=ok
 }
 c.restore()
 // These short poses are independent of particles and cannot keep an
 // exploded guard targetable. Draw behind live units and their status bars.
 for(const e of b.effects){
  if(e.toX===undefined||e.toY===undefined)continue
  if(e.mine){
   const from=view.point(e.x,e.y),to=view.point(e.toX,e.toY)
   this.detonations.push({id:e.mine,start:t,...from,tx:to.x,ty:to.y})
  }
  if(e.blade)this.slashes.push({id:e.blade,start:t,from:view.point(e.x,e.y),to:view.point(e.toX,e.toY),burst:!!e.burst})
  if(e.magnet)this.pulses.push({id:e.magnet,start:t,from:view.point(e.x,e.y),to:view.point(e.toX,e.toY),burst:!!e.burst})
  if(e.lion)this.lances.push({id:e.lion,start:t,from:view.point(e.x,e.toY),to:view.point(e.toX,e.toY),burst:!!e.burst})
 }
 for(let i=this.slashes.length-1;i>=0;i--){
  const slash=this.slashes[i],progress=(t-slash.start)/(slash.burst?.4:.28)
  if(progress>=1){this.slashes.splice(i,1);continue}
  drawSlash(c,slash,progress)
 }
 for(let i=this.pulses.length-1;i>=0;i--){
  const pulse=this.pulses[i],progress=(t-pulse.start)/(pulse.burst?.38:.26)
  if(progress>=1){this.pulses.splice(i,1);continue}
  drawPulse(c,pulse,progress)
 }
 for(let i=this.lances.length-1;i>=0;i--){
  const trail=this.lances[i],progress=(t-trail.start)/(trail.burst?.36:.28)
  if(progress>=1){this.lances.splice(i,1);continue}
  drawLance(c,trail,progress,rich)
 }
 for(let i=this.detonations.length-1;i>=0;i--){
  const {id,start,x,y,tx,ty}=this.detonations[i],progress=(t-start)/.48
  if(progress>=1){this.detonations.splice(i,1);continue}
  const frame=progress<.24?4:progress<.65?7:8
  drawDetonation(c,id,sprite(7,false,frame,false,id,0,b.profile.guardSkins.equipped[7]),evolutions[id].color,x,y,tx,ty,progress)
 }
 const actors=[...b.units.filter(u=>!b.swallowed(u)),...b.enemies]
 // A new defender can share the exact centre of a cell with an enemy.
 // Split their silhouettes without moving either collision point.
 const crowded=new Set<number>()
 for(const e of b.enemies){
  const u=b.at(Math.floor(e.x),e.y)
  if(u&&Math.abs(e.x-u.x)<.35){crowded.add(u.uid);crowded.add(e.uid)}
 }
 // Paint far actors first, so the near side of a melee stays in front.
 actors.sort(portrait?(a,b)=>b.x-a.x:(a,b)=>a.y-b.y)
 for(const a of actors){
 const enemy='stage' in a,m=enemy?monsterFor(a.id):null
 if(enemy&&a.encounter){
  const boss=a.encounter,{left,top,size}=bossFrame(a,view)
  c.save()
  c.translate(left,top);c.scale(size/160,size/160)
  if(a.hidden)c.globalAlpha=.45
  drawBoss(c,boss,rich)
  c.globalAlpha=1
  const target=boss.parts.find(p=>p.id===a.focus&&p.hp>0)
  if(target)oval(target.x,target.y,target.radius+6,target.radius+6,'','#ffed85',3)
  box(18,-5,124,10,5,'#1e1b33')
  box(20,-3,120*boss.hp/boss.max,6,3,'#ff6469')
  for(const threshold of [.34,.68])box(20+120*threshold,-3,2,6,1,'#fff5c1')
  c.restore()
  continue
 }
 const festival=enemy?m?.event:guards[a.id].event
 const stage=enemy&&m?.event&&m.boss?a.stage:0
 const seed=a.uid*4.62
 const flying=m?.family===3||m?.family===14
 const size=m?m.boss?(festival?176+stage*6:168):'child' in a&&a.child?78:m.family===0?107:m.family===2?140:123:'tree' in a&&a.tree?137:a.id===2?129:festival?125:119
 const pace=festival?(enemy?5.4+stage*.6:3.6)+(a.id%4)*.25:4
 const walk=Math.sin(t*(festival?pace*Math.PI/2:enemy?6:3)+seed),sway=rich?walk:0
 const center=view.point(a.x,enemy?a.displayRow??a.y:a.y),base=center.y+43,x=center.x+(crowded.has(a.uid)?enemy?20:-20:0)
 const y=base-(flying?22:0)-sway*(flying?7:enemy?3:2)
 const action=a.action>0
 const form=!enemy?a.evolution:undefined
 let rise=0
 const skill=form&&action&&form.rounds>0&&form.rounds%evolutions[form.id].period===0
 if(form){
  // Ready mode has no simulation time. Animate only on the renderer's
  // unpaused clock, even when the upgrade happened before wave one.
  if(!this.unfurl.has(form))this.unfurl.set(form,t)
  rise=Math.max(0,1-(t-this.unfurl.get(form)!)/.75)
 }
 const frame=rise>0?(rise>.68?9:10):skill?(a.action>.25?7:8):action?(festival&&a.action>.233?11:a.action>.13?4:5):!rich?0:!enemy&&(t+seed)%4<.13?6:Math.floor(t*pace+seed)%4
 oval(x,base-2,size*.44,16,grad(x,base-5,size*.44,'#13251c87','#1c372757','#17342500'))
 oval(x,base-4,size*.31,9,'#21442658')
 c.save()
 if(enemy&&a.hidden)c.globalAlpha=.35
 const skin=enemy||a.tree?null:b.profile.guardSkins.equipped[a.id]
 const lift=rise>.68?-4:Math.sin(rise/.68*Math.PI)*12
 const recoil=festival&&rich&&a.hit>.015?(enemy?-1:1)*Math.min(1,a.hit/(enemy?.12:.16))*7:form&&a.hit>.015?5:0
 const thrust=(action?(enemy?-5:4):0)-recoil
 move(x+(portrait?0:thrust),y-lift-(portrait?thrust:0),(action?-.062:0)*(enemy?-1:1)+sway*(enemy?.039:.015)-recoil*.015,()=>{
 c.drawImage(sprite(a.id,enemy,frame,a.hit>.015,form?.id,stage,skin),-size*.5,-size*.906,size,size)
 },1+(action?.036:0),1+sway*.019-(rise>.68?.09:0))
 c.restore()
 if(enemy){
 if(b.festival?.kind==='ice'&&b.festival.frozenFor(a)){
  move(x,y-size*.4,0,()=>{
   brush.path('M-47 20L-42 -23L-12 -47L25 -40L46 -12L38 32L7 45L-29 39Z','#78deff66','#d4fcff',4)
   line('M-42 -23L-23 0L-29 39M-23 0L-12 -47M25 -40L20 13L38 32M20 13L7 45','#b6f6ff',3)
   star(24,-34,13,'#fff')
  },size/120)
 }
 if(b.festival?.kind==='waterpark'&&b.festival.isSoaked(a)){
  const dx=x-size*.3,dy=y-size*.57
  brush.dot(dx,dy,17,'#103e61','#7af8ee',3)
  c.drawImage(iconCanvas('dew'),dx-13,dy-13,26,26)
 }
 if(a.shield>0)oval(x,y-size*.39,size*.44,size*.44,'#c0aaff22','#d9c5ffcc',2.5)
 if(a.root>0||a.slow>0||a.burn>0){const col=a.burn>0?'#ff7e20':a.root>0?'#e0ffc2':'#7de4ff';oval(x,y-6,size*.32,10,col+'63',col,2)}
 if(a.mark>=0){
 const mx=x+size*.32,my=y-size*.68
 oval(mx,my,15,15,'#132231',colors[a.mark],2.5)
 c.drawImage(iconCanvas(elementIcons[a.mark]),mx-13,my-13,26,26)
 }
 }else{
 if(form){
  const {period,color}=evolutions[form.id],charged=ultimateReady(form)
  if(rich&&rise>0)for(let i=0;i<5;i++){
   const angle=i*tau/5+rise
   star(x+50*Math.cos(angle),base-36+36*Math.sin(angle)-42*(1-rise),10*rise,color)
  }
  box(x-26,base-6,52,12,6,'#10282e',charged?'#fffbd1':color,2)
  if(period===1)star(x,base,6,color)
  else for(let i=0;i<period;i++)oval(x+(i-(period-1)/2)*9,base,3.2,3.2,
   skill?'#fffce1':i<form.rounds%period?color:'#536366')
 }
 // Keep defensive charges separate from the ultimate meter and the
 // ordinary blue shield. These marks remain visible with particles off.
 if(a.wallBlocks||a.counterPower){
  const left=x-45,cy=base-53
  box(left-11,cy-13,22,26,9,'#172834','#ffdc8a',2)
  if(a.counterPower){
   line(`M${left-5} ${cy+7}l9-14m-7 0h7v7`,'#ff9660',4)
  }else for(let i=0;i<a.wallBlocks;i++){
   const sy=cy+5-10*i
   line(`M${left-6} ${sy-2}l6 4 6-4`,'#ffe299',4)
  }
 }
 if(portrait&&!a.tree){
  const d=`M${x-13} ${center.y-40}l13-8 13 8`
  line(d,'#194637',9);line(d,action?'#fff9ad':'#c0f988',4)
 }
 if(!a.tree&&b.powered(a))c.drawImage(iconCanvas('bolt'),x-48,base-27,26,26)
 if(!a.tree&&b.build.traits.has(a.id))star(x+36,base-14,13,'#ffdf8d')
 if(a.tree)c.drawImage(iconCanvas('crown'),x-20,y-134,40,40)
 if(b.canPursue(a)){
  const left=x-49,cy=base-11
  box(left-6,cy-13,35,26,12,'#11362e','#ffdc75',2)
  line(portrait?`M${left+5} ${cy-1}l6-6 6 6m-12 9 6-6 6 6`:`M${left+2} ${cy-6}l6 6-6 6m11-12 6 6-6 6`,'#ffeb8e',4)
 }
 if(a.shielded||a.cloaked){
 const hue=a.cloaked?'#ffc354':'#a7faff'
 oval(x,y-48,49,50,hue+'22',hue,3)
 c.drawImage(iconCanvas(a.cloaked?'mask':'shield'),x+15,y-45,37,37)
 }
 }
 if(a.hp<a.max||action||m?.boss){
 const w=m?.boss?108:64,top=portrait?Math.max(3,enemy?y-size*(festival?.938:.87):base+4):y-size*(festival?.938:.87)
 box(x-w/2-2,top-2,w+4,10,5,'#152634cf')
 box(x-w/2,top,w*Math.max(a.hp,0)/a.max,6,3,enemy?'#ff6264':'#66f185')
 if(festival&&m?.boss)for(const threshold of [.34,.68])box(x+w*(threshold-.5)-1,top,2,6,1,'#fff5c1')
 }
 }
 if(preview&&hover&&typeof select==='number'){
  const center=view.point(hover.col+.5,hover.row)
  c.globalAlpha=.7
  c.drawImage(sprite(select,false,0,false,undefined,0,b.profile.guardSkins.equipped[select]),center.x-62,center.y-69,124,124)
  c.globalAlpha=1
 }
 for(const s of b.shots){
 if(s.crescent){
  const {id,returning,burst}=s.crescent
  const angle=(portrait?-Math.PI/2:0)+(returning?Math.PI:0)
  const span=id==='equinox'&&burst?1:0
  for(let row=s.y-span;row<=s.y+span;row++){
   if(row<0||row>=5)continue
   const point=view.point(s.x,row)
   move(point.x,point.y-17,0,()=>drawMoonBlade(c,angle,s.x*3.4,id?evolutions[id].color:'#bf94ff',returning,burst,rich))
  }
  continue
 }
 const origin=view.point(s.x,s.y),target=view.point(s.to.x,s.to.y)
 const angle=Math.atan2(target.y-origin.y,target.x-origin.x)
 const x=origin.x,y=origin.y-17,color=s.flight?evolutions[s.flight.id].color:s.binding?evolutions.moon.color:choice[guards[s.id].el]
 if(s.flight){
  const {id,burst}=s.flight
  move(x,y,angle,()=>{
   if(rich)glow(0,0,burst?32:22,color+'b0')
   const path=evolutions[id]
   if('icon' in path){
    line('M-27 0H0',color,5)
    c.drawImage(iconCanvas(path.icon),-16,-16,32,32)
   }else if(isRabbit(id))rabbitShot(brush,id,color)
   else if(isFoam(id))foamShot(brush,id,color)
   else if(id==='aurora'||id==='mist'){
    line('M-24 -5L-8 -2M-24 5L-8 2',color,3)
    line('M-9 0L0 -8L13 0L0 8Z','#1a3f61',6)
    line('M-9 0L0 -8L13 0L0 8Z',color,3)
    star(1,0,7)
   }else{
    line('M-19 -4Q-7 0 -7 6L-26 5',color,4)
    oval(0,0,12,11,shade(-11,11,'#fff',color,'#b43944'),'#663453',2)
    if(id==='sunfall')oval(2,-1,7,8,'#402758')
    else star(-3,-2,7)
   }
   if(burst)oval(0,0,16,16,'','#fff0ae',2)
  })
  continue
 }
 move(x,y,angle,()=>{
  glow(0,0,31,color+'ca');line('M-26 0h26',color,6)
  oval(0,0,11,7,shade(-7,7,'#fff',color), '#ffffee',2)
 })
 }
 const fx=b.effects.splice(0)
 if(rich){
 this.events(dt,fx)
 const w=b.level.weather,span=portrait?H:735
 for(let i=0;i<(w===1||w===4?115:w===0?24:65);i++){
 const x=((i*357+Math.sin(t+i)*19-t*(w===1?175:13))%W+W)%W,y=((i*123+t*(w===1||w===4?600:w===2||w===3?56:-16))%span+span)%span
 c.globalAlpha=.58+Math.sin(t*1.7+i)*.33
 if(w===1||w===4)line(`M${x} ${y}l-5 14`,'#d3efff98',1.5)
 else if(w===2||w===3)oval(x,y,w===2?7:3,3,w===2?'#ffbec9':'#f5ffff','',0,t+i)
 else{glow(x,y,11,'#fcff9764');star(x,y,2+i%5,'#ffffce')}
 }
 c.globalAlpha=1
 }else if(this.head||this.recent.length){
 this.head=0
 this.recent.length=0
 for(const particle of this.particles)particle.life=0
 }
 worldMarkers(c,b,view)
 environmentMarkers(c,b,view)
 if(b.festival)festivalMarkers(c,b,select==='event',rich?t:0,view)
 disasterMarkers(c,b,view,rich)
 return fx
 }
}


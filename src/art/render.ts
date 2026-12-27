import {type Battle,type Effect} from '../game/battle'
import {clamp,colors,monsterFor,rng,eventById} from '../game/content'
import {iconCanvas} from './items'
import {painter,tau,type Ink} from './paint'
import {sprite} from './sprites'
import {W,H,L,T,CW,CH,landscape,worldX,worldY,drawPortal} from './scene'
export type Aim={col:number;row:number}
export type Selection=number|'rain'|'recycle'|null
export const cellAt=(x:number,y:number):Aim|null=>x>=L&&y>=T&&x<L+CW*9&&y<T+CH*5?{col:Math.floor((x-L)/CW),row:Math.floor((y-T)/CH)}:null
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
 head=0;t=0
 recent:{e:Effect;t:number}[]=[]
 random=rng(194)
 constructor(readonly canvas:HTMLCanvasElement,readonly b:Battle){
 const d=clamp(devicePixelRatio*Math.max(window.innerWidth,window.innerHeight)/W,1,1.65)
 canvas.width=W*d;canvas.height=H*d
 this.c=canvas.getContext('2d',{alpha:false})!
 this.c.scale(d,d)
 this.bg=landscape(b.level,d)
 }
 private burst(e:Effect){
 const n=e.kind==='rain'?52:['spawn','boom','down','block'].includes(e.kind)?21:e.kind==='hit'?6:3
 for(let i=0;i<n;i++){
 const p=this.particles[this.head++%this.particles.length]
 const a=this.random()*tau,s=(n===52?480:n>10?180:96)*(.24+this.random())
 p.x=worldX(e.x);p.y=worldY(e.y)-15;p.dx=Math.cos(a)*s;p.dy=Math.sin(a)*s-65
 p.life=p.duration=.25+this.random()*.48;p.size=2+this.random()*5
 p.color=this.random()<.4?'#fffed3':choice[e.el]
 p.star=this.random()>.54
 }
 }
 private events(dt:number,fx:Effect[]){
 const c=this.c,{line,box,star,dot,glow,oval}=painter(c)
 for(const e of fx){
 if(e.kind!=='wave'&&e.kind!=='cast'){
 this.recent.push({e,t:0})
 this.burst(e)
 }
 if(this.recent.length>MAX_RECENT_EFFECTS)this.recent.splice(0,this.recent.length-MAX_RECENT_EFFECTS)
 }
 const remaining:typeof this.recent=[]
 for(const f of this.recent){
 const {e,t}=f,x=worldX(e.x),y=worldY(e.y)-18,color=choice[e.el]
 const length=e.text?.length?.85:e.kind==='ray'?.21:.48
 f.t+=dt
 if(t>=length)continue
 remaining.push(f)
 const progress=t/length
 c.globalAlpha=1-progress
 if(e.kind==='ray'){
 const ex=worldX(e.toX!),ey=worldY(e.toY!)-18
 const seg=e.el===4?9:1
 let lineData='M'+x+' '+y
 for(let k=1;k<=seg;k++){lineData+='L'+(x+(ex-x)*k/seg)+' '+(y+(ey-y)*k/seg+(k===seg?0:(this.random()-.5)*33))}
 line(lineData,color,9);line(lineData,'#fff',3)
 }else if(e.text){
 c.font='900 24px sans-serif';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#154032';c.fillStyle='#fff9af'
 c.strokeText(e.text,x,y-29-t*49);c.fillText(e.text,x,y-29-t*49)
 }else if(e.kind==='rain'){
 const px=x+120,py=y-500
 line(`M${px} ${py}L${x} ${y}`,color,32*(1-progress));line(`M${px} ${py}L${x} ${y}`,'#ffffff',12*(1-progress))
 glow(x,y,194,color+'bd');star(x,y,110*(1-progress))
 oval(x,y,65+progress*140,36+progress*110,'',color,6)
 }else if(e.kind==='warning'){box(0,0,W,H,0,'#ee28701f')}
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
 const c=this.c,b=this.b,t=this.t+=dt
 const {box,oval,move,star,glow,grad,line,shade}=painter(c)
 c.drawImage(this.bg,0,0,W,H)
 if(b.dark)box(0,0,W,H,0,'#150c5a65')
 if(b.level.weather===1||b.level.weather===4)box(0,0,W,H,0,'#0d417036')
 if(rich){
 glow(72,worldY(2)-22,97+Math.sin(t*2)*13,'#36ffdb65')
 star(69+Math.sin(t)*19,worldY(2)-40+Math.cos(t)*18,12+Math.sin(t*3)*4)
 }
 for(let i=0;i<5;i++){
 drawPortal(c,1493,worldY(i)-7,t+i)
 if(b.ward[i]){
 const y=worldY(i)-12+Math.sin(t*2+i)*3
 glow(181,y,36,'#acfff670');c.drawImage(iconCanvas('shield'),156,y-25,50,50)
 }
 }
 if(hover&&select!==null&&b.playable){
 const x=worldX(hover.col),y=T+hover.row*CH
 const ok=typeof select!=='number'||!b.at(hover.col,hover.row)&&b.tile(hover.col,hover.row)!==2&&b.energy>=b.cost(select,hover.col,hover.row)&&!b.enemies.some(e=>e.y===hover.row&&Math.abs(e.x-hover.col-.5)<.54)
 const tint=select==='rain'||!ok?'#ff8e47':'#fff8ae'
 if(select!=='rain')box(L,y,CW*9,CH,13,tint+'38')
 const offset=select==='rain'?1:0
 box(x-offset*CW,y-offset*CH,CW*(1+2*offset),CH*(1+2*offset),13,tint+'68',tint,4)
 if(typeof select==='number'&&ok){c.globalAlpha=.65;c.drawImage(sprite(select),x+3,y-12,124,124);c.globalAlpha=1}
 }
 for(let row=0;row<5;row++){
 for(const a of [...b.units,...b.enemies]){
 if(a.y!==row)continue
 const enemy='stage' in a,m=enemy?monsterFor(a.id):null
 const seed=a.uid*4.62
 const flying=m?.family===3||m?.family===14
 const size=m?m.boss?168:'child' in a&&a.child?78:m.family===0?107:m.family===2?140:123:'tree' in a&&a.tree?137:a.id===2?129:119
 const walk=Math.sin(t*(enemy?6:3)+seed),sway=rich?walk:0
 const base=worldY(row)+43,x=worldX(a.x)
 const y=base-(flying?22:0)-sway*(flying?7:enemy?3:2)
 const action=a.action>0
 const frame=action?(a.action>.13?4:5):!rich?0:!enemy&&(t+seed)%4<.13?6:Math.floor(t*4+seed)%4
 oval(x,base-2,size*.44,16,grad(x,base-5,size*.44,'#13251c87','#1c372757','#17342500'))
 oval(x,base-4,size*.31,9,'#21442658')
 c.save()
 if(enemy&&a.hidden)c.globalAlpha=.35
 if(!enemy&&b.profile.skin)c.filter='hue-rotate('+[0,-38,94,206][b.profile.skin]+'deg)'
 move(x+(action?(enemy?-5:4):0),y,(action?-.062:0)*(enemy?-1:1)+sway*(enemy?.039:.015),()=>{
 c.drawImage(sprite(a.id,enemy,frame,a.hit>.015),-size*.5,-size*.906,size,size)
 },1+(action?.036:0),1+sway*.019)
 c.restore()
 if(enemy){
 if(a.shield>0)oval(x,y-size*.39,size*.44,size*.44,'#c0aaff22','#d9c5ffcc',2.5)
 if(a.root>0||a.slow>0||a.burn>0){const col=a.burn>0?'#ff7e20':a.root>0?'#e0ffc2':'#7de4ff';oval(x,y-6,size*.32,10,col+'63',col,2)}
 if(a.mark>=0)star(x+size*.28,y-size*.72,10,colors[a.mark])
 }else if(a.tree)c.drawImage(iconCanvas('crown'),x-20,y-134,40,40)
 if(a.hp<a.max||action||m?.boss){
 const w=m?.boss?108:64,top=y-size*.87
 box(x-w/2-2,top-2,w+4,10,5,'#152634cf')
 box(x-w/2,top,w*Math.max(a.hp,0)/a.max,6,3,enemy?'#ff6264':'#66f185')
 }
 }
 }
 for(const s of b.shots){
 const x=worldX(s.x),y=worldY(s.y)-17,color=choice[[0,1,0,2,3,4,1,2,2,3,4,0][s.id]]
 glow(x,y,31,color+'ca');line(`M${x-26} ${y}h26`,color,6)
 oval(x,y,11,7,shade(y-7,y+7,'#fff',color), '#ffffee',2)
 }
 const fx=b.effects.splice(0)
 if(rich){
 this.events(dt,fx)
 const w=b.level.weather
 for(let i=0;i<(w===1||w===4?115:w===0?24:65);i++){
 const x=((i*357+Math.sin(t+i)*19-t*(w===1?175:13))%W+W)%W,y=((i*123+t*(w===1||w===4?600:w===2||w===3?56:-16))%735+735)%735
 c.globalAlpha=.58+Math.sin(t*1.7+i)*.33
 if(w===1||w===4)line(`M${x} ${y}l-5 14`,'#d3efff98',1.5)
 else if(w===2||w===3)oval(x,y,w===2?7:3,3,w===2?'#ffbec9':'#f5ffff','',0,t+i)
 else{glow(x,y,11,'#fcff9764');star(x,y,2+i%5,'#ffffce')}
 }
  if(b.level.mode==='event'&&b.level.event){
   const theme=['#ffcf58','#50e1c1','#f7e6a2','#ffb33e','#d9ffff','#7af8ee','#bafff0','#ffe28a'][b.level.index]||'#fff1a4'
   const {box,star,glow,line}=painter(c)
   c.globalAlpha=.9
   box(1110,112,430,48,19,'#062a2bd9',theme,2)
   c.font='900 21px sans-serif';c.textAlign='center';c.fillStyle='#fff8cf';c.fillText(b.eventText,1325,144)
   const mechanic=eventById(b.level.event)?.mechanic
   if(mechanic==='starpath'){
    for(let i=0;i<3;i++){const x=350+i*450,y=164+Math.sin(t+i)*13;glow(x,y,28,theme+'55');star(x,y,12,theme);line(`M${x-92} ${y+6}L${x+92} ${y-6}`,theme+'99',3)}
   }else if(mechanic==='lantern'){
    for(let i=0;i<5;i++){const x=worldX(i*2+.5),y=worldY(0)-57+Math.sin(t*2+i)*5;glow(x,y,23,theme+'47');star(x,y,8,theme)}
   }else if(mechanic==='moonphase'){
    const r=32+b.eventPhase*7;glow(1510,145,r,theme+'44');c.beginPath();c.arc(1510,145,r,0,Math.PI*2);c.strokeStyle=theme;c.lineWidth=2;c.stroke()
   }else if(mechanic==='ice'){
    for(let i=0;i<16;i++){const x=(i*113+t*22)%W,y=(i*67+t*58)%660;line(`M${x} ${y}l-5 11`,theme+'88',2)}
   }
   c.globalAlpha=1
  }
 c.globalAlpha=1
 }
 return fx
 }
}


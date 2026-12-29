import {magnetPaths,type MagnetId} from '../game/magnet'
import {painter,outline as ink,gold,jade,tau,type Ink} from './paint'

const amethyst=['#f6ebff','#c590ff','#735ee4','#402978']
const copper=['#fff6b3','#ffb34d','#c85931','#7d3437']
const steel=['#cdedff','#837fb4','#413967','#262743']
type Brush=ReturnType<typeof painter>

// The turbine turns inside a fixed brass bearing. Its vanes and the three
// small catch lights move in opposite directions when a pulse is released.
function turbine({move,dot,shade,path,gem,star}:Brush,x:number,y:number,r:number,angle:number,charged:boolean){
 move(x,y,angle,()=>{
  dot(0,0,31,shade(-31,31,...gold),ink,3)
  dot(0,0,25,'#132c50',ink,2)
  for(let j=0;j<6;j++)move(0,0,j*tau/6,()=>{
   path('M-5 -6Q-16 -15 -4 -24Q-7 -17 7 -12L5 -5Z',shade(-23,-6,...jade),ink,1.4)
   if(j%2===0)star(0,-28,charged?6:3,'#fffee3',-angle*2)
  })
  dot(0,0,11,'#fff2ac',ink,2)
  gem(0,0,7,jade)
 },r/32)
}

export function magnetShell(c:Ink,id:MagnetId,w:number,p:number,skill:boolean){
 const brush=painter(c),{move,shade,line,path,gem,oval,star}=brush
 if(id==='lodestar'){
  // Paired iron poles telescope out of the shell, with ceramic insulators.
  for(const [x,y,tilt] of [[44,85,-.40],[68,71,-.15],[94,74,.2]]){
   move(x,y-p*3,tilt+w*.045,()=>{
    path('M-15 4L-15 -36L-8 -45L0 -52L15 -36L15 4Z',shade(-52,3,...steel),ink,3.4)
    path('M-15 -33L-22 -42L-9 -48L0 -59L16 -46L19 -35L0 -28Z',shade(-57,-26,...copper),ink,3)
    line('M-10 -42L-2 -49L8 -44','#fff9b4',3.3)
    for(let j=0;j<3;j++)oval(0,-26+j*8,17,6,shade(-33+j*8,-20+j*8,...gold),ink,2)
    if(skill)star(2,-49,10)
   })
  }
 }else if(id==='dynamo'){
  turbine(brush,47,47,35,w*.21-p*.81,skill)
  turbine(brush,103,43,30,-w*.18+p*1.2,skill)
  turbine(brush,31,96,24,w*.3+p*.95,skill)
 }else{
  // Open crescent poles leave a window of sky around the floating core.
  move(70,77,w*.04-p*.065,()=>{
   for(const sign of [-1,1])move(0,0,0,()=>{
    path('M4 2Q-49 -6 -38 -56L-48 -47L-49 -57Q-76 -14 -38 22L-8 23Z',shade(-55,21,...amethyst),ink,3.6)
    line('M-51 -35Q-54 -10 -29 6','#c6faff',4)
    path('M-53 -15L-36 -23L-29 -12L-47 -4Z',shade(-21,-4,...gold),ink,2.6)
   },sign,1)
   const y=-41+w*2-p*2
   oval(0,y,26,10,'',ink,6,-.22)
   oval(0,y,26,10,'','#89f6ff',2.6,-.22)
   gem(0,y,skill?15:13,amethyst)
   star(-6,y-7,skill?10:5)
  })
 }
}

// The face stays readable between the back equipment and the front tool.
export function magnetGear(c:Ink,id:MagnetId,w:number,p:number,skill:boolean,hit:boolean){
 const brush=painter(c),{move,shade,oval,line,path,gem,dot,star}=brush
 const hammer=id==='lodestar',wheel=id==='dynamo',pal=hammer?copper:wheel?jade:amethyst
 const lift=p*9+w*1.7-(hit?6:0)
 path('M61 76Q61 43 92 39L126 51L137 78L111 70L92 77L73 72Z',shade(41,76,...pal),ink,3.2)
 line('M68 61L88 49L117 56','#fffbce',3)
 gem(94,59,10,hammer?gold:pal)
 move(49,93-lift*.6,-.2-p*.24,()=>{
  path('M-27 -9L-8 -32L20 -22L27 3L9 33L-14 26Z',shade(-32,35,...pal),ink,3.2)
  path('M-21 -2L-8 -21L12 -15L17 2L6 23L-9 16Z',shade(-20,23,...steel),ink,2)
  if(wheel)turbine(brush,-2,0,19,w*.5+p*2,skill)
  else{
   path('M2 -20L-13 3L-3 1L-7 18L12 -6L2 -5L7 -20Z',shade(-17,18,...gold),ink,1.8)
   if(skill)star(-1,-1,11)
  }
 })
 const x=hammer?120+p*2:124+p*3,y=120-lift
 if(hammer){
  move(x,y,-.26+p*.34,()=>{
   line('M0 22V-32',ink,11)
   line('M0 22V-32','#ffdc66',6)
   path('M-23 -43L-15 -50H15L23 -41V-22L13 -14H-15L-23 -22Z',shade(-50,-15,...steel),ink,3)
   for(const sign of [-1,1])move(0,0,0,()=>{
    path('M12 -48L22 -46L23 -20L12 -17Z',shade(-48,-15,...copper),ink,2)
   },sign,1)
   gem(0,-32,10,gold)
   if(skill)star(0,-33,13)
  })
 }else if(wheel){
  turbine(brush,x,y-6,25,-w*.4+2.5*p,skill)
 }else{
  move(x,y-9,p*.88+w*.14,()=>{
   for(let j=0;j<3;j++)move(0,0,j*tau/3,()=>{
    path('M-7 -3Q-24 -23 4 -27Q-5 -20 9 -8L4 0Z',shade(-27,-3,...amethyst),ink,2.6)
    line('M-9 -19L-4 -12','#adf4ff',2.4)
   })
   dot(0,0,11,'#403158',ink,2)
   gem(0,0,8,jade)
   if(skill)star(0,0,14)
  })
 }
 for(const [px,py] of [[78-p*6,126-w*2],[x-5,y+6]]){
  oval(px,py,14,10,shade(py-10,py+9,...pal),ink,3,-.15)
  line(`M${px-5} ${py+6}v-5m7 5v-6`,'#362544',2)
 }
}

type Point={x:number;y:number}
export type PulseTrail={id:MagnetId;start:number;from:Point;to:Point;burst:boolean}

// Anchor both ends to the strike, including the position before repulsion.
// Keep a fine two-tone arc visible between units when particles are off.
export function drawPulse(c:Ink,{id,from,to,burst}:PulseTrail,progress:number){
 const {move,line,oval,star}=painter(c)
 const dx=to.x-from.x,dy=to.y-from.y,len=Math.hypot(dx,dy)
 const color=magnetPaths[id].color
 move(from.x,from.y-12,Math.atan2(dy,dx),()=>{
  c.globalAlpha=1-progress*progress
  const bend=Math.min(14,len*.14)*Math.cos(progress*tau)
  const wire=`M0 0L${len*.36} ${bend}L${len*.57} ${-bend}L${len} 0`
  line(wire,ink,burst?9:6)
  line(wire,color,burst?6:3)
  if(burst)line(wire,'#ffffdf',2)
  const x=len*(.22+.68*progress)
  if(id==='lodestar')star(x,0,burst?19:12,'#fff9cb',progress*2)
  else if(id==='dynamo')oval(x,0,7,burst?20:13,'',color,4)
  else for(const a of [-8,2])line(`M${x+a} -10l9 10l-9 10`,color,4)
 })
}

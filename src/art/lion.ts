import {lionPaths,type LanceId,type LionId} from '../game/lion'
import {painter,outline as ink,flame,gold,jade,tau,type Ink} from './paint'

const bronze=['#fff1aa','#ed813d','#a43235','#512945']
const plume=['#efffff','#80f3d6','#299ca9','#244571']
const ruby=['#fffecb','#ff9167','#e43b65','#6a2458']

// An open ring with hooked blades. Both wheels and the travelling weapon
// share this profile. Its asymmetrical teeth make rotation legible at rest.
function wheel(c:Ink,x:number,y:number,r:number,spin:number){
 const {move,oval,path,line,shade}=painter(c)
 move(x,y,spin,()=>{
  oval(0,0,43,43,'',ink,10)
  oval(0,0,43,43,'',shade(-42,45,...gold),5)
  for(let i=0;i<6;i++)move(0,0,i*tau/6,()=>{
   path('M-22 -38Q0 -59 21 -49Q5 -46 5 -36L-4 -30L-6 -38Z',shade(-53,-31,...ruby),ink,2.6)
   line('M-12 -42Q-5 -48 7 -49','#fff1a2',2)
  })
 },r/54)
}

// The recruit's leaf-shaped spear pivots in its paw. A split silk pennant
// follows the shaft with a smaller counter-swing during the thrust.
export function sunSpear(c:Ink,w:number,p:number){
 const {move,path,line,shade,gem,star}=painter(c)
 move(119+4*p,115-8*p,.09+.16*p+.014*w,()=>{
  line('M0 27V-65',ink,9)
  line('M0 27V-65','#97422f',5)
  line('M-1 26V-63','#ffdb78',1.7)
  move(0,-48,w*.14-p*.22,()=>{
   path('M0 -4Q10 -3 11 8L16 13L10 12L10 19Q5 14 4 7L0 4Z',shade(-4,19,...flame),ink,2)
   line('M2 0Q8 1 9 8','#ffe28c',2)
  })
  path('M0 -91Q5 -76 12 -68L5 -54L0 -49L-5 -54L-12 -68Q-5 -76 0 -91Z',shade(-91,-51,...gold),ink,3)
  path('M0 -84L0 -58L-8 -68Z','#fffce3','')
  line('M1 -75L6 -67L2 -61','#b44a2b',2)
  gem(0,-50,8,flame)
  if(p>0)star(0,-81,5+3*p)
 })
}

export function lionMane(c:Ink,id:LionId,w:number,p:number,skill:boolean){
 const {move,path,line,oval,gem,shade,star}=painter(c)
 const royal=id==='royal',wings=id==='pinion',pal=royal?bronze:wings?plume:ruby
 if(wings){
  // Primaries lift from the shoulder, separately from the head and lance.
  for(const i of [-1,1])move(80+i*21,108,i*(.09*w-.08*p),()=>{
   for(let j=0;j<4;j++)move(0,0,i*(j*.32-.28),()=>{
    path('M0 3Q-46 -1 -49 -66L-34 -51L-36 -69Q-7 -54 2 -30Z',shade(-65,2,...plume),ink,3.5)
    line('M-43 -54L-20 -28L-8 -7M-30 -54L-23 -34','#fffdda',2.6)
   },-i,1)
  },.62,.92)
 }else if(royal){
  move(45,116,-.08+w*.05-p*.06,()=>{
   path('M22 -32Q-14 -27 -36 6L-19 3L-24 20Q-5 21 32 10Z',shade(-26,20,...bronze),ink,3)
   line('M-22 -3Q-7 -11 16 -10M-15 14L5 12','#ffcd55',3)
  })
 }else{
  wheel(c,76,78,67,w*.12+p*.43)
  for(const i of [-1,1])move(70+i*37,105,i*(.36+.08*w),()=>{
   path('M-10 -14L-8 37L0 28L10 37L8 -14Z',shade(-8,34,...ruby),ink,3)
   line('M-6 22L0 17L7 23','#ffda70',3)
  })
 }
 const count=royal?12:wings?9:11
 move(80,76,w*.024,()=>{
  for(let i=0;i<count;i++){
   const r=(royal?65:wings?56:54)+(i%2?0:3)+w+(skill?1:0)
   move(0,0,i*tau/count,()=>{
    path(royal?'M-20 -34L-18 -53L0 -68L18 -53L20 -34Z':
     'M-20 -28C-28 -52 -3 -51 3 -68Q28 -53 13 -30Z',shade(-68,-31,...pal),ink,3.3)
    if(royal){
     path('M-17 -53L0 -68L17 -53L6 -55L0 -44L-6 -55Z',shade(-66,-44,...gold),ink,2)
     line('M0 -62L0 -53','#fffbea',2.5)
    }else line('M-12 -43L1 -56L-1 -44',pal[0],2.6)
   },r/68)
  }
 })
 // Rounded ears keep the lion silhouette distinct from the pointed fox.
 for(const side of [-1,1])move(84+side*36,41,side*.32,()=>{
  oval(0,0,17,19,shade(-16,12,...gold),ink,3.2)
  oval(0,1,10,12,shade(-13,11,...bronze),ink,2)
 })
 if(skill){
  for(const side of [-1,1])star(80+side*61,37+side*w*5,11,pal[0],p)
 }
 gem(80,128,11,pal)
}

export function lionArms(c:Ink,id:LionId,w:number,p:number,skill:boolean){
 const {move,path,line,oval,gem,shade,star}=painter(c)
 const royal=id==='royal',wings=id==='pinion',pal=royal?flame:wings?jade:ruby
 if(royal){
  path('M49 43L44 18L68 32L85 7L104 31L126 17L120 43L87 55Z',shade(11,54,...gold),ink,3.2)
  path('M57 38L71 39L86 23L101 38L115 34L106 45L88 50L66 44Z',shade(28,48,...bronze),ink,2)
 }else if(wings){
  for(const side of [-1,1])move(87,44,side*w*.055,()=>{
   path('M-3 0Q18 -26 44 -34L34 -19L48 -21Q39 1 9 8Z',shade(-36,7,...plume),ink,3)
   line('M6 0L32 -19M18 -2L39 -14','#fffbcc',2.7)
  },side,1)
 }else{
  path('M49 45Q66 29 87 39Q109 30 124 43L104 48L87 56L71 48Z',shade(30,56,...ruby),ink,3)
  path('M68 30Q72 11 88 8Q83 22 98 14Q110 30 91 42Z',shade(8,40,...ruby),ink,2.6)
 }
 gem(87,41,10,pal)
 // Bracers and a short collar frame the muzzle without covering the eyes.
 path('M50 102Q81 119 114 104L111 118L84 128L53 117Z',shade(102,128,...pal),ink,3)
 line('M62 115L85 122L106 114','#fff3a9',3)
 gem(85,120,8,gold)
 if(id==='sunwheel'){
  wheel(c,121+4*p,113-p*15,28,w*.22+p*.7)
  if(skill)wheel(c,39,109-6*p,26,-p*1.25)
 }else{
  // The shaft pivots at the paw, with the point leading the thrust.
  move(119+4*p,116-7*p,.11+.12*p+.026*w,()=>{
   line('M0 27V-55',ink,10)
   line('M0 26V-54',royal?'#9a3342':'#184b69',5)
   line('M-2 22V-50','#ffe896',1.7)
   if(royal){
    path('M0 -88L11 -65L5 -57L15 -64Q19 -46 5 -38L0 -31L-5 -38Q-19 -46 -15 -64L-5 -57L-11 -65Z',shade(-88,-32,...gold),ink,3)
    path('M0 -84L0 -51L-8 -64Z','#fffcee','')
    line('M0 -76V-57M-10 -51L0 -42L10 -51','#b55628',2)
   }else{
    for(const side of [-1,0,1])move(0,-42,.32*side,()=>{
     path('M0 8Q-13 -16 0 -42Q12 -15 0 8Z',shade(-43,6,...plume),ink,2.6)
     line('M0 -31V-6','#ffffd4',2.1)
    },side?.74:1)
   }
   gem(0,-43,8,pal)
   if(skill){star(0,-68,14);star(-9,-30,7,'#fff4aa',w)}
  })
 }
 for(const [x,y] of [[54-3*p,119+2*w],[119+4*p,115-p*9]]){
  oval(x,y,12,10,shade(y-11,y+11,...gold),ink,3,-.28)
  line(`M${x-5} ${y+5}l1 -5m6 5l1 -5`,'#9e4e28',1.8)
 }
}

type Point={x:number;y:number}
export type LanceTrail={id:LanceId;start:number;from:Point;to:Point;burst:boolean}

// A trail follows the affected lane behind the actors. Removing ambient
// particles only removes the soft halo, never the direction of the attack.
export function drawLance(c:Ink,{id,from,to,burst}:LanceTrail,progress:number,rich:boolean){
 const {move,line,path,glow}=painter(c)
 const color=id==='dawn'?'#ffdb78':lionPaths[id].color
 // Only project the endpoints. Rotating the weapon preserves round wheels
 // and feather proportions when portrait lanes have a different width.
 const dx=to.x-from.x,dy=to.y-from.y,length=Math.hypot(dx,dy)
 move(from.x,from.y-12,Math.atan2(dy,dx),()=>{
  c.globalAlpha=1-progress*progress
  const head=length*(1-(1-progress)**3),tail=head*progress
  const track=`M${tail} 0H${head}`
  line(track,ink,burst?10:7)
  line(track,color,burst?7:4)
  if(burst)line(track,'#fffde4',2)
  if(rich)glow(head,0,burst?36:24,color+'ba')
  if(id==='sunwheel')wheel(c,head,0,burst?22:16,progress*tau)
  else move(head,0,0,()=>{
   if(id==='royal'){
    path('M17 0L-7 -10L-15 -5L-8 -15Q-24 -13 -27 0Q-24 13 -8 15L-15 5L-7 10Z',color,ink,2)
    path('M11 0L-7 -6L-2 0Z','#fff6cf','')
   }else if(id==='dawn'){
    path('M13 0L-8 -8L-21 0L-8 8Z',color,ink,2)
    path('M8 0L-8 -5L-15 0Z','#fffbe5','')
   }else path('M11 0L-21 -10L-13 0L-21 10Z',color,ink,2)
   line('M3 0H-10','#fff',2.5)
   if(id==='pinion')line('M-20 -4L-32 -12M-20 4L-32 12',color,4)
  },burst?1.3:1)
 })
}

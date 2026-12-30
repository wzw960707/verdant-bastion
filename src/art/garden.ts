import {rng} from '../game/content'
import type {cropProgress} from '../game/profile'
import {painter,ice,jade,lime,violet,tau,type Ink} from './paint'

export type CropStage=ReturnType<typeof cropProgress>['stage']

// The bed is painted once. The independent plant layer can spring up from
// the soil without moving the timber, path or leaves behind it.
export function paintBed(c:Ink,slot:number){
 const {box,path,line,shade,oval,dot,leaf,move,glow}=painter(c)
 const random=rng(172+slot),wood='#563226'
 box(0,0,320,200,0,shade(0,105,'#66bba4','#d6ef9b','#98bc50'))
 // Glass panes, sunlight and a distant hedge.
 for(let x=-40;x<=320;x+=80){
  line(`M${x} 0l-19 94`,'#27685152',7)
  line(`M${x+3} 0l-19 94`,'#e6ffbd99',2)
 }
 line('M0 29Q160 13 320 29','#296c555c',6)
 path('M85 0h58L74 99H-5ZM160 0h16L94 98H79Z','#fffdd62e','')
 glow(124,28,95,'#fffeadcc')
 for(let x=-20;x<350;x+=21){
  oval(x,77,26,17+random()*33,shade(45,88,'#8acb68','#307653'))
 }
 box(0,76,320,125,0,shade(78,200,'#6eac47','#aec844','#48883d'))
 for(const y of [59,76]){
  line(`M0 ${y}h320`,'#815530',10)
  line(`M0 ${y-2}h320`,'#edb569',6)
 }
 for(let x=12;x<320;x+=49){
  box(x,44,14,47,4,shade(44,90,'#ffe290','#bf713b'),'#85502c',2)
  dot(x+7,59,2,'#825239')
 }
 for(const side of [0,1])move(side*320,0,0,()=>{
  for(let i=0;i<10;i++){
   leaf(random()*53,-4,20+random()*39,2+random()*1.55,lime)
   leaf(random()*65,94,19+random()*37,-.8+random()*2,lime)
  }
  for(let i=0;i<11;i++)dot(random()*75,72+random()*25,1+random()*3,['#fff9b2','#ff9d50','#ffeff2'][i%3])
 },side?-1:1,1)
 for(let i=0;i<95;i++){
  const x=random()*320,y=90+random()*110
  oval(x,y,1+random()*5,1+random()*1.5,i%2?'#3675347a':'#e2ee6975')
 }
 // Raised plank frame with three tilled rows and a bevel along its front.
 oval(160,167,146,25,'#24492292')
 path('M52 84H268L300 156V176Q300 183 290 183H30Q20 183 20 176V156Z',shade(139,183,'#c27939','#99512d','#733a28'),wood,4)
 path('M56 82H264Q270 82 274 90L301 154Q305 164 296 164H24Q15 164 19 154L46 90Q50 82 56 82Z',shade(82,164,'#e9a955','#ffda79'),wood,3)
 path('M57 91H263L288 155H32Z',shade(92,159,'#522a23','#80452d','#5a2c24'),wood,2)
 for(let j=0;j<3;j++){
  const x=46-j*6,y=108+j*20
  path(`M${x} ${y}q3 -16 25 -14H${296-x}q21 -1 24 14Q160 ${y+7} ${x} ${y}Z`,shade(y-15,y+4,'#da8b4a','#a45630','#683321'),'#61321e',1.6)
  for(let i=0;i<38;i++){
   oval(x+12+random()*(296-x*2),y-11+random()*11,1+random()*3,1.7,i%3?'#693924a6':'#e5a765')
  }
 }
 line('M29 159H290M49 86H260','#fff4af',2)
 line('M43 171Q90 167 112 172T207 172M223 176H270','#cf8644',2)
 for(const x of [28,272]){
  box(x,157,20,27,4,'#97603b',wood,2.5)
  dot(x+10,170,4,'#ffcf71',wood,1.6)
 }
 // Each bed has a numbered wooden plant marker.
 move(60,87,-.12,()=>{
  box(-4,-14,8,32,2,'#bd763b',wood,2)
  box(-21,-36,42,31,5,shade(-36,-5,'#ffec9f','#e8a049'),wood,3)
  c.fillStyle=wood;c.textAlign='center';c.font='bold 24px sans-serif'
  c.fillText(String(slot+1),0,-12)
 })
 for(const x of [12,307]){
  for(let i=0;i<6;i++)leaf(x,186,18+random()*23,random()*2.4-1.2,lime)
  for(let i=0;i<3;i++){
   const px=x+(random()-.5)*31,py=152+random()*36
   for(let j=0;j<5;j++)dot(px+Math.sin(j*tau/5)*5,py+Math.cos(j*tau/5)*5,3.5,'#fff8cc')
   dot(px,py,3.2,'#ffac26')
  }
 }
}

export function paintCrop(c:Ink,crop:number,stage:CropStage){
 const {path,line,leaf,shade,grad,move,oval,dot,star,glow,gem}=painter(c)
 const ripe=stage==='ripe',young=stage==='seedling'
 const foliage=[lime,['#f7ceff','#a38bea','#306f92'],jade][crop]
 const edge=['#23442d','#382c62','#174d58'][crop]
 const stem=(d:string)=>{
  line(d,edge,9)
  line(d,foliage[1],5)
 }
 move(80,143,0,()=>{
  oval(0,1,young?24:53,8,'#2d172c57')
  if(ripe)glow(0,-65,77,'#fff6a0b0')
  if(young){
   stem('M0 0Q-8 -20 1 -38')
   leaf(-3,-17,43,-1.12,foliage,edge)
   leaf(0,-30,47,.95,foliage,edge)
   if(crop===0)leaf(0,-34,25,-.28,lime,edge)
   if(crop===1)gem(0,-45,10,violet,edge)
   if(crop===2)dot(-19,-35,7,grad(-21,-38,10,...ice),edge,2)
   return
  }
  move(0,0,0,()=>{
   for(const side of [-1,1]){
    leaf(side*4,-8,67,side*1.19,foliage,edge)
    leaf(side*3,-28,64,side*.84,foliage,edge)
   }
   if(crop===0){
    stem('M0 0Q-3 -85 12 -100M0 -30Q-9 -68 -35 -73M0 -19Q13 -55 36 -55')
    leaf(3,-75,54,-.75,lime,edge)
    leaf(7,-78,52,.62,lime,edge)
    for(const [x,y,r] of [[7,-88,25],[-34,-53,23],[34,-39,20],[-5,-23,18]]){
     const size=ripe?r:r*.53
     dot(x,y,size,grad(x-size*.28,y-size*.4,size*1.4,...(ripe?['#ffcb9b','#ff5267','#a10e50']:lime)),'#552638',3)
     for(let j=-1;j<=1;j++)leaf(x,y-size*.71,size*.74,j*1.3,lime,edge)
     star(x-3,y+1,size*.62,'#fff694',.25)
     dot(x+size*.55,y+size*.21,size*.11,'#fff6b4')
    }
   }else if(crop===1){
    for(const tilt of [-.83,.83,0])move(0,-4,tilt,()=>{
     stem('M0 0Q-5 -50 0 -97')
     for(let i=0;i<4;i++)for(const side of [-1,1]){
      leaf(-2,-16-i*18,40-i*4,side*1.05,foliage,edge)
     }
     if(ripe)gem(0,-103,21,violet,edge)
     else leaf(0,-83,33,0,foliage,edge)
    },tilt?.66:1)
   }else{
    stem('M0 -2Q-21 -57 1 -83')
    for(const side of [-1,1])leaf(0,-8,52,side*.58,jade,edge)
    move(0,-82,0,()=>{
     if(ripe){
      for(let i=0;i<8;i++)move(0,0,i*tau/8,()=>{
       path('M0 3Q-36 -19 0 -53Q36 -19 0 3Z',shade(-52,0,'#fffef6','#9ffaff','#4f8ae9'),edge,2.5)
       line('M0 -14V-38','#fff',2)
      })
      dot(0,0,24,shade(-24,22,'#fffa9f','#ed9e46'),edge,2)
      path('M0 -28C-3 -15 -32 15 0 18C32 15 3 -15 0 -28Z',shade(-25,16,...ice),edge,2)
      star(-5,-3,8)
     }else{
      path('M0 18Q-42 -1 0 -42Q42 -1 0 18Z',shade(-42,18,...ice),edge,3)
      for(const side of [-1,1])leaf(0,15,39,.85*side,jade,edge)
     }
    })
   }
  },ripe?1:.78)
  if(ripe){
   star(-57,-99,12);star(54,-114,8);star(66,-66,10,'#fffd9a')
  }
 })
}

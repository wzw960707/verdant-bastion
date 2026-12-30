import {rng} from '../game/content'
import type {CareTool,cropProgress} from '../game/profile'
import {painter,ice,jade,lime,violet,tau,type Ink} from './paint'

export type CropStage=ReturnType<typeof cropProgress>['stage']

// Keep the numbered marker and rim in the same colour as the row preview.
const bedTrim=[
 {rim:'#e9a955',edge:'#ffda79',sign:'#ffec9f'},
 {rim:'#36a493',edge:'#8becbe',sign:'#deffdb'},
 {rim:'#9671cc',edge:'#dfacff',sign:'#fff1ff'},
]

// The bed is painted once. The independent plant layer can spring up from
// the soil without moving the timber, path or leaves behind it.
export function paintBed(c:Ink,slot:number,surplusCrop?:number){
 const {box,path,line,shade,oval,dot,leaf,move,glow}=painter(c)
 const random=rng(172+slot),wood='#563226'
 const trim=bedTrim[Math.floor(slot/3)]??bedTrim[0]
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
 path('M56 82H264Q270 82 274 90L301 154Q305 164 296 164H24Q15 164 19 154L46 90Q50 82 56 82Z',shade(82,164,trim.rim,trim.edge),wood,3)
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
  box(-21,-36,42,31,5,shade(-36,-5,trim.sign,trim.edge),wood,3)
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
 if(surplusCrop!==undefined){
  for(const x of [84,236])move(x,140,0,()=>{
   c.translate(-80,-143)
   paintCrop(c,surplusCrop,'ripe')
  },.55)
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

// Draw around the origin in a 64 × 64 box. The toolbar and the moving
// tools use the same artwork, including the position of the spout.
export function paintTool(c:Ink,tool:CareTool){
 const {path,line,box,dot,oval,leaf,shade,star}=painter(c)
 if(tool==='water'){
  const edge='#143a59'
  for(const [color,w] of [[edge,8],['#82f7ff',4]] as const){
   line('M14 -8C34 -18 32 10 16 10M-6 -10Q2 -36 14 -10',color,w)
  }
  path('M-5 14L-26 -7L-20 -13L2 2Z',shade(-12,14,...ice),edge)
  path('M-30 -6L-21 -18L-16 -11L-23 -3Z','#ffe26c',edge,2.5)
  box(-12,-10,32,33,7,shade(-10,23,...ice),edge)
  oval(4,-9,16,5,'#216fb6',edge,2)
  line('M-10 -7Q2 0 18 -7','#d5ffff',3)
  path('M4 -2Q-10 16 4 17Q18 16 4 -2Z','#ffef92',edge,2)
  dot(2,10,2.4,'#fff')
 }else if(tool==='feed'){
  const edge='#63341f'
  path('M-8 -13L-16 -25Q-3 -21 7 -28L15 -24L7 -12Z',shade(-28,-13,'#fff6b2','#e79742'),edge)
  path('M-8 -14C-18 -9 -31 17 -19 23Q-6 30 18 24C33 19 17 -10 8 -14Z',shade(-14,27,'#fff7b9','#ffcb54','#e08a32'),edge)
  line('M-11 -13H10M7 -12Q18 -13 21 -5M10 -12L14 0','#a24028',4)
  line('M-17 6Q-21 14 -17 18','#fff8cf',3)
  leaf(1,16,23,.59,lime)
  leaf(1,16,17,-.77,jade)
  star(17,9,6)
 }else{
  const edge='#164840'
  path('M-8 -10L-17 3L-12 5L-1 -8','#ff9b59',edge,2.5)
  path('M-21 -19H7Q22 -18 24 -8H6V-2H-6V-11H-21Z',shade(-19,-4,'#fffdad','#f67948'),edge)
  box(-27,-22,8,14,2,'#ffc853',edge)
  path('M-6 -3H8Q16 1 18 19Q19 27 11 27H-10Q-17 27 -15 17L-11 5Z',shade(-3,27,...jade),edge)
  box(-8,-6,17,7,2,'#ffdf70',edge,2)
  line('M-7 7L-10 17','#eefff5',3)
  star(4,13,10)
  for(const y of [-22,-15,-8])dot(-30,y,1.5,'#fff')
 }
}

function paintGrub(c:Ink){
 const {line,dot,oval,shade}=painter(c),edge='#522036'
 line('M-10 -5L-15 -15M-4 -5L0 -16',edge,2)
 for(const x of [13,6,0,-7]){
  oval(x,7,3,4,edge)
  dot(x,1,x===-7?10:7,shade(-6,8,'#ffe67c','#ff7558','#bb284b'),edge,2)
 }
 for(const x of [-11,-4]){
  oval(x,0,2,3,edge)
  dot(x-.5,-1,1,'#fff')
 }
 line('M-14 -5L-9 -3M-5 -3L0 -5',edge,1.8)
}

// Status stays visible without motion or sound. Draw in bed coordinates.
export function paintNeeds(c:Ink,needs:readonly CareTool[],young:boolean){
 const {move,oval,dot,path,shade}=painter(c)
 if(needs.includes('spray'))move(193,young?109:91,.2,()=>paintGrub(c))
 needs.forEach((tool,i)=>{
  const edge={water:'#145489',feed:'#995222',spray:'#8c2833'}[tool]
  move(i===1?278:263,32+i*52,0,()=>{
   oval(0,4,24,24,'#18362566')
   path('M-19 13Q-22 16 -32 19L-12 21A24 24 0 1 0 -19 13Z','#fffbe0',edge,3)
   if(tool==='water'){
    path('M0 -18C-2 -11 -26 13 0 16C26 13 2 -11 0 -18Z',shade(-18,15,...ice),edge,2.3)
    dot(-4,4,3,'#fff')
   }else if(tool==='feed')move(0,0,.1,()=>paintTool(c,tool),.67)
   else paintGrub(c)
  })
 })
}

type GardenEffect=CareTool|'harvest'
const unit=(t:number)=>Math.max(0,Math.min(1,t))

// Each frame is a function of elapsed time, so background tabs and slow
// devices can skip frames without accumulating particles or timers.
export function paintGardenEffect(c:Ink,tool:GardenEffect,t:number){
 const {move,glow,oval,dot,star,shade}=painter(c)
 const harvest=tool==='harvest',water=tool==='water',spray=tool==='spray'
 const random=rng(819)
 c.save()
 c.globalAlpha=unit((1-t)*5)
 if(harvest){
  glow(160,106,112,'#ffe65bea')
  oval(160,127,116*t,36*t,'','#fffac4',4*(1-t))
  for(let i=0;i<30;i++){
   const a=tau*random(),r=(50+random()*104)*(1-(1-t)**3)
   const x=160+Math.cos(a)*r,y=121+Math.sin(a)*r*.62-150*t+152*t*t
   star(x,y,(5+random()*11)*Math.sin(Math.PI*t),i%2?'#fffad1':'#ffcb3d',a+t*5)
  }
 }else{
  const pour=unit(t*5)*unit((.9-t)*5)
  const angle=water?-.7:spray?-.4+Math.sin(t*25)*.09:-1.94
  move(248+(1-pour)*24,spray?68:52,angle*pour,()=>paintTool(c,tool),1.48*pour)
  if(spray){
   for(let i=0;i<34;i++){
    const f=(t-.14-random()*.48)/.37
    if(f<0||f>1)continue
    const x=207-(76+random()*53)*f,y=60+(random()-.2)*86*f
    glow(x,y,5+f*27,'#d2ffeddb')
    dot(x,y,1+random()*3,'#f4ffeb')
   }
   const fly=unit((t-.23)*1.65)
   move(193-135*fly,102-280*fly+364*fly*fly,fly*11,()=>paintGrub(c),1-fly)
  }else{
   for(let i=0;i<23;i++){
    const f=(t-.14-random()*.46)/.31
    if(f<0||f>1)continue
    const x=(water?208:219)-(27+random()*78)*f,y=62+81*f*f
    if(water)oval(x,y,3,6,shade(y-5,y+5,...ice),'#deffff',1,.6)
    else dot(x,y,3+random()*2,'#ffdc60','#94451e',1.3)
   }
   if(water){
    for(let i=0;i<4;i++){
     const f=unit((t-.37-.09*i)*3)
     if(f>0&&f<1)oval(119+25*i,142+5*(i%2),22*f,6*f,'#98ffff5a','#d1ffff',2*(1-f))
    }
   }
  }
  const burst=unit((t-.4)/.6)
  if(burst>0){
   glow(160,115,72,(water?'#72efff':spray?'#95ffac':'#ffe545')+'99')
   for(let i=0;i<13;i++){
    star(85+random()*150,143-(44+random()*91)*burst,(5+random()*8)*Math.sin(Math.PI*burst),
     water?'#dcffff':spray?'#ebffc2':'#fff579',burst*3)
   }
  }
 }
 c.restore()
}

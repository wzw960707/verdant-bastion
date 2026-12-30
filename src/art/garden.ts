import {rng} from '../game/content'
import {crops,type CareTool,type cropProgress} from '../game/profile'
import {painter,flame,gold,ice,jade,lime,violet,wood,stops,tau,type Ink} from './paint'

export type CropStage=ReturnType<typeof cropProgress>['stage']

// Keep the distant hedge simple. Only foreground leaves have a folded blade,
// branching veins and occasional beads of water.
function gardenBrush(c:Ink){
 const p=painter(c)
 const {move,oval,dot,grad,shade,path,line}=p
 const across=(left:number,right:number,...colors:string[])=>
  stops(c.createLinearGradient(left,0,right,0),colors)
 function dew(x:number,y:number,r:number){
  oval(x+r*.12,y+r*.36,r*1.04,r*.85,'#082f456b')
  dot(x,y,r,grad(x-r*.26,y-r*.46,r*1.55,'#ffffffed','#6ae5fad9','#147d988f','#ccfff9'),'#0b576b99',r*.16)
  oval(x-r*.31,y-r*.37,r*.36,r*.23,'#fff','',0,-.62)
  oval(x+r*.17,y+r*.61,r*.46,r*.15,'#dbfffd','',0,-.21)
 }
 function leaf(x:number,y:number,size:number,angle:number,pal:string[],edge:string,wet=false){
  move(x,y,angle,()=>{
   path('M0 0C-18 -5 -18 -26 0 -40C10 -29 23 -10 0 0Z',shade(-40,0,...pal),edge,2.25)
   path('M0 -1Q6 -20 0 -39C9 -28 21 -11 0 -1Z',shade(-39,0,'#1d32501a','#11335166'),'')
   path('M-11 -16Q-11 -28 0 -38L-6 -24Z','#ffffef70','')
   line('M0 -1Q5 -19 0 -36','#f4ffe4d9',1.65)
   line('M2 -10Q-5 -14 -8 -20M2 -19Q-3 -22 -5 -27M2 -15Q8 -19 9 -24M2 -25L6 -29','#f7ffe6a6',1.15)
   if(wet)dew(-5,-17,3.7)
  },size/40)
 }
 function petal(angle:number,length:number,width:number,pal:string[],edge='#362845'){
  move(0,0,angle,()=>{
   path('M0 4C-21 -6 -23 -24 0 -44C22 -25 22 -7 0 4Z',shade(-44,4,...pal),edge,2.5)
   path('M0 -42Q-7 -18 0 3Q30 -14 0 -42Z',shade(-42,2,'#9656b511','#4d1a675c'),'')
   path('M-12 -21Q-10 -33 0 -41L-6 -26Z','#ffffff93','')
   line('M0 -4Q-4 -18 0 -35M-2 -12Q-9 -18 -9 -25M1 -9Q8 -16 10 -24','#fffde9a6',1.6)
  },width/33,length/44)
 }
 return {...p,across,dew,leaf,petal}
}

// Keep the numbered marker and rim in the same colour as the row preview.
const bedTrim=[
 {rim:'#e9a955',edge:'#ffda79',sign:'#ffec9f'},
 {rim:'#36a493',edge:'#8becbe',sign:'#deffdb'},
 {rim:'#9671cc',edge:'#dfacff',sign:'#fff1ff'},
]

function paintSoil(c:Ink,slot:number,watered:boolean){
 const {path,move,oval,shade,line,dot}=painter(c)
 // The same clods stay in place when the player waters the bed.
 const random=rng(2182+slot)
 const clay=watered?['#a36b53','#724032','#452536','#311d2b']:['#edac63','#b66839','#874029','#522623']
 const ridge='M-107 14Q-103 2 -91 3Q-80 -1 -70 2Q-45 -2 -32 2Q-10 -1 11 2Q27 -2 44 2Q56 0 69 2Q97 -2 103 10L107 15Q75 20 46 17Q26 20 -3 17Q-25 20 -53 17Q-94 20 -107 14Z'
 path('M57 91H263L288 155H32Z',shade(91,155,'#2f1a23','#653225','#371b1e'),'#49241e',2.5)
 for(let row=0;row<3;row++)move(160,93+row*20,0,()=>{
  path(ridge,shade(0,19,...clay),'#3a1e1eda',1.8)
  path('M-101 11Q-90 7 -81 10T-51 9Q-41 13 -24 10T14 11Q30 7 45 10Q59 12 70 9Q84 7 103 13Q51 19 0 14Q-55 19 -101 11Z','#32162838','')
  line('M-95 5Q-83 2 -72 4M-65 3L-54 2M-26 4Q-15 2 -7 3M16 3Q29 0 41 4M69 4Q85 1 93 5',watered?'#f5caab66':'#ffd593af',1.8)
  for(let i=0;i<12;i++){
   const x=-93+i*16+random()*9,y=4+random()*8,r=2+random()*3.7
   oval(x+1,y+2,r*1.38,r*.56,'#30131d7a')
   oval(x,y,r,r*.65,i%4?clay[1]:'#ae7c62',clay[2],.9)
   oval(x-r*.31,y-r*.27,r*.62,r*.22,i%4?clay[0]:'#ffe5aaad','',0,-.22)
  }
  for(let i=0;i<33;i++){
   const x=random()*198-99,y=4+random()*11
   oval(x,y,.8+random()*1.4,.5+random()*.65,i%3?'#39172394':'#ffdd966e','',0,random()-.5)
  }
  for(const x of [-67,-16,49])move(x+random()*12,10+random()*4,0,()=>{
   if(watered){
    oval(0,0,8,2.6,'#332339b5')
    line('M-6 0Q-3 -2 1 -1','#a8f3ffbc',1.4)
    dot(4,0,1,'#ebfff7')
   }else{
    line('M-8 1L-3 -1L2 0L5 -3M2 0L6 2','#53231f91',1.5)
    line('M-6 2L-3 0','#ffc67f82',1)
   }
  })
 },1+row*.073,1)
 line('M57 94L35 152M264 94L285 151','#3917248a',3)
}

// The bed is painted once. The independent plant layer can spring up from
// the soil without moving the timber, path or leaves behind it.
export function paintBed(c:Ink,slot:number,surplusCrop?:number,watered=false){
 const {box,path,line,shade,grad,oval,dot,leaf,move,glow}=painter(c)
 const random=rng(172+slot),wood='#563226'
 const trim=bedTrim[Math.floor(slot/3)]??bedTrim[0]
 box(0,0,320,200,0,shade(0,105,'#56aba9','#c8e9a1','#99bc65'))
 // Glass panes, sunlight and a distant hedge.
 for(let x=-40;x<=320;x+=80){
  line(`M${x} 0l-19 94`,'#27685152',7)
  line(`M${x+3} 0l-19 94`,'#e6ffbd99',2)
 }
 line('M0 29Q160 13 320 29','#296c555c',6)
 path('M85 0h58L74 99H-5ZM160 0h16L94 98H79Z','#fffdd62e','')
 glow(96,19,93,'#fff8b9ca')
 for(const [x,y,r] of [[63,16,3],[72,9,1.7],[224,31,2],[235,18,3.2],[239,12,1.5]]){
  oval(x,y,r,r*1.3,'#8ce9ff40','#e8fff6aa',.9)
  dot(x-1,y-1,r*.41,'#fff')
 }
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
 oval(163,170,148,24,'#24492292')
 oval(160,174,141,14,'#16341870')
 path('M52 84H268L300 156V176Q300 183 290 183H30Q20 183 20 176V156Z',shade(139,183,'#c27939','#99512d','#733a28'),wood,4)
 path('M56 82H264Q270 82 274 90L301 154Q305 164 296 164H24Q15 164 19 154L46 90Q50 82 56 82Z',shade(82,164,trim.rim,trim.edge),wood,3)
 paintSoil(c,slot,watered)
 line('M25 158L52 86H264M291 156L267 95M29 159H290','#fffad7bd',2.4)
 line('M32 154L23 162M288 154L297 162M58 91L50 83M262 91L270 83','#622b2885',1.6)
 // Reflected light under the bevel and paired curves around the knots.
 line('M44 167H274','#f4ad604f',2)
 line('M44 171Q77 166 107 172T166 172T230 173L272 170M104 179Q130 176 149 178M214 179L254 177','#e49b54',1.55)
 line('M55 176Q72 172 92 176T143 176M172 177Q197 168 227 176','#71351f',1.6)
 oval(199,174,9,3.6,'#874020','#e39b54',1.2)
 oval(197,174,4,1.6,wood)
 for(const x of [28,272]){
  box(x,157,20,27,4,shade(157,184,'#e8994b','#99532e','#623329'),wood,2.5)
  line(`M${x+3} 165v-4h13`,'#ffda92',1.8)
  dot(x+10,171,5.3,grad(x+8,168,8,...gold),wood,1.8)
  line(`M${x+8} 173l4 -4`,'#95522d',1.6)
 }
 // Each bed has a numbered wooden plant marker.
 move(60,87,-.12,()=>{
  box(-4,-14,8,32,2,'#bd763b',wood,2)
  box(-21,-33,42,31,5,'#85412b',wood,2)
  box(-21,-36,42,31,5,shade(-36,-5,trim.sign,trim.edge),wood,3)
  line('M-17 -27V-32H14','#fffdd9',2.2)
  for(const x of [-15,15])dot(x,-20,1.8,'#834731')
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

// A pearl of water for the dew flower and its matching care prompt.
function waterDrop(c:Ink,x:number,y:number,scale=1){
 const {move,path,grad,oval,line,dot}=painter(c)
 move(x,y,0,()=>{
  path('M0 -19C-3 -11 -14 -4 -14 4A14 13 0 0 0 14 4C14 -4 3 -11 0 -19Z',
   grad(-5,-5,23,'#eeffff','#6aefff','#168adb','#234caa'),'#134d79',2.3)
  path('M-12 4Q-6 14 11 5Q7 16 -3 14Q-10 13 -12 4Z','#74fffb','')
  line('M-3 -8Q-8 -2 -8 1','#fff',3)
  oval(5,10,3,1.35,'#efffff','',0,-.55)
  dot(-6,6,1.6,'#defeff')
 },scale)
}

export function paintCrop(c:Ink,crop:number,stage:CropStage){
 const {path,line,leaf,petal,dew,shade,grad,move,oval,dot,star,glow,gem}=gardenBrush(c)
 const ripe=stage==='ripe',young=stage==='seedling'
 const art=crops[crop].art
 const foliage=art==='berry'?lime:art==='fern'?['#f7ceff','#a38bea','#306f92']:jade
 const edge=art==='berry'?'#23442d':art==='fern'?'#382c62':'#174d58'
 const stem=(d:string)=>{
  line(d,edge,9)
  line(d,foliage[1],5)
  move(-1,0,0,()=>line(d,foliage[0],1.6))
 }
 move(80,143,0,()=>{
  move(2,1,0,()=>glow(0,0,young?33:62,'#210b27c2'),1,young?.27:.19)
  oval(0,1,young?12:23,3,'#29102a69')
  if(ripe)glow(0,-65,74,'#fff6a0ab')
  if(art!=='berry'&&art!=='fern'&&art!=='dew'){
   paintVariety(c,art,stage)
   return
  }
  if(young){
   stem('M0 0Q-8 -20 1 -38')
   leaf(-3,-17,43,-1.12,foliage,edge,art!=='dew')
   leaf(0,-30,47,.95,foliage,edge,true)
   if(art==='berry')leaf(0,-34,25,-.28,lime,edge)
   if(art==='fern')gem(0,-45,10,violet,edge)
   if(art==='dew')waterDrop(c,-20,-35,.55)
   return
  }
  move(0,0,0,()=>{
   for(const side of [-1,1]){
    leaf(side*4,-8,67,side*1.19,foliage,edge,side<0)
    leaf(side*3,-28,64,side*.84,foliage,edge)
   }
   if(art==='berry'){
    stem('M0 0Q-3 -85 12 -100M0 -30Q-9 -68 -35 -73M0 -19Q13 -55 36 -55')
    leaf(3,-75,54,-.75,lime,edge)
    leaf(7,-78,52,.62,lime,edge,true)
    for(const [x,y,r] of [[7,-88,25],[-34,-53,23],[34,-39,20],[-5,-23,18]]){
     const size=ripe?r:r*.53
     move(x,y,0,()=>{
      dot(0,0,24,grad(-9,-10,34,...(ripe?['#ffdab0','#ff6975','#e82551','#860e47']:lime)),'#50203b',3)
      path('M-16 13Q7 25 21 -2Q20 16 4 21Q-9 22 -16 13Z','#ffad877a','')
      for(let j=-1;j<=1;j++)leaf(0,-16,17,j*1.35,lime,edge)
      oval(-12,-8,6,3.1,'#fff9d8','',0,-.69)
      star(-2,1,14,'#ffef73',.19)
      star(-3,0,8,'#fffede',.19)
      for(const [sx,sy] of [[-11,9],[12,-5],[14,5],[6,14]]){
       oval(sx,sy+1,1.7,2.4,'#88163873')
       oval(sx,sy,1.25,1.9,'#ffe984')
      }
     },size/24)
    }
   }else if(art==='fern'){
    for(const tilt of [-.83,.83,0])move(0,-4,tilt,()=>{
     stem('M0 0Q-5 -50 0 -97')
     for(let i=0;i<4;i++)for(const side of [-1,1]){
      leaf(-2,-16-i*18,40-i*4,side*1.05,foliage,edge,i===1&&side>0)
     }
     if(ripe){
      glow(0,-99,33,'#ffdefdcc')
      gem(0,-102,21,violet,edge)
      path('M-16 -108L-6 -94L0 -76L-14 -89Z','#66dffc80','')
      line('M-15 -109L-7 -116M6 -87L12 -93','#fff',2.2)
      star(-8,-114,7)
     }else leaf(0,-83,33,0,foliage,edge,true)
    },tilt?.66:1)
   }else{
    stem('M0 -2Q-21 -57 1 -83')
    for(const side of [-1,1])leaf(0,-8,52,side*.58,jade,edge,side>0)
    move(0,-82,0,()=>{
     if(ripe){
      for(const offset of [1,0])for(let i=0;i<4;i++){
       petal((2*i+offset)*tau/8,offset?49:54,33,offset?ice:['#fffef6','#b2f9ff','#478eee'],edge)
      }
      dew(32,-23,4)
      dew(-38,4,5)
      dot(0,0,25,grad(-9,-8,36,...gold),edge,2.4)
      for(let i=0;i<12;i++)dot(Math.cos(i*tau/12)*21,Math.sin(i*tau/12)*21,1.9,'#fffbd3')
      waterDrop(c,0,-3,1.18)
      star(-8,-6,7)
     }else{
      path('M0 18Q-42 -1 0 -42Q42 -1 0 18Z',shade(-42,18,...ice),edge,3)
      line('M-2 -33Q-15 -19 -10 -9','#fff',3.5)
      dew(6,-18,4)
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

type Variety=Exclude<typeof crops[number]['art'],'berry'|'fern'|'dew'>
const rose=['#fff2bd','#ff8ca0','#d6366b']
const silver=['#ffffff','#bde4eb','#718fba']
const twilight=['#b2f6ff','#8985dc','#442373']
const rainbow=['#ffbff1','#ffdb6b','#64ffca','#7ba6ff','#a462db']
const leaves:Record<Variety,string[]>={
 shoot:jade,lotus:jade,orchid:lime,sunflower:lime,peach:lime,bamboo:jade,pepper:lime,
 acorn:jade,bell:ice,butterfly:twilight,wheat:gold,lantern:jade,mushroom:twilight,
 vine:lime,thistle:twilight,pine:jade,shell:ice,aurora:twilight,dragon:jade
}

// Local origin is the soil line. A seedling carries a small identifying bud.
// New stems, opening petals and fruit appear as the plant progresses.
function paintVariety(c:Ink,art:Variety,stage:CropStage){
 const {path,line,leaf,petal,dew,shade,grad,across,move,oval,dot,box,star,gem,glow}=gardenBrush(c)
 const young=stage==='seedling',ripe=stage==='ripe'
 const foliage=leaves[art],edge='#183f42',ink='#362845',sides=[-1,1]
 function stem(d:string,color=foliage[1],width=6){
  line(d,edge,width+4)
  line(d,color,width)
  move(-width*.22,0,0,()=>line(d,'#fff7bf94',width*.25))
 }
 function rosette(angle=1.2){
  for(const side of sides){
   leaf(side*3,-2,young?46:62,side*angle,foliage,edge,side<0)
   if(!young)leaf(side*3,-8,52,side*(angle-.48),foliage,edge,side>0)
  }
 }
 // A branch on each side develops after the first central bud.
 const branches=young?[0]:ripe?[-1,1,0]:[-1,0]
 move(0,0,0,()=>{
  switch(art){
   case 'shoot':
    for(const side of branches)move(0,0,side*.61,()=>{
     path('M-25 -29L-18 -93L0 -128L18 -93L25 -29L0 -4Z',
      shade(-124,-15,...(ripe?rainbow:ice)),ink,3)
     path('M0 -128L-7 -89L-8 -32L-25 -29L-18 -93Z','#ffffff99','')
     path('M0 -128L18 -93L25 -29L8 -41L7 -86Z','#4d248f59','')
     line('M-17 -93L7 -86L18 -93M7 -86L8 -41','#fff7d5',2)
     path('M-14 -65L6 -83V-71L-15 -52ZM-14 -48L6 -66V-62L-14 -44Z','#fff8f696','')
     path('M-7 -89L7 -86L0 -127Z','#fff0fb75','')
     line('M-8 -32L8 -41L23 -30M-15 -90L-19 -43','#f4fcffb8',1.8)
     if(ripe)star(-10,-86,10)
     if(!young)for(const s of sides)leaf(0,-17,54,.51*s,jade,edge)
    },side?.67:1)
    rosette()
    break
   case 'lotus':
    for(const side of sides)move(0,0,0,()=>{
     oval(26,-15,39,17,shade(-35,0,...jade),edge,3,-.28)
     path('M20 -11L57 -22L60 -16Z','#18615e76','')
     line('M0 -9L54 -24M16 -14L24 -26M26 -17L41 -11M38 -20L46 -30','#d4ffbdac',1.8)
     if(side>0)dew(46,-19,5)
    },side,1)
    stem('M0 -8Q-10 -37 0 -69')
    move(0,-56,0,()=>{
     const spread=young?.26:ripe?1.37:.78
     for(const side of sides){
      petal(spread*side,67,38,jade)
      petal(spread*.62*side,74,39,lime)
     }
     petal(0,ripe?72:53,43,jade)
     if(ripe){
      dot(0,-17,23,grad(-7,-26,32,...gold),ink)
      for(let i=-2;i<=2;i++){
       const y=-32+Math.abs(i)*3
       dot(i*7,y,2.9,'#98512a')
       dot(i*7-1,y-1,1.8,'#fffce2')
      }
      for(const side of sides)leaf(0,-6,28,side*.69,lime,edge)
      for(const side of sides)petal(side*1.97,48,31,jade)
      dew(-37,1,4.5)
     }
    })
    break
   case 'orchid':
    rosette()
    stem('M0 -2C-31 -41 13 -56 0 -84')
    move(0,-79,0,()=>{
     for(const side of sides){
      if(!young)petal(side*(ripe?1.28:.77),62,30,flame)
      petal(side*(ripe?.58:.27),54,29,rose)
      if(ripe)petal(side*2.28,46,37,flame)
     }
     path('M0 22C-32 12 -12 -10 -17 -20Q-6 -16 -5 -8L5 -43Q30 3 0 22Z',
      shade(-41,21,...flame),ink,3)
     path('M1 16Q-14 6 -6 -4L0 0L6 -25Q14 4 1 16Z','#fff37c','')
     if(ripe){
      for(const side of sides)for(let i=0;i<3;i++)dot(side*(20+i*7),-9-i*3,3-i*.5,'#9b2543')
      glow(0,0,24,'#ffdd4dc4')
      gem(0,2,13,gold,ink)
     }
    })
    break
   case 'sunflower':
    rosette()
    stem('M0 -1Q13 -54 0 -85')
    move(0,-83,0,()=>{
     if(young){
      for(const side of sides)petal(.47*side,36,28,silver)
      dot(0,0,15,shade(-16,13,...gold),ink)
     }else{
      for(let i=0;i<12;i++)petal(i*tau/12,ripe?51:39,21,ripe?silver:gold)
      dot(0,0,27,grad(-9,-11,38,...gold),ink)
      if(ripe){
       for(let i=0;i<8;i++)move(0,0,i*tau/8,()=>{
        box(-5,-24,10,13,2,ink)
        line('M-3 -22H3','#8096c5',1.8)
       })
       dot(0,0,17,shade(-17,16,'#56547e',ink,'#172235'),ink,1.5)
       dot(0,0,11,grad(-4,-5,16,...silver))
       dot(0,0,5,ink)
       star(-14,-13,8)
      }
     }
    })
    break
   case 'peach':
    rosette()
    stem('M0 0Q-23 -78 14 -114',wood[1])
    if(!young)leaf(6,-100,51,-1.17,lime,edge)
    leaf(6,-102,50,1.18,lime,edge,true)
    move(0,-72,0,()=>{
     path('M0 44C-89 -5 -28 -61 0 -30C28 -61 89 -5 0 44Z',
      grad(-12,-23,66,...(ripe?rose:young?lime:['#ffffae','#ffc285','#f3766a'])),ink,3)
     path('M0 -29Q15 -7 0 36Q7 -7 -8 -32Z','#ab32535c','')
     path('M-1 39Q31 4 37 -14Q42 9 -1 39Z','#ffdb8f70','')
     line('M-20 -25Q-31 -24 -32 -10','#fff9da',5.5)
     oval(-29,-2,2.4,3.4,'#fffbe8')
     if(ripe){
      for(const [x,y] of [[-19,8],[-11,13],[-22,1],[23,-12],[19,-18],[28,-4]])dot(x,y,1.6,'#ffe2a0')
      star(15,0,14)
      dew(-12,-14,5.5)
     }
    },young?.49:ripe?1:.75)
    break
   case 'bamboo':
    for(const side of branches)move(side*13,0,side*.37,()=>{
     const height=young?71:side?86:118
     box(-9,-height,18,height,8,across(-9,9,'#168678','#c5ffae','#46d799','#097276'),edge)
     oval(0,-height+3,8.6,4,'#25635a','#caffb3',2)
     for(let i=0,y=-height+9;y<-12;i++,y+=34){
      box(-12,y,24,8,4,shade(y,y+8,'#fcffac','#84c952','#238360'),edge,2)
      line(`M-6 ${y+11}v9M5 ${y+13}v4`,'#efffbd94',1.6)
      leaf(0,y,side?30:44,(i%2?-1:1)*(side||-1)*1.16,jade,edge,i===0)
     }
     if(!young)leaf(0,-height+22,33,(side||1)*.9,ice,edge)
     if(ripe)waterDrop(c,0,-height-7,.68)
    })
    break
   case 'pepper':
    rosette()
    stem('M0 -3Q-12 -66 4 -110')
    for(const side of sides)leaf(4,-104,48,side*1.16,lime,edge,side>0)
    for(const side of branches)move(side*31,-100+Math.abs(side)*17,side*-.43,()=>{
     path('M-15 1C-54 41 -4 90 26 69C-6 62 31 24 16 6Q3 -6 -15 1Z',
      shade(0,73,...(ripe?flame:lime)),ink,3)
     path('M10 10C23 20 -7 65 24 69Q-9 74 -5 43Z','#68103f52','')
     line('M-14 14Q-24 24 -18 38M-15 46L-12 51','#ffffb0',4.6)
     line('M11 20C8 37 -6 52 8 64','#ffdfa784',2)
     path('M-22 10L-12 -4L-2 -5L2 -18L9 -17L7 -6L22 10L2 4L-6 12L-8 4Z',shade(-14,12,...lime),edge,2)
     dew(-6,19,4)
    },young?.51:side?.66:1)
    break
   case 'acorn':
    rosette()
    stem('M0 0Q17 -69 0 -110',wood[1])
    for(const side of sides)leaf(0,-97,50,side*1.07,foliage,edge)
    move(0,-74,0,()=>{
     path('M-39 -8Q-42 34 0 53Q42 34 39 -8Z',grad(-15,5,58,...(ripe?wood:lime)),ink)
     line('M-31 1Q-30 19 -18 31M32 3Q32 14 27 20','#ffd093a3',3)
     path('M-43 -6Q-41 -42 0 -37Q41 -42 43 -6Q0 6 -43 -6Z',grad(-13,-30,50,...gold),ink)
     line('M-29 -21L-15 -10L0 -26L15 -10L29 -21M-18 -32L0 -16L18 -32','#955027',3.3)
     line('M-36 -10Q-1 0 36 -10','#ffe8a3',2.4)
     if(ripe){
      path('M0 -9L25 2Q22 29 0 40Q-22 29 -25 2Z',shade(-8,38,...ice),ink,3)
      path('M0 -7L22 3Q18 27 0 38Z','#1c418283','')
      line('M0 2V27M-12 13H12','#fffab6',5)
      star(-18,4,7)
     }
    },young?.52:ripe?1:.74)
    break
   case 'bell':
    rosette()
    for(const side of branches)move(side*31,side?-60:-105,side*-.23,()=>{
     stem(side?'M-14 46Q-9 -31 0 0':'M0 104C-76 31 -12 -42 0 0')
     if(ripe)dot(0,45,10,grad(-3,42,14,...gold),ink,2)
     path('M-31 40C-13 25 -30 1 0 -3C30 1 13 25 31 40Q0 51 -31 40Z',
      grad(-9,9,39,...(ripe?ice:silver)),ink)
     path('M5 1Q16 17 12 35L24 36Q17 8 5 1Z','#1c479e5e','')
     line('M-10 6Q-15 12 -15 21M-22 34Q0 41 22 34','#fff',3.4)
     line('M-26 40Q0 47 26 40','#7cdeff',2.4)
     dew(-15,28,3.4)
     if(ripe)star(0,18,12)
    },side?.76:1)
    break
   case 'butterfly':
    rosette()
    stem('M0 -5Q-12 -50 0 -77')
    move(0,-78,0,()=>{
     for(const side of sides)move(0,0,0,()=>{
      if(!young){
       path('M0 8C69 -11 42 54 23 42L13 52Z',shade(0,53,...violet),ink)
       line('M7 14Q15 17 15 36M17 13Q30 9 35 17','#ffe5f1bd',2)
      }
      path('M2 21Q-15 -50 61 -51Q76 1 2 21Z',shade(-49,22,...(ripe?rainbow:violet)),ink)
      path('M5 18Q35 4 58 -44Q66 -2 5 18Z','#41257973','')
      line('M7 10Q19 -28 54 -44M9 9Q39 6 55 -25M17 -11Q13 -22 23 -33','#573481',2.2)
      line('M24 -36Q37 -44 51 -45','#fffde4',2.5)
      if(ripe){
       gem(35,-21,12,violet,ink)
       dot(24,24,7,gold[0],ink,2)
       for(const [x,y] of [[50,-8],[42,-1],[32,6]])dot(x,y,1.8,'#fffdd3')
      }
      line('M0 -7Q1 -24 13 -34',ink,3)
      dot(13,-34,4,gold[1],ink,2)
     },side*(young?.34:ripe?1:.69),1)
     oval(0,2,8,23,shade(-22,21,...gold),ink)
    })
    break
   case 'wheat':
    rosette(.97)
    for(const side of branches)move(side*8,0,side*.43,()=>{
     stem('M0 0V-113',gold[1],4)
     for(let i=0;i<(young?2:ripe?5:3);i++)for(const s of sides){
      const y=-48-i*13
      line('M0 '+y+'l'+s*21+' -34',gold[0],2.4)
      move(s*9,y,s*.64,()=>{
       oval(0,0,9,16,grad(-3,-7,23,...(ripe?gold:lime)),ink,2)
       line('M-3 -10Q-6 -6 -5 1','#fffdd9',2)
       line('M1 -8Q4 0 1 10','#91471a85',1.6)
      })
     }
     leaf(0,-102,29,0,ripe?gold:lime,edge)
    },side?.84:1)
    break
   case 'lantern':
    rosette()
    stem('M-9 0C-67 -75 -29 -134 0 -106',wood[1])
    for(const side of sides)leaf(0,-103,47,side*1.16,foliage,edge)
    move(0,-73,0,()=>{
     if(ripe){
      glow(0,0,61,'#ffb637b5')
      for(const side of [-1,0,1]){
       line('M0 29L'+side*9+' 51','#f0792a',5)
       dot(side*9,51,3.8,'#ffe98b',ink,1.4)
      }
     }
     oval(0,0,41,34,grad(-10,-9,53,...(ripe?flame:lime)),ink)
     oval(0,0,32,33,'','#9630298c',2)
     oval(0,0,22,34,grad(-8,-4,39,...(ripe?gold:jade)),ink,2)
     for(const y of [-17,-7,3,13])line(`M-35 ${y}q35 8 70 0`,'#94273d42',1.7)
     line('M-29 -19Q-36 -9 -34 2','#ffdd8d',3)
     for(const y of [-37,28])box(-17,y,34,10,4,across(-17,17,...gold),ink,2.5)
     if(ripe){
      path('M10 -20A22 22 0 1 0 14 16Q-13 3 10 -20Z','#fffacc','#ba582c',2)
      star(10,-4,8)
     }
    },young?.45:ripe?1:.77)
    break
   case 'mushroom':
    for(const side of branches)move(side*41,0,side*.19,()=>{
     const cap=young?-37:-73
     oval(0,cap/2,21,-cap/2,across(-21,21,'#9786c6','#fffee8','#c2ebff','#6861a4'),ink)
     oval(0,cap+6,52,15,shade(cap-10,cap+22,...twilight),ink)
     for(let i=-5;i<=5;i++)line(`M${i*9} ${cap+1}L${i*6} ${cap+18-Math.abs(i)}`,'#f4ccff9c',1.8)
     path('M-56 '+(cap+6)+'q11 -93 96 -50q15 14 16 50q-49 -11 -112 0Z',
      grad(-19,cap-46,75,...(ripe?rainbow:violet)),ink)
     line(`M-46 ${cap-11}q4 -16 17 -25M-48 ${cap+1}q49 -10 96 0`,'#fff8f7ab',3)
     for(const [x,y,r] of [[-27,-19,8],[0,-39,11],[28,-16,6]]){
      dot(x,cap+y,r,grad(x-3,cap+y-4,r*1.5,'#fff','#fffbbe','#ffba80'),ink,1.7)
     }
     dew(17,cap-26,5)
     if(ripe)gem(0,cap+31,11,violet,ink)
    },side?.47:1)
    break
   case 'vine':
    rosette()
    stem(young?'M0 0C50 -35 -32 -37 0 -85':'M0 0C89 -76 -73 -31 -20 -97C4 -129 48 -102 26 -82Q11 -71 10 -93')
    if(!young){
     leaf(-23,-72,47,-1.12,lime,edge,true)
     leaf(12,-40,47,1.12,jade,edge,true)
    }
    for(const side of branches)move(side*37,side?-59+side*9:-98,.21,()=>{
     path('M0 -29L9 -11L30 -8L15 6L19 27L0 16L-19 27L-15 6L-30 -8L-9 -11Z',
      shade(-28,23,...(ripe?gold:lime)),ink,3)
     for(let i=0;i<5;i++)move(0,0,tau*i/5,()=>{
      path('M0 -26L0 0L8 -10Z','#a9513359','')
      line('M-6 -11L-1 -23','#fffbcf',1.8)
     })
     if(ripe){
      glow(0,0,24,'#fff999bd')
      gem(0,0,10,jade,edge)
     }
    },young?.52:side?.67:1)
    break
   case 'thistle':
    rosette()
    stem('M0 0V-76')
    move(0,-70,0,()=>{
     for(let i=-3;i<=3;i++)move(0,0,i*(young?.19:ripe?.44:.32),()=>{
      path('M-11 4L-17 -26L-8 -21L0 -61L17 -16L9 -19L12 4Z',
       shade(-61,0,...(ripe?violet:twilight)),ink,2.5)
      path('M0 -56L11 -20L1 -5L-4 -17Z','#49318663','')
      line('M-5 -23L0 -51L4 -28M-4 -18L5 -24','#fce4ffb8',1.9)
     })
     oval(0,4,33,26,grad(-11,-6,42,...twilight),ink)
     for(const side of sides)line(`M${side*16} 18Q${side*27} 6 ${side*22} -8`,'#baf7ff94',2.6)
     if(ripe)path('M5 -35L-24 5H-4L-10 30L22 -11H3L16 -35Z',shade(-33,25,...gold),ink)
    })
    break
   case 'pine':
    stem('M0 -5V-111',wood[1],15)
    for(let i=0;i<(young?1:ripe?3:2);i++)move(0,-27-i*21,0,()=>{
     path('M-64 4L-35 -27H-45L0 -66L45 -27H35L64 4Q0 23 -64 4Z',
      shade(-67,16,...jade),edge)
     path('M0 -62L41 -29H29L59 3Q23 12 0 10L12 -14L0 -9Z','#18457552','')
     for(const s of sides)move(0,0,0,()=>{
      line('M4 -49L24 -31M2 -36L15 -20L10 -21L32 -5M27 -22L45 -4','#fffed1ab',2.4)
     },s,1)
     line('M-46 0Q0 11 46 0','#bbfff2',3)
     dew(-39,-5,4)
    },1-i*.17,1)
    if(ripe){
     dot(0,-56,29,grad(-8,-72,46,...gold),ink)
     dot(0,-56,21,'#fff7c7',ink,2)
     for(let i=0;i<12;i++)move(0,-56,i*tau/12,()=>line('M0 -18V-15','#78482b',i%3?1.5:3))
     line('M0 -71V-55L13 -49',ink,4)
     dot(0,-55,3.5,'#ec8e36',ink,1.5)
     gem(0,-122,11,gold,ink)
    }else gem(0,young?-88:-111,10,gold,ink)
    break
   case 'shell':
    rosette(1.24)
    move(0,-34,0,()=>{
     for(let i=-3;i<=3;i++)move(0,0,i*(young?.11:ripe?.34:.24),()=>{
      path('M-3 0Q-45 -96 0 -94Q45 -96 3 0Z',shade(-94,0,...(ripe?rose:silver)),ink,2.5)
      path('M0 -91Q30 -91 3 -4L1 -26Z','#98236840','')
      line('M0 -19V-78M-7 -49Q-20 -87 -4 -88','#fff9d2',2.6)
     },.76,1-Math.abs(i)*.08)
     if(!young){
      const r=ripe?27:15
      dot(0,-27,r,grad(-r*.36,-27-r*.46,r*1.52,'#fff','#c7ffff','#91a1fa','#eca4f1'),ink,2.5)
      oval(r*.48,-27,r*.17,r*.34,'#fffff78f','',0,.4)
     }
     path('M-53 -24Q0 0 53 -24Q5 32 -53 -24Z',shade(-22,9,...ice),edge)
     line('M-43 -18Q0 -3 43 -18','#fff5d6',3.2)
     for(let i=-2;i<=2;i++)line(`M${i*14} -11L${i*8} 0`,'#30528877',2)
     if(ripe)star(-8,-39,13)
    })
    break
   case 'aurora':
    rosette(.88)
    stem('M0 -4Q18 -51 0 -82')
    move(0,-78,0,()=>{
     for(const side of sides)move(0,0,0,()=>{
      if(!young)path('M0 2Q25 -33 63 -16Q37 -4 47 22Q24 37 0 2Z',
       shade(-18,26,...twilight),ink)
      path('M0 19Q-8 -16 11 -48L17 -28L34 -56Q52 12 0 19Z',
       shade(-51,20,...(ripe?rainbow:ice)),ink)
      path('M3 15Q28 -4 33 -49Q46 0 3 15Z','#55267c59','')
      line('M4 4Q20 -12 30 -40M7 -8L11 -31','#fffbd5ae',2.2)
      if(ripe){
       line('M6 1Q31 -9 35 16','#fffbac',3.2)
       dew(42,-10,4)
      }
     },side*(young?.55:1),1)
     petal(0,49,28,ice)
     if(ripe)gem(0,6,17,violet,ink)
    })
    break
   case 'dragon':
    rosette()
    if(!young)for(const side of sides)move(0,-66,0,()=>{
     path('M21 7Q30 -31 63 -41Q48 -20 68 6Q50 3 49 24L24 31Z',shade(-39,27,...flame),ink)
     path('M29 2L52 -28L49 12L43 6L38 19Z','#8a123850','')
     line('M27 0L52 -28L48 7M52 -28L58 -3','#ffeba1',2.5)
    },side,1)
    oval(0,-58,40,52,grad(-14,-83,84,...(ripe?rose:jade)),ink)
    for(const side of sides)leaf(0,-87,46,side*.5,ripe?gold:lime,ink)
    for(let row=0;row<(young?1:ripe?3:2);row++){
     for(const x of row%2?[-23,0,23]:[-13,13])move(x,-83+row*23,x*.012,()=>{
      path('M-14 -6L0 -19L14 -6Q14 14 0 18Q-14 14 -14 -6Z',shade(-18,18,...(ripe?flame:lime)),ink,2.5)
      path('M0 -16L12 -5Q12 13 0 16Z','#7b205649','')
      line('M-10 -3L0 -13L6 -7','#ffffc6',2.2)
      if(row===1&&x<0)dew(-3,3,4.2)
     })
    }
    break
  }
 },young?.54:ripe?1:.79)
 if(ripe){
  star(-56,-106,11);star(54,-117,8);star(64,-61,9,'#fffd9a')
 }
}

// All care art is centred in 64 × 64. The pouring and spraying animations
// originate at the same tips as the static toolbar icons.
export function paintTool(c:Ink,tool:CareTool){
 const {path,line,box,dot,oval,leaf,shade,grad,across,star,dew}=gardenBrush(c)
 if(tool==='water'){
  const edge='#112f53'
  // Hollow handle, fitted wooden grip and brass sprinkler rose.
  const handles='M14 -7C30 -17 31 9 17 12M-8 -9C-9 -31 12 -31 14 -9'
  line(handles,edge,8)
  line(handles,shade(-25,13,'#e3ffff','#36bce6','#2879c4'),4.2)
  line('M19 -9Q27 -11 27 -2','#ebffff',1.6)
  line('M-5 -22Q2 -29 9 -22',edge,8)
  line('M-5 -22Q2 -29 9 -22',shade(-27,-19,...gold),5)
  path('M-8 16Q-15 10 -26 -8L-20 -14L1 1Z',shade(-12,13,...ice),edge,2.8)
  line('M-21 -9L-10 2','#e8ffff',2)
  path('M-28 -7L-20 -17L-15 -10L-21 -3Z',shade(-16,-4,...gold),edge,2)
  oval(-24,-12,8.6,3.6,'#ffec8a',edge,2,-.86)
  for(const i of [-1,0,1])dot(-24+2.6*i,-12-3*i,1,'#8a4622')
  // Rolled metal lip, reflected water, enamel and a raised droplet badge.
  path('M-12 -9H18L20 18Q20 26 4 26Q-14 26 -14 18Z',
   across(-14,20,'#288dc9','#9dfbff','#4fd9fa','#2288df','#184c98'),edge,3)
  path('M-12 9Q0 20 18 2L19 20Q4 27 -13 20Z','#114da250','')
  line('M-12 19Q4 24 18 19','#133e78',3.5)
  line('M-12 18Q4 23 18 18','#7de7ff',1.7)
  oval(3,-9,16.3,5.9,shade(-15,-3,'#e3ffff','#4bcdfb'),edge,2.5)
  oval(3,-9,13,3.6,shade(-12,-5,'#0b3665','#298cd2','#93ffff'))
  line('M-7 -8Q-4 -10 1 -9T9 -9','#c5ffff',1.4)
  line('M-9 -1L-10 9M-10 13V14','#efffff',2.6)
  path('M4 -2C2 2 -5 7 -3 12C0 21 15 17 11 8Q9 4 4 -2Z',shade(-2,17,...gold),edge,2)
  line('M3 5Q0 8 1 11','#fff',2.3)
  star(15,-3,4.5)
 }else if(tool==='feed'){
  const edge='#522b26'
  // Gathered hessian with a rolled mouth, folds and a running stitch.
  path('M-8 -12L-16 -25Q-10 -29 -3 -26L6 -29L16 -25L8 -12Z',shade(-28,-12,...gold),edge,2.8)
  path('M-13 -24Q-7 -27 -3 -24L6 -27L12 -25L3 -22Z','#974327','')
  line('M-6 -22L-3 -15M5 -22L3 -16','#b45a23',2)
  path('M-8 -14C-17 -9 -22 0 -24 14Q-27 26 -16 26Q0 30 16 26Q27 27 24 14C22 2 17 -8 8 -14Z',
   grad(-9,0,35,'#fff8bd','#ffdc73','#ec9d3c','#a14c25'),edge,3)
  path('M-22 21L-15 13L-17 21Q8 28 19 15L15 5L22 14L23 22Q14 30 -22 23Z','#8b371f60','')
  path('M-14 -5L-5 -13L7 -12L15 -2L5 -8L1 -4L-2 -9L-9 -3L-7 -8Z','#a84c246e','')
  line('M-19 13Q-18 5 -13 0M-18 18L-17 17','#fff9d4',2.7)
  line('M15 2L16 4M18 7L19 10M20 13V16M19 19L17 21M14 22L11 23','#883a26a8',1.5)
  for(const x of [-13,-10,11,14])line(`M${x} 12l-1 4m-1 -2l4 1`,'#9d4f2359',1)
  // Red cord and knot. A two-leaf sprout separates compost from moon fertilizer.
  line('M-10 -13Q-1 -10 9 -13Q24 -20 19 -11Q17 -8 9 -13L15 -3',edge,5)
  line('M-10 -13Q-1 -10 9 -13Q24 -20 19 -11Q17 -8 9 -13L15 -3','#e95a30',2.7)
  line('M-8 -14L-4 -13M0 -13H4','#ffe5a2',1.3)
  dot(9,-13,3.5,shade(-17,-10,...flame),edge,1.4)
  line('M0 17L0 8','#35522b',3)
  leaf(0,14,19,-.86,jade,'#164633')
  leaf(0,12,21,.62,lime,'#164633',true)
  line('M-7 19Q0 16 7 19','#935225',2)
 }else{
  const edge='#103e42'
  // Spring trigger, moulded pump head and a ribbed nozzle.
  path('M-7 -12Q-12 -2 -18 2L-13 6Q-3 1 -1 -11Z',shade(-11,6,...flame),edge,2.5)
  path('M-19 -23H7Q22 -23 26 -10Q26 -7 19 -8L9 -10V-3H-4V-13H-19Z',shade(-23,-6,'#fff99c','#ff9944','#c63d2e'),edge,3)
  path('M-16 -16H6L17 -11L8 -12L7 -5H-2V-14H-16Z','#94203966','')
  line('M-12 -20H4Q13 -20 17 -16','#fffac4',2.3)
  box(-23,-25,9,15,2.4,shade(-25,-10,...gold),edge,2.4)
  line('M-20 -22V-13M-17 -22V-13','#a35227',1.3)
  dot(4,-15,3,grad(3,-16,4,...gold),edge,1.5)
  // Keep an air pocket above the meniscus so the bottle reads as glass.
  path('M-6 -3H10C16 3 22 11 22 22Q22 29 14 29H-10Q-18 29 -17 20Q-15 6 -6 -3Z',
   across(-17,22,'#53ceb8','#e9fff7','#96f6d8','#52c2c7'),edge,3)
  path('M-12 10C-4 5 7 15 17 9Q24 27 14 27H-10Q-18 27 -12 10Z',
   shade(8,28,'#9aff9e','#13ce91','#098280','#105977'),'')
  line('M-12 10C-4 5 7 15 17 9','#eeffb2',1.9)
  line('M-7 5Q-13 12 -13 19M-12 23L-11 24','#fff',2.8)
  line('M18 17L19 21Q19 25 14 25','#84ffdd',1.7)
  box(-8,-7,20,8,2.6,shade(-7,1,...gold),edge,2.4)
  for(const x of [-4,0,4,8])line(`M${x} -5v4`,'#8b4b26',1.2)
  path('M3 5L12 9Q13 20 3 24Q-7 20 -6 9Z',shade(5,23,'#2e9887','#124a62'),edge,1.5)
  star(3,14,8,'#fff89c')
  dew(13,6,2.1)
  for(const [x,y,r] of [[-28,-24,1.9],[-27,-18,2.1],[-29,-12,1.4]])dot(x,y,r,'#e6fffc','#237e8e',1)
 }
}

export type GardenItem='moonFertilizer'|'basket'

// Same 64 × 64 frame as the tools. Keep the inventory leaf on the consumable.
export function paintGardenItem(c:Ink,item:GardenItem){
 const {path,line,oval,dot,grad,shade,leaf,star,dew}=gardenBrush(c)
 if(item==='moonFertilizer'){
  path('M10 -27A27 27 0 1 0 27 9Q4 17 -6 -2Q-14 -21 10 -27Z',
   shade(-27,24,'#fffdec','#ffea80','#ffb12f'),'#523157',3)
  path('M-15 -18Q-31 7 -8 20Q-37 9 -15 -18Z','#fffac0','')
  leaf(-13,21,56,.78,lime,'#154339')
  line('M-21 27L-8 16','#183f38',4)
  line('M-21 26L-8 15','#eeff9d',1.8)
  dot(4,4,9,grad(1,0,13,...violet),'#502882',1.8)
  star(2,2,6)
  dew(12,-8,3.7)
  star(21,-23,7,'#fffbad')
  return
 }
 const edge='#522a27'
 const handle='M-21 0C-22 -35 22 -35 21 0'
 line(handle,edge,8)
 line(handle,shade(-27,0,...gold),3.6)
 oval(0,2,28,10,'#713725',edge,2.4)
 leaf(-9,-4,23,-.96,lime,'#225138')
 leaf(9,-4,21,.86,jade,'#225138')
 for(const [x,y,r,pal] of [[0,-10,11,gold],[-14,-4,10,rose],[14,-3,10,lime]] as const){
  dot(x,y,r,grad(x-3,y-4,r*1.5,...pal),edge,2)
  oval(x-3,y-4,3,1.6,'#fffdeb','',0,-.66)
 }
 path('M-26 4Q0 13 26 4L20 24Q0 32 -20 24Z',shade(6,28,...wood),edge,3)
 for(const y of [11,17,23]){
  line(`M-19 ${y}q19 6 38 0`,'#783421',3.8)
  line(`M-19 ${y-1}q19 6 38 0`,'#ffbc58',2.6)
 }
 for(const x of [-16,-8,0,8,16])line(`M${x} 8l${-x*.22} 15`,'#853924ab',2)
 line('M-26 2Q0 10 26 2',edge,8)
 line('M-26 2Q0 10 26 2','#ffd171',4)
 star(-22,-16,6)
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
 const {move,oval,path,shade,line}=painter(c)
 if(needs.includes('spray'))move(193,young?109:91,.2,()=>paintGrub(c))
 needs.forEach((tool,i)=>{
  const edge={water:'#145489',feed:'#995222',spray:'#8c2833'}[tool]
  move(i===1?278:263,32+i*52,0,()=>{
   oval(0,4,24,24,'#18362566')
   path('M-19 13Q-22 16 -32 19L-12 21A24 24 0 1 0 -19 13Z',shade(-23,23,'#fff','#fffbe0','#ffdc9c'),edge,3)
   line('M-16 -13Q-10 -21 2 -21','#fff',2.2)
   if(tool==='water')waterDrop(c,0,0)
   else if(tool==='feed')move(0,0,.1,()=>paintTool(c,tool),.67)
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

import {rng} from '../game/content'
import {crops,type CareTool,type cropProgress} from '../game/profile'
import {painter,flame,gold,ice,jade,lime,violet,wood,tau,type Ink} from './paint'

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
 const art=crops[crop].art
 const foliage=art==='berry'?lime:art==='fern'?['#f7ceff','#a38bea','#306f92']:jade
 const edge=art==='berry'?'#23442d':art==='fern'?'#382c62':'#174d58'
 const stem=(d:string)=>{
  line(d,edge,9)
  line(d,foliage[1],5)
 }
 move(80,143,0,()=>{
  oval(0,1,young?24:53,8,'#2d172c57')
  if(ripe)glow(0,-65,77,'#fff6a0b0')
  if(art!=='berry'&&art!=='fern'&&art!=='dew'){
   paintVariety(c,art,stage)
   return
  }
  if(young){
   stem('M0 0Q-8 -20 1 -38')
   leaf(-3,-17,43,-1.12,foliage,edge)
   leaf(0,-30,47,.95,foliage,edge)
   if(art==='berry')leaf(0,-34,25,-.28,lime,edge)
   if(art==='fern')gem(0,-45,10,violet,edge)
   if(art==='dew')dot(-19,-35,7,grad(-21,-38,10,...ice),edge,2)
   return
  }
  move(0,0,0,()=>{
   for(const side of [-1,1]){
    leaf(side*4,-8,67,side*1.19,foliage,edge)
    leaf(side*3,-28,64,side*.84,foliage,edge)
   }
   if(art==='berry'){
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
   }else if(art==='fern'){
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
 const {path,line,leaf,shade,grad,move,oval,dot,box,star,gem}=painter(c)
 const young=stage==='seedling',ripe=stage==='ripe'
 const foliage=leaves[art],edge='#183f42',ink='#362845',sides=[-1,1]
 function stem(d:string,color=foliage[1],width=6){
  line(d,edge,width+4)
  line(d,color,width)
 }
 function rosette(angle=1.2){
  for(const side of sides){
   leaf(side*3,-2,young?46:62,side*angle,foliage,edge)
   if(!young)leaf(side*3,-8,52,side*(angle-.48),foliage,edge)
  }
 }
 function petal(a:number,length:number,width:number,palette:string[]){
  move(0,0,a,()=>{
   path('M0 4Q-33 -12 0 -44Q33 -12 0 4Z',shade(-44,4,...palette),ink,2.5)
   line('M0 -5V-29','#ffffffa8',2.2)
  },width/33,length/44)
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
     if(!young)for(const s of sides)leaf(0,-17,54,.51*s,jade,edge)
    },side?.67:1)
    rosette()
    break
   case 'lotus':
    for(const side of sides){
     oval(side*26,-15,39,17,shade(-35,0,...jade),edge,3,side*-.28)
     line('M0 -9L'+side*53+' -24','#c7ffb6',2)
    }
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
      for(const side of sides)leaf(0,-6,28,side*.69,lime,edge)
      for(const side of sides)petal(side*1.97,48,31,jade)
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
     if(ripe)gem(0,2,13,gold,ink)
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
      dot(0,0,27,shade(-26,27,...gold),ink)
      if(ripe){
       for(let i=0;i<8;i++)move(0,0,i*tau/8,()=>box(-5,-24,10,13,2,ink))
       dot(0,0,17,ink)
       dot(0,0,10,shade(-9,10,...silver))
      }
     }
    })
    break
   case 'peach':
    rosette()
    stem('M0 0Q-23 -78 14 -114',wood[1])
    if(!young)leaf(6,-100,51,-1.17,lime,edge)
    leaf(6,-102,50,1.18,lime,edge)
    move(0,-72,0,()=>{
     path('M0 44C-89 -5 -28 -61 0 -30C28 -61 89 -5 0 44Z',
      grad(-12,-23,66,...(ripe?rose:young?lime:['#ffffae','#ffc285','#f3766a'])),ink,3)
     line('M-20 -24Q-32 -24 -33 -10','#fff9da',6)
     if(ripe)star(12,2,16)
    },young?.49:ripe?1:.75)
    break
   case 'bamboo':
    for(const side of branches)move(side*13,0,side*.37,()=>{
     const height=young?71:side?86:118
     box(-9,-height,18,height,9,shade(-height,0,...jade),edge)
     for(let y=-height+9;y<-12;y+=34){
      box(-13,y,26,8,4,'#d9f498',edge,2)
      leaf(1,y,side?37:45,(y%2?1:-1)*(side||-1)*1.16,jade,edge)
     }
     if(!young)leaf(0,-height+22,36,.91,ice,edge)
     if(ripe)dot(0,-height-7,10,grad(-3,-height-12,14,...ice),edge,2)
    })
    break
   case 'pepper':
    rosette()
    stem('M0 -3Q-12 -66 4 -110')
    for(const side of sides)leaf(4,-104,48,side*1.16,lime,edge)
    for(const side of branches)move(side*31,-100+Math.abs(side)*17,side*-.43,()=>{
     path('M-15 1C-54 41 -4 90 26 69C-6 62 31 24 16 6Q3 -6 -15 1Z',
      shade(0,73,...(ripe?flame:lime)),ink,3)
     line('M-12 12Q-22 23 -14 37','#ffffb0',5)
     path('M-22 10L-12 -4L-2 -5L2 -18L9 -17L7 -6L22 10L2 4L-6 12L-8 4Z',lime[1],edge,2)
    },young?.51:side?.66:1)
    break
   case 'acorn':
    rosette()
    stem('M0 0Q17 -69 0 -110',wood[1])
    for(const side of sides)leaf(0,-97,50,side*1.07,foliage,edge)
    move(0,-74,0,()=>{
     path('M-39 -8Q-42 34 0 53Q42 34 39 -8Z',shade(-6,51,...(ripe?wood:lime)),ink)
     path('M-43 -6Q-41 -42 0 -37Q41 -42 43 -6Q0 6 -43 -6Z',shade(-39,0,...gold),ink)
     line('M-29 -21L-15 -10L0 -26L15 -10L29 -21','#955027',4)
     if(ripe){
      path('M0 -9L25 2Q22 29 0 40Q-22 29 -25 2Z',shade(-8,38,...ice),ink,3)
      line('M0 2V27M-12 13H12','#fffab6',5)
     }
    },young?.52:ripe?1:.74)
    break
   case 'bell':
    rosette()
    for(const side of branches)move(side*31,side?-60:-105,side*-.23,()=>{
     stem(side?'M-14 46Q-9 -31 0 0':'M0 104C-76 31 -12 -42 0 0')
     if(ripe)dot(0,43,9,shade(34,49,...gold),ink,2)
     path('M-31 40C-13 25 -30 1 0 -3C30 1 13 25 31 40Q0 51 -31 40Z',
      shade(-3,44,...(ripe?ice:silver)),ink)
     line('M-22 34Q0 41 22 34','#fff',3)
     if(ripe)star(0,18,12)
    },side?.76:1)
    break
   case 'butterfly':
    rosette()
    stem('M0 -5Q-12 -50 0 -77')
    move(0,-78,0,()=>{
     for(const side of sides)move(0,0,0,()=>{
      if(!young)path('M0 8C69 -11 42 54 23 42L13 52Z',shade(0,53,...violet),ink)
      path('M2 21Q-15 -50 61 -51Q76 1 2 21Z',shade(-49,22,...(ripe?rainbow:violet)),ink)
      if(ripe){
       gem(35,-21,12,violet,ink)
       dot(24,24,7,gold[0],ink,2)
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
      oval(s*9,y,9,16,shade(y-18,y+12,...(ripe?gold:lime)),ink,2,s*.64)
     }
     leaf(0,-102,29,0,ripe?gold:lime,edge)
    },side?.84:1)
    break
   case 'lantern':
    rosette()
    stem('M-9 0C-67 -75 -29 -134 0 -106',wood[1])
    for(const side of sides)leaf(0,-103,47,side*1.16,foliage,edge)
    move(0,-73,0,()=>{
     if(ripe)for(const side of [-1,0,1])line('M0 29L'+side*9+' 51','#ffdf6f',5)
     oval(0,0,41,34,shade(-34,34,...(ripe?flame:lime)),ink)
     oval(0,0,22,34,shade(-31,34,...(ripe?gold:jade)),ink,2)
     for(const y of [-37,28])box(-17,y,34,10,4,gold[1],ink,2.5)
     if(ripe)path('M10 -20A22 22 0 1 0 14 16Q-13 3 10 -20Z','#fffacc','#ba582c',2)
    },young?.45:ripe?1:.77)
    break
   case 'mushroom':
    for(const side of branches)move(side*41,0,side*.19,()=>{
     const cap=young?-37:-73
     oval(0,cap/2,21,-cap/2,shade(cap,1,...silver),ink)
     oval(0,cap+6,52,15,shade(cap-10,cap+22,...twilight),ink)
     path('M-56 '+(cap+6)+'q11 -93 96 -50q15 14 16 50q-49 -11 -112 0Z',
      shade(cap-57,cap+8,...(ripe?rainbow:violet)),ink)
     for(const [x,y,r] of [[-27,-19,8],[0,-39,11],[28,-16,6]]){
      dot(x,cap+y,r,'#fff8c9',ink,2)
     }
     if(ripe)gem(0,cap+28,11,violet,ink)
    },side?.47:1)
    break
   case 'vine':
    rosette()
    stem(young?'M0 0C50 -35 -32 -37 0 -85':'M0 0C89 -76 -73 -31 -20 -97C4 -129 48 -102 26 -82Q11 -71 10 -93')
    if(!young){
     leaf(-23,-72,47,-1.12,lime,edge)
     leaf(12,-40,47,1.12,jade,edge)
    }
    for(const side of branches)move(side*37,side?-59+side*9:-98,.21,()=>{
     path('M0 -29L9 -11L30 -8L15 6L19 27L0 16L-19 27L-15 6L-30 -8L-9 -11Z',
      shade(-28,23,...(ripe?gold:lime)),ink,3)
     if(ripe)gem(0,0,10,jade,edge)
    },young?.52:side?.67:1)
    break
   case 'thistle':
    rosette()
    stem('M0 0V-76')
    move(0,-70,0,()=>{
     for(let i=-3;i<=3;i++)move(0,0,i*(young?.19:ripe?.44:.32),()=>{
      path('M-11 4L-17 -26L-8 -21L0 -61L17 -16L9 -19L12 4Z',
       shade(-61,0,...(ripe?violet:twilight)),ink,2.5)
     })
     oval(0,4,33,26,shade(-20,29,...twilight),ink)
     if(ripe)path('M5 -35L-24 5H-4L-10 30L22 -11H3L16 -35Z',shade(-33,25,...gold),ink)
    })
    break
   case 'pine':
    stem('M0 -5V-111',wood[1],15)
    for(let i=0;i<(young?1:ripe?3:2);i++)move(0,-29-i*27,0,()=>{
     path('M-64 4L-35 -27H-45L0 -66L45 -27H35L64 4Q0 23 -64 4Z',
      shade(-67,16,...jade),edge)
     line('M-46 0Q0 11 46 0','#bbfff2',3)
    },1-i*.17,1)
    if(ripe){
     dot(0,-56,29,shade(-85,-26,...gold),ink)
     dot(0,-56,21,'#fff7c7',ink,2)
     line('M0 -71V-55L13 -49',ink,4)
     gem(0,-122,11,gold,ink)
    }else gem(0,young?-88:-111,10,gold,ink)
    break
   case 'shell':
    rosette(1.35)
    move(0,-34,0,()=>{
     for(let i=-3;i<=3;i++)move(0,0,i*(young?.11:ripe?.34:.24),()=>{
      path('M-3 0Q-45 -96 0 -94Q45 -96 3 0Z',shade(-94,0,...(ripe?rose:silver)),ink,2.5)
      line('M0 -19V-78','#fff9d2',3)
     },.76,1-Math.abs(i)*.08)
     if(!young)dot(0,-27,ripe?27:15,grad(-9,-36,38,'#fff','#c7ffff','#91a1fa'),ink,2.5)
     path('M-53 -24Q0 0 53 -24Q5 36 -53 -24Z',shade(-22,15,...ice),edge)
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
      if(ripe)line('M6 1Q31 -9 35 16','#fffbac',4)
     },side*(young?.55:1),1)
     petal(0,49,28,ice)
     if(ripe)gem(0,6,17,violet,ink)
    })
    break
   case 'dragon':
    rosette()
    if(!young)for(const side of sides)move(0,-66,0,()=>{
     path('M21 7Q30 -31 63 -41Q48 -20 68 6Q50 3 49 24L24 31Z',shade(-39,27,...flame),ink)
     line('M27 0L52 -28L48 7','#ffeba1',3)
    },side,1)
    oval(0,-58,40,52,shade(-111,-7,...(ripe?rose:jade)),ink)
    for(const side of sides)leaf(0,-87,46,side*.5,ripe?gold:lime,ink)
    for(let row=0;row<(young?1:ripe?3:2);row++){
     for(const x of row%2?[-23,0,23]:[-13,13])move(x,-83+row*23,x*.012,()=>{
      path('M-14 -6L0 -19L14 -6Q14 14 0 18Q-14 14 -14 -6Z',shade(-18,18,...(ripe?flame:lime)),ink,2.5)
      line('M-6 -4L0 -10L6 -4','#ffffc6',2)
     })
    }
    break
  }
 },young?.54:ripe?1:.79)
 if(ripe){
  star(-56,-106,11);star(54,-117,8);star(64,-61,9,'#fffd9a')
 }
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

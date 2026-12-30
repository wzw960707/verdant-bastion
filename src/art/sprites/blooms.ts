import type { EvolutionId } from '../../game/evolution'
import { gold, ice, jade, outline, painter, tau, violet, type Ink } from '../paint'

const rose = ['#fff8e6','#ffacc1','#fa547d','#9e2355']
const lagoon = ['#edffdb','#69f5da','#119a98','#125064']
const plum = ['#ffebff','#db9bff','#8355da','#402779']
const indigo = ['#beffff','#6898ff','#5045bd','#30205f']
const amber = ['#fffbd6','#ffdf64','#ff9945','#be4241']

// A curved midrib, a translucent fold and a short highlight keep the petal
// readable even at hand-card scale. The base of the petal is its pivot.
function petal(c:Ink, x:number, y:number, angle:number, length:number, width:number, colors:string[]) {
 const {move,path,line,shade}=painter(c)
 move(x,y,angle,()=>{
  path('M0 0C-25 -12 -21 -32 0 -51C19 -33 27 -15 0 0Z',shade(-51,0,...colors),outline,2.7)
  path('M0 -1Q7 -25 0 -48C16 -32 24 -16 0 -1','#63205838','')
  line('M-13 -22Q-13 -33 -2 -44M-4 -13L0 -32','#ffffffa6',2.4)
  line('M1 -5L0 -19L7 -26',colors[0],1.2)
 },width/32,length/51)
}

function eyes(c:Ink,blink:boolean,night:boolean) {
 const {move,oval,line,dot,shade,star}=painter(c)
 for(const side of [-1,1])move(86+side*18,80-side,side*.08,()=>{
  if(blink)line('M-7 1Q0 -5 7 1',night?'#fff7ae':outline,3)
  else{
   oval(0,0,7.5,11,night?shade(-10,11,'#ffffee','#ffde63','#ee854c'):shade(-11,11,'#182235','#154251','#3be4bf'),outline,2)
   oval(0,-2,5,7,night?'#622877':'#152136')
   line('M-4 6Q0 9 4 5',night?'#fff8a0':'#90fff7',1.8)
   dot(-2,-5,3.2,'#fff')
   star(3,2,3,'white')
   line(`M${side*4} -7l${side*5} -3`,night?'#f5d5ff':outline,2)
  }
  oval(side*8,11,6,3,night?'#e892ef99':'#ff72949e')
 })
 line('M81 93Q86 98 91 92',night?'#ffdfad':'#7b4352',2.4)
}

// Lotus spirit. Her floating pad stays anchored while the crown opens and
// the two cupped leaves pour a bead of water into the outgoing spell.
export function drawLotus(c:Ink,pose:number,wing:number,blink:boolean,form?:EvolutionId,skill=false){
 const {path,line,oval,move,shade,grad,star,dot,gem,glow,leaf}=painter(c)
 const veil=form==='veil',briar=form==='briar',royal=form==='royalbud'
 const silk=veil?lagoon:royal?amber:briar?['#ffd87f','#ff666a','#df2c50','#802452']:rose
 const pad=shade(110,149,'#d8ff86','#48ce8b','#087773')
 oval(78,139,56,9,'#5cf4ed55','#abffea',1.6)
 path('M79 144C16 146 1 119 44 116Q69 108 118 116C154 125 133 145 98 143L88 133Z',pad,outline,3.2)
 line('M33 125Q59 131 73 125L49 139M106 139L89 126L129 127','#daf6a7',2.1)
 oval(52,137,6,2,'#dcfffa')
 move(0,wing*1.5-pose*3,0,()=>{
  for(const side of [-1,1])move(80,85,0,()=>{
   if(veil){
    path('M18 19C60 7 30 -46 62 -62C47 -24 87 -2 58 35L42 25L27 42Z',shade(-62,36,'#e5fffd','#67ebed','#4474ce'),outline,3)
    line('M54 -44C48 -18 76 -6 50 22','#efffff',3)
    for(const [x,y] of [[58,-36],[63,-27],[65,-17]])dot(x,y,3,'#d5fff5',outline,1)
   }else if(briar){
    path('M16 5L55 -52L53 -32L70 -38L60 -9L71 -12L55 29L33 38Z',shade(-53,36,'#ffc678','#c43854','#742040'),outline,3)
    line('M53 -21L61 -26L49 3L60 -1L48 17','#ffb762',2.4)
   }else if(royal){
    for(let i=0;i<3;i++)petal(c,23,23,.4+i*.48,67-i*7,22,amber)
   }
   leaf(36,26,39,1.07+wing*.13,lagoon,outline)
   petal(c,25,21,1.47+wing*.12-pose*.23,39,22,silk)
  },side,1)
  if(royal){
   oval(80,70,53,51,'','#95422f',7)
   oval(80,70,53,51,'','#ffde69',4)
   for(let i=0;i<10;i++)move(80,70,i*tau/10+wing*.06,()=>gem(0,-51,6,gold))
  }
  path('M63 91Q56 108 45 123Q75 144 113 124Q106 101 97 89Z',shade(92,132,...lagoon),outline,3.4)
  for(const side of [-1,1]){
   petal(c,80,107,side*2.27,36,24,silk)
   leaf(78,111,37,side*1.92,lagoon,outline)
  }
  petal(c,81,103,Math.PI,31,23,silk)
  // A double row of petals closes around the face like a water lily.
  for(const n of [-2,2,-1,1,0]){
   const angle=n*(.605+pose*.051)+wing*.023
   petal(c,78,73,angle,64-Math.abs(n)*3+wing*1.4,38,silk)
  }
  oval(80,79,46,34,grad(71,67,54,'#fffde5','#fff0d0','#ed976e'),outline,3.6)
  path('M35 81C27 51 54 38 78 47Q112 34 126 66L121 75Q112 58 98 61Q85 72 79 58C71 72 50 57 42 83Z',shade(39,83,...silk),outline,2.9)
  line('M45 58Q57 44 73 52M94 50Q106 48 115 57','#fff4dd',3)
  gem(80,45,10,royal?jade:gold)
  eyes(c,blink,false)
  for(const side of [-1,1]){
   move(80+side*42,77,side*(.13+wing*.12),()=>{
    line('M0 0V20','#823c4d',4)
    line('M0 1V20','#ffe68a',2)
    dot(0,4,4.5,'#fff7aa',outline,1.7)
    gem(0,18,6,jade)
   })
  }
  move(99+pose*17,117-pose*13,-pose*.24,()=>{
   for(const side of [-1,1]){
    oval(15*side,2,11,8,shade(-6,11,'#fff','#ffedc8','#f0a371'),outline,2.5,side*.36)
    leaf(side,4,24,side*1.33,lagoon,outline)
   }
   const radius=skill?16:10+pose*2
   if(skill)glow(0,-9,28,'#acfff9d0')
   dot(0,-9,radius,grad(-3,-14,radius*1.4,'#ffffff','#78fff1','#0aa8c3','#46439c'),outline,2.3)
   star(-4,-13,6)
   if(skill)for(let i=0;i<6;i++)move(0,-9,i*tau/6+pose,()=>star(0,-22,6))
  })
  for(const [x,y,r] of [[19,67,6],[31,44,3.6],[139,86,5]]){
   const top=y+wing*r*.7
   dot(x,top,r,'#90fbf5bd','#38717d',1.6)
   dot(x-1,top-2,r*.38,'white')
  }
 })
}

// The same beveled blade is held by the orchid and spun in flight.
function crescent(c:Ink, colors:string[]){
 const {path,line,shade,star,gem}=painter(c)
 path('M-17 -35C29 -25 33 19 -15 35C4 16 6 -12 -17 -35Z',shade(-36,35,...colors),outline,3)
 path('M-10 -30Q27 -6 4 21Q36 -10 -10 -30Z','#ffffff99','')
 line('M-9 -28Q14 -3 -9 29','#ffeb9b',2.6)
 gem(13,0,7,violet)
 star(11,-5,5)
}

export function drawMoonBlade(c:Ink,angle:number,spin:number,color:string,returning:boolean,burst:boolean,rich:boolean){
 const {move,line,glow,star,oval}=painter(c)
 move(0,0,angle,()=>{
  if(rich)glow(0,0,32,color+'90')
  line('M-37 -7L-11 -3M-27 7L-7 4',color,3)
  line('M-28 0H-5','#fff6d3',2)
  const edge=returning?'#ffda70':'#e3ffff'
  move(0,0,spin,()=>crescent(c,[edge,color,'#5144b7']),.65)
  star(0,0,9,edge)
  if(burst)oval(0,0,23,23,'',edge,2)
 })
}

// The dark iris is a flower with blade-shaped leaves. The loose sepals
// frame its face while the front leaf draws back to launch the moon.
export function drawIris(c:Ink,pose:number,wing:number,blink:boolean,form?:EvolutionId,skill=false){
 const {path,line,oval,move,shade,grad,star,dot,gem,glow,leaf}=painter(c)
 const razor=form==='razor',sleet=form==='sleet',equinox=form==='equinox'
 const silk=razor?amber:sleet?['#f5fff6','#93f5f2','#43aacc','#4653ae']:equinox?rose:plum
 const metal=sleet?ice:razor?amber:gold
 for(const side of [-1,1])move(77,135,0,()=>{
  path('M0 0Q-41 22 -64 -34Q-31 -26 0 -4Z',shade(-34,10,...indigo),outline,3)
  line('M-50 -23L-30 -8L-7 -3','#b9e9fa',2)
  leaf(-4,-7,46,-1.76+wing*.07,lagoon,outline)
 },side,1)
 move(pose*3,wing*2-pose*2,0,()=>{
  if(equinox){
   for(const side of [-1,1])move(78,71,.63*side,()=>{
    oval(0,0,70,31,'','#57317a',6)
    oval(0,0,70,31,'','#ffdb7d',3)
    star(-67,7,10)
   })
  }
  for(const side of [-1,1])move(77,69,0,()=>{
   if(razor){
    path('M16 7L48 -58L48 -31L66 -42L55 -5L67 -9L42 32Z',shade(-58,26,...amber),outline,3)
    line('M56 -25L42 0L47 -3L41 13','#fff6aa',3)
   }else if(sleet){
    for(let i=0;i<3;i++)move(25,4,.73+i*.42+wing*.025,()=>{
     path('M0 10L-12 -20L0 -49L11 -17Z',shade(-48,0,...ice),outline,2.5)
     line('M-9 -20L0 -16L7 -18M0 -39V2','#fff',2)
    },1,.99-i*.08)
   }
   move(13,8,.15+wing*.033+pose*.1,()=>{
    path('M0 3Q19 -20 51 -9Q58 18 24 42L24 27L9 36Z',shade(-10,41,...silk),outline,3.3)
    line('M8 1Q34 0 40 7L30 9L32 18L17 12','#fff0a2',3)
    dot(39,17,2.8,silk[0])
   })
  },side,1)
  path('M43 87Q40 126 17 134Q60 144 83 125Q117 149 133 129L115 95Z',shade(92,144,...indigo),outline,3)
  line('M34 132Q63 129 68 109M93 111L115 131','#ffce68',2)
  for(const side of [-1,1])petal(c,80,105,side*2.61,41,26,silk)
  path('M29 72Q30 39 78 36Q126 35 126 77Q124 109 83 114Q34 113 29 72Z',shade(42,112,...indigo),outline,3.7)
  path('M41 77Q49 51 83 57Q116 48 120 74Q128 109 84 107Q45 108 41 77Z',grad(88,61,48,'#131c47','#2a2255','#684098'),outline,2.6)
  for(const side of [-1,1])move(78,60,0,()=>{
   move(0,0,wing*.05+pose*.085,()=>{
    path('M-5 -13Q12 -36 34 -27L56 -36Q59 8 22 6L26 -1L5 3Z',shade(-35,9,...silk),outline,3)
    path('M4 -11Q27 -23 43 -20L51 -30Q46 -8 30 -6L35 -12L17 -5Z',shade(-31,3,...metal),'')
    line('M13 -17Q23 -24 33 -23','#fffed3',2)
   })
  },side,1)
  for(const side of [-1,1])petal(c,80,54,side*(.45+wing*.05),44,25,silk)
  petal(c,80,57,pose*.14,46,31,indigo)
  path('M66 31Q81 47 96 29Q92 50 81 54Q68 50 66 31Z',shade(28,53,...metal),outline,2.3)
  gem(81,45,8,sleet?ice:violet)
  eyes(c,blink,true)
  for(const side of [-1,1]){
   for(const i of [0,1])dot(85+side*(30+i*4),79+i*4,1.4,'#e2cdff')
   leaf(82,110,30,side*1.54,indigo,outline)
  }
  gem(81,117,8,metal)
  move(36-pose*6,108+pose*4,-.88+wing*.08,()=>{
   leaf(0,12,29,0,silk,outline)
   star(-1,-6,7)
  })
  move(122+pose*7,106-pose*16,.33-pose*.59+wing*.06,()=>{
   if(skill){
    glow(0,0,22,'#fff7ac')
    for(let i=0;i<5;i++)move(0,0,i*tau/5+pose,()=>star(0,-20,7))
   }
   crescent(c,metal)
   line('M13 -5L-8 9',outline,8)
   line('M13 -5L-8 9','#ffce80',4)
   oval(-6,8,10,8,shade(0,16,...silk),outline,2.5,-.52)
   star(10,-5,7)
  })
 })
}

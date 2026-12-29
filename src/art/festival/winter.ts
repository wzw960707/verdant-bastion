import {gold,ice,wood} from '../paint'
import {brass,ink,lacquer,midnight,snow,type Brush,type FestivalArt} from './brush'

export const winter:FestivalArt={guard:postman,enemies:[snowMole,crystalDeer,bellPitcher],boss:frostTroll}
const navy=['#a5e5ff','#3394d0','#215094','#212759']
const glacier=['#ffffff','#91f6ff','#3495e4','#4849a2']
const wool=['#dbf5ff','#7597c9','#465481','#302345']

function crystal(p:Brush,x:number,y:number,r:number,s:number){
 p.move(x,y,r,()=>{
  p.path('M-11 -6L-9 -31L0 -48L11 -31L10 -8L1 3Z',p.shade(-46,2,...glacier),ink,2.6)
  p.wash('M0 -46L3 -27L-4 -21L-8 -30Z','#fff')
  p.wash('M3 -27L10 -30L9 -9L0 1Z','#3e53d49a')
  p.line('M-8 -30L-4 -21L3 -27L9 -30M-4 -21L0 -3','#d8ffff',1.8)
 },s)
}
function flake(p:Brush,x:number,y:number,s:number,a=0){
 p.move(x,y,a,()=>{
  for(let i=0;i<6;i++)p.move(0,0,i*Math.PI/3,()=>{
   p.line('M0 0V-13M-4 -11L0 -7L4 -11','#ecffff',2)
  })
  p.dot(0,0,3,'#adffff')
 },s)
}

function postman(p:Brush){
 const {wing:w,pose:a,move,pivot,path,shade,grad,oval,dot,band,line,box,mitt,boot,gem,eye,glow,spark}=p
 pivot(55,90,.13*w+.33*a,()=>{
  path('M52 74Q32 91 12 75L21 99L12 108Q39 114 66 88Z',shade(78,110,...lacquer),ink)
  line('M24 87L29 105M30 89L36 103','#ffe997',3)
 })
 boot(56,139,wood,-.17);boot(99,139,wood,.12)
 path('M46 88Q6 141 74 142Q136 146 110 95L103 83Z',grad(63,102,54,...snow),ink,3.5)
 band('M54 93L101 131',7,shade(95,133,...wood))
 for(const y of [111,123,134]){dot(79,y,4,ink);dot(78,y-1,1.4,'white')}
 pivot(77,90,.06*w-.08*a,()=>{
  // A peaked postal cap with fleece trim and a winged envelope badge.
  path('M31 70C30 40 49 28 75 28Q120 26 120 69Q124 101 81 104Q31 104 31 70Z',grad(73,58,53,...snow),ink,3.4)
  path('M30 55Q16 36 35 25Q75 1 109 22Q134 32 117 56Q73 45 30 55Z',shade(16,56,...navy),ink,3.5)
  path('M34 40Q76 22 116 38L117 54L33 57Z',shade(30,58,...lacquer),ink,2.4)
  line('M32 34Q42 23 56 22M98 23L112 31','#d0ffff',2.4)
  path('M33 52Q73 35 117 47L133 56Q121 66 83 56Q65 53 33 60Z',shade(43,63,...midnight),ink,3)
  line('M42 54Q81 44 123 56','#ffc84b',2.3)
  band('M69 37L58 32M91 37L101 32',4,'#ffda64')
  box(69,28,22,16,3,shade(28,43,...brass),ink,2)
  line('M71 31L80 38L89 31','#8a422a',1.8)
  oval(32,66,12,16,shade(52,82,...navy),ink);flake(p,32,66,.66)
  eye(64,71,'#5372ae',.96,-1);eye(99,69,'#5372ae',.87)
  oval(52,81,7,4,'#ff93959d');oval(108,79,6,3,'#ff93959d')
  path('M79 75Q82 68 87 73L108 81L83 84Q77 83 79 75Z',shade(72,84,'#ffdf50','#ff8127','#b43d28'),ink,2)
  line('M88 76L87 79M95 80L94 82','#a74a33',1.3)
  for(let i=-2;i<=2;i++)dot(82+i*6,91-i*i,1.65,ink)
 })
 band('M42 90Q72 111 111 92',11,shade(89,107,...lacquer))
 line('M51 92Q74 104 105 94','#ffcc72',2.4)
 move(42,120,-.24-.18*w,()=>{
  box(-23,-16,47,36,7,shade(-15,23,...wood),ink,3.2)
  box(-17,-26,34,25,2,'#fff8d9',ink,2)
  line('M-16 -24L0 -11L16 -24','#ca7251',2)
  path('M-23 -9Q1 -15 24 -9L17 5Q-2 13 -18 4Z',shade(-12,7,...wood),ink,2.2)
  gem(0,5,6,gold);mitt(-9,-21,10,navy)
 })
 move(116+8*a,112-9*a,-.1+.09*w+.17*a,()=>{
  mitt(-9,-15,11,navy)
  band('M-10 -16Q-10 -41 10 -28L12 -17',5,'#ed9836')
  path('M-21 -17L-14 -24H14L22 -17L18 19L12 26H-12L-18 19Z',shade(-24,25,...navy),ink,3.3)
  box(-13,-13,26,30,8,shade(-13,18,ink,'#a43629','#ff8c32'),ink,2)
  glow(0,3,21+5*a,'#ff9f28d6')
  path('M-10 9Q-13 1 -6 -4L-4 2Q3 -5 1 -12Q14 -1 9 10Q0 19 -10 9Z',shade(-10,15,'#ff9d24','#fff8a0','#ff741c'),'#e96a25',1.5)
  line('M-5 15V-9M5 15V-9M-17 18H17','#552840',2.7)
  if(a>0){spark(15,-23,8*a,'#ffd23a');flake(p,-6,-38,.68,w)}
 })
}

function snowMole(p:Brush){
 const {wing:w,pose:a,move,path,shade,grad,line,oval,dot,pivot,pair,glare,band}=p
 path('M18 128L12 117L30 112L40 104L129 106L148 126Q111 152 35 140Z',shade(111,149,...snow),ink,3.1)
 pivot(77,110,.07*w-.2*a,()=>{
  path('M29 106L22 83L32 88Q25 48 54 38L47 30L69 33Q91 18 112 43L118 35L120 54Q147 67 129 102L138 110L113 119Q57 138 29 106Z',grad(68,44,82,...wool),ink,3.7)
  path('M28 71Q16 53 41 43L36 39Q61 16 81 30Q107 18 124 45Q140 48 127 77L115 65L106 73L83 58L65 66L57 61Z',shade(24,74,...snow),ink)
  line('M40 50L57 39L54 50L77 40','#fff',3.2)
  band('M33 73L126 69',5,'#86486a')
  for(const x of [47,89]){
   oval(x,76,20,17,shade(60,94,...brass),ink,2.8)
   oval(x,76,16,13,shade(61,87,...navy),ink,2)
   glare(x,76,x===47?-1:1,.77,'#ffe541')
   line('M'+(x-11)+' 72l8 -6','#fff',2)
  }
  path('M30 102Q46 78 64 85L93 100Q61 132 30 102Z',shade(89,116,...snow),ink,2.5)
  oval(53,94,14,9,grad(49,89,17,'#ffdaeb','#ee6b89','#9f3456'),ink,2.7)
  dot(48,91,2,'#fff')
  line('M74 96L101 93M72 102L104 107',ink,1.8)
 })
 pair(78,s=>move(37,114-s*w*5,a*.3+s*w*.19,()=>{
  oval(0,0,22,15,shade(-15,14,...wool),ink)
  for(let i=-1;i<=1;i++)move(i*11,4,-.15*i,()=>{
   path('M-6 1Q-4 -7 5 -3Q10 7 3 19Z',shade(0,17,...snow),ink,2.3)
  })
 }))
}

function crystalDeer(p:Brush){
 const {wing:w,pose:a,path,shade,grad,move,pivot,band,line,oval,glare,gem,spark,boot}=p
 for(const x of [56,79,107,124])move(x,106,(x%2?1:-1)*w*.19,()=>{
  path('M-9 -9L10 -2L2 14L6 32H-5L-10 12Z',shade(1,34,...glacier),ink,2.4)
  move(0,30,0,()=>boot(0,0,navy),-.62,.7)
 })
 path('M43 96Q47 50 86 73Q111 65 130 76L145 56Q153 78 135 89Q140 120 87 115Q42 124 43 96Z',grad(90,65,56,...glacier),ink,3.5)
 for(let i=0;i<3;i++)crystal(p,91+i*13,78+i*4,.38+i*.2,.75-i*.11)
 line('M82 91L98 103L108 88L117 99L126 92','#e9ffff',3)
 pivot(60,94,.075*w-.15*a,()=>{
  for(const s of [-1,1])move(59+s*15,58,.28*s,()=>{
   const branch='M0 0Q-11 -20 2 -42M-3 -16L-15 -24L-18 -39M-3 -25L9 -29L14 -37'
   band(branch,5,'#6cdbff');line(branch,'#f1ffff',1.8)
  })
  path('M23 74L11 46L39 54L54 43L72 50L105 37Q99 64 85 69Q83 106 50 107Q13 100 23 74Z',grad(39,57,51,...snow),ink,3.2)
  path('M32 59L19 53L26 65ZM79 57L96 45L86 62Z','#6572af',ink,1.9)
  path('M26 69L55 49L82 67L61 67L48 86Z',shade(53,87,...navy),ink,2.4)
  glare(35,76,-1,.69);glare(66,75,1,.96)
  gem(53,55,9,ice);spark(49,49,5,'#d4ffff')
  oval(42,91,10,6,ink);oval(39,89,3,1.4,'#88a9cc')
  band('M45 104L76 96',5,'#fed45b');gem(62,105,7,ice)
 })
}

function bellPitcher(p:Brush){
 const {wing:w,pose:a,move,pivot,path,shade,grad,oval,band,dot,glare,mitt,spark}=p
 for(const x of [60,104])oval(x,136,20,9,shade(128,144,...brass),ink,3,-.12)
 path('M44 89C29 126 55 138 85 138Q144 140 123 84Z',shade(80,135,...navy),ink,3.5)
 oval(78,112,28,22,grad(74,102,37,...snow),ink,2.5)
 flake(p,77,115,1.13,.28*w)
 pivot(81,79,w*.07-.19*a,()=>{
  path('M35 72Q40 24 82 29Q121 24 126 69Q131 97 78 97Q30 94 35 72Z',grad(69,36,54,...navy),ink,3.6)
  path('M40 74Q50 45 75 67Q105 42 116 74Q111 94 72 94Q45 91 40 74Z',shade(59,95,...snow),ink,2.4)
  glare(56,71,-1,.71);glare(92,70,1,.88)
  path('M55 82L72 75L83 83L68 91Z',shade(75,91,...brass),ink,2.3)
  path('M41 48Q68 9 98 21Q131 27 141 55L117 45L108 55Z',shade(20,54,...lacquer),ink,3.2)
  band('M40 51Q75 39 116 54',10,'#fff4ec')
  dot(138,55,10,shade(46,64,...snow),ink,2.7)
 })
 band('M49 91Q76 107 116 91',7,'#df3249')
 move(117,104,.3+w*.21,()=>{
  path('M-8 -13Q29 -9 11 24Q-10 17 -8 -13Z',shade(-11,23,...navy),ink,3)
 })
 move(36-4*a,82+w*7+24*a,-.31+a*.77,()=>{
  mitt(4,10,13,navy)
  band('M-6 -25Q0 -43 6 -25',4,'#ffcb55')
  dot(0,10,6,'#ffb83d',ink,2)
  path('M-23 5Q-17 -1 -16 -13Q-17 -26 0 -27Q18 -25 17 -10L23 5Q2 15 -23 5Z',shade(-26,12,...glacier),ink,3)
  band('M-22 3Q-1 12 22 3',4,'#ffda6d')
  flake(p,0,-11,.88);spark(-12,-21,6,'#caedff')
 })
}

function frostTroll(p:Brush){
 const {wing:w,pose:a,stage,move,pivot,path,shade,grad,pair,band,line,gem,glow,glare,oval,spark}=p
 const cracked=stage>0,berserk=stage===2
 glow(80,81,76,berserk?'#a3fcffed':'#569bff99')
 for(let i=-3;i<=3;i++)move(80,80,.36*i+w*.035,()=>{
  crystal(p,0,-37,0,.54+(i%2?.13:0)+stage*.08)
 })
 pair(80,s=>{
  flake(p,57,25+4*w*s,.74+.16*stage,w*.25)
  move(34,132,.08*s,()=>{
   path('M-20 6L-18 -14L8 -20L17 1L16 11L-17 12Z',shade(-19,11,...navy),ink,3.4)
   line('M-9 10L-8 5M0 10L0 4','#7ac5f6',2.4)
  })
 })
 path('M17 90Q7 52 47 44L82 50L112 37Q151 46 146 95L118 124L78 143L39 125Z',grad(70,60,80,...wool),ink,4)
 path('M36 75Q71 98 124 66L107 120L92 115L72 139L60 116L47 121Z',shade(81,139,...snow),ink,3)
 pair(79,s=>{
  move(44,83+s*w*3-a*9,.1*s*w-.13*a,()=>{
   if(cracked)crystal(p,1,-9,.37,.93)
   path('M-19 -8Q-17 -31 8 -28L23 -12L19 14L-9 30L-21 13Z',shade(-26,26,...glacier),ink,3.4)
   path('M-15 -5L6 -22L18 -10L9 3L-9 14Z',shade(-23,12,...snow),ink,2.2)
   if(berserk)line('M6 -22L0 -6L9 0L-8 14','#2581fa',3.4)
   move(-2,28-a*(s<0?15:3),.25*a,()=>{
    path('M-18 -14L5 -20Q22 -15 22 2L18 21L6 24L-13 20L-23 11Z',shade(-17,24,...navy),ink,3.2)
    for(let i=0;i<3;i++)oval(-10+i*10,8,6,12,shade(-3,21,...glacier),ink,2.2)
    oval(-15,0,8,10,shade(-10,11,...navy),ink,2)
   },1+Math.max(0,-s*a)*.1)
  })
 })
 pivot(76,81,.038*w-.09*a,()=>{
  path('M33 66L30 41L48 45L54 24L67 32L84 11L93 35L112 24L114 46L129 40L119 71L107 93L44 91Z',shade(10,93,...snow),ink,3.6)
  path('M38 70Q42 44 75 47Q106 39 114 65L110 92L79 110L44 95Z',grad(75,53,56,...navy),ink,3.2)
  path('M34 50L63 52L76 65L88 51L116 45L105 62L77 70L49 64Z',shade(45,69,...snow),ink,2.7)
  glare(55,68,-1,.84,berserk?'#ff6748':'#c1ffff');glare(94,67,1,1.04,berserk?'#ff6748':'#c1ffff')
  path('M60 80Q63 72 76 72Q95 72 89 84L74 88Z',shade(72,88,...wool),ink,2.4)
  oval(68,81,3,2,ink);oval(81,80,3,2,ink)
  path('M46 85L67 90L100 82L94 103L75 114L68 106L57 109Z',shade(84,112,...snow),ink,2.8)
  move(74,91,0,()=>{
   path('M-20 -4Q-1 1 20 -6Q7 13 -20 -4Z',shade(-5,7,ink,'#d33f68'),ink,2.2)
  },1,1+.7*a)
  pair(74,()=>path('M12 97Q26 94 28 76Q40 98 19 104Z',shade(76,103,...glacier),ink,2.4))
  if(cracked){crystal(p,69,46,-.24,.7);crystal(p,86,46,.31,.72)}
  if(berserk){line('M54 42L64 48L58 53M87 55L102 47L98 39','#399bf0',3);spark(75,41,12,'#b6ffff')}
 })
 band('M56 112Q79 126 103 111',5,'#5a7bb4')
 gem(79,122,12,berserk?gold:ice)
}

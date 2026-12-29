import {flame,gold,jade,wood} from '../paint'
import {brass,ink,lacquer,midnight,porcelain,type Brush,type FestivalArt} from './brush'

export const spring:FestivalArt={guard:lionDancer,enemies:[lantern,powderMouse,bronzeCub],boss:nian}

function firecracker(p:Brush,x:number,y:number,a:number,s=1){
 const {move,box,oval,line,sweep,gem}=p
 move(x,y,a,()=>{
  box(-10,-19,20,39,4,sweep(-10,0,10,0,'#a3253f','#ff7451','#ef2737','#942448'),ink,2.6)
  for(const dy of [-14,15])line('M-9 '+dy+'q9 3 18 0','#ffd95c',3)
  oval(0,-18,10,3.5,'#ffdb67',ink,2);oval(0,-18,5,1.6,'#b64531')
  gem(0,1,6,gold);line('M-6 -10V-4','#ffe39b')
 },s)
}

function lionDancer(p:Brush){
 const {pose:a,wing:w,hit,path,shade,grad,oval,dot,pair,move,pivot,eye,band,line,gem,mitt,boot,spark,glow}=p
 const red=shade(84,137,...lacquer)
 pivot(50,94,.14*w-.36*a,()=>{
  path('M63 92Q33 84 12 99L29 106L15 121Q36 126 63 106Z',red,ink)
  line('M23 99Q42 94 52 99','#ffe699',2.5)
 })
 boot(58,138,lacquer,-.14);boot(98,138,lacquer,.12)
 path('M50 89Q40 99 46 115L35 129Q55 142 78 133Q98 145 120 127L104 93Z',red,ink,3.5)
 line('M42 128Q60 138 77 126Q93 139 114 126M77 125L90 104','#ffcc64',3)
 path('M49 94L74 128L106 96Z',shade(98,126,...brass),ink,2)
 gem(76,114,7,jade)
 pivot(76,91,.038*w-.07*a+(hit?-.09:0),()=>{
  // Raised lion head. The two painted eyes belong to the mask.
  pair(73,s=>move(35,41,.22+s*w*.12,()=>{
   path('M-12 -2Q-6 -26 13 -24Q26 -9 8 8Z',shade(-23,5,...brass),ink)
   path('M-4 -4Q1 -17 13 -18Q15 -5 4 0Z','#dd3540',ink,1.7)
  }))
  path('M27 62Q16 39 40 33Q55 13 73 23Q99 10 106 35Q131 39 119 68L112 90Q79 112 35 89Z',grad(65,28,69,...lacquer),ink,3.6)
  path('M36 64Q49 42 78 53Q112 47 114 70Q123 97 83 103Q44 105 36 80Z',grad(76,89,46,'#853c54','#45213e',ink),ink)
  for(const x of [33,115]){
   for(let i=0;i<3;i++)dot(x+(x<70?1:-1)*i*3,66+i*12,10-i,grad(x-3,62+i*12,16,...porcelain),ink,2.1)
  }
  pair(74,()=>move(24,47,.22,()=>{
   dot(0,0,21,shade(-21,21,...brass),ink)
   dot(0,0,16,'#fff7d1',ink,2.3)
   dot(-2,1,12,ink);dot(-2,2,7,'#31bdb4');dot(-2,2,4,ink)
   dot(-6,-4,4,'white');dot(3,5,1.6,'white')
   path('M-18 -10Q-28 -25 -10 -24Q1 -35 11 -24Q25 -26 24 -10Q17 -19 10 -13Q5 -20 -4 -13Z',shade(-30,-10,...porcelain),ink,2.4)
  }))
  path('M68 32Q60 17 79 7Q75 18 85 29Z',shade(7,32,...brass),ink,2.6)
  gem(75,34,8,jade)
  path('M61 55Q62 44 75 48Q90 44 91 56L80 63L72 63Z',shade(46,64,...lacquer),ink,2.5)
  oval(70,54,3,2,ink);oval(82,54,3,2,ink)
  band('M43 62Q50 73 69 62Q75 68 82 62Q99 70 109 60',5,'#fff0c5')
  eye(67,81,'#ffb833',.95,-1);eye(98,79,'#ffb833',.86)
  oval(53,89,6,3,'#f46667');oval(108,87,5,3,'#f46667')
  line('M77 90Q81 95 86 89','#ffefb5',2)
  spark(41,29,6+w,'#fff3a5')
 })
 // One hand swings the linked crackers, the other carries the lucky lantern.
 move(118+6*a,104,-.19+.24*a+.054*w,()=>{
  band('M-14 1L0 0V-44Q7 -49 3 -57',3,'#ffda64')
  for(let i=0;i<3;i++)firecracker(p,6+(i%2?-8:1),-13-i*14,i%2?-.61:.54,.58)
  spark(3,-57,7+5*a,'#ffb32b',w*.3)
  if(a>0){glow(6,-54,21,'#ffce2a91');spark(15,-67,5*a,'#ff6432');spark(-10,-71,5*a,'#fff18c')}
  mitt(0,1,10,porcelain)
 })
 move(35,105,.12*w+a*.45,()=>{
  band('M1 2V33',4,'#ffda6a')
  oval(0,18,15,14,grad(-4,13,23,'#fff994','#ff841e','#df1640'),ink)
  line('M-5 6Q-12 17 -5 30M5 6Q12 17 5 30','#ac233d',1.6)
  spark(0,18,6,'#ffea60');mitt(1,-1,10)
 })
}

function lantern(p:Brush){
 const {path,shade,grad,move,pair,line,glare,pose:a,wing:w,oval,band,pivot,glow,spark}=p
 move(76,106,-.15*w+.45*a,()=>{
  band('M0 0V16',5,'#ffcb50')
  path('M-6 13L-13 36L-3 32L3 38L7 31L14 33L6 13Z',shade(12,36,...lacquer),ink)
  oval(0,14,9,5,'#ffda67',ink,2)
 })
 pivot(77,75,w*.07-a*.18,()=>{
  band('M58 41C38 3 106 4 95 39',5,'#ffb848')
  path('M48 44L50 28Q73 22 102 30L104 46M50 95L55 113Q75 120 101 111L105 94',shade(28,116,...brass),ink)
  pair(76,s=>move(39,75,-.26+w*.12+s*a*.65,()=>{
   path('M-9 5Q6 17 17 -22Q28 -9 21 2L29 -4Q30 27 2 26Z',shade(-19,29,...flame),ink)
  }))
  path('M51 36Q26 38 26 69Q24 98 50 103Q79 115 105 103Q130 96 125 63Q122 38 97 36Z',grad(63,55,61,'#ffcf59','#ff4737','#bd1645','#601b3b'),ink,3.6)
  pair(76,()=>{
   line('M22 38Q54 69 22 101M9 39Q23 75 11 104','#791834ae',2.4)
   line('M26 45Q35 54 35 61','#ffb349',2.6)
  })
  path('M38 54Q59 69 77 64Q95 66 114 53L105 78Q75 95 42 77Z',shade(53,87,'#691939',ink),ink,2)
  glare(53,70,-1,.9,'#ff972f');glare(88,70,1,1.14,'#ff972f')
  move(71,87,0,()=>{
   path('M-20 -3L-10 1L-5 -3L3 2L17 -3Q1 19 -20 -3Z','#ffeb66',ink,2)
  },1,1+a*.6)
  glow(76,97,26,'#ff662277');spark(41,45,6+w,'#fff29a')
 })
}

function powderMouse(p:Brush){
 const {path,shade,grad,pivot,move,oval,dot,wing:w,pose:a,line,band,glare,mitt,spark}=p
 band('M111 114C158 131 148 69 130 88Q123 99 141 105',5,'#ee8293')
 mitt(112,133-w*4,13,lacquer);mitt(63,135+w*4,12,lacquer)
 path('M44 112Q40 74 89 69Q124 64 125 114Q121 132 83 133Q44 135 44 112Z',shade(72,133,...midnight),ink)
 path('M57 118L93 72L107 81L70 130Z',shade(82,125,...wood),ink,2.4)
 pivot(100,74,.12*w-.28*a,()=>{
  firecracker(p,109,59,.48,1.75)
  band('M125 31Q138 33 136 19',3,'#ffd673');spark(136,19,10+3*w,'#ff983c')
 })
 pivot(61,93,-.04*w-.21*a,()=>{
  dot(44,64,20,'#565077',ink)
  path('M13 100Q23 91 32 76Q42 54 74 63Q103 67 94 104L102 111L90 112L96 120Q47 129 13 100Z',grad(48,66,60,...midnight),ink,3.3)
  move(84,63,.13*w,()=>{
   oval(0,0,24,26,grad(-5,-16,40,...midnight),ink)
   oval(2,1,16,18,shade(-15,21,'#87345a','#ff97a2'),ink,2)
   line('M-15 -12Q-6 -25 8 -20','#cfbce0',2)
  })
  path('M31 76L38 64Q52 55 78 68L76 79Q50 70 31 76Z',shade(57,77,...lacquer),ink,2)
  dot(47,67,5,'#ffcf53',ink,1.6)
  path('M20 102Q35 95 52 103Q69 118 85 111Q62 137 20 106Z',shade(95,122,...porcelain),ink,2)
  path('M32 111L30 122L42 120L43 114','#fff6da',ink,2)
  glare(49,89,1,1.06)
  oval(18,101,8,6,'#432140',ink,2);dot(16,99,2,'white')
  line('M57 105L82 98M58 109L81 113','#fffad0',1.7)
 })
 mitt(94-a*16,112-9*a,12,midnight)
}

function bronzeCub(p:Brush){
 const {path,shade,grad,move,pivot,line,gem,glare,wing:w,pose:a,mitt,oval,spark}=p
 move(117,99,.24*w,()=>{
  path('M-9 4Q9 4 8 -27L2 -20Q-6 -35 19 -53Q12 -37 26 -42Q31 -15 14 -3Q8 10 -6 13Z',shade(-50,8,...lacquer),ink)
  line('M14 -32Q24 -19 4 0','#ffcc50',3)
 })
 for(const x of [47,83,120])mitt(x,131+(x===83?1:-1)*w*3,16,midnight)
 path('M33 114Q22 58 91 51Q146 46 136 116Q109 139 33 114Z',shade(52,129,...midnight),ink,3.6)
 for(let i=2;i>=0;i--)move(80+i*16,65+7*i,-.42,()=>{
  path('M-13 -7L5 -29L27 -15L20 16L5 27L-12 14Z',shade(-28,26,...brass),ink)
  line('M-8 -6L4 -22L21 -13M0 17L9 11L12 -5','#fff3a0',2.4)
 })
 pivot(57,89,-.14*a+w*.05,()=>{
  path('M18 86Q20 39 67 46L96 68L89 106Q66 135 22 112Z',grad(49,61,55,...lacquer),ink,3.5)
  for(const x of [33,81])move(x,58,x===33?-.69:.59,()=>{
   path('M-13 5Q-18 -14 3 -37Q-3 -16 14 2Z',shade(-36,3,...brass),ink)
   line('M-7 -9L8 -12','#fff8b8',2)
  })
  path('M15 86L18 56L53 34L94 58L102 98L75 76L51 93L32 75Z',shade(35,96,...brass),ink,3)
  line('M24 59L53 41L90 60L94 78','#fff1a0',3);gem(51,62,11,jade)
  glare(32,87,-1,.72);glare(68,86,1,.91)
  oval(48,107,30,16,shade(91,122,...porcelain),ink)
  oval(44,101,14,8,ink);line('M37 99L44 98','#a47987')
  path('M24 112Q12 107 16 93L33 107M65 113Q87 109 86 90L64 103',shade(93,113,...porcelain),ink,2.3)
  spark(70,48,6,'#fff3ad')
 })
}

function nian(p:Brush){
 const {path,shade,grad,pivot,pair,move,oval,line,gem,wing:w,pose:a,glare,spark,stage,glow,dot}=p
 const hot=stage===2,fire=hot?['#ffffde','#fff268','#ff8515','#e22b22']:flame
 glow(80,74,75,hot?'#ffce49f7':'#ff4a308c')
 // A fuse wheel burns away as the mane ignites.
 for(let i=0;i<9;i++)move(80,76,(i-4)*.358+.046*w,()=>{
  line('M0 -45V-66',stage?'#ffdf72':'#f88236',2.5)
  if(stage)spark(0,-69,3+(i%3),'#ffeb7a')
 })
 pair(79,s=>{
  move(27,76,s*.056*w,()=>{
   path('M-4 -21Q29 -12 36 -42Q46 -22 37 -9L46 -16Q42 9 30 14L44 18Q44 41 9 51L-9 13Z',shade(-42,43,...(stage?fire:lacquer)),ink,3)
   line('M19 -5Q28 -5 34 -14M17 23Q29 28 36 18',hot?'#fffbe2':'#ffa83e',3)
   if(hot)path('M17 4Q36 1 41 -21L36 -1L45 -6Q45 21 19 31Z',shade(-17,32,...fire),ink,2)
  })
  move(40,123-s*w*3,a*.15,()=>{
   path('M-24 10Q-27 -25 0 -33Q23 -31 23 -6L25 9Q14 24 -22 18Z',shade(-30,20,...lacquer),ink,3.6)
   for(let i=-1;i<=1;i++)move(i*13,12,.13*i,()=>{
    path('M-6 2Q-4 -9 4 -5L9 10L0 6Z',shade(-6,10,...porcelain),ink,2)
   })
  })
 })
 path('M36 81Q23 135 78 143Q133 132 118 80Z',shade(79,144,...midnight),ink,4)
 path('M36 98L78 118L124 95L114 114L79 136L41 116Z',shade(96,130,...brass),ink)
 gem(79,129,10,hot?gold:jade)
 pivot(78,92,.046*w-.115*a,()=>{
  pair(78,()=>{
   path('M19 40C34 47 55 36 57 14Q68 43 43 56L62 57L48 86L62 97Q32 122 14 107Z',grad(41,62,49,...lacquer),ink,3.8)
   path('M24 46Q37 38 30 8Q62 39 40 61L51 56L41 73L22 64Z',shade(10,69,...brass),ink,3)
   line('M37 27Q46 46 34 56M42 69L50 75','#fff6a9',2.5)
   path('M31 63L60 43L54 69L34 82',shade(42,79,...lacquer),ink)
  })
  path('M31 80Q27 38 74 36Q123 35 123 82L114 102Q84 130 38 102Z',grad(70,65,54,'#cb3c3a','#69203d','#2a182f'),ink,3.5)
  pair(74,()=>{
   path('M3 65L14 47Q31 56 45 47Q41 65 14 73Z',shade(47,72,...(stage?fire:porcelain)),ink,2.6)
   path('M11 78L42 66L52 80L38 78L47 88L20 92Z','#381831',ink,2)
  })
  glare(50,74,-1,1.07,stage?'#ff9d22':'#ff3446');glare(96,73,1,1.21,stage?'#ff9d22':'#ff3446')
  gem(73,47,11,stage?gold:jade)
  move(71,93,0,()=>{
   path('M-30 3Q-18 29 0 29Q26 27 33 0Z',shade(3,28,ink,'#a71640'),ink,3)
   path('M-15 22Q-7 14 15 19Q2 31 -15 22Z','#fa5965','')
   path('M-25 1L-15 18L-10 4M11 3L18 17L26 1','#fff9d8',ink,2)
  },1,.52+.43*a+.19*stage)
  pair(72,()=>{
   path('M11 85Q40 91 54 82Q51 98 33 101L46 104Q24 120 0 99Z',shade(82,114,...porcelain),ink,2.6)
   path('M17 99Q41 100 43 82Q49 110 22 113Z',shade(84,115,...brass),ink,2)
  })
  path('M54 89Q49 80 61 80L72 84L83 79Q101 79 88 91L72 99Z','#321830',ink,2.5)
  oval(61,85,5,2,'#904055');oval(81,85,5,2,'#904055')
  if(hot){line('M54 48L63 52L60 59L71 63M89 42L84 52L90 56','#ffea65',2.8);dot(72,47,5,'#fff6ac')}
  spark(69,40,6+stage+w,'#fff099')
 })
}

import {gold,violet,wood} from '../paint'
import {brass,ink,midnight,snow,type Brush,type FestivalArt} from './brush'

export const moon:FestivalArt={guard:moonLutenist,enemies:[shadeHare,moonCake,shadowToad],boss:eclipsePuppet}
const iris=['#ffeaff','#be92fa','#8050ca','#482b86']
const velvet=['#ae83d5','#634594','#342755','#211d3d']
const moonlight=['#ffffff','#fff7bd','#ffc969','#bb693e']

function osmanthus(p:Brush,x:number,y:number,s:number,r=0){
 p.move(x,y,r,()=>{
  for(let j=0;j<4;j++)p.move(0,0,j*Math.PI/2,()=>{
   p.path('M0 2C-13 -7 -3 -17 2 -12Q12 -10 0 2Z',p.shade(-12,1,...moonlight),'#8f4333',1.3)
  })
  p.dot(0,0,3.5,'#ff8432','#983845',1.4)
 },s)
}
function crescent(p:Brush,x:number,y:number,r:number,a=0){
 p.move(x,y,a,()=>{
  p.path('M6 -22C-28 -20 -25 23 7 22Q17 20 21 13C-1 18 -12 -7 6 -22Z',p.shade(-22,23,...moonlight),ink,2.3)
  p.line('M-12 -9Q-20 9 -3 17','#fffddd',2)
 },r/22)
}

function moonLutenist(p:Brush){
 const {wing:w,pose:a,shade,path,move,pivot,band,line,oval,dot,grad,eye,gem,spark,mitt,boot,leaf,glow}=p
 // A wide silk stole floats behind the moon-shaped sound box.
 move(51,93,.15*w+.3*a,()=>{
  path('M16 4C-18 -41 -57 -17 -25 0C-7 11 -7 -16 -29 -9Q-17 -25 -3 -6Q6 11 -39 18L-26 21L-33 39Q0 35 16 4Z',shade(-23,41,...iris),ink,2.6)
  line('M-26 30Q-8 24 3 11M-18 -19Q-5 -20 4 -9','#ffe9ae',2)
 })
 boot(60,138,iris,-.1);boot(98,138,velvet,.12)
 path('M53 92Q58 111 36 129Q53 140 78 137Q94 144 122 130L99 90Z',shade(91,141,...iris),ink,3)
 path('M60 91L74 135L91 133L100 92Z',shade(90,133,...snow),ink,2)
 line('M44 128Q61 137 72 128M107 128L115 127','#ffd86b',2.6)
 pivot(76,90,.045*w-.08*a,()=>{
  for(const i of [-1,1])move(74+i*15,58,.12*w+i*(.43+.14*a),()=>{
   path('M-11 4C-21 -24 -10 -53 0 -55C11 -57 16 -26 10 4Z',shade(-54,2,...snow),ink,3.4)
   path('M-5 -2Q-11 -36 0 -47Q9 -40 5 -2Z',shade(-47,0,'#f69ba7','#ffd4cf','#cb8fd9'),'#9b5477',1.6)
  })
  path('M31 78Q33 40 77 39Q119 42 118 75L123 85L116 84Q110 104 80 106Q43 107 32 92L25 93Z',grad(77,61,53,...snow),ink,3.5)
  path('M35 64Q49 35 91 43L110 56L87 52L74 63L66 56Q59 63 46 64Z',shade(39,65,...iris),ink,2.4)
  band('M40 62Q72 47 77 58Q92 42 111 59',2.6,'#ffd05d')
  crescent(p,77,52,10,-.78)
  leaf(46,58,25,-1.12,['#dafd9a','#76c68b','#256585'],ink)
  osmanthus(p,45,58,.93,.45);osmanthus(p,35,70,.56,-.36)
  line('M40 70V93','#bd7849',2);gem(40,94,5,gold)
  eye(66,79,'#9561c6',1,-1);eye(99,77,'#9561c6',.9)
  oval(52,88,7,3.5,'#ff979a87');oval(109,85,5,3,'#ff979a87')
  path('M78 84Q83 81 88 84L83 88Z','#ed8794',ink,1.6)
  line('M76 90Q81 94 83 88Q85 93 90 89',ink,1.7)
 })
 move(97,115,.08*w-.14*a,()=>{
  band('M8 -7L37 -48',10,shade(-46,-6,...wood))
  for(let i=0;i<4;i++)move(16+i*6,-20-i*8,.64,()=>{
   line('M-5 0H5','#ffe898',2.4)
   if(i>=2)band('M-10 0H10',3,'#fbbe54')
  })
  crescent(p,38,-51,12,1.9)
  dot(0,0,26,shade(-25,26,...wood),ink,3.3)
  dot(0,-2,22,grad(-6,-13,36,...moonlight),'#77394d',2)
  for(const s of [-1,1])oval(11*s,-3-7*s,3.3,6,'#8d4144',ink,1.5,.65)
  band('M-15 4L1 15',3,'#c76634')
  for(let i=-1;i<=1;i++)line('M'+(-8+i*3)+' '+(10+i*2)+'l39 -54','#fffeed',1.5)
  mitt(24,-20,9,snow);spark(35,-54,6,'#ffdc69')
 })
 move(59+13*a,114-8*a,-.25*a,()=>{
  path('M-14 -10Q-15 8 -8 16L19 9L17 -7Z',shade(-11,16,...iris),ink)
  band('M10 -6L13 9',3,'#ffe090');mitt(20,1,10,snow)
 })
 if(a>0){
  glow(94,113,35*a,'#fcd276ad');line('M127 109Q143 101 143 80','#ffea93',3)
  osmanthus(p,145,76,.52*a,.61);spark(135,110,7*a,'#fffc90')
 }
}

function shadeHare(p:Brush){
 const {pose:a,wing:w,path,shade,grad,pivot,move,oval,glare,line,mitt,glow}=p
 glow(89,65,59,'#ca8cff80')
 crescent(p,88,75,57,-.3+w*.06)
 pivot(79,99,-.14*a+w*.06,()=>{
  oval(123,100,16,15,shade(84,115,...iris),ink)
  path('M49 106Q69 61 104 79Q136 94 109 125Q70 141 40 116Z',grad(89,84,50,...velvet),ink,3.5)
  oval(104,112,22,18,shade(94,131,...velvet),ink,2.6)
  mitt(96,132,15,velvet);mitt(68-9*a,127-7*a,13,velvet);mitt(38-13*a,118-10*a,12,velvet)
  for(let i=0;i<2;i++)move(46+i*22,69,.2+i*.65+.16*w+.37*a,()=>{
   path('M-11 3Q-27 -29 2 -58Q18 -38 10 -17L15 -23Q14 1 2 7Z',shade(-57,0,...velvet),ink)
   path('M-6 -4Q-13 -27 1 -46Q10 -20 1 -4Z',shade(-47,0,...iris),ink,1.8)
  })
  path('M21 93Q20 57 53 53Q92 50 100 83L110 85L97 96L104 100Q71 124 35 110L14 103Z',grad(55,64,50,...velvet),ink,3.3)
  path('M21 98Q30 89 43 94Q59 90 71 103Q40 124 21 98Z',shade(92,114,...iris),ink,1.8)
  glare(33,84,-1,.66,'#eb47b4');glare(64,83,1,1.12,'#eb47b4')
  oval(43,96,5,3,ink)
  path('M40 101L45 109L51 101','#fff9e6',ink,1.6)
  line('M67 95L85 91M72 99L91 100','#e2adff')
  osmanthus(p,87,65,.8,.24+w*.2);osmanthus(p,95,76,.45,-.3)
 })
}

function moonCake(p:Brush){
 const {shade,grad,wing:w,pose:a,move,pivot,path,line,dot,glare,mitt,oval}=p
 const crust=['#fff1a1','#fea337','#c55b25','#7e2d31']
 for(const x of [44,84,118])mitt(x,132+(x===84?w:-w)*3,15,velvet)
 path('M25 104Q24 73 76 78Q142 71 137 110Q136 126 99 128L71 123Q15 137 25 104Z',shade(76,126,...velvet),ink,3.6)
 pivot(71,108,-.14*a,()=>{
  path('M21 85Q13 85 12 107Q30 125 52 116L72 105L82 81Z',shade(83,118,...velvet),ink,3.2)
  glare(44,101,1,.93);oval(20,107,2.3,1.8,'#ea8d94')
  line('M18 113Q28 117 37 113',ink,2)
 })
 move(83,68,.09*w-.19*a,()=>{
  const rim='M-54 0Q-65 -15 -48 -24Q-48 -39 -29 -37Q-18 -50 -3 -41Q12 -52 27 -40Q49 -43 51 -25Q68 -18 56 0Q65 14 46 20Q42 35 24 31Q10 42 -5 34Q-21 43 -32 31Q-51 35 -50 18Q-64 14 -54 0Z'
  move(0,20,0,()=>path(rim,shade(-25,40,...crust),ink,3.4))
  for(let i=-2;i<=2;i++)line('M'+(i*20)+' 9v34','#8f3630',3)
  path(rim,grad(-9,-20,65,...crust),ink,3.3)
  oval(0,-2,44,30,'#bd5128','#ffdb74',3)
  move(0,-2,0,()=>{
   for(let i=0;i<8;i++)move(0,0,i*Math.PI/4,()=>{
    path('M0 -5Q-17 -22 0 -35Q18 -22 0 -5Z',shade(-34,-6,...crust),'#8e3825',2)
    line('M0 -13V-24','#ffdf74',2.7)
   })
   dot(0,0,10,shade(-9,10,...brass),'#80342c',2)
  },1,.72)
 })
}

function shadowToad(p:Brush){
 const {pose:a,wing:w,path,shade,grad,pivot,pair,move,glare,gem,oval,mitt,dot,band}=p
 pair(80,s=>move(39,107,s*.11*w,()=>{
  path('M-24 -5Q0 -48 21 -25Q45 -7 11 17L28 27L4 30L-22 13Z',shade(-27,29,...velvet),ink,3.3)
  for(const y of [-15,-6,3])dot(18,y,3,'#f3c46c',ink,1.3)
 }))
 path('M35 91Q17 133 68 136Q125 141 112 88Z',grad(69,116,56,...iris),ink,3.7)
 for(const x of [40,103])mitt(x,133+w*2,14,velvet)
 pivot(73,102,.05*w-.13*a,()=>{
  path('M24 77Q6 36 43 32Q66 30 72 52Q103 16 123 44Q132 57 124 78Q152 103 106 110Q43 124 16 99Q9 85 24 77Z',grad(66,61,71,...velvet),ink,3.6)
  for(const x of [42,101]){
   dot(x,56,19,shade(40,76,...iris),ink,2.8)
   glare(x,55,x===42?-1:1,1.14,'#ffb324')
  }
  gem(71,66,9,gold)
  oval(58,81,3,2,ink);oval(76,81,3,2,ink)
  path('M19 91Q71 102 122 85Q81 124 19 91Z',shade(88,107,ink,'#be235f'),ink,2)
  if(a>0)band('M66 99C45 119 18 98 11 123',7,'#ff6293')
  for(const x of [30,105,119])dot(x,76,3.3,'#d898fa')
 })
 crescent(p,75,119,13,-1.61)
}

function eclipsePuppet(p:Brush){
 const {stage,pose:a,wing:w,move,pivot,path,shade,grad,sweep,pair,band,line,gem,glow,dot,oval,spark,glare}=p
 const total=stage===1,awakened=stage===2
 const shell=awakened?moonlight:snow
 // Match the scripted eclipse and return to full moon.
 glow(79,72,74,total?'#de42ffb0':'#ffd762b8')
 dot(79,72,62,grad(57,51,92,...moonlight),'#79417c',2.5)
 if(!awakened)dot(total?79:94,72,total?59:51,grad(77,68,62,ink,'#332050','#883ecc'))
 for(let i=0;i<8;i++)move(79,72,i*.785+w*.04,()=>{
  spark(0,-63,i%2?3:6,total?'#f8b9ff':'#fff393')
 })
 pair(79,s=>{
  const lift=13*a+s*w*3+stage*4
  // Taut threads lead to the two shoulder sockets and the hanging claws.
  line('M51 39V'+(92-lift)+'M67 54L53 '+(113-lift),'#ffecafb3',1.6)
  move(21,58,s*.15*w+.18*a,()=>{
   path('M-14 4L-13 -17Q-9 -38 10 -48Q26 -21 8 10Z',shade(-47,8,...shell),ink,3)
   path('M-6 -3L-5 -21L8 -40L8 -16L1 -2Z',shade(-35,-1,...iris),ink,2)
   line('M-10 -11L10 -6M-10 -17L13 -11','#795486',2)
  })
  path('M7 85Q39 84 55 124L40 119L49 140Q19 133 7 113Z',shade(83,139,...velvet),ink)
  line('M16 100L40 131','#ffdb73',2.6)
  move(51,106-lift,.12*w*s-.27*a,()=>{
   band('M-24 -11L0 -17L2 2',8,'#6e488f')
   dot(0,-15,11,shade(-28,-6,...brass),ink)
   path('M-14 -6L10 -12L17 8L13 27L6 19L0 30L-7 19L-16 24L-20 6Z',shade(-9,27,...shell),ink,3.1)
   line('M-7 19L-10 10M6 19L5 9','#764d80',2.4)
   gem(-1,4,8,total?violet:gold)
  })
 })
 path('M51 90L104 84L100 124L79 145L52 127Z',shade(88,144,...midnight),ink,3.5)
 for(const y of [99,113])path('M52 '+y+'l27 11l25 -13l-5 15l-20 12l-23 -10Z',shade(y,y+22,...shell),ink,2)
 crescent(p,78,122,14,-1.35);gem(79,116,7,violet)
 pivot(77,88,.06*w-.12*a,()=>{
  path('M32 67L42 39L76 30L108 37L123 67L114 90L78 108L42 94Z',sweep(50,36,105,99,...shell),ink,3.6)
  path('M33 60Q52 49 76 69Q99 45 120 57L114 80L87 87L76 98L64 88L41 84Z',shade(55,97,total?'#6f2671':'#3d2557',ink),ink,2.5)
  glare(54,71,-1,1.05,total?'#ff587f':'#c663ff');glare(96,70,1,1.22,total?'#ff587f':'#c663ff')
  path('M67 83L85 82L76 89Z','#df81c5',ink,1.5)
  line('M76 90L76 102M43 85L60 93M112 82L96 91','#71448b',2.1)
  oval(41,77,3,5,'#ffb654');oval(111,73,3,5,'#ffb654')
  crescent(p,75,47,18,-1.58);gem(75,45,8,violet)
  if(stage)line('M49 39L63 47L54 51L62 62M103 38L96 47L101 50L89 59',total?'#bf47f7':'#a45343',2.6)
  if(awakened){
   osmanthus(p,40,48,.85,.2+w*.12);osmanthus(p,110,46,.84,.43)
   spark(75,47,11,'#fff8a9')
  }
 })
}

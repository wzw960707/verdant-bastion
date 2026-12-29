import {gold,violet} from '../paint'
import {brass,ink,midnight,type FestivalArt,type Brush} from './brush'

export const halloween:FestivalArt={guard:confectioner,enemies:[pumpkinGhost,candyMimic,graveBat],boss:jackKnight}
const violetSilk=['#eb96fb','#a048d3','#542478','#311a51']
const mint=['#feff9f','#8affa0','#21bec2','#493689']
const apricot=['#ffef89','#ff961f','#ed481b','#972046']
const taffy=['#fff8dc','#ffa9c2','#ed3671','#862255']

// Carved shell. All faces (including the knight's visor) are drawn separately.
function pumpkin(p:Brush,x:number,y:number,s:number,r:number){
 const {move,path,shade,grad,line,wash}=p
 move(x,y,r,()=>{
  path('M-6 -25Q2 -35 -8 -42L4 -47Q16 -34 7 -22Z',shade(-46,-25,'#e8ff79','#8abc42','#246656'),ink,3)
  path('M4 -29Q23 -47 36 -32Q20 -19 4 -29Z',shade(-40,-24,...mint),ink,2.6)
  path('M-46 -1C-46 -24 -31 -33 -20 -30Q-9 -37 0 -31Q12 -37 20 -31C45 -33 56 -2 39 20Q32 32 20 28Q9 36 0 31Q-13 37 -21 30Q-44 32 -46 -1Z',grad(-11,-21,62,...apricot),ink,3.7)
  for(const side of [-1,1])move(0,0,0,()=>{
   wash('M15 -31C33 -28 40 19 16 30Q35 -4 15 -31','#9d183c7a')
   line('M16 -30C32 -21 32 19 18 28','#ad3527',2)
   line('M23 -26Q34 -23 36 -12M7 -26Q13 -26 17 -17','#fff6a88b',3)
  },side,1)
  line('M0 -29Q-18 -15 -3 30','#8e23384c',2.4)
 },s)
}
function batWing(p:Brush,x:number,y:number,s:number,r:number,scale:number){
 const {move,path,shade,line}=p
 move(x,y,r,()=>{
  path('M-3 1C2 -17 20 -44 49 -45Q38 -22 47 -2Q22 -13 26 13Q8 4 3 23Z',shade(-42,22,...midnight),ink,3.4)
  path('M3 0Q12 -23 39 -35Q32 -23 40 -10Q22 -18 21 4Q12 -2 6 8Z',shade(-36,10,...violetSilk),ink,2)
  line('M6 2Q15 -19 36 -33M22 1Q21 -20 36 -33','#da90fc',1.8)
 },s*scale,scale)
}

function confectioner(p:Brush){
 const {pose:a,wing:w,pivot,move,path,shade,line,band,oval,dot,eye,grad,gem,spark,mitt,boot,glow,clip}=p
 batWing(p,49,105,-1,.45+.24*w,.79)
 for(const x of [58,94]){
  band('M'+x+' 111v26',10,'#ff9e44')
  for(const y of [121,128])line('M'+(x-4)+' '+y+'h8','#592360',4)
  boot(x,139,midnight,x===58?-.17:.1)
 }
 path('M53 85L102 85Q98 104 123 119L103 118L98 131L79 123L62 132L56 120L33 125Q55 105 53 85Z',shade(86,129,...violetSilk),ink,3.4)
 line('M44 118L57 113L62 124L79 116L94 123L102 112L111 115','#ffb345',2.5)
 pivot(75,83,.047*w-.1*a,()=>{
  pumpkin(p,76,73,.95,.025*w)
  path('M41 69Q52 51 70 59Q88 67 105 55Q123 69 110 90Q88 111 55 95Q36 86 41 69Z',grad(75,90,42,'#613266','#351b48',ink),ink,2.5)
  eye(64,78,'#ffc335',1,-1);eye(98,77,'#ffc335',.88)
  oval(52,87,5,3,'#f26a8b');oval(106,86,4,2,'#f26a8b')
  path('M75 87L81 90L89 86Q84 98 75 87Z','#ff9e4b','#ffcf87',1.2)
  path('M85 87L88 86L86 91','#fffdc6','')
  // Curled velvet hat with a satin band, gold buckle and crescent patch.
  path('M31 48C45 34 62 0 94 11Q116 11 117 32Q105 21 92 28L113 49Q143 63 108 65Q46 50 23 68Q4 53 31 48Z',shade(9,66,...midnight),ink,3.6)
  path('M42 38Q74 25 98 36L105 48Q72 41 33 51Z',shade(30,51,...violetSilk),ink,2.2)
  line('M17 58Q69 35 120 58','#cf77ff',2.5)
  line('M57 26Q73 11 94 16','#b8a1ef',2.3)
  gem(79,41,9,gold)
  move(36,50,-.27,()=>{
   path('M-3 0L-19 -12L-18 6L-10 4L-7 13L1 6L16 9L14 -10Z',shade(-10,10,...apricot),ink,2.3)
   dot(0,0,6,'#ffeff2',ink,2);dot(-2,-1,1.4,ink);dot(2,-1,1.4,ink)
  })
  spark(95,20,5,'#ffa947')
 })
 gem(76,104,7,gold)
 move(45+7*a,108,.23*w-.41*a,()=>{
  mitt(0,2,10,violetSilk)
  pumpkin(p,-12,13,.42,-.17)
  path('M-22 7L-15 12L-21 13ZM-3 7L-9 12L-4 13ZM-21 17L-11 21L-3 16L-11 18Z',ink,ink,1)
 })
 move(114+a*6,111,.13+.096*w+.14*a,()=>{
  band('M0 18V-42',6,'#ffe4c1')
  for(let i=0;i<6;i++)line('M-2 '+(13-i*9)+'l4 -5','#f9587c',3)
  move(0,-41,.38*w+a*1.2,()=>{
   glow(0,0,26+a*8,'#f74fffba')
   dot(0,0,17,shade(-16,16,...taffy),ink,3)
   clip('M-16 0A16 16 0 1 0 16 0A16 16 0 1 0 -16 0',()=>{
    line('M0 0C5 -6 10 5 2 8C-11 12 -15 -8 -4 -11Q12 -17 18 -3','#fff5bf',4.2)
   })
   spark(-10,-10,5+3*a,'#fff4ca')
  })
  mitt(-2,0,9,violetSilk)
 })
}

function pumpkinGhost(p:Brush){
 const {pose:a,wing:w,move,pivot,shade,line,glow,path,oval,pair,spark}=p
 move(77,93,-w*.17+a*.31,()=>{
  path('M-37 -11C-47 9 -26 17 -53 40Q-33 44 -23 30Q-8 61 16 41Q6 36 10 26Q35 50 54 23Q31 22 36 -17Z',shade(-5,51,...mint),ink,3.5)
  line('M-29 12Q-27 22 -36 30M-9 22Q-12 37 4 39M17 17Q22 26 36 28','#fdffd3',3)
 })
 pair(78,s=>move(43,84,.28*w+s*a*.63,()=>{
  path('M-10 8Q-5 -22 7 -22L6 -11L21 -21L18 -9L27 -11Q25 16 4 20Z',shade(-23,18,...mint),ink)
 }))
 pivot(76,71,.07*w-.19*a,()=>{
  pumpkin(p,76,67,1.08,.08*w)
  path('M36 52Q54 63 66 62L48 73Q34 72 36 52ZM110 48Q95 62 78 62L99 73Q114 68 110 48Z',shade(50,73,ink,'#661944'),ink,2.5)
  for(const x of [49,95]){glow(x,63,16,'#beff56a5');oval(x,63,4,6,'#edff7b')}
  path('M42 76L54 79L55 86L65 80L72 84L81 78L88 82L95 75L105 75Q77 112 42 76Z',shade(76,95,...mint),ink,3)
  spark(43,43,6,'#ffd85b')
 })
}

function candyMimic(p:Brush){
 const {wing:w,pose:a,move,pair,path,shade,grad,line,glare,mitt,oval,band,pivot}=p
 const sugar=['#fffbe1','#ff879f','#d12176','#79184e']
 for(const x of [51,100]){band('M'+x+' 102l2 28',7,'#663c83');mitt(x,134+(x===51?w:-w)*4,13,violetSilk)}
 pair(80,s=>move(36,76,.22*s*w-.17*a,()=>{
  path('M-12 2L26 -36L30 -20L38 -6L31 5L36 25L23 32L-11 13Z',shade(-34,34,...violetSilk),ink,3)
  path('M-4 4L24 -28L16 -9L33 -8L16 3L29 18L13 15L23 26Z',shade(-23,25,...taffy),ink,2)
  line('M8 3L27 -7M2 6L21 17','#fffba3',2)
 },.87))
 path('M32 76Q43 38 81 37Q126 39 128 79Q131 128 75 123Q24 123 32 76Z',grad(67,43,76,...sugar),ink,3.6)
 path('M33 79Q49 88 78 78Q98 73 117 82Q109 118 74 118Q39 114 33 79Z',shade(78,118,ink,'#661b4d'),ink,3)
 pivot(78,76,.06*w+.28*a,()=>{
  path('M31 79Q22 31 68 27Q116 15 129 70Q117 85 88 79Q56 97 31 79Z',grad(58,30,71,...sugar),ink,3.6)
  path('M41 42Q58 22 88 27Q108 30 101 48Q87 64 68 45Q81 51 86 42Q80 32 66 39L44 57Z','#ffe5c6','#9c205c',1.8)
  oval(50,41,10,4,'#fff9e0ae','',0,-.6)
  glare(52,67,-1,.8,'#fff23e');glare(92,61,1,1.14,'#fff23e')
  path('M37 82L49 99L55 84L67 92L73 83L87 97L93 80L104 91L112 79Q74 88 37 82Z','#fff6d7',ink,2)
 })
 path('M42 104L50 95L63 107L70 97L81 108L90 96L96 106L106 95L110 102Q82 130 42 104Z','#fff3d5',ink,2.1)
 if(a>0)band('M74 98Q57 116 26 97',7,'#ff5b89')
}

function graveBat(p:Brush){
 const {pose:a,wing:w,move,pivot,path,shade,grad,oval,mitt,glare,line,band,gem}=p
 for(const s of [-1,1])batWing(p,80+s*17,75,s,s*(.14+w*.29-.32*a),.85)
 move(79,102,w*.16+.28*a,()=>{
  path('M-30 30L-25 -19Q-21 -46 5 -44L15 -36L21 -38Q32 -28 29 32L36 40L-36 40Z',shade(-41,41,'#ebe0e5','#8985ac','#443f65'),ink,3.5)
  line('M-21 29L-17 -18Q-15 -35 0 -36M-28 34H25','#d5cff5',2.8)
  line('M23 -19L12 -5L21 3L10 18M-26 16L-18 10',ink,2.4)
  band('M0 -21V20M-11 -9H11',5,'#5f527c')
  gem(0,-8,7,violet)
 })
 pivot(78,65,.13*w-.23*a,()=>{
  path('M43 61L39 23L65 38Q78 34 89 39L113 18L109 61Q114 87 77 89Q38 86 43 61Z',grad(70,35,55,...midnight),ink,3.5)
  path('M46 33L60 45L48 51ZM105 30L94 44L104 51Z','#d966d0',ink,1.8)
  glare(59,60,-1,.82);glare(89,59,1,.96)
  oval(73,70,8,5,'#b563ba',ink,2)
  path('M59 73L64 84L68 75M78 75L83 84L87 73','#fff9cf',ink,1.6)
 })
 mitt(53,87,9,midnight);mitt(105,87,9,midnight)
}

function jackKnight(p:Brush){
 const {pose:a,wing:w,stage,move,pivot,path,shade,grad,line,band,gem,glow,mitt,spark,boot,oval,pair}=p
 const cursed=stage===2,fire=cursed?mint:stage?apricot:violetSilk
 // The cold flame overtakes the armour and blade in the last phase.
 glow(80,77,74,cursed?'#50ffcdbc':'#c241fcb0')
 for(const s of [-1,1])move(80+s*44,78,s*.12*w,()=>{
  path('M-15 48Q-39 -9 -13 -37L-13 -12Q3 -27 -4 -61Q26 -32 19 -8L28 -18Q35 22 10 54Z',shade(-56,51,...fire),ink,2.8)
  if(stage)path('M-12 26Q-30 -6 -14 -21L-10 -5L6 -35Q22 -4 13 24Z',shade(-35,22,...fire),'#fff4b6',2)
 },s,1)
 path('M55 67Q119 58 137 93L148 130L120 124L124 147L92 128L60 143L21 128Z',shade(74,144,...violetSilk),ink,3.5)
 boot(58,140,midnight,-.1);boot(100,140,midnight,.1)
 path('M37 83L76 69L121 82L110 121L78 141L45 126Z',grad(74,84,58,...midnight),ink,3.7)
 for(const y of [102,115])path('M43 '+y+'l35 10l35 -11l-6 15l-29 8l-30 -7Z',shade(y,y+24,...midnight),ink,2.4)
 line('M53 117L78 124L100 118','#ffa76d',2)
 pair(78,()=>path('M15 85L42 68L62 79L68 102L52 97L40 110L15 105Z',shade(64,108,...midnight),ink,3))
 pivot(78,75,.08*w-.11*a,()=>{
  pumpkin(p,77,56,1.02,-.06)
  path('M31 46Q55 57 74 56Q96 57 122 41L114 65L105 61L94 73L75 65L58 74L45 64L37 69Z',shade(41,72,'#5f1943',ink),ink,2.7)
  path('M42 53L65 62L50 66ZM107 49L84 62L102 63Z',cursed?'#98ff7c':'#ffeb65','')
  path('M45 71L58 78L65 72L75 79L83 71L91 76L105 68Q79 99 45 71Z',shade(70,88,...fire),ink,2.2)
  path('M38 33L51 18L77 32L97 14L114 28L105 44L80 39L67 45Z',shade(16,45,...midnight),ink,2.7)
  line('M44 33L66 40L81 34L105 38','#ffbc56',2.4)
  gem(78,33,9,stage?violet:gold)
  if(stage){
   line('M52 34L45 42L60 54M99 34L90 44L95 51',cursed?'#96ffc9':'#ffdc59',2.8)
   spark(78,34,7+w,'#ffff8c')
  }
 })
 move(32+3*w,111,-.07+w*.06-.17*a,()=>{
  band('M0 -27V25',7,'#a05172')
  path('M-6 -17L-12 -65L-2 -91L10 -66L7 -18Z',shade(-88,-18,...(stage?fire:midnight)),ink,3.2)
  line('M-2 -81L0 -34L-6 -56','#fff8da',2)
  path('M-19 -28L0 -20L16 -30L11 -13L-14 -12Z',shade(-29,-10,...brass),ink,2.4)
  gem(0,-19,6,violet);mitt(0,0,12,midnight)
 })
 move(120,109,.1*w-.22*a,()=>{
  path('M-25 -11L-3 -28L23 -20L30 -3L19 22L0 36L-25 18Z',shade(-25,32,...brass),ink,3.4)
  path('M-19 -8L-2 -21L18 -15L22 -2L13 18L0 27L-18 13Z',shade(-20,23,...midnight),ink,2)
  path('M-14 -5Q-14 -18 0 -15Q13 -17 14 -4Q16 5 8 7L6 15H-8L-9 7Q-17 5 -14 -5Z',shade(-15,15,...fire),ink,2)
  oval(-6,-2,4,5,ink);oval(6,-2,4,5,ink);line('M-3 11V15M3 11V15',ink,2)
 })
 gem(77,102,10,cursed?gold:violet)
}

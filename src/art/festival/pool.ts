import {gold,ice} from '../paint'
import {brass,ink,porcelain,sea,snow,type Brush,type FestivalArt} from './brush'

export const pool:FestivalArt={guard:lifeguard,enemies:[reefShark,boardCrab,sprinkler],boss:surfKing}
const blue=['#cbffff','#47c3ff','#2574c0','#243163']
const coral=['#fff594','#ff9358','#ed4261','#9e244b']
const jelly=['#ffe6ff','#f493ff','#aa54d9','#63359f']
const spray=['#ffffff','#aefcff','#33d9f6','#147bd0']

function bubble(p:Brush,x:number,y:number,r:number){
 p.dot(x,y,r,p.grad(x-r*.25,y-r*.4,r*1.4,'#f4ffffa0','#42d2ff49','#82fbffec'),'#d7ffff',1.4)
 p.oval(x-r*.3,y-r*.35,r*.28,r*.15,'white','',0,-.62)
}
function shades(p:Brush,x:number,y:number,s:number,r:number,mirror=false){
 const {move,path,line,sweep,spark,pair}=p
 move(x,y,r,()=>{
  path('M-48 -12L-6 -14L0 -10L7 -14L48 -12L46 -3L42 -2Q37 24 13 13Q6 9 4 -2L-3 -2Q-8 20 -27 15Q-39 14 -42 -2L-47 -4Z',ink,mirror?'#ffc851':'#42f1dc',2.8)
  pair(0,()=>{
   path('M8 -7Q24 -11 39 -7Q37 10 23 11Q11 10 8 -7Z',sweep(19,-9,25,12,'#b0fff1',mirror?'#a32fff':'#1575d8','#1c1641','#ef5d9d'),'#110e28',1.5)
   line('M15 0L22 -6M19 5L31 -6','#fff9e493',2.7)
  })
  spark(35,-9,6,'#ffffc9')
 },s)
}
function blaster(p:Brush,x:number,y:number,r:number,s:number){
 const {move,path,box,shade,band,line,oval,dot,gem}=p
 move(x,y,r,()=>{
  path('M-20 2L-22 20L-11 21L-4 6L9 1Z',shade(0,23,...blue),ink,2.7)
  box(-29,-22,41,18,9,shade(-22,-5,...sea),ink,2.7)
  line('M-21 -17H1','#edffff',3)
  band('M4 -20V-8',4,'#166ba9')
  path('M-32 -7L-15 -13L0 -8L23 -9L23 10H2L-2 14H-28Z',shade(-10,15,...coral),ink,2.8)
  box(18,-12,12,24,4,shade(-12,12,...brass),ink,2.5)
  oval(30,0,4,8,'#34f0ed',ink,2)
  dot(-16,0,9,'#eafffd',ink,2);gem(-16,0,5,ice)
  line('M1 5V-3M8 5V-3',ink,2)
 },s,Math.abs(s))
}

function lifeguard(p:Brush){
 const {pose:a,wing:w,path,shade,grad,pivot,move,line,band,oval,dot,eye,mitt,boot,spark,clip}=p
 const hair=['#c7fff0','#36dfdf','#1683ac','#213862']
 pivot(42,56,.14*w+.23*a,()=>{
  path('M59 53C35 25 9 50 20 74Q25 92 17 86Q23 107 41 95Q64 81 46 65Z',grad(30,51,48,...hair),ink)
  line('M32 48Q17 60 30 80M38 66Q48 82 31 90','#8cfff5',2.6)
 })
 boot(54,139,coral,-.15);boot(98,139,coral,.16)
 path('M51 86L44 126Q75 141 108 122L103 85Z',shade(87,126,...blue),ink,3.2)
 band('M57 95L78 113L97 92',6,'#fffbd2')
 pivot(76,80,.06*w-.09*a,()=>{
  path('M29 76Q18 28 69 21Q111 14 119 54L125 82L117 78L114 95L95 92L42 98Z',grad(58,31,70,...hair),ink,3.4)
  path('M46 68Q58 39 86 45Q112 44 114 74Q114 99 82 101Q45 101 46 68Z',grad(80,68,42,...porcelain),ink,3.1)
  eye(67,75,'#15769a',1,-1);eye(100,73,'#15769a',.88)
  oval(55,85,7,3,'#ed6c719c');oval(108,82,5,3,'#ed6c719c')
  path('M77 86Q83 89 92 85Q86 98 77 86Z','#ff7868',ink,1.8)
  line('M75 81L88 78','#fff6dc',3)
  path('M34 83Q25 44 73 30Q108 23 121 65Q101 67 94 51L81 65L82 56L57 66L61 56Q49 59 49 88Z',shade(32,89,...hair),ink,2.4)
  line('M45 68Q46 52 57 48M66 56L78 47','#c4ffff',2.6)
  band('M29 54Q58 33 115 39',7,'#ff8476')
  for(const x of [60,99])move(x,39,x===60?-.28:.23,()=>{
   oval(0,0,22,16,shade(-15,15,...coral),ink,3)
   oval(0,0,17,11,shade(-12,12,...blue),ink,2)
   line('M-10 3L-2 -5M-2 5L7 -5','#ddffff',2.6)
  })
  dot(40,56,7,'#ffcb48',ink,2);spark(106,27,6,'#dffffe')
 })
 // Curved stripes follow the surface of the inflated rescue ring.
 const ring='M22 106Q35 93 52 98C35 115 119 117 109 96Q143 107 124 127C93 148 36 140 22 122Q16 114 22 106Z'
 path(ring,shade(99,139,...coral),ink,3.4)
 clip(ring,()=>{
  for(const x of [32,65,105])line('M'+x+' 101q-11 18 2 37','#fff7e5',14)
  line('M26 117Q55 139 113 122','#fffea3aa',3)
  line('M26 128Q64 154 127 125','#8e205360',9)
 })
 move(36,107,.16*w-.17*a,()=>{
  path('M-13 4Q-18 -15 -2 -19L8 -18Q15 -12 8 5Z',shade(-19,10,...brass),ink,2.6)
  dot(-5,-12,2.6,ink);path('M-14 -11L-24 -6L-13 -3Z','#ff8354',ink,1.7)
 })
 move(109-6*a,103,-.04*w-.25*a,()=>{
  blaster(p,0,0,0,.99)
  mitt(-18,10,10)
  if(a>0){band('M34 0L43 0',5,'#55fbff','#136097');spark(43,-3,5,'#cdffff')}
 })
 bubble(p,132,57+6*w,7);bubble(p,145,46-5*w,4)
}

function reefShark(p:Brush){
 const {pose:a,wing:w,pivot,path,grad,shade,oval,line,move,band}=p
 move(113,88,.34*w-.21*a,()=>{
  path('M-19 -2Q11 -1 15 -38Q36 -28 27 0Q40 7 33 31Q15 11 -5 18Z',shade(-35,30,...blue),ink,3.4)
  line('M20 -26Q23 -17 20 -10','#d4ffff',2.5)
 })
 pivot(73,92,.06*w-.18*a,()=>{
  path('M51 56Q72 21 105 17Q93 31 100 62Z',shade(18,63,...blue),ink,3.5)
  path('M10 90Q13 58 59 49Q93 44 121 74L134 97Q113 131 62 129Q17 127 10 90Z',grad(52,52,78,...blue),ink,3.6)
  path('M12 92Q54 86 79 100L111 102Q94 133 51 127Q22 123 12 92Z',shade(94,130,...snow),ink,2.7)
  move(49,99,0,()=>{
   path('M-28 -3Q-2 4 30 -4Q2 24 -28 -3Z',shade(-5,13,ink,'#fa4279'),ink,2.5)
   path('M-23 -2L-15 5L-11 -1L-2 8L4 -1L13 5L19 -2Z','#fffadc',ink,1.2)
  },1,1+.66*a)
  oval(21,86,2.8,1.6,ink)
  shades(p,59,74,.83,-.11)
  line('M104 79L109 88M111 78L116 85',ink,2.4)
  move(90,107,-.43*a+.14*w,()=>{
   path('M-9 0Q8 -19 18 -1Q30 14 20 29Q-8 17 -9 0Z',shade(-5,30,...blue),ink,3)
   band('M-1 9L17 0',4,'#ffbf56')
  })
 })
 bubble(p,31,44-5*w,7);bubble(p,43,28+3*w,4)
}

function boardCrab(p:Brush){
 const {pose:a,wing:w,pair,path,shade,move,band,line,grad,oval,glare,gem}=p
 pair(78,s=>{
  for(let i=0;i<3;i++)move(23+i*6,111-i*7,.13*w*s+i*-.18,()=>{
   path('M-9 -8L14 -6Q31 5 25 24L13 10L-7 6Z',shade(-7,21,...coral),ink,2.7)
  })
  band('M27 94L47 75',9,'#ed596a')
  move(43,66+s*w*8+6*a,.29*s*w-.5*a,()=>{
   path('M-15 5Q-28 -21 1 -33L-2 -10L18 -27Q35 4 8 16Q-5 23 -15 5Z',grad(-12,-26,48,...coral),ink,3.5)
   line('M-13 -9L-8 -19M12 -9L17 -15','#fff5ae',3)
  })
 })
 path('M30 103Q29 74 70 69Q111 65 126 102L108 128L48 126Z',grad(68,72,53,...coral),ink,3.6)
 for(const x of [56,94]){
  band('M'+x+' 83V60',7,'#e95256')
  oval(x,60,13,16,shade(46,75,...coral),ink)
  glare(x,59,x<70?-1:1,.78,'#fff27b')
 }
 path('M59 87L68 91L76 86L83 91L93 85Q82 105 59 87Z',ink)
 move(79,116,.08*w-.12*a,()=>{
  path('M-55 -7Q-46 -19 -28 -15L47 -12Q67 -9 59 12L36 21L-43 14Q-68 12 -55 -7Z',shade(-15,19,...sea),ink,3.5)
  band('M-38 -13L-43 11M-24 -13L-29 13',6,'#fff2a4','#16618a')
  line('M-5 -4Q8 -15 20 -4Q31 6 42 -4','#fcffdc',3)
  gem(9,3,8,gold)
 })
}

function sprinkler(p:Brush){
 const {pose:a,wing:w,path,grad,shade,move,pivot,line,band,oval,dot,glare,mitt,gem}=p
 for(let i=-2;i<=2;i++)move(82+i*15,83,.13*w*(i%2?1:-1)-i*.24,()=>{
  const curve=i%2?'M0 -2C-15 23 21 37 -5 52':'M0 -5C21 16 -19 32 5 58'
  band(curve,8,shade(0,56,...jelly))
  line(curve,'#fff3eab3',2)
 })
 pivot(81,80,.07*w-.15*a,()=>{
  path('M25 70C29 6 128 -3 137 65Q144 83 125 80Q118 97 102 83Q86 99 75 85Q56 103 47 82Q21 95 25 70Z',grad(64,24,71,...jelly),ink,3.5)
  path('M44 68Q70 20 110 51L126 70Q81 58 44 68Z','#314e9c88','#a1ffff',2.2)
  for(const x of [53,92])glare(x,62,x<75?-1:1,.91,'#64f5ff')
  oval(50,36,14,6,'#ffffffa3','',0,-.69)
  dot(73,28,4,'#fff8dc');gem(116,49,8,ice)
  line('M35 75Q45 69 52 77Q61 88 73 78Q84 71 95 78Q107 87 116 75L129 73','#aaffe8',2.8)
 })
 move(54+6*a,106,.15*w+.24*a,()=>{
  blaster(p,0,0,0,-1.06);mitt(20,11,10,jelly)
  if(a>0)bubble(p,-44,0,8*a)
 })
 bubble(p,128,105+6*w,8);bubble(p,141,92-5*w,5)
}

function surfKing(p:Brush){
 const {stage,pose:a,wing:w,move,pivot,shade,grad,path,line,band,gem,spark,glow,oval,clip}=p
 const crest=stage===2
 glow(78,80,77,crest?'#adfffbca':'#259effa0')
 // The wake curls up the back, then breaks over the board on the rush.
 move(0,stage*-7,0,()=>{
  path('M12 124Q73 158 112 90Q130 58 96 63C111 23 162 56 149 100Q147 136 108 145Q31 155 12 124Z',shade(43,148,...spray),ink,3)
  path('M115 63Q95 69 96 51Q103 56 110 42Q145 23 151 67L138 60Q145 77 131 76Q127 55 115 63Z',shade(36,77,...snow),'#2463aa',2)
  line('M137 82Q141 107 120 121M86 140Q118 137 145 105','#caffff',3)
 })
 if(stage)for(let i=0;i<4;i++)bubble(p,140-i*11,25+(i%2)*8-w*4,3+i)
 move(116,88,.19*w-.32*a,()=>{
  path('M-15 4Q8 -1 6 -38Q36 -23 22 5L32 23Q7 26 -15 4Z',shade(-33,24,...blue),ink,3.4)
 })
 move(76,129,.045*w+.09*a,()=>{
  const board='M-69 -16Q-47 -3 35 -7L69 -16Q65 11 17 15Q-61 21 -69 -16Z'
  path(board,shade(-14,15,...coral),ink,3.6)
  clip(board,()=>{
   line('M-41 -13L-52 12M-23 -14L-35 23M46 -15L31 16','#ffef69',8)
   line('M-64 -8Q-28 15 58 -5','#fff6c3',2.6)
  })
 })
 pivot(79,95,.055*w-.16*a,()=>{
  path('M38 56Q72 7 120 12Q105 24 108 66Z',shade(12,58,...blue),ink,3.7)
  line('M72 34Q87 23 108 18','#a3fbff',3.3)
  path('M13 72Q19 35 62 36Q101 26 119 70Q151 122 93 125Q33 130 13 72Z',grad(55,42,81,...blue),ink,3.8)
  path('M16 76Q51 61 99 82L111 108Q105 126 80 124Q28 118 16 76Z',shade(72,122,...snow),ink,2.7)
  move(62,82,.04*w,()=>{
   path('M-39 -2Q-7 6 37 -8Q31 18 4 23Q-24 22 -39 -2Z',shade(-4,24,ink,'#992652','#e96279'),ink,3)
   path('M-32 0L-21 12L-19 3L-7 14L-3 3L10 12L12 1L23 8L30 -4Q-5 4 -32 0Z','#fffcec',ink,1.6)
   path('M-12 17L-5 12L1 20L12 13L16 18Q7 25 -12 17Z','#fffcec',ink,1.3)
  },1,1+.24*a)
  oval(23,71,3,2,ink);shades(p,62,58,.98,-.16,true)
  path('M41 42L31 19L46 26L55 8L65 25L81 13L76 37Z',shade(8,42,...brass),ink,2.8)
  gem(56,30,7,crest?gold:ice)
  for(let i=0;i<3;i++)line('M'+(102+i*6)+' 76l4 10',ink,2.2)
  band('M52 108Q73 123 107 96',4,'#ffcf3d')
  gem(79,115,8,gold)
  move(111,94,.17*w-.5*a,()=>{
   path('M-9 -4Q14 -19 31 16Q10 26 -13 9Z',shade(-10,20,...blue),ink,3.2)
   band('M6 -3L0 14',5,'#ff5766')
  })
  if(stage)spark(31,54,7+stage*2,'#fff473',.45)
 })
 if(crest){
  path('M7 140Q22 143 14 116Q30 120 31 134L46 123Q41 151 7 140Z',shade(115,145,...spray),'#2765a0',2.4)
  spark(41,130,8,'#adffff')
 }
}

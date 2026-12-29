import {flame,gold,jade,lime,wood} from '../paint'
import {brass,ink,midnight,porcelain,type Brush,type FestivalArt} from './brush'

export const harvest:FestivalArt={guard:gleaner,enemies:[pipBeast,strawDoll,pumpkinCoach],boss:reaper}
const straw=['#fff9b5','#efbd4f','#c37728','#74352d']
const orchard=['#f9fc85','#9ac746','#3a904c','#135454']
const rust=['#ffd76b','#e07832','#a43834','#58243e']
const berry=['#fff2a0','#ff6852','#bd234b','#671b41']
const steel=['#fffde3','#c9f2ff','#79adcf','#3f4071']

function wheat(p:Brush,x:number,y:number,s:number,r:number){
 const {move,path,line,shade,band}=p
 move(x,y,r,()=>{
  band('M0 4Q4 -22 0 -48',2,'#f9be51','#713a27')
  for(let i=0;i<3;i++)for(const side of [-1,1])move(1,-13-i*10,-i*.05,()=>{
   path('M0 2Q-13 1 -11 -15Q0 -11 0 2Z',shade(-15,2,...straw),'#7d3a2a',1.5)
   line('M-4 -4L-8 -11','#fff69e',1.5)
  },side,1)
  path('M0 -37Q-10 -48 0 -57Q10 -50 0 -37Z',shade(-56,-38,...brass),'#8d482d',1.7)
 },s)
}
function apple(p:Brush,x:number,y:number,s:number){
 p.move(x,y,-.21,()=>{
  p.band('M0 -6Q-2 -13 3 -15',2,'#bc7044')
  p.leaf(0,-10,12,1.24,orchard,ink)
  p.path('M0 -8C-16 -18 -18 9 -6 11Q-1 13 1 11Q12 14 14 -1Q14 -13 0 -8Z',p.grad(-6,-6,20,...berry),ink,2.5)
  p.oval(-7,-3,2,3,'#fff8be','',0,.4)
 },s)
}

function gleaner(p:Brush){
 const {pose:a,wing:w,move,pivot,shade,sweep,path,grad,oval,line,band,eye,boot,mitt,leaf,gem,spark}=p
 pivot(42,104,w*.11+.22*a,()=>{
  wheat(p,41,128,1.16,-.4);wheat(p,42,128,1.2,-.17)
  leaf(47,127,44,-1.1,orchard,ink)
  path('M23 107L57 103L57 134L34 138Z',shade(104,139,...wood),ink)
  line('M28 115L54 112M31 123L53 120M35 132L52 128','#ffc86c',2.5)
 })
 boot(61,139,wood,-.1);boot(98,139,wood,.12)
 path('M53 91Q58 113 34 129Q47 139 67 134L79 139L92 132L116 135Q102 110 105 93Z',shade(92,139,...orchard),ink,3.4)
 path('M60 91L71 113L64 130L91 134L88 115L102 96Z',shade(91,135,...porcelain),ink,2)
 band('M52 109Q78 122 105 109',6,'#cb4831')
 gem(78,117,7,gold)
 line('M43 128L56 130L61 124M98 126L109 130','#ffdf83',2)
 pivot(75,88,.048*w-.11*a,()=>{
  // Plaited auburn hair, copper ribbon and a woven straw brim.
  for(let i=0;i<4;i++)oval(43-3*i,77+i*10,13-i,13-i,grad(38-i*3,71+10*i,23,...rust),ink,2.5,i%2?.4:-.4)
  path('M32 76Q25 27 78 31Q123 31 119 81L124 91L101 98L47 99Z',grad(59,45,59,...rust),ink,3.2)
  path('M47 74Q59 46 82 53Q115 51 112 81Q113 101 79 103Q45 101 47 74Z',grad(79,71,39,...porcelain),ink,2.9)
  eye(68,80,'#5e9d41',.98,-1);eye(98,79,'#5e9d41',.87)
  oval(57,90,6,3,'#eb78687a');oval(106,87,5,3,'#eb78687a')
  for(const x of [54,60,64,103,108])p.dot(x,87+x%3,1.1,'#ad5e45')
  line('M77 90Q83 96 89 89',ink,2)
  path('M34 77L39 44L106 38L117 72Q102 74 91 56Q87 66 70 70L75 60Q64 69 55 70L47 88Z',shade(42,85,...rust),ink,2.6)
  line('M46 68L54 58M65 60L76 56','#ffcb74',2.2)
  path('M35 48Q39 14 68 17Q107 10 111 47Z',shade(16,50,...straw),ink,3.5)
  band('M40 40Q70 32 107 39',8,'#c33d33')
  path('M14 65Q14 53 39 44Q86 30 125 49L117 53L130 60Q126 66 109 62Q80 53 42 65Q21 73 14 65Z',shade(42,71,...straw),ink,3.1)
  line('M24 61Q46 47 85 47M95 48L116 54','#fff3a0',2.4)
  wheat(p,53,51,.86,-.96+.16*w);wheat(p,51,51,.82,-.48+w*.07)
  leaf(45,50,25,-1.6,orchard,ink);apple(p,45,48,.73)
 })
 move(46+8*a,111-w*3,.3*w,()=>{
  mitt(2,3,11,orchard);apple(p,-3,-6,.82)
 })
 move(115+2*a,110,.08*w+.2*a,()=>{
  band('M-6 26L3 -28',6,shade(-30,27,...wood))
  path('M-2 -27C37 -43 23 -80 -13 -79Q6 -72 6 -57Q5 -48 -8 -41Z',sweep(-9,-72,18,-42,...steel),ink,3)
  line('M-3 -74Q25 -55 1 -38','#fffede',2.3)
  band('M-3 -28L8 -25',4,'#ffba36');gem(2,-34,6,gold)
  mitt(-1,0,11,orchard);spark(15,-57,5+3*a,'#ffffac',-.35)
 })
}

function pipBeast(p:Brush){
 const {wing:w,pose:a,pivot,path,shade,grad,line,band,oval,mitt,leaf,glare}=p
 for(const x of [46,85,118])mitt(x,132+3*w*(x===85?1:-1),14,wood)
 pivot(79,103,.065*w-.18*a,()=>{
  leaf(110,105,47,.88+.13*w,orchard,ink)
  path('M75 53C129 14 150 89 116 121Q105 137 70 126Q32 141 21 104Q-1 29 75 53Z',grad(53,51,88,...berry),ink,3.5)
  band('M76 55Q70 32 87 22',6,'#965138')
  leaf(77,40,44,-1.15+.13*w,orchard,ink)
  line('M32 59Q41 47 55 54M109 52L119 59','#fff1ae',3)
  path('M37 50Q13 36 24 20Q46 25 57 52L72 49Q96 17 112 32Q117 45 95 64Z',shade(22,66,...wood),ink,3)
  path('M33 65Q54 48 76 62L96 55L108 85Q91 86 100 103L86 109L92 118Q60 132 37 113Q48 99 28 99L36 86Q23 76 33 65Z',shade(57,123,...porcelain),ink,2.8)
  for(const x of [47,79])oval(x,82,12,16,grad(x-2,78,20,...wood),ink,2.5,x===47?-.5:.5)
  glare(47,83,-1,.72,'#ff9c3c');glare(79,81,1,.9,'#ff9c3c')
  oval(59,96,9,6,ink);oval(56,94,3,1.5,'#ffe7ac')
  path('M42 102Q56 109 78 100L67 115L53 115Z',ink)
  path('M52 106L54 114L63 112L66 105Z','#fffce6',ink,1.5)
 })
}

function strawDoll(p:Brush){
 const {wing:w,pose:a,move,pivot,path,shade,grad,line,band,oval,glare,gem,boot,mitt,leaf}=p
 for(const x of [56,96]){band('M'+x+' 108v28',8,'#ae7843');boot(x,136-3*w,wood,.13)}
 move(77,94,.15*w+.25*a,()=>{
  band('M-52 0L56 -6',7,'#ba7942')
  path('M-34 -13L-13 -17L14 -17L40 -13L42 5L22 8L26 37L14 30L7 42L-5 33L-27 40L-21 8L-36 6Z',shade(-16,40,...orchard),ink,3.2)
  line('M-13 16L1 12L6 27L-9 31ZM-7 17L-3 28','#ffe584',2)
  band('M-20 9L21 6',5,'#ffc44a')
  wheat(p,36,-3,.67,1.29);mitt(40,-4,9,straw)
 })
 pivot(75,76,-.09*w-.17*a,()=>{
  path('M25 70Q30 38 74 39Q110 34 119 66L130 84L105 79L110 92L81 87L35 93L39 78L19 84Z',shade(35,91,...straw),ink,3)
  path('M38 54Q65 36 105 50L103 73Q106 86 87 94L52 92L36 77Z',grad(57,49,57,...wood),ink,3.2)
  oval(50,68,9,9,ink)
  line('M45 63L55 73M54 63L46 73','#ffde71',2.5)
  glare(84,66,1,.97,'#ffbf41')
  line('M46 79Q68 88 92 77M55 78L53 85M67 80L67 87M79 79L80 85',ink,2.5)
  path('M17 59L28 47L42 43L59 11L95 17L107 42L129 50L118 56L95 51L63 53L36 61Z',shade(11,60,...straw),ink,3.5)
  band('M46 39L99 35',6,'#af3e32')
  leaf(92,43,32,.71,orchard,ink);gem(95,41,7,gold)
 })
 move(31,104,-.13-.095*a,()=>{
  band('M0 32V-39',4,'#975a38')
  path('M-11 -65L-7 -44L-2 -42L0 -69L5 -42L10 -46L14 -65Q18 -36 2 -31Q-17 -33 -11 -65Z',shade(-65,-32,...steel),ink,2)
  mitt(0,0,10,straw)
 })
}

function pumpkinCoach(p:Brush){
 const {wing:w,pose:a,path,shade,grad,move,pivot,line,band,dot,glare,leaf,gem}=p
 pivot(83,114,.04*w-.11*a,()=>{
  band('M18 110L136 106L146 86',7,'#c77633')
  path('M34 95Q21 30 74 44Q114 25 131 67L138 102Q89 124 34 95Z',grad(77,49,70,...rust),ink,3.4)
  for(let i=0;i<3;i++)move(82+i*16,72,-.24,()=>{
   path('M-9 -30Q12 -34 15 0Q20 28 3 34Q10 1 -9 -30Z',shade(-29,34,...rust),'#7e3033',2.1)
  })
  band('M79 44Q75 28 93 19L93 30',7,'#759043')
  leaf(80,39,34,-1.24,orchard,ink)
  path('M40 89L40 68Q55 37 76 61L80 96Z',shade(55,97,ink,'#a63838'),ink,2.8)
  glare(56,74,1,.99,'#ffe138')
  path('M79 94L91 56L108 54L121 91Z',shade(58,93,...brass),ink,2.5)
  line('M99 57L101 94M88 75H113',ink,3)
  band('M32 98Q77 114 137 103',6,'#d7a04d')
  path('M10 110L30 84L51 109L29 119Z',shade(84,120,...steel),ink,2.8)
  gem(32,104,8,flame)
 })
 for(const x of [52,115])move(x,120,.3*w-a*.71,()=>{
  dot(0,0,23,shade(-23,22,...wood),ink,3.5)
  dot(0,0,16,'#4b2932','#ffc153',2.2)
  for(let i=0;i<3;i++)move(0,0,i*Math.PI/3,()=>line('M-16 0H16','#c68842',4))
  dot(0,0,7,shade(-5,7,...brass),ink,2.4)
 })
}

function reaper(p:Brush){
 const {wing:w,pose:a,stage,path,shade,sweep,grad,move,pivot,line,band,pair,gem,glow,glare,mitt,spark,leaf}=p
 const blaze=stage===2,metal=blaze?brass:steel
 glow(80,77,76,blaze?'#ff8c35da':'#ffc33e85')
 // Wheat fans become a sunburst as the fields are consumed.
 for(let i=-3;i<=3;i++)move(84,76,.39*i+w*.05,()=>{
  wheat(p,0,-17,.85+stage*.06,0)
  if(stage)spark(0,-64,4+stage,'#ffde63')
 })
 path('M55 59Q88 52 120 63Q143 92 149 130L132 122L137 142L103 132L76 149L55 131L25 142L32 119L13 122Z',grad(96,68,84,...rust),ink,3.7)
 pair(83,s=>move(26,88,.16*w*s-.27*a,()=>{
  for(let i=0;i<3;i++)leaf(0,3+i*9,36+i*2,1.17+i*.35,stage?flame:straw,ink)
 }))
 path('M52 77L116 66L120 113L102 132L80 143L54 121Z',shade(71,140,...midnight),ink,3.5)
 for(const y of [92,108])path('M51 '+y+'l29 12l37 -16l-8 17l-29 15l-23 -12Z',shade(y-2,y+22,...brass),ink,2.6)
 pivot(83,76,.054*w-.13*a,()=>{
  path('M43 70Q55 28 92 34Q124 40 124 74L114 97L85 116L55 97Z',grad(75,50,64,...midnight),ink,3.5)
  path('M51 59L79 71L116 53L108 83L78 99L55 83Z',shade(59,94,ink,'#542335'),ink,2.8)
  glare(64,75,-1,.77,blaze?'#fcff70':'#ff8129');glare(93,71,1,1.07,blaze?'#fcff70':'#ff8129')
  path('M78 75L91 87L64 105L70 88Z',shade(74,104,...brass),ink,2.5)
  line('M78 80L75 92L69 99','#fff497',2.4)
  path('M36 61L56 45L55 24L74 33L89 9L99 33L124 19L116 47L140 51L113 61L91 55L78 68L66 58Z',shade(10,67,...brass),ink,3.5)
  path('M60 30L76 42L88 21L95 43L116 30L110 47L84 50L63 47Z',shade(22,54,...rust),ink,2.3)
  line('M46 57L68 51L82 59L101 49L127 52','#fff4b2',2.7)
  gem(84,48,10,stage?flame:lime)
  if(stage){wheat(p,105,52,.77,.61);wheat(p,107,54,.76,1.03)}
  if(blaze){spark(85,47,10,'#fffc6b');line('M102 81L95 95L103 92L96 101','#ffc13b',2.8)}
 })
 // The long haft swings from the lower hand. The blade arcs over the crown.
 move(35+5*a,116,.02*w-.15*a,()=>{
  band('M-5 29L4 -76',8,shade(-75,27,...wood))
  path('M-8 -69L9 -93Q43 -121 84 -86Q34 -97 15 -56Z',sweep(-9,-91,52,-72,...metal),ink,3.2)
  line('M4 -76Q28 -103 63 -92','#fffbe7',2.5)
  band('M-9 -61L13 -57',5,'#e1a63b')
  gem(2,-72,9,jade);mitt(0,-7,13,midnight)
  if(blaze)spark(51,-95,8+w,'#ffff88')
 })
 move(120-a*7,111-w*5,.14*w,()=>{
  mitt(0,0,16,midnight);apple(p,1,-8,1.06)
  if(stage)glow(0,-8,21,'#ffbd2994')
 })
 gem(81,117,10,blaze?gold:flame)
}

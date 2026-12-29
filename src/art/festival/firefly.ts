import {gold,jade,violet} from '../paint'
import {brass,ink,midnight,porcelain,sea,type Brush,type FestivalArt} from './brush'

export const firefly:FestivalArt={guard:stargazer,enemies:[dustMoth,lightThief,paperCrane],boss:weaver}
const dusk=['#bcb7ff','#6b57c8','#362878','#191839']
const aurora=['#fbfff4','#8fffee','#29add7','#5144aa']
const orchid=['#ffecff','#f992ff','#a14edf','#482583']
const pollen=['#ffffce','#e9ff63','#6bea85','#15988a']

function fireflyLight(p:Brush,x:number,y:number,s:number,r:number){
 p.move(x,y,r,()=>{
  for(const i of [-1,1])p.oval(5*i,-6,3.5,7,'#d3fffbd6','#345893',1.5,.65*i)
  p.oval(0,1,4,7,p.shade(-5,6,...pollen),ink,1.8)
  p.dot(0,-4,3,ink);p.glow(0,4,16,'#c7ff5ee3');p.dot(0,4,2.8,'#ffffb9')
 },s)
}
function constellation(p:Brush,coords:number[][],tint:string){
 p.line(coords.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(''),tint,1.5)
 for(const [x,y,r] of coords)p.star(x,y,r??4,tint)
}
function fourPoint(p:Brush,x:number,y:number,s:number,r:number){
 p.move(x,y,r,()=>{
  p.path('M0 -22L6 -6L20 0L6 6L0 22L-6 6L-20 0L-6 -6Z',p.shade(-22,22,...brass),ink,2.5)
  p.wash('M0 -19V0H-16L-5 -5ZM16 0H0V18L5 5Z','#fffedd')
  p.gem(0,0,6,jade)
 },s)
}

function stargazer(p:Brush){
 const {wing:w,pose:a,pivot,move,path,grad,shade,oval,line,band,dot,pair,gem,eye,mitt,boot,spark,glow}=p
 pair(71,s=>move(21,92,-.08+w*.16+s*a*.23,()=>{
  path('M-2 9C1 -45 35 -56 39 -34Q39 -11 9 5Q38 -5 35 17Q18 37 -2 9Z',shade(-47,27,...aurora),ink,2.8)
  line('M1 4L30 -34L27 -16M7 9L28 15','#c8ffff',2)
 }))
 boot(55,139,dusk,-.1);boot(94,139,dusk,.1)
 // Split skirt and comet train, with embroidered star routes.
 pivot(69,105,.11*w+.18*a,()=>{
  path('M65 80Q36 85 38 109Q29 132 10 116Q14 157 68 132L105 121L99 84Z',shade(87,142,...dusk),ink,3.5)
  constellation(p,[[22,130],[39,128],[47,111],[54,121],[65,114]],'#a8fff1')
 })
 path('M54 87L95 83Q98 117 111 129L87 124L71 141L39 127Z',shade(91,136,...dusk),ink,3.2)
 path('M56 94L75 135L97 94Z',shade(97,132,...sea),ink,2.5)
 line('M49 125L71 135L88 118L101 122','#f6d77b',2.6)
 gem(74,111,8,gold)
 pivot(73,91,.073*w-.055*a,()=>{
  path('M30 93Q34 63 38 52Q51 26 77 28Q112 27 113 60Q129 105 102 114L96 91L58 97Q39 113 25 100Z',grad(69,32,75,...dusk),ink,3.2)
  path('M46 71Q51 43 84 48Q107 48 110 75Q113 100 80 101Q41 101 46 71Z',grad(78,67,37,...porcelain),ink,2.7)
  eye(67,79,'#375def',.97,-1);eye(96,78,'#375def',.86)
  oval(57,88,6,3,'#f883989f');oval(104,87,5,2,'#f883989f')
  line('M78 90Q82 94 86 89',ink,2)
  path('M38 85C33 34 74 26 96 43Q117 52 114 80L103 70L106 76Q90 68 89 54Q82 68 66 69L72 61L54 69L48 89Z',shade(37,86,...aurora),ink,2.7)
  line('M49 61L65 50M94 54L106 65','#f3ffff',2.6)
  pair(73,s=>move(15,42,.3+s*.18*w,()=>{
   band('M-2 0Q-3 -25 14 -26',2,'#f4e388')
   dot(13,-26,5,'#f4ff62',ink,2);glow(13,-26,11,'#dcff6790')
   path('M-10 2Q9 -9 24 -6L18 3L25 1L16 16Z',shade(-7,15,...dusk),ink,2.3)
  }))
  band('M38 53L61 42L77 51L91 41L111 52',4,'#ffdf88')
  fourPoint(p,78,49,.75,.07*w)
  gem(40,67,6,jade)
 })
 move(115+3*a,109,.1+.068*w+.17*a,()=>{
  band('M0 26V-49',5,shade(-50,24,...brass))
  gem(0,21,5,violet)
  move(0,-54,w*.16+a*.63,()=>{
   glow(0,0,29+6*a,'#9dffd880')
   oval(0,0,20,12,'','#ffe397',2.5,-.65)
   oval(0,0,20,12,'','#9bfff4',2,.65)
   fourPoint(p,0,0,.96,-.16)
   spark(-2,-3,6+5*a,'#d9ff9e')
  })
  mitt(-2,1,10,dusk)
 })
 move(51+13*a,108-7*a,w*.11,()=>{
  mitt(0,2,10,dusk);fireflyLight(p,-8,-12-w*3,.9,.58)
 })
 fireflyLight(p,21+3*w,75+8*w-a*9,.84,-.36)
 if(a>0)fireflyLight(p,138,99-13*a,.86,.5)
}

function dustMoth(p:Brush){
 const {pose:a,wing:w,path,line,grad,shade,pair,move,oval,band,dot,glare,gem,spark}=p
 pair(80,s=>move(12,79,.18*w+s*a*.15,()=>{
  path('M-4 3Q6 -41 53 -54Q61 -11 37 0Q68 19 37 57Q35 37 19 40Q4 31 -4 3Z',shade(-55,56,...dusk),ink,3.6)
  path('M4 0Q18 -36 48 -44L40 -13L24 -6L37 -5L16 5Z',shade(-47,4,...orchid),ink,2.3)
  path('M10 8Q43 3 42 20L32 40L27 26L22 32Z',shade(5,35,...aurora),ink,2.2)
  oval(32,-21,10,13,grad(29,-24,13,...pollen),ink,2.3,.48)
  oval(33,-21,4,8,ink,'',0,.48)
  line('M5 0L19 -9L15 -13L34 -33M14 10L32 23','#dfeaff',1.8)
  for(let j=0;j<3;j++)dot(39-j*9,1+j,2,'#fffcb8')
 },.975-.09*w,1))
 path('M62 74Q78 46 97 73Q104 118 80 137Q55 118 62 74Z',shade(79,136,...midnight),ink,3.4)
 for(const y of [98,108,118])line('M69 '+y+'l11 5l10 -5','#e9c4ff',2.3)
 pair(79,s=>move(8,58,w*.16,()=>{
  band('M0 0Q0 -26 16 -37',3,'#f3acff')
  for(let i=0;i<3;i++)line('M'+(5*i-1)+' '+(-19-i*7)+'l11 -2','#ac87e2',2.3)
  spark(16,-37,4+s*w,'#fff8a2')
 }))
 path('M52 86L46 67L53 69Q54 45 79 47Q103 44 106 68L114 62L107 90L95 96L91 106L79 99L66 105L64 94Z',shade(48,107,...orchid),ink,3.4)
 path('M50 67L76 78L106 63L100 84L78 96L55 86Z',grad(76,78,28,...midnight),ink,2)
 glare(64,76,-1,.82,'#ebff4a');glare(92,75,1,.92,'#ebff4a')
 gem(78,58,7,jade)
}

function lightThief(p:Brush){
 const {pose:a,wing:w,path,shade,grad,pivot,move,line,band,boot,glow,oval,glare,gem,mitt}=p
 // The plume and the stolen lamp swing in opposite directions.
 pivot(94,101,w*.19-.23*a,()=>{
  path('M69 98Q129 120 116 79Q96 52 115 30Q117 43 134 37Q165 73 130 117Q108 136 76 124Z',grad(126,56,76,...dusk),ink,3.5)
  path('M115 75Q102 50 114 32Q119 48 134 38Q151 53 142 79L132 67L129 80Z',shade(35,81,...aurora),ink,2.4)
  line('M112 115Q137 104 137 83','#dfb3ff',2.7)
 })
 boot(58+7*w,136,dusk,-.15);boot(99-7*w,135,dusk,.26)
 path('M49 86L85 73L121 127L88 119L83 132L45 123Z',shade(80,131,...midnight),ink,3)
 band('M61 120L94 99',6,'#fbc25c')
 pivot(70,90,w*.05-.18*a,()=>{
  path('M25 67L24 24L53 41L84 29L108 15L102 53L117 85L96 98L88 91L58 105L23 88Z',grad(64,43,62,...dusk),ink,3.7)
  path('M30 36L46 47L34 56ZM99 28L96 49L83 39Z',shade(26,56,...orchid),ink,2)
  path('M32 73L61 54L100 65L96 83L65 98L34 86Z',shade(55,95,ink,'#152048','#245174'),ink,2.7)
  glare(44,76,-1,.73,'#fff441');glare(77,73,1,1,'#fff441')
  band('M24 71L62 52L103 62',3,'#9eeafb')
  fourPoint(p,60,51,.49,.26)
  path('M49 86L58 85L54 90Z','#ffa5cc',ink,1.6)
  band('M40 94Q78 107 106 84',8,'#ba4de9')
  gem(90,94,6,gold)
 })
 move(37-6*a,99,-.24*w+.47*a,()=>{
  band('M-11 9Q0 -16 11 9',3,'#ffdc74')
  oval(0,23,17,19,grad(-6,14,29,...aurora),ink)
  band('M-10 7H10M-9 39H9',4,'#cca154')
  glow(0,24,19,'#eff976d1');fireflyLight(p,0,23,1,-.56)
  mitt(3,-2,10,dusk)
 })
}

function paperCrane(p:Brush){
 const {pose:a,wing:w,move,pivot,path,shade,sweep,line,gem,spark}=p
 // Long folds rather than feathers. The near and far wings hinge separately.
 move(78,95,-.52-w*.31-.2*a,()=>{
  path('M-14 2L-4 -81L15 -55L35 -29L22 -7L1 8Z',shade(-80,1,...dusk),ink,3.2)
  path('M-4 -77L12 -52L15 -12Z',shade(-77,-15,...orchid),ink,1.8)
 })
 move(97,94,.17*w+.26*a,()=>{
  path('M-6 0L48 -35L24 0L47 12L6 22Z',shade(-33,20,...orchid),ink,3)
  line('M0 1L36 -22M3 9L25 10','#fff5cd')
 })
 pivot(69,96,.07*w-.18*a,()=>{
  path('M74 109L40 74L23 56L44 40L74 82L109 73L126 105L75 134Z',sweep(32,51,97,126,...aurora),ink,3.4)
  path('M9 78L23 56L44 40L42 62Z',shade(42,79,...brass),ink,2.6)
  path('M40 57L74 82L78 122L55 96Z',shade(53,103,...dusk),ink,2.3)
  path('M29 56L44 49L38 60Z','#ff3e8a',ink,2)
  line('M78 123L114 104L89 91','#fff5ce',2.3)
 })
 move(84,98,.19+.235*w+.21*a,()=>{
  path('M-11 8L-16 -30L23 -82L38 -40L32 -29L44 -21L21 4L-7 16Z',sweep(-14,-53,41,-9,...dusk),ink,3.4)
  path('M-10 -3L22 -75L18 -18L35 -37L21 -7Z',shade(-69,2,...orchid),ink,2)
  constellation(p,[[-5,-17],[11,-33],[19,-54],[27,-29]],'#fff2bd')
  line('M-12 -29L-7 -16L12 -62','#b8e8ff',2)
  gem(1,0,9,violet)
 })
 spark(119,119+5*w,6,'#d4feff')
}

function weaver(p:Brush){
 const {pose:a,wing:w,stage,move,pair,path,shade,grad,line,band,glow,oval,gem,glare,pivot,spark}=p
 const nova=stage===2,stars=nova?'#ffef81':'#96fffa'
 glow(80,75,74,nova?'#ffd156ae':'#9d4bffb0')
 // Orbit of the stolen nodes and a split pair of peacock wings.
 for(let i=0;i<3;i++)move(80,76,w*.09+i*1.047,()=>{
  oval(0,0,66,43,'',i===stage?stars:'#c594ffb0',i===stage?2.5:1.4)
  spark(0,-43,6,stars)
 })
 pair(80,s=>{
  move(10,83,.09*w+s*.05*a,()=>{
   path('M0 8C1 -25 14 -52 56 -66L49 -39L58 -45L52 -14L41 -9L54 -8Q52 12 32 17Z',shade(-63,15,...dusk),ink,3.5)
   path('M6 0L24 -38L48 -56L40 -25L47 -29L38 -12L21 -10Z',grad(34,-29,38,...(nova?brass:aurora)),ink,2)
   path('M12 -5L29 -39L38 -43L34 -22Z',shade(-41,1,...dusk),ink,1.7)
   constellation(p,[[22,-11],[20,-27],[35,-36],[39,-15],[48,-10]],'#ffffff')
   gem(28,-26,7,violet)
  })
  move(18,85,-.19+.19*stage-w*.13,()=>{
   path('M0 -1Q42 -20 49 13L41 10Q56 41 26 58Q32 35 13 32L2 39Z',shade(1,56,...orchid),ink,3.3)
   path('M4 1L31 7L38 26L21 24Z',shade(1,25,...dusk),ink,2)
   gem(25,15,6,jade)
  })
 })
 path('M61 77Q80 65 100 83L107 113L121 136L94 129L80 149L69 133L44 141L56 115Z',grad(74,84,66,...dusk),ink,3.5)
 path('M60 89L81 103L99 87L92 116L79 138L68 115Z',shade(91,138,...aurora),ink,2.4)
 pair(80,s=>{
  const y=97+s*w*5-a*12
  band('M14 91L35 107L53 '+y,7,'#7746b3')
  if(stage){
   band('M13 112L33 128L49 117',5,'#d697ec')
   gem(49,117,7,gold)
  }
  move(52,y,.1*w-.36*a,()=>{
   path('M-8 5L-17 -10L-6 -5L-2 -20L4 -9L13 -17L11 1L4 9Z',shade(-20,9,...aurora),ink,2.5)
   gem(0,2,6,violet)
  })
 })
 pivot(79,75,w*.056-.09*a,()=>{
  path('M45 66Q41 26 77 19Q118 24 116 65L124 92L109 83L112 100L90 87L77 94L58 87L45 99L50 81L37 87Z',grad(72,33,59,...orchid),ink,3.6)
  path('M50 61Q72 56 81 41Q88 56 108 57Q107 87 79 92Q52 86 50 61Z',shade(48,90,ink,'#211639','#3c2769'),ink,2.6)
  glare(64,68,-1,.81,stars);glare(91,67,1,.95,stars)
  line('M74 80Q79 83 84 79','#f5baff',1.7)
  path('M43 29L65 41L80 9L93 41L114 25L106 51L88 52L79 60L67 51L52 53Z',shade(9,56,...midnight),ink,3)
  line('M50 39L70 47L79 25L87 46L107 39','#fbe499',2.5)
  fourPoint(p,79,42,.76,.13*w)
  if(nova){gem(56,45,6,gold);gem(101,44,6,gold);spark(79,39,8,stars)}
 })
 const left=96-5*w-12*a,right=96+5*w-12*a
 for(let i=0;i<=stage;i++){
  const d='M28 '+(left+i*7)+'L80 '+(129-i*16)+'L132 '+(right+i*7)
  line(d,'#272045',3.8);line(d,stars,1.7)
 }
 fourPoint(p,80,112,.92+.11*stage,.33*w+.8*a)
 if(nova){spark(28,left,9,stars);spark(132,right,9,stars)}
}

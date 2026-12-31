import {coilCrown,frostFins,owlChart,pearlFans,sporeCap,sunRuff} from './regalia'
import {drawBlade} from './blade'
import {isBlade} from '../game/blade'
import {isMagnet} from '../game/magnet'
import {magnetGear,magnetShell} from './magnet'
import {isRabbit} from '../game/rabbit'
import {rabbitEars,rabbitGear} from './rabbit'
import {isLion} from '../game/lion'
import {lionMane,lionArms,sunSpear} from './lion'
import {isMine} from '../game/mine'
import {mushroom} from './mine'
import {isFoam} from '../game/foam'
import {foamMantle,foamRelic} from './foam'
import {drawFestivalGuard} from './festival/evolution'
import {guards} from '../game/content'
import {drawIris,drawLotus} from './sprites/blooms'
import {painter,outline as ink,wood,lime,gold,violet,jade,ice,flame,type Ink} from './paint'
import {foxTails,foxCharm,dragonWings,dragonClaw,owlHat} from './ranged'
import {wallArmor} from './wall'
import {petals,bells} from './bell'
import {crest,bowArm} from './archer'
import type {EvolutionId} from '../game/evolution'
import {item} from './items'

// All rigs share a 160-unit stage. The root joint is on the ground at (80,145).
export function drawGuard(c:Ink,id:number,pose=0,wing=0,blink=false,form?:EvolutionId,skill=false,hit=false){
 if(guards[id].event)return drawFestivalGuard(c,id,pose,wing,blink,hit,form,skill)
 if(guards[id].role==='lotus')return drawLotus(c,pose,wing,blink,form,skill)
 if(guards[id].role==='iris')return drawIris(c,pose,wing,blink,form,skill)
 const {path,line,dot,oval,shade,grad,leaf,gem,move,star,glow}=painter(c)
 const pal=[lime,gold,wood,flame,ice,violet,jade,flame,gold,ice,violet,lime][id]
 const color=shade(30,128,...pal),cloth=shade(94,142,...pal)
 const milk=shade(50,117,'#fff','#fff4d9','#e3ac77')
 const metal=shade(30,117,...gold),bark=shade(77,138,...wood)
 const mirror=(x:number,fn:()=>void)=>{fn();move(x*2,0,0,fn,-1,1)}
 function eye(x:number,y:number,size=1,luminous=false){
 move(x,y,0,()=>{
 if(blink){line('M-6 1Q0 -3 7 1',luminous?'#ffffad':ink,3);return}
 if(luminous)glow(0,1,16,'#caff57ac')
 oval(0,0,7,11,luminous?shade(-10,10,'#fafff2','#fff278','#7bf852'):shade(-12,12,'#241631','#252039','#854344'),ink,2)
 oval(.5,1,4.3,7.6,luminous?'#316c47':'#24172c')
 path('M-5 4Q0 10 6 3Q2 13 -5 7Z',luminous?'#fffdae':'#ffc294','')
 oval(-2,-5,3,3.5,'#fff');dot(2,4,1.6,luminous?'white':'#ffe5bd');dot(3,-2,1,'white')
 },size)
 }
 function face(x:number,y:number,fox=false){
 eye(x-21,y,1.09);eye(x+17,y,.94)
 oval(x-31,y+11,7,3.3,'#ff89849a');oval(x+27,y+10,6,3,'#ff89849a')
 if(fox){path(`M${x-5} ${y+6}q6 -3 11 0q-4 9 -11 0`,ink,ink,1.5)}
 line(`M${x-6} ${y+13}q4 4 7 -1q4 4 7 0`,ink,2)
 }
 function feet(fur=cloth){
 oval(61,138,16,9,fur,ink,3,-.19);oval(100,138,15,9,fur,ink,3,.18)
 line('M54 140l1 -4M62 140l1 -4M105 141l-1 -4','#ffffff73',2)
 }
 function body(){
 feet()
 path('M46 99Q32 113 24 135L49 130L43 141Q57 144 73 134L103 128L95 93Z',shade(96,141,...pal),ink,3.4)
 path('M62 93Q40 138 80 139Q122 141 104 99Z',cloth)
 path('M49 120L71 133L64 138L53 134L35 129L47 111Z','#181f4440','')
 line('M33 130L46 121L59 124M49 135L57 131L62 133','#ffe190',2.3)
 oval(86,119,15,16,milk,ink,1.7)
 line('M78 120L86 127L94 120M82 129L86 132L91 129','#cc8b5a',1.7)
 path('M49 98Q74 116 113 94L111 108Q83 126 49 109Z',shade(95,118,...gold),ink,2.8)
 line('M54 105Q80 117 105 105','#fff6ac',2)
 for(const x of [66,104])dot(x,111,2.7,'#ffeac2',ink,1.2)
 gem(86,113,7,pal,ink)
 }
 function paw(x:number,y:number,fur=cloth){oval(x,y,11,9,fur,ink,2.7,-.45);oval(x-3,y-3,4,2,'#ffffff70')}
 function staff(x:number,y:number,palette=pal){
 move(x+pose*9,y,-.19+pose*.22,()=>{
 line('M0 0L0 77',ink,10);line('M0 0L0 76','#ab6336',6);line('M-2 0L-2 73','#ffda73',1.4)
 path('M-17 -6Q-16 12 0 16Q17 9 17 -7L11 11L0 23L-12 11Z',shade(-7,18,...gold),ink,2)
 gem(0,-5,13,palette,ink);star(-5,-11,6)
 })
 paw(x+9+pose*6,y+49)
 }
 function ear(x:number,y:number,angle:number,flip=false){
 move(x,y,angle,()=>{
 path('M-12 5Q-22 -14 -14 -49Q14 -31 18 -6Z',shade(-49,6,...pal),ink,3.5)
 path('M-7 -5L-11 -37Q5 -23 9 -8Z',shade(-36,0,'#693058','#ff9581','#ffe7bc'),ink,1.6)
 line('M-14 -41Q-18 -18 -12 -8','#fffaaf',2)
 },flip?-1:1,1)
 }
 if(id===0){
 // Sprout ranger, bow arm and string have different pivots.
 move(42,89,-.3,()=>{line('M3 35V-47',ink,6);line('M3 35V-47','#f8cd78',3)
 leaf(3,-31,22,-.65);leaf(3,-31,22,.65)})
 body()
 leaf(57,88,53,-1.31,lime,ink);leaf(104,78,46,1.15,lime,ink)
 path('M30 79Q30 50 47 37Q67 19 83 23Q117 27 125 63L131 85L116 80Q117 99 91 104Q58 110 31 96L18 101Z',shade(23,110,'#e5ff64','#8dd735','#48ac3c','#167350'),ink,4)
 line('M34 68Q44 24 83 27Q103 29 113 44','#efff97',4)
 leaf(72,34,36,-1.25+wing*.1,lime,ink);leaf(75,34,34,.88+wing*.13,lime,ink)
 path('M46 83Q47 61 63 56Q80 52 92 44Q115 53 119 77Q122 102 85 102Q49 103 46 83Z',shade(52,101,'#10293a','#0c4040','#1c6951'),ink,3.3)
 path('M43 73Q69 64 92 48L108 63L94 39Q78 53 45 57',shade(38,72,...lime),'#265137',2.3)
 leaf(44,75,34,-.64);gem(89,44,6,gold,'#665226')
 eye(73,80,1.04,true);eye(105,77,.9,true)
 dot(59,90,2,'#b8db61');dot(64,92,1.4,'#b8db61')
 if(form){
  crest(c,form,wing,pose)
  bowArm(c,form,pose,skill)
 }else{
 move(121+pose*5,103,.11,()=>{
 line(`M-2 -42L${-18-pose*15} 0L-5 39`,'#fffed0',2.2)
 path('M-7 -46Q25 -14 13 0Q23 19 -5 40Q13 15 4 0Q13 -15 -7 -46',shade(-42,40,...gold),ink,2.6)
 line('M1 -40Q19 -19 9 -6M10 6L1 27','#fff9c3',2.5)
 path('M6 -12L15 -7L16 9L5 13L2 1Z',shade(-12,11,...wood),ink,2)
 leaf(-1,-32,23,.32);leaf(0,30,18,2.88);gem(10,0,6,jade)
 })
 line('M75 109L149 102',ink,6);line('M75 109L149 102','#ffd17c',2)
 path('M139 96L157 101L140 110L143 103Z','#baff5d',ink,2)
 }
 paw(91-pose*11,108);paw(120,117)
 }else if(id===1){
 feet(metal)
 if(form)petals(c,form,wing,pose,skill)
 else for(let i=0;i<11;i++)move(77,80,i*Math.PI*2/11+wing*.035,()=>{
 path('M-13 -37Q-19 -56 0 -67Q20 -54 14 -35L0 -22Z',shade(-68,-31,'#fff69b','#ffce24','#ef7622'),ink,3)
 path('M-10 -44Q-4 -51 0 -59Q9 -53 10 -44L1 -37Z','#ffc73b','')
 line('M-7 -54L-1 -60M0 -40V-51','#fffee9',2.3)
 })
 mirror(78,()=>move(43,106,wing*.28-pose*.55,()=>{
 path('M4 -7Q-12 -5 -33 -21Q-34 -8 -23 -3Q-33 11 -15 13Q-5 23 7 9Z',shade(-22,21,'white','#fff4bb','#e38836'),ink,3)
 line('M-24 -5L-15 0M-16 8L-8 10','#df8337',2)
 }))
 oval(78,83,47,44,grad(74,60,67,'#fffbd2','#ffe354','#ffb126','#df621d'),ink,3.6)
 path('M45 63Q62 36 97 48Q74 34 58 44Q36 53 45 63','#fff79a','')
 oval(84,91,34,30,shade(62,121,'#fffad4','#fff1a6','#ffd976'))
 eye(66,80,.89);eye(103,80,.83)
 path('M76 89Q86 81 95 89Q88 105 76 89Z','#ff7f28','#82372d',2)
 oval(54,92,7,4,'#ff9374');oval(113,91,6,4,'#ff9374')
 leaf(83,119,32,-1.73);leaf(82,119,32,1.8);gem(83,124,9,jade)
 if(form)bells(c,form,wing,pose,skill)
 else{
  move(85,122,wing*.13-pose*.18,()=>{
   path('M-7 -6Q0 -18 7 -6L11 6L16 11Q0 16 -16 11L-11 5Z',shade(-13,14,...gold),ink,2.5)
   oval(0,11,14,4,'#804121',ink,2);dot(0,12,4,gold[1],ink,1.4)
   line('M-7 4L-4 -3M-10 7H9','#fff6be',2)
  })
  star(40,46,8);star(109,40,5)
 }
 }else if(id===2){
 feet(bark)
 path('M31 80L57 71H111L132 89L112 132L76 143L44 130Z',bark,ink,4)
 path('M37 85Q82 116 129 82L97 124L80 133L55 112Z','#60412c',ink,2)
 gem(80,113,14,jade,'#fbc960')
 for(const side of [-1,1])move(80,0,0,()=>{
 path('M-28 57L-48 45L-58 23L-49 18L-39 33L-35 8L-26 13L-27 40L-16 50Z',shade(7,52,...wood),ink,3)
 leaf(-42,32,25,-1.2);leaf(-30,26,22,.83)
 },side,1)
 path('M36 45L55 28L94 25L123 40L126 75L111 96L82 106L47 96L32 78Z',shade(34,108,...wood),ink,4)
 path('M50 60L69 65L90 57L116 55L119 79L99 94L70 89L48 78Z','#352335','#54272b',2)
 path('M54 63L81 72Q79 91 61 78ZM93 71L116 60L111 76Q99 85 93 71Z','#5fffd5',ink,2)
 line('M59 68L75 74M100 72L111 66','#fffbc7',3)
 path('M28 51Q12 36 39 32Q34 11 63 22Q76 3 94 19Q117 13 116 31Q139 30 130 50L117 46L103 53L98 44L82 55L67 45L53 52L46 47L36 59Z',shade(12,56,...lime),ink,3.5)
 line('M40 30Q44 19 62 26M65 24Q77 8 90 22M95 23Q107 18 112 27','#e5fc99',4)
 gem(85,45,8,gold);leaf(76,22,21,-.68)
 line('M41 54L39 71L46 82M53 81L58 90L73 96M106 85L95 95','#ffbc59',2)
 if(form)wallArmor(c,form,wing,pose,skill)
 else for(const i of [-1,1])move(80+i*43+pose*4,105-pose*9,-.18*i-pose*.32,()=>{
 path('M-24 1L-17 -23L6 -25L23 -13L22 18L5 31L-17 24Z',shade(-24,32,...wood),ink,4)
 path('M-23 9L-22 -4L16 -12L22 -3L20 6L-15 14Z',shade(-13,14,'#ffde82','#b68232','#936635'),ink,2)
 line('M-12 18L-9 26M1 14L3 29M12 11L15 21M-14 -17L-5 -19','#612e22',2.6)
 line('M-14 -17L-6 -21H3M11 14L15 9L18 14M-6 15L-5 21','#ffc576',2)
 for(const k of [-12,12])dot(k,1-k*.22,2.6,'#ffdf87',ink,1.4)
 gem(0,1,6,jade)
 })
 }else if(id===3||id===8){
 const lion=id===8&&form&&isLion(form)?form:undefined
 const fox=id===3&&(form==='blaze'||form==='sunfall'||form==='twins')?form:undefined
 if(fox)foxTails(c,fox,wing,pose)
 else if(!lion)move(57,126,Math.max(-.33,wing*.1-pose*.3),()=>{
 path('M7 9C-43 31 -61 -24 -32 -54L-38 -34Q-14 -50 -27 -84Q10 -64 -5 -36L2 -41Q-10 -21 13 -14Z',shade(-82,10,...flame),ink,3.6)
 path('M-20 9Q-45 -5 -30 -28L-25 -18L-14 -41Q-10 -11 1 -12Z',shade(-40,12,'#fffddb','#ffdd43','#ff6e1c'),'')
 })
 body()
 if(lion)lionMane(c,lion,wing,pose,skill)
 else{
  if(id===8)sunRuff(c,wing)
  else{ear(58,63,-.31);ear(110,57,.43,true)}
 }
 path('M40 77Q42 37 82 38Q120 33 126 74L137 81L125 87L132 91Q112 114 87 114Q59 114 34 94L43 89L28 80Z',color,ink,3.7)
 path('M33 81Q59 75 88 93Q115 76 134 81L121 88L130 91Q103 116 79 111Q55 110 38 94L47 89Z',milk,'')
 path('M57 52Q66 35 91 25L84 39L105 37L93 49',shade(25,54,...pal),ink,2.7)
 line('M49 62Q58 49 70 48M60 51L71 41','#ffec87',3.4)
 face(89,77,true)
 if(id===8){
  line('M46 71L57 66L52 75M126 68L118 65L121 73','#ac4425',3.6)
  line('M53 88L70 90M59 95L71 93M113 90L125 86M111 93L121 94','#ac6442',1.7)
 }else{
  path('M48 69L63 61L53 75M112 58L126 66L118 69Z','#ffefb3','')
  line('M45 84L58 86M115 86L127 81','#d84d31',3)
 }
 gem(89,60,5,gold,'#a04529')
 if(lion){lionArms(c,lion,wing,pose,skill);return}
 paw(58,119)
 if(id===8){
  sunSpear(c,wing,pose)
  paw(119+pose*4,115-pose*8)
  return
 }
 paw(113+pose*8,114-pose*11)
 if(fox)foxCharm(c,fox,wing,pose,skill)
 else{
  move(127+pose*4,106-pose*12,wing*.1,()=>{
   oval(0,8,19,12,grad(0,3,23,'#fff69b','#ffb32e','#cc4a1f'),ink,2)
   move(0,-7,-.15,()=>item(c,'fire'),.51)
   line('M-19 8Q-6 17 16 11','#ffdb6b',3)
   for(const [x,y] of [[-12,-21],[-20,-8],[14,-14]])star(x,y,4)
  })
 }
 }else if(id===4||id===6){
 const foam=id===6&&form&&isFoam(form)?form:undefined
 move(57,120,-.55+wing*.22,()=>{
 path('M14 6Q-9 -5 -18 -51Q-38 -30 -25 12Q-16 0 -7 22Z',shade(-53,20,...pal),ink,3.6)
 line('M-17 -41L-11 4L-25 7','#cfedff',2.2)})
 body()
 if(foam)foamMantle(c,foam,wing,pose)
 else if(id===4&&form)dragonWings(c,form,wing,pose,skill)
 else if(id===4)frostFins(c,wing,pose)
 else pearlFans(c,wing,pose)
 path('M36 83Q26 24 85 36Q125 31 127 76Q148 83 133 100Q108 120 66 109Q40 102 36 83Z',color,ink,3.7)
 path('M48 86Q80 97 101 82Q139 70 136 91Q132 111 94 111Q59 111 48 86',milk,'')
 if(id===4&&form)gem(81,42,11,form==='shard'?violet:form==='mist'?ice:jade)
 else if(id===4)gem(81,42,12,ice)
 else if(!foam){glow(84,39,24,'#aafffc');star(84,38,15)}
 line('M48 59Q56 42 72 42','#efffff',4)
 eye(74,72,1.13);eye(113,69,.97);line('M99 96Q108 100 118 94',ink,2)
 dot(117,87,2,'#43788d');dot(128,86,1.7,'#43788d')
 for(let i=0;i<3;i++)dot(52+i*6,79+i%2*6,2.2,'#cdfaff')
 paw(62,119);paw(108+pose*9,120)
 if(foam)foamRelic(c,foam,wing,pose,skill)
 else if(id===4&&form)dragonClaw(c,form,wing,pose,skill)
 else if(id===6)staff(126,59)
 }else if(id===5){
 body()
 oval(80,83,48,39,shade(49,118,'#b471d7','#703e97','#322c5e'),ink,3.4)
 for(let i=0;i<2;i++){
 const x=i?105:68
 oval(x,84,22,23,shade(65,108,'#fffbe4','#efb5d7'),ink,2.6)
 oval(x,83,15,17,shade(69,99,'#ffe150','#ffac27','#ba592c'),ink,2.4);eye(x+2,82,1.07)
 }
 path('M79 94L94 93L87 104Z','#ffb939',ink,2)
 if(form)owlHat(c,form,wing,pose,skill)
 else owlChart(c,wing,pose)
 paw(55,120);staff(form?121:126,64,form==='arc'?gold:form==='orbit'?ice:violet)
 }else if(id===7){
 body()
 oval(81,90,40,34,milk,ink);face(84,90)
 if(form&&isMine(form))mushroom(c,form,wing,pose,skill)
 else{
 sporeCap(c,wing,pose)
 move(122,96,pose*.8-.3,()=>{line('M0 -20V39',ink,11);line('M0 -20V39','#bd7130',6);oval(0,-20,21,15,shade(-35,-4,...wood),ink)})
 paw(122,116)
 }
 }else if(id===9){
 body()
 const rabbit=form&&isRabbit(form)?form:undefined
 if(rabbit)rabbitEars(c,rabbit,wing,pose,skill)
 else for(const i of [-1,1])move(77+i*20,63,.55*i+wing*.1,()=>{
 oval(0,-25,15,35,shade(-58,4,'#ffffff','#e3fbff','#67acda'),ink,3)
 oval(0,-28,8,23,shade(-51,-4,'#ffe9ca','#ff97a7','#bd6495'))
 line('M-10 -30Q-7 -55 3 -53M-4 -41L-4 -30','#fff',2.5)
 })
 oval(81,80,48,36,milk,ink,3.6);face(87,78,true)
 if(rabbit){rabbitGear(c,rabbit,wing,pose,skill);return}
 path('M43 64Q74 45 119 56L121 64L90 61L66 58L40 72Z',shade(49,72,...ice),ink,2.5)
 gem(87,55,10,ice)
 line('M41 106Q69 120 108 105L98 121L65 122Z','#3295b8',6)
 line('M83 109L145 100',ink,6);line('M83 109L145 100','#ffe18b',2)
 path('M135 94L154 99L136 107L140 100Z',shade(92,107,...ice),ink,2)
 move(119,103,-.1+pose*.23,()=>{line('M-5 -36Q38 0 -5 35',ink,10);line('M-5 -36Q38 0 -5 35','#92efff',6);line('M-5 -36L-21 0L-5 35','#fff',2)})
 paw(88-pose*8,108)
 }else if(id===10){
 feet()
 const magnet=form&&isMagnet(form)?form:undefined
 if(magnet)magnetShell(c,magnet,wing,pose,skill)
 else coilCrown(c,wing,pose)
 oval(72,92,56,48,color,ink,4)
 for(let i=0;i<4;i++)move(41+i*13,61+i*7,0,()=>path('M-9 -6Q-32 12 -19 45L-8 49Q-22 20 2 0Z',shade(0,50,...violet),ink,2))
 oval(100,93,35,33,shade(61,133,'#3e386c','#141938'),ink)
 eye(91,91,1,true);eye(119,91,.9,true)
 if(magnet){magnetGear(c,magnet,wing,pose,skill,hit);return}
 path('M60 80Q53 37 90 40L126 54L137 80L102 73L75 88Z',color,ink,3)
 move(101,61+wing*2,.1+pose*.28,()=>item(c,'bolt'),.55)
 paw(88,124+wing*2);paw(121+pose*5,118-pose*10)
 }else if(id===11){
  drawBlade(c,form&&isBlade(form)?form:undefined,wing,pose,blink,skill,hit)
 }
}

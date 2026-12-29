import {painter,outline as ink,wood,lime,gold,violet,jade,ice,flame,type Ink} from './paint'
import {petals,bells} from './bell'
import {crest,bowArm} from './archer'
import type {EvolutionId} from '../game/evolution'
import {item} from './items'

// All rigs share a 160-unit stage. The root joint is on the ground at (80,145).
export function drawGuard(c:Ink,id:number,pose=0,wing=0,blink=false,form?:EvolutionId,skill=false){
 if(id>=12){drawEventGuard(c,id,pose,wing,blink);return}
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
 oval(-2,-5,2.9,3.5,'#fff');dot(2,5,1.6,luminous?'white':'#ffe5bd')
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
 oval(86,119,15,16,milk,ink,1.7)
 path('M49 98Q74 116 113 94L111 108Q83 126 49 109Z',shade(95,118,...gold),ink,2.8)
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
 leaf(72,32,38,-1.25+wing*.1,lime,ink);leaf(75,32,37,.88+wing*.13,lime,ink)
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
 leaf(-1,-32,23,.32);gem(10,0,5,jade)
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
 line('M-7 -54L-1 -60','#fffee9',3)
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
 else{star(40,46,8);star(109,40,5)}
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
 for(const i of [-1,1])move(81+i*48+pose*9,105-pose*9,-.18*i-pose*.4,()=>{
 path('M-24 1L-17 -23L6 -25L23 -13L22 18L5 31L-17 24Z',shade(-24,32,...wood),ink,4)
 path('M-23 9L-22 -4L16 -12L22 -3L20 6L-15 14Z',shade(-13,14,'#ffde82','#b68232','#936635'),ink,2)
 line('M-12 18L-9 26M1 14L3 29M12 11L15 21M-14 -17L-5 -19','#612e22',2.6)
 dot(0,1,4,'#5aeec1',ink,2)
 })
 }else if(id===3||id===8){
 move(57,126,wing*.1-pose*.3,()=>{
 path('M7 9C-43 31 -61 -24 -32 -54L-38 -34Q-14 -50 -27 -84Q10 -64 -5 -36L2 -41Q-10 -21 13 -14Z',shade(-82,10,...flame),ink,3.6)
 path('M-20 9Q-45 -5 -30 -28L-25 -18L-14 -41Q-10 -11 1 -12Z',shade(-40,12,'#fffddb','#ffdd43','#ff6e1c'),'')
 })
 body()
 if(id===8)for(let i=0;i<10;i++)leaf(83,76,66,.63*i,flame,ink)
 ear(58,63,-.31);ear(110,57,.43,true)
 path('M40 77Q42 37 82 38Q120 33 126 74L137 81L125 87L132 91Q112 114 87 114Q59 114 34 94L43 89L28 80Z',color,ink,3.7)
 path('M33 81Q59 75 88 93Q115 76 134 81L121 88L130 91Q103 116 79 111Q55 110 38 94L47 89Z',milk,'')
 path('M57 52Q66 35 91 25L84 39L105 37L93 49',shade(25,54,...pal),ink,2.7)
 line('M49 62Q58 49 70 48M60 51L71 41','#ffec87',3.4)
 face(89,77,true)
 gem(89,60,5,gold,'#a04529')
 paw(58,119);paw(113+pose*8,114-pose*11)
 if(id===8)staff(127,52,gold)
 else{glow(131,110,32,'#ffab1a99');move(130+pose*9,103-pose*10,wing*.1,()=>item(c,'fire'),.43)}
 }else if(id===4||id===6){
 move(57,120,-.55+wing*.22,()=>{
 path('M14 6Q-9 -5 -18 -51Q-38 -30 -25 12Q-16 0 -7 22Z',shade(-53,20,...pal),ink,3.6)
 line('M-17 -41L-11 4L-25 7','#cfedff',2.2)})
 body()
 for(const i of [-1,1])move(81+34*i,56,0,()=>{
 if(id===4){
 path('M-2 12L-30 -4L-11 -6L-25 -45L-1 -25L3 -14L19 4Z',shade(-44,9,'#ffffff','#afffff','#5273d7'),ink,3)
 line('M-20 -34L-4 -7L-6 -22','#42c6fe',2)
 }else{for(let j=0;j<3;j++)leaf(0,9,32,-1-j*.63,['#ffb7de','#ff7c95','#ad4b94'],ink)}
 },-i,1)
 path('M36 83Q26 24 85 36Q125 31 127 76Q148 83 133 100Q108 120 66 109Q40 102 36 83Z',color,ink,3.7)
 path('M48 86Q80 97 101 82Q139 70 136 91Q132 111 94 111Q59 111 48 86',milk,'')
 if(id===4)gem(81,42,12,ice)
 else{glow(84,39,24,'#aafffc');star(84,38,15)}
 line('M48 59Q56 42 72 42','#efffff',4)
 eye(74,72,1.13);eye(113,69,.97);line('M99 96Q108 100 118 94',ink,2)
 dot(117,87,2,'#43788d');dot(128,86,1.7,'#43788d')
 for(let i=0;i<3;i++)dot(52+i*6,79+i%2*6,2.2,'#cdfaff')
 paw(62,119);paw(108+pose*9,120)
 if(id===6)staff(130,59)
 }else if(id===5){
 body()
 oval(80,83,48,39,shade(49,118,'#b471d7','#703e97','#322c5e'),ink,3.4)
 for(let i=0;i<2;i++){
 const x=i?105:68
 oval(x,84,22,23,shade(65,108,'#fffbe4','#efb5d7'),ink,2.6)
 oval(x,83,15,17,shade(69,99,'#ffe150','#ffac27','#ba592c'),ink,2.4);eye(x+2,82,1.07)
 }
 path('M79 94L94 93L87 104Z','#ffb939',ink,2)
 move(78,54,wing*.045-pose*.16,()=>{
 path('M-46 -8Q-32 -61 15 -45L41 -25L16 -29Q28 -16 35 -4Q74 0 63 11Q45 28 -43 14Q-100 4 -46 -8Z',shade(-50,18,'#deb6fc','#9e5cdb','#59308a','#341f60'),ink,3.7)
 path('M-41 -15Q-15 -4 31 -14L39 0Q13 11 -48 -2Z',shade(-14,4,...gold),ink,2)
 gem(4,-5,11,violet);star(-18,-31,8);star(-37,6,4)
 line('M-51 -2Q-77 4 -44 10M-32 -24Q-21 -40 -4 -40','#efc6ff',3)
 })
 paw(55,120);staff(130,64)
 }else if(id===7){
 body()
 oval(81,90,40,34,milk,ink);face(84,90)
 path('M23 78C3 46 42 12 78 14Q137 12 142 64Q144 83 110 76Q78 68 60 78Q27 88 23 78Z',shade(14,81,'#ffb848','#ff5e38','#d12839','#8f2542'),ink,4)
 for(const [x,y,r] of [[50,44,15],[86,23,8],[111,52,12],[29,65,5]])oval(x,y,r,r*.82,'#fffad5','#ffdec4',2,-.55)
 move(130,96,pose*.8-.3,()=>{line('M0 -20V39',ink,11);line('M0 -20V39','#bd7130',6);oval(0,-20,21,15,shade(-35,-4,...wood),ink)})
 paw(122,116)
 }else if(id===9){
 body()
 for(const i of [-1,1])move(77+i*20,63,.55*i+wing*.1,()=>{
 oval(0,-25,15,35,milk,ink,3);oval(0,-28,8,23,'#ff9cac')
 })
 oval(81,80,48,36,milk,ink,3.6);face(87,78,true)
 gem(87,55,10,ice)
 move(119,103,-.1+pose*.23,()=>{line('M-5 -36Q38 0 -5 35',ink,10);line('M-5 -36Q38 0 -5 35','#92efff',6);line('M-5 -36L-21 0L-5 35','#fff',2)})
 paw(88-pose*8,108)
 }else if(id===10){
 feet()
 for(let i=0;i<7;i++)gem(55+44*Math.cos(1.6+i*.63),82+46*Math.sin(1.6+i*.63),16,violet)
 oval(72,92,56,48,color,ink,4)
 for(let i=0;i<4;i++)move(41+i*13,61+i*7,0,()=>path('M-9 -6Q-32 12 -19 45L-8 49Q-22 20 2 0Z',shade(0,50,...violet),ink,2))
 oval(100,93,35,33,shade(61,133,'#3e386c','#141938'),ink)
 eye(91,91,1,true);eye(119,91,.9,true)
 path('M60 80Q53 37 90 40L126 54L137 80L102 73L75 88Z',color,ink,3)
 move(101,61,.1,()=>item(c,'bolt'),.55)
 paw(88,124);paw(121,118)
 }else{
 body();ear(56,54,-.75);ear(104,55,.69,true)
 path('M31 73Q25 24 85 29Q136 36 129 76L105 99L72 109L38 91Z',color,ink,4)
 path('M31 68L89 76L130 64L117 87L78 103L39 89Z',ink)
 eye(71,85,.95,true);eye(108,81,.82,true)
 gem(84,51,14,gold)
 for(const i of [-1,1])move(80+i*31,118,i*.8+pose*.6,()=>{
 path('M0 9Q-16 -19 6 -53L11 -64L22 -26L4 8Z',shade(-56,12,...lime),ink,3);line('M13 -42L1 4','#ffffd0',2);paw(0,6)})
 }
}

function drawEventGuard(c:Ink,id:number,pose:number,wing:number,blink:boolean){
 const {path,line,oval,dot,gem,glow,star,move,box,leaf}=painter(c)
 const index=id-12,palettes=[['#fff4b0','#ed5941','#8a243b'],['#d5ffff','#2faec0','#18527c'],['#fff7ce','#b895ff','#4d3e9e'],['#ffe1a1','#c46be8','#41205f'],['#f4ffff','#e7a85c','#397caa'],['#eaffff','#38d5ec','#18699e'],['#eaffc6','#a77cff','#283d9d'],['#fff3ae','#e4b94e','#83452d']]
 const [light,main,deep]=palettes[index%palettes.length],ink='#202337',bounce=Math.sin(pose*2)*3
 const face=(y=54)=>{oval(80,y,30,26,light,ink,3);oval(69,y-2,6,9,deep,ink,2);oval(91,y-2,6,9,deep,ink,2);dot(67,y-4,2,'#fff');dot(89,y-4,2,'#fff');line(`M70 ${y+12}Q80 ${y+19} 90 ${y+12}`,ink,2)}
 const feet=()=>{oval(60,139,17,9,deep,ink,3,-.15);oval(102,139,17,9,deep,ink,3,.15)}
 feet();glow(80,69,42,main+'42')
 if(index===0){
  path('M38 103Q34 70 58 53Q80 42 104 54Q128 72 121 108L104 133L53 133Z',main,ink,4);face(67)
  for(const x of [34,126])move(x,70,0,()=>{box(-13,-39,26,54,6,'#e94743',ink,3);line('M-9 -20L9 -20M0 -29V-7',light,3);line('M0 15V38',light,2)})
  star(80,30,9,light)
 }else if(index===1){
  path('M36 111Q23 81 44 59Q79 36 116 60Q137 82 123 112L105 135L54 135Z',main,ink,4);face(68)
  path('M35 112Q80 91 125 112L113 126Q80 112 47 127Z',light,ink,2);line('M48 118L112 118',main,3)
  move(80,26,.1,()=>{path('M-33 10Q0 -27 33 10Q0 29 -33 10Z',light,ink,3);line('M-20 9L20 9',main,2)})
 }else if(index===2){
  path('M35 113Q37 55 80 44Q123 55 125 113L106 135L53 135Z',deep,ink,4);face(63)
  oval(80,28,28,28,light,ink,3);oval(80,28,22,22,'#fff5c9',main,2);oval(80,28,8,22,deep,'',0)
  for(let i=0;i<6;i++)star(35+i*18,21+(i%2)*13,4,light)
 }else if(index===3){
  path('M33 109Q30 73 55 48Q80 38 108 52Q135 76 125 112L107 136L49 136Z',deep,ink,4);face(66)
  path('M47 51L60 20L77 45L98 17L111 53',main,ink,4);oval(80,101,30,20,light,ink,3);path('M59 103Q80 82 101 103Q80 127 59 103Z',main,ink,2);star(80,21,8,light)
 }else if(index===4){
  path('M36 110Q30 66 56 49Q83 34 111 54Q133 76 124 113L106 136L53 136Z',main,ink,4);face(67)
  path('M50 48L56 16L73 42L87 9L99 43L117 19L113 56',light,ink,3)
  box(59,88,42,32,12,deep,ink,3);line('M67 99h26M67 108h26',light,3);glow(80,89,18,light+'45')
 }else if(index===5){
  path('M33 113Q33 68 80 47Q127 68 127 113L106 136L53 136Z',main,ink,4);face(68)
  for(const s of [-1,1])move(80+s*38,87,.18*s,()=>{path('M0 0Q-42 -22 -53 4Q-28 8 -8 24L12 13Z',light,ink,3);line('M-39 2L5 12',deep,2)})
  gem(80,39,10,[light,main,deep],ink);star(80,20,7,light)
 }else if(index===6){
  path('M35 114Q31 66 80 43Q129 66 125 114L105 136L54 136Z',deep,ink,4);face(66)
  for(let i=0;i<8;i++){const a=i*Math.PI/4;move(80,51,a,()=>leaf(0,-35,34,0,[light,main,deep],ink))}
  gem(80,69,10,[light,main,deep],ink);for(let i=0;i<5;i++)star(30+i*25,27+(i%2)*12,4,light)
 }else{
  path('M33 112Q36 64 80 45Q124 64 127 112L105 136L53 136Z',deep,ink,4);face(67)
  path('M41 59Q80 24 119 59L108 71Q80 47 52 72Z',main,ink,3);line('M50 59Q80 43 110 59',light,3)
  for(let i=0;i<5;i++)leaf(40+i*20,119,31,-1.2+(i%2)*2.4,[light,main,deep],ink)
  gem(80,45,11,[light,main,deep],ink)
 }
 if(wing||pose){c.save();c.globalAlpha=.75;line(`M80 140L${72+pose*10} ${122+bounce}`,light,2);c.restore()}
 if(blink){c.fillStyle='#ffffff22';c.fillRect(53,60,54,5)}
}


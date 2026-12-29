import {gold,jade,wood} from '../paint'
import {brass,ink,lacquer,porcelain,sea,type Brush,type FestivalArt} from './brush'

export const dragonBoat:FestivalArt={guard:oarsinger,enemies:[riverWraith,mugwortCroc,drummer],boss:riverDragon}
const reed=['#ecff8a','#83d64b','#169467','#095061']
const current=['#e6ffff','#53ecff','#158ada','#29428d']
const locks=['#69ddc4','#237e91','#244267','#221e41']

function reeds(p:Brush,x:number,y:number,r:number,s=1){
 const {move,path,shade,line}=p
 move(x,y,r,()=>{
  for(let i=-1;i<=1;i++)move(0,0,.42*i,()=>{
   path('M0 0Q-9 -12 -11 -24L-5 -21L-10 -35L-5 -31Q-7 -44 0 -54Q8 -41 5 -33L11 -39L8 -24L13 -28Q10 -11 0 0Z',shade(-53,1,...reed),ink,2.7)
   line('M0 -3L0 -45M0 -14L-6 -20M0 -23L6 -30','#f3ffae',1.7)
  },i?.8:1)
 },s)
}
function drop(p:Brush,x:number,y:number,r:number,angle=0){
 p.move(x,y,angle,()=>{
  p.path('M0 -14Q8 -2 8 2C8 13 -8 13 -8 3Q-8 -2 0 -14Z',p.shade(-13,11,...current),'#183a6a',1.7)
  p.oval(-3,1,1.8,3,'white')
 },r/10)
}

function oarsinger(p:Brush){
 const {wing:w,pose:a,path,line,shade,grad,move,pivot,oval,dot,band,wash,gem,spark,boot,mitt,eye}=p
 // Streaming sleeves lie behind the braided hair and the oar.
 pivot(64,95,.1*w+.18*a,()=>{
  path('M66 98Q43 76 25 97L7 93Q10 119 35 115Q22 124 14 117Q22 139 63 117Z',shade(87,131,...current),ink)
  line('M13 100Q27 116 49 98M26 126L44 117','#cbfff1',2.4)
 })
 boot(62,138,locks,-.16);boot(96,138,locks)
 path('M50 96Q55 121 34 130Q66 148 84 135Q106 143 120 126L96 85Z',shade(93,137,...sea),ink,3.5)
 path('M58 101L78 135L104 96L83 86Z',shade(96,130,...porcelain),ink,2)
 line('M45 129Q58 137 72 131M108 121L112 126L100 130','#ffe794',3)
 band('M52 112Q80 123 106 107',6,'#f15548')
 gem(82,117,7,gold)
 for(let i=0;i<3;i++)oval(38-i*3,82+i*12,10-i,12-i,shade(68+i*12,93+i*12,...locks),ink,2.5,-.24)
 pivot(77,90,.06*w-.09*a,()=>{
  reeds(p,46,66,-.59+.1*w,.96)
  path('M33 77Q27 31 79 30Q119 34 115 75Q118 91 100 105L94 94Q61 109 36 92L28 98Z',grad(67,39,63,...locks),ink,3.5)
  path('M48 68Q60 42 85 46Q110 51 110 79Q110 102 83 103Q41 104 48 68Z',grad(79,73,38,...porcelain),ink,2.8)
  eye(68,80,'#20b4be',.97,-1);eye(98,78,'#20b4be',.86)
  oval(59,91,6,3,'#f89284a8');oval(104,87,4,2,'#fa918f')
  oval(84,92,3,3.6,'#7f354a');dot(84,94,1.5,'#ff9386')
  path('M38 91Q32 49 65 40Q106 31 116 66Q94 64 86 52Q79 67 61 69L66 60Q49 67 50 94Z',shade(37,89,...locks),ink,2.6)
  line('M44 76Q46 63 53 60M59 56L66 49','#77dabe',2.4)
  path('M28 62Q44 33 67 14Q73 7 84 16Q111 37 118 57Q80 43 28 62Z',shade(14,62,...reed),ink,3.3)
  wash('M32 59L72 17L57 53L102 36L115 54Q72 46 32 59Z','#11574479')
  line('M39 54L71 22M57 51Q76 30 102 37M79 21L105 48','#eeff99',2)
  band('M37 57Q71 37 114 55',3,'#ffdc51')
  move(46,55,.14*w,()=>{
   for(let i=0;i<3;i++)band('M'+(i*5-5)+' 3V'+(25+i%2*5),2,['#ffe056','#f74959','#6debdc'][i])
   gem(0,1,9,gold);drop(p,0,33,6)
  })
 })
 move(117+3*a,109,.16+.065*w+.165*a,()=>{
  band('M0 29V-41',6,shade(-40,30,...wood))
  path('M-5 -27Q-21 -55 0 -78Q20 -58 6 -26L0 -20Z',shade(-77,-22,...brass),ink,3)
  path('M0 -68Q13 -49 1 -33Q-11 -47 0 -68Z',shade(-67,-33,...sea),ink,2)
  line('M0 -66V-34','#ecffdd');gem(0,-24,5,jade)
  mitt(-1,0,10)
 })
 move(46+13*a,112-6*a,-a*.7,()=>{
  path('M-14 8Q-18 -19 -1 -13L16 -3L12 16Z',shade(-15,15,...sea),ink)
  band('M1 -8L0 10',3,'#ffdc7e');mitt(11,-3,9)
 })
 drop(p,21,69+w*5-10*a,8,.3);spark(26,61+w*5-10*a,4,'#adffff')
 if(a>0){drop(p,142,79-a*15,9,.8);drop(p,149,87,5,.5)}
}

function riverWraith(p:Brush){
 const {wing:w,pose:a,move,pivot,shade,grad,path,line,oval,dot,band,glow,spark,glare,pair}=p
 pivot(78,86,w*.06-a*.13,()=>{
  path('M38 91C23 113 78 123 34 139Q64 152 82 132Q101 126 119 140C111 116 97 128 117 95Z',shade(94,145,...current),ink,3)
  line('M56 107Q88 123 56 137M90 116L105 111','#98fff7',2.6)
  pair(78,s=>move(38,88,.16*w+s*a*.45,()=>{
   path('M-8 8Q17 3 13 -14L19 -9L24 -21L27 -9L33 -15Q39 5 23 13L8 26Z',shade(-17,20,...sea),ink)
   line('M11 10Q23 4 24 -5','#beffdf',2)
  }))
  path('M24 91Q34 55 63 23Q77 9 91 24Q125 62 130 89Q133 113 82 115Q23 117 24 91Z',grad(68,31,81,...porcelain),ink,3.7)
  for(let i=0;i<3;i++)for(let j=0;j<=i;j++)oval(76+10*j-5*i,26+i*8,3,4,'#e9caa8','#c9a688',1,j-.45)
  path('M36 74Q53 45 82 52Q105 51 121 76L95 102L43 94Z',shade(52,94,ink,'#095267'),ink,2)
  glare(55,68,-1,.76,'#35ffc6');glare(91,67,1,1.02,'#35ffc6')
  path('M26 76L41 45Q43 75 107 91L124 69L129 96Q122 117 63 115Q15 114 26 76Z',shade(50,116,...reed),ink)
  path('M120 53Q80 100 28 97Q43 128 114 111Q139 105 120 53Z',shade(54,113,...reed),ink,2.6)
  line('M39 76L58 88M111 78L78 103M116 84L93 106','#dfff87',2)
  band('M29 88Q80 113 127 86M77 85L74 114',3,'#ffcf4f')
  path('M74 99Q47 81 57 102L74 99Q99 83 92 101Z','#ff6650',ink,2)
  dot(74,100,5,'#ffe775',ink,1.8)
  glow(35,46,20,'#42ffc88f');spark(32,47+w*2,5,'#99fff5')
 })
 drop(p,136,111+4*w,7);drop(p,18,115-6*w,5)
}

function mugwortCroc(p:Brush){
 const {path,wing:w,pose:a,pivot,shade,grad,move,oval,line,glare,mitt,wash,dot}=p
 pivot(114,104,.25*w,()=>{
  path('M100 76Q135 88 141 51Q153 88 139 106L112 116Z',shade(52,111,...reed),ink,3.4)
  line('M133 92L146 79','#eaff86',3)
 })
 for(const x of [48,78,118])mitt(x,133+(x===78?-w:w)*3,14,sea)
 reeds(p,88,89,.27+.08*w,1.29);reeds(p,110,91,.7+w*.05,.8)
 path('M42 110Q52 51 95 65Q134 70 133 113Q126 134 68 127Z',grad(85,69,56,...reed),ink,3.6)
 for(let i=0;i<3;i++)move(91+13*i,82+i*4,.25,()=>{
  path('M-8 0L1 -12L9 1L2 18Z',shade(-12,14,...sea),ink,2)
 })
 pivot(85,106,.08*w+.17*a,()=>{
  move(77,108,-a*.32,()=>{
   path('M-60 -9L9 -6Q-12 36 -56 10Z',shade(-5,19,...porcelain),ink)
   path('M-56 -6L-45 -16L-39 -6L-27 -17L-20 -8L-6 -20L-2 -3Z','#fff7d5',ink,2)
  })
  path('M12 92Q14 74 32 84L40 82Q36 53 56 52Q75 42 89 64L96 93L79 111L71 99Q46 111 20 104Z',grad(41,62,59,...sea),ink,3.7)
  wash('M14 96Q45 103 83 91L73 102Q30 113 14 96','#06446596')
  path('M24 104L31 117L39 104M52 103L59 117L66 99','#fffee1',ink,2.2)
  glare(64,73,1,1.13,'#ff7342')
  path('M48 67Q65 54 92 47L77 65L61 66Z',shade(47,68,...reed),ink,2.4)
  oval(24,90,4,2.6,ink);dot(34,90,2,ink)
  line('M16 93Q18 85 23 86M81 84L84 88M73 88L76 92','#dfffb4',2.5)
 })
}

function drummer(p:Brush){
 const {path,shade,grad,wing:w,pose:a,move,pivot,line,band,oval,dot,gem,glare,mitt,boot,spark}=p
 boot(65,136,locks,-.19);boot(110,136,locks,.11)
 path('M61 68Q36 98 54 137L87 125L125 134L111 74Z',shade(73,131,...sea),ink,3.2)
 const striker=(x:number,y:number,r:number)=>move(x,y,r,()=>{
  band('M0 8V-31',5,'#ffae45');dot(0,-33,8,shade(-39,-25,...lacquer),ink,2.5);mitt(0,0,10,locks)
 })
 striker(32,81,-.34-w*.27+.95*a)
 pivot(81,76,w*.08-.17*a,()=>{
  reeds(p,102,55,.9,.87)
  path('M43 64C34 47 52 43 51 19Q69 20 77 36Q91 16 88 11Q121 28 117 57L121 76L86 94L50 83Z',grad(82,34,48,...locks),ink)
  path('M48 54Q84 36 109 53L111 79Q84 99 47 75Z',shade(48,90,'#5ccdd9','#244269',ink),ink,2.8)
  band('M44 51Q70 33 116 52',7,'#ffc246')
  gem(76,43,7,jade)
  glare(60,63,-1,.72,'#ecff47');glare(91,65,1,.9,'#ecff47')
  path('M67 74L71 80L75 75L81 81L86 75','#fff7d1',ink,1.5)
 })
 move(62,108,.04*w-a*.21,()=>{
  path('M-20 -27Q12 -34 35 -21Q51 4 27 24L-15 28Z',shade(-27,27,...lacquer),ink)
  line('M28 -21Q41 0 24 23M13 -22Q25 -4 9 23','#ffca50',4)
  oval(-12,0,27,30,shade(-26,27,...brass),ink)
  oval(-12,0,21,24,shade(-24,24,...porcelain),ink,2)
  line('M-26 8C-6 24 5 -6 -7 -14Q-9 -3 -23 -6Q-32 3 -17 6Q-9 6 -12 1','#176779',3.6)
  for(let i=0;i<10;i++)dot(-12+24*Math.sin(i*.628),27*Math.cos(i*.628),1.5,ink)
 })
 striker(119-a*13,103-7*w,-.4-1.3*a)
 if(a>0){spark(24,91,10*a,'#daff5f');drop(p,16,107,7,-1)}
}

function riverDragon(p:Brush){
 const {stage,wing:w,pose:a,path,shade,grad,pivot,move,line,band,glare,gem,oval,spark,glow,leaf}=p
 // A single loop of river rises into two breaking crests.
 glow(85,79,74,stage?'#38ffdbd6':'#55ccff7a')
 for(let i=0;i<=stage;i++)move(84,82,i*2.37+w*.08,()=>{
  path('M-53 26Q-81 -49 -11 -68C24 -80 52 -56 51 -30Q37 -52 24 -38Q32 -53 8 -55Q-46 -56 -53 26Z',shade(-74,7,...current),'#183962',2)
  line('M-51 -19Q-36 -64 9 -64','#d8fffe',2.4)
 })
 pivot(95,112,w*.07-.15*a,()=>{
  path('M44 104C36 138 135 142 120 96Q105 78 130 43Q140 85 146 101C168 157 54 164 32 128Z',shade(72,145,...sea),ink,4)
  path('M96 132Q146 114 128 70Q151 105 137 119Q128 137 96 132Z',shade(84,135,...brass),ink,2.4)
  line('M127 91L138 83M128 107L142 99M119 119L137 117','#854132',2.2)
 })
 path('M76 76Q129 52 121 94Q113 125 69 138L37 124Q88 111 76 76Z',shade(73,139,...reed),ink,3.5)
 for(let i=0;i<4;i++)leaf(93-i*7,125-i*7,45,.78+i*.19,reed,ink)
 band('M62 116Q104 127 114 90',4,'#ffbe49')
 gem(91,121,10,jade)
 pivot(73,77,-.09*a+.045*w,()=>{
  for(let i=0;i<2;i++)move(49+i*39,53,.18+i*.57,()=>{
   path('M-9 6Q-20 -18 -8 -39L-4 -20L9 -29L12 -48L20 -30L36 -35L23 -18L8 -12L9 5Z',shade(-42,7,...brass),ink,3.1)
   line('M-2 0L-3 -13L20 -23','#fffeae',2.3)
  })
  reeds(p,105,68,1.2-.1*w,.84)
  path('M27 73Q28 41 66 39Q102 29 122 63L107 61L129 81L111 82L117 99L89 93L68 111L24 96Z',grad(68,53,66,...sea),ink,3.6)
  move(62,89,-.24*a,()=>{
   path('M-41 0Q-21 40 14 19L23 -8Z',shade(4,24,'#561d47','#fa5573'),ink,3)
   path('M-33 12L-28 3L-20 15L-13 9L-5 18L14 12Q-15 38 -33 12Z',shade(5,24,...porcelain),ink,2.5)
  })
  path('M15 82Q11 69 29 69L46 73L71 83L82 92Q68 103 51 96L17 96Z',shade(67,99,...sea),ink,3)
  path('M24 95L29 107L36 96M55 96L65 108L69 95',shade(94,109,...porcelain),ink,2)
  oval(22,80,3,4,ink);oval(34,79,4,3,ink)
  glare(40,63,-1,.75,'#ffb01e');glare(74,68,1,1.25,stage?'#fcff62':'#ff8a1c')
  path('M56 63Q76 41 112 44L90 57L102 55L85 64Q75 56 56 63Z',shade(40,66,...(stage===2?brass:reed)),ink,2.5)
  gem(54,47,9,stage===2?gold:jade)
  band('M37 86C8 58 4 115 24 113M54 87C99 71 88 123 127 105Q144 98 133 93',3,'#fff2a7')
  line('M80 79L93 71M88 84L100 79','#ddffda',2.4)
  if(stage===2){reeds(p,91,48,.7,.83);spark(48,41,8,'#ffff73');spark(120,34,6,'#ffda6b')}
 })
 for(let i=0;i<=stage;i++)drop(p,13+i*13,49+w*4-11*i,6+i,-.3)
 drop(p,144,72-w*4,7,.49)
}

import {monsterFor} from '../game/content'
import {painter,gold,wood,violet,flame,jade,lime,ice,type Ink,tau} from './paint'
import {item} from './items'

const ink='#20182e',horn=['#fffcea','#efdcb7','#a77a75'],steel=['#cee2ff','#8487ad','#45416a','#26213e'],dark=['#9268b7','#55387e','#39275b','#241b3d']
const palettes=[lime,jade,flame,ice,violet]
export function drawEnemy(c:Ink,id:number,pose:number,wing:number){
 const m=monsterFor(id),f=m.family,b=m.boss,pal=palettes[m.el]
 const {path,line,shade,move,oval,dot,star,gem,glow,box,grad}=painter(c)
 if(m.event){drawEventEnemy(c,m,pose,wing);return}
 const color=shade(32,124,...pal),fur=shade(41,140,...dark),armor=shade(40,128,...steel)
 const bone=shade(34,94,...horn)
 function spike(x:number,y:number,a:number,s=1,metal=false){
 move(x,y,a,()=>{
 path('M-11 1Q-17 -15 -6 -37Q-1 -16 12 -2Q8 7 -11 1Z',shade(-38,3,...(metal?steel:horn)),ink,3)
 line('M-6 -29Q-11 -12 -6 -3','#fff7d9',2.5)
 },s)
 }
 function eye(x:number,y:number,side:number,scale=1){
 move(x,y,side*.15,()=>{
 glow(-1,0,23,'#ff246890')
 path('M-15 -10L12 -1Q10 13 -4 10Q-15 7 -15 -10Z',shade(-8,10,'#feeb95','#ff5075','#ef145c'),ink,2.8)
 line('M-11 -5L6 0','#ffcca3',2.5)
 dot(-5,0,1.8,'#fff')
 },side*scale,scale)
 }
 function mouth(x:number,y:number,s=1){
 move(x,y,0,()=>{
 path('M-17 0Q0 -6 20 -2Q14 10 1 11Q-14 11 -17 0Z',ink)
 path('M-15 0L-9 9L-5 -1M9 -2L11 8L16 -2','#fffbd6','',0)
 line('M-4 8L4 7','#cb4c76',2.4)
 },s)
 }
 function foot(x:number,y:number,scale=1){
 move(x,y,0,()=>{
 oval(0,0,15,10,shade(-10,10,...dark),ink,3)
 for(let i=0;i<2;i++)path(`M${-12+i*7} 2l-5 5l9 0l-1 -6`,'#cdc2d7',ink,1.4)
 },scale)
 }
 const flight=[3,14].includes(f)
 if(flight)for(const s of [-1,1])move(80+s*25,90,-.6+wing*.29,()=>{
 if(f===3){
 path('M-5 -2Q8 -49 62 -37Q38 -20 56 4Q24 -7 28 19Q12 7 -1 19Z',shade(-46,20,...dark),ink,4)
 path('M4 1Q28 -33 52 -33Q36 -21 49 -2Q32 -9 20 9Z',shade(-33,10,...pal),ink,2)
 line('M16 -2Q29 -24 46 -30',ink,2)
 }else{
 oval(34,-11,34,21,color,ink,4,-.4);oval(29,12,25,18,fur,ink);gem(37,-13,11,pal)
 }
 },s,1)
 else{
 foot(55+wing*5,135);foot(103-wing*5,134)
 }
 if([7,12].includes(f))for(const s of [-1,1])for(let j=0;j<3;j++)move(76+s*34,100+j*8,-.8+j*.44+wing*.19,()=>{
 path('M-5 0L24 -9L39 18L20 4L-3 11Z',shade(-10,18,...dark),ink,3)
 },s,1)
 if(f===7||f===1||f===8){
 path('M99 116Q147 122 144 73Q142 47 114 40L124 58L110 55Q139 83 93 96Z',fur,ink,3.7)
 if(f===7)gem(126,40,14,pal)
 else line('M133 66L125 56L134 59','#ed96ff',3)
 }
 if([1,2,5,10,13].includes(f)){
 const mech=[5,10].includes(f)
 for(let i=0;i<3;i++)move(84+i*17,65+i*6,.3+i*.24,()=>gem(0,0,13-i,pal,ink))
 oval(93,97,50,37,mech||f!==1?armor:fur,ink,3.5)
 if(f!==1){
 for(let i=0;i<3;i++)move(78+i*20,68+i*4,-.44,()=>{
 path('M-10 2L7 -7L19 11L10 42L-8 36Z',shade(-5,35,...steel),ink,3)
 dot(6,9,3,'#d2d1d7',ink,1.6)
 })
 }
 if(f===5){
 move(91,55,.2-pose*.36,()=>{
 box(-59,-12,65,25,7,shade(-12,13,...steel),ink,4)
 oval(-53,0,10,17,'#62708b',ink,3);oval(-55,0,5,10,ink)
 dot(-55,0,4,pal[1])
 })
 }
 if(f===1){
 path('M29 85L18 41L51 58L83 28L91 61L115 87L98 88L109 103L82 117L46 123L18 113Z',fur,ink,4)
 path('M52 61L77 43L74 68L56 74Z',color,ink,2)
 path('M20 77L36 66L31 58L48 65L60 54L64 79Z',fur,ink,2)
 path('M12 105L47 94L85 97L64 123L30 123Z',bone,ink,3)
 oval(22,105,12,7,ink)
 mouth(45,110,.88)
 eye(35,88,1,.78);eye(64,86,-1,1.07)
 }else{
 oval(64,93,47,37,fur,ink,4)
 path('M17 84Q16 48 53 40L89 45Q112 55 110 91L91 86L78 73L51 87Z',armor,ink,4)
 line('M21 76Q28 50 50 47M62 46L86 51','#e3f1ff',3)
 path('M30 47L47 38L72 44L59 59L52 87L40 75Z',color,ink,2.6)
 if(!mech){spike(89,61,.8,1.1);spike(28,58,-.38,.84)}
 eye(35,89,1,.78);eye(65,87,-1,1.03)
 if(f===10){
 path('M4 112L54 89L57 123Z',shade(93,122,...steel),ink,3)
 line('M21 105L26 115M31 101L37 118M44 96L50 119',ink,3)
 }else if(f===2){
 oval(43,114,24,15,shade(98,125,'#e6a5b0','#814873'),ink,3)
 oval(34,113,4,6,ink);oval(49,113,4,6,ink)
 spike(66,122,-.28,.89);spike(22,121,-.5,.7)
 }else mouth(50,109)
 if(f===13){
 move(97,99,-.13,()=>{item(c,'shield');gem(0,0,17,pal)},1.13)
 }
 }
 }else if(b){
 const kind=f-16
 const skin=[steel,dark,wood,steel][kind%4]
 for(const side of [-1,1])move(78,84,0,()=>{
 path('M-15 -30Q-66 -45 -56 -77Q-22 -36 -6 -64L-8 -17Z',shade(-77,-27,...(kind%2?pal:horn)),ink,3)
 path('M-12 0L-49 -13L-69 16L-49 22L-58 47L-13 34Z',shade(-9,48,...skin),ink,3.7)
 line('M-46 -8L-60 12L-48 17','#ccc8ec',3)
 gem(-43,6,9,pal)
 if(kind%3===1)spike(-50,-4,-.4,.8)
 },side,1)
 path('M42 78L118 78L108 129L78 143L44 130Z',armor,ink,4)
 for(const y of [106,119])path(`M46 ${y}l31 10l33 -14l-3 13l-30 12l-30 -9Z`,fur,ink,2)
 gem(77,104,15,pal)
 path('M34 68Q31 21 76 21Q122 21 119 81L80 102L45 91Z',shade(21,96,...skin),ink,3.8)
 path('M40 56L72 67L111 51L97 83L72 92L47 82Z',ink)
 eye(54,71,1,.86);eye(88,69,-1,1.14)
 gem(72,41,13,pal)
 if(kind%3===0)move(75,20,0,()=>item(c,'crown'),.51)
 if(kind%3===2){spike(55,39,-.2,.74);spike(94,37,.26,.82)}
 move(31,94,-.18-pose*.53,()=>{
 line('M0 -46V47',ink,11);line('M0 -46V47','#855873',6)
 if(kind%2)gem(0,-40,18,pal)
 else path('M0 -45Q-15 -47 -22 -55Q-39 -32 -19 -12Q-17 -30 3 -26L16 -37Z',shade(-54,-14,...steel),ink,3)
 oval(0,8,12,11,color,ink)
 })
 }else{
 const robe=[4,9,11,15].includes(f)
 if(robe){
 path('M42 84L110 85L126 142L94 134L77 144L58 135L29 140Z',fur,ink,4)
 gem(76,121,9,pal)
 }
 if(!robe&&!flight){
 for(let i=0;i<4;i++)move(55+i*19,59+(i-1.4)**2*6,(i-1)*.34,()=>gem(0,0,12,pal))
 }
 const base=f===6?grad(59,67,83,'#fff2ff',pal[1],pal[2],'#27153a'):grad(65,66,82,...dark)
 path(robe?'M27 91Q25 47 73 20Q129 40 125 98L107 111Q43 130 27 91Z':
 'M22 105C19 70 44 49 73 52Q117 43 132 92C150 142 92 142 58 135Q24 132 22 105Z',base,ink,4)
 if(robe)oval(71,82,39,26,ink)
 if(f===8||flight){
 for(const s of [-1,1])move(76+s*35,70,s*.52,()=>{
 path('M-13 8L-4 -51Q20 -29 16 4',shade(-45,3,...dark),ink,3.6)
 path('M-7 -7L-3 -38L10 -10Z',shade(-36,-4,...pal),'')
 },s,1)
 }
 if(!flight&&!robe&&f!==6&&f!==8){spike(43,70,-.56,.87);spike(109,69,.71,1.13)}
 if(f===9||f===15){
 path('M32 57L66 64L108 49L105 97L72 113L41 99Z',f===9?bone:armor,ink,3.4)
 for(const i of [-1,1])line(`M${70+i*28} 91l${-i*12} 9`,'#9c495b',3)
 }
 if(robe){
 move(115,87,.24-pose*.5,()=>{
 line('M0 -36V52',ink,9);line('M0 -36V52','#b2826a',4)
 if(f===9)move(0,-43,0,()=>item(c,'skull'),.37)
 else gem(0,-45,15,pal)
 oval(0,15,10,9,fur,ink)
 })
 gem(72,45,10,pal)
 }else{
 if(f===8)path('M30 105L109 103L146 79L136 100L155 109L105 123L56 123Z',shade(95,123,...flame),ink,3)
 if(f===12)for(let i=0;i<3;i++)dot(49+i*15,68,4,'#ff4b74',ink,2)
 if(f===6)for(let i=0;i<3;i++)dot(99+i*8,104-i*12,5,'#ffc3ff8c')
 if(!flight){
 oval(116+pose*5,114,13,14,fur,ink,3,-.4)
 line('M109 111L112 107','#cf91ed',2.6)
 }
 line('M48 70Q59 57 77 59','#cf95ff93',4)
 }
 const y=robe?80:92
 eye(48,y+.4,1,.85);eye(83,y,-1,1.1)
 if(f!==8&&f!==15)mouth(66,y+18,robe?.65:.84)
 if(f===0||f===8)gem(69,72,6,pal)
 }
 if(m.rank===1){gem(110,115,9,pal);star(109,110,6)}
 if(m.rank===2){
 for(let i=0;i<5;i++)move(82,42,tau*i/8-.5*Math.PI,()=>gem(0,-23,7,gold))
 move(80,37,0,()=>item(c,'crown'),.54)
 }
}

function drawEventEnemy(c:Ink,m:ReturnType<typeof monsterFor>,pose:number,wing:number){
 const {path,line,oval,dot,star,gem,glow,move,box,leaf}=painter(c)
 const eventIndex=Math.floor((m.id-300)/4),slot=(m.id-300)%4
 const palettes=[['#ffef9a','#ef5c43','#6f2241'],['#d4ffff','#39c9c4','#18547e'],['#fff4ba','#b48bff','#4c3d9b'],['#ffe3a1','#b64fdb','#301c57'],['#edffff','#7ccdf0','#31559d'],['#cfffff','#39d5e4','#1c6596'],['#e7ddff','#8e75ff','#222765'],['#fff0ad','#d38b37','#6b3236']]
 const [light,main,deep]=palettes[eventIndex]||palettes[0],ink='#21162d',boss=m.boss
 const face=(x=76,y=73)=>{oval(x,y,24,20,main,ink,3);oval(x-9,y-2,5,7,light,ink,2);oval(x+9,y-2,5,7,light,ink,2);dot(x-8,y-3,2,'#fff');dot(x+8,y-3,2,'#fff');path(`M${x-10} ${y+9}Q${x} ${y+16} ${x+10} ${y+9}`,ink,'',0)}
 if(boss){
  const {shade}=painter(c),shell=shade(29,144,main,deep,'#191634')
  const trim=shade(10,115,'#fffde0',light,main)
  const mirrored=(paint:()=>void)=>{for(const side of [-1,1])move(80,0,0,paint,side,1)}
  glow(80,80,77,main+'75')
  // Readable at card size: ears, antlers, fins and the harvest sickle break
  // the shared torso silhouette. Keep the eyes clear of the crest.
  if(eventIndex===2){
   mirrored(()=>move(26,58,.27+wing*.045,()=>{
    oval(0,-23,14,31,trim,ink,4)
    oval(0,-25,6,21,deep)
   }))
  }else if(eventIndex===6){
   mirrored(()=>move(15,86,wing*.1,()=>{
    path('M0 0Q10 -54 60 -64Q56 -10 33 2Q61 8 46 46Q18 48 0 0Z',shell,ink,4)
    line('M8 0L34 -25L54 -54M34 -25L29 -43M10 1L41 33',light,3)
    gem(37,-29,8,[light,main,deep],ink)
   }))
  }else if(eventIndex===7){
   move(118,76,.16-pose*.36,()=>{
    line('M0 -42V68',ink,12);line('M0 -42V68','#dea663',6)
    path('M-3 -41Q-34 -89 -92 -36Q-35 -59 -8 -12L8 -30Z',trim,ink,4)
   })
  }else if(eventIndex===5){
   path('M56 62Q104 8 145 14Q121 31 121 75L60 95Z',shell,ink,5)
   path('M32 89Q10 94 5 136Q44 129 56 110L113 111Q140 128 155 106L122 71Z',main,ink,5)
  }else mirrored(()=>{
   path('M18 54L48 30L43 60L68 49L57 87L74 110L38 124L10 99Z',shell,ink,4)
   gem(48,83+wing*3,12,[light,main,deep],ink)
  })
  path('M31 105Q18 59 80 33Q139 52 129 111L105 143L53 143Z',shell,ink,5)
  if(eventIndex===0){
   mirrored(()=>{
    path('M14 63Q54 46 41 10Q76 47 33 80L58 74L42 112L21 86Z',main,ink,4)
    path('M12 51Q40 36 34 12Q59 37 29 59Z',trim,ink,3)
    path('M11 89L23 112L30 88Z',light,ink,2)
   })
  }else if(eventIndex===1){
   mirrored(()=>{
    const d='M16 56Q56 30 52 9M40 36L67 25M30 44L30 18'
    line(d,ink,13);line(d,trim,7)
    line('M17 87Q52 105 64 71',light,4)
   })
   path('M45 114Q80 127 115 114L80 145Z',trim,ink,3)
  }else if(eventIndex===3){
   for(let i=-2;i<=2;i++)oval(80+i*15,73,20,42,shade(30,110,'#ffdd74','#ff8227','#99243e'),ink,3)
   path('M66 34Q81 22 72 9L92 6L90 35Z','#7cb243',ink,4)
  }else if(eventIndex===4){
   path('M26 65L21 19L52 43L58 15L75 39L94 6L103 42L132 23L121 72Z',trim,ink,4)
   mirrored(()=>path('M14 93L27 123L37 87Z',trim,ink,3))
  }else if(eventIndex===7){
   mirrored(()=>{for(let i=0;i<3;i++)leaf(27+i*7,66-i*7,45,.55+i*.19,[light,main,deep],ink)})
   oval(80,52,54,11,trim,ink,3)
  }
  face(80,74)
  if(eventIndex===5){
   path('M48 63H112L106 80H87L80 71L73 80H54Z',ink,light,3)
   line('M56 69H67M91 69H100',light,2)
   path('M54 92L66 103L74 94L86 105L97 93L108 96Q82 123 54 92Z','#fff',ink,2)
  }else{
   gem(80,47,12,[light,main,deep],ink)
   star(73,38,7+wing,light)
  }
  move(80,119-pose*6,pose*.12,()=>item(c,(['lantern','boat','moon','mask','frost','float','star','grain'] as const)[eventIndex]),.38)
  return
 }
 if(slot===0){
  oval(76,107,34,29,main,ink,4);face(76,67)
  if(eventIndex===0){for(const x of [40,112]){box(x-13,50,26,51,7,main,ink,3);line(`M${x-8} 74L${x+8} 74M${x} 63V85`,light,3)}star(76,29,8,light)}
  else if(eventIndex===1){path('M35 112Q76 91 117 112L104 132L50 132Z',light,ink,2);line('M52 118L103 118',main,3);path('M41 58Q76 28 111 58Q76 79 41 58Z',light,ink,3)}
  else if(eventIndex===2){oval(76,30,27,27,light,ink,3);oval(76,30,21,21,deep,main,2);star(76,30,8,light)}
  else if(eventIndex===3){path('M46 55L59 23L77 45L96 20L110 58',main,ink,3);path('M51 98Q76 77 101 98Q76 121 51 98Z',light,ink,2)}
  else if(eventIndex===4){path('M48 58L57 22L75 45L89 13L104 44L115 22',light,ink,3);box(53,92,46,26,8,deep,ink,3);line('M61 102h30M61 110h30',light,2)}
  else if(eventIndex===5){for(const s of [-1,1])move(76+s*29,86,.2*s,()=>{path('M0 0Q-33 -22 -49 0Q-22 7 -5 19L13 10Z',light,ink,3)})}
  else if(eventIndex===6){for(let i=0;i<5;i++)star(42+i*17,35+(i%2)*10,5,light);gem(76,42,10,[light,main,deep],ink)}
  else{path('M38 70Q76 32 114 70L104 82Q76 58 48 82Z',main,ink,3);for(let i=0;i<4;i++)leaf(46+i*20,117,25,-1.1+(i%2)*2.2,[light,main,deep],ink)}
 }else if(slot===1){
  path('M29 118Q27 75 56 48Q78 38 104 51Q133 78 124 118L103 138L51 138Z',deep,ink,4);face(76,72);gem(76,42,9,[light,main,deep],ink)
  for(let i=0;i<4;i++){const x=39+i*25;path(`M${x} 57L${x+11} 35L${x+20} 59`,main,ink,2)}
  if(eventIndex===0){for(let i=0;i<4;i++)star(46+i*20,103,6,light)}
  if(eventIndex===3){oval(76,111,34,13,light,ink,2);dot(63,111,3,deep);dot(89,111,3,deep)}
  if(eventIndex===5){oval(76,78,47,29,'#ffffff28',light,3);line('M40 78h72',light,2)}
 }else{
  path('M27 118Q25 66 76 43Q127 66 125 118L103 140L51 140Z',main,ink,4);face(76,70)
  for(let i=0;i<6;i++)gem(40+i*15,103-(i%2)*11,8,[light,main,deep],ink)
  if(eventIndex===4||eventIndex===6){for(let i=0;i<8;i++)star(40+i*11,30+(i%3)*9,4,light)}
  if(eventIndex===7){for(let i=0;i<5;i++)leaf(43+i*17,113,25,-1.2+(i%2)*2.4,[light,main,deep],ink)}
 }
 if(wing||pose){line('M76 141L'+(72+pose*12)+' '+(125+Math.sin(pose)*4),light,2)}
}


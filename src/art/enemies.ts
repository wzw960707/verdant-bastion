import {appendages,caster,swarmFace} from './bestiary'
import {drawFestivalActor} from './festival'
import {monsterFor} from '../game/content'
import {painter,gold,wood,violet,flame,jade,lime,ice,type Ink} from './paint'
import {item} from './items'

const ink='#20182e',horn=['#fffcea','#efdcb7','#a77a75'],steel=['#cee2ff','#8487ad','#45416a','#26213e'],dark=['#9268b7','#55387e','#39275b','#241b3d']
const palettes=[lime,jade,flame,ice,violet]
export function drawEnemy(c:Ink,id:number,pose:number,wing:number,stage=0,hit=false){
 const m=monsterFor(id),f=m.family,b=m.boss,pal=palettes[m.el]
 const {path,line,shade,move,oval,dot,star,gem,glow,box,grad}=painter(c)
 if(m.event){drawFestivalActor(c,id,pose,wing,false,hit,stage);return}
 // Keep the long wing tips, crown and attack reach inside the sprite atlas.
 c.save()
 if(b){c.translate(12,11);c.scale(.9,.92)}
 else if(f===3||f===14||f===7||f===12){c.translate(9,6);c.scale(.89,.94)}
 else if(f===4||f===9||f===11||f===15){c.translate(7,6);c.scale(.92,.94)}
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
 path('M-5 -4L-1 5L2 -2Z','#76183e','')
 dot(-6,-1,2.2,'#fff');dot(4,4,1.4,'#ffdfb0')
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
 appendages(c,f,pal,pose,wing)
 if(!flight&&f!==7&&f!==12){
  foot(55+wing*5,135);foot(103-wing*5,134)
 }
 if(f===1||f===8){
 path('M99 116Q147 122 144 73Q142 47 114 40L124 58L110 55Q139 83 93 96Z',fur,ink,3.7)
 line('M133 66L125 56L134 59','#ed96ff',3)
 }
 if([4,9,11,15].includes(f)){
  caster(c,f,pal,pose,wing)
 }else if([1,2,5,10,13].includes(f)){
 const mech=[5,10].includes(f)
 for(let i=0;i<3;i++)move(84+i*17,65+i*6,.3+i*.24,()=>gem(0,0,13-i,pal,ink))
 oval(93,97,50,37,mech||f!==1?armor:fur,ink,3.5)
 if(f!==1){
 for(let i=0;i<3;i++)move(78+i*20,68+i*4,-.44,()=>{
 path('M-10 2L7 -7L19 11L10 42L-8 36Z',shade(-5,35,...steel),ink,3)
 path('M11 3L17 12L10 38L5 35Z','#1b12354f','')
 line('M-6 3L5 -2L10 2M-4 21L6 26L11 21','#dce9ff',2.5)
 dot(6,9,3,'#d2d1d7',ink,1.6)
 })
 }
 if(f===5){
 move(89+pose*4,43,.17-pose*.19,()=>{
  box(-57,-13,75,27,6,shade(-15,14,...steel),ink,3.6)
  for(const x of [-43,-29,3])box(x,-15,7,31,3,shade(-14,14,...gold),ink,2)
  line('M-20 -7H-4M-17 6H-6',pal[1],3.2)
  oval(-55,0,11,17,shade(-17,16,...steel),ink,3)
  oval(-56,0,6,11,ink);dot(-55,0,4+pose*2,pal[1])
  if(pose>.2)star(-65,-1,11)
 })
 }
 if(f===1){
 path('M29 85L18 41L51 58L83 28L91 61L115 87L98 88L109 103L82 117L46 123L18 113Z',fur,ink,4)
 path('M52 61L77 43L74 68L56 74Z',color,ink,2)
 path('M20 77L36 66L31 58L48 65L60 54L64 79Z',fur,ink,2)
 path('M12 105L47 94L85 97L64 123L30 123Z',bone,ink,3)
 path('M94 83L103 66L128 75L116 82L134 90L108 115L96 110L109 96Z',shade(65,115,...pal),ink,3)
 line('M110 79L116 83L105 86L118 92L108 101','#fff5c0',2.5)
 line('M23 56L31 67L38 61M61 53L72 42','#ebbcff',2)
 oval(22,105,12,7,ink)
 oval(19,103,6,2.5,'#9485ae')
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
 move(61-3*pose,108,0,()=>{
  oval(-3,0,12,18,shade(-20,18,...gold),ink,3)
  path('M-53 2L-9 -16Q3 -6 -5 16Z',shade(-17,15,...steel),ink,3.2)
  for(let k=0;k<3;k++){
   const x=-36+11*k
   line(`M${x} ${-4-4*k}q11 2 6 ${10+7*k}`,ink,4)
   line(`M${x+1} ${-3-4*k}l4 4`,'#fff9be',2)
  }
  if(pose>0)line('M-41 -12Q-30 -22 -26 -12M-24 17Q-19 23 -15 18',pal[0],3)
 })
 for(const x of [96,117]){dot(x,119,15,armor,ink,3);dot(x,119,7,pal[1],ink,2)}
 }else if(f===2){
 oval(43,114,24,15,shade(98,125,'#e6a5b0','#814873'),ink,3)
 line('M27 109Q31 102 46 103','#ffd5c1',3)
 oval(34,113,4,6,ink);oval(49,113,4,6,ink)
 spike(66,122,-.28,.89);spike(22,121,-.5,.7)
 }else mouth(50,109)
 if(f===13){
 move(105-4*pose,99,-.13-pose*.15,()=>{
  item(c,'shield')
  path('M-21 -10L0 -26L21 -10L17 12L0 25L-17 12Z',shade(-28,25,...pal),ink,2.7)
  gem(0,0,14,steel)
  for(const x of [-1,1])line(`M${27*x} -13l${-4*x} 20`,'#fff7db',3)
 },1.06)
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
 // Crests and masks identify the twelve chiefs, even in the same element.
 if(kind%3===0)move(75,22,0,()=>item(c,'crown'),.51)
 for(const s of [-1,1])move(76,64,0,()=>{
  const trim=shade(-49,32,...pal)
  if(kind===0||kind===9){
   path('M31 -18L48 -40L47 -55L55 -50L57 -34L66 -38L58 -25L38 -10Z',shade(-56,-11,...wood),ink,2.6)
   gem(55,-31,6,pal)
  }else if(kind===1||kind===6){
   path('M26 -16Q54 -39 70 -21L57 -18L67 -9Q59 7 39 14Z',trim,ink,3)
   line('M40 -11L57 -21M43 -3L56 -10',pal[0],2.5)
  }else if(kind===2||kind===4||kind===8){
   path('M19 -20L40 -50L36 -26L54 -35L46 -7L31 7Z',trim,ink,3)
   line('M35 -21L43 -22L37 -9',gold[0],2.6)
  }else{
   oval(40,-9,15,29,trim,ink,3,.35)
   gem(40,-8,10,gold)
   line('M45 17L48 33L43 44',pal[0],2.2)
  }
  path('M9 28L29 15L36 25L17 40Z',shade(17,41,...steel),ink,2)
  line('M17 29L28 22',gold[1],2)
 },s,1)
 if(kind===5||kind===10)move(75,38,0,()=>item(c,'ruins'),.48)
 if(kind===3||kind===7||kind===11)move(74,26,0,()=>item(c,kind===3?'frost':kind===7?'moon':'star'),.44)
 if(kind%3===2){spike(55,39,-.2,.74);spike(94,37,.26,.82)}
 move(32+pose*14,94,-.09-pose*.4,()=>{
 line('M0 -46V47',ink,11);line('M0 -46V47','#855873',6)
 if(kind%2)gem(0,-40,18,pal)
 else path('M0 -45Q-15 -47 -22 -55Q-39 -32 -19 -12Q-17 -30 3 -26L16 -37Z',shade(-54,-14,...steel),ink,3)
 oval(0,8,12,11,color,ink)
 })
 }else{
 if(!flight&&f!==6&&f!==12){
  for(let i=0;i<4;i++)move(55+i*19,59+(i-1.4)**2*6,(i-1)*.34,()=>gem(0,0,12,pal))
 }
 const base=f===6?grad(59,67,83,'#fff2ff',pal[1],pal[2],'#27153a'):grad(65,66,82,...dark)
 path('M22 105C19 70 44 49 73 52Q117 43 132 92C150 142 92 142 58 135Q24 132 22 105Z',base,ink,4)
 if(f===8||f===3){
 for(const s of [-1,1])move(76+s*35,70,s*.52,()=>{
 path('M-13 8L-4 -51Q20 -29 16 4',shade(-45,3,...dark),ink,3.6)
 path('M-7 -7L-3 -38L10 -10Z',shade(-36,-4,...pal),'')
 },s,1)
 }
 if(f===0||f===7){spike(43,70,-.56,.87);spike(109,69,.71,1.13)}
 swarmFace(c,f,pal,pose,wing)
 if(f===0||f===6||f===8){
  oval(116+pose*5,114,13,14,fur,ink,3,-.4)
  line('M109 111L112 107','#cf91ed',2.6)
 }
 if(f!==12)line('M48 70Q59 57 77 59','#cf95ff93',4)
 eye(48,92,1,.85);eye(83,92,-1,1.1)
 if(f!==8&&f!==14)mouth(66,110,.84)
 if(f===0||f===8)gem(69,72,6,pal)
 }
 if(m.rank===1){
  move(115,111,-.22,()=>{
   path('M-11 0L-16 -15L-2 -9L10 -21L13 -4L24 -7L13 9L-7 16Z',shade(-20,15,...steel),ink,3)
   gem(1,1,9,pal);star(0,-3,6)
  })
 }
 if(m.rank===2)move(80,31,wing*.026,()=>{
  for(const side of [-1,1])move(0,0,0,()=>{
   path('M16 -5L46 -14L43 -6L50 -8L38 5L42 8L18 12Z',shade(-15,13,...gold),ink,3)
   line('M24 0L39 -7M27 5L36 3','#fffddd',2)
  },side,1)
  move(0,0,0,()=>item(c,'crown'),.6)
  gem(0,4,8,pal)
 })
 c.restore()
}

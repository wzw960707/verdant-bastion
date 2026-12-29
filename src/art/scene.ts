import {rng,eventById,type EventId} from '../game/content'
import type {Level} from '../game/levels'
import {canvas,painter,stops,tau,wood,jade,violet,gold,ice,type Ink} from './paint'
import {iconCanvas} from './items'
import {W,H,T,CH,worldY,landscapeView} from './board'
export {W,H,L,T,CW,CH,worldX,worldY} from './board'

const canopies=[
 ['#dcf76a','#97d83d','#45a039','#126648','#094b41','#052f35'],
 ['#97ffe1','#2ec099','#16998c','#116879','#124764','#122c55'],
 ['#fff26a','#fdac39','#ea6825','#b14129','#64373a','#312643'],
 ['#edfffa','#a0e2f4','#73bbdb','#497eb0','#335078','#182c51'],
 ['#e1ffa2','#93debe','#51adbc','#446fb0','#393e83','#251b52'],
 ['#b5ff8a','#4ce28d','#13b991','#057579','#144f65','#132545']
]
const grounds=[
 ['#b2df62','#96ce4d','#99d953','#7dbf47','#4b973c','#477e39'],
 ['#9fe99a','#7bdc96','#74d59d','#60c696','#32837b','#2c6970'],
 ['#f4cf6a','#e7af55','#eab351','#d39247','#a76845','#794940'],
 ['#e1f6f6','#bce7ef','#c3e2f2','#a5d3eb','#6ea9c1','#4d7195'],
 ['#bbd6d8','#8fcecd','#96c4cd','#75b2c3','#4986a0','#3d5d81'],
 ['#9ee59e','#7fd895','#6dd795','#55be85','#28816e','#23635e']
]
export function landscape(level:Level,scale:number,view=landscapeView){
 const {width,height,left,top,bottom,right,cw,ch,portrait}=view
 const pic=canvas(width*scale,height*scale)
 const c=pic.getContext('2d')!;c.scale(scale,scale)
 const {oval,box,path,line,dot,move,shade,grad,leaf,gem,star,glow}=painter(c)
 const rand=rng(316+level.chapter),between=(min:number,max:number)=>min+rand()*(max-min),pick=<T,>(list:T[])=>list[Math.floor(rand()*list.length)]
 const trees=canopies[level.chapter],gr=grounds[level.chapter]
 const edge='#193932',rock=['#e5e9bc','#b8c396','#839b82','#42645f','#253e47']
 function boulder(x:number,y:number,s:number,corrupt=false){
 move(x,y,rand()*.34-.17,()=>{
 oval(0,12,35,15,'#11362f66')
 const tones=corrupt?['#ead7e9','#b499c9','#725b99','#443a68','#2a2046']:rock
 path('M-33 7L-24 -14L-7 -23L20 -17L34 1L26 17L4 21L-26 17Z',shade(-23,21,...tones),edge,2.6)
 path('M-30 5L-15 -3L5 0L18 -7L28 -2L10 -17L-9 -20L-21 -11Z',tones[1],'')
 path('M6 0L27 -4L30 2L23 14L4 18Z',tones[3],'')
 line('M-28 1L-21 -12L-6 -20L12 -16M-26 3L-16 -2L-5 0',tones[0],2.4)
 line('M15 -14L9 -9L12 -5L8 1',tones[3],2)
 if(!corrupt){oval(-14,-11,11,4,trees[2]);dot(-18,-12,3,trees[1])}
 },s)
 }
 function flower(x:number,y:number,r:number,color:string){
 move(x,y,rand()*tau,()=>{
 for(let j=0;j<5;j++)move(0,0,tau*j/5,()=>oval(0,-.57,.37,.55,color,'#7b592f66',.12))
 dot(0,0,.43,'#ffbb1b','#c77a1b',.11);dot(-.1,-.1,.18,'#fff6a2')
 },r)
 }
 function fern(x:number,y:number,r:number,side=1,evil=false){
 const greens=evil?['#eea9fa','#ac5fe0','#553784']:trees.slice(0,4)
 move(x,y,0,()=>{
 for(let i=0;i<6;i++)leaf(0,0,between(26,52),i*.49-1.21,greens,evil?'#3a2157':'#145337')
 },r*side,r)
 }
 function bush(x:number,y:number,r:number,tint=0){
 move(x,y,rand()*.5,()=>{
 oval(0,8,53,40,'#092d31a6')
 for(let j=0;j<3;j++){
 const z=j*12
 for(let i=0;i<7-j*2;i++){
 const dx=(i-(3-j))*13
 const dy=Math.abs(dx)*.26-z
 const tone=Math.max(0,2-j+tint)
 const radius=between(13,21)
 dot(dx,dy,radius,shade(dy-radius,dy+radius,...trees.slice(tone,tone+3)),trees[5],1.3)
 oval(dx-2,dy-radius*.6,radius*.67,radius*.32,trees[tone]+'b8','',0,-.2)
 }
 }
 for(let i=0;i<12;i++){
 const x=between(-30,30),y=between(-25,15)
 oval(x,y,between(2,5),2,rand()>.5?trees[1]:trees[4]+'88','',0,rand()*2)
 }
 },r)
 }
 function tuft(x:number,y:number,s:number,clear=false){
 move(x,y,0,()=>{
 path('M-9 0L-14 -9L-4 -5L-5 -15L2 -6L10 -11L6 0Z',clear?'#4c843454':shade(-14,2,...trees.slice(0,4)),clear?'':trees[3],1)
 line('M-8 -2L-12 -8L-5 -5M-1 -5L-4 -13M2 -4L8 -10','#edff8d9c',1.6)
 },s)
 }
 if(portrait){
  // A distant canopy behind the five rifts, then the stream and the roots
  // of the heart below the last playable rank.
  box(0,0,width,height,0,shade(0,height,trees[5],trees[3],trees[2],trees[4],trees[5]))
  box(0,0,width,top+8,0,shade(0,top,'#392d65','#a485c5','#fad7ae',trees[3]))
  glow(width*.55,4,top*1.5,'#fff1c67a')
  for(let i=0;i<22;i++){
   const x=i*width/21,h=between(36,98)
   move(x,top,0,()=>path('M-38 0L-13 -40H-24L0 -96L24 -40H13L38 0Z',trees[4]+'98',''),h/96)
  }
  for(let i=0;i<18;i++)bush(i*width/17,between(65,100),between(.72,1.18),1)
  for(const x of [0,width])for(let y=0;y<height;y+=56){
   bush(x,y,.86,1)
   if(y%112===0)fern(x,y,.68)
   else boulder(x,y,.74)
  }
  for(let i=0;i<6;i++){
   const x=left+i*cw
   boulder(x,top-23,1.22,true)
   fern(x,top-28,.82,1,true)
   move(x,top-52,between(-.35,.35),()=>gem(0,0,14,violet,'#432562'))
  }
  box(0,bottom,width,height-bottom,0,shade(bottom,height,'#184d49','#1a928c','#0e5f69','#083a44'))
  for(let i=0;i<90;i++)oval(rand()*width,bottom+rand()*ch,between(3,22),1.6,'#b5fff953')
  for(let i=0;i<18;i++){
   const x=i*width/17
   boulder(x,bottom+19,between(.73,1.14))
   if(i%3!==0)bush(x,height+23,between(.63,1.2))
  }
 }else{
 // The stream, stone bank and incoming path are set below the meadow.
 box(0,0,W,H,0,shade(0,H,...trees.slice(2,6)))
 box(0,0,194,H,0,stops(c.createLinearGradient(0,0,194,0),['#14454f','#21818b','#55dbd8','#1ca69e','#114f55']))
 for(let i=0;i<140;i++){
 const x=rand()*170,y=rand()*H;oval(x,y,between(2,20),between(.6,2.7),'#adffff67')
 }
 box(127,69,1458,737,110,shade(80,780,trees[5],trees[2],trees[1],trees[3],trees[5]))
 for(let j=0;j<5;j++){
 const y=worldY(j)
 for(let i=0;i<4;i++){
 const x=1415+55*i
 boulder(x,y+between(-16,7),1.25,true)
 if(i>0)boulder(x-12,y+30,.82,true)
 }
 }
 for(let i=0;i<24;i++){
 boulder(between(119,157),90+i*28,between(.58,1.23))
 if(i%2)fern(121,98+i*28,.74)
 }
 // Encircling ledges.
 for(let i=0;i<24;i++){
 const x=194+i*53
 boulder(x,119+rand()*13,1.25);boulder(x,746+rand()*9,1.24)
 if(i%3===1)fern(x,132,.83)
 }
 for(let i=0;i<9;i++){bush(45+rand()*60,i*94,1.25,1);bush(-6,i*84,1.13)}
 for(let i=0;i<24;i++)bush(i*80-20,between(21,80),between(1.25,2.5),i%2)
 for(let i=0;i<15;i++){
 bush(i*116,789+rand()*40,1.88,1)
 if(i%3===0)fern(i*110+10,773,1.14)
 }
 for(let i=0;i<9;i++){
 bush(1599,99+i*80,1.3,1)
 boulder(1564,144+i*73,1.1,true)
 }
 // Gnarled roots, lianas and clusters of luminous amethyst on the right.
 for(let i=0;i<6;i++){
 const y=147+i*114
 move(1596,y,0,()=>{
 path('M9 -38Q-33 2 -111 -14Q-143 -18 -164 0Q-95 -11 -77 11Q-37 40 18 5Z',shade(-27,21,'#815076','#46305d','#231f40'),'#211e39',3)
 line('M-118 -8Q-62 -7 -48 4Q-29 13 -4 -5','#ab70aa',3)
 line('M-75 2Q-105 17 -128 8','#271238',6)
 })
 fern(1525,y+14,.76,1,true);fern(1545,y+5,1.14,-1,true)
 for(let j=0;j<3;j++)move(1490+j*20,y-9,between(-.54,.49),()=>gem(0,0,j===1?23:14,violet,'#432562'))
 glow(1508,y-20,57,'#f04cff54')
 }
 }
 // Grass cells carry two interleaved tones with painted blades, bevels and clover.
 const gw=right-left,gh=bottom-top
 box(left-12,top-12,gw+24,gh+29,27,gr[5],edge,3)
 box(left-7,top-7,gw+14,gh+16,22,gr[4],gr[1],3)
 for(let j=0;j<5;j++)for(let i=0;i<9;i++){
 const {col,row}=view.grid(i,j)
 const x=left+cw*col,y=top+ch*row
 const scheme=(i+j)%2*2
 const a=gr[scheme],b=gr[scheme+1]
 box(x+.9,y+1,cw-1.8,CH-2,10,shade(y,y+CH,a,b))
 box(x+3,y+4,cw-6,CH-9,8,grad(x+cw*.35,y+30,99,'#fffbad15','#00402108'))
 line(`M${x+4} ${y+18}q0 -14 12 -14h${cw-32}q12 0 12 14`,'#fffec343',2)
 for(let k=0;k<40;k++){
 const xx=x+8+rand()*(cw-16),yy=y+9+rand()*(CH-19)
 oval(xx,yy,between(1.5,7),between(.7,2.4),pick(['#ffffbc28','#457f3a1a','#fffcc122','#20622813']),'',0,rand()*.5)
 }
 for(let k=0;k<3;k++)tuft(x+15+rand()*(cw-31),y+22+rand()*80,between(.33,.7),true)
 if(rand()<.42){
 const xx=x+15+rand()*(cw-45),yy=y+16+rand()*77
 flower(xx,yy,4.8,'#fffce1');flower(xx+9,yy+6,3.5,'#fff593')
 }
 if(level.tiles.includes(j*9+i)){
 c.save()
 c.translate(cw/2-65,0)
 const id=level.terrain
 if(id===2){
 oval(x+65,y+53,58,46,'#25454060')
 boulder(x+83,y+48,1.12);boulder(x+43,y+64,.95);boulder(x+86,y+79,.64)
 }else{
 const tint=['','#29dada','','#97faba','#d76eff','#e65467','#fff050'][id]
 oval(x+65,y+56,49,38,tint+'51',tint,3)
 oval(x+65,y+56,44,33,'','#fffee7b0',1.8)
 c.globalAlpha=.79
 c.drawImage(iconCanvas((['leaf','dew','leaf','leaf','crystal','fire','coin'] as const)[id]),x+38,y+29,54,54)
 c.globalAlpha=1
 }
 c.restore()
 }
 }
 // Broken shadows of the canopy fall on the field's perimeter.
 c.save();c.beginPath();c.roundRect(left,top,gw,gh,13);c.clip()
 box(left,top,gw,gh,0,shade(top,bottom,'#07402354','#27582604','#fcf6710b','#ebfb7b0a','#1a602c33'))
 for(let j=0;j<60;j++){
 const x=j%2?left+rand()*gw:pick([left,right]), y=j%2?pick([top,bottom]):top+rand()*gh
 glow(x,y,between(42,126),'#11483028')
 }
 for(let i=0;i<9;i++){
 const x=portrait?between(0,width):between(170,1400)
 move(x,270,.55,()=>box(-60,-520,140,1140,12,stops(c.createLinearGradient(-60,0,80,0),['#ffffb700','#ffffb716','#ffffb700'])))
 }
 c.restore()
 for(let i=0;i<38;i++){
 const x=portrait?between(left,right):between(176,1400),y=pick([top-6,bottom+8])+rand()*7
 tuft(x,y,between(.62,1.37))
 if(i%2)flower(x+12,y-5,between(4,9),pick(['#fffde9','#ffd054','#ffadc9']))
 }
 if(!portrait)for(let i=0;i<10;i++){
 const x=pick([206,1415]),y=T+i*CH/2
 if(i%2===0)fern(x,y,.65,1,x>1200)
 }
 // Forest heart shrine.
 move(portrait?width/2:75,portrait?bottom+74:worldY(2)+10,0,()=>{
 for(let j=0;j<5;j++)boulder(-62+j*31,49+rand()*21,1.1)
 oval(0,58,76,28,shade(29,90,...rock),edge,3)
 path('M-64 39L-43 -1L43 -1L64 39L37 60L-37 60Z',shade(0,60,...rock),edge,4)
 path('M-38 21L36 16L21 62L-24 63Z','#245c57',edge,2)
 gem(0,43,14,jade,'#ffde83')
 for(const s of [-1,1])move(0,0,0,()=>{
 path('M-12 27Q-80 -3 -67 -88L-56 -48Q-42 -25 -47 -105Q-22 -66 -33 -30L-10 -4Z',shade(-108,28,...wood),edge,3.5)
 line('M-61 -50Q-47 -1 -16 15M-43 -86L-40 -24','#ffde85',2.7)
 fern(-57,49,.86,s);leaf(-42,-69,29,-1.2)
 },s,1)
 glow(0,-32,103,'#01ffcfd6')
 gem(0,-38,37,jade,'#fff1aa')
 path('M-53 -34Q-31 3 0 3Q39 -4 53 -34L41 9L0 31L-41 10Z',shade(-23,30,...gold),'#744122',3)
 gem(0,12,12,ice);star(-13,-57,13)
 },portrait?.46:1)
 if(portrait){
  for(let i=0;i<5;i++){
   const {x}=view.point(0,i)
   const y=bottom+32
   oval(x,y+6,37,13,shade(y-6,y+17,...rock),edge,2.7)
   oval(x,y,33,11,'#24534c','#f8d692',2.5)
  }
  if(level.event){
   c.save()
   view.projectGround(c)
   drawEventBackdrop(c,level.event)
   c.restore()
  }
  return pic
 }
 for(let i=0;i<5;i++){
 const y=worldY(i)
 oval(181,y+12,35,16,shade(y,y+30,...rock),edge,2.7)
 oval(181,y+5,32,14,'#456355','#f8d692',2.5)
 }
 for(const [x,y,r] of [[46,158,1.39],[39,671,1.22],[91,717,1.01],[1465,733,1.24],[1443,103,1.12],[259,96,.92],[839,93,.8],[1203,81,1.02]]){
 bush(x,y,r);fern(x+14,y+25,r*.8)
 for(let j=0;j<6;j++)flower(x+between(-40,48),y+between(-23,24),between(6,10),pick(['#fff8d1','#ff9eb8','#ffa8ef','#ffdc49']))
 }
 box(0,0,W,139,0,shade(0,139,'#041c29ab','#041c2938','#0a382000'))
 box(0,719,W,215,0,shade(719,934,'#0b261700','#061f1cb8','#051e1a'))
 if(level.event)drawEventBackdrop(c,level.event,0)
 return pic
}
export function drawPortal(c:Ink,x:number,y:number,t:number,portrait=false){
 const {oval,glow,star,move}=painter(c)
 move(x,y,portrait?-tau/4:0,()=>{
 glow(0,2,55,'#ac35ff75')
 oval(0,0,17,42,'#421960a6','#b26bd3',3)
 oval(0,0,11,34,'#2a175bb7','#dc84ff',1.7)
 for(let i=0;i<5;i++)star(Math.sin(i+t)*16,Math.cos(t+i)*29,3+i*.4,'#ffc7ff')
 })
}

/** Theme dressing is layered over the reusable battlefield. It is deliberately
 * composed of translucent gradients, silhouettes and particles so every event
 * keeps a readable nine-by-five playfield while still feeling like a new place. */
export function drawEventBackdrop(c:Ink,id:EventId,t=0){
 const event=eventById(id);if(!event)return
 const {box,oval,path,line,star,glow,gem,move}=painter(c),[sun,mid,deep]=event.colors
 c.save();c.globalAlpha=.82
 box(0,0,W,940,0,stops(c.createLinearGradient(0,0,0,940),[deep+'38',mid+'12',sun+'1c']))
 c.globalAlpha=.9
 if(event.mechanic==='lantern'){
  for(let i=0;i<12;i++){const x=90+i*138,y=114+(i%3)*23;glow(x,y,34,sun+'40');move(x,y,Math.sin(i)*.05,()=>{oval(0,0,22,31,'#e9463d',sun,3);line('M-15 -7Q0 -24 15 -7M-13 7Q0 -3 13 7',sun,3);line('M0 31V49',sun,3);star(0,-2,7,'#fff7b1')})}
  for(let i=0;i<20;i++){const x=(i*179+Math.sin(t+i)*18)%W;star(x,175+(i*47)%500,4+(i%3)*2,sun,.2)}
 }else if(event.mechanic==='river'){
  c.globalAlpha=.55
  for(let i=0;i<7;i++){const y=142+i*105;path(`M0 ${y}Q210 ${y-32} 420 ${y}T840 ${y}T1260 ${y}T1680 ${y}`,''+mid+'40',sun+'70',5);path(`M0 ${y+18}Q210 ${y-14} 420 ${y+18}T840 ${y+18}T1260 ${y+18}T1680 ${y+18}`,''+deep+'20',sun+'46',3)}
  for(let i=0;i<9;i++){const x=130+i*170,y=120+(i%4)*185;move(x,y,-.12,()=>{path('M-34 13L0 -29L34 13L0 28Z',mid,sun,3);line('M-24 8L24 8',sun,3);oval(0,-5,10,6,'#fff7b1',sun,2)})}
 }else if(event.mechanic==='moonphase'){
  glow(1320,142,122,sun+'48');oval(1320,142,73,73,sun+'c9',sun,4);oval(1350,130,73,73,deep+'ee','',0)
  for(let i=0;i<34;i++){const x=(i*83)%W,y=90+(i*67)%520;star(x,y,2+i%4,sun,.2)}
  for(let i=0;i<8;i++){const x=80+i*205,y=760-(i%2)*26;move(x,y,-.25,()=>{path('M0 0Q-47 -20 -66 -62Q-29 -46 0 -73Q28 -46 66 -62Q46 -18 0 0Z',mid,sun,2);star(0,-42,6,sun)})}
 }else if(event.mechanic==='disguise'){
  for(let i=0;i<11;i++){const x=42+i*151,y=110+(i%3)*18;glow(x,y,42,mid+'3d');move(x,y,0,()=>{path('M-29 -5Q0 -29 29 -5L21 22Q0 38 -21 22Z',mid,sun,3);oval(-10,4,5,8,'#fff2a1');oval(10,4,5,8,'#fff2a1');line('M-13 24Q0 32 13 24',sun,3);line('M0 -30V-49',sun,2);star(0,-53,5,sun)})}
  for(let i=0;i<22;i++)star((i*97)%W,210+(i*53)%455,3+i%4,sun,.4)
 }else if(event.mechanic==='ice'){
  c.globalAlpha=.52
  box(0,0,W,940,0,stops(c.createLinearGradient(0,0,0,940),['#eaffff20','#8adfff12','#173b7b54']))
  for(let i=0;i<19;i++){const x=(i*113)%W,y=104+(i*61)%610;path(`M${x} ${y-22}L${x+7} ${y}L${x-2} ${y+28}L${x-13} ${y+3}Z`,'#dfffff30','#c7ffff90',2)}
  for(let i=0;i<7;i++){const x=150+i*230;path(`M${x} 805Q${x+70} 726 ${x+160} 805`,''+mid+'28','#dfffff90',7)}
 }else if(event.mechanic==='waterpark'){
  c.globalAlpha=.55
  for(let i=0;i<8;i++){const y=112+i*94;path(`M0 ${y}Q95 ${y-35} 190 ${y}T380 ${y}T570 ${y}T760 ${y}T950 ${y}T1140 ${y}T1330 ${y}T1520 ${y}T1710 ${y}`,'#ffffff08',sun+'88',4)}
  for(let i=0;i<15;i++){const x=(i*131)%W,y=150+(i*73)%510;oval(x,y,15,7,'#ffffff22',sun+'88',2);star(x+17,y-7,4,sun)}
  move(1370,735,-.2,()=>{oval(0,0,92,30,'#ff8fc966',sun,4);oval(0,0,47,16,deep+'55',sun,3);star(0,-6,10,sun)},1,1)
 }else if(event.mechanic==='starpath'){
  c.globalAlpha=.65
  const nodes=[[115,190],[390,122],[675,206],[930,115],[1210,205],[1490,130]]
  path(nodes.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(''),'',mid+'aa',5)
  nodes.forEach(([x,y])=>{glow(x,y,36,mid+'58');gem(x,y,18,[sun,mid,'#ffffff'],sun);star(x,y,5,'#ffffff')})
  for(let i=0;i<46;i++){const x=(i*37+Math.sin(t+i)*8)%W,y=96+(i*97)%610;star(x,y,2+i%3,sun,.2)}
 }else{
  c.globalAlpha=.55
  for(let i=0;i<13;i++){const x=45+i*129,y=745-(i%3)*37;move(x,y,-.14,()=>{path('M0 0Q-38 -21 -59 -59Q-22 -43 0 -80Q25 -43 59 -59Q38 -20 0 0Z',mid,sun,3);line('M0 -4V-70',sun,2)})}
  for(let i=0;i<25;i++){const x=(i*71)%W,y=106+(i*53)%590;oval(x,y,4,10,sun+'9a','',0,.3);star(x+5,y-6,3,sun)}
 }
 c.restore()
}


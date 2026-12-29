import {flame,gold,ice,jade,lime,outline,painter,tau,violet,wood,type Ink,canvas} from './paint'
export const icons=['dew','coin','crystal','heart','tower','shield','meteor','shovel','sun','moon','book','chest','fire','leaf','frost','bolt','skull','swords','star','potion','bag','flag','crown','seed','lantern','rice','mooncake','pumpkin','cocoa','float','firefly','grain','mask','boat','ticket','wind','rock','ruins','gate','bog'] as const
export type IconName=typeof icons[number]
export const elementIcons:IconName[]=['leaf','dew','fire','frost','bolt']
export const eventItemIcons:IconName[]=['lantern','boat','mooncake','pumpkin','cocoa','float','firefly','grain']
export function item(c:Ink,key:IconName){
 const {oval,dot,path,line,star,glow,gem,move,leaf,shade,grad,box}=painter(c)
 const g=shade(-44,45,...gold),k='#60361c',a=shade(-40,40,...jade)
 const sword=()=>{box(-4,5,8,38,3,'#78433a',outline,3)
 path('M-9 17L-9 -32L0 -51L9 -32V17Z',shade(-52,16,'#fff','#d7faff','#6388b3'),outline,3)
 path('M0 16V-46L8 -31V16','#5d90c0','')
 path('M-20 10L0 14L20 10L18 19L0 23L-18 19Z',g,k,3)
 gem(0,17,6,jade);dot(0,41,5,g,k,2)}
 switch(key){
 case 'wind':
  for(const [dx,dy,scale] of [[-6,-19,1],[7,2,.93],[-12,23,.72]]){
   move(dx,dy,0,()=>{
    path('M-41 3Q-28 -5 -3 -4L15 -4C35 -5 27 -25 17 -16C12 -12 16 -9 9 -10C2 -24 22 -36 35 -24C51 -6 34 10 13 9L-15 9Q-35 8 -41 3Z',shade(-27,9,'#ffffde','#b7ffef','#30cebe'),'#103752',3)
    line('M-25 2H10Q32 2 33 -11','#fffde2',2.5)
   },scale)
  }
  leaf(-33,34,24,.82);break
 case 'rock':
  path('M-47 17L-27 -21L9 -37L32 -21L47 20L23 37L-20 37Z',shade(-36,35,'#fff8b3','#eaac59','#7c4551'),outline,4)
  path('M-44 17L-17 9L-5 -9L27 -18L7 -33L-23 -19Z','#fff0b1','')
  path('M-17 10L10 23L23 35L43 19L25 -15L4 -4Z','#995451','')
  line('M-24 -14L-3 -4L-14 8L5 20L18 6L29 9','#704444',4)
  gem(6,0,10,gold,k);star(0,-12,8);break
 case 'ruins':
  path('M-43 30V-20L-28 -35L-13 -26V29M15 25V-35L32 -43L43 -28V30',shade(-34,28,...violet),outline,4)
  path('M-48 9Q0 -40 48 9Q0 60 -48 9Z','#32234f',outline,4)
  path('M-41 8Q0 -27 41 8Q0 46 -41 8Z',shade(-12,33,'#faecff','#de8dff','#7942bb'),'#e8bbff',3)
  gem(0,8,14,['#4b3779','#301557','#0d1330']);star(-5,-1,9,'#fff');break
 case 'gate':
  for(const side of [-1,1])move(side*21,0,side*.25,()=>{
   oval(0,0,18,39,shade(-37,37,'#7851c4','#272454'),outline,8)
   oval(0,0,18,39,'','#86f7ff',5)
   oval(0,0,9,30,'','#558ce9',3)
  })
  line('M-34 0H25L14 -12M25 0L14 12','#ffffaf',6);break
 case 'bog':
  oval(0,16,47,23,shade(-7,38,'#1e5748','#2e9990','#74cf9a'),outline,4)
  oval(0,17,33,13,'','#baf076',3)
  leaf(-9,12,42,-.5);leaf(1,8,46,.52);leaf(2,12,32,1.1)
  star(-27,-5,9);dot(25,21,4,'#cef982');break
 case 'lantern':
  glow(0,0,48,'#ffb24c70');box(-22,-36,44,58,8,'#e64645',k,3);line('M-18 -17L18 -17M0 -29V-5',g,4);line('M0 22V43',g,3);star(0,-2,8,'#fff7a9');break
 case 'rice':case 'mooncake':
  oval(0,7,42,29,shade(-17,30,'#fff9c7','#e9a74d','#a85a2d'),k,3);oval(0,0,32,18,'#ffeaa0',g,2);for(let i=0;i<5;i++)star(-18+i*9,-2,3,'#fff7c4');break
 case 'pumpkin':
  for(let i=-2;i<=2;i++)oval(i*12,5,18,34,shade(-29,29,'#fff197','#ff9b32','#d84c2e'),k,3)
  box(-7,-40,14,17,3,wood[1],k,2);line('M-27 14L27 14',g,2);break
 case 'cocoa':
  box(-28,-20,56,45,8,shade(-20,29,'#fff2b0','#b96942','#70333a'),k,3);oval(0,-18,27,9,'#7d3f34',g,2);for(let i=0;i<3;i++)line(`M${-12+i*12} -33q-6 -15 2 -25`,g,2);star(17,12,6,'#fff7bd');break
 case 'float':
  oval(0,0,43,32,'#ff9fc2',g,4);oval(0,0,20,14,'#4bbdd1',g,3);star(-23,-12,6,'#fff8bd');break
 case 'firefly':
  glow(0,4,38,'#b7ffc275');box(-18,-12,36,48,8,'#5dd6b2',k,3);box(-12,-27,24,17,4,g,k,2);star(-2,8,13,'#fff7a3');for(let i=0;i<3;i++)star(32-i*12,-35+i*9,4,'#fff7a3');break
 case 'grain':
  for(let i=-2;i<=2;i++)move(i*10,0,.12*i,()=>{line('M0 41L0 -29',wood[2],4);for(let j=0;j<4;j++)oval(i?0:0,-13+j*10,7,14,g,'#8b5a2a',2,.35)});line('M-27 42Q0 55 27 42',g,4);break
 case 'mask':
  path('M-43 -7Q0 -36 43 -7L32 27Q0 44 -32 27Z',shade(-26,29,'#ffdb9a','#9c5bd4','#3f286e'),k,3);oval(-15,2,9,7,k);oval(15,2,9,7,k);star(0,-17,6,'#fff2a7');break
 case 'boat':
  path('M-48 4Q0 22 48 4L28 36Q0 49 -28 36Z',shade(4,40,'#d8ffff','#3ac3b9','#166b83'),k,3);line('M0 4V-40',g,4);path('M2 -39L38 -23L2 -11Z',g,k,2);break
 case 'ticket':
  box(-42,-27,84,54,9,g,k,3);for(let i=-2;i<=2;i++)star(i*16,0,4,'#fff2a4');break
 case 'dew':
 leaf(-4,35,39,-1.3);leaf(4,34,38,1.2)
 path('M-2 -46C-10 -25 -35 -10 -34 10A34 32 0 1 0 34 10C34 -8 8 -34 -2 -46',grad(-9,-8,50,'#eeffff','#60fff2','#0dcdb5','#06839b','#035076'),'#113e4e',3)
 line('M-3 -41Q-9 -30 -21 -17Q-43 9 -21 30M4 38Q29 34 31 9','#b6ffec',3)
 path('M-15 24Q-20 2 13 -6Q18 24 -9 27L7 3Z','#e3ff9a','')
 oval(-16,-12,4,9,'#ffffff','',0,.55);star(20,-12,10);break
 case 'tower':
 glow(0,-8,54,'#2affd9bc')
 oval(0,33,39,11,'#143f42',outline)
 path('M-40 30L-31 13H31L40 30Q0 45 -40 30Z',shade(12,36,'#cfddb2','#90a497','#4b6871'),outline,2)
 line('M-37 28Q0 41 37 28','#e8d4a3',2)
 gem(0,-11,25,jade,'#fff7aa')
 path('M-33 -9Q-24 13 0 14Q23 12 33 -9L27 15L0 27L-27 15Z',g,k,2)
 gem(0,18,8,jade);star(-10,-27,10)
 leaf(-19,36,24,-1.4);leaf(17,36,24,1.1);break
 case 'coin':
 dot(0,1,41,'#bb5916',k,4);dot(0,-3,39,g,k,2)
 dot(0,-3,30,shade(-35,24,'#b04b13','#ffbd19','#fff078'),'#fff89e',3)
 leaf(-12,14,44,.66,gold,'#c87b18');star(-24,-30,12);break
 case 'heart':
 path('M0 41C-7 35 -47 12 -44 -15C-42 -40 -15 -44 0 -25C17 -44 44 -38 44 -13Q45 13 0 41Z',shade(-37,40,'#ffaca0','#ff4050','#d71f40','#98153c'),'#552335',4)
 line('M-38 -11Q-38 -34 -18 -29M-31 8Q-16 25 0 33Q16 23 26 13','#ffb194',3)
 oval(-25,-20,9,5,'#fff6e2','',1,-.54);break
 case 'crystal':
 move(-13,14,-.58,()=>gem(0,0,21,violet));move(20,14,.58,()=>gem(0,0,19,violet))
 gem(0,-7,27,violet);star(0,-17,15);break
 case 'shield':
 path('M0 -44L40 -28L35 12Q25 35 0 46Q-26 36 -35 12L-40 -28Z',g,k,3)
 path('M0 -34L30 -22L26 8Q18 27 0 36Q-18 25 -26 8L-30 -22Z',shade(-30,35,'#36f0bb','#007561','#004448'),'#fff9b8',2)
 gem(0,-1,17,jade,'#ffe787');break
 case 'shovel':
 move(0,0,.72,()=>{box(-5,-27,10,49,3,shade(-24,20,...wood),outline)
 path('M-17 -42Q-18 -18 0 -20Q18 -18 17 -42Z',g,outline,4)
 path('M-9 -36L9 -36Q5 -23 -5 -28Z','#743321',outline,2)
 path('M-4 5L-22 13Q-23 37 0 51Q24 38 22 13L4 5Z',shade(10,46,'#fffce8','#c1dee5','#8492b4'),outline,4)
 path('M0 11V47Q17 36 19 15Z','#6383a2','');line('M-17 17Q-16 32 -5 40','#fff',3)
 box(-7,0,14,14,3,g,k,2)})
 break
 case 'fire':case 'meteor':
 if(key==='meteor'){
 line('M-12 12L39 -39','#ff9336',16)
 path('M-37 8L12 -35L10 -23L49 -48L30 -7L40 -11L-10 40Z',shade(-36,28,...flame),'#a52e2d',2)
 dot(-11,12,31,grad(-19,3,40,'#fffba6','#ff9830','#e33814','#aa2131'),'#fff29b',3)
 star(-12,11,23)
 }else{
 path('M0 45Q-54 40 -30 -16L-22 -1Q-4 -20 -9 -46Q17 -38 22 -8L30 -21Q51 30 0 45Z',shade(-44,42,...flame),'#7b2335',3)
 path('M0 38Q-32 26 -11 1L-8 12L4 -15Q33 20 0 38','#ffdf43','');star(2,20,15)}
 break
 case 'sun':
 for(let i=0;i<10;i++)move(0,0,tau*i/10,()=>path('M-10 -24L0 -46L10 -24',g,'#af5321',2))
 dot(0,0,29,grad(-9,-15,46,'#fffcdc','#fff269','#ff9d16'),'#ffeb78',3);star(-10,-10,10);break
 case 'moon':
 path('M6 -45A44 44 0 1 0 43 11Q-12 28 6 -45Z',shade(-40,45,...ice),'#694b67')
 star(21,-17,21,'#fff29b');star(36,-37,7);break
 case 'book':case 'bag':case 'chest':
 if(key==='bag'){
 path('M-12 -17L-26 -40Q-12 -31 0 -44L26 -39L11 -17Q66 36 8 39Q-58 43 -12 -17Z',shade(-38,40,...wood),outline)
 box(-16,-22,32,9,5,g,k);leaf(-10,28,38,.45)
 }else{
 move(0,0,key==='book'?-.2:0,()=>{const w=key==='book'?31:41
 box(-w,-33,w*2,72,9,shade(-33,36,...wood),outline)
 box(-w,-37,2*w,34,7,key==='book'?a:g,k)
 box(-w+6,-28,2*w-12,18,4,'#86391b',k)
 for(const i of [-1,1])box(w*i-5,-32,10,67,4,g,k,2)
 box(-w-4,-7,w*2+8,13,4,g,k)
 gem(0,2,14,jade,k);star(-25,-26,12)})}
 break
 case 'leaf':leaf(-22,35,87,.57,lime);break
 case 'frost':for(let i=0;i<6;i++)move(0,0,tau*i/6,()=>{
 line('M0 -5V-42M-11 -32L0 -20L11 -32','#3263a9',10)
 line('M0 -5V-42M-11 -32L0 -20L11 -32','#afffff',6)
 });gem(0,0,13,ice);break
 case 'bolt':path('M5 -45L-35 9H-8L-17 45L35 -15H10L28 -45Z',shade(-45,45,...violet),'#492b78',4);star(8,-30,9);break
 case 'skull':
 path('M-19 41V28C-52 20 -46 -40 0 -41Q41 -41 38 3Q36 23 19 28V41Z',shade(-38,37,'#fffee4','#e4d1a6','#bc865f'),outline,4)
 for(const i of [-1,1]){oval(i*16,2,12,10,outline,'',0,-i*.48);line('M'+i*7+' 41v-10',outline,4)}
 path('M-4 21L0 13L4 21Z',outline);break
 case 'swords':for(const i of [-1,1])move(0,0,i*.76,sword);break
 case 'star':
 path('M0 -46L14 -16L47 -12L23 11L28 44L0 28L-28 44L-23 11L-47 -12L-14 -16Z',g,k,3)
 path('M0 -39V4L-37 -9L-12 -11Z','#fffad3','');star(-9,-12,9);break
 case 'potion':
 box(-13,-42,26,32,5,shade(-41,-9,...wood),k)
 dot(0,10,33,a,outline)
 box(-19,-27,38,10,4,g,k)
 star(-10,4,14);break
 case 'crown':
 path('M-33 31L-43 -24L-18 -5L0 -39L19 -5L44 -24L33 31Z',g,k)
 box(-35,18,70,16,6,g,k);gem(0,2,10,violet,k);break
 case 'flag':
 line('M-24 -36V42',k,11);line('M-24 -36V42',g,7)
 path('M-22 -32Q-9 -45 13 -30Q26 -25 42 -32L33 11Q19 21 1 7Q-12 0 -22 9Z',shade(-40,14,'#ffb949','#ea5538','#b52d42'),k,3)
 dot(-24,-39,6,g,k);break
 case 'seed':leaf(-1,13,48,-.8);leaf(-1,8,53,.9)
 line('M0 32L0 4','#31643e',6);oval(0,32,40,11,shade(20,42,...wood),k);break
 }
}
const cache=new Map<IconName,HTMLCanvasElement>()
export function iconCanvas(name:IconName){
 let image=cache.get(name)
 if(!image){image=canvas(192);const c=image.getContext('2d')!;c.translate(96,96);c.scale(1.8,1.8);item(c,name);cache.set(name,image)}
 return image
}


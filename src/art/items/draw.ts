import {flame,gold,ice,jade,lime,outline,painter,tau,violet,wood,type Ink,canvas} from '../paint'
import {drawFestivalIcon,isFestivalAction} from './festival'
import {drawExpeditionIcon,isExpeditionIcon} from './expedition'
import {meteor,evolution} from './skills'
import {prismStones,elementCore} from './materials'
import {battleHome,battleSpeed,battlePause,battleSettings} from './controls'
import type {IconName} from './catalog'

export function item(c:Ink,key:IconName){
 if(isExpeditionIcon(key))return drawExpeditionIcon(c,key,item)
 if(key==='prismStones')return prismStones(c)
 if(key==='elementCore')return elementCore(c)
 if(key==='meteor')return meteor(c)
 if(key==='evolution')return evolution(c)
 if(key==='battleHome')return battleHome(c)
 if(key==='battleSpeed')return battleSpeed(c)
 if(key==='battlePause')return battlePause(c)
 if(key==='battleSettings')return battleSettings(c)
 if(drawFestivalIcon(c,key))return
 const {oval,dot,path,line,star,glow,gem,move,leaf,shade,grad,box}=painter(c)
 const g=shade(-44,45,...gold),k='#60361c'
 const sword=()=>{box(-4,5,8,38,3,'#78433a',outline,3)
 path('M-9 17L-9 -32L0 -51L9 -32V17Z',shade(-52,16,'#fff','#d7faff','#6388b3'),outline,3)
 path('M0 16V-46L8 -31V16','#5d90c0','')
 path('M-20 10L0 14L20 10L18 19L0 23L-18 19Z',g,k,3)
 line('M-5 -31L0 -43M-4 -19V5','#fff',2)
 for(let y=24;y<40;y+=6)line(`M-4 ${y}l8 3`,'#ffbe67',1.7)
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
  line('M0 -47V46',k,6);line('M0 -46V46',gold[1],3)
  oval(0,-4,37,33,grad(-7,-10,44,'#ffe681','#ff7431','#d2253b','#741b47'),outline,3.5)
  for(const s of [-1,1])move(0,-4,0,()=>{
   line('M8 -28Q32 0 8 29M18 -27Q44 -2 17 27','#a63233',2.5)
   line('M10 -26Q31 0 10 29','#ffb741',1.8)
  },s,1)
  for(const y of [-35,24])box(-17,y,34,8,3,shade(y,y+9,...gold),k,2)
  star(-2,-6,15);gem(0,39,7,flame,k);break
 case 'rice':
  path('M-39 8Q-31 -29 1 -43Q29 -28 39 10Q27 30 0 36Q-25 31 -39 8Z',shade(-42,37,'#fffdef','#ffeec9','#d4874a'),k,3)
  for(const [x,y] of [[-13,-22],[0,-29],[7,-18],[-2,-10],[16,-11]])oval(x,y,4,2,'#fffce8','#e5b579',1.4,-.6)
  path('M-44 -7Q-15 -5 17 19L38 13Q13 52 -18 34L-43 16Z',shade(-8,38,...lime),outline,3)
  path('M44 -9Q0 2 -26 26L-7 39L38 23Z',shade(-9,41,...jade),outline,3)
  line('M-37 2L-20 12M33 3L-9 27M33 15L9 29','#daffbb',2)
  line('M-35 -2Q0 32 38 4M-5 14L-2 40',k,6);line('M-35 -2Q0 32 38 4M-5 14L-2 40','#ffd772',3)
  gem(-1,15,7,flame);break
 case 'mooncake':
  oval(0,8,43,32,shade(-20,40,...wood),k,3)
  for(let i=-3;i<=3;i++)oval(i*11,12-i*i*1.5,9,26,shade(-9,38,'#fff49a','#df913e','#963323'),k,2)
  oval(0,-6,43,30,shade(-34,22,'#fff2b1','#f4b04c','#c87328'),k,3)
  oval(0,-6,34,22,'#be5b24','#ffe388',3)
  move(0,-6,0,()=>{
   for(let i=0;i<8;i++)move(0,0,tau*i/8,()=>{
    path('M0 -4Q-15 -19 0 -26Q15 -19 0 -4Z',shade(-26,-3,...gold),k,1.7)
   })
   dot(0,0,8,g,k,2)
  },1,.68)
  star(-27,-22,7);break
 case 'pumpkin':
  path('M-8 -21Q-18 -42 7 -44L17 -38Q1 -37 6 -19Z',shade(-44,-16,...lime),outline,3)
  for(const i of [-2,2,-1,1,0])oval(i*13,6,17,34-Math.abs(i)*3,shade(-29,40,'#fff98c','#ffac32','#e7661f','#a63330'),k,2.6)
  path('M-27 -7L-7 1L-21 7ZM25 -7L7 1L20 7ZM-27 13L-9 19L-3 14L5 17L10 13L26 11Q0 41 -27 13Z','#4d2036',k,1.8)
  leaf(0,-22,26,1.16);line('M-32 -4L-28 -12M-20 -14L-16 -18','#fff9b1',3);break
 case 'cocoa':
  oval(25,3,18,18,'',k,12);oval(25,3,18,18,'','#ffdda0',6)
  path('M-36 -16H27L23 26Q-5 46 -29 25Z',shade(-16,36,'#fffad5','#fb9544','#a04637'),k,3)
  oval(-4,-14,32,11,'#61323d','#fff3cf',4)
  for(const x of [-18,-5,8])oval(x,-16,8,5,'#fff1c8','#d09475',1.6,.2)
  for(let i=0;i<3;i++)line(`M${-17+i*13} -27q-6 -9 3 -18`,'#ffecbd',3)
  line('M-28 -2L-24 19M-19 28Q-1 36 16 26','#fff3ae',2.2)
  gem(-4,13,11,flame,k);break
 case 'float':
  oval(0,6,43,33,'#c45273',outline,3)
  oval(0,-2,44,34,shade(-35,32,'#fff9d5','#ffbfca','#f96992'),outline,3)
  for(const s of [-1,1])move(0,-2,0,()=>{
   path('M-7 -33H7L5 -12H-5ZM-7 33H7L5 12H-5ZM43 -7V7H17V-7Z','#ffedc8','')
  },s,1)
  oval(0,-1,21,16,shade(-17,17,'#812e50','#c64d82','#3199b2','#7cf9f5'),outline,3)
  line('M-35 -12Q-25 -26 -14 -25M14 26L29 20','white',3);star(28,-14,7);break
 case 'firefly':
  glow(0,3,44,'#b7ffc275')
  path('M-16 -30H17V-16Q37 -11 30 30L19 40H-18L-31 28Q-35 -9 -16 -15Z',shade(-29,39,'#dffff8','#186887','#2c507d','#218d88'),outline,3)
  box(-17,-41,35,18,5,shade(-41,-25,...wood),k,2.7);box(-21,-28,42,9,4,g,k,2)
  line('M-22 23Q-27 1 -16 -6M-17 30L-10 34','#b1ffea',3)
  for(const [x,y,r] of [[3,8,12],[-8,-5,6],[15,23,5],[-11,20,5],[34,-30,7]]){
   glow(x,y,r*1.65,'#d9fb597e');star(x,y,r,'#fffd9c')
  }
  break
 case 'grain':
  for(const i of [-1,1,0])move(i*11,5,.38*i,()=>{
   line('M0 36V-35',k,5);line('M0 36V-35',gold[1],2)
   for(let j=0;j<4;j++)for(const s of [-1,1])oval(s*6,-25+j*11,5,10,shade(-40+j*11,-17+j*11,...gold),k,1.7,-s*.68)
   oval(0,-35,6,10,shade(-44,-24,...gold),k,1.8)
  })
  leaf(-3,31,41,-1.18);leaf(5,31,39,1.13)
  box(-18,22,36,12,4,shade(22,35,...flame),k,2);gem(0,28,6,gold);break
 case 'mask':
  for(const s of [-1,1])move(0,0,0,()=>{
   path('M3 -11Q26 -15 39 -40L36 -25L46 -29L40 3Q36 23 10 20L0 32L-4 23Z',shade(-33,30,...violet),outline,3.3)
   path('M3 0L33 -15Q28 14 12 10Z',shade(-16,8,'#211434','#47244f'),'#ffd884',2)
   line('M14 16L26 14L36 4M26 -16L38 -24','#fff5a9',2)
  },s,1)
  gem(0,-12,12,gold);star(-4,-21,6);break
 case 'boat':
  line('M-8 16V-43',outline,8);line('M-8 16V-43',wood[0],3)
  path('M-4 -40Q22 -38 37 -11L-4 -1Z',shade(-39,1,'#fffbe8','#ffcf80','#d37646'),k,2.8)
  path('M-13 -27L-38 -3L-12 2Z',shade(-27,2,...flame),k,2.5)
  path('M-46 1Q-9 15 46 -4L32 25Q0 42 -25 29Z',shade(0,34,'#d8ffff','#3ac3b9','#166b83'),outline,3)
  line('M-36 9Q-7 20 38 4M-21 24L-4 27','#fff7a4',3)
  gem(13,18,7,gold)
  line('M-39 37Q-26 29 -10 37T20 37T42 34','#7eeff1',4);break
 case 'ticket':
  move(0,0,-.22,()=>{
   path('M-42 -27H42V-10Q27 0 42 10V27H-42V10Q-27 0 -42 -10Z',shade(-27,28,...gold),outline,3.4)
   box(-26,-21,52,42,7,shade(-20,20,...flame),'#fff6bb',2)
   for(const s of [-1,1])for(let j=-1;j<=1;j++)dot(s*30,j*12,2,k)
   star(0,0,17,'#fffad5');star(-15,-9,5);star(15,9,5)
  });break
 case 'dewSpring':
  path('M-40 15Q-36 42 0 43Q36 42 40 15Z',shade(15,43,...jade),outline,3)
  oval(0,15,41,13,shade(2,28,...ice),k,5)
  oval(0,14,40,12,'','#ffe785',3)
  for(const side of [-1,1])move(0,0,0,()=>{
   path('M-3 14Q7 -40 38 -10Q13 -19 10 16Z',shade(-18,17,...ice),'#155076',2)
   dot(36,0,5,'#8bffff','#205872',2)
   leaf(2,39,29,1.09,lime)
  },side,1)
  path('M-10 12Q-7 0 -9 -16L0 -29L9 -16Q7 0 10 12Z',shade(-25,12,...jade),'#125f70',2)
  move(0,-28,0,()=>item(c,'dew'),.46)
  star(-19,-27,7);star(3,10,10);break
 case 'iceScroll':
  move(0,0,.2,()=>{
   box(-27,-36,54,72,4,shade(-35,35,'#9daee0','#f6fcff','#b9f5ff','#698ed6'),outline)
   box(-21,-27,42,54,4,shade(-27,27,'#4078bf','#193d77'),'#fff1ae',2)
   for(const y of [-35,35]){
    box(-35,y-7,70,14,7,g,k,3)
    for(const x of [-28,28])gem(x,y,6,ice)
   }
   move(0,0,0,()=>item(c,'frost'),.48)
  })
  star(-23,-26,8);star(26,14,7);break
 case 'elementSeal':
  dot(0,0,36,grad(0,-5,42,'#704793','#232151'),k,6)
  dot(0,0,36,'',g,3)
  for(const [i,pal] of [lime,jade,flame,ice,violet].entries())move(0,0,i*tau/5,()=>{
   path('M0 -26L8 -10L0 0L-8 -10Z',pal[1],'#ffed9c',1.5)
   gem(0,-33,11,pal,k)
  })
  dot(0,0,9,g,k,2);star(0,0,12);break
 case 'dew':
 leaf(-4,35,39,-1.3);leaf(4,34,38,1.2)
 path('M-2 -46C-10 -25 -35 -10 -34 10A34 32 0 1 0 34 10C34 -8 8 -34 -2 -46',grad(-9,-8,50,'#eeffff','#60fff2','#0dcdb5','#06839b','#035076'),'#113e4e',3)
 line('M-3 -41Q-9 -30 -21 -17Q-43 9 -21 30M4 38Q29 34 31 9','#b6ffec',3)
 path('M-15 24Q-20 2 13 -6Q18 24 -9 27L7 3Z','#e3ff9a','')
 oval(-16,-12,4,9,'#ffffff','',0,.55);star(20,-12,10);break
 case 'tower':
 glow(0,-4,47,'#2affd9bc')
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
 for(let i=0;i<24;i++)move(0,-3,i*tau/24,()=>line('M0 -32V-36',i%2?'#ffd461':'#fff8be',2.7))
 leaf(-12,14,44,.66,gold,'#a2431c');star(-24,-30,12);star(28,16,6);break
 case 'heart':
 path('M0 41C-7 35 -47 12 -44 -15C-42 -40 -15 -44 0 -25C17 -44 44 -38 44 -13Q45 13 0 41Z',shade(-37,40,'#ffaca0','#ff4050','#d71f40','#98153c'),'#552335',4)
 line('M-38 -11Q-38 -34 -18 -29M-31 8Q-16 25 0 33Q16 23 26 13','#ffb194',3)
 oval(-25,-20,9,5,'#fff6e2','',1,-.54);break
 case 'crystal':
 move(-13,14,-.58,()=>gem(0,0,21,violet));move(20,14,.58,()=>gem(0,0,19,violet))
 gem(0,-7,27,violet);star(0,-17,15);break
 case 'prism':
  path('M-45 32L-9 -41L11 -30L40 35L-24 43Z',shade(-41,43,...violet),outline,4)
  path('M-45 32L-9 -41L24 32Z',shade(-38,32,...ice),'#e6ffff',2.5)
  path('M-40 29L-8 -34L-22 29Z','#ffffff9c','')
  line('M-48 -1H-29L9 7','#fffbd2',5)
  line('M9 7L45 -17','#ff8292',5);line('M9 7L48 2','#ffe673',5);line('M9 7L47 21','#61ffdd',5)
  star(9,7,13);star(-17,-18,8);break
 case 'quartz':
  for(const [x,y,a,s] of [[-23,4,-.58,.72],[24,5,.47,.8],[-2,-9,.08,1]])move(x,y,a,()=>{
   path('M-15 25V-17L0 -37L15 -17V25Z',shade(-36,25,...jade),outline,3)
   path('M-14 -17L0 -35L-4 -10V24H-14Z','#e6fffa','')
   line('M-14 -17L-4 -10L14 -17M-4 -10V21','#86ffe6',2.5)
  },s)
  path('M-44 25L-27 10L-8 18L10 8L36 14L44 30L19 42H-24Z',shade(8,42,'#aec8d4','#526585','#303451'),outline,4)
  line('M-39 25L-22 23L-8 18L-1 33L16 25L34 17','#9acfd1',3)
  star(-8,-19,10);star(25,-12,6);break
 case 'brassCharm':
  path('M-7 19L-19 46L0 41L17 47L7 19Z',shade(19,46,'#ffac66','#ef4231','#951d46'),outline,3)
  oval(0,-35,10,12,'',outline,8);oval(0,-35,10,12,'','#f35b42',4)
  dot(0,-6,33,shade(-39,27,'#ffed9b','#cb7e36','#8e4529'),k,4)
  dot(0,-6,26,shade(-32,20,'#834323','#dc9248'),'#ffe699',2.5)
  box(-10,-16,20,20,2,'#143832','#ffda7a',4)
  for(let i=0;i<4;i++)move(0,-6,i*tau/4,()=>line('M-5 -20H5M0 -20V-15','#ffdc7b',3))
  box(-9,21,18,10,4,'#f3503c',k,2);star(-22,-28,9);break
 case 'prismMap':
  path('M-44 -27L-14 -38L14 -28L43 -38V27L15 38L-14 28L-44 38Z',shade(-36,36,'#fff9c5','#f6d386','#c5783d'),outline,4)
  path('M-14 -36L14 -26V35L-14 26Z','#9a562655','')
  line('M-14 -35V26M14 -25V35','#fff0b4',3)
  line('M-32 16L-27 11M-21 7L-14 5M-7 7L0 11M8 12L15 9M21 5L24 -1','#a53837',4)
  gem(24,-13,11,violet);star(18,-19,7)
  path('M-39 -6L-30 -22L-22 -10L-16 -17L-9 -6Z','#53b48b','#236254',2)
  dot(-33,19,5,'#ed4338',k,2);break
 case 'shield':
 path('M0 -44L40 -28L35 12Q25 35 0 46Q-26 36 -35 12L-40 -28Z',g,k,3)
 path('M0 -34L30 -22L26 8Q18 27 0 36Q-18 25 -26 8L-30 -22Z',shade(-30,35,'#36f0bb','#007561','#004448'),'#fff9b8',2)
 path('M0 -31L27 -20L24 8L0 33Z','#13285655','')
 for(const i of [-1,1]){
  dot(i*33,-22,3,'#fff6aa',k,1)
  line(`M${i*23} -9L${i*18} 8L${i*9} 14`,'#fff9b8',2.3)
 }
 gem(0,-1,17,jade,'#ffe787');star(-7,-12,7);break
 case 'shovel':
 move(0,0,.72,()=>{box(-5,-27,10,49,3,shade(-24,20,...wood),outline)
 path('M-17 -42Q-18 -18 0 -20Q18 -18 17 -42Z',g,outline,4)
 path('M-9 -36L9 -36Q5 -23 -5 -28Z','#743321',outline,2)
 path('M-4 5L-22 13Q-23 37 0 51Q24 38 22 13L4 5Z',shade(10,46,'#fffce8','#c1dee5','#8492b4'),outline,4)
 path('M0 11V47Q17 36 19 15Z','#6383a2','');line('M-17 17Q-16 32 -5 40','#fff',3)
 box(-7,0,14,14,3,g,k,2)})
 break
 case 'fire':
 path('M0 45Q-54 40 -30 -16L-22 -1Q-4 -20 -9 -46Q17 -38 22 -8L30 -21Q51 30 0 45Z',shade(-44,42,...flame),'#7b2335',3)
 path('M0 38Q-32 26 -11 1L-8 12L4 -15Q33 20 0 38','#ffdf43','');path('M-2 35Q-15 27 -2 9Q-3 21 8 13Q18 32 -2 35Z','#fff9bd','')
 line('M-29 13L-25 24M-3 -36Q10 -24 10 -16','#ffeb9d',3);star(3,20,10)
 break
 case 'sun':
 for(let i=0;i<10;i++)move(0,0,tau*i/10,()=>path('M-10 -24L0 -46L10 -24',g,'#af5321',2))
 dot(0,0,29,grad(-9,-15,46,'#fffcdc','#fff269','#ff9d16'),'#ffeb78',3);path('M0 -22L5 -6L21 1L6 6L0 21L-6 5L-20 1L-5 -6Z',g,'#d67e1e',2)
 dot(0,0,7,'#fffec9');star(-12,-11,10);break
 case 'moon':
 path('M6 -45A44 44 0 1 0 43 11Q-12 28 6 -45Z',shade(-40,45,...ice),'#694b67')
 path('M-27 -23Q-21 30 28 21Q-20 61 -37 3Z','#3a4eac80','')
 line('M-8 -35Q-39 -26 -32 6M-32 11L-28 17','#efffff',3)
 gem(-12,22,9,gold);star(21,-17,21,'#fff29b');star(36,-37,7);break
 case 'book':
  // Twin page blocks curl away from a stitched spine and ribbon marker.
  for(const s of [-1,1])move(0,0,0,()=>{
   path('M-1 -22Q23 -38 45 -28V34Q19 27 -1 39Z',shade(-34,39,...jade),outline,3)
   path('M0 -26Q15 -39 40 -34L42 27Q20 20 0 33Z',shade(-34,27,'#fffef2','#ffedb1','#be8750'),k,2.6)
   path('M0 -26Q16 -42 36 -38L38 19Q21 14 0 28Z',shade(-36,26,'#fffdec','#ffeaae','#e7ab68'),k,2)
   for(const y of [-2,5,12])line(`M8 ${y}q13 -4 22 -2`,'#b27848',2.5)
   leaf(13,-10,20,.54,jade,k)
  },s,1)
  path('M7 4L16 2L18 45L11 39L6 46Z',shade(3,43,...flame),k,2)
  gem(0,-2,7,gold);star(-29,-30,7);break
 case 'bag':
  path('M-14 -17L-26 -40Q-12 -31 0 -44L26 -39L11 -17Q68 34 8 40Q-65 44 -14 -17Z',shade(-38,42,...wood),outline,3.5)
  line('M-9 -33L-4 -23M11 -34L6 -22M-18 -5Q-32 8 -28 20M12 31L25 24','#ffcf85',3)
  box(-17,-22,34,10,5,g,k)
  line('M14 -18Q42 -32 28 -8L18 1','#ffd661',4)
  dot(0,13,18,shade(-4,32,...gold),k,2);leaf(-7,24,26,.52,lime,k)
  gem(26,-1,6,jade);break
 case 'chest':
  path('M-41 -6V-21Q-40 -41 -17 -41H17Q41 -40 41 -21V-6Z',shade(-41,-3,...wood),outline,4)
  box(-41,-4,82,42,6,shade(-5,38,...wood),outline,4)
  line('M-38 -22H39M-37 14H38M-37 26H37','#763a33',3)
  line('M-30 -32Q-20 -39 9 -36M-8 18L11 18','#ffdc89',2.6)
  for(const s of [-1,1])move(0,0,0,()=>{
   path('M17 -39L27 -39L34 -26V37H24V-25Z',g,k,2.5)
   for(const y of [-19,16,30])dot(29,y,2.5,'#fff1a3',k,1)
  },s,1)
  box(-45,-9,90,13,4,g,k)
  path('M-14 -10L0 -17L15 -10L13 12L0 20L-13 12Z',shade(-17,20,...gold),k,2.8)
  dot(0,-1,5,outline);line('M0 0V10',outline,5)
  star(-26,-29,9);break
 case 'leaf':
  leaf(-22,35,87,.57,lime)
  line('M-34 42Q-14 28 1 6','#265538',5);line('M-34 41L-14 23','#eeffad',2)
  for(const [x,y,r] of [[-10,-16,8],[7,-18,4],[15,-2,6]]){
   dot(x+1,y+1,r,'#08533c9c')
   dot(x,y,r,grad(x-2,y-3,r*1.4,'white','#a9ffe5','#3bb78c'),'#357959',1)
  }
  break
 case 'frost':for(let i=0;i<6;i++)move(0,0,tau*i/6,()=>{
 line('M0 -5V-42M-11 -32L0 -20L11 -32','#3263a9',10)
 line('M0 -5V-42M-11 -32L0 -20L11 -32','#afffff',6)
 });gem(0,0,13,ice);break
 case 'bolt':
 path('M5 -45L-35 9H-8L-17 45L35 -15H10L28 -45Z',shade(-45,45,...violet),'#492b78',4);path('M7 -40L-26 4L-7 0L14 -40Z','#fcefff','')
 path('M-10 31L26 -10L4 -6Z','#6842c2','')
 line('M-31 -17L-15 -35M12 22L26 6','#ffd670',4)
 star(8,-30,9);break
 case 'skull':
 path('M-19 41V28C-52 20 -46 -40 0 -41Q41 -41 38 3Q36 23 19 28V41Z',shade(-38,37,'#fffee4','#e4d1a6','#bc865f'),outline,4)
 for(const i of [-1,1]){oval(i*16,2,12,10,outline,'',0,-i*.48);line('M'+i*7+' 41v-10',outline,4)}
 path('M-4 21L0 13L4 21Z',outline)
 line('M-25 -21Q-15 -33 -6 -33M7 29L16 27','#fff8cd',3)
 line('M11 -38L8 -27L16 -23L12 -15','#985e53',2.6)
 for(const s of [-1,1])dot(15*s,3,3,'#f85f56')
 break
 case 'swords':for(const i of [-1,1])move(0,0,i*.76,sword);break
 case 'star':
 path('M0 -46L14 -16L47 -12L23 11L28 44L0 28L-28 44L-23 11L-47 -12L-14 -16Z',g,k,3)
 for(let i=0;i<5;i++)move(0,1,i*tau/5,()=>{
  path('M0 -42L0 0L-11 -15Z','#fff9bd','')
  path('M0 -42L10 -15L0 0Z','#be581f66','')
 })
 dot(0,0,9,g,k,1.6);star(-5,-7,9);break
 case 'ragePotion':case 'potion':
  box(-13,-44,26,23,5,shade(-44,-24,...wood),k)
  oval(0,-42,12,4,'#facc8b',k,1.8)
  path('M-12 -19H12V-13C43 -1 40 43 6 44H-6C-41 43 -42 -1 -12 -13Z',shade(-19,42,'#fffbdc','#8bf4f8','#2a687c'),outline,3.5)
  path('M-27 6Q-15 1 2 7Q14 11 27 4Q34 41 2 39Q-31 40 -27 6Z',shade(3,41,...(key==='ragePotion'?flame:jade)),key==='ragePotion'?'#941e37':'#1a796d',2)
  line('M-25 5Q-5 -2 7 6T26 5M-21 -1L-16 -6M-24 16L-18 26','#fff',3)
  box(-19,-27,38,10,4,g,k)
  for(const [x,y,r] of [[-11,11,3],[15,29,3],[12,-3,5]])dot(x,y,r,'#fffbd9')
  if(key==='ragePotion')path('M2 4L-13 23H-3L-6 37L14 15H4L9 4Z','#fff6a2','#982931',2)
  else line('M-8 22H8M0 14V30','#fff7b4',6)
  break
 case 'crown':
 path('M-33 31L-43 -24L-18 -5L0 -39L19 -5L44 -24L33 31Z',g,k)
 path('M-34 -7L-19 5L0 -20L18 5L35 -8L30 15H-29Z',shade(-16,18,'#ff985b','#b43b32'),k,2)
 box(-35,18,70,16,6,g,k);gem(0,2,11,violet,k)
 for(const [x,y] of [[-42,-24],[0,-39],[42,-24],[-19,26],[19,26]])dot(x,y,5,g,k,1.8)
 line('M-27 22H9','#fff9c1',2);star(-13,-3,6);break
 case 'flag':
 line('M-24 -36V42',k,11);line('M-24 -36V42',g,7)
 path('M-22 -32Q-9 -45 13 -30Q26 -25 42 -32L33 11Q19 21 1 7Q-12 0 -22 9Z',shade(-40,14,'#ffb949','#ea5538','#b52d42'),k,3)
 line('M-15 -30Q-4 -34 12 -26T37 -26M-15 2Q-7 -4 6 2','#ffdb7f',2.6)
 path('M14 -25L23 -13L14 -3L6 -16Z',g,k,2)
 dot(-24,-39,6,g,k);gem(-24,38,6,jade);break
 case 'seed':leaf(-1,13,48,-.8);leaf(-1,8,53,.9)
 line('M0 32L0 4','#31643e',6);oval(0,32,40,11,shade(20,42,...wood),k)
 oval(0,27,14,13,shade(14,40,...gold),k,2.4)
 line('M-4 17L1 24L-2 33M1 24L9 21',k,2)
 for(const x of [-27,-19,24,30])dot(x,30+x%4,3,'#ffca69',k,1.6)
 star(19,-23,7);break
 }
}
const cache=new Map<IconName,HTMLCanvasElement>()
export function iconCanvas(name:IconName){
 let image=cache.get(name)
 if(!image){
  // Only the eight poster illustrations are enlarged on high-density screens.
  const scale=isFestivalAction(name)?2:1
  image=canvas(192*scale)
  const c=image.getContext('2d')!
  c.translate(image.width/2,image.height/2)
  c.scale(1.8*scale,1.8*scale)
  item(c,name)
  cache.set(name,image)
 }
 return image
}

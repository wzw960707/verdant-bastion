import {painter,type Ink} from '../paint'
import type {IconName} from './catalog'

// Festival assets are kept in this registry instead of falling back to the
// general-purpose item set. Each drawing has a silhouette, material pass,
// reflected highlight and a small thematic mark so it remains readable at
// 40px while still rewarding a larger view in the archive.
function festivalIcon(c:Ink,key:IconName){
 const p=painter(c),{path,line,oval,dot,box,move,star,glow,gem,leaf,shade,grad}=p
 const edge='#2b2038'
 const shadow=(color:string)=>{oval(0,35,36,8,'#10152c70');glow(0,2,48,color+'4d')}
 const shine=(x:number,y:number,r=4)=>{dot(x,y,r,'#fffde8');dot(x-1,y-1,r*.46,'#ffffff')}
 const ribbon=(color:string,accent:string)=>{box(-29,27,58,12,5,color,edge,2);line('M-21 27L-15 39M21 27L15 39',accent,2)}
 switch(key){
 case 'springLantern':
  shadow('#ff4b4f');line('M0 -47V-35', '#ffd965',4);oval(0,-45,9,4,'#ffe67e',edge,2)
  box(-26,-34,52,61,14,shade(-34,28,'#ff7054','#e52e42','#891e45'),edge,3.5)
  for(const x of [-17,0,17])line(`M${x} -25V19`,x===0?'#ffd45a':'#9f2242',3)
  path('M-19 -28Q0 -42 19 -28M-19 22Q0 35 19 22','#ffcc5c',edge,2.5)
  oval(0,0,8,18,'#ffef92','#8d2444',2);star(0,0,6,'#fffbd2');line('M0 27V44','#ffd567',3)
  ribbon('#d72743','#ffd66c');shine(-13,-17,3);return true
 case 'springFirecracker':
  shadow('#f13c46');line('M-29 -39Q-2 -5 27 31','#ffd75e',3)
  for(const [x,y,a] of [[-23,-24,-.55],[0,1,.12],[22,25,.65]] as const)move(x,y,a,()=>{
   box(-9,-19,18,38,4,shade(-18,19,'#ff8450','#ed2c3f','#8f2045'),edge,2.7)
   line('M-8 -12Q0 -7 8 -12M-8 13Q0 8 8 13','#ffd45c',2.5);oval(0,-19,8,3,'#ffe27a',edge,1.8);star(0,0,4,'#fff6bc')
  });star(37,30,8,'#fff083');star(-34,-37,5,'#ffbd45');ribbon('#a92240','#ffdc5c');return true
 case 'springLion':
  shadow('#41c6ae');path('M-39 -4Q-40 -31 -20 -40Q0 -54 20 -40Q41 -30 39 -4L31 30Q0 45 -31 30Z',shade(-45,35,'#fff4b0','#f19d35','#d73a47'),edge,3.5)
  path('M-30 -20Q-12 -43 0 -23Q13 -43 31 -20L25 2Q0 18 -25 2Z',shade(-31,14,'#ffdb67','#e2434b','#7f2649'),edge,2.5)
  oval(-14,-4,10,13,'#fff7c5',edge,2);oval(14,-4,10,13,'#fff7c5',edge,2);dot(-13,-2,5,'#1e2639');dot(13,-2,5,'#1e2639');shine(-15,-5,2);shine(11,-5,2)
  path('M-12 11Q0 3 12 11L7 20H-7Z','#2a2037',edge,2);gem(0,28,8,['#fffbd6','#42dcb9','#108c83']);star(-27,-26,5,'#fff3a2');star(27,-26,5,'#fff3a2');ribbon('#c52d48','#ffd35a');return true
 case 'dragonPouch':
  shadow('#2ebc9e');path('M0 -43L32 -14L24 28L0 45L-24 28L-32 -14Z',shade(-40,40,'#eaffc9','#26b89c','#075b70'),edge,3.5)
  path('M-23 -13Q0 -30 23 -13L15 21Q0 35 -15 21Z',shade(-20,24,'#fff6ad','#f2bf56','#bf633d'),edge,2.5)
  path('M-14 3Q0 -13 14 3Q0 19 -14 3Z','#e24745',edge,2);line('M-8 -1L0 -8L8 -1M0 -8V12','#fff2ab',2);line('M-14 27L-14 43M14 27L14 43','#ffd665',3)
  for(const x of [-14,14])star(x,47,4,'#fff18a');ribbon('#0c7180','#b9ffe0');return true
 case 'dragonMugwort':
  shadow('#6acb54');
  for(const [x,y,a,s] of [[-13,16,-.55,43],[0,5,0,52],[14,14,.55,43]] as const)move(x,y,a,()=>{leaf(0,0,s,0,['#efff9b','#69cb4d','#15745b'],'#19483d');line('M0 0L0 -47','#e9ffb0',2.2)})
  box(-31,20,62,15,7,shade(20,36,'#fff1b2','#d59448','#7e443d'),edge,2.5);line('M-20 21Q0 31 20 21','#fff0a0',2);line('M0 35V48','#e7bb58',3);star(-31,-29,5,'#f7ffb4');star(31,-24,4,'#f7ffb4');return true
 case 'dragonPaddle':
  shadow('#39d9c3');line('M-3 39L14 -22','#a75e37',12);line('M-3 39L14 -22','#f1b85c',7)
  move(12,-6,.16,()=>{path('M-13 7Q-17 -26 0 -43Q18 -26 13 7Q0 19 -13 7Z',shade(-40,11,'#c8fff0','#27bca8','#0c667a'),edge,3);path('M0 -35Q10 -22 0 -8Q-10 -22 0 -35Z','#ffe878',edge,2);gem(0,3,5,['#fff7a1','#5cf4c8','#12647a'])})
  oval(-13,30,14,5,'#50e8d2',edge,2);oval(18,36,24,5,'#75f3df',edge,2);shine(25,-26,3);ribbon('#126c82','#9ffff0');return true
 case 'moonCake':
  shadow('#ffd66f');oval(0,5,39,30,shade(-23,31,'#fff5b5','#e4a650','#9d522c'),edge,3.5);oval(0,0,31,20,'#ffd879','#b96836',2.2);path('M-20 0Q0 -14 20 0Q0 14 -20 0Z','#e9a647','#b56833',2);path('M-7 -9L0 0L7 -9L5 7L0 13L-5 7Z','#fff2a1','',0);for(const [x,y] of [[-23,-7],[23,-7],[-17,20],[17,20]] as const)star(x,y,4,'#fff4aa');shine(-12,-13,3);ribbon('#a75b35','#ffe59b');return true
 case 'moonBrew':
  shadow('#b39cff');box(-25,-28,50,57,11,shade(-28,30,'#fff7dd','#d2a25f','#82506d'),edge,3);box(-16,-40,32,16,5,'#e8bf74',edge,2.5);oval(0,-40,15,4,'#fff2a8',edge,1.8);path('M-20 -4Q0 -18 20 -4L13 22Q0 29 -13 22Z','#b781d4',edge,2);for(const [x,y] of [[-12,1],[5,7],[12,-7]] as const){star(x,y,5,'#fff3a4');dot(x+2,y-2,1.6,'#fff')};line('M-8 -31Q-4 -45 4 -50M4 -31Q10 -42 16 -48','#fff4b4',2.5);ribbon('#6d4e9f','#f3dd9f');return true
 case 'moonRabbit':
  shadow('#eee5a4');box(-29,-36,58,67,18,shade(-37,30,'#fffce2','#e9d58d','#9f7dc0'),edge,3);path('M-15 -9Q-27 -30 -16 -45Q-3 -31 0 -15Q6 -33 20 -45Q28 -28 13 -8L20 14Q0 30 -20 14Z',shade(-45,25,'#fffef1','#e7c7e9','#8e65b1'),edge,2.7);oval(0,11,20,12,'#d7b3e7',edge,2);dot(-7,7,3,'#36264b');dot(7,7,3,'#36264b');path('M-8 16Q0 21 8 16','#fff5c4',edge,1.7);star(0,-1,6,'#fff7ae');ribbon('#6c4b99','#fff0ac');return true
 case 'halloweenCandy':
  shadow('#ff9c42');box(-25,-27,50,60,9,shade(-28,35,'#f8d6ff','#b45be0','#4a2a68'),edge,3);oval(0,-27,23,7,'#ffc55a',edge,2);for(const x of [-14,0,14]){dot(x,2,9,['#ffcf4e','#6ee7dc','#ff6aa8'][Math.abs(x/14)],edge,2);line(`M${x-5} ${2}l-7 -5M${x+5} ${2}l7 -5`,'#fff4bf',2)};line('M-12 -38Q-6 -57 2 -43M2 -43Q12 -59 17 -38','#ffd55f',2.5);star(19,-14,6,'#fff18b');ribbon('#57306b','#ffa64d');return true
 case 'halloweenCape':
  shadow('#c46df0');path('M0 -42L26 -22L39 28Q19 37 0 24Q-19 37 -39 28L-26 -22Z',shade(-38,31,'#713d9e','#2e1b52','#171731'),edge,3.5);path('M0 -33L11 -20L0 18L-11 -20Z',shade(-30,20,'#ff7bb1','#cf355d','#7a224b'),edge,2.2);line('M-25 -17Q0 -3 25 -17','#f6c9ff',2.5);dot(0,-19,10,'#ffce55',edge,2.5);path('M-7 -19L0 -25L7 -19L0 -13Z','#8c47bb',edge,1.6);star(-27,22,5,'#ffe477');star(27,22,5,'#ffe477');ribbon('#251a4b','#f2a0ff');return true
 case 'halloweenPumpkin':
  shadow('#ff9634');for(const x of [-22,-11,0,11,22])oval(x,3,17,30,shade(-28,31,'#ffd454','#f2782c','#a42d40'),edge,2.6);box(-8,-37,16,16,4,'#71883e',edge,2);path('M-20 0L-9 -6L-4 2L0 -7L6 2L18 -3L12 16Q0 25 -12 16Z','#281b36',edge,2);glow(0,8,18,'#ffd34c70');star(-30,-26,5,'#fff09b');star(29,-22,7,'#fff09b');ribbon('#9c2f3b','#ffbe4b');return true
 case 'iceCocoa':
  shadow('#7bdcf4');box(-29,-18,58,43,10,shade(-18,29,'#f2ffff','#a6d9ec','#5978b2'),edge,3);oval(0,-18,28,9,'#6d3c4b',edge,2);for(const x of [-11,0,11])oval(x,-20,7,5,'#fff7d8','#dbb4b5',1.5);line('M-16 -28Q-24 -38 -13 -45M0 -29Q-7 -44 4 -50M14 -28Q10 -39 20 -46','#d8ffff',3);box(-39,-7,12,25,5,'#b8e7f2',edge,3);star(21,14,6,'#fff4bd');ribbon('#4a639d','#c9ffff');return true
 case 'iceStamp':
  shadow('#87e4ff');box(-34,-29,68,58,4,shade(-28,28,'#f5ffff','#a8eaff','#4f7cc7'),edge,3);for(const x of [-27,-17,-7,3,13,23]){dot(x,-29,3,'#203d77');dot(x,29,3,'#203d77')};path('M0 -20L6 -6L20 0L6 6L0 20L-6 6L-20 0L-6 -6Z','#e7ffff','#4a6da9',2.4);line('M0 -14V14M-14 0H14M-10 -10L10 10M10 -10L-10 10','#72dfff',2);gem(0,0,6,['#fff','#b8f7ff','#3e71d2']);ribbon('#355898','#d9ffff');return true
 case 'iceCoal':
  shadow('#ff9a38');box(-26,-8,52,39,10,shade(-8,30,'#eafcff','#8aa9cf','#344573'),edge,3);box(-31,-26,62,15,6,'#6b84ac',edge,3);for(const [x,y] of [[-15,7],[0,1],[15,8]] as const){dot(x,y,10,grad(x,y,15,'#fff8a5','#ffb331','#e85525'),edge,2);star(x,y,5,'#fffbc3')};line('M-14 -30Q-5 -45 0 -32M6 -29Q14 -43 18 -31','#dfffff',2.5);ribbon('#2c3c6f','#ffce68');return true
 case 'poolJuice':
  shadow('#51e4d2');box(-22,-26,44,55,8,shade(-28,28,'#d8ffff','#6ed7de','#e56f9d'),edge,3);oval(0,-27,21,7,'#fff8d0',edge,2);path('M-18 -16Q0 -28 18 -16L12 17Q0 25 -12 17Z','#ff8f67',edge,2);line('M7 -25L22 -48','#f6e27c',4);line('M-10 -31L-24 -43','#f6e27c',3);oval(8,-41,8,4,'#ffdf61',edge,1.8);path('M-8 -9Q0 -19 8 -9','#fff4a0','',0);star(-14,7,5,'#fff7be');ribbon('#1d7897','#a4fff1');return true
 case 'poolFloat':
  shadow('#ff9ad5');oval(0,0,41,32,'#ff7ec0',edge,4);oval(0,0,23,16,'#65dbe4',edge,3);path('M-36 -8Q-15 -34 2 -29L-4 -17Q-21 -20 -30 -2Z','#ffdf72','#9b416d',2);path('M25 16Q39 4 33 -12L23 -7Q27 5 17 12Z','#73eff0','#1b7194',2);star(-15,-16,6,'#fff6b7');line('M-22 30Q0 44 22 30','#e7ffff',2.5);ribbon('#1d769a','#b2fff5');return true
 case 'poolWatergun':
  shadow('#4cd9ed');move(-5,5,-.2,()=>{box(-29,-15,48,25,8,shade(-14,14,'#f5ffff','#54d7e5','#2875b6'),edge,3);box(10,-7,24,10,4,'#ffcf72',edge,2);box(-15,-26,16,13,4,'#ff8bb7',edge,2);line('M-5 -2L8 -2','#fff',2)});line('M23 1Q41 7 49 -8','#a5ffff',7);line('M26 1Q42 5 48 -7','#fff',2.5);dot(-29,0,7,'#ffe072',edge,2);star(35,-18,5,'#fff8b4');ribbon('#236a9d','#b0ffff');return true
 case 'fireflyBottle':
  shadow('#8df1d4');box(-22,-28,44,63,10,shade(-29,35,'#effff1','#7ad8b9','#347eb0'),edge,3);box(-14,-42,28,15,4,'#5aa896',edge,2.5);oval(0,-42,13,4,'#d7ffbc',edge,1.8);for(const [x,y] of [[-10,4],[8,-3],[1,18]] as const){glow(x,y,10,'#dcff65b8');dot(x,y,3,'#fff37f',edge,1.5);line(`M${x-7} ${y-4}Q${x-14} ${y-10} ${x-17} ${y-4}M${x+7} ${y-4}Q${x+14} ${y-10} ${x+17} ${y-4}`,'#d0fff1',1.5)};line('M-12 -22Q-19 -4 -10 12M12 -22Q19 -4 10 12','#dfffff',2);star(27,-24,6,'#fff8a8');ribbon('#2a6688','#d8ffb8');return true
 case 'fireflyCompass':
  shadow('#9d88ff');dot(0,0,36,shade(-34,36,'#fff5ce','#81e3d4','#3b579d'),edge,3.5);dot(0,0,28,'#18214d','#aefbea',2);for(let i=0;i<8;i++)move(0,0,i*Math.PI/4,()=>line('M0 -22V-27','#8cf4df',2));path('M0 -22L7 5L0 23L-7 5Z','#ffec77',edge,2);path('M0 -22L-7 5L0 23L7 5Z','#9c7cff',edge,2);gem(0,2,6,['#fffbd2','#78f6d5','#354ba7']);star(-20,-22,5,'#fff7a7');ribbon('#26305f','#bafff1');return true
 case 'fireflyCrane':
  shadow('#b192ff');path('M-40 -2L-10 -10L10 -39L19 -9L43 1L18 9L8 38L-3 13L-35 27L-20 6Z',shade(-38,35,'#fff6ff','#b89af0','#5545a9'),edge,3);path('M-8 -8L17 -9L5 9L-3 29L-9 10L-30 23L-16 3Z','#e8d9ff','#51469e',2);line('M-20 4L14 -5M-4 12L16 1','#fff9d7',2);for(const [x,y] of [[-23,-17],[25,-16],[27,19]] as const)star(x,y,5,'#e5ff99');ribbon('#3e337f','#d7ffb2');return true
 case 'harvestBasket':
  shadow('#f0b343');path('M-35 -12Q-31 -37 0 -37Q31 -37 35 -12L27 34Q0 47 -27 34Z',shade(-35,36,'#ffecab','#c77c35','#75402e'),edge,3.5);path('M-29 -18Q0 -45 29 -18M-23 -24Q0 -47 23 -24','#e9aa4a',edge,3);for(const [x,y,r,col] of [[-16,4,12,'#de5141'],[0,-5,13,'#f0bf39'],[16,7,11,'#78a94c']] as const)dot(x,y,r,col,edge,2);line('M-26 20Q0 29 26 20M-22 29Q0 37 22 29','#ffd56d',2.4);star(-23,-31,5,'#fff6a8');ribbon('#6e3a32','#ffe07a');return true
 case 'harvestHoney':
  shadow('#f2a83c');box(-25,-27,50,57,10,shade(-28,30,'#fff4a9','#eab34a','#9c542e'),edge,3);oval(0,-27,23,7,'#ffe477',edge,2);for(const y of [-8,5,18])line(`M-21 ${y}Q0 ${y+8} 21 ${y}`,'#9f592f',4);dot(0,-2,7,'#ffec82',edge,2);path('M-17 -8Q-26 -19 -35 -10Q-27 -1 -17 -4M17 -8Q26 -19 35 -10Q27 -1 17 -4','#ffd84f',edge,2);line('M-12 -35Q-5 -46 0 -35M4 -35Q11 -46 16 -35','#f4ca65',2);star(22,17,5,'#fff3a5');ribbon('#8a4e2f','#ffe47b');return true
 case 'harvestStraw':
  shadow('#eab64d');for(const [x,a] of [[-15,-.32],[0,0],[15,.32]] as const)move(x,0,a,()=>{line('M0 38L0 -37','#d39542',5);for(const y of [-25,-9,7])path('M0 '+y+'Q-13 '+(y+4)+' -17 '+(y+15)+'Q-5 '+(y+12)+' 0 '+(y+5)+'Z','#f1c55d','#8c542f',1.7)});box(-28,22,56,13,5,'#a95c32',edge,2.5);line('M-20 23Q0 31 20 23','#ffe58c',2);star(-29,-27,5,'#fff4a4');ribbon('#75432f','#ffe18a');return true
 default: break
 }
 return false
}

function festivalCurrency(c:Ink,key:IconName){
 const p=painter(c),{path,line,dot,star,glow,shade}=p
 const edge='#272139'
 const config:Record<string,[string,string,string,string]>={
  springCurrency:['#fff5bd','#f1b443','#a93640','福'],dragonCurrency:['#d8fff2','#43c8b1','#14647e','潮'],moonCurrency:['#fff8bf','#c5a9ef','#664b9c','桂'],halloweenCurrency:['#fff2a7','#e47a3b','#5a327a','糖'],iceCurrency:['#f4ffff','#91dff5','#3b5ca4','霜'],poolCurrency:['#eaffff','#59d9e5','#2571a2','浪'],fireflyCurrency:['#efffc1','#9a86ff','#3c3d91','星'],harvestCurrency:['#fff2a5','#e3ac3a','#86472f','穗']
 }
 const v=config[key]
 if(!v)return false
 glow(0,0,48,v[1]+'70');dot(0,0,39,shade(-38,38,v[0],v[1],v[2]),edge,4);dot(0,0,30,'',v[0],2.3)
 path('M-20 -4Q0 -22 20 -4Q0 18 -20 -4Z',v[0],edge,2);c.fillStyle=v[2];c.font='900 18px serif';c.textAlign='center';c.textBaseline='middle';c.fillText(v[3],0,1)
 for(const [x,y] of [[-23,-19],[23,-19],[-24,21],[24,21]] as const)star(x,y,4,v[0]);line('M-27 0H27',v[0]+'a6',1.4);return true
}

function festivalBadge(c:Ink,key:IconName){
 const p=painter(c),{path,line,oval,dot,box,star,glow,shade,move}=p
 const edge='#241d36'
 const config:Record<string,[string,string,string,string]>={
  springBadge:['#fff6ad','#eb4d42','#862943','年'],dragonBadge:['#d9fff2','#39c8ad','#155777','龙'],moonBadge:['#fff4b0','#c09de8','#5e438c','兔'],halloweenBadge:['#ffe9a4','#d76b3d','#4c2e71','巫'],iceBadge:['#f2ffff','#7dd8f2','#3a5599','霜'],poolBadge:['#efffff','#63dce4','#d95c9d','浪'],fireflyBadge:['#f5ffc4','#9d8bff','#3f3a91','星'],harvestBadge:['#fff3ad','#e8ad38','#80432e','收']
 }
 const v=config[key]
 if(!v)return false
 glow(0,-4,47,v[1]+'65');path('M-35 -29L0 -44L35 -29L30 19Q0 44 -30 19Z',shade(-42,38,v[0],v[1],v[2]),edge,4);path('M-27 -23L0 -34L27 -23L23 15Q0 33 -23 15Z','',v[0],2.2)
 if(key==='springBadge'){path('M-20 -3L-7 -15L0 -4L8 -16L21 -3L10 9L0 3L-10 10Z',v[0],edge,2);star(0,-1,5,'#fff')}
 else if(key==='dragonBadge'){path('M-22 5Q-8 -18 0 -4Q9 -20 22 5Q0 18 -22 5Z',v[0],edge,2);line('M-14 4Q0 10 14 4','#2c8a7c',2)}
 else if(key==='moonBadge'){path('M-2 -19A20 20 0 1 0 17 10Q-10 14 -2 -19Z',v[0],edge,2);star(15,-9,4,'#fff')}
 else if(key==='halloweenBadge'){path('M-20 0L-9 -7L0 0L10 -8L20 0L12 13L-12 13Z',v[0],edge,2);dot(-7,4,3,edge);dot(7,4,3,edge)}
 else if(key==='iceBadge'){for(let i=0;i<6;i++)move(0,0,i*Math.PI/3,()=>line('M0 0V-21M-5 -15L0 -10L5 -15',v[0],2))}
 else if(key==='poolBadge'){oval(0,0,21,14,'',v[0],4);path('M-20 -2Q0 -19 20 -2Q0 15 -20 -2Z',v[0],edge,2);star(0,-1,4,'#fff')}
 else if(key==='fireflyBadge'){path('M0 -22L7 -6L23 0L7 7L0 23L-7 7L-23 0L-7 -6Z',v[0],edge,2);dot(0,0,4,v[1])}
 else {path('M-23 12L-16 -7L-7 2L0 -19L7 2L16 -7L23 12Q0 23 -23 12Z',v[0],edge,2);line('M-12 13Q0 17 12 13',v[2],2)}
 box(-27,31,54,11,4,v[2],edge,2);line('M-13 31V43M13 31V43',v[0],2);star(-25,-30,4,v[0]);star(25,-30,4,v[0]);return true
}

export function drawFestivalIcon(c:Ink,key:IconName){
 if(festivalIcon(c,key))return true
 if(festivalCurrency(c,key))return true
 return festivalBadge(c,key)
}

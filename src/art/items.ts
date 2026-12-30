import {flame,gold,ice,jade,lime,outline,painter,tau,violet,wood,type Ink,canvas} from './paint'
export const icons=['dew','coin','crystal','heart','tower','shield','meteor','evolution','shovel','sun','moon','book','chest','fire','leaf','frost','bolt','skull','swords','star','potion','bag','flag','crown','seed','lantern','rice','mooncake','pumpkin','cocoa','float','firefly','grain','mask','boat','ticket','wind','rock','ruins','gate','bog',
 'springLantern','springFirecracker','springLion','dragonPouch','dragonMugwort','dragonPaddle','moonCake','moonBrew','moonRabbit','halloweenCandy','halloweenCape','halloweenPumpkin','iceCocoa','iceStamp','iceCoal','poolJuice','poolFloat','poolWatergun','fireflyBottle','fireflyCompass','fireflyCrane','harvestBasket','harvestHoney','harvestStraw',
 'springCurrency','dragonCurrency','moonCurrency','halloweenCurrency','iceCurrency','poolCurrency','fireflyCurrency','harvestCurrency','springBadge','dragonBadge','moonBadge','halloweenBadge','iceBadge','poolBadge','fireflyBadge','harvestBadge',
 'dewSpring','ragePotion','iceScroll','elementSeal'] as const
export type IconName=typeof icons[number]
export const elementIcons:IconName[]=['leaf','dew','fire','frost','bolt']
export const festivalItemIcons:readonly (readonly [IconName,IconName,IconName])[]=[
 ['springLantern','springFirecracker','springLion'],
 ['dragonPouch','dragonMugwort','dragonPaddle'],
 ['moonCake','moonBrew','moonRabbit'],
 ['halloweenCandy','halloweenCape','halloweenPumpkin'],
 ['iceCocoa','iceStamp','iceCoal'],
 ['poolJuice','poolFloat','poolWatergun'],
 ['fireflyBottle','fireflyCompass','fireflyCrane'],
 ['harvestBasket','harvestHoney','harvestStraw']
]
export const eventItemIcons:IconName[]=festivalItemIcons.map(([primary])=>primary)
export const eventCurrencyIcons:IconName[]=['springCurrency','dragonCurrency','moonCurrency','halloweenCurrency','iceCurrency','poolCurrency','fireflyCurrency','harvestCurrency']
export const eventBadgeIcons:IconName[]=['springBadge','dragonBadge','moonBadge','halloweenBadge','iceBadge','poolBadge','fireflyBadge','harvestBadge']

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

function drawFestivalIcon(c:Ink,key:IconName){
 if(festivalIcon(c,key))return true
 if(festivalCurrency(c,key))return true
 return festivalBadge(c,key)
}

function meteor(c:Ink){
 const {path,line,dot,glow,star,move,shade,grad}=painter(c)
 const rim='#491d40'
 glow(0,0,53,'#ff774da6')
 // The gaps between the three ribbons keep the direction clear at toolbar size.
 path('M-39 -4Q-23 -27 8 -41L1 -27Q22 -41 47 -48Q42 -25 26 -3L43 -12Q34 14 8 35Z',
  shade(-46,23,'#ffb560','#ff5248','#cd2051','#741c4d'),rim,4)
 path('M-38 -2Q-28 -19 1 -34L-8 -19Q14 -37 44 -45Q32 -17 12 4L35 -6Q24 13 4 28Z',
  shade(-42,21,'#fff8ad','#ffbd38','#ff6b16','#f52720'),'')
 path('M-28 -5Q-15 -12 -11 -18L-14 -8Q8 -26 36 -38Q20 -14 1 1L18 -4L-2 18Z',
  shade(-30,9,'#fffde0','#fff570','#ffb529'),'')
 line('M-32 -12Q-19 -25 -1 -34M12 -29Q26 -38 42 -45M16 20L34 0','#fff4b2',2)
 for(const [x,y,r] of [[-35,-25,7],[27,27,8]]){
  move(x,y,0,()=>{
   path('M-3 -2L17 -16L3 3Z',shade(-16,3,'#ff784300','#ffad48','#ffffb7'),'')
   glow(0,0,r*1.7,'#ff9448ba');star(0,0,r,'#fff7ad')
  })
 }
 // Dark lip, molten rim and a cut gold star with alternating facets.
 move(-14,13,.19,()=>{
  dot(0,1,31,shade(-27,30,'#ff9233','#ff5229','#b41747'),rim,3.5)
  dot(0,0,27,grad(-6,-10,40,'#fffead','#ffb51d','#f04716','#af1542'),'#fff488',2.5)
  line('M-28 1Q-27 19 -10 26M15 24L21 19','#ffcf53',2.5)
  const core='M0 -24L7 -9L23 -7L11 5L14 21L0 13L-15 21L-12 5L-24 -7L-7 -9Z'
  path(core,shade(-23,21,'#fffef8','#fff790','#ffbe28'),'#b63915',3.5)
  path('M0 0L0 -24L7 -9ZM0 0L23 -7L11 5ZM0 0L14 21L0 13ZM0 0L-15 21L-12 5ZM0 0L-24 -7L-7 -9Z',
   shade(-19,20,'#fff478','#ffbf16','#f77b0a'),'')
  line(core,'#ffffcc',1.9)
  glow(-4,-4,16,'#ffffe5df');star(-4,-4,11,'#fff')
 })
 star(-38,9,8);star(5,35,5,'#fffbc6');star(-9,-42,4,'#fff5b1');dot(36,15,2.2,'#ffe87a')
}

function evolution(c:Ink){
 const {path,line,move,shade,grad,glow,star,dot}=painter(c)
 const edge='#102d3b',bronze='#844421'
 glow(0,0,53,'#47ffdcc9')
 // A pair of unfurling leaves cradles the ascending crystal.
 for(const side of [-1,1])move(0,0,0,()=>{
  path('M3 26Q18 8 46 10Q40 36 10 39Z',shade(9,38,'#daff6b','#42d16a','#008676'),edge,3.5)
  path('M6 33Q24 14 42 14Q27 20 23 33Z','#118b69','')
  line('M13 31L39 15','#dfff92',2.2)
  path('M6 25Q3 -3 22 -8Q39 -14 45 -23Q50 16 11 28Z',
   shade(-22,26,'#fcffac','#b5f946','#2bd681','#008585'),edge,3.5)
  path('M10 23Q35 0 43 -16Q44 11 10 23Z',shade(-13,23,'#aee92c','#16b35a','#057c79'),'')
  line('M11 21Q34 2 42 -15M28 4L29 -6M23 10L36 7','#f5ffb0',2.3)
  line('M22 -5Q34 -9 42 -17','#fffed3',2)
 },side,1)
 const arrow='M0 -47L29 -15L12 -19L12 2L0 18L-12 2L-12 -19L-29 -15Z'
 path(arrow,shade(-46,18,'#fffbd3','#ffd94b','#f58d23','#9f4a38'),edge,4.5)
 line('M-27 -16L0 -45L27 -16M-10 -18V0','#fff8ae',2.5)
 path('M0 -39L19 -20L7 -24V0L0 9L-7 0V-24L-19 -20Z',
  grad(-5,-24,28,'#f8fff5','#64ffec','#18cba9','#076686'),bronze,2)
 path('M0 -38L0 8L7 0V-24L19 -20Z',shade(-38,6,'#ccffcd','#19cec3','#136ba2'),'')
 line('M-15 -22L0 -37V3','#faffdf',2.3)
 path('M-29 27L0 12L29 27L23 39L0 30L-23 39Z',
  shade(12,39,'#fffcd1','#ffdf62','#cb6b22'),edge,3.6)
 line('M-25 28L0 16L25 28','#ffffc3',2.6)
 path('M0 5L17 23L0 47L-17 23Z',shade(6,45,...gold),bronze,2.8)
 path('M0 11L12 23L0 40L-12 23Z',shade(12,39,'#c7fffc','#13ffc4','#009b8c'),'#206878',2)
 path('M0 12L-11 23L0 27L11 23Z','#9dffef','')
 path('M0 12L11 23L0 39L3 24Z','#00bcac','')
 line('M-10 23L0 13L3 24L0 37','#f1ffde',1.6)
 glow(-5,19,14,'#fffda884');star(-6,19,9,'#fff')
 star(-28,-32,9,'#fff292');star(29,-33,7,'#fffece');dot(20,-40,2,'#acffef')
}

export function item(c:Ink,key:IconName){
 if(key==='meteor')return meteor(c)
 if(key==='evolution')return evolution(c)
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
 if(!image){image=canvas(192);const c=image.getContext('2d')!;c.translate(96,96);c.scale(1.8,1.8);item(c,name);cache.set(name,image)}
 return image
}


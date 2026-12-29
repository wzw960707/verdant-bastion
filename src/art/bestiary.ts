import {painter,tau,gold,wood,type Ink} from './paint'

const ink='#20182e',fur=['#9978cd','#644699','#412763','#281940']
const bone=['#fffad9','#f5c8a4','#934c66']
const alloy=['#fff8d2','#d48857','#863d52','#452347']

// Each caster reads from its silhouette at field scale. The eye slit and
// clasp are the only outfit parts shared by all four orders.
export function caster(c:Ink,f:number,pal:string[],pose:number,w:number){
 const {move,oval,dot,path,line,gem,shade,grad,star}=painter(c)
 const mask=f===9,tide=f===11,clock=f===15
 const trim=mask?bone:clock?alloy:pal
 if(tide){
  for(const s of [-1,1])move(80+s*39,86,.08*w*s,()=>{
   path('M-6 -2Q6 -31 34 -47L27 -25L34 -29Q38 -7 12 10L24 29L-2 18Z',shade(-46,25,...pal),ink,3)
   line('M3 1L25 -34M6 4L28 -18M5 10L14 21','#fdfab1',2.5)
  },s,1)
 }else if(clock){
  move(80,72,w*.12,()=>{
   for(let i=0;i<12;i++)move(0,0,i*tau/12,()=>{
    path('M-9 -45L-8 -61H8L10 -46Z',shade(-61,-43,...alloy),ink,3)
    line('M-5 -57H3','#fff7bb',2)
   })
   dot(0,0,51,shade(-52,51,...alloy),ink,3.5)
   dot(0,0,42,'#40264b',gold[1],3)
  })
 }
 path('M43 83L104 74L119 109L133 136L107 132L79 147L55 133L21 140Z',shade(70,146,...fur),ink,4)
 for(const s of [-1,1])move(78,97,s*.06*w,()=>{
  path('M0 8L24 -4L39 33L17 29L0 43Z',shade(-4,42,...trim),ink,2.7)
  path('M7 17L21 5L30 27L17 20L7 32Z','#271a4e','')
  line('M4 36L17 24L32 30',trim[0],2.3)
 },s,1)
 if(!clock){
  path('M27 91Q10 49 70 21C122 25 136 76 112 95L83 115L47 108Z',grad(57,35,82,...fur),ink,4)
  path('M33 85Q26 66 51 59L85 46Q113 55 106 84L90 100L49 101Z',shade(48,101,'#0c1226','#20162f','#4e2143'),ink,3)
  line('M29 64Q42 45 56 46M32 91L46 103','#bf95eb',3)
 }
 if(mask){
  for(const s of [-1,1])move(68+35*s,56,s*.18,()=>{
   path('M-5 3C20 0 29 -28 20 -43Q18 -27 4 -25L6 -33L-10 -25L-15 2Z',shade(-42,0,...pal),ink,3.5)
   line('M-2 -5L15 -22','#fff0ad',3)
  },s,1)
  path('M26 45L63 57L103 41L102 78Q97 106 66 117Q30 102 26 75Z',shade(44,114,...bone),ink,3.6)
  for(const s of [-1,1])move(65,80,0,()=>{
   path('M5 8L28 -4L26 5L17 10L24 13L9 25L14 13Z','#b02c49','')
   line('M14 -20L30 -29L28 -20','#a03a45',3)
  },s,1)
  gem(65,51,10,pal)
 }else if(clock){
  dot(78,71,42,shade(30,112,...bone),ink,3)
  for(let i=0;i<12;i++)move(78,71,i*tau/12,()=>line('M0 -36V-31','#712f4d',3))
  line('M58 52L78 71L94 42',ink,5)
  dot(78,71,6,pal[1],ink,2)
  move(79,93,Math.sin(w*.66)*.45+pose*.27,()=>{
   line('M0 0V32',ink,8);line('M0 0V32','#ffe5a3',4)
   dot(0,36,15,shade(22,50,...alloy),ink,3)
   gem(0,36,9,pal)
  })
 }else if(tide){
  path('M29 58C14 7 90 2 96 36C104 61 63 64 60 40C54 24 85 24 80 40Q70 31 70 40Q79 51 86 40Q87 21 61 23Q37 26 50 58Z',shade(9,63,...pal),ink,3)
  line('M32 42Q27 22 52 17M61 17L78 20','#fff6d6',3)
  for(let i=0;i<3;i++)oval(29+i*7,92+i*4,5,8,shade(83,102,...pal),ink,2,.5)
  gem(69,102,9,pal)
 }else{
  path('M19 54Q34 42 44 39L59 9L93 16L75 21L105 41L126 45L106 60Q55 48 18 67Z',shade(8,66,...fur),ink,3.7)
  path('M43 40L49 29Q70 38 91 30L104 41L70 47Z',shade(29,46,...pal),ink,2)
  line('M27 55Q63 42 97 52M56 25L62 14L74 16','#f6c7ff',2)
  gem(62,45,10,pal);star(90,40,5)
 }
 for(const s of [-1,1])move((clock?76:64)+18*s,clock?80:73,-s*.17,()=>{
  path('M-12 -3L12 -9L7 6L-6 8Z',shade(-9,9,'#ffe9a6','#ff565b','#bd1262'),ink,3)
  line('M-8 0L6 -4','#fffab7',2.3)
 },s,1)
 if(!clock)gem(76,123,9,pal)
 // The ranged caster draws a crossbow. The healer carries a lantern,
 // the summoner a forked conch and the automaton a winding key.
 move(117-7*pose,88-8*pose,.08-.28*pose,()=>{
  if(f===4){
   path('M-4 -42Q32 -19 12 1Q31 22 -6 47Q11 15 2 1Z',shade(-44,43,...pal),ink,3)
   line('M-3 -40L-26 0L-5 43','#fff9cc',2)
   line('M-62 0H14',ink,9);line('M-61 0H15',wood[1],4)
   path('M-70 0L-51 -9L-55 0L-51 10Z',shade(-10,10,...pal),ink,2)
  }else{
   line('M0 -37V49',ink,9);line('M0 -37V49',wood[1],4)
   if(mask){
    path('M-18 -48L0 -65L18 -48L10 -23L0 -16L-10 -23Z',shade(-62,-16,...pal),ink,3)
    line('M-10 -40H10M0 -50V-30','#fff6c4',6)
    line('M-15 -24H14M-18 -51H16','#ffcc6f',4)
   }else if(tide){
    path('M0 -18L-19 -44L-12 -64L-6 -43L0 -47L7 -70L14 -46L24 -60L21 -37Z',shade(-68,-16,...gold),ink,3)
    gem(1,-36,9,pal)
   }else{
    for(const s of [-1,1])oval(s*10,-28,11,10,'',ink,9)
    for(const s of [-1,1])oval(s*10,-28,11,10,'',gold[1],4)
    line('M0 -20V-12H9V-6',gold[1],5)
   }
  }
  oval(0,11,12,10,shade(1,24,...fur),ink,3)
  line('M-7 9L-2 5','#dbbbff',2.4)
 })
}

// Jointed wings and the segmented scorpion tail need space beyond the head.
export function appendages(c:Ink,f:number,pal:string[],p:number,w:number){
 const {move,path,line,gem,oval,shade,dot}=painter(c)
 if(f===3||f===14){
  for(const s of [-1,1])move(79+s*24,94,s*(.12*w-.12*p),()=>{
   if(f===3){
    path('M-4 4C-3 -43 22 -58 47 -62Q31 -34 48 -20Q30 -20 34 4Q13 -7 9 18Z',shade(-60,17,...fur),ink,3.7)
    path('M3 -8Q9 -39 35 -53Q24 -33 39 -25Q22 -24 28 -5Q15 -12 12 3Z',shade(-51,5,...pal),ink,2)
    line('M7 1L17 -34L31 -47M17 -34L30 -23M17 -34L23 -10','#411f51',2.6)
    line('M4 -22Q10 -43 36 -55','#f2bcff',2.5)
   }else{
    path('M0 16Q32 -13 42 23Q44 48 20 45Q3 42 0 16Z',shade(0,48,...fur),ink,3)
    path('M4 10C-6 -21 10 -60 41 -69C56 -46 51 -10 29 -3L39 3Q28 20 4 10Z',shade(-67,15,...pal),ink,3.6)
    path('M12 -5Q12 -37 39 -54L32 -25L42 -30L33 -14Z',shade(-50,-5,...fur),ink,1.5)
    gem(25,-28,10,pal)
    for(const [x,y] of [[17,26],[29,19],[36,-4]])dot(x,y,4,pal[0],ink,1.8)
   }
  },s,1)
 }
 if(f===7){
  for(let i=0;i<6;i++){
   const a=i*.47-.6
   move(108+31*Math.cos(a),68-39*Math.sin(a)+w*i*.9,a,()=>{
    oval(0,0,14-i*.7,13-i*.4,shade(-14,12,...fur),ink,3)
    line('M-5 -6L1 -9L6 -5',pal[1],3)
   })
  }
  move(103,28+4*w,p*.35,()=>{
   path('M18 -1Q4 -21 -21 -10Q-39 -8 -35 17L-16 5L-9 11L7 8Z',shade(-18,14,...pal),ink,3)
   line('M-25 0Q-12 -12 3 -7','#fff3d9',3)
  })
 }
 if(f===7||f===12)for(const s of [-1,1])for(let i=0;i<3;i++)move(78+s*26,88+13*i,s*(i*.18-.3+w*.07),()=>{
  path('M0 3L27 -19L42 -9L46 27L34 13L27 -3L2 17Z',shade(-18,22,...fur),ink,3)
  line('M8 2L27 -14L38 -8',pal[1],3)
  dot(29,-10,4,pal[0],ink,2)
 },s,1)
}

export function swarmFace(c:Ink,f:number,pal:string[],p:number,w:number){
 const {move,path,line,gem,oval,shade,grad,dot}=painter(c)
 if(f===6){
  // Translucent spore sacs reveal a pair of small embryos inside the shell.
  for(const s of [-1,1])move(77+s*24,50, s*(.28+.07*w),()=>{
   oval(0,0,22,27,grad(-6,-9,37,'#fffdcb',pal[1],pal[2],'#2b1943'),ink,3.4)
   path('M-12 4Q-7 -15 5 -9Q17 -6 10 5Q4 12 -2 3L3 13Q-12 15 -12 4Z','#391947bb','')
   dot(2,-4,3,'#ff787c');oval(-9,-16,6,3,'white','',1,-.46)
  })
  for(let i=0;i<5;i++){
   const x=98+i*6,y=66+i*10
   dot(x,y,3+i%3,shade(y-4,y+3,'#fff','#ffedbb70'),ink,1)
  }
  line('M41 121Q70 143 106 122',pal[0],3)
 }else if(f===8){
  path('M30 105Q74 117 112 97L145 79L137 100L151 110L107 127L56 126Z',shade(85,123,'#ffc28f','#ef4d42','#8e1f4e'),ink,3)
  line('M50 114Q95 128 137 94','#ffe1a1',3)
  path('M100 112L118 104L112 124L99 130L89 121Z',shade(103,129,...gold),ink,2)
  gem(104,118,6,pal)
 }else if(f===12){
  for(let i=0;i<4;i++){
   const x=39+i*19,y=i===1||i===2?61:66
   dot(x,y,7,ink);dot(x,y-1,4.6,'#ff3877');dot(x-2,y-3,2,'#ffcaaa')
  }
  for(const s of [-1,1])move(66+s*18,111,-.18*s+p*.08,()=>{
   path('M-3 -7Q-10 8 7 22Q-12 23 -16 6L-14 -5Z',shade(-8,21,...bone),ink,2.8)
  },-s,1)
 }else if(f===14){
  for(const s of [-1,1])move(76+s*9,63,s*.07*w,()=>{
   line('M0 -4Q5 -41 19 -41',ink,6)
   for(let i=0;i<4;i++)line(`M${4+i*3} ${-20-i*6}l9 -2`,pal[1],3)
   dot(17,-39,5,pal[0],ink,2)
  },s,1)
  path('M39 106Q45 124 62 121L70 131L83 122L101 125L114 103L96 109L77 106L56 112Z',shade(102,132,...bone),ink,3)
  gem(72,121,8,pal)
 }else if(f===7){
  for(const s of [-1,1])move(80+s*44,114-6*p,s*(.4-p*.36),()=>{
   path('M-12 -5Q-13 -23 10 -23Q26 -14 20 14L10 4L8 20L-4 14Z',shade(-22,18,...pal),ink,3)
   line('M-6 -14Q6 -25 14 -13M7 -5L10 5','#fff9c2',2.6)
  },s,1)
 }else if(f===0){
  path('M30 111Q72 134 116 105L103 134L78 142L61 133L47 136Z',shade(106,142,...fur),ink,3)
  line('M50 121L63 131L69 126L78 136L97 121',pal[1],3)
 }else if(f===3){
  for(const s of [-1,1])move(77+17*s,125,.16*s,()=>{
   path('M-8 -6L10 -6L6 16L0 9L-6 13Z',shade(-8,14,...bone),ink,2.7)
  })
 }
}

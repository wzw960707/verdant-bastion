import {painter,outline as ink,gold,ice,jade,violet,flame,lime,tau,type Ink} from './paint'

// Details on the original recruits use the same 160-unit joints as their
// evolved outfits. Wing and weapon motion stay independent of head motion.
export function sunRuff(c:Ink,w:number){
 const {move,path,line,shade,oval}=painter(c)
 for(let i=0;i<12;i++)move(80,78,i*tau/12+w*.026,()=>{
  path('M-19 -28C-16 -57 1 -49 3 -69Q24 -53 14 -33L19 -37L8 -20Z',shade(-68,-22,'#ffdd65','#ff932e','#ce4b2e','#803443'),ink,3)
  path('M-9 -41L2 -59L2 -47L12 -49L1 -28Z',shade(-59,-32,'#fff9a2','#ffa12b','#e45424'),'')
  line('M-11 -43L-3 -51','#ffee97',2.2)
 },1,i%2?.94:1)
 for(const s of [-1,1])move(81+36*s,39,.31*s,()=>{
  oval(0,0,18,18,shade(-17,14,...gold),ink,3)
  oval(0,0,12,12,shade(-12,12,'#832d3d','#fb8860','#ffc58b'),ink,2)
  line('M-11 -6Q-2 -18 10 -8','#fff8bb',2.5)
 })
}

export function frostFins(c:Ink,w:number,p:number){
 const {move,path,line,shade,gem}=painter(c)
 for(const s of [-1,1])move(81+s*28,99,s*(.055*w-.055*p),()=>{
  path('M-1 13Q29 -3 41 -39L35 -31L39 -55Q28 -33 10 -34L0 -50Z',shade(-55,12,...ice),ink,3)
  path('M6 -3Q13 -31 33 -42Q28 -21 6 -3Z',shade(-40,-6,...jade),'#20649d',2)
  line('M5 -6L22 -19L27 -29M18 -18L28 -18','#d8fffe',2)
 },s,1)
 for(const s of [-1,1])move(82+s*31,59,s*.06*w,()=>{
  path('M-12 7L-5 -25L7 -48L13 -22L30 -29L19 -4L12 4Z',shade(-47,6,'#faffff','#b3eaff','#7882ea','#314994'),ink,3.2)
  path('M-4 -3L6 -39L9 -15L23 -23L11 -3Z',shade(-43,-2,...ice),'#28649d',2)
  line('M1 -22L6 -39M17 -16L21 -20','#ffffff',2.5)
  gem(6,-7,6,violet)
 },s,1)
}

export function pearlFans(c:Ink,w:number,p:number){
 const {move,path,line,oval,grad,shade,dot}=painter(c)
 for(const s of [-1,1])move(82+s*32,66,s*(.08*w-.04*p),()=>{
  for(let i=0;i<3;i++)move(0,0,i*.45-.08,()=>{
   path('M-5 0Q-18 -27 1 -42Q18 -31 8 -6Z',shade(-43,-1,'#fffde6','#ffb5c1','#b55999'),ink,2.6)
   line('M0 -34Q-5 -18 1 -3','#ffefcc',2.1)
  })
  for(let i=0;i<3;i++)oval(3+10*i,-12-i*3,5,5,grad(2+10*i,-15-i*3,9,'#fff','#c1feff','#3bb2cf'),ink,1.8)
 },s,1)
 for(const [x,y,r] of [[26,36,10],[15,58,6],[38,17,4]]){
  oval(x,y,r,r,grad(x-3,y-4,r*1.5,'#fff9ef','#79ffef90','#28c5da'),ink,1.8)
  dot(x-2,y-3,r*.3,'white')
 }
}

export function owlChart(c:Ink,w:number,p:number){
 const {move,path,line,dot,star,gem,shade,oval}=painter(c)
 move(78,54,w*.04-p*.13,()=>{
  path('M-45 -9Q-32 -49 11 -44L32 -30L7 -28Q24 -18 35 -6C79 -3 74 16 32 15Q-19 10 -56 15Q-82 13 -60 0Z',shade(-44,15,'#f8bcff','#b66ded','#6f3ebe','#392962'),ink,3.6)
  path('M-54 0Q-6 -4 44 3L63 7Q28 5 12 11L-57 11Z','#4d3378','')
  line('M-54 5Q-20 -3 41 7M-32 -24Q-13 -41 10 -39','#efcaff',3)
  path('M-40 -18Q-10 -10 25 -17L36 -5Q0 3 -46 -6Z',shade(-18,-2,...gold),'#663850',2.7)
  line('M-26 -26L-14 -22L-7 -32L3 -26','#bdffff',1.7)
  for(const [x,y] of [[-26,-26],[-14,-22],[-7,-32],[3,-26]])dot(x,y,2.5,'white')
  gem(5,-9,10,violet);star(-53,4,6);star(41,5,5)
  move(29,-29,.15*w+.12*p,()=>{
   line('M0 0L10 3V18','#633c3d',5)
   line('M0 0L10 3V18','#ffdc74',2.2)
   oval(10,19,5,6,shade(13,25,...gold),ink,1.6)
   path('M5 26L10 20L15 26L10 33Z',shade(22,32,...jade),ink,1.8)
  })
 })
}

export function sporeCap(c:Ink,w:number,p:number){
 const {move,path,line,oval,grad,shade,dot}=painter(c)
 move(80,75,w*.023-p*.04,()=>{
  oval(0,-6,60,20,shade(-19,17,'#6d3248','#bd6354','#ffe8a1'),ink,3.5)
  for(let i=-5;i<=5;i++)line(`M${i*6} -10L${i*10} ${11-i*i*.35}`,'#ffcb85',2)
  path('M-62 -7C-63 -67 18 -82 51 -42Q69 -20 62 1Q57 10 23 2Q7 -4 -22 2Q-65 14 -62 -7Z',grad(-23,-40,78,'#ffdb80','#ff7645','#e3352a','#872748'),ink,4)
  path('M-58 -9Q-24 -16 3 -12Q27 -16 60 -8L55 0Q24 -5 1 -4Q-28 -4 -55 2Z','#a41e3773','')
  for(const [x,y,r] of [[-33,-28,14],[2,-45,12],[33,-20,13],[-50,-7,6],[-2,-13,7],[47,-34,4]]){
   oval(x+1,y+2,r+1,r*.82,'#a6173690')
   oval(x,y,r,r*.8,shade(y-r,y+r,'#fffde7','#ffeab0','#ffb871'),'#ffedc3',1.4,-.35)
   dot(x-r*.3,y-r*.33,r*.24,'white')
  }
  line('M-50 -28Q-38 -48 -14 -53M19 -45L28 -40','#ffe199',3.3)
 })
}

export function coilCrown(c:Ink,w:number,p:number){
 const {move,path,shade,line,gem,dot}=painter(c)
 const alloy=['#f7f5ff','#bebfea','#6664a2','#323259']
 for(let i=0;i<6;i++)move(73,86,-1.3+i*.46+.035*w,()=>{
  path('M-14 -30L-12 -53L0 -68L14 -56L17 -38L0 -23Z',shade(-66,-30,...alloy),ink,3)
  line('M-9 -50L0 -61L8 -55','#f9f4ff',2.5)
  gem(0,-50,8,violet)
 })
 move(37,75,-.24+w*.08+p*.12,()=>{
  path('M-22 -26H-7V-2Q0 11 7 -2V-26H22V0C19 33 -19 33 -22 0Z',shade(-26,22,...flame),ink,3)
  for(const x of [-22,7])path(`M${x} -27h15v12h-15Z`,shade(-26,-15,...alloy),ink,2)
  line('M-17 -11V2L-12 10','#fff6c1',3)
  dot(0,16,4,lime[0],ink,2)
 })
}

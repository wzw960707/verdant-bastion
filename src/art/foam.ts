import type {FoamId} from '../game/foam'
import {painter,outline as ink,gold,ice,jade,type Ink} from './paint'

const nacre=['#fffce8','#ffb8d4','#e36b99','#8f4175']
const sea=['#d7ffff','#54e9ee','#287ec1','#313c84']
const reef=['#fff6aa','#ff9064','#ed505d','#95305b']
type Brush=ReturnType<typeof painter>

function bubble({move,dot,grad,oval}:Brush,x:number,y:number,r:number,tint='#a5f5ff'){
 move(x,y,0,()=>{
  dot(0,0,10,grad(-3,-4,15,'#fff',tint,'#6994dc','#583569'),ink,2.4)
  oval(-3,-4,4,2,'#fff','',0,-.66)
  dot(4,4,1.8,'#fff7c8')
 },r/10)
}

// The mantle is behind the original jade face. Its hinge, coiled shell
// and branching coral give each form a distinct contour at hand-card size.
export function foamMantle(c:Ink,id:FoamId,sway:number,pose:number){
 const brush=painter(c)
 const {path,line,shade,move,dot,oval}=brush
 if(id==='pearl'){
  move(79,89,sway*.04,()=>{
   for(let i=-3;i<=3;i++)move(0,0,i*(.44+pose*.035),()=>{
    path('M-5 -4C-9 -26 -29 -61 -15 -72Q0 -86 15 -72C29 -61 9 -26 5 -4Z',shade(-79,-11,...nacre),ink,3)
    line('M-11 -65Q-14 -57 -4 -33M-8 -70Q0 -76 8 -70','#fff6dc',3.6)
    line('M12 -62Q9 -42 2 -26','#bb527f',2.6)
   },1,1-.058*Math.abs(i))
  })
  for(const side of [-1,1])bubble(brush,80+side*58,94+sway*3*side,8,'#ffd8eb')
 }else if(id==='conch'){
  move(41,69,-.13+sway*.065-pose*.09,()=>{
   path('M20 43C-13 43 -37 22 -35 -11Q-32 -30 -17 -28Q-19 -43 1 -45L-3 -62Q20 -59 24 -42Q42 -32 38 -18Q53 10 20 43Z',shade(-62,41,...sea),ink,3.6)
   path('M-20 -27Q-5 -15 28 -34L35 -27Q2 -7 -29 -18Z',shade(-32,-9,...gold),ink,2.4)
   line('M-26 10C-41 -12 2 -24 7 -2C11 15 -13 18 -13 5Q-13 -3 -6 0',ink,8)
   line('M-26 10C-41 -12 2 -24 7 -2C11 15 -13 18 -13 5Q-13 -3 -6 0','#fff2be',3.8)
   line('M0 -40Q9 -44 17 -46','#fff',3.6)
  })
  move(110,57,pose*.14+sway*.07,()=>{
   path('M-29 -15Q-7 -52 18 -34Q4 -30 4 -21Q27 -29 34 -9Q18 -16 16 0L8 10Z',shade(-41,5,...sea),ink,3.2)
   line('M-17 -20Q-6 -34 3 -33','#fff9bd',3)
  })
  bubble(brush,23,109-sway*3,9)
 }else{
  for(const side of [-1,1])move(80+side*28,65,side*(.05*sway+.08*pose),()=>{
   const stem='M-9 10Q4 -5 5 -25L-3 -48M5 -23Q25 -30 24 -47M18 -31Q27 -17 34 -30M-1 -37Q-19 -31 -20 -46'
   line(stem,ink,16)
   line(stem,shade(-50,10,...reef),10)
   for(const [x,y] of [[-3,-48],[24,-47],[34,-30],[-20,-46]]){
    dot(x,y,4.5,'#ffb270')
    oval(x-1,y-1,2.4,1.7,'#fffbc7')
   }
  },side,1)
  move(34,108,sway*.08-pose*.16,()=>{
   path('M-9 7Q-27 3 -23 -24Q-13 -15 -7 -17L-8 -41Q13 -32 11 -9L19 12Z',shade(-40,13,...reef),ink,3)
   line('M-14 -9Q-8 1 2 0','#ffec98',3)
  })
 }
}

export function foamRelic(c:Ink,id:FoamId,sway:number,pose:number,skill:boolean){
 const brush=painter(c)
 const {path,line,shade,move,star,oval,gem,glow}=brush
 if(id==='pearl'){
  line('M45 52Q80 30 113 46',ink,9)
  line('M45 52Q80 30 113 46','#ffcf68',4.8)
  for(let i=-2;i<=2;i++)bubble(brush,81+15*i,41+i*i*1.6-i,10-Math.abs(i)*2,'#ffe0f5')
  move(122+pose*4,119-pose*10,-.16+sway*.045,()=>{
   move(-5,2,-.45+pose*.4,()=>{
    path('M0 4Q-29 0 -24 -23Q-23 -32 -13 -30Q-6 -42 4 -32Q20 -31 16 -17L7 4Z',shade(-36,5,...nacre),ink,3)
    line('M-16 -23L-5 -5M-5 -27L0 -5M8 -23L4 -6','#fff4bf',2.5)
   })
   bubble(brush,4,-9-pose*9+sway*2,skill?15:12,'#fff1c1')
   path('M-24 -4Q1 5 22 -5Q21 8 10 10Q5 18 -6 12Q-20 12 -24 -4Z',shade(-4,14,...nacre),ink,3)
   line('M-16 1L-11 6M-4 3L-2 9M9 2L7 7','#fff8c6',2.5)
  })
 }else if(id==='conch'){
  move(78,43,sway*.06,()=>{
   path('M-35 6Q-22 -17 -2 -22L-5 -12Q9 -19 22 -16Q12 0 2 2L-2 10Z',shade(-24,10,...sea),ink,3)
   gem(-1,-1,9,gold)
  })
  move(98+pose*4,117-pose*10,-.15+pose*.06,()=>{
   path('M-12 4Q-14 -5 0 -4Q17 -3 34 -23L35 20Q18 3 0 5Z',shade(-21,22,...gold),ink,3.1)
   for(let i=0;i<3;i++)oval(4+9*i,0,6,7+i*4,shade(-14,14,...sea),ink,2.5,.18)
   oval(35,0,11,23,shade(-25,24,...gold),ink,3.2)
   oval(37,0,6,16,shade(-13,14,'#15284e','#3f5894','#45cad7'),ink,2)
   if(skill)line('M47 -15Q55 0 47 15','#fff7b9',4)
  })
 }else{
  move(81,42,sway*.035,()=>{
   path('M-24 1L-12 -10L-2 -5L9 -13L14 -2L25 1L14 7L2 5L-7 15L-11 5Z',shade(-12,15,...reef),ink,2.8)
   gem(0,0,7,jade)
  })
  move(119+pose*5,118-pose*9,-.18-pose*.14,()=>{
   path('M-22 -14L-3 -11L14 -22L17 19L-4 14L-23 17Q-34 2 -22 -14Z',shade(-20,18,...reef),ink,3)
   line('M-17 -12Q-23 1 -17 14M3 -13Q-3 0 4 15',ink,9)
   line('M-17 -12Q-23 1 -17 14M3 -13Q-3 0 4 15','#ffd16b',4)
   oval(16,0,12,22,shade(-22,22,...reef),ink,3.2)
   oval(17,0,7,14,shade(-14,14,'#341f46','#ae3758'),ink,2)
   gem(-7,1,8,ice)
   if(skill)bubble(brush,21,0,10,'#ffc272')
  })
 }
 // Floating drops and glints stay legible even when scene particles are off.
 bubble(brush,23,64+sway*4-pose*8,6)
 bubble(brush,14,49-sway*3-pose*9,4)
 if(skill){
  glow(127,100,24,'#fff7c679')
  star(139,72+sway*4,13,'#fffbd9',pose)
  star(39,91-pose*7,10,'#fffbd9',-pose)
  bubble(brush,51,34+sway*3,7)
 }
}

export function foamShot(brush:Brush,id:FoamId,color:string){
 const {line,oval,star,dot}=brush
 if(id==='coral'){
  line('M-23 -8L-12 0L-24 7M-12 0H1',ink,8)
  line('M-23 -8L-12 0L-24 7M-12 0H1',color,4)
 }else if(id==='conch'){
  line('M-16 -12Q-26 0 -16 12M-10 -8Q-17 0 -10 8',color,3.5)
 }else{
  dot(-22,-4,3,color)
  dot(-15,4,5,'#fff5cc',color,2)
 }
 oval(1,0,10,10,color,ink,2)
 star(0,-1,id==='pearl'?10:6,'#fff')
}

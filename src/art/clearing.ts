import {rng} from '../game/content'
import {bough,cascade,ledge,pendant,pine} from './chapter/scenery'
import {lodge} from './chapter/landmarks'
import {jade,lime,painter,tau,wood,type Ink} from './paint'

// Compose both views around the party. A centre crop would lose the banks
// and the canopy on phones. Paint once on entry / rotation, never per frame.
export function drawClearing(c:Ink,wide:boolean){
 const w=wide?1480:660,h=800
 c.canvas.width=w*2
 c.canvas.height=h*2
 c.scale(2,2)
 const {path,line,shade,box,move,oval,glow,star,leaf}=painter(c)
 const rand=rng(573)
 const middle=w/2
 box(0,0,w,h,0,shade(0,520,'#1675a2','#54c9ec','#9df2e3','#fff6ad','#95dd9a'))
 glow(middle,342,328,'#ffffcbf2')

 // High cumulus and distant wooded ridges.
 for(let i=0;i<w/66;i++){
  const x=rand()*w,y=101+rand()*205
  move(x,y,0,()=>{
   const cloud='M-84 0Q-80 -16 -55 -15Q-42 -50 -8 -36C15 -77 58 -48 52 -24Q89 -25 98 0Z'
   path(cloud,shade(-56,2,'#fffde6d9','#eefff41f'),'')
   oval(8,1,115,3,'#fffde88c')
  },.42+rand()*.85)
 }
 for(let layer=0;layer<3;layer++){
  const base=326+layer*55
  const palette=[['#9be1d7','#def6ce'],['#57bfc3','#b3e8bb'],['#288d98','#7edda3']][layer]
  for(let x=-32;x<w+80;x+=44+rand()*44){
   const y=base+rand()*83-130*Math.abs(x-middle)/middle
   const color=shade(y,514,...palette)
   path(`M${x-123} 535Q${x-41} ${y+62} ${x-20} ${y+15}q20 -39 40 0Q${x+50} ${y+78} ${x+117} 535Z`,color,'')
   for(let j=-3;j<4;j++){
    const top=y+Math.abs(j)*11-15-rand()*40
    path(`M${x+j*14} ${top}l-18 71h36Z`,color,'')
   }
  }
 }
 box(0,428,w,175,0,shade(428,598,'#d0ffd400','#c6f9c9','#52cfcc','#1b858e'))
 for(let i=0;i<96;i++)oval(rand()*w,484+rand()*88,rand()*35,1+rand(),'#faffcc80')

 // Two floating banks, with the tree house and falls set at different depths.
 for(const side of [-1,1]){
  const x=middle+side*(wide?306:172),y=side<0?324:289
  move(x,y,0,()=>{
   glow(0,0,141,'#efff9777')
   move(0,0,0,()=>ledge(c,'#d7f877','#639686','#246371'),1.15,1.69)
   move(-side*12,-5,0,()=>cascade(c),.78,(521-y)/86)
   for(const offset of [-49,-31,41,54])
    move(offset,-10,0,()=>pine(c),.45+rand()*.6)
   if(side<0)move(0,-12,0,()=>lodge(c,rand),.73)
   else move(0,-10,0,()=>pine(c),1.25)
   for(const dx of [-58,-36,35,54])move(dx,-8,0,()=>bough(c,rand),.33)
  },.91)
 }
 // Thin shafts of warm light through the leaves.
 for(const [dx,width] of [[-85,23],[-42,80],[60,14],[109,43]]){
  const x=middle+dx
  path(`M${x} 18l${width} 0 -210 510 -${width*1.9} 0Z`,shade(20,536,'#ffffbf00','#fffec53d','#fffbaa00'),'')
 }
 glow(middle,365,202,'#ffffcdab')

 // Frame the opening with branches, gilt lanterns, vines and near leaves.
 for(const side of [-1,1])move(side===1?0:w,0,0,()=>{
  const reach=wide?1.72:1
  move(0,0,0,()=>{
   path('M-48 667C80 381 -68 312 44 129Q103 54 241 38L169 -40H-80Z',shade(40,610,...wood),'#103c3e',6)
   line('M-23 516C35 306 -44 141 82 70Q139 32 202 29','#542f39',14)
   line('M16 226Q28 94 163 47','#ffd075',6)
   for(const [x,y] of [[52,238],[107,163],[169,113]]){
    line(`M${x} 30q-21 71 0 ${y-30}`,'#154e46',4)
    for(let k=0;k<4;k++)leaf(x-8,y-15-k*26,25,k%2?2.22:-2.12,lime)
    move(x,y,0,()=>pendant(c),.88)
   }
  },reach,1)
  for(let i=0;i<6;i++)move(-8,118+82*i,0,()=>bough(c,rand,true),1.2)
  for(let i=0;i<5;i++)move(11+i*40*reach,86-i*20,0,()=>bough(c,rand,i>2),1.18)
  for(let i=0;i<9;i++)leaf(10+rand()*21,358+i*28,42+rand()*41,rand()*1.5,jade)
 },side,1)
 for(let i=0;i<w/88+1;i++)move(i*88,8+rand()*9,0,()=>bough(c,rand,true),1.55)
 for(let j=0;j<3;j++){
  const y=559+j*55
  box(0,y,w,h-y,0,'#104644')
  for(let x=0;x<w+85;x+=73){
   move(x,y+rand()*28-76*Math.abs(middle-x)/middle,0,()=>bough(c,rand,j>0),1.42)
   if(j===1)leaf(x,y-10,53+rand()*51,rand()*1.8-1,jade)
  }
 }
 box(0,0,w,h,0,shade(0,186,'#032830a6','#06354200'))
 box(0,418,w,h-418,0,shade(419,780,'#0d393400','#092d3455','#092833ed','#092833'))
 for(let i=0;i<67;i++){
  const x=rand()*w,y=rand()*640
  glow(x,y,5+rand()*10,'#fff9848c')
  star(x,y,1.3+rand()*4.5)
 }
}

// A separate, shallow stage keeps the party grounded as its height changes.
export function drawIsland(c:Ink){
 const {oval,shade,move,leaf,line,star,dot}=painter(c)
 const rand=rng(94)
 const edge='#184831'
 c.translate(360,100)
 oval(0,6,313,68,shade(-28,74,'#bba54c','#69462c','#302737'),edge,6)
 for(let i=-5;i<=5;i++){
  const x=i*52,y=53-x*x*.00042
  line(`M${x} ${y-23}l7 26`,'#462d36',5)
 }
 oval(0,-10,322,65,shade(-48,52,'#64bb34','#c4ef56','#398c35'),edge,6)
 oval(0,-18,307,51,shade(-68,35,'#ffff9a','#b6dc41','#76bd37'),'#effa69',4)
 oval(0,-12,219,31,'#30542360')
 for(let i=0;i<84;i++){
  const a=rand()*tau
  oval(Math.cos(a)*290,Math.sin(a)*54-14,3+rand()*8,1+rand()*3,'#ffffadac')
 }
 for(const side of [-1,1])move(0,0,0,()=>{
  for(let i=0;i<14;i++){
   const x=132+i*15
   leaf(x,58-(x-143)*.19,27+rand()*42,rand()*1.45-.36,i%3?lime:jade,edge)
  }
  for(const [x,y,r] of [[296,-14,13],[238,23,9],[166,47,8],[311,21,7]]){
   for(let n=0;n<5;n++)dot(x+Math.cos(n*tau/5)*r,y+Math.sin(n*tau/5)*r,r*.76,'#ffffe8')
   dot(x,y,r*.67,'#ffb122')
  }
  star(110,52,7)
 },side,1)
}

import type {Spirit,SpiritId} from '../game/spirits'
import {flame,gold,ice,jade,lime,outline as ink,painter,violet,tau,type Ink} from './paint'
import type {BoardView} from './board'

const palettes:Record<SpiritId,string[]>={
 cinder:flame,glint:ice,spark:gold,petal:['#fff2e7','#ff98a4','#cd5189'],
 wisp:jade,shade:violet,scout:['#f4ffdd','#85dcec','#34779e'],sprout:lime
}
const cream=['#fffef5','#ffefc8','#dda275']

// The small companions face the board. The broadest silhouette fits between
// two lane centres, including the bottom bank of the upright board.
export function drawSpirits(c:Ink,all:Spirit[],time:number,rich:boolean,view:BoardView){
 const {move,path,line,dot,oval,leaf,star,shade,glow,gem,grad}=painter(c)
 all.forEach(({id,flash},i)=>{
  const {x,y}=view.point(view.portrait?-.52:-.95,i+.5),pal=palettes[id]
  const t=rich?time*4+i:0,hop=rich?Math.sin(t)*4:0
  const bird=id==='cinder'||id==='petal'||id==='scout'
  const flap=Math.sin(t*2)*.18+flash*.35
  oval(x,y+30,27,7,grad(x,y+30,29,'#13232e88','#15342f50','#15342f00'))
  if(rich)glow(x,y,42+flash*28,pal[1]+'85')
  move(x+(view.portrait?0:flash*20),y-4+hop-(view.portrait?flash*20:0),Math.sin(t)*.045,()=>{
   const coat=grad(-7,-14,39,...pal)
   if(bird){
    for(const s of [-1,1])move(8*s,6,-s*flap,()=>{
     path(id==='scout'?'M0 3L34 -35L30 -14L37 -20L29 2L32 0L17 17Z':
      'M-4 1Q19 -3 34 -23Q38 -8 27 -3Q37 -3 28 6Q22 13 17 10Q21 16 11 19Z',shade(-26,19,...pal),ink,3)
     path('M6 5L29 -11L17 4L24 2L13 11Z',pal[0],'')
     line('M5 4L18 -9M12 12L21 7','#fff9cf',1.7)
    },s,1)
    for(const s of [-1,1])move(2+7*s,21,s*.32,()=>{
     oval(0,3,6,6,shade(-3,9,...gold),ink,2)
     line('M0 4V9',ink,1.6)
    })
   }else if(id==='shade'){
    move(-10,13,flap,()=>{
     path('M-1 11C-41 22 -42 -33 -18 -27Q-29 -9 -16 -12L-11 -17L-12 -4L4 -6Z',shade(-26,14,...pal),ink,3)
     path('M-24 -23L-19 -27Q-28 -12 -22 -6L-33 -10Q-32 -19 -24 -23Z','#fff9ec','')
    })
    for(const s of [-1,1])move(12*s,-11,.17*s,()=>{
     path('M-12 -2L5 -25Q15 -9 10 5Z',shade(-25,4,...pal),ink,3)
     path('M-4 0L4 -15L8 1Z','#43295b','')
    },s,1)
   }else if(id==='sprout'){
    for(let i=0;i<5;i++)leaf(0,1,39+i%2*5,(i-2)*.78+flap*.4,lime,ink)
    for(const s of [-1,1])move(s*10,15,s*.6,()=>{
     path('M-5 -2L8 -2L6 17L0 12L-5 17Z',shade(0,17,...cream),ink,2)
    })
   }else{
    for(const s of [-1,1])move(9*s,0,-s*flap,()=>{
     if(id==='glint'){
      path('M-4 7L3 -17L32 -38L38 -17L24 1L34 12L25 28L10 21Z',shade(-32,27,...ice),ink,3)
      path('M6 -8L29 -30L32 -17L19 -1L11 1ZM11 7L23 7L27 14L22 20L12 15Z',shade(-26,19,'#f7ffff','#a9edff','#866cf4'),'#245197',1.8)
      line('M14 -6L31 -20M17 6L23 16','white',2.3)
      gem(25,-17,5,violet)
     }else{
      oval(14,-11,21,11,shade(-24,1,'#ffffff','#c4fff6','#6cccdc'),ink,2.5,-.77)
      oval(19,6,12,7,shade(-1,14,...ice),ink,2.4,.35)
      line('M8 -5L26 -20M10 -8L15 -19M12 3L25 8','#fff',2)
     }
    },s,1)
    for(const s of [-1,1])move(s*6,-13,s*.2,()=>{
     line('M0 0Q-3 -12 7 -17',ink,3.6);dot(7,-17,4,pal[1],ink,2)
    },s,1)
    if(id==='spark'){
     path('M-13 5H14L12 23L0 35L-13 22Z',shade(8,31,...gold),ink,3)
     line('M-12 19Q0 24 12 19M-8 26L6 28',ink,4)
    }else if(id==='wisp'){
     if(rich)glow(0,21,27,'#d8fc629c')
     dot(0,19,14,grad(-3,15,18,'#fffde2','#eaff77','#46dfab'),ink,2.7)
     star(0,19,8,'#fff',flap)
    }
   }
   oval(1,0,id==='glint'?17:22,bird?23:20,coat,ink,3)
   const face=shade(-10,17,...cream)
   path(id==='shade'?'M-17 -2L1 3L19 -5Q19 14 4 15Q-10 17 -17 -2Z':
    'M-12 1Q-12 -11 3 -6Q17 -13 17 3Q17 17 2 16Q-12 16 -12 1Z',face,'',0)
   if(id==='cinder'){
    path('M-16 -11Q-23 -29 -10 -33L-8 -26L6 -43L10 -28L17 -32Q24 -12 1 -12Z',shade(-42,-12,...flame),ink,3)
    path('M-7 -17L3 -31L3 -24L10 -26L5 -16Z','#ffef77','')
   }else if(id==='scout'){
    path('M-18 -8L-32 -28L-11 -21L-13 -34L16 -19L24 -7L8 -9L2 -3Z',shade(-34,0,...pal),ink,3)
    line('M-20 -20L0 -13L14 -15','#fffcdc',2.5)
   }else if(id==='petal'){
    move(-8,-18,flap,()=>{
     for(let i=0;i<5;i++)move(0,0,i*tau/5,()=>oval(0,-8,6,9,shade(-16,0,...pal),ink,1.7))
     dot(0,0,5,gold[1],ink,1.7);star(-1,-1,4)
    })
   }else if(id==='shade'||id==='glint')gem(2,-16,7,id==='shade'?gold:ice)
   else if(id==='sprout')leaf(3,-11,21,.75,jade,ink)
   else if(id==='spark')path('M1 -22L-7 -12H0L-1 -6L10 -17H3L5 -22Z','#fff78b',ink,1.6)
   for(const x of [-5,11]){
    oval(x,1,3.5,5,shade(-3,6,ink,'#50324a'),ink,1)
    dot(x-1,-1,1.6,'white');oval(x,8,3,1.6,'#ff8885b0')
   }
   if(bird)path(id==='scout'?'M-1 8Q7 2 10 9L5 15L4 10Z':'M-1 8L4 13L10 8L4 5Z',shade(5,14,...gold),ink,1.8)
   else line('M0 9Q3 12 6 9',ink,1.7)
   if(flash>0)star(24,-10,12)
  })
 })
}

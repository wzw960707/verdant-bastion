import type {Spirit,SpiritId} from '../game/spirits'
import {flame,gold,ice,jade,lime,outline,painter,violet,type Ink} from './paint'
import type {BoardView} from './board'

const palettes:Record<SpiritId,string[]>={
 cinder:flame,glint:ice,spark:gold,petal:['#fff2e7','#ff98a4','#cd5189'],
 wisp:jade,shade:violet,scout:['#f4ffdd','#85dcec','#34779e'],sprout:lime
}

// The margin between the tree and lane wards holds at most four sprites.
// The wings, ear shapes and crests remain distinct in reduced effects mode.
export function drawSpirits(c:Ink,all:Spirit[],time:number,rich:boolean,view:BoardView){
 const {move,path,line,dot,oval,leaf,star,shade,glow,gem}=painter(c)
 all.forEach(({id,flash},i)=>{
  const {x,y}=view.point(view.portrait?-.72:-.95,i+.5),pal=palettes[id]
  const t=rich?time*4+i:0,hop=rich?Math.sin(t)*4:0
  oval(x,y+28,26,7,'#10292366')
  if(rich)glow(x,y,44+flash*42,pal[1]+'bb')
  move(x+(view.portrait?0:flash*20),y-7+hop-(view.portrait?flash*20:0),Math.sin(t)*.05,()=>{
   const coat=shade(-22,23,...pal)
   if(id==='shade'){
    path('M-22 15Q-48 14 -36 -11Q-32 4 -15 -5M-20 -4L-22 -32L-2 -17L18 -34L20 -2',coat,outline,3)
   }else if(id==='sprout'){
    leaf(-10,-5,32,-.9);leaf(0,-8,32,.54);leaf(9,6,30,1.36)
   }else for(const side of [-1,1]){
    move(14*side,0,.22*Math.sin(t*3)*side,()=>{
     if(id==='glint'){
      path('M0 6Q13 -42 26 -26L24 -8L14 0Q30 20 13 24Z',coat,outline)
      line('M2 2L20 -18M6 7L15 16','#e6fffa',3)
     }else if(id==='wisp'||id==='spark'){
      oval(8,-9,20,9,'#d3ffffdd',outline,3,-.83)
      oval(12,8,12,7,pal[0],outline,3,.26)
     }else path('M-6 2Q5 -2 22 -19Q28 -10 18 -1Q28 13 11 14L2 21Z',coat,outline)
    },side,1)
   }
   if(id==='cinder')path('M-12 -9Q-20 -20 -7 -35Q-7 -25 1 -27L9 -42Q22 -24 12 -11Z',coat,outline)
   if(id==='scout')path('M-20 -10L-31 -30L-9 -22L-4 -35L12 -17Z',coat,outline)
   if(id==='petal')for(let i=0;i<5;i++)move(0,-15,i*1.25,()=>oval(0,-10,9,13,coat,outline,2))
   if(id==='wisp'||id==='spark')for(const side of [-1,1]){
    line('M0 -16Q0 -29 '+12*side+' -28',outline,4)
    dot(12*side,-28,5,pal[1],outline,2)
   }
   oval(0,1,22,23,coat,outline,3.5)
   oval(4,4,17,15,'#fff4cc')
   for(const x of [-4,12]){
    oval(x,1,3.6,5.5,outline);dot(x+1,-1,1.5,'white')
   }
   if(id==='cinder'||id==='scout'||id==='petal')path('M-1 8L5 14L12 8L5 5Z','#ffb637',outline,2)
   else line('M2 8Q5 11 8 8',outline,2)
   if(id==='shade'||id==='glint')gem(2,-18,7,pal)
   if(id==='spark')path('M-7 12L-2 12L-4 17L3 17L-7 29L-5 22L-12 22Z','#ffed75',outline,2)
   if(flash>0)star(24,-10,12)
  })
 })
}

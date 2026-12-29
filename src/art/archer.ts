import {painter,outline as ink,gold,jade,violet,wood,type Ink} from './paint'
import type {EvolutionId} from '../game/evolution'

// The leaf hood and eyes stay recognizable. Each crest has its own silhouette
// and pivot, separate from the weapon arm and the head's idle sway.
export function crest(c:Ink,id:EvolutionId,wing:number,pose:number){
 const {path,line,move,gem,star,leaf,shade,dot}=painter(c)
 if(id==='wind'){
  for(let i=0;i<3;i++)move(64,52,-1.28+i*.39+wing*.07+pose*.16,()=>{
   path('M0 4Q-18 -12 -10 -30L-7 -23Q-11 -39 0 -56Q15 -28 12 -23L7 -26Q14 -12 0 4Z',shade(-55,1,'#faffd9','#55ffdc','#148a9e'),ink,3)
   line('M0 0Q2 -20 0 -45M1 -17L8 -24M0 -12L-7 -20','#fcffbb',2)
  },i===1?1.1:.94)
  path('M36 58Q73 45 91 27L121 52L90 45Q67 62 36 58Z',shade(30,60,...jade),ink,3)
  gem(89,39,10,gold)
 }else if(id==='thorn'){
  for(const side of [-1,1])move(80,54,0,()=>{
   path('M22 -15L37 -28L42 -46L53 -29L63 -40L58 -14L34 6Z',shade(-43,6,...wood),ink,4)
   line('M32 -7L49 -20L50 -26','#ffcd73',3)
  },side,1)
  path('M25 64L36 32L62 22L84 6L100 21L124 30L133 57L103 47L88 61L69 48Z',shade(8,63,'#ffe7a0','#d18239','#71293c'),ink,4)
  line('M30 57L69 41L87 54L103 40L126 51M45 32L66 26L84 13','#ffe299',4)
  gem(86,32,13,gold)
 }else{
  move(46,43,-.4+wing*.12,()=>{
   path('M10 -34C-42 -41 -44 34 10 33C-17 17 -19 -16 10 -34Z',shade(-35,32,...violet),ink,3)
   line('M-5 -29Q-25 -23 -25 0','#fffbdf',3)
  })
  line('M33 51Q72 25 124 51M35 47Q14 70 31 94','#372445',7)
  line('M33 51Q72 25 124 51M35 47Q14 70 31 94','#f9d676',3)
  for(let i=0;i<5;i++)leaf(86,36,29,i*1.257+wing*.11,violet,ink)
  gem(86,36,10,gold)
  dot(31,97,7,'#de8bff',ink,2);star(30,95,5)
 }
}

export function bowArm(c:Ink,id:EvolutionId,pose:number,skill:boolean){
 const {move,path,line,gem,shade,leaf,star}=painter(c)
 const pal=id==='wind'?jade:id==='thorn'?gold:violet
 move(118+pose*5,104,skill?-.24*pose:0,()=>{
  if(id==='thorn'){
   path('M-52 -6H0L8 -15L36 -2L8 13L0 5H-52Z',shade(-16,10,...gold),ink,3)
   path('M-4 -7L-17 -33L5 -24L15 -7M-4 6L-15 27L5 19L15 6',shade(-20,18,...wood),ink,3)
   line('M-45 -2H28','#fffac3',3)
   gem(5,-1,10,gold)
  }else{
   line(`M-5 -46L${-23-pose*15} 0L-5 43`,'#fff7dc',2.4)
   path('M-9 -53Q17 -42 17 -13L24 0L17 13Q15 35 -9 45Q13 19 5 0Q11 -25 -9 -53Z',shade(-48,40,...pal),ink,3)
   for(const side of [-1,1])move(9,0,0,()=>{
    if(id==='wind')leaf(4,-15,30,.38,pal,ink)
    else path('M1 -16Q19 -27 4 -46Q28 -35 11 -6Z',shade(-45,-10,...gold),ink,2.5)
   },1,side)
   for(const i of id==='wind'?[-1,0,1]:[0])move(-28-pose*5,0,i*(skill?.32:.19),()=>{
    line('M-12 0H56',ink,5);line('M-12 0H56','#ffe085',2)
    path('M47 -6L60 0L47 6L50 0Z',pal[1],ink,2)
   })
   gem(13,0,9,pal)
  }
  if(skill)for(const side of [-1,1])star(17,side*22,9,'#ffffb0')
 })
}

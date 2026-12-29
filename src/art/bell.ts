import {painter,outline as ink,gold,ice,jade,type Ink} from './paint'
import type {EvolutionId} from '../game/evolution'

const rose=['#fff9dd','#ff98b2','#c03672']
const amber=['#fffbc3','#ffb526','#d25a15']

// The sun face stays fixed. The surrounding petals lift from their roots
// while the hanging bells swing on a separate joint below the wings.
export function petals(c:Ink,id:EvolutionId,wing:number,pose:number,skill:boolean){
 const {move,path,line,dot,shade,leaf,star}=painter(c)
 if(id==='nectar'){
  for(const side of [-1,1])move(79,82,0,()=>{
   move(26,-25,.42+wing*.07-pose*.17,()=>{
    line('M0 9Q-6 -19 9 -39',ink,7)
    line('M0 8Q-6 -19 9 -39','#ffde65',3)
    dot(10,-41,9,shade(-50,-33,...amber),ink,3)
    dot(8,-44,3,'#fffbd5')
   })
   for(let i=0;i<3;i++)move(34,-28+i*23,i*.2+wing*.06+pose*.19,()=>{
    path('M-19 -9L-2 -21L21 -17L31 3L16 19L-8 16L-18 2Z',shade(-22,19,...amber),ink,3.2)
    line('M1 -16L18 -12L24 1L15 12','#fff098',4)
   })
  },side,1)
 }else if(id==='lotus'){
  for(const side of [-1,1])move(79,85,0,()=>{
   for(let i=0;i<3;i++)leaf(29,23,43,1.24+i*.6+wing*.13+pose*.16,jade,ink)
  },side,1)
  for(let i=-2;i<=2;i++)move(79,75,i*(.58+.035*wing+.075*pose),()=>{
   path('M0 -8C-33 -24 -12 -58 0 -70C22 -46 20 -22 0 -8Z',shade(-70,-16,...rose),ink,3)
   line('M-9 -37Q-11 -52 0 -64M0 -23L2 -51','#fff2c2',3)
  },i%2?.93:1)
 }else{
  for(const side of [-1,1])move(79,82,0,()=>{
   move(26,0,wing*.07+pose*.11,()=>{
    path('M0 49Q53 39 41 -15C36 -37 20 -39 23 -59Q-7 -44 7 -16Q16 -5 8 1Q-4 -3 0 -19Q-33 -13 0 49Z',shade(-59,49,...ice),ink,3.5)
    path('M20 27Q43 14 29 -24Q42 -7 43 15Q42 37 19 45Q34 29 20 27Z','#dafdff',ink,2)
    line('M16 -46Q11 -36 20 -20M14 15Q23 15 25 3','#fff',3)
   })
   dot(53,-49-wing*3,6,'#83fbff',ink,2)
   dot(65,-39+wing*3,3,'#ceffff',ink,2)
  },side,1)
 }
 if(skill)for(const side of [-1,1]){
  star(80+side*60,58+pose*16,12,'#ffffe4')
  star(80+side*53,42+pose*10,6)
 }
}

export function bells(c:Ink,id:EvolutionId,wing:number,pose:number,skill:boolean){
 const {move,path,line,dot,oval,gem,shade,leaf,star}=painter(c)
 const pal=id==='nectar'?amber:id==='lotus'?rose:ice
 if(id==='nectar'){
  path('M44 46L42 20L63 31L79 6L96 31L116 20L113 46L81 61Z',shade(6,62,...gold),ink,3.5)
  line('M51 39L78 50L107 39','#98401e',5)
  gem(80,35,14,amber)
 }else if(id==='lotus'){
  for(let i=-1;i<=1;i++)leaf(81,54,36,i*.95+wing*.07+pose*.05,rose,ink)
  oval(81,51,14,8,'#d03377',ink,2)
  dot(81,47,9,shade(38,56,...gold),ink,2)
  star(78,44,6)
 }else{
  move(78,39,wing*.09-pose*.13,()=>{
   path('M-29 8C-12 -2 -27 -31 5 -34Q-1 -18 14 -17Q30 -13 26 7L10 19L-8 19Z',shade(-35,18,...ice),ink,3)
   line('M-14 2Q-9 -1 -12 -12Q-3 -3 4 -13','#fff9bf',3)
   gem(5,6,12,jade)
  })
 }
 for(const side of [-1,1])move(81+side*37,104-pose*11,-side*(.28+wing*.15+pose*.37),()=>{
  line('M0 -6V23',ink,6)
  dot(0,29,6,pal[2],ink,2.5)
  path('M-15 23Q-10 18 -11 11C-12 -5 12 -5 11 11Q10 19 15 23V26H-15Z',shade(0,26,...pal),ink,3)
  line('M-7 13Q-8 6 -3 5M-11 22H11','#fffac4',3)
  if(skill){
   star(0,14,11)
   line('M-19 12Q-23 18 -19 23M19 12Q23 18 19 23','#fff9b7',3)
  }
 },id==='nectar'?1.09:.95)
 gem(83,124,10,pal)
}

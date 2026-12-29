import type {EvolutionId} from '../game/evolution'
import {painter,outline as ink,gold,lime,jade,wood,type Ink} from './paint'

const basalt=['#f4e3c6','#bc9886','#776474','#42374f']
const thorn=['#ffe088','#ef6c42','#9a3546']

// Retain the original tree's face and antlers. The pauldrons, living branches
// and weapons move independently of the trunk on both sides.
export function wallArmor(c:Ink,id:EvolutionId,wing:number,pose:number,skill:boolean){
 const {move,path,line,leaf,shade,gem,glow,star}=painter(c)
 const stone=id==='bastion',briar=id==='bramble'
 const pal=stone?gold:briar?thorn:jade
 for(const side of [-1,1])move(80,0,0,()=>{
  move(44,56,.048*wing+.08*pose,()=>{
   if(stone){
    path('M-24 -9L-18 -36L-5 -38L-3 -28L8 -30L7 -42L21 -45L28 -12L17 8Z',shade(-45,6,...basalt),ink,3.5)
    line('M-18 -19L21 -29M-14 -13L3 -16L6 -4','#fff0b9',2.6)
    gem(13,-15,8,gold)
   }else if(briar){
    path('M-30 -19L-19 -46L-6 -29L20 -47L17 -20L29 -16L5 4Z',shade(-46,3,...lime),ink,3.4)
    leaf(4,1,30,.87,thorn,ink)
    line('M-13 -20L10 -35L2 -13','#faff8f',2.7)
   }else{
    path('M-22 -4Q-18 -31 21 -41Q5 -31 4 -21L27 -26L19 -6L31 0Q15 13 -22 -4Z',shade(-39,7,...wood),ink,3.4)
    line('M-10 -9Q12 -14 18 -21M-5 -6L18 -3','#9fffd0',3)
    gem(-3,-15,9,jade)
   }
  })
  move(44+side*pose*3,107-pose*7+wing*2,.07*wing-.12*pose,()=>{
   if(stone){
    path('M-25 -17L-4 -32L21 -27L30 -8L24 22L2 37L-22 23Z',shade(-32,33,...basalt),ink,4)
    path('M-18 -13L-2 -23L19 -18L20 6L5 25L-12 16Z',shade(-23,26,...wood),ink,2.5)
    line('M-17 -7L3 4L19 -9M3 4L4 18','#ffdc7b',3.5)
   }else if(briar){
    for(let i=-1;i<=1;i++)move(-2,i*13,i*.45,()=>{
     path('M-8 -10L12 -12L28 0L8 10L-9 10Z',shade(-12,10,...thorn),ink,3)
     line('M4 -7L18 -3','#fff0ae',2.2)
    })
    path('M-24 -19L-5 -25L10 -9L6 18L-12 30L-24 11Z',shade(-24,28,...lime),ink,3.4)
   }else{
    path('M-23 -6Q-14 -40 17 -29L26 -11L12 -14Q31 7 20 28L9 18L4 34L-15 16Z',shade(-28,30,...wood),ink,3.6)
    line('M-15 3L-7 15L0 7L13 16M-11 -10Q-8 -20 9 -20','#71efb4',3)
    leaf(0,-21,30,.53,jade,ink)
   }
   // Fold the shield, flare the spines, or unfurl a curling tendril.
   // Each ultimate reads at board scale even without ambient effects.
   if(skill){
    if(stone){
     path('M-16 13L2 23L16 12L13 22L2 30L-13 23Z','#ffe5a0',ink,2)
     line('M-18 -13L-1 -22L16 -13','#fff8c1',4)
    }else if(briar){
     move(2,-16,.35*pose,()=>{
      path('M-10 7Q-4 -12 14 -24L9 -7L19 -9L11 4Z',shade(-24,6,...thorn),ink,2.7)
      line('M-4 2L8 -14','#fff5ad',3)
     })
    }else{
     const vine='M-15 12Q-6 35 11 25Q29 13 18 0Q12 -6 8 3Q6 9 13 9'
     line(vine,ink,8);line(vine,'#8cffba',4)
    }
   }
   gem(-5,-3,skill?13:9,pal)
   if(skill){
    glow(-5,-3,27,pal[1]+'be')
    star(-4,-3,13+pose*4,pal[0],pose)
   }
  })
 },side,1)
 path('M54 28L80 37L106 28L99 50L82 60L62 50Z',shade(30,59,...(stone?basalt:briar?lime:wood)),ink,3)
 gem(81,44,11,pal)
 if(skill){
  glow(80,111,33,pal[1]+'ad')
  for(let i=-1;i<=1;i++)star(80+i*14,110-Math.abs(i)*9,9,pal[0],pose)
 }
}

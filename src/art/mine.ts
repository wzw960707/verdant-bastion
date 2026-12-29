import type {MineId} from '../game/mine'
import {flame,gold,jade,outline as ink,painter,violet,type Ink} from './paint'

// Keep the cream face and red boots of the original. The brim pivots about
// the forehead while the two hands and the hanging spores move independently.
export function mushroom(c:Ink,id:MineId,w:number,p:number,skill:boolean){
 const {move,path,line,oval,dot,star,gem,shade,grad,leaf}=painter(c)
 const basalt=['#ffd889','#b45a47','#592e42','#302539']
 const forest=['#eeffbf','#77efba','#269d96','#246379']
 const sky=['#ffe6ff','#c087ff','#7653ca','#342663']
 function hand(x:number,y:number,angle:number){
  move(x,y,angle,()=>{
   oval(0,0,11,9,shade(-9,9,...flame),ink,2.8)
   oval(-3,-3,4,2,'#fff3be')
  })
 }
 move(81,73-5*p,w*.023-p*.045,()=>{
  if(id==='magma'){
   // Basalt plates, open crater and a flame with a separate inner tongue.
   move(0,-35,w*.08,()=>{
    path('M-20 6Q-24 -7 -15 -14L-12 -6Q-6 -13 -2 -27Q10 -21 12 -8L18 -15Q25 -4 19 6Z',shade(-28,7,...flame),ink,3)
    path('M-10 5Q-9 -7 0 -16L4 -5L10 -10L10 4Z','#fff4a0','')
   },skill?1.19:1,skill?1.06:1)
   path('M-62 1L-54 -24L-44 -27L-40 -39L-26 -38L-23 -50Q2 -38 27 -49L29 -34L43 -31L45 -23L55 -21L64 0Q14 -5 -19 1L-42 8Z',shade(-50,5,...basalt),ink,4)
   path('M-25 -48Q-3 -39 27 -47L22 -33L26 -19L13 -30L8 -8L1 -26L-12 -32L-17 -19Z',shade(-47,-6,...flame),ink,2.4)
   line('M-36 -32L-26 -21L-33 -16L-26 -5M44 -19L34 -10L40 -5',skill?'#fffdd6':'#ffb031',4)
   for(const side of [-1,1])move(side*47,-8,side*.2,()=>{
    path('M-13 -2L-6 -11L10 -9L15 1L10 11L-7 10Z',shade(-11,11,...basalt),ink,2.5)
    dot(0,0,5,'#fff0a0',ink,2)
   })
   gem(1,-12,skill?15:11,skill?gold:flame,ink)
   if(skill)for(const side of [-1,1])star(side*47,-32,10,'#fff49a',w*.25)
  }else if(id==='silk'){
   // A pleated parasol, woven scallops and dew suspended from the rim.
   for(const side of [-1,1])move(53*side,-4,side*(.13+p*.26)+w*.11,()=>{
    line('M0 0Q-5 16 0 31M7 1Q11 13 8 19','#183842',5)
    line('M0 0Q-5 16 0 31M7 1Q11 13 8 19','#ffefb0',2)
    gem(0,35,7,jade);dot(8,20,4,'#ffe78f',ink,2)
   })
   path('M-68 -2Q-47 -12 -36 -33Q-27 -51 -3 -49Q19 -53 35 -34Q48 -14 67 -4Q54 9 39 1Q26 -7 13 0Q0 6 -13 0Q-28 -7 -40 3Q-53 12 -68 -2Z',shade(-50,5,...forest),ink,3.6)
   for(const side of [-1,1])move(0,0,0,()=>{
    line('M-4 -46Q-15 -32 -16 -5M-9 -46Q-30 -32 -40 -3','#225767',3)
    line('M-5 -42Q-12 -31 -14 -16M-11 -42L-25 -28','#d6ffd8',2.6)
    line('M-59 -5Q-47 -3 -36 -16Q-22 -9 -15 -20Q-7 -12 0 -15','#fff4c0',2.6)
    for(const [x,y,r] of [[-33,-22,5],[-23,-30,3],[-47,-11,3]])dot(x,y,r,'#fffbe1')
   },side,1)
   for(let i=0;i<5;i++)leaf(-2,-44,skill?19:16,i*1.257+w*.12,['#ffeed9','#ff9fa6','#cf4270'])
   gem(-2,-44,7,gold)
   if(skill)for(const side of [-1,1])star(side*49,-26,10,'#edfff3',w*.5)
  }else{
   // A swept cap that trails a comet tail. Gold bands follow the curve
   // all the way from the tip to the large star above the brow.
   path('M-63 -47Q-25 -31 3 -46Q35 -60 50 -22L64 -11L60 3Q29 -9 -9 -1Q-45 10 -58 1L-40 -14Q-57 -15 -68 -28L-39 -25Z',shade(-48,7,...sky),ink,3.8)
   path('M-59 -43Q-25 -23 -2 -35Q32 -49 47 -16Q26 -37 -4 -24Q-33 -10 -59 -43Z',shade(-43,-20,...gold),ink,2)
   line('M-48 -1Q-23 -15 1 -12T50 -8','#ffc660',4)
   for(const [x,y,r] of [[-31,-23,5],[-5,-18,6],[44,-14,5],[-16,-6,3]])star(x,y,r)
   move(18,-23,w*.17+p*.24,()=>{
    path('M0 -21L6 -8L20 -6L10 4L12 17L0 10L-13 17L-10 3L-20 -7L-6 -9Z',shade(-21,17,...gold),ink,3)
    gem(0,-1,8,skill?flame:violet)
    if(skill)star(-3,-3,14)
   })
  }
 })
 if(id==='magma'){
  for(const side of [-1,1])move(81+side*(49+p*4),119-12*p,side*(.24+p*.3),()=>{
   path('M-16 -10L-11 -21L6 -23L15 -15L18 6L9 18L-12 16L-18 8Z',shade(-22,18,...basalt),ink,3.8)
   line('M-12 -5L-4 -10L4 -5L12 -10M-12 5L-4 0L4 5L12 0',skill?'#fff8ac':'#ff8537',4)
   dot(-6,10,2,'#ffcd68')
  })
 }else if(id==='silk'){
  for(const side of [-1,1]){
   move(81,120,0,()=>{
    leaf(-2,0,39,-1.95-p*.3,forest)
    leaf(-18,3,36,-1.35-p*.31,forest)
   },side,1)
   hand(81+side*38,126-13*p,side*.5)
  }
  gem(81,121,9,jade)
  if(skill)for(let i=0;i<3;i++)oval(81,123-i*6,49+i*9,9+i*4,'','#caffda',2.4)
 }else{
  move(46,116,-p*.17,()=>{
   path('M9 -5Q-17 -5 -33 -30Q-37 -8 -21 0L-34 0Q-27 17 -9 17L-8 25L12 6Z',shade(-33,23,...sky),ink,3)
   line('M-28 -15L-7 3M-24 6L-7 9','#f5caff',3)
  })
  hand(51,118-5*p,-.4)
  move(127,110-14*p,.3+p*.36,()=>{
   line('M0 -17V26',ink,9);line('M0 -17V26','#e5a550',4)
   dot(0,-15,15,grad(-4,-21,21,...sky),ink,3)
   star(0,-15,skill?19:12,'#fff49b',w*.2)
  })
  hand(124,117-14*p,-.5)
 }
}

// The unit leaves the simulation in one step. Replay only its painted pose,
// at the original cell, so no target, health bar or selection can linger.
export function drawDetonation(c:Ink,id:MineId,pic:HTMLCanvasElement,color:string,x:number,y:number,tx:number,ty:number,t:number){
 const {move,oval,line,star,dot}=painter(c)
 const jump=Math.sin(t*Math.PI),reach=Math.min(1,t*3)
 c.save()
 c.globalAlpha=Math.min(1,(1-t)*1.65)
 const endX=x+(tx-x)*reach,endY=y+(ty-y)*reach
 const arc=`M${x} ${y-12}Q${(x+endX)/2} ${(y+endY)/2-46} ${endX} ${endY-7}`
 line(arc,ink,7);line(arc,color,4)
 star(endX,endY-7,10+jump*8,'#fff1af',t*3)
 move(x,y+30-26*jump,-.09*jump,()=>{
  c.drawImage(pic,-55,-97,110,110)
 },1-.3*t,1-.24*t)
 if(reach===1){
  const r=22+50*t
  oval(tx,ty+25,r,r*.34,'',color,3)
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3+t
   const px=tx+Math.cos(a)*r,py=ty+14+Math.sin(a)*r*.52
   if(id==='silk')dot(px,py,5,'#e7fff0',color,2)
   else if(id==='magma')line(`M${px} ${py}l${Math.cos(a)*9} -14`,color,5)
   else star(px,py,9,color,t)
  }
 }
 c.restore()
}

import type {RabbitId} from '../game/rabbit'
import {painter,outline as ink,gold,jade,violet,type Ink} from './paint'

const sunset=['#fff3bd','#ffad56','#e45544','#87375c']
type Brush=ReturnType<typeof painter>

function snowflake({move,line,dot}:Brush,x:number,y:number,r:number,spin:number){
 move(x,y,spin,()=>{
  for(let i=0;i<6;i++)move(0,0,i*Math.PI/3,()=>{
   line('M0 0V-11M-3 -9L0 -6L3 -9','#513c82',4)
   line('M0 0V-11M-3 -9L0 -6L3 -9','#dbfcff',2)
  })
  dot(0,0,3,'#fff')
 },r/12)
}

// Ears keep their own hinges. The courier's kite and the trailing scarf
// sit behind the face so the original expression still reads on a hand card.
export function rabbitEars(c:Ink,id:RabbitId,w:number,p:number,skill:boolean){
 const brush=painter(c)
 const {move,shade,path,line,oval,dot,gem}=brush
 const bow=id==='gale',kite=id==='kite',pal=bow?jade:kite?sunset:violet
 const silk=shade(43,129,...pal)
 if(kite){
  move(33,77,-.21+w*.07-p*.13,()=>{
   line('M0 20Q-13 47 4 54T-3 64',ink,6)
   line('M0 20Q-13 47 4 54T-3 64','#ffcd59',3)
   path('M0 -42L26 -9L0 29L-25 -9Z',shade(-42,29,...sunset),ink,3.5)
   path('M0 -40L0 -8L-23 -9ZM0 -8L24 -8L0 26Z','#fff4b5','')
   line('M-24 -9Q0 -15 25 -9M0 -40V27','#893a46',2)
   gem(0,-10,7,jade)
  })
 }else if(bow){
  move(54,105,.11*w-.13*p,()=>{
   path('M8 0Q-9 -37 -36 -41L-25 -26L-39 -22Q-14 -10 -19 25L2 16Z',shade(-39,22,...jade),ink,3.5)
   line('M-29 -25Q-12 -17 -9 7','#efffc7',3)
  })
 }else{
  path('M50 72Q6 71 13 118L4 134Q29 146 53 135L71 107Z',silk,ink,3.3)
  line('M19 121Q16 97 32 87M12 131Q35 140 47 122','#fae9ff',3)
  snowflake(brush,25,113,12,w*.2+p)
 }
 for(const i of [-1,1]){
  const angle=bow?i*.64-.26:kite?i*.52+.15:i*.23
  move(78+19*i,64,angle+i*(w*.065+p*.12),()=>{
   path('M-12 3Q-24 -37 -6 -57Q0 -63 8 -56Q24 -36 11 1Z',shade(-59,0,'#fff','#fffbef','#e8c8ae'),ink,3.6)
   oval(0,-30,8,21,shade(-54,-12,...pal),'#945b70',1.6)
   line('M-5 -38Q-4 -47 0 -47','#fffdea',2.2)
   if(bow){
    path('M-16 -30Q-1 -23 15 -35L16 -23L-14 -16Z',shade(-32,-15,...gold),ink,2.5)
    gem(-2,-25,5,jade)
   }else if(kite){
    path('M-13 -35Q3 -30 15 -40L13 -26Q0 -20 -15 -25Z',shade(-40,-24,...sunset),ink,2)
    dot(0,-31,4,'#fff7b1',ink,1.5)
   }else{
    line('M-15 -23L-2 -35L15 -21',ink,9)
    line('M-15 -23L-2 -35L15 -21','#b392ed',5)
    gem(-1,-33,7,gold)
   }
  })
 }
 if(skill&&id==='rime')snowflake(brush,133,39,12,w*.4)
}

export function rabbitGear(c:Ink,id:RabbitId,w:number,p:number,skill:boolean){
 const brush=painter(c)
 const {move,path,line,shade,oval,gem,star,dot}=brush
 const pal=id==='gale'?jade:id==='kite'?sunset:violet
 const metal=shade(38,65,...gold)
 path('M36 99Q70 122 119 99L119 112Q83 134 39 113Z',shade(98,124,...pal),ink,3)
 line('M43 105Q69 120 107 110','#fff6c5',2.5)
 if(id==='gale'){
  path('M32 74Q54 27 115 49L104 60Q60 47 32 74Z',shade(42,75,...jade),ink,3)
  path('M58 53Q27 49 20 23L32 31L37 16Q58 25 58 53Z',metal,ink,3)
  line('M31 32L56 51','#dd7335',2)
  gem(55,54,9,jade)
  move(119+5*p,111-p*7,-.21+.18*p,()=>{
   line(`M-5 -34L${-30-p*8} 0L-7 33`,'#fffcba',2.5)
   path('M-12 -38Q22 -21 11 0Q22 21 -14 36L-5 19L-11 17L1 0L-10 -17L-3 -17Z',shade(-37,35,...jade),ink,3)
   path('M-39 0L-21 -7L14 -4L14 5L-21 6Z',shade(-7,6,...gold),ink,2.7)
   path('M8 -8L29 0L8 8L12 0Z',skill?'#fffec7':'#81ffdf',ink,2.3)
   gem(-7,0,6,jade)
  })
 }else if(id==='kite'){
  path('M39 62Q46 35 80 37Q106 37 121 55L110 60L92 54L55 63Z',shade(38,66,...sunset),ink,3)
  path('M40 56Q76 44 112 55Q100 69 78 62L62 63Z',metal,ink,2.5)
  gem(79,49,8,jade)
  move(116+5*p,111-10*p,-.43+.45*p+.06*w,()=>{
   line('M-21 13Q-25 31 4 27Q24 24 18 -8',ink,4)
   line('M-21 13Q-25 31 4 27Q24 24 18 -8','#ffd575',2)
   path('M-22 -15H21V15H-22Z',shade(-16,15,'#fffcea','#ffdf96'),ink,3.2)
   path('M-22 -15L0 3L21 -15Z','#fffcef',ink,2.1)
   dot(0,2,7,shade(-5,7,...sunset),ink,2)
   star(0,2,5)
   if(skill)for(const i of [-1,1])move(16*i,-12,.84*i,()=>{
    path('M-4 4Q-12 -7 1 -21L7 -9L4 2Z','#fff9d9',ink,2.3)
   })
  })
 }else{
  path('M40 61Q52 37 84 41Q114 39 123 61L111 55L88 65L62 56Z',shade(41,63,...violet),ink,3)
  snowflake(brush,87,52,13,w*.17)
  move(123+5*p,109-p*12,-.28+.37*p+w*.12,()=>{
   path('M7 -34Q-28 -5 13 19Q-15 23 -22 -3Q-26 -27 7 -34Z',shade(-34,20,...gold),ink,3)
   dot(2,17,6,'#ffd15b',ink,2.5)
   path('M-14 11Q-7 5 -9 -5Q-6 -20 4 -18Q16 -16 15 -4L20 8Q6 15 -14 11Z',shade(-18,14,...violet),ink,3)
   line('M-11 5Q1 10 16 4','#fffdb2',3)
   star(3,-5,7)
   if(skill)snowflake(brush,14,-26,10,w)
  })
 }
 const fur=shade(102,130,'#fff','#fff0dc','#e2ad82')
 oval(77-5*p,115,11,9,fur,ink,2.6,-.33)
 oval(112+4*p,124-p*7,10,8,fur,ink,2.6,-.44)
 if(skill){
  star(28,67+w*3,11,'#ffef91',w*.17)
  star(131,63-w*5,9,'#fffed8')
 }
}

// Keep the payload itself opaque when bloom and particles are disabled.
export function rabbitShot(brush:Brush,id:RabbitId,color:string){
 const {path,line}=brush
 line('M-25 -5L-11 -3M-20 6L-9 4',color,3)
 if(id==='gale'){
  path('M-15 -8L-1 -4L-2 -9L17 0L-2 9L-1 4L-15 8L-9 0Z',color,ink,2.5)
  line('M-8 0H10','#ffffd3',2.3)
 }else if(id==='kite'){
  path('M-14 -11L16 0L-12 10L-6 0Z',color,ink,2.6)
  path('M-6 0L16 0L-12 10Z','#fff8ce',ink,1.8)
 }else snowflake(brush,0,0,12,0)
}

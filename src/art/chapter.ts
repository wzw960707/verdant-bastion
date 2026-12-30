import {rng} from '../game/content'
import {painter, type Ink} from './paint'

// Sky, horizon, distant hills, near bank, light. Keep the sun and the
// character on the same side of the crop as the banner changes shape.
const palettes={
 forest:['#106882','#ffe8a0','#57af82','#12584e','#fff585'],
 tide:['#256dbe','#a9ffff','#4eacc3','#174b75','#9fffe3'],
 lava:['#8d2f56','#ffc674','#b7433d','#49203c','#ffcd61'],
 frost:['#3072b5','#dffffa','#6eafde','#314b80','#ccffff'],
 storm:['#462785','#fdc4ff','#8153ab','#291d59','#ffe581'],
 citadel:['#127583','#fff4ad','#67ae7a','#134858','#a5ff81'],
 ruins:['#854641','#ffde86','#be7942','#492b38','#fff5ab'],
 rift:['#28155d','#d697fa','#624aaf','#221d56','#ffaafa']
}
export type Landscape=keyof typeof palettes

export function drawChapter(c:Ink,scene:Landscape){
 const [sky,horizon,hills,bank,light]=palettes[scene]
 const {box,shade,path,line,move,oval,dot,star,glow}=painter(c)
 const random=rng(1601)
 c.setTransform(2,0,0,2,0,0)
 box(0,0,800,180,0,shade(0,145,sky,horizon))
 glow(534,76,207,light+'ce')
 dot(534,76,48,'#fff8cdac')
 dot(534,76,41,'#ffffdb')
 for(let i=0;i<22;i++){
  oval(random()*800,8+random()*92,18+random()*95,1+random()*4,'#fffdd839')
 }
 if(scene==='storm'){
  line('M708 -5l-48 40 28 1-59 57 18-42-22-2 32-52',light,4)
  line('M655 50l-40 5-16 21','#fffde6',2)
 }
 // Parallax layers in silhouette, with a clear gap around the setting sun.
 for(let layer=0;layer<2;layer++){
  const color=layer?bank:hills
  for(let i=0;i<15;i++){
   const x=i*62+random()*28,y=38+random()*49+layer*24+Math.max(0,49-Math.abs(530-x)*.29)
   move(x,y,0,()=>{
    path('M-105 132L-40 49 -13 29 0 0 23 33 36 39 103 132Z',color,'')
    path('M0 0L-9 42 -28 45 -41 69 -63 92 -40 49 -13 29Z',scene==='frost'?'#efffff':'#fff3af40','')
    if(scene==='lava')line('M0 2L-6 24 8 35 -19 76',light,3)
   })
  }
 }
 box(0,132,800,48,0,shade(132,181,light,hills,bank))
 for(let i=0;i<90;i++)oval(random()*800,133+random()*43,4+random()*28,random()*1.4,'#fffece79')
 for(const x of [308,374,409,685,724,771]){
  const height=34+random()*68
  move(x,150,0,()=>{
   if(scene==='citadel'||scene==='ruins'){
    box(-15,-65,30,73,2,bank)
    path('M-23 -60L0 -102 23 -60Z',bank,'')
    for(const y of [-51,-32,-13])box(-3,y,6,10,3,light)
   }else if(scene==='forest'||scene==='frost'){
    path('M-3 8V-15L-30 -9 -13 -36 -22 -31 -10 -62 -16 -59 0 -108 16 -59 10 -62 22 -31 13 -36 30 -9 3 -15V8Z',bank,'')
   }
  },height/80)
 }
 path('M0 69Q235 104 347 146L477 181H0ZM800 96Q733 150 682 151L526 181H800Z',bank,'')
 for(let i=0;i<42;i++){
  const x=300+random()*500,y=random()*180
  glow(x,y,12,light+'77')
  star(x,y,1+random()*4,'#fffdda')
 }
}

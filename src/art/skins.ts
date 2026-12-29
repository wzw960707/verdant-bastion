import type {GuardSkin} from '../game/skins'
import {outline,painter,tau,type Ink} from './paint'

// Recolour the finished rig once on an atlas miss. Keep the source alpha,
// ink, specular highlights and some of the evolution's own material colour.
const ramps=new Map<GuardSkin['motif'],Uint8ClampedArray>()
function rampFor(skin:GuardSkin){
 const cached=ramps.get(skin.motif)
 if(cached)return cached
 const ramp=new Uint8ClampedArray(256*3)
 const stops=skin.colors.map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)))
 for(let v=0;v<256;v++){
  const step=v<165?0:1,t=step?(v-165)/90:Math.max(0,(v-60)/105)
  for(let k=0;k<3;k++)ramp[3*v+k]=stops[step][k]*(1-t)+stops[step+1][k]*t
 }
 ramps.set(skin.motif,ramp)
 return ramp
}

export function dressGuard(c:Ink,skin:GuardSkin,pose:number,wing:number){
 const ramp=rampFor(skin)
 const image=c.getImageData(0,0,c.canvas.width,c.canvas.height),pixels=image.data
 for(let i=0;i<pixels.length;i+=4){
  if(!pixels[i+3])continue
  const r=pixels[i],g=pixels[i+1],b=pixels[i+2]
  const hi=Math.max(r,g,b),lo=Math.min(r,g,b)
  if(hi<60||lo>218)continue
  const tone=(hi*2+r+g+b)/5|0
  const mix=Math.min(.86,(hi-60)/80,(218-lo)/65,(hi-lo)/70)
  for(let k=0;k<3;k++)pixels[i+k]+=(ramp[3*tone+k]-pixels[i+k])*mix
 }
 c.putImageData(image,0,0)
 const [deep,base,light]=skin.colors
 const {path,oval,move,grad,line,shade,star,dot}=painter(c)
 const gleam=shade(-14,12,'#ffffff',light,base)
 const swish=wing*1.6-pose*3
 // Behind the silhouette, so the face, weapon and branch-specific armour
 // stay in front, even on the mushroom's detonation and festival hit poses.
 c.save()
 c.globalCompositeOperation='destination-over'
 for(const side of [-1,1]){
  move(80,80,0,()=>{
   if(skin.motif==='blossom'||skin.motif==='tide'){
    for(let i=0;i<3;i++)move(40,16,-.36+i*.47+swish*.012,()=>{
     path('M-8 5Q-13 -27 25 -43Q27 -10 -8 5Z',shade(-43,4,light,base,deep),outline,2.4)
    })
   }else if(skin.motif==='frost'||skin.motif==='ember'){
    move(47,8,swish*.016,()=>{
     const d=skin.motif==='frost'?'M-23 37L2 -29L20 -42L17 -11L3 13L14 11L-2 40Z':
      'M-19 45Q4 21 1 -2Q0 -18 21 -32Q10 -10 22 2Q30 22 -19 45Z'
     path(d,shade(-34,41,light,base,deep),outline,2.6)
    })
   }else{
    for(let i=0;i<4;i++)move(0,0,i*.38+swish*.01,()=>{
     path('M39 -30L46 -58L53 -28Z',light,deep,2.3)
    })
   }
   path('M0 7Q35 8 49 33L63 55L39 49L45 61Q16 57 0 40Z',shade(9,58,base,deep),light,2.5)
  },side,1)
 }
 if(skin.rarity==='传说'){
  oval(80,73,65,64,'',light,3.5)
  oval(80,73,60,59,'',base,2)
 }
 oval(80,78,72,72,grad(80,78,72,deep+'aa',base+'60',base+'00'))
 c.restore()

 // A contrasting clasp and an orbiting crest remain legible at hand-card size.
 function crest(x:number,y:number,scale:number){
  move(x,y,swish*.025,()=>{
   if(skin.motif==='blossom'){
    for(let i=0;i<5;i++)move(0,0,tau*i/5,()=>{
     path('M0 1Q-12 -12 -3 -15L0 -12L3 -15Q12 -12 0 1Z',gleam,deep,1.8)
    })
    dot(0,0,4,light,deep,2)
   }else if(skin.motif==='moon'){
    path('M5 -15A15 15 0 1 0 14 7Q-9 10 5 -15Z',gleam,deep,2.2)
    star(8,-4,7,light)
   }else if(skin.motif==='frost'){
    for(let i=0;i<6;i++)move(0,0,tau*i/6,()=>{
     line('M0 1V-15M-5 -11L0 -6L5 -11',deep,5)
     line('M0 1V-15M-5 -11L0 -6L5 -11',light,2.5)
    })
    dot(0,0,4,base,light,2)
   }else if(skin.motif==='tide'){
    path('M0 -16C-3 -10 -15 -2 -12 6A13 13 0 0 0 12 6C15 -2 4 -9 0 -16Z',gleam,deep,2.5)
    line('M-6 2Q-6 8 1 8','#fff',3)
   }else if(skin.motif==='ember'){
    path('M-2 -16Q10 -8 7 -1L12 -5C21 16 -15 24 -13 1L-8 4Q-9 -3 -2 -16Z',gleam,deep,2.5)
    path('M-5 7L1 -3L5 8L0 13Z',deep,'')
   }else{
    for(let i=0;i<8;i++)move(0,0,i*tau/8,()=>path('M-4 -6L0 -16L4 -6Z',light,deep,1.7))
    dot(0,0,8,gleam,deep,2)
   }
  },scale)
 }
 crest(24,35+swish,.95)
 crest(121,122+swish*.4,.72)
 star(45,15+swish*.55,6,light)
 star(141,96-swish,7,light)
}

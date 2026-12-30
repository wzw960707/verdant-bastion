import type {GuardSkin} from '../game/skins'
import {flame,outline,painter,tau,type Ink} from './paint'

// Apply the CSS hue-rotate matrix on the atlas miss. This also works on
// canvases without filter support and leaves the source alpha untouched.
export function recolorGuard(c:Ink,degrees:number){
 const angle=degrees*tau/360,cos=Math.cos(angle),sin=Math.sin(angle)
 const image=c.getImageData(0,0,c.canvas.width,c.canvas.height),pixels=image.data
 for(let i=0;i<pixels.length;i+=4){
  if(!pixels[i+3])continue
  const r=pixels[i],g=pixels[i+1],b=pixels[i+2],luma=.213*r+.715*g+.072*b
  pixels[i]=luma+(r-luma)*cos+(b-luma)*sin
  pixels[i+1]=luma+(g-luma)*cos+(.143*r+.14*g-.283*b)*sin
  pixels[i+2]=luma+(b-luma)*cos+(luma-r)*sin
 }
 c.putImageData(image,0,0)
}

// Recolour the finished rig once on an atlas miss. Keep the source alpha,
// ink, specular highlights and some of the evolution's own material colour.
// Classic palettes are shared. The three new series have individual dyes
// per guard, so caching by motif would give every guard the first one's dye.
const ramps=new Map<GuardSkin['colors'],Uint8ClampedArray>()
function rampFor(skin:GuardSkin){
 const cached=ramps.get(skin.colors)
 if(cached)return cached
 const ramp=new Uint8ClampedArray(256*3)
 const stops=skin.colors.map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)))
 for(let v=0;v<256;v++){
  // Keep the contrasting trim out of the fabric's midtones. Mixing
  // complementary dyes halfway across the cloth would turn it grey.
  const step=v<165?0:1,t=step?((v-165)/90)**2:Math.max(0,(v-60)/105)
  for(let k=0;k<3;k++)ramp[3*v+k]=stops[step][k]*(1-t)+stops[step+1][k]*t
 }
 ramps.set(skin.colors,ramp)
 return ramp
}

// Local emblems sit on the hood, hat, headband or shell of the corresponding
// guard. Keep them above the eyes and clear of the moving weapon hand.
const emblems:readonly [x:number,y:number,mark:string][]=[
 [88,39,'M-7 7L7 -7M0 -7H7V0M-3 3H-8M-3 3V8'], // arrow
 [84,50,'M-8 4H8Q5 2 5 -2A5 5 0 0 0 -5 -2Q-5 2 -8 4M-1 8H1'], // bell
 [84,40,'M-7 -6L0 -8L7 -6V0Q7 5 0 9Q-7 5 -7 0ZM0 -4V4'], // shield
 [88,46,'M1 8Q-9 6 -6 -3L-3 0L0 -9Q12 3 1 8ZM1 7V3'], // flame
 [81,40,'M-5 7L-8 -2L8 -8L5 -1L-2 1M5 -1L1 5L-5 7'], // wing
 [77,40,'M-3 8L3 -8M-5 -4L5 4M-7 3L7 -3M-5 7L5 -7'], // spark
 [84,38,'M-3 7Q-13 -2 -5 -5Q0 -12 5 -5Q13 -2 3 7ZM0 6V-4'], // shell
 [69,43,'M-9 1Q0 -15 9 1ZM-3 1V7H3V1'], // cap
 [88,43,'M-7 5L-9 -5L-4 -2L0 -8L4 -2L9 -5L7 5ZM-5 8H5'], // crown
 [87,51,'M-2 7Q-12 -6 -6 -8Q-2 -8 0 3Q2 -8 6 -8Q12 -6 2 7Z'], // ears
 [98,57,'M-6 -7V1A6 6 0 0 0 6 1V-7M-8 -6H-4M4 -6H8'], // magnet
 [85,51,'M-7 7L7 -7M7 7L-7 -7M-8 2L-3 7M3 7L8 2'], // blades
 [80,39,'M-4 -8H4M-4 5H4M0 5V9M-4 -5H4Q10 0 4 5H-4Q-10 0 -4 -5Z'], // lantern
 [76,41,'M-9 1L-5 7H5L9 1ZM-2 0V-8L6 -2'], // junk
 [77,40,'M-7 -6Q-10 4 0 5Q10 4 7 -6M0 -7V8M-4 8H4'], // lyre
 [70,41,'M-5 0A5 5 0 1 0 5 0A5 5 0 1 0 -5 0M-9 -5V5L-5 0ZM9 -5V5L5 0Z'], // sweet
 [78,36,'M-8 -6H8V6H-8ZM-8 -6L0 1L8 -6'], // letter
 [78,37,'M0 -8V8M-5 -4H5M-8 1Q0 13 8 1'], // anchor
 [76,39,'M0 -9L3 -3L9 0L3 3L0 9L-3 3L-9 0L-3 -3Z'], // guiding star
 [75,41,'M0 8V-8M-6 -4L0 0L6 -4M-6 2L0 6L6 2'], // wheat
 [80,44,'M0 7Q-8 -1 0 -9Q8 -1 0 7ZM0 7Q-9 7 -9 -3L-4 -1M0 7Q9 7 9 -3L4 -1'], // lotus
 [81,44,'M3 -8A8 8 0 1 0 8 4Q-4 5 3 -8ZM5 -3V1M3 -1H7'] // crescent
]

function emblem(c:Ink,skin:GuardSkin,sway:number){
 const [x,y,mark]=emblems[skin.guard]
 const [deep,base,light]=skin.colors
 const {move,line,path,shade,dot,oval}=painter(c)
 move(x,y+sway*.12,sway*.01,()=>{
  if(skin.motif==='festival'){
   for(let i=0;i<4;i++)move(0,0,i*tau/4,()=>{
    oval(0,-10,5,7,base,light,1.7)
   })
   dot(0,0,12,deep,light,2.2)
  }else if(skin.motif==='astral'){
   path('M0 -19L6 -8L17 0L6 8L0 19L-6 8L-17 0L-6 -8Z',shade(-16,16,light,base,light),outline,2)
   dot(0,0,11,deep,light,1.5)
  }else{
   path('M-18 -6L-9 -12H9L18 -6V6L9 12H-9L-18 6Z',shade(-12,12,'#e1eff2',base,deep),outline,2.5)
   for(const x of [-14,14])dot(x,0,1.8,light,deep,1)
   path('M-11 -6L-6 -10H6L11 -6V6L6 10H-6L-11 6Z',deep,'')
  }
  line(mark,light,2.7)
 })
}

// destination-over places each stroke behind the previous one. Work from
// the fan ribs and foil edging back to the silk, leaving the rig in front.
function festival(c:Ink,[deep,base,trim]:GuardSkin['colors'],sway:number){
 const {move,shade,path,line,dot,oval,star,box}=painter(c)
 c.save()
 c.globalCompositeOperation='destination-over'
 for(const side of [-1,1])move(80,86,0,()=>{
  move(0,0,sway*.008,()=>{
   for(let i=0;i<5;i++)move(0,0,i*.31-.21,()=>{
    line('M12 -7L55 -46',trim,2.8)
    dot(49,-50,2.7,trim,deep,1)
    line('M41 -60Q50 -59 58 -46',trim,3)
    path('M9 -6L41 -60Q50 -59 58 -46L57 -42Z',shade(-57,0,base,deep),deep,2)
   })
  })
  line('M16 15Q59 9 66 46L54 41L51 51Q35 43 34 33',trim,2.8)
  path('M4 7Q66 4 70 53L55 46L51 56Q24 44 4 7Z',shade(9,55,deep,base,deep),outline,2.5)
 },side,1)
 c.restore()

 // Keep the lantern warm across the collection, with the silk's own trim.
 move(27,13,sway*.026,()=>{
  line('M0 0V44',deep,5)
  line('M0 0V44',trim,2.5)
  move(0,43,sway*.05,()=>{
   path('M0 -1L-5 15L-1 13L3 17L5 15Z',base,deep,2)
   line('M0 4V12',trim,1.8)
   dot(0,0,4,trim,deep,1.7)
  })
  oval(0,22,16,15,shade(8,36,...flame),deep,2.6)
  oval(0,22,9,14,'',trim,1.6)
  for(const y of [5,34])box(-8,y,16,5,2,trim,deep,1.8)
  star(0,21,9,'#fff8cd')
 })
 for(const [x,y,r] of [[130,25,7],[141,39,4],[32,126,5]]){
  star(x,y+sway,r,trim,.18)
 }
}

function astral(c:Ink,[deep,base,light]:GuardSkin['colors'],sway:number){
 const {move,grad,oval,glow,star,path,line,dot}=painter(c)
 c.save()
 c.globalCompositeOperation='destination-over'
 oval(80,80,74,36,'',light,3,-.63)
 oval(80,80,71,40,'',base,2,-.63)
 for(const side of [-1,1])move(80,81,0,()=>{
  line('M2 -69L43 -55L58 -27L69 -14L66 16L48 49',light,1.8)
  for(const [x,y] of [[43,-55],[58,-27],[69,-14],[66,16],[48,49]])dot(x,y,3.1,'#fff',light,1.6)
  path('M0 -40L48 -62L41 -41L67 -44L59 -27L72 -10L68 21L48 62L0 64Z',
   grad(34,0,54,deep,base,deep),base,2)
 },side,1)
 c.restore()
 // Bring the near arc across the feet. The two halves of the satellite's
 // ring pass behind and in front of the globe, respectively.
 move(28,34+sway,-.42+sway*.024,()=>{
  glow(0,0,23,light+'c0')
  oval(0,0,21,6,'',light,3.2)
  dot(0,0,14,grad(-6,-8,22,'#ffffff',light,base,deep),deep,2.4)
  line('M-21 0C-21 8 21 8 21 0',deep,5)
  line('M-21 0C-21 8 21 8 21 0','#ffe5b2',2.5)
 })
 move(80,112+sway*.5,-.13,()=>{
  line('M-69 -6C-66 35 50 48 70 -9',deep+'a0',6)
  line('M-69 -6C-66 35 50 48 70 -9',light,2.3)
  glow(52,15,15,base)
  star(52,15,13,'#fff3c4',sway*.05)
 })
 star(133,38-sway,9,light)
 star(124,19-sway,5,'white')
}

function mecha(c:Ink,[deep,metal,light]:GuardSkin['colors'],sway:number){
 const {move,path,shade,line,dot,box,glow}=painter(c)
 c.save()
 c.globalCompositeOperation='destination-over'
 for(const side of [-1,1])move(80,80,0,()=>{
  line('M38 -37L60 -58V-40L51 -30',light,4)
  path('M21 -9L41 -54L68 -69V-36L57 -21L69 -26L65 -6L49 8Z',
   shade(-68,3,'#e3ffff',metal,deep),outline,3)
  for(const y of [-6,6,18])line(`M58 ${y}l12 -6`,light,3.5)
  path('M40 -7L65 -25L74 -13V24L63 37H43Z',shade(-20,36,metal,deep),outline,3)
  path('M47 35H62L56 60L52 51L48 56Z',shade(36,59,'#fff',light,metal),deep,2)
 },side,1)
 c.restore()

 // External drive on the left shoulder, with a toothed wheel around a
 // recessed luminous hub. The rotor turns a few degrees on each attack.
 move(28,99+sway,-.16,()=>{
  path('M-17 -18L-7 -26H9L18 -18V20L7 28H-8L-17 17Z',
   shade(-26,28,'#e9fcff',metal,deep),outline,3)
  box(-9,17,18,5,1,deep,outline,1)
  line('M-6 19H5',light,2.2)
  move(0,-3,sway*.15,()=>{
   for(let i=0;i<8;i++)move(0,0,i*tau/8,()=>{
    path('M-4 -10L-3 -16H3L4 -10Z','#c2e7ed',deep,2)
   })
   dot(0,0,12,'#c2e7ed',deep,1.7)
   for(let i=0;i<4;i++)move(0,0,i*tau/4,()=>dot(0,-9,1.6,deep))
   dot(0,0,6,light,deep,2)
   glow(0,0,10,light+'a0')
  })
 })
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
 const swish=wing*1.6-pose*3
 if(skin.motif==='festival'||skin.motif==='astral'||skin.motif==='mecha'){
  if(skin.motif==='festival')festival(c,skin.colors,swish)
  else if(skin.motif==='astral')astral(c,skin.colors,swish)
  else mecha(c,skin.colors,swish)
  emblem(c,skin,swish)
  return
 }
 const [deep,base,light]=skin.colors
 const {path,oval,move,grad,line,shade,star,dot}=painter(c)
 const gleam=shade(-14,12,'#ffffff',light,base)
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

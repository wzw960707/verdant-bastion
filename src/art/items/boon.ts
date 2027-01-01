import {canvas,tau,type Ink} from '../paint'
import {item} from './illustrated'
import type {IconName} from './catalog'

export type BoonIconTier=0|1|2|3

type Theme={light:string;accent:string;deep:string;glow:string;metal:string}

const rarityThemes:readonly Theme[]=[
 {light:'#eaffd7',accent:'#55e4b7',deep:'#0d5261',glow:'#5dffd0',metal:'#9cf8d4'},
 {light:'#edffff',accent:'#58cfff',deep:'#173a81',glow:'#6cecff',metal:'#b4f5ff'},
 {light:'#fff1ff',accent:'#d995ff',deep:'#49207b',glow:'#d67dff',metal:'#f0c7ff'},
 {light:'#fffbe2',accent:'#ffbd45',deep:'#71351e',glow:'#ff9a3e',metal:'#fff0a1'},
]

const categoryThemes:Record<string,Theme>={
 单位:{light:'#eaffd7',accent:'#57d9a9',deep:'#0d5261',glow:'#5dffd0',metal:'#b7ffe2'},
 元素:{light:'#e9f8ff',accent:'#71cfff',deep:'#24428c',glow:'#65e6ff',metal:'#d8ffff'},
 经济:{light:'#fff8c9',accent:'#ffba44',deep:'#75401d',glow:'#ffd45a',metal:'#fff2ad'},
 地形:{light:'#f1ffd7',accent:'#8dd86e',deep:'#28583c',glow:'#9cff87',metal:'#e1ffb2'},
 召唤:{light:'#ffe9ff',accent:'#ef9bdb',deep:'#592a67',glow:'#f98fe2',metal:'#ffd8fa'},
 风险:{light:'#ffe7d5',accent:'#ff765f',deep:'#6b2637',glow:'#ff6d63',metal:'#ffd09e'},
 核心:{light:'#fff8ce',accent:'#ffc54b',deep:'#66341f',glow:'#ffb43d',metal:'#fff1a0'},
}

function themeFor(tier:BoonIconTier,category:string){
 const rarity=rarityThemes[tier]??rarityThemes[0]
 const categoryTheme=categoryThemes[category]??rarity
 return {
  light:categoryTheme.light,
  accent:categoryTheme.accent,
  deep:rarity.deep,
  glow:categoryTheme.glow,
  metal:rarity.metal,
 }
}

function kindFor(name:IconName){
 if(['fire','meteor','sun','ragePotion'].includes(name))return 'fire'
 if(['frost','moon','iceScroll'].includes(name))return 'frost'
 if(['bolt','gate'].includes(name))return 'arc'
 if(['dew','potion','springLantern'].includes(name))return 'water'
 if(['leaf','seed','bog','grain'].includes(name))return 'nature'
 if(['rock','shield','tower','crown'].includes(name))return 'metal'
 if(['ruins','book','crystal','star','prism'].includes(name))return 'arcane'
 return 'spark'
}

function drawSpark(c:Ink,x:number,y:number,r:number,color:string){
 c.save();c.translate(x,y);c.rotate(-.35)
 c.fillStyle=color;c.beginPath();c.moveTo(0,-r);c.lineTo(r*.24,-r*.24);c.lineTo(r,0);c.lineTo(r*.24,r*.24);c.lineTo(0,r);c.lineTo(-r*.24,r*.24);c.lineTo(-r,0);c.lineTo(-r*.24,-r*.24);c.closePath();c.fill();c.restore()
}

function drawDrop(c:Ink,x:number,y:number,r:number,theme:Theme){
 c.save();c.translate(x,y);c.beginPath();c.moveTo(0,-r);c.bezierCurveTo(r*.9,-r*.1,r*.7,r*.9,0,r);c.bezierCurveTo(-r*.7,r*.9,-r*.9,-r*.1,0,-r);c.closePath()
 const fill=c.createLinearGradient(0,-r,0,r);fill.addColorStop(0,theme.light);fill.addColorStop(.42,theme.accent);fill.addColorStop(1,theme.deep);c.fillStyle=fill;c.fill();c.strokeStyle=theme.metal;c.lineWidth=1.4;c.stroke();c.restore()
}

function drawLeaflet(c:Ink,x:number,y:number,r:number,angle:number,theme:Theme){
 c.save();c.translate(x,y);c.rotate(angle);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r*.7,-r*.2,-r*.45,-r*.9,0,-r);c.bezierCurveTo(r*.7,-r*.5,r*.85,-r*.1,0,0);c.closePath();const fill=c.createLinearGradient(0,-r,0,0);fill.addColorStop(0,theme.light);fill.addColorStop(.5,theme.accent);fill.addColorStop(1,theme.deep);c.fillStyle=fill;c.fill();c.strokeStyle=theme.metal;c.lineWidth=1.2;c.stroke();c.strokeStyle=theme.light;c.lineWidth=1;c.beginPath();c.moveTo(0,0);c.lineTo(0,-r*.8);c.stroke();c.restore()
}

function drawCrystal(c:Ink,x:number,y:number,r:number,theme:Theme){
 c.save();c.translate(x,y);c.beginPath();c.moveTo(0,-r);c.lineTo(r*.55,-r*.25);c.lineTo(r*.4,r);c.lineTo(-r*.45,r*.72);c.lineTo(-r*.6,-r*.18);c.closePath();const fill=c.createLinearGradient(-r,-r,r,r);fill.addColorStop(0,theme.light);fill.addColorStop(.45,theme.accent);fill.addColorStop(1,theme.deep);c.fillStyle=fill;c.fill();c.strokeStyle=theme.metal;c.lineWidth=1.2;c.stroke();c.strokeStyle='#ffffffaa';c.lineWidth=1;c.beginPath();c.moveTo(0,-r);c.lineTo(-r*.08,r*.58);c.lineTo(r*.4,r);c.stroke();c.restore()
}

function drawLightning(c:Ink,x:number,y:number,r:number,theme:Theme){
 c.save();c.translate(x,y);c.beginPath();c.moveTo(r*.12,-r);c.lineTo(-r*.55,r*.05);c.lineTo(-r*.08,r*.02);c.lineTo(-r*.28,r);c.lineTo(r*.62,-r*.18);c.lineTo(r*.1,-r*.16);c.closePath();c.fillStyle=theme.light;c.fill();c.strokeStyle=theme.metal;c.lineWidth=1.1;c.stroke();c.restore()
}

function drawMotif(c:Ink,name:IconName,theme:Theme){
 const kind=kindFor(name)
 c.save();c.globalAlpha=.78;c.lineCap='round';c.lineJoin='round'
 if(kind==='fire'){
  c.strokeStyle=theme.accent;c.lineWidth=2;c.beginPath();c.arc(0,0,101,-2.5,-1.65);c.stroke();c.beginPath();c.arc(0,0,98,.35,1.05);c.stroke()
  drawSpark(c,-87,-46,4,theme.light);drawSpark(c,84,49,3,theme.accent)
 }else if(kind==='frost'){
  for(const angle of [-2.5,-.7,.8]){const x=Math.cos(angle)*98,y=Math.sin(angle)*98;drawCrystal(c,x,y,7,theme)}
  c.strokeStyle=theme.metal;c.lineWidth=1.3;c.setLineDash([2,6]);c.beginPath();c.arc(0,0,106,-2.8,-.5);c.stroke();c.setLineDash([])
 }else if(kind==='arc'){
  drawLightning(c,-91,-39,7,theme);drawLightning(c,88,37,6,theme)
  c.strokeStyle=theme.accent;c.lineWidth=2;c.beginPath();c.moveTo(-98,20);c.lineTo(-83,9);c.lineTo(-91,-3);c.stroke();c.beginPath();c.moveTo(98,-14);c.lineTo(83,-1);c.lineTo(91,11);c.stroke()
 }else if(kind==='water'){
  drawDrop(c,-91,-37,7,theme);drawDrop(c,91,38,6,theme)
  c.strokeStyle=theme.metal;c.lineWidth=1.6;c.beginPath();c.arc(0,0,104,-2.8,-1.7);c.stroke();c.beginPath();c.arc(0,0,104,.25,1.2);c.stroke()
 }else if(kind==='nature'){
  drawLeaflet(c,-88,-43,10,-.65,theme);drawLeaflet(c,88,42,9,2.5,theme)
  c.strokeStyle=theme.accent;c.lineWidth=1.6;c.beginPath();c.arc(0,0,105,-2.9,-2.1);c.stroke();c.beginPath();c.arc(0,0,105,.3,1.1);c.stroke()
 }else if(kind==='metal'){
  for(const angle of [-2.35,-.78,.78,2.35])drawCrystal(c,Math.cos(angle)*99,Math.sin(angle)*99,6,theme)
  c.strokeStyle=theme.metal;c.lineWidth=2;c.beginPath();c.arc(0,0,105,-2.9,-2.1);c.stroke();c.beginPath();c.arc(0,0,105,.25,1.05);c.stroke()
 }else if(kind==='arcane'){
  c.strokeStyle=theme.accent;c.lineWidth=1.5;c.setLineDash([1,5]);c.beginPath();c.arc(0,0,103,0,tau);c.stroke();c.setLineDash([])
  drawSpark(c,-89,-44,5,theme.light);drawSpark(c,90,41,4,theme.accent)
 }else{
  for(const [x,y] of [[-88,-42],[89,39]])drawSpark(c,x,y,4,theme.light)
 }
 c.restore()
}

function drawFrame(c:Ink,theme:Theme,tier:BoonIconTier){
 c.save();c.lineCap='round';c.lineJoin='round'
 const halo=c.createRadialGradient(-20,-30,54,0,0,119);halo.addColorStop(0,theme.glow+'34');halo.addColorStop(.55,theme.glow+'12');halo.addColorStop(1,'#00000000');c.fillStyle=halo;c.beginPath();c.arc(0,0,119,0,tau);c.fill()
 c.shadowColor=theme.glow;c.shadowBlur=8;c.strokeStyle=theme.glow+'66';c.lineWidth=4;c.beginPath();c.arc(0,0,113,0,tau);c.stroke();c.shadowBlur=0
 const rim=c.createLinearGradient(-95,-98,96,105);rim.addColorStop(0,theme.light);rim.addColorStop(.18,theme.metal);rim.addColorStop(.46,theme.accent);rim.addColorStop(.7,theme.deep);rim.addColorStop(1,theme.metal)
 c.strokeStyle='#061923';c.lineWidth=7;c.beginPath();c.arc(0,0,113,0,tau);c.stroke();c.strokeStyle=rim;c.lineWidth=3.2;c.beginPath();c.arc(0,0,113,0,tau);c.stroke()
 c.strokeStyle=theme.light+'cc';c.lineWidth=1.2;c.beginPath();c.arc(0,0,106,-2.7,-1.25);c.stroke();c.strokeStyle=theme.accent+'bb';c.beginPath();c.arc(0,0,106,.25,1.3);c.stroke()
 c.strokeStyle=theme.metal+'66';c.lineWidth=1;c.setLineDash([2,7]);c.lineDashOffset=tier*2;c.beginPath();c.arc(0,0,108,0,tau);c.stroke();c.setLineDash([])
 c.restore()
}

function drawSpecular(c:Ink,theme:Theme){
 c.save();c.globalAlpha=.72;c.lineCap='round';c.strokeStyle=theme.light;c.lineWidth=2.2;c.beginPath();c.arc(0,0,101,-2.63,-1.55);c.stroke();c.globalAlpha=.25;c.lineWidth=5;c.beginPath();c.arc(0,0,105,-2.58,-1.78);c.stroke();c.globalAlpha=.48;c.strokeStyle=theme.metal;c.lineWidth=1.4;c.beginPath();c.arc(0,0,102,.45,1.2);c.stroke();c.restore()
}

const cache=new Map<string,HTMLCanvasElement>()
export function boonIconCanvas(name:IconName,tier:BoonIconTier=0,category='单位'){
 const cacheKey=name+'|'+tier+'|'+category
 let image=cache.get(cacheKey)
 if(image)return image
 image=canvas(256);const c=image.getContext('2d')!
 c.translate(128,128)
 const theme=themeFor(tier,category)
 drawFrame(c,theme,tier)
 drawMotif(c,name,theme)
 const art=canvas(256);const a=art.getContext('2d')!
 a.translate(128,128);a.scale(2.15,2.15);item(a,name)
 a.globalCompositeOperation='source-atop'
 const sheen=a.createLinearGradient(-120,-120,115,112);sheen.addColorStop(0,theme.light+'30');sheen.addColorStop(.25,'#ffffff10');sheen.addColorStop(.55,'#00000000');sheen.addColorStop(1,theme.deep+'20');a.fillStyle=sheen;a.fillRect(-128,-128,256,256)
 c.save();c.shadowColor='#020c18aa';c.shadowBlur=8;c.drawImage(art,-128,-128);c.restore()
 drawSpecular(c,theme)
 for(const [x,y,r] of [[-101,-49,2.5],[101,49,2],[0,-111,1.8]]){c.fillStyle=theme.light;c.globalAlpha=.86;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 c.globalAlpha=1
 cache.set(cacheKey,image)
 return image
}

import type {Battle,Enemy,Unit} from './battle'
import {guards,matchup,monsterFor} from './content'

type Point={x:number;y:number}
export const near=(a:Point,b:Point,bonus=0)=>Math.abs(a.y-b.y)<=1+bonus&&Math.abs(a.x-b.x)<=1.1+bonus
function neighbour(b:Battle,u:Unit){
 return b.units.some(a=>a!==u&&a.hp>0&&near(a,u))
}

// Apply conditional effects at impact. Splash, arcs, reflections and spirit
// strikes use Battle.hurt directly and cannot recursively trigger a core.
export function attackFactor(b:Battle,u:Unit,e:Enemy,tile:number,counter:number){
 const {stacks:s,traits}=b.build
 let bonus=.08*s.sunlight+.24*s.tithe+.32*s.glass+.38*s.rush+.3*s.hunger+.18*s.banner
 bonus+=.14*s.zenith+(e.hp>=e.max*.5?.2*s.sunrise:.3*s.dusk)
 if(s.prosperity)bonus+=.04*s.prosperity*Math.min(5,Math.floor(b.energy/100))
 if(s.constellation)bonus+=.06*s.constellation*b.build.spirits.length
 if(e.mark>=0)bonus+=.26*(e.mark===guards[u.id].el?s.resonance:s.prism)
 if(s.veteran&&monsterFor(e.id).rank>=2)bonus+=.25
 if(s.opener&&b.waveTime<10)bonus+=.18
 if(s.finish&&e.hp<e.max*.4)bonus+=.25
 if(s.siege&&u.x<2)bonus+=.15
 if(s.spine&&u.y===2)bonus+=.3
 if(s.rally||s.skirmish)bonus+=neighbour(b,u)?.13*s.rally:.28*s.skirmish
 if(s.breach&&e.shield>0)bonus+=.4
 if(s.hunt&&e.x<4.5)bonus+=.35
 if(s.chill&&e.slow>0)bonus+=.26
 if(s.fracture&&e.root>0)bonus+=.4
 if(s.reserve&&b.energy>=300)bonus+=.2
 if(s.rune||s.wild){
  const stone=b.terrain.stoneAt(Math.floor(u.x),u.y)
  if(stone&&s.rune)bonus+=.25
  if(!stone&&!tile&&s.wild)bonus+=.1
 }
 if(traits.get(u.id)==='keen')bonus+=.38
 let factor=1+bonus
 if(s.adapt&&counter<1)factor*=matchup.adapted/counter
 if(s.cycle&&counter>1)factor*=1.25
 if(s.overload&&b.energy>=2){b.spend(2);factor*=1.65}
 return factor
}

export function actionFactor(b:Battle,u:Unit){
 if(u.tree)return 1
 const {stacks:s,traits}=b.build
 let speed=1+.08*(s.drill+s.zenith)+.2*s.haste+.22*s.tax+.25*s.oath-.12*s.heavy
 if(s.march&&!b.breakTime&&b.waveTime<10)speed+=.3*s.march
 if(s.sprint&&!b.breakTime)speed+=.18
 if(s.vanguard&&u.x>=3)speed+=.28
 if(s.wings&&(u.y===0||u.y===4))speed+=.2
 if(s.lonely||s.formation)speed+=neighbour(b,u)?.18*s.formation:.24*s.lonely
 if(s.rescue&&!b.ward[u.y])speed+=.35
 if(s.thrift&&b.energy<150)speed+=.18
 if(s.wind&&b.terrain.stoneAt(Math.floor(u.x),u.y)?.kind==='wind')speed+=.45
 if(traits.get(u.id)==='quick')speed+=.28
 return speed
}

export function defenseFactor(b:Battle,u:Unit){
 const {stacks:s,traits}=b.build
 let factor=(1-.12*s.hide)*(1+.35*s.glass-.45*s.heavy)
 factor*=1-(u.hp>=u.max*.5?.16*s.bark:.26*s.sap)
 if(s.vigil&&!b.breakTime)factor*=.75
 if(!u.tree){
  if(s.fort&&u.hp<u.max*.5)factor*=.7
  if(s.rock&&b.terrain.adjacentRock(Math.floor(u.x),u.y))factor*=.5
  if(traits.get(u.id)==='sturdy')factor*=.55
 }
 return factor
}

export function startWave(b:Battle){
 const s=b.build.stacks
 if(s.dawn)b.starCD=0
 if(s.sanctuary)for(const u of b.units)b.heal(u,u.max*.15*s.sanctuary)
 if(s.watch||s.sanctuary){
  const front=b.units.filter(u=>!u.tree&&u.hp>0).sort((a,z)=>z.x-a.x)
  for(const u of front.slice(0,s.watch+s.sanctuary))u.shielded=true
 }
 if(s.rescueWard&&b.ward.includes(false))b.ward[b.ward.indexOf(false)]=true
 const dew=65*s.bag+95*s.rain+40*s.spiritGift*b.build.spirits.length+s.interest*Math.min(150,Math.floor(b.energy*.2))
 if(dew){
  b.energy=Math.min(b.maxEnergy,b.energy+dew)
  b.fx('gain',1,2,1,'+'+dew)
 }
}

export const trioName='霜露齐鸣'
// A living bow and frost dragon must both neighbour the same bell at cast
// time. Recycling, moving or losing either guard breaks the trio instantly.
export function chime(b:Battle,bell:Unit,target:Enemy){
 const adjacent=(id:number)=>b.units.some(u=>!u.tree&&u.hp>0&&u.id===id&&near(bell,u))
 if(!adjacent(0)||!adjacent(4))return
 target.slow=Math.max(target.slow,2)
 b.hurt(target,36,3)
 b.fx('gain',bell.x,bell.y,3,trioName)
 if(!b.build.chimes)b.notify('隐藏组合 · '+trioName)
 b.build.chimes++
}

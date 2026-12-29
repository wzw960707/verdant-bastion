import type {Battle,Enemy,Unit} from './battle'
import {near} from './powers'
import {bladeReach} from './skills'

const cleavePower=180,cleaveBurst=220,cleaveReach=2.1
const blossomPower=115,blossomSlow=1.2,blossomRoot=1.5
const grovePower=85,groveHeal=24,groveBurst=60
export const bladePaths={
 cleave:{
  guard:11,name:'断竹剑客',cost:110,color:'#ffcb65',period:3,ultimate:'一剑开山',
  attack:`本行前后 ${cleaveReach} 格，斩生命最高者，威力 ${cleavePower}%。`,
  passive:'直击穿透护盾与甲壳。',
  burst:`横斩范围内全敌，威力 ${cleaveBurst}%。`
 },
 blossom:{
  guard:11,name:'飞花双刃',cost:105,color:'#ff97ca',period:4,ultimate:'千瓣风舞',
  attack:`本行和邻行各斩最近一敌，威力 ${blossomPower}%。`,
  passive:`命中减速 ${blossomSlow} 秒。`,
  burst:`近身接敌后扫过五行，定身 ${blossomRoot} 秒。`
 },
 grove:{
  guard:11,name:'青篁药侠',cost:90,color:'#6cf4ca',period:3,ultimate:'竹露清心',
  attack:`横扫本行和邻行，威力 ${grovePower}%。`,
  passive:`每轮为最虚弱的邻友回复 ${groveHeal}。`,
  burst:`改为自己与邻友回复 ${groveBurst} 并解毒。`
 }
} as const
export type BladeId=keyof typeof bladePaths
export function isBlade(id:string):id is BladeId{return Object.hasOwn(bladePaths,id)}

// All strikes are close enough to remain visible during a festival eclipse.
// Snapshot before any direct hit or core can split the original group.
export function actBlade(b:Battle,u:Unit,id?:BladeId,burst=false){
 const sword=id==='cleave',flowers=id==='blossom'
 const reach=sword?cleaveReach:bladeReach
 let targets:Enemy[]|undefined,contact=false
 for(const e of b.enemies){
  if(e.hp<=0||e.hidden||e.x>=9.55||e.x<u.x-reach||e.x>u.x+reach)continue
  if(Math.abs(e.y-u.y)<=(sword?0:1))contact=true
  else if(!flowers||!burst)continue
  ;(targets??=[]).push(e)
 }
 if(!contact||!targets)return
 targets.sort((a,z)=>a.x-z.x)
 if(!burst&&sword){
  targets=[targets.reduce((best,e)=>e.hp>best.hp?e:best)]
 }else if(!burst&&flowers){
  const lanes=new Map<number,Enemy>()
  for(const e of targets){
   const current=lanes.get(e.y)
   if(!current||Math.abs(e.x-u.x)+1e-9<Math.abs(current.x-u.x))lanes.set(e.y,e)
  }
  targets=targets.filter(e=>lanes.get(e.y)===e)
 }
 u.timer=u.cd;u.casts++;u.action=burst?.55:.3
 b.fx('cast',u.x,u.y)
 if(id){
  u.evolution!.rounds++
  if(burst){b.ultimates++;b.fx('gain',u.x,u.y,0,bladePaths[id].ultimate)}
 }
 const power=sword?(burst?cleaveBurst:cleavePower):flowers?blossomPower:id==='grove'?grovePower:100
 const impact={splashLimit:b.enemies.length}
 for(const target of targets){
  if(target.hp<=0)continue
  b.strike(u,target,u.atk*power/100,sword,impact)
  const ray=b.fx('ray',u.x,u.y,0,undefined,target)
  if(ray){ray.blade=id??'leaf';ray.burst=burst}
  if(flowers){
   target.slow=Math.max(target.slow,blossomSlow)
   if(burst)target.root=Math.max(target.root,blossomRoot)
  }
 }
 if(id==='grove')restoreNeighbours(b,u,burst)
}

function restoreNeighbours(b:Battle,u:Unit,burst:boolean){
 let patient:Unit|undefined
 for(const ally of b.units){
  if(ally.tree||ally.hp<=0||!near(u,ally))continue
  if(burst){
   ally.poison=0
   b.heal(ally,groveBurst)
  }else if(ally!==u&&ally.hp<ally.max&&(!patient||ally.hp/ally.max<patient.hp/patient.max))patient=ally
 }
 if(patient)b.heal(patient,groveHeal)
}

import type {Battle,Enemy,Unit} from './battle'
import {guards,monsterFor} from './content'
import {near} from './powers'
import {dynamoBoost,pulseDepth,pulseLanes} from './skills'

const polePower=220,poleShred=35,rotorPower=120,rotorHeal=40
const vortexPower=85,vortexSlow=1.2,vortexRoot=1.5,push=.6,bossPush=.15
export const magnetPaths={
 lodestar:{
  guard:10,name:'破极甲兽',cost:105,color:'#ffbe66',period:3,ultimate:'碎星雷锤',
  attack:`锁定护盾最高一敌，威力 ${polePower}%。`,
  passive:`命中先削盾 ${poleShred} 点。`,
  burst:'改为锤击范围内全体敌人。'
 },
 dynamo:{
  guard:10,name:'鸣轮甲兽',cost:100,color:'#60efd4',period:4,ultimate:'同频回响',
  attack:`每行打击前敌，威力 ${rotorPower}%。`,
  passive:`邻格攻速 +${dynamoBoost}%。`,
  burst:`邻格守卫回复 ${rotorHeal}，解除干扰。`
 },
 vortex:{
  guard:10,name:'涡流甲兽',cost:95,color:'#caacff',period:3,ultimate:'逆极风暴',
  attack:`扫击范围内全敌，威力 ${vortexPower}%。`,
  passive:`命中减速 ${vortexSlow} 秒。`,
  burst:`定身 ${vortexRoot} 秒，击退 ${push} 格，首领 ${bossPush} 格。`
 }
} as const
export type MagnetId=keyof typeof magnetPaths
export function isMagnet(id:string):id is MagnetId{
 return Object.hasOwn(magnetPaths,id)
}

// All four aura users share a rectangular, two-sided reach. Even with halo
// its depth is below the festival's 3.5-cell visibility limit. Only the
// recruited magnet can evolve. Support always uses the original eight cells.
export function actAura(b:Battle,u:Unit,id?:MagnetId,burst=false){
 const s=b.build.stacks,depth=pulseDepth(s),lanes=pulseLanes(s)
 let targets:Enemy[]|undefined
 for(const e of b.enemies){
  if(e.hp<=0||e.hidden||e.x>=9.55||e.x<u.x-depth||e.x>u.x+depth||Math.abs(e.y-u.y)>lanes)continue
  ;(targets??=[]).push(e)
 }
 if(!targets)return
 targets.sort((a,z)=>a.x-z.x)
 if(id==='lodestar'&&!burst){
  // Stable front-to-back order breaks ties even when nobody has a shield.
  targets=[targets.reduce((best,e)=>e.shield>best.shield?e:best)]
 }else if(id==='dynamo'){
  let used=0
  targets=targets.filter(e=>{
   const lane=1<<e.y
   if(used&lane)return false
   used|=lane
   return true
  })
 }
 const el=guards[u.id].el
 u.timer=u.cd;u.casts++;u.action=burst?.55:.3
 b.fx('cast',u.x,u.y,el)
 if(id){
  u.evolution!.rounds++
  if(burst){b.ultimates++;b.fx('gain',u.x,u.y,el,magnetPaths[id].ultimate)}
 }
 const power=id==='lodestar'?polePower:id==='dynamo'?rotorPower:id==='vortex'?vortexPower:100
 // Lock the same boundary for secondary lightning and core damage. A
 // sibling born on the first hit can't become the next hit's arc target.
 const impact=u.id===10?{splashLimit:b.enemies.length}:undefined
 for(const e of targets){
  if(e.hp<=0)continue
  const ray=b.fx('ray',u.x,u.y,el,undefined,e)
  if(ray&&id){ray.magnet=id;ray.burst=burst}
  if(id==='lodestar')e.shield=Math.max(0,e.shield-poleShred)
  b.strike(u,e,id?u.atk*power/100:u.atk,false,impact)
  if(id==='vortex'&&e.hp>0){
   e.slow=Math.max(e.slow,vortexSlow)
   if(burst){
    e.root=Math.max(e.root,vortexRoot)
    e.x=Math.min(9.7,e.x+(monsterFor(e.id).boss?bossPush:push))
   }
  }
 }
 if(id==='dynamo'&&burst)for(const a of b.units){
  if(a===u||a.tree||a.hp<=0||!near(u,a))continue
  a.jam=0
  b.heal(a,rotorHeal)
  b.fx('ray',u.x,u.y,el,undefined,a)
 }
}

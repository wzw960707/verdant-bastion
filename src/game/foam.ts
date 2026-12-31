import type {Battle,Enemy,Unit} from './battle'
import {guards} from './content'
import {coralPenalty,remedyHeal,remedyRadius} from './skills'

const pearlPower=.75,pearlRoot=2,echoHeal=14,echoBurst=36
const reefRadius=1.35,reefBurstRadius=2,reefPower=.6,reefBurstPower=1.2

export const foamPaths={
 pearl:{
  guard:6,name:'珠贝医使',cost:90,color:'#ffbcd9',period:3,ultimate:'明珠绽放',
  attack:`本行前敌受 ${pearlPower*100}% 水弹伤害。`,
  passive:'主疗解除干扰。',
  burst:`主疗覆盖范围内所有伤员，水弹定身 ${pearlRoot} 秒。`
 },
 conch:{
  guard:6,name:'回音螺使',cost:95,color:'#8deaff',period:4,ultimate:'潮音涤毒',
  attack:'射击本行或邻行最靠前的敌人。',
  passive:`命中时为落点整行回复 ${echoHeal}。`,
  burst:`施法时为 ${remedyRadius} 格内全体解毒，命中回复升至 ${echoBurst}。`
 },
 coral:{
  guard:6,name:'珊瑚炮使',cost:100,color:'#ff946c',period:4,ultimate:'绯礁怒放',
  attack:'优先射击本行带印前敌。',
  passive:`${reefRadius} 格内其余可见敌人受 ${reefPower*100}% 溅射。`,
  burst:`主疗加 ${coralPenalty}，溅射扩大到 ${reefBurstRadius} 格、威力 ${reefBurstPower*100}%。`
 }
} as const
export type FoamId=keyof typeof foamPaths
export function isFoam(id:string):id is FoamId{
 return Object.hasOwn(foamPaths,id)
}

function woundedNearby(source:Unit,a:Unit){
 return a.hp>0&&a.hp<a.max&&Math.hypot(a.x-source.x,a.y-source.y)<=remedyRadius+source.bonusRange
}

// Both healers can heal and shoot in the same action. Only an explicit
// evolution of guard 6 adds a charge, a passive and an impact snapshot.
export function actHealer(b:Battle,u:Unit,blind:boolean,id?:FoamId,burst=false){
 let patient:Unit|undefined
 for(const a of b.units){
  if(!woundedNearby(u,a))continue
  if(!patient||a.hp/a.max<patient.hp/patient.max)patient=a
 }
 let target:Enemy|undefined
 if(b.canShoot)for(const e of b.enemies){
  if(e.hp<=0||e.hidden||e.x>=9.55||Math.abs(e.y-u.y)>(id==='conch'?1:0)+u.bonusRange)continue
  const dx=e.x-u.x
  if(dx<-.4||blind&&dx>3.5)continue
  if(target){
   if(id==='coral'&&(e.mark>=0)!==(target.mark>=0)){
    if(e.mark<0)continue
   }else if(e.x>=target.x)continue
  }
  target=e
 }
 if(!patient&&!target)return

 const el=guards[u.id].el
 u.timer=u.cd
 u.action=burst?.55:.3
 if(id){
  u.evolution!.rounds++
  if(burst){
   b.ultimates++
   b.fx('gain',u.x,u.y,el,foamPaths[id].ultimate)
  }
 }
 const amount=remedyHeal(b.build.stacks,id,burst)
 if(burst&&id==='conch'){
  for(const a of b.units)if(a.hp>0&&a.poison>0&&Math.hypot(a.x-u.x,a.y-u.y)<=remedyRadius+u.bonusRange){
   a.poison=0
   b.fx('heal',a.x,a.y,el)
  }
 }
 if(patient){
  if(id==='pearl'&&burst){
   for(const a of b.units)if(woundedNearby(u,a)){
    a.jam=0
    b.heal(a,amount)
   }
  }else{
   if(id==='pearl')patient.jam=0
   b.heal(patient,amount)
  }
 }
 if(target){
  u.casts++
  b.fx('cast',u.x,u.y,el)
  b.shoot(u,target,u.atk*(id==='pearl'?pearlPower:1),0,undefined,id?{id,burst}:undefined)
 }
}

export function foamImpact(b:Battle,u:Unit,e:Enemy,atk:number,id:FoamId,burst:boolean){
 // Lock splash victims before a direct hit can split a monster or reveal
 // a hidden one. Only the main water shot applies a mark and reactions.
 const radius=burst?reefBurstRadius:reefRadius
 const splash=id==='coral'?b.enemies.filter(a=>a!==e&&a.hp>0&&!a.hidden&&Math.hypot(a.x-e.x,a.y-e.y)<=radius):undefined
 b.strike(u,e,atk)
 if(id==='pearl'&&burst)e.root=Math.max(e.root,pearlRoot)
 if(id==='conch'){
  for(const a of b.units)if(a.y===e.y&&a.hp>0&&a.hp<a.max){
   b.heal(a,burst?echoBurst:echoHeal)
   b.fx('ray',e.x,e.y,1,undefined,a)
  }
 }
 if(splash){
  for(const a of splash)b.hurt(a,atk*(burst?reefBurstPower:reefPower),1)
  b.fx('boom',e.x,e.y,1)
 }
}

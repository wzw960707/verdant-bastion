import {festivalImpact,isFestivalEvolution,type FestivalId} from './festivalEvolution'
import {isRabbit,type RabbitId} from './rabbit'
import {foamImpact,isFoam,type FoamId} from './foam'
import type {Battle,Enemy,Unit} from './battle'
import type {Build} from './boons'
import {BOARD_ROWS,guards} from './content'
import {chainLimit,fireRadius,frostDuration} from './skills'

export const rangedPaths={
 blaze:{
  guard:3,name:'燎原赤狐',cost:90,color:'#ff9959',period:4,ultimate:'焚林花火',
  attack:'火球轰击本行前敌。',
  passive:'溅射也点燃敌人 3 秒。',
  burst:'爆炸半径再加 0.7 格，点燃 6 秒。'
 },
 sunfall:{
  guard:3,name:'陨日玄狐',cost:110,color:'#ffe374',period:4,ultimate:'坠日',
  attack:'锁定本行生命最高者，间隔增加 25%。',
  passive:'主火球穿透护盾与甲壳。',
  burst:'火球威力升至 180%。'
 },
 twins:{
  guard:3,name:'双焰灵狐',cost:100,color:'#ff9db9',period:3,ultimate:'并蒂红莲',
  attack:'本行首尾各射 75% 火球，单敌威力 100%。',
  passive:'直击燃烧目标追加 30 点。',
  burst:'每发威力 100%，燃烧附伤升至 60。'
 },
 mist:{
  guard:4,name:'雾凇灵龙',cost:90,color:'#9af5ff',period:4,ultimate:'寒雾封林',
  attack:'霜息命中本行前敌。',
  passive:'减速扩散至 1.35 格内可见敌人。',
  burst:'范围内敌人同时冻结 1.5 秒。'
 },
 shard:{
  guard:4,name:'晶棱翼龙',cost:105,color:'#aab4ff',period:4,ultimate:'千晶裂',
  attack:'冰棱瞬击本行前两敌，威力 80%。',
  passive:'对已定身者增伤 50%。',
  burst:'改击前四敌，命中冻结 1.2 秒。'
 },
 aurora:{
  guard:4,name:'极光雪龙',cost:100,color:'#70f0b9',period:3,ultimate:'雪幕庇护',
  attack:'跨行追击最靠近家园的敌人。',
  passive:'命中治疗该行生命比例最低的伤员 24。',
  burst:'改为治疗 52，并给该伤员套盾。'
 },
 arc:{
  guard:5,name:'岚电星鸮',cost:100,color:'#ffe282',period:4,ultimate:'雷蛇狂舞',
  attack:'从上一名敌人跳向最近的新目标。',
  passive:'多跳一敌，每跳减 12% 初始威力。',
  burst:'本轮跳跃威力不衰减。'
 },
 quasar:{
  guard:5,name:'蚀月夜鸮',cost:110,color:'#dc9fff',period:3,ultimate:'晦月穿心',
  attack:'优先锁定护盾最厚者，向周围跳电。',
  passive:'每击先削去 40 护盾。',
  burst:'改为削盾 80，穿透护盾与甲壳。'
 },
 orbit:{
  guard:5,name:'星环灵鸮',cost:95,color:'#8edcff',period:4,ultimate:'五星连珠',
  attack:'优先最靠前的战线，每行首敌受 75% 雷击。',
  passive:'命中减速 1.5 秒。',
  burst:'覆盖五行，命中定身 1.5 秒。'
 }
} as const
type RangedId=keyof typeof rangedPaths
type FlightId=FestivalId|FoamId|RabbitId|'blaze'|'sunfall'|'twins'|'mist'|'aurora'
// Snapshot the spell when fired. Evolution, recycling and later salvos
// cannot retroactively alter a projectile already travelling down a lane.
export type Flight={id:FlightId;burst:boolean}

export function rangedAttack(id:RangedId,s:Build['stacks']){
 const path=rangedPaths[id]
 if(path.guard===3)return path.attack+'半径 '+fireRadius(s)+' 格。'
 if(path.guard===4)return path.attack+'减速 '+frostDuration(s)+' 秒。'
 const limit=chainLimit(s)+(id==='arc'?1:0)
 return path.attack+'至多 '+limit+(id==='orbit'?' 行。':' 敌。')
}

export function actRanged(b:Battle,u:Unit,id:RangedId,blind:boolean,burst:boolean){
 const path=rangedPaths[id],s=b.build.stacks
 const instant=path.guard===5||id==='shard'
 if(!instant&&!b.canShoot)return
 const global=id==='orbit'||id==='aurora'
 let first:Enemy|undefined,last:Enemy|undefined,group:Enemy[]|undefined
 // Collect only for the attacks which actually fan out. Never include
 // newly spawned children or enemies revealed by the same chain.
 for(const e of b.enemies){
  if(e.hp<=0||e.hidden||e.x>=9.55||e.x-u.x<-.4||blind&&e.x-u.x>3.5)continue
  const dy=Math.abs(e.y-u.y)
  if(path.guard===5)(group??=[]).push(e)
  if(!global&&dy>(path.guard===5?1:0)+b.rangeBonus(u))continue
  if(id==='shard')(group??=[]).push(e)
  if(id==='twins'&&(!last||last.x<=e.x))last=e
  if(first){
   const delta=id==='sunfall'?e.hp-first.hp:id==='quasar'?e.shield-first.shield:0
   if(delta<0||delta===0&&first.x<=e.x)continue
  }
  first=e
 }
 if(!first)return
 u.casts++;u.evolution!.rounds++;u.action=burst?.55:.3
 u.timer=u.cd*(id==='sunfall'?1.25:1)
 const el=guards[u.id].el
 b.fx('cast',u.x,u.y,el)
 if(burst){b.ultimates++;b.fx('gain',u.x,u.y,el,path.ultimate)}
 if(id==='shard'){
  const targets=group!.sort((a,z)=>a.x-z.x).slice(0,burst?4:2)
  for(const e of targets)if(e.hp>0){
   b.fx('ray',u.x,u.y,3,undefined,e)
   b.strike(u,e,u.atk*.8*(e.root>0?1.5:1))
   if(burst)e.root=Math.max(e.root,1.2)
  }
  return
 }
 if(id==='orbit'||id==='arc'||id==='quasar'){
  const limit=chainLimit(s),targets:Enemy[]=[]
  if(id==='orbit'){
   let used=0
   for(const e of group!.sort((a,z)=>a.x-z.x)){
    if(used&(1<<e.y))continue
    used|=1<<e.y
    targets.push(e)
    if(targets.length===(burst?BOARD_ROWS:limit))break
   }
  }else{
   targets.push(first)
   while(targets.length<limit+(id==='arc'?1:0)){
    const origin=id==='arc'?targets[targets.length-1]:first
    let next:Enemy|undefined,best=2.6+s.jump
    for(const e of group!){
     if(targets.includes(e))continue
     const d=Math.hypot(e.x-origin.x,e.y-origin.y)
     if(d<best){next=e;best=d}
    }
    if(!next)break
    targets.push(next)
   }
  }
  for(const [i,e] of targets.entries()){
   if(e.hp<=0)continue
   const from=i===0||id==='orbit'?u:id==='arc'?targets[i-1]:first
   b.fx('ray',from.x,from.y,4,undefined,e)
   if(id==='quasar')e.shield=Math.max(0,e.shield-(burst?80:40))
   const power=id==='orbit'?.75:id==='quasar'?1-i*.16:burst?1:1-i*.12
   b.strike(u,e,u.atk*power,id==='quasar'&&burst)
   if(id==='orbit'){
    e.slow=Math.max(e.slow,1.5)
    if(burst)e.root=Math.max(e.root,1.5)
   }
  }
  return
 }
 const paired=last&&last!==first
 const damage=u.atk*(paired&&!burst?.75:id==='sunfall'&&burst?1.8:1)
 const flight={id,burst} as const
 b.shoot(u,first,damage,0,undefined,flight)
 if(last&&paired)b.shoot(u,last,damage,0,undefined,flight)
}

// Each main hit still passes through Battle.strike, preserving the normal
// terrain cooldown, marks, reactions, modifiers and defensive rules.
export function rangedImpact(b:Battle,u:Unit,e:Enemy,atk:number,{id,burst}:Flight){
 if(isFestivalEvolution(id))return festivalImpact(b,u,e,atk,id,burst)
 if(isRabbit(id))return b.strike(u,e,atk,false,{wind:{id,burst}})
 if(isFoam(id))return foamImpact(b,u,e,atk,id,burst)
 const burning=e.burn>0
 b.strike(u,e,atk,id==='sunfall',id==='blaze'?{ignite:burst?6:3}:undefined)
 if(id==='twins'&&burning)b.hurt(e,burst?60:30,2)
 if(id==='mist'){
  const slow=frostDuration(b.build.stacks)
  for(const other of b.enemies){
   if(other.hp<=0||other.hidden||Math.hypot(e.x-other.x,e.y-other.y)>1.35)continue
   other.slow=Math.max(other.slow,slow)
   if(burst)other.root=Math.max(other.root,1.5)
  }
  b.fx('boom',e.x,e.y,3)
 }
 if(id==='aurora'){
  let patient:Unit|undefined
  for(const a of b.units){
   if(a.tree||a.hp<=0||a.hp>=a.max||a.y!==e.y)continue
   if(!patient||a.hp/a.max<patient.hp/patient.max)patient=a
  }
  if(patient){
   b.heal(patient,burst?52:24)
   if(burst)patient.shielded=true
   b.fx('ray',e.x,e.y,3,undefined,patient)
  }
 }
}

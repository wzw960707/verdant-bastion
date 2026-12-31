import type {Battle,Enemy,Unit} from './battle'
import {guards,monsterFor} from './content'
import {galeBonus,windPush,windRadius,windSplash} from './skills'

const galePower=150,kitePower=80,kiteSplash=85,kiteRadius=2.2
const rimeRoot=.8,rimeBurst=1.8
export const rabbitPaths={
 gale:{
  guard:9,name:'逐风弩兔',cost:90,color:'#79ffcc',period:3,ultimate:'穿林长风',
  attack:`本行前敌受 ${galePower}% 伤害，取消普通溅射。`,
  passive:`主目标推力提高 ${galeBonus}%。`,
  burst:'风压沿本行向后贯穿，溅射 100%。'
 },
 kite:{
  guard:9,name:'云鸢信兔',cost:100,color:'#ffbb73',period:4,ultimate:'巡天飞信',
  attack:`射击本行或邻行前敌，威力 ${kitePower}%。`,
  passive:`溅射威力提高至 ${kiteSplash}%。`,
  burst:`全场选前敌，半径扩大至 ${kiteRadius} 格。`
 },
 rime:{
  guard:9,name:'霜铃月兔',cost:95,color:'#ceadff',period:3,ultimate:'月下凝霜',
  attack:'锁定本行生命最高者，推力减半。',
  passive:`主目标定身 ${rimeRoot} 秒。`,
  burst:`范围内全体定身 ${rimeBurst} 秒。`
 }
} as const
export type RabbitId=keyof typeof rabbitPaths
export type WindFlight={id:RabbitId|'prismJet'|'breaker'|'buoy';burst:boolean}
export function isRabbit(id:string):id is RabbitId{
 return Object.hasOwn(rabbitPaths,id)
}

// One shot, one charge. A full projectile queue leaves even a ready finisher
// untouched. Only the kite's charged shot can acquire a distant lane.
export function actRabbit(b:Battle,u:Unit,blind:boolean,id?:RabbitId,burst=false){
 if(!b.canShoot)return
 let target:Enemy|undefined
 for(const e of b.enemies){
  const dx=e.x-u.x
  if(e.hp<=0||e.hidden||e.x>=9.55||dx<-.4||blind&&dx>3.5)continue
  if(!(id==='kite'&&burst)&&Math.abs(e.y-u.y)>(id==='kite'?1:0)+u.bonusRange)continue
  if(target){
   if(id==='rime'&&target.hp!==e.hp){
    if(target.hp>e.hp)continue
   }else if(target.x<=e.x)continue
  }
  target=e
 }
 if(!target)return
 u.casts++;u.timer=u.cd;u.action=burst?.55:.3
 const el=guards[u.id].el
 b.fx('cast',u.x,u.y,el)
 if(id){
  u.evolution!.rounds++
  if(burst){b.ultimates++;b.fx('gain',u.x,u.y,el,rabbitPaths[id].ultimate)}
 }
 const power=id==='gale'?galePower:id==='kite'?kitePower:100
 b.shoot(u,target,u.atk*power/100,0,undefined,id?{id,burst}:undefined)
}

// Both wind guards push outwards from the original impact cell. A shove must
// never move the centre of the blast for the next victim. The boundary was
// captured before chain lightning, cores or this shot could create children.
export function windBlast(b:Battle,u:Unit,main:Enemy,damage:number,shock:boolean,limit:number,flight?:WindFlight){
 const {x,y}=main,id=flight?.id,burst=flight?.burst,s=b.build.stacks
 const radius=(id==='kite'&&burst?kiteRadius:windRadius)+(shock?.37:0)
 const splash=shock?.95:id==='kite'?kiteSplash/100:windSplash
 const laneBoost=u.id===17&&b.festival?.kind==='waterpark'&&b.festival.lane(u.y)?2:1
 const el=guards[u.id].el
 for(let i=0;i<limit;i++){
  const e=b.enemies[i]
  if(e.hp<=0)continue
  const through=id==='gale'&&burst&&e.y===y&&e.x>=x&&e.x<9.55
  const inside=(id!=='gale'||shock)&&Math.hypot(e.x-x,e.y-y)<=radius+1e-9
  if(e!==main&&!through&&!inside)continue
  if(shock&&inside)e.shield*=s.shatter?0:.5
  const push=windPush(s,monsterFor(e.id).boss,id,e===main)
  b.push(e,push*laneBoost*(id==='breaker'&&e===main?1.25:1))
  if(id==='breaker'&&burst&&e===main)e.slow=Math.max(e.slow,2)
  if(id==='buoy'){
   if(e===main){
    e.slow=Math.max(e.slow,1)
    b.festival?.soak(e)
   }
   if(burst)e.root=Math.max(e.root,1.5)
  }
  if(id==='rime'&&(e===main||burst))e.root=Math.max(e.root,burst?rimeBurst:rimeRoot)
  if(e!==main)b.hurt(e,damage*(through?1:splash),el)
 }
 b.fx('boom',x,y,el)
}

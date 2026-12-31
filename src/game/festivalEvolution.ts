import type {Battle,Enemy,Unit} from './battle'
import {guards} from './content'
import {woundedNearby} from './foam'
import {pulseTargets} from './magnet'
import {near} from './powers'
import {chainLimit,remedyHeal} from './skills'

// Every festival form works on ordinary stages too. The event bonuses are
// still resolved by the original guard ID in the battle and festival systems.
const pulse='脉冲扫击周围敌人。'
const song='治疗伤员，同时射击本行前敌。'
const chord='从本行或邻行前敌起跳。'
const candy='糖弹溅射并点燃主目标。'
const mail='近战横扫本行敌人。'
const jet='水枪射击本行前敌。'
export const festivalPaths={
 hearth:{
  guard:12,name:'守岁明灯',cost:90,color:'#ffad82',crest:'orbit',icon:'springLantern',period:3,ultimate:'围炉守岁',
  attack:pulse,passive:'邻格每秒回复提高至 8。',burst:'自己与邻格守卫回复 48，清除灼烧。'
 },
 firecracker:{
  guard:12,name:'焰舞爆竹师',cost:105,color:'#ff8089',crest:'wings',icon:'springFirecracker',period:4,ultimate:'万家烟火',
  attack:'脉冲威力 120%。',passive:'点燃敌人 2 秒。',burst:'威力升至 175%，点燃 5 秒。'
 },
 redPacket:{
  guard:12,name:'纳福灯灵',cost:95,color:'#ffe473',crest:'flags',icon:'springEnvelope',period:4,ultimate:'开门纳福',
  attack:pulse,passive:'每轮收获 4 灵露。',burst:'改为收获 20 灵露，定身 1 秒。'
 },
 mugwort:{
  guard:13,name:'艾香巫女',cost:95,color:'#89f6ad',crest:'orbit',icon:'dragonMugwort',period:3,ultimate:'艾叶沐春',
  attack:song,passive:'主疗增加 20，同时解毒。',burst:'治疗并净化范围内所有伤员。'
 },
 drum:{
  guard:13,name:'龙鼓歌姬',cost:105,color:'#ffb274',crest:'wings',icon:'dragonPaddle',period:3,ultimate:'百舸争流',
  attack:'主疗不变，水弹威力 130%。',passive:'水弹额外击退 0.35 格。',burst:'额外击退改为 1 格，并定身 1.5 秒。'
 },
 ferry:{
  guard:13,name:'锦囊渡师',cost:100,color:'#81e8ff',crest:'flags',icon:'dragonPouch',period:4,ultimate:'五彩安澜',
  attack:'水弹可支援邻行。',passive:'主疗解除干扰。',burst:'主疗再加 40，并为伤员套盾。'
 },
 moonbow:{
  guard:14,name:'玉兔弦师',cost:105,color:'#ffef95',crest:'orbit',icon:'moonRabbit',period:4,ultimate:'玉兔逐月',
  attack:chord,passive:'多弹射一敌，跳跃威力固定 85%。',burst:'每一击威力升至 120%。'
 },
 umbra:{
  guard:14,name:'月蚀琴师',cost:110,color:'#ce9bff',crest:'wings',icon:'moonSummon',period:3,ultimate:'破月穿云',
  attack:'锁定本行或邻行生命最高者，首击 150%。',passive:'每击先削盾 30。',burst:'每击穿透护盾与甲壳。'
 },
 cassia:{
  guard:14,name:'桂露乐师',cost:95,color:'#8ff2d1',crest:'flags',icon:'moonBrew',period:3,ultimate:'桂雨清音',
  attack:chord,passive:'每击减速 1.5 秒。',burst:'命中定身 1.6 秒，自己与邻格守卫回复 45。'
 },
 toffee:{
  guard:15,name:'焦糖咒师',cost:95,color:'#ffb4d7',crest:'orbit',icon:'halloweenCandy',period:3,ultimate:'黏糖陷阱',
  attack:candy,passive:'主目标定身 0.6 秒。',burst:'落点 1.5 格内可见敌人定身 1.8 秒。'
 },
 pumpkin:{
  guard:15,name:'南瓜焰巫',cost:110,color:'#ffa052',crest:'wings',icon:'halloweenPumpkin',period:4,ultimate:'鬼火盛宴',
  attack:'南瓜弹威力 115%。',passive:'溅射也点燃 3 秒。',burst:'半径增加 0.7 格，点燃 6 秒。'
 },
 masquerade:{
  guard:15,name:'假面糖灵',cost:100,color:'#b99bff',crest:'flags',icon:'halloweenCape',period:4,ultimate:'午夜换装',
  attack:candy,passive:'主目标减速 1.5 秒。',burst:'重新披上反击糖衣，糖弹威力 150%。'
 },
 snowmail:{
  guard:16,name:'雪印信使',cost:95,color:'#92deff',crest:'orbit',icon:'iceStamp',period:3,ultimate:'霜封急件',
  attack:mail,passive:'命中减速 2 秒。',burst:'定身 2 秒，自己回复 60。'
 },
 cocoa:{
  guard:16,name:'暖炉驿长',cost:105,color:'#ffc088',crest:'flags',icon:'iceCocoa',period:4,ultimate:'暖冬派送',
  attack:mail,passive:'每轮自己回复 22。',burst:'自己与邻格守卫获得护盾并解除冻结。'
 },
 express:{
  guard:16,name:'破冰快使',cost:110,color:'#c9b5ff',crest:'wings',icon:'iceCoal',period:3,ultimate:'冰原突递',
  attack:'本行横扫距离增至 1.55 格。',passive:'每击先削盾 25。',burst:'威力 175%，穿透护盾与甲壳。'
 },
 prismJet:{
  guard:17,name:'棱镜舵手',cost:105,color:'#9bfaff',crest:'orbit',icon:'poolWatergun',period:4,ultimate:'七彩水幕',
  attack:jet,passive:'改为连续折射 2 次。',burst:'连续折射 4 次，折射威力不衰减。'
 },
 breaker:{
  guard:17,name:'破浪船长',cost:110,color:'#ffbf6e',crest:'wings',icon:'poolJuice',period:3,ultimate:'巨浪冲锋',
  attack:'水枪威力 140%。',passive:'主目标击退距离增加 25%。',burst:'威力升至 190%，主目标减速 2 秒。'
 },
 buoy:{
  guard:17,name:'浮圈领航员',cost:95,color:'#ff9fbf',crest:'flags',icon:'poolFloat',period:3,ultimate:'浮标定锚',
  attack:'水枪可支援邻行。',passive:'主目标减速 1 秒，泳池中打湿目标。',burst:'水枪溅射范围内定身 1.5 秒。'
 },
 timefly:{
  guard:18,name:'流萤司时',cost:100,color:'#a3ffa5',crest:'orbit',icon:'fireflyBottle',period:4,ultimate:'萤火巡夜',
  attack:pulse,passive:'邻格攻速提高至 35%。',burst:'邻格守卫解除干扰并获得护盾。'
 },
 starclock:{
  guard:18,name:'星盘术士',cost:105,color:'#ffe18a',crest:'flags',icon:'fireflyCompass',period:4,ultimate:'星雨回转',
  attack:'脉冲威力 120%。',passive:'每轮缩短星雨冷却 0.5 秒。',burst:'改为缩短 3 秒，威力升至 160%。'
 },
 starwing:{
  guard:18,name:'星鹤引路人',cost:95,color:'#b9a6ff',crest:'wings',icon:'fireflyCrane',period:3,ultimate:'鹤影连星',
  attack:'脉冲前后射程增加 1 格。',passive:'每击减速 1.2 秒。',burst:'威力 135%，定身 1.5 秒。'
 },
 granary:{
  guard:19,name:'金仓守望者',cost:105,color:'#ffe379',crest:'orbit',icon:'harvestBasket',period:4,ultimate:'五谷丰登',
  attack:pulse,passive:'邻格增伤提高至 15%，麦熟时 30%。',burst:'收获 16 灵露，自己与邻格守卫回复 36。'
 },
 reaper:{
  guard:19,name:'秋镰收割者',cost:110,color:'#ff9965',crest:'wings',icon:'harvestReap',period:3,ultimate:'金风断穗',
  attack:'镰刃扫击威力 130%。',passive:'对半血以下敌人再增伤 40%。',burst:'每击穿透护盾与甲壳。'
 },
 scarecrow:{
  guard:19,name:'稻草守田人',cost:90,color:'#a5ed87',crest:'flags',icon:'harvestStraw',period:3,ultimate:'麦垄围栏',
  attack:pulse,passive:'命中定身 0.5 秒。',burst:'定身延长至 2 秒，每命中一敌自愈 18。'
 }
} as const
export type FestivalId=keyof typeof festivalPaths
export function isFestivalEvolution(id:string):id is FestivalId{
 return Object.hasOwn(festivalPaths,id)
}

function cast(b:Battle,u:Unit,id:FestivalId,burst:boolean){
 const el=guards[u.id].el
 u.timer=u.cd
 u.action=burst?.55:.3
 u.evolution!.rounds++
 b.fx('cast',u.x,u.y,el)
 if(burst){
  b.ultimates++
  b.fx('gain',u.x,u.y,el,festivalPaths[id].ultimate)
 }
}

function bless(b:Battle,u:Unit,id:FestivalId){
 for(const a of b.units){
  if(a.tree||a.hp<=0||!near(u,a))continue
  switch(id){
   case 'hearth':a.scorch=0;b.heal(a,48);break
   case 'cassia':b.heal(a,45);break
   case 'granary':b.heal(a,36);break
   case 'cocoa':a.frozen=0;a.shielded=true;break
   case 'timefly':
    if(a===u)continue
    a.jam=0;a.shielded=true;break
  }
  b.fx('ray',u.x,u.y,guards[u.id].el,undefined,a)
 }
}

// A pulse, a melee sweep or a chord spends one charge regardless of the
// number of targets. Snapshot the group before a hit can spawn children.
function sweep(b:Battle,u:Unit,id:FestivalId,burst:boolean){
 let targets:Enemy[]|undefined
 if(u.id===16){
  const reach=(id==='express'?1.55:.95)+b.rangeBonus(u)
  for(const e of b.enemies){
   if(e.hp<=0||e.hidden||e.x>=9.55||e.y!==u.y||Math.abs(e.x-u.x)>=reach)continue
   ;(targets??=[]).push(e)
  }
  targets?.sort((a,z)=>a.x-z.x)
 }else targets=pulseTargets(b,u,id==='starwing'?1:0)
 if(!targets)return
 cast(b,u,id,burst)
 u.casts++
 const el=guards[u.id].el,impact={splashLimit:b.enemies.length}
 for(const e of targets){
  if(e.hp<=0)continue
  let power=1,pierce=false
  switch(id){
   case 'firecracker':power=burst?1.75:1.2;break
   case 'redPacket':if(burst)e.root=Math.max(e.root,1);break
   case 'snowmail':
    e.slow=Math.max(e.slow,2)
    if(burst)e.root=Math.max(e.root,2)
    break
   case 'express':
    e.shield=Math.max(0,e.shield-25)
    if(burst){power=1.75;pierce=true}
    break
   case 'starclock':power=burst?1.6:1.2;break
   case 'starwing':
    e.slow=Math.max(e.slow,1.2)
    if(burst){power=1.35;e.root=Math.max(e.root,1.5)}
    break
   case 'reaper':power=1.3*(e.hp<e.max/2?1.4:1);pierce=burst;break
   case 'scarecrow':
    e.root=Math.max(e.root,burst?2:.5)
    if(burst)b.heal(u,18)
    break
  }
  b.fx('ray',u.x,u.y,el,undefined,e)
  b.strike(u,e,u.atk*power,pierce,impact)
  if(id==='firecracker')e.burn=Math.max(e.burn,burst?5:2)
 }
 if(id==='redPacket'||id==='granary'&&burst){
  const dew=(id==='granary'?16:burst?20:4)*b.dewFactor(u.id)
  b.energy=Math.min(b.maxEnergy,b.energy+dew)
  b.fx('gain',u.x,u.y,el,'+'+dew)
 }
 if(id==='starclock')b.starCD=Math.max(0,b.starCD-(burst?3:.5))
 if(id==='cocoa')b.heal(u,22)
 if(id==='snowmail'&&burst)b.heal(u,60)
 if(burst&&(id==='hearth'||id==='granary'||id==='cocoa'||id==='timefly'))bless(b,u,id)
}

function playChord(b:Battle,u:Unit,first:Enemy,id:FestivalId,burst:boolean,blind:boolean){
 const s=b.build.stacks,limit=chainLimit(s)+(id==='moonbow'?1:0)
 const chain=[first],impact={splashLimit:b.enemies.length}
 for(const e of b.enemies){
  if(chain.length>=limit)break
  if(e===first||e.hp<=0||e.hidden||e.x>=9.55||blind&&e.x-u.x>3.5)continue
  if(Math.hypot(e.x-first.x,e.y-first.y)<2.6+s.jump)chain.push(e)
 }
 for(const [i,e] of chain.entries()){
  if(e.hp<=0)continue
  const from=i?chain[i-1]:u
  b.fx('ray',from.x,from.y,4,undefined,e)
  const power=id==='moonbow'?(burst?1.2:i?.85:1):id==='umbra'&&!i?1.5:1-i*.16
  if(id==='umbra')e.shield=Math.max(0,e.shield-30)
  if(id==='cassia'){
   e.slow=Math.max(e.slow,1.5)
   if(burst)e.root=Math.max(e.root,1.6)
  }
  b.strike(u,e,u.atk*power,id==='umbra'&&burst,impact)
 }
 if(id==='cassia'&&burst)bless(b,u,id)
}

function sing(b:Battle,a:Unit,id:FestivalId,burst:boolean){
 if(id==='mugwort')a.poison=0
 if(id==='ferry'){
  a.jam=0
  if(burst&&!a.tree)a.shielded=true
 }
 b.heal(a,remedyHeal(b.build.stacks)+(id==='mugwort'?20:id==='ferry'&&burst?40:0))
}

export function actFestival(b:Battle,u:Unit,id:FestivalId,blind:boolean,burst:boolean){
 const {role}=guards[u.id]
 if(role==='aura'||role==='wall')return sweep(b,u,id,burst)
 const bolt=role==='bolt'
 let patient:Unit|undefined
 if(role==='heal')for(const a of b.units){
  if(woundedNearby(u,a)&&(!patient||a.hp/a.max<patient.hp/patient.max))patient=a
 }
 const lanes=(bolt||id==='ferry'||id==='buoy'?1:0)+b.rangeBonus(u)
 let target:Enemy|undefined
 if(bolt||b.canShoot)for(const e of b.enemies){
  const dx=e.x-u.x
  if(e.hp<=0||e.hidden||e.x>=9.55||dx<-.4||blind&&dx>3.5||Math.abs(e.y-u.y)>lanes)continue
  if(!target||(id==='umbra'&&e.hp!==target.hp?e.hp>target.hp:e.x<target.x))target=e
 }
 if(!patient&&!target)return
 cast(b,u,id,burst)
 if(patient){
  if(id==='mugwort'&&burst){
   for(const a of b.units)if(woundedNearby(u,a))sing(b,a,id,burst)
  }else sing(b,patient,id,burst)
 }
 if(!target)return
 u.casts++
 if(bolt)return playChord(b,u,target,id,burst,blind)
 if(id==='masquerade'&&burst)u.cloaked=true
 const power=id==='drum'?1.3:id==='pumpkin'?1.15:id==='masquerade'&&burst?1.5:id==='breaker'?(burst?1.9:1.4):1
 b.shoot(u,target,u.atk*power,0,undefined,{id,burst})
}

// Use the flight's form even if the shooter has already been recycled.
export function festivalImpact(b:Battle,u:Unit,e:Enemy,atk:number,id:FestivalId,burst:boolean){
 if(id==='prismJet'||id==='breaker'||id==='buoy'){
  b.strike(u,e,atk,false,{wind:{id,burst}})
  return
 }
 const trapped=id==='toffee'&&burst?b.enemies.filter(a=>
  a.hp>0&&!a.hidden&&Math.hypot(a.x-e.x,a.y-e.y)<=1.5):undefined
 b.strike(u,e,atk,false,id==='pumpkin'?{ignite:burst?6:3}:undefined)
 if(id==='toffee'){
  if(trapped)for(const a of trapped)a.root=Math.max(a.root,1.8)
  else e.root=Math.max(e.root,.6)
 }
 if(id==='masquerade')e.slow=Math.max(e.slow,1.5)
 if(id==='drum'){
  b.push(e,burst?1:.35)
  if(burst)e.root=Math.max(e.root,1.5)
 }
}

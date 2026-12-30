import {guards} from './content'
import type {Profile,Result} from './profile'

export const partNames={
 sproutCore:'星芽核心',
 elementCore:'元素晶核',
 mithrilGear:'秘银齿轮',
} as const
export type PartId=keyof typeof partNames
export type Parts=Record<PartId,number>
export const partIds=Object.keys(partNames) as PartId[]
export function emptyParts():Parts{return {sproutCore:0,elementCore:0,mithrilGear:0}}
export const MATERIAL_LIMIT=100_000_000
const validAmount=(n:number)=>Number.isSafeInteger(n)&&n>=0&&n<=MATERIAL_LIMIT
export function readParts(value:unknown):Parts{
 if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).length!==partIds.length)
  throw Error('进阶零件库存格式不符')
 const parts=emptyParts()
 for(const id of partIds){
  const count=(value as Parts)[id]
  if(!Object.hasOwn(value,id)||!validAmount(count))throw Error('进阶零件数量无效')
  parts[id]=count
 }
 return parts
}

// Prices are for a single step. Growth is cumulative relative to rank zero.
export const advancementSteps=[
 {coins:120,gems:4,prismStones:3,parts:2,attack:6,health:8,haste:2},
 {coins:240,gems:8,prismStones:6,parts:4,attack:12,health:16,haste:4},
 {coins:420,gems:16,prismStones:12,parts:7,attack:19,health:25,haste:6},
 {coins:680,gems:28,prismStones:20,parts:12,attack:27,health:35,haste:8},
 {coins:1000,gems:44,prismStones:30,parts:18,attack:36,health:46,haste:10},
] as const
export const MAX_ADVANCEMENT=advancementSteps.length
export const PASSIVE_RANK=2
const passiveText={
 opening:'对生命不低于 80% 的敌人增伤',
 dew:'每次产露提高',
 armor:'受到的伤害降低',
 burn:'对燃烧中的敌人增伤',
 slow:'对减速或定身的敌人增伤',
 marked:'对带有元素印记的敌人增伤',
 haste:'行动速度提高',
 discount:'部署消耗降低',
 elite:'对精英和首领增伤',
 distant:'对距离至少 3 格的敌人增伤',
 shield:'对带盾敌人增伤',
 execute:'对生命不高于 40% 的敌人增伤',
 entry:'入场时治疗邻格守卫',
} as const
type Passive=keyof typeof passiveText
function specialty(part:PartId,name:string,effect:Passive,value:number){
 return {part,name,effect,value}
}

// Stable guard indices match the save's levels, talents and equipment arrays.
export const specialties=[
 specialty('sproutCore','破晓箭','opening',18),
 specialty('sproutCore','凝露铃','dew',15),
 specialty('mithrilGear','年轮甲','armor',10),
 specialty('elementCore','余烬追猎','burn',18),
 specialty('elementCore','寒潮回响','slow',16),
 specialty('elementCore','引星咒','marked',15),
 specialty('sproutCore','涌泉之歌','haste',10),
 specialty('mithrilGear','孢子分生','discount',16),
 specialty('mithrilGear','狮王裁决','elite',20),
 specialty('elementCore','长风信使','distant',18),
 specialty('mithrilGear','磁极崩解','shield',25),
 specialty('sproutCore','青锋收割','execute',24),
 specialty('sproutCore','灯暖千家','entry',65),
 specialty('sproutCore','潮音叠奏','haste',12),
 specialty('elementCore','月下追雷','marked',18),
 specialty('elementCore','焦糖熔心','burn',20),
 specialty('mithrilGear','炉火护甲','armor',12),
 specialty('mithrilGear','扬帆破浪','distant',20),
 specialty('elementCore','星轨破阵','shield',28),
 specialty('sproutCore','金穗祈福','entry',80),
 specialty('sproutCore','莲心常开','haste',10),
 specialty('elementCore','逐电追月','marked',18),
] as const

function validGuard(id:number){return Number.isInteger(id)&&id>=0&&id<guards.length&&!!specialties[id]}
export function advancementCost(id:number,rank:number){
 if(!validGuard(id)||!Number.isInteger(rank)||rank<0||rank>=MAX_ADVANCEMENT)return null
 const {coins,gems,prismStones,parts}=advancementSteps[rank]
 return {coins,gems,prismStones,parts,part:specialties[id].part}
}

export function advancementEffects(id:number,rank:number){
 const spec=specialties[id]
 const step=advancementSteps[rank-1]
 const unlocked=rank>=PASSIVE_RANK
 const strength=spec.value*(rank===MAX_ADVANCEMENT?2:1)
 const effect=(key:Passive)=>unlocked&&spec.effect===key?strength:0
 return {
  attack:step?.attack??0,health:step?.health??0,haste:(step?.haste??0)+effect('haste'),
  discount:effect('discount'),armor:effect('armor'),entryHeal:effect('entry'),dew:effect('dew'),
  passive:{name:spec.name,unlocked,effect:spec.effect,power:unlocked?strength:0,
   description:passiveText[spec.effect]+' '+strength+(spec.effect==='entry'?' 点生命':'%')},
 }
}
type Target={hp:number;max:number;burn:number;slow:number;root:number;mark:number;shield:number}
export function passiveMultiplier(passive:ReturnType<typeof advancementEffects>['passive'],target:Target,rank:number,distance:number){
 if(!passive.power)return 1
 let active=false
 switch(passive.effect){
  case 'opening':active=target.hp>=target.max*.8;break
  case 'burn':active=target.burn>0;break
  case 'slow':active=target.slow>0||target.root>0;break
  case 'marked':active=target.mark>=0;break
  case 'elite':active=rank>=2;break
  case 'distant':active=distance>=3;break
  case 'shield':active=target.shield>0;break
  case 'execute':active=target.hp<=target.max*.4;break
 }
 return active?1+passive.power/100:1
}

export function previewAdvancement(p:Profile,id:number){
 if(!validGuard(id))return null
 const rank=p.advancementRanks[id]
 if(!Number.isInteger(rank)||rank<0||rank>MAX_ADVANCEMENT)return null
 const cost=advancementCost(id,rank)
 const reason=!p.levels[id]?'请先招募守卫':!cost?'已达最高阶':
  !validAmount(p.coins)||!validAmount(p.gems)||!validAmount(p.prismStones)||!validAmount(p.parts[cost.part])?'库存无效':
  p.coins<cost.coins?'金币不足':p.gems<cost.gems?'晶石不足':p.prismStones<cost.prismStones?'彩石不足':
  p.parts[cost.part]<cost.parts?partNames[cost.part]+'不足':''
 return {rank,cost,reason,canAdvance:!reason,current:advancementEffects(id,rank),
  next:cost?advancementEffects(id,rank+1):null}
}

/** Check all balances and the displayed rank before changing any of them. */
export function advanceGuard(p:Profile,id:number,expectedRank?:number){
 const preview=previewAdvancement(p,id)
 if(!preview?.canAdvance||!preview.cost||expectedRank!==undefined&&preview.rank!==expectedRank)return false
 const {cost}=preview
 p.coins-=cost.coins
 p.gems-=cost.gems
 p.prismStones-=cost.prismStones
 p.parts[cost.part]-=cost.parts
 p.advancementRanks[id]++
 return true
}

// Every victory supplies all specialties, so changing the squad never
// blocks progression. A boss is credited on death even if a later wave fails.
export function advancementDrops({level,won,bossKills=0,kills}:Pick<Result,'level'|'won'|'bossKills'|'kills'>){
 const bosses=validAmount(bossKills)&&bossKills<=kills?bossKills:0
 const tier=level.mode==='abyss'?3:level.mode==='elite'||level.world?.kind==='elite'?2:1
 const victory=won?tier:0
 const parts=emptyParts()
 for(const id of partIds)parts[id]=victory+bosses
 if(won)parts[partIds[level.chapter%partIds.length]]+=tier
 return {prismStones:victory*3+bosses*2,parts}
}

/** Return actual credits at the inventory cap, for the settlement screen. */
export function grantAdvancementDrops(p:Profile,r:Result){
 const drops=advancementDrops(r)
 drops.prismStones=Math.min(drops.prismStones,MATERIAL_LIMIT-p.prismStones)
 p.prismStones+=drops.prismStones
 for(const id of partIds){
  drops.parts[id]=Math.min(drops.parts[id],MATERIAL_LIMIT-p.parts[id])
  p.parts[id]+=drops.parts[id]
 }
 return drops
}

import {actFestival,festivalPaths,isFestivalEvolution} from './festivalEvolution'
import {actBlade,bladePaths} from './blade'
import {actBloom,bloomPaths} from './blooms'
import {actAura,magnetPaths} from './magnet'
import {actRabbit,rabbitPaths} from './rabbit'
import {actLion,lionPaths} from './lion'
import {actMine,minePaths} from './mine'
import {actHealer,foamPaths} from './foam'
import type {Battle,Enemy,Unit} from './battle'
import {actRanged,rangedAttack,rangedPaths} from './ranged'
import {BOARD_ROWS} from './content'
import {bellDew,bellHeal,bladeReach,drainText,lanceText,magnetBoost,pulseText,mineRoot,remedyHeal,volleySize,wallDefense,windText} from './skills'
import {near,chime} from './powers'
import type {Build} from './boons'

const windMain=.85,windSide=.6,thornTargets=3,thornDelay=1.25,thornPower=1.6
const moonRoot=.6,moonBurst=2,moonRadius=1.5
const honeyBonus=8,honeyBurst=30,honeySeconds=2,lotusHeal=44,tideHit=18,tideBurst=54
const nectarPassive=(factor:number)=>`消耗森或雷印再得 ${honeyBonus*factor} 灵露。`
const nectarBurst=(factor:number)=>`额外产露 ${honeyBurst*factor}，本行前敌定身 ${honeySeconds} 秒。`
export const bastionMaxBlocks=2
export const brambleCounter=.72
export const brambleBurst=1.35
export const brambleRoot=.8
export const rootReach=1.35
export const rootHeal=30
export const rootBurstHeal=68
export const evolutions={
 wind:{
  guard:0,name:'风羽游侠',cost:90,color:'#7debdc',period:5,ultimate:'长风齐射',
  attack:`主箭威力 ${windMain*100}%，相邻行各补一支 ${windSide*100}% 副箭。`,
  passive:'本行空时改守邻行，每行锁定一敌。',
  burst:'副箭覆盖其余各行，威力升至 100%。',
 },
 thorn:{
  guard:0,name:'棘矛猎卫',cost:110,color:'#ffbe68',period:4,ultimate:'破阵',
  attack:`主矛瞬间贯穿本行前 ${thornTargets} 敌，出手间隔增加 ${(thornDelay-1)*100}%。`,
  passive:'主矛无视护盾与甲壳。',
  burst:`主矛贯穿本行全体，威力升至 ${thornPower*100}%。`,
 },
 moon:{
  guard:0,name:'月藤缚手',cost:80,color:'#e0adff',period:4,ultimate:'月下花牢',
  attack:'锁定本行当前生命最高的敌人。',
  passive:`主箭命中定身 ${moonRoot} 秒。`,
  burst:`命中定身 ${moonRadius} 格内敌人 ${moonBurst} 秒，周围敌人另受一次基础伤害。`,
 },
 nectar:{
  guard:1,name:'蜜穗金铃',cost:90,color:'#ffd169',period:4,ultimate:'琥珀蜜雨',
  attack:`本行前敌减速 ${honeySeconds} 秒。`,
  passive:nectarPassive(1),
  burst:nectarBurst(1),
 },
 lotus:{
  guard:1,name:'莲心医铃',cost:100,color:'#ffaecf',period:3,ultimate:'满池春晖',
  attack:`为全场生命比例最低的伤员再治疗 ${lotusHeal}。`,
  passive:'额外治疗同时解毒。',
  burst:'改为全场额外治疗并解毒。',
 },
 tide:{
  guard:1,name:'鸣潮法铃',cost:110,color:'#7decff',period:4,ultimate:'五川共振',
  attack:'同时向本行与邻行前敌鸣响。',
  passive:`每名目标另受 ${tideHit} 点伤害。`,
  burst:`覆盖五行，附伤升至 ${tideBurst} 点。`,
 },
 bastion:{
  guard:2,name:'磐岩壁垒',cost:100,color:'#d8b58a',period:4,ultimate:'山岳叠甲',
  attack:`每轮叠 1 层树甲，上限 ${bastionMaxBlocks} 层，空场也能蓄力。`,
  passive:'每层挡一次直击，减速敌人 1.5 秒。',
  burst:'近战 120%，叠 2 层树甲，邻格守卫获盾。',
 },
 bramble:{
  guard:2,name:'荆棘反卫',cost:105,color:'#c5e37b',period:3,ultimate:'森怒回刺',
  attack:'近战攻击本行前敌。',
  passive:`直击受伤后反刺自身攻击力的 ${brambleCounter*100}%，并定身 ${brambleRoot} 秒。`,
  burst:`近战 130%，下次反刺升至 ${brambleBurst*100}%。`,
 },
 root:{
  guard:2,name:'根脉战将',cost:95,color:'#9fe08b',period:4,ultimate:'古根横扫',
  attack:`近击本行或邻行前方 ${rootReach} 格内一敌。`,
  passive:`命中自愈 ${rootHeal}，每轮一次。`,
  burst:`改为横扫全体，自己与邻格守卫再回复 ${rootBurstHeal}。`,
 },
 ...rangedPaths,
 ...foamPaths,
 ...minePaths,
 ...lionPaths,
 ...rabbitPaths,
 ...magnetPaths,
 ...bladePaths,
 ...bloomPaths,
 ...festivalPaths,
} as const
export type EvolutionId=keyof typeof evolutions
export const evolutionIds=Object.keys(evolutions) as EvolutionId[]
export type Evolution={id:EvolutionId;rounds:number}

// Build the per-guard menu once. Input, purchase validation and highlighting
// use the same registry, including pre-placed guards outside the player's team.
const routes=new Map<number,EvolutionId[]>()
for(const id of evolutionIds){
 const guard=evolutions[id].guard
 if(!routes.has(guard))routes.set(guard,[])
 routes.get(guard)!.push(id)
}
export const escortHint='护送古树是保护目标，不能进化或回收'
export const evolutionHint=`请点高亮守卫，${routes.size} 位守卫均可进化`
type Candidate=Pick<Unit,'id'|'tree'> & Partial<Pick<Unit,'hp'>>
export function canEvolve(value:number|Candidate){
 return typeof value==='number'?routes.has(value):canEvolveUnit(value)
}
export function pathsFor(guard:number):readonly EvolutionId[]{
 return routes.get(guard)??[]
}
export function canEvolveUnit(unit:Candidate|undefined|null):unit is Candidate & {tree:false}{
 return !!unit&&!unit.tree&&(unit.hp===undefined||unit.hp>0)&&routes.has(unit.id)
}
export function pathsForUnit(unit:Candidate|undefined|null):readonly EvolutionId[]{
 return canEvolveUnit(unit)?pathsFor(unit.id):[]
}

// Evolution dispatch is deliberately explicit. A newly added route must pick
// its own action here instead of falling through to the archer implementation.
export function actEvolution(b:Battle,u:Unit,form:Evolution,blind:boolean){
 const id=form.id
 if(isFestivalEvolution(id))return actFestival(b,u,id,blind,ultimateReady(form))
 switch(id){
 case 'wind':case 'thorn':case 'moon':return actArcher(b,u,form,blind)
 case 'nectar':case 'lotus':case 'tide':return actBell(b,u)
 case 'bastion':case 'bramble':case 'root':return actWall(b,u,form)
 case 'veil':case 'briar':case 'royalbud':
 case 'razor':case 'sleet':case 'equinox':return actBloom(b,u,blind,id,ultimateReady(form))
 case 'cleave':case 'blossom':case 'grove':return actBlade(b,u,id,ultimateReady(form))
 case 'lodestar':case 'dynamo':case 'vortex':return actAura(b,u,id,ultimateReady(form))
 case 'gale':case 'kite':case 'rime':return actRabbit(b,u,blind,id,ultimateReady(form))
 case 'royal':case 'pinion':case 'sunwheel':return actLion(b,u,blind,id,ultimateReady(form))
 case 'magma':case 'silk':case 'comet':return actMine(b,u,id)
 case 'pearl':case 'conch':case 'coral':return actHealer(b,u,blind,id,ultimateReady(form))
 case 'blaze':case 'sunfall':case 'twins':
 case 'mist':case 'shard':case 'aurora':
 case 'arc':case 'quasar':case 'orbit':
  return actRanged(b,u,id,blind,ultimateReady(form))
 default:return id satisfies never
 }
}
export function wallStatus(u:Unit){
 if(u.evolution?.id==='bastion')return ' · 树甲 '+u.wallBlocks+'/'+bastionMaxBlocks
 if(u.counterPower)return ' · 强化反刺就绪'
 return ''
}
function isRanged(id:EvolutionId):id is keyof typeof rangedPaths{
 return id in rangedPaths
}
export function evolutionDetails(id:EvolutionId,dewFactor=1){
 return id==='nectar'?{passive:nectarPassive(dewFactor),burst:nectarBurst(dewFactor)}:evolutions[id]
}
export function evolutionAttack(id:EvolutionId,s:Build['stacks'],dewFactor=1,battleLevel=1){
 const path=evolutions[id]
 if(path.guard===1)return `产露 ${bellDew(s,id,{battleLevel,dewFactor})}、治疗 ${bellHeal(s,id)}。${path.attack}`
 if(path.guard===6)return `主疗 ${remedyHeal(s,id)}。${path.attack}`
 if(path.guard===7)return `${path.attack}定身 ${mineRoot(s)} 秒。`
 if(path.guard===8)return path.attack+lanceText(s)
 if(path.guard===9)return path.attack+windText(s,id)
 if(path.guard===10)return (id==='dynamo'?'':`邻格攻速 +${magnetBoost()}%。`)+pulseText(s)+path.attack
 if(path.guard===11)return (id==='cleave'?'':`前后 ${bladeReach} 格。`)+path.attack+drainText(s)
 if(isRanged(id))return rangedAttack(id,s)
 return path.attack
}

export function ultimateReady({id,rounds}:Evolution){
 return (rounds+1)%evolutions[id].period===0
}
export function evolutionText({id,rounds}:Evolution,s:Build['stacks'],dewFactor=1,battleLevel=1){
 const path=evolutions[id]
 if(path.guard===7)return `${path.name} · ${evolutionAttack(id,s)}${path.passive}引爆即施放${path.ultimate}。`
 return `${path.name} · ${path.guard===2?wallDefense(s):''}${evolutionAttack(id,s,dewFactor,battleLevel)}${evolutionDetails(id,dewFactor).passive} ${path.ultimate} ${rounds%path.period}/${path.period}`
}

// Only evolved archers enter this path. Skip the per-lane array and sorting
// for all other units. Snapshot targets before any deaths can spawn children.
export function actArcher(b:Battle,u:Unit,form:Evolution,blind:boolean){
 const id=form.id,burst=ultimateReady(form)
 const wind=id==='wind'
 const reach=(wind?1:0)+u.bonusRange
 let lanes:(Enemy|undefined)[]|undefined,line:Enemy[]|undefined
 let first:Enemy|undefined
 for(const e of b.enemies){
  const dx=e.x-u.x
  if(e.hp<=0||e.hidden||e.x>=9.55||dx<-.4||blind&&dx>3.5)continue
  const dy=Math.abs(e.y-u.y)
  if(wind){
   if(dy>reach&&!burst)continue
   lanes??=new Array(BOARD_ROWS)
   const target=lanes[e.y]
   if(!target||target.x>e.x)lanes[e.y]=e
   // A charged shot can reach all lanes, but needs a normal target to start.
   if(dy>reach)continue
   if(first){
    const prev=Math.abs(first.y-u.y)
    if(dy>prev||dy===prev&&e.x>=first.x)continue
   }
  }else if(dy>reach)continue
  else if(id==='thorn'){
   ;(line??=[]).push(e)
   if(first&&first.x<=e.x)continue
  }else if(first&&(first.hp>e.hp||first.hp===e.hp&&first.x<=e.x))continue
  first=e
 }
 if(!first)return
 form.rounds++
 u.casts++
 u.timer=u.cd*(line?thornDelay:1)
 u.action=burst?.5:.3
 b.fx('cast',u.x,u.y)
 if(burst){b.ultimates++;b.fx('gain',u.x,u.y,0,evolutions[id].ultimate)}
 const primary=u.atk*(wind?windMain:1)
 if(line){
  line.sort((a,z)=>a.x-z.x)
  for(const e of burst?line:line.slice(0,thornTargets)){
   b.fx('ray',u.x,u.y,0,undefined,e)
   b.strike(u,e,u.atk*(burst?thornPower:1),true)
  }
 }else{
  b.shoot(u,first,primary,0,id==='moon'?(burst?'bloom':'vine'):undefined)
 }
 // A change of form preserves the original third-volley cadence. Extra
 // arrows still target the primary enemy and never duplicate an ultimate.
 if(u.casts%3===0){
  for(let i=1;i<volleySize(b.build.stacks);i++)b.shoot(u,first,primary,i)
 }
 if(lanes)for(const e of lanes)if(e&&e!==first)b.shoot(u,e,u.atk*(burst?1:windSide))
}

export function bindArrow(b:Battle,e:Enemy,atk:number,bloom:boolean){
 e.root=Math.max(e.root,bloom?moonBurst:moonRoot)
 if(!bloom)return
 b.fx('boom',e.x,e.y)
 for(const other of b.enemies.slice()){
  if(other===e||other.hp<=0||other.hidden||Math.hypot(other.x-e.x,other.y-e.y)>moonRadius)continue
  other.root=Math.max(other.root,moonBurst)
  b.hurt(other,atk,0)
 }
}

// A bell's charge advances on production, even on an empty lane. Snapshot
// the fronts before reactions can kill, reveal or spawn new targets.
export function actBell(b:Battle,u:Unit){
 const form=u.evolution,id=form?.id,s=b.build.stacks
 const burst=form&&ultimateReady(form)
 u.timer=u.cd
 u.action=burst?.55:.45
 if(form){
  form.rounds++
  if(burst)b.ultimates++
 }
 const heal=bellHeal(s,id)
 let patient:Unit|undefined
 for(const ally of b.units){
  if(near(ally,u,u.bonusRange))b.heal(ally,heal)
  if(id!=='lotus'||ally.hp<=0)continue
  if(burst)restore(b,u,ally)
  else if(ally.hp<ally.max&&(!patient||ally.hp/ally.max<patient.hp/patient.max))patient=ally
 }
 if(patient)restore(b,u,patient)

 const lanes=id==='tide'?new Array<Enemy|undefined>(BOARD_ROWS):undefined
 let front:Enemy|undefined
 for(const e of b.enemies){
  if(e.hp<=0||e.hidden||e.x<u.x||e.x>=9.55)continue
  if(e.y===u.y){
   if(!front||e.x<front.x)front=e
  }else if(lanes&&(burst||Math.abs(e.y-u.y)<=1+u.bonusRange)){
   const other=lanes[e.y]
   if(!other||e.x<other.x)lanes[e.y]=e
  }
 }
 let bonus=id==='nectar'&&burst?honeyBurst:0
 if(front){
  const consumed=b.bellMark(u,front)
  // The trio is tied to the bell's own lane, once per production cycle.
  chime(b,u,front)
  if(id==='nectar'){
   if(consumed)bonus+=honeyBonus
   front.slow=Math.max(front.slow,honeySeconds)
   if(burst)front.root=Math.max(front.root,honeySeconds)
  }
 }
 const dew=bellDew(s,id,{battleLevel:u.battleLevel,dewFactor:b.dewFactor(u.id),bonus})
 b.energy+=dew
 if(lanes){
  const damage=burst?tideBurst*(1+(b.bonuses.ultimate??0)/100):tideHit
  if(front)b.hurt(front,damage,1)
  for(const other of lanes)if(other&&other.hp>0){
   b.bellMark(u,other)
   b.hurt(other,damage,1)
  }
 }
 b.fx('gain',u.x,u.y,form?1:0,(burst?evolutions[form.id].ultimate+' ':'')+'+'+dew)
}

// Only the root ultimate needs a target snapshot. In particular, waiting
// for a melee target cannot arm or spend the bramble counter.
function actWall(b:Battle,u:Unit,form:Evolution){
 const id=form.id,burst=ultimateReady(form)
 const reach=b.closeReach(u,id==='root'?rootReach:.95)
 let first:Enemy|undefined,sweep:Enemy[]|undefined
 for(const e of b.enemies){
  if(e.hp<=0||e.hidden||e.x>=9.55)continue
  const dx=e.x-u.x,dy=Math.abs(e.y-u.y)
  if(dx<-.4||dx>reach||dy>(id==='root'?1:0))continue
  if(!first||first.x>e.x)first=e
  if(id==='root'&&burst)(sweep??=[]).push(e)
 }
 if(!first&&id!=='bastion')return
 form.rounds++;u.casts++;u.timer=u.cd;u.action=burst?.55:.3
 b.fx('cast',u.x,u.y)
 if(burst){b.ultimates++;b.fx('gain',u.x,u.y,0,evolutions[id].ultimate)}
 if(id==='bastion')b.wallBlock(u,burst?bastionMaxBlocks:1)
 if(id==='bramble'&&burst)u.counterPower=brambleBurst
 if(!first)return
 const hit=(e:Enemy,power=1)=>{
  b.fx('ray',u.x,u.y,0,undefined,e)
  b.strike(u,e,u.atk*power)
 }
 if(sweep){
  for(const e of sweep)if(e.hp>0)hit(e)
 }else hit(first,burst?(id==='bastion'?1.2:1.3):1)
 if(id==='root'){
  b.heal(u,rootHeal+(burst?rootBurstHeal:0))
  if(burst)for(const a of b.units)if(a!==u&&!a.tree&&near(a,u))b.heal(a,rootBurstHeal)
 }
}

function restore(b:Battle,source:Unit,ally:Unit){
 if(ally.hp<ally.max||ally.poison>0){
  ally.poison=0
  b.heal(ally,lotusHeal)
  if(ally!==source)b.fx('ray',source.x,source.y,0,undefined,ally)
 }
}

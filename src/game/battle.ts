import {passiveMultiplier} from './advancement'
import {WorldRun} from './worldRun'
import {BossEncounter,bossForm,enemyTypes,type BossEvent,type BossPartId,type BossField} from './bosses'
import {squadBonuses} from './loadout'
import {combineBonuses,reactionBonuses,energyNetwork,skillBonuses,terrainBonuses,type Bonuses} from './relics'
import {actBlade,type BladeId} from './blade'
import {actAura,type MagnetId} from './magnet'
import {actRabbit,windBlast,type WindFlight} from './rabbit'
import {actLion,type LanceId} from './lion'
import {actMine,mineBlast,type MineId} from './mine'
import {actHealer} from './foam'
import {rangedImpact,type Flight} from './ranged'
import {actionFactor,attackFactor,defenseFactor,near,startWave} from './powers'
import {tickSpirits} from './spirits'
import {reflectRate,thornReflect,fireRadius,frostDuration,chainLimit,drainHeal,magnetBoost,lanceShred,markSeconds,refundPercent,relayMultiplier,volleySize} from './skills'
import {ultimateReady,actBell,actEvolution,bindArrow,pathsForUnit,escortHint,evolutionHint,bastionMaxBlocks,evolutions,type Evolution,type EvolutionId,brambleCounter,brambleRoot} from './evolution'
import {Build,type Choice} from './boons'
import {ReactionFields,type Reaction} from './reactions'
import {Terrain} from './terrain'
import {Disaster,offThemePercent,poisonDps,scorchDps} from './disaster'
import {Festival} from './festival'
import {BOARD_COLS,BOARD_ROWS,counters,markedHitFactor,elements,goods,guards,isBoardCell,mobId,monsterFor,rng,eventById,react,supplyBoosts} from './content'
import {campaignPattern,challengeRules,isCampaign,isChallenge,pursuitMultiplier,repeatResistance,waveFor,waveScale,type Level} from './levels'
import {guardBonuses,stats,type Profile,type Result} from './profile'
export type Phase='ready'|'playing'|'draft'|'pause'|'won'|'lost'
type Actor={id:number;uid:number;x:number;y:number;hp:number;max:number;timer:number;hit:number;action:number}
export type Unit=Actor & {evolution?:Evolution;atk:number;cd:number;casts:number;poison:number;jam:number;scorch:number;frozen:number;paid:number;tree:boolean;shielded:boolean;cloaked:boolean;wallBlocks:number;counterPower:number}
export type Enemy=Actor & {encounter?:BossEncounter;focus?:BossPartId;displayRow?:number;attack:number;speed:number;age:number;shield:number;slow:number;root:number;burn:number;mark:number;markTime:number;shifted:boolean;summoner?:number;stage:number;skill:number;child:boolean;hidden:boolean}
export type Shot={x:number;y:number;to:Enemy;from:Unit;speed:number;atk:number;id:number;binding?:'vine'|'bloom';flight?:Flight}
export type Effect={kind:'spawn'|'hit'|'down'|'cast'|'heal'|'gain'|'ray'|'boom'|'rain'|'block'|'warning'|'wave'|'reaction'|'charge'|'tunnel';reaction?:Reaction;mine?:MineId;blade?:BladeId|'leaf';magnet?:MagnetId;lion?:LanceId;burst?:boolean;x:number;y:number;el:number;toX?:number;toY?:number;text?:string}
export const STEP=1/30
export const DRAFT_SECONDS=3
export const MAX_EFFECTS=250
export const MAX_SHOTS=256
const maxEnergy=9999
type Boost=keyof typeof supplyBoosts
const boostIds=Object.keys(supplyBoosts) as Boost[]
const distance=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y)
const alive=(a:Actor)=>a.hp>0
export class Battle {
 readonly level:Level
 readonly profile:Profile
 readonly world?:WorldRun
 readonly bonuses:Bonuses
 private readonly guardStats:ReturnType<typeof stats>[]
 private readonly slots:Bonuses[]
 private network=energyNetwork([],{},0)
 private networkDirty=true
 private readonly networkEnabled:boolean
 readonly challenge?:typeof challengeRules[keyof typeof challengeRules]
 readonly run=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
 phase:Phase='ready'
 units:Unit[]=[]
 enemies:Enemy[]=[]
 shots:Shot[]=[]
 effects:Effect[]=[]
 seen=new Set<number>()
 ward=[true,true,true,true,true]
 energy=175; hp=5;bossKills=0;time=0;wave=0;kills=0;escaped=0;placed=0;starCD=0
 readonly evolutionCounts=new Map<number,number>()
 ultimates=0
 get evolved(){
  let count=0
  for(const n of this.evolutionCounts.values())count+=n
  return count
 }
 cursor=0;waveTime=0;breakTime=0;nextId=0
 draftRemaining=0
 message='';messageTime=0;reason=''
 readonly fields=new ReactionFields()
 readonly terrain:Terrain
 readonly disaster:Disaster
 readonly festival?:Festival
 private random:()=>number
 private pending=0
 private readonly boostTicks:Record<Boost,number>={spring:0,rage:0,element:0}
 private readonly auraSources:Unit[]=[]
 readonly build:Build
 private schedule:Level['waves'][number]
 constructor(level:Level,profile:Profile){
 this.level=level;this.profile=profile;this.random=rng(level.seed)
 if(isChallenge(level.mode))this.challenge=challengeRules[level.mode]
 if(level.world)this.world=new WorldRun(level.world)
 const squad=squadBonuses(profile)
 this.bonuses=squad.team
 this.slots=guards.map((_,id)=>guardBonuses(profile,id,squad))
 this.guardStats=this.slots.map((slot,id)=>stats(profile,id,slot))
 const {sourceDew,linkDew,linkAttack,linkHaste}=this.bonuses
 this.networkEnabled=!!(sourceDew||linkDew||linkAttack||linkHaste)
 this.build=new Build(level.seed^profile.kills)
 this.terrain=new Terrain(level,this.build.stacks,this.bonuses,this.world)
 this.disaster=new Disaster(level)
 if(level.mode==='event'&&this.event)this.festival=new Festival(this.event)
 this.schedule=level.waves[0]
 const opening=level.mode==='story'&&level.index===0
 // Classic and festival budgets already include the starting hall's 15 dew.
 const supply=(opening?100:430)-(this.world?0:15)
 this.energy=supply+(level.mod===0?100:0)+(this.bonuses.startDew??0)+(this.bonuses.waveDew??0)
 if(opening){
 ;[[0,1,0],[1,0,1],[3,2,1],[5,1,2],[2,4,2],[4,2,3],[1,0,3],[0,1,4]].forEach(([id,col,row])=>this.addUnit(id,col,row,0))
 }else{
 if(level.goal===2)this.addUnit(2,2,2,0,true)
 // An advance party previews all lanes in preparation.
 const preview=new Set<number>()
 this.schedule=this.schedule.map(s=>{
 if(preview.has(s.row)||this.world&&monsterFor(s.id).boss)return s
 preview.add(s.row);return {...s,at:0,x:7.7+this.random()*1.3}
 }).sort((a,b)=>a.at-b.at)
 }
 this.spawnDue()
 this.effects=[]
 }
 get total(){return this.level.mode==='endless'?Infinity:this.level.waves.length}
 reactionStats(id:Reaction){return reactionBonuses(id,this.bonuses)}
 get markDuration(){return markSeconds(this.build.stacks)}
 get combatRefund(){return skillBonuses(this.bonuses,{refundPercent:refundPercent(this.build.stacks)}).refundPercent}
 evolutionCost(id:EvolutionId){return skillBonuses(this.bonuses,{evolutionCost:evolutions[id].cost}).evolutionCost}
 spend(amount:number){
  this.energy-=amount
  if(this.world)this.world.spent+=amount
 }
 push(e:Enemy,distance:number){
  if(this.world)this.world.move(e,-distance)
  else e.x=Math.min(9.7,e.x+distance)
 }
 rangeBonus(u:Unit){return this.world?.tile(u.x,u.y)?.height??0}
 private get grid(){
  if(this.networkDirty&&this.networkEnabled){
   const nodes=this.units.filter(u=>alive(u)&&!u.tree&&!this.swallowed(u)).map(u=>({
    col:Math.floor(u.x),row:u.y,source:guards[u.id].role==='sun'
   }))
   this.network=energyNetwork(nodes,this.bonuses,0)
   this.networkDirty=false
  }
  return this.network
 }
 powered(u:Unit){return this.networkEnabled&&this.grid.powered.has(u.y*BOARD_COLS+Math.floor(u.x))}
 private siteMultiplier(u:Unit,key:'attack'|'haste'){
  const bonus=this.bonuses,slot=this.slots[u.id]
  const linked=this.powered(u)?this.grid.linked[key]??0:0
  if(!linked&&!bonus.grassAttack&&!bonus.veinAttack&&!bonus.stormHaste&&!bonus.bogHaste&&!bonus.windHaste)return 1
  const tile=this.terrain.activeAt(this,u.x,u.y)??this.tile(Math.floor(u.x),u.y)
  const local=terrainBonuses(tile,bonus).guard
  const total=combineBonuses(slot,local,{[key]:linked})
  return (100+(total[key]??0))/(100+(slot[key]??0))
 }
 dewFactor(id:number){return (this.festival?.dewFactor(id)??1)*(1+this.guardStats[id].dew/100)}
 // Snapshot the attack stat once for all attacks, evolutions and projectiles.
 // Independent sources such as reactions, fixed damage and healing keep their values.
 guardAttackFactor(id:number){
  return (this.disaster.matches(id)?1:offThemePercent/100)*(this.festival?.attackFactor(id)??1)
 }
 attackPercent(id:number){return Math.round(this.guardAttackFactor(id)*1000)/10}
 elementHint(id:number){
  const match=this.disaster.matches(id)
  const affinity=elements[guards[id].el]+(match?'契合':'不契合')
  if(!guards[id].atk)return affinity+' · 无基础攻击，辅助技能照常生效'
  return affinity+' · '+(this.festival?'合计':'')+'攻击'+(match?' ':'仅 ')+this.attackPercent(id)+'%'
 }
 skillText(id:number){
  const text=guards[id].describe(this.guardStats[id].cd,this.build.stacks,this.dewFactor(id))
  return this.elementHint(id)+' · '+(this.festival?this.festival.guardHint(id)+' · ':'')+text
 }
 get rate(){
  const extra=this.boostTicks.spring?supplyBoosts.spring.dew:0
  return extra+this.grid.rate+5*(1+(this.bonuses.dewRate??0)/100)*(this.level.weather===0?1.1:1)*(this.level.mod===7?1.35:1)*(this.festival?.fullMoon?1.65:1)+1.5*this.build.stacks.dew-2*this.build.stacks.haste+this.terrain.rate(this)
 }
 get event(){return this.level.event?eventById(this.level.event):undefined}
 get eventPhase(){return this.festival?.phase??0}
 get eventText(){return this.festival?.status??''}
 eventAction(col:number,row:number){
  return this.festival?.use(this,col,row)??'本关没有活动技能'
 }
 get dark(){return this.level.weather===5||this.level.mod===3&&Math.floor(this.time/20)%2===1}
 get progress(){return this.breakTime?1:Math.min(.98,this.cursor/this.schedule.length*.6+.4*(1-this.enemies.length/this.schedule.length))}
 get finished(){return this.phase==='won'||this.phase==='lost'}
 get paused(){return this.phase==='pause'}
 get drafting(){return this.phase==='draft'}
 get active(){return this.phase==='playing'}
 get playable(){return this.active||this.phase==='ready'}
 get boss(){return this.enemies.find(e=>alive(e)&&monsterFor(e.id).boss)}
 swallowed(u:Unit){return !!this.world&&!!this.boss?.encounter?.swallowed(u.uid)}
 get upcoming(){return this.schedule.slice(this.cursor,this.cursor+3)}
 get pursuing(){return pursuitMultiplier(this.level)>1&&(this.active||this.paused)&&!this.breakTime&&this.cursor>=this.schedule.length}
 canPursue(u:Unit){
  // A projectile may outlive its shooter. Use the formation at impact.
  return this.pursuing&&!u.tree&&alive(u)&&this.units.includes(u)&&this.units.some(a=>
   !a.tree&&alive(a)&&guards[a.id].el!==guards[u.id].el&&near(a,u)
  )
 }
 start(){if(this.phase==='ready'){this.phase='playing';for(const u of this.units)this.grantShields(u);this.notify('第 1 波 · 守住树心');this.fx('wave',4,2)}}
 pause(){
  if(this.active||this.drafting)this.phase='pause'
  else if(this.paused)this.phase=this.build.choices.length?'draft':'playing'
 }
 get automaticBoon(){
  const hand=this.build.choices
  return hand.find(({card})=>card.category!=='风险')??hand[0]
 }
 // Only the visible offer spends time. Combat and the next intermission
 // stay frozen even if the frame that finishes the countdown is very late.
 advanceDraft(realSeconds:number,speed:number){
  if(!this.drafting||!Number.isFinite(realSeconds)||realSeconds<=0||!Number.isFinite(speed)||speed<=0)return false
  this.draftRemaining=Math.max(0,this.draftRemaining-realSeconds*speed)
  if(this.draftRemaining>1e-9)return false
  const choice=this.automaticBoon
  return !!choice&&this.chooseBoon(choice)
 }
 chooseBoon(choice:Choice){
  if(!this.drafting||!this.build.take(this,choice))return false
  this.phase='playing'
  this.draftRemaining=0
  this.breakTime=4
  this.notify('已获得赐福 · '+choice.card.name)
  this.fx('wave',4,2)
  return true
 }
 notify(msg:string){this.message=msg;this.messageTime=2.6}
 fx(kind:Effect['kind'],x:number,y:number,el=0,text?:string,target?:Actor,reaction?:Reaction){
 if(this.effects.length>=MAX_EFFECTS)return
 const effect:Effect={kind,x,y,el,text,reaction,toX:target?.x,toY:target?.y}
 this.effects.push(effect)
 return effect
 }
 tile(col:number,row:number){
 if(this.world){
  const tile=this.world.tile(col,row)
  if(!tile)return isBoardCell(col,row)?2:0
  return tile.element==='energy'?4:0
 }
 return this.level.tiles.includes(row*BOARD_COLS+col)?this.level.terrain:0
 }
 at(col:number,row:number){return this.units.find(a=>a.x===col+.5&&a.y===row&&alive(a))}
 cost(id:number,col=-1,row=-1){
  const tile=this.tile(col,row),s=this.build.stacks
  const factor=(1-.15*s.coupon+.3*s.tax)*(this.build.traits.get(id)==='frugal'?.6:1)
  const island=tile===6||this.world?.stage.map.kind==='islands'&&this.world.tile(col,row)
  const price=island&&this.bonuses.islandDiscount?stats(this.profile,id,combineBonuses(this.slots[id],
   terrainBonuses(6,this.bonuses).guard)).cost:this.guardStats[id].cost
  return Math.ceil(price*(tile===6?.5:1)*(tile&&s.outpost?.5:1)*factor)
 }
 private grantShields(source:Unit){
 if(source.id===16||this.build.stacks.cover)for(const u of this.units)if(u!==source&&near(source,u)&&(!u.tree||source.id===16))u.shielded=true
 }
 private addUnit(id:number,col:number,row:number,paid:number,tree=false){
 const {hp,cd,atk:baseAttack,entryHeal}=this.guardStats[id],x=col+.5,max=tree?1800:hp
 const atk=baseAttack*(tree?1:this.guardAttackFactor(id))
 const u:Unit={id,uid:++this.nextId,x,y:row,hp:max,max,cd,atk,casts:0,poison:0,jam:0,scorch:0,frozen:0,timer:guards[id].role==='sun'?cd:.15,hit:0,action:0,paid,tree,shielded:false,cloaked:id===15,wallBlocks:0,counterPower:0}
 this.units.push(u)
 this.networkDirty=true
 if(this.world)this.world.peakGuards=Math.max(this.world.peakGuards,this.units.length)
 if(this.active)this.grantShields(u)
 if(entryHeal&&!tree)for(const a of this.units)if(a!==u&&near(a,u))this.heal(a,entryHeal)
 this.fx('spawn',x,row,guards[id].el)
 return u
 }
 // A failed placement can become legal while the player is still aiming.
 // A quote never spends dew, deploys a guard or advances the simulation.
 deploymentQuote(id:number,col:number,row:number){
 if(!this.playable||!this.profile.team.includes(id)||!this.profile.levels[id])return '请选择已出战的守卫'
 if(!isBoardCell(col,row))return '请在草甸内布阵'
 if(this.boss?.encounter?.blocksPlacement(col,row))return '首领震裂地面，暂时无法部署'
 if(this.tile(col,row)===2)return this.world?'浮岛间隙无法部署':'断层上无法部署'
 if(this.at(col,row))return '此处已有守卫'
 const goal=this.world?.stage.objective
 if(goal?.kind==='guards'&&this.units.length>=goal.limit)return '本关最多同时部署 '+goal.limit+' 名守卫'
 const cost=this.cost(id,col,row)
 if(goal?.kind==='resources'&&this.world!.spent+cost>goal.limit)return '超过本关累计灵露上限'
 if(this.energy<cost)return '灵露不足，还需 '+Math.ceil(cost-this.energy)
 return cost
 }
 // A discounted tile may still be affordable after spending the card price.
 canDeployAgain(id:number){
  for(let row=0;row<BOARD_ROWS;row++)for(let col=0;col<BOARD_COLS;col++){
   if(typeof this.deploymentQuote(id,col,row)==='number')return true
  }
  return false
 }
 deploy(id:number,col:number,row:number){
 const cost=this.deploymentQuote(id,col,row)
 if(typeof cost==='string')return cost
 this.spend(cost);this.addUnit(id,col,row,cost)
 this.placed++;return ''
 }
 // The evolution dialog pauses combat. Quotes remain available while paused,
 // but only a playable battle may spend dew or continue targeting.
 evolutionQuote(u:Unit,id:EvolutionId){
  if(u?.tree)return escortHint
  if(!this.units.includes(u)||!alive(u))return evolutionHint
  if(u.evolution)return '这位守卫已经进化'
  if(!pathsForUnit(u).includes(id))return '所选路线不属于这位守卫，请重新选择'
  if(this.swallowed(u))return '被吞噬的守卫暂时无法进化'
  const cost=this.evolutionCost(id),goal=this.world?.stage.objective
  if(goal?.kind==='resources'&&this.world!.spent+cost>goal.limit)return '超过本关累计灵露上限'
  if(this.energy<cost)return '灵露不足，还需 '+Math.ceil(cost-this.energy)
  return cost
 }
 canEvolveAgain(){
  return this.playable&&this.units.some(u=>!u.evolution&&
   pathsForUnit(u).some(id=>typeof this.evolutionQuote(u,id)==='number'))
 }
 evolve(u:Unit,id:EvolutionId){
  if(!this.playable)return '当前无法进化'
  const cost=this.evolutionQuote(u,id)
  if(typeof cost==='string')return cost
  this.spend(cost)
  u.evolution={id,rounds:0}
  this.evolutionCounts.set(u.id,(this.evolutionCounts.get(u.id)??0)+1)
  this.fx('spawn',u.x,u.y,guards[u.id].el)
  return ''
 }
 refund(u:Unit){
  if(u.tree)return 0
  const paid=u.paid+(u.evolution?this.evolutionCost(u.evolution.id):0)
  return Math.floor(paid*(this.phase==='ready'?1:this.combatRefund/100))
 }
 recycle(col:number,row:number){
 const u=this.at(col,row)
 if(!this.playable||!u)return '请选择要回收的守卫'
 if(u.tree)return '古树需要你的保护'
 if(this.swallowed(u))return '被吞噬的守卫暂时无法回收'
 this.networkDirty=true
 const amount=this.refund(u)
 this.energy+=amount;this.units.splice(this.units.indexOf(u),1)
 if(!this.active){
  if(u.paid)this.placed--
  if(u.evolution){
   const count=this.evolutionCounts.get(u.id)!
   if(count===1)this.evolutionCounts.delete(u.id)
   else this.evolutionCounts.set(u.id,count-1)
  }
 }
 this.fx('gain',u.x,u.y,0,'+'+amount)
 return ''
 }
 meteor(col:number,row:number){
 if(!this.active)return '开战后可释放星雨'
 if(!this.terrain.meteorAllowed)return '本关禁用星雨'
 if(!isBoardCell(col,row))return '请在草甸内选择星雨中心'
 if(this.starCD>0)return '星雨尚在冷却'
 const s=this.build.stacks
 const skill=skillBonuses(this.bonuses,{meteorCooldown:(this.level.mod===11?10:20)-3*s.orbit+6*s.lunar,
  meteorDamage:300+this.wave*12+140*s.starfall+400*s.lunar,meteorRoot:1.6+1.5*s.prison})
 this.starCD=skill.meteorCooldown
 this.energy+=40*s.casting+skill.meteorDew
 this.terrain.seal(col,row)
 this.fx('rain',col+.5,row,2)
 for(const e of this.enemies.slice())if(Math.abs(e.y-row)<=1&&Math.abs(e.x-col-.5)<=skill.meteorWidth){
 e.root=Math.max(e.root,skill.meteorRoot);this.hurt(e,skill.meteorDamage,2,true,e.focus??e.encounter?.warning?.partId)
 }
 return ''
 }
 get bottleDew(){return skillBonuses(this.bonuses).bottle}
 get supplyStatus(){
  return boostIds.filter(id=>this.boostTicks[id]>0)
   .map(id=>supplyBoosts[id].label+' '+Math.ceil(this.boostTicks[id]*STEP)+' 秒').join(' · ')
 }
 private canShield(u:Unit){return alive(u)&&!u.tree&&!u.shielded&&!this.swallowed(u)}
 // Opening the backpack pauses play. A paused boon draft must still block use.
 itemIssue(i:number,{bag}:Pick<Profile,'bag'>=this.profile){
  const item=goods[i]
  if(!Number.isInteger(i)||!item||this.finished||this.drafting||this.build.choices.length)return '无法使用'
  const id=item.effect
  if(id==='fertilizer')return '仅限温室'
  if((id==='spring'||id==='rage'||id==='element')&&this.boostTicks[id])
   return '剩余 '+Math.ceil(this.boostTicks[id]*STEP)+' 秒'
  if(!Number.isSafeInteger(bag[i])||bag[i]<=0)return '暂无库存'
  if((id==='bottle'||id==='spring')&&this.energy>=maxEnergy)return '灵露已满'
  if(id==='heart'&&this.hp>=5)return '树心已满'
  if(id==='shield'&&!this.units.some(u=>this.canShield(u)))return '无需护盾'
  if(id==='freeze'&&!this.enemies.some(e=>alive(e)&&e.root<item.seconds))return '无可冻目标'
  return ''
 }
 // App.update supplies the latest inventory copy. The battle's starting
 // profile is a snapshot and can be stale after the first purchase or use.
 useItem(i:number,inventory:Pick<Profile,'bag'>=this.profile){
  if(this.itemIssue(i,inventory))return false
  const item=goods[i]
  switch(item.effect){
   case 'bottle':{
    const before=Math.floor(this.energy)
    this.energy=Math.min(maxEnergy,this.energy+this.bottleDew)
    this.notify('灵露 +'+(Math.floor(this.energy)-before))
    break
   }
   case 'heart':
    this.hp++
    this.notify('树心恢复 1 点')
    break
   case 'spring':case 'rage':case 'element':{
    const boost=supplyBoosts[item.effect]
    this.boostTicks[item.effect]=Math.round(boost.seconds/STEP)
    this.notify(item.name+' · '+boost.seconds+' 秒')
    break
   }
   case 'shield':
    for(const u of this.units)if(this.canShield(u)){
     u.shielded=true
     this.fx('block',u.x,u.y,3)
    }
    this.notify('护盾结晶 · 在场守卫已获得护盾')
    break
   case 'freeze':
    for(const e of this.enemies)if(alive(e)&&e.root<item.seconds){
     e.root=item.seconds
     this.fx('gain',e.x,e.y,3,'冻结')
    }
    this.notify('冻结卷轴 · '+item.seconds+' 秒')
    break
   default:return false
  }
  inventory.bag[i]--
  return true
 }
 spawn(id:number,y:number,x=9.4,child=false,parent?:Enemy){
 const m=monsterFor(id)
 const rush=this.level.mode==='rush'
 const factor=this.level.scale*waveScale(this.level,this.wave)*(this.level.mod===4?1.2:1)
 const attackMultiplier=rush?1.4:this.challenge?.attack??1
 const max=Math.round(m.hp*factor*(child?.45:1))
 const e:Enemy={uid:++this.nextId,id,y,x,hp:max,max,hit:0,action:0,timer:.5,attack:m.atk*Math.sqrt(factor)*attackMultiplier*(child?.55:1),speed:m.speed*(this.level.mod===1?1.16:1)*(1+.18*this.build.stacks.rush),
 age:0,shield:this.level.mod===2||m.rank===2?.23*max:0,slow:0,root:0,burn:0,mark:-1,markTime:0,shifted:false,stage:0,skill:3,child,hidden:m.family===10||m.family===16&&['disguise','river','starpath'].includes(m.eventRole??'')&&x>5&&!this.festival?.lane(y)}
 if(this.world&&m.boss){
  e.encounter=new BossEncounter(bossForm(id),factor,rush)
  e.max=e.hp=e.encounter.max
  e.shield=e.encounter.shield=this.level.mod===2?.23*e.max:0
  e.attack=e.encounter.attack*Math.sqrt(factor)*attackMultiplier
  e.speed=e.encounter.speed*(this.level.mod===1?1.16:1)*(1+.18*this.build.stacks.rush)
 }
 this.world?.register(e,parent)
 this.enemies.push(e);this.seen.add(id)
 return e
 }
 private spawnDue(){
 while(this.cursor<this.schedule.length&&this.schedule[this.cursor].at<=this.waveTime){
 const s=this.schedule[this.cursor++],enemy=this.spawn(s.id,s.row,s.x)
 if(monsterFor(s.id).boss)this.notify('首领现身 · '+(enemy.encounter?.definition.name??monsterFor(s.id).name))
 }
 }
 heal(u:Actor,value:number){
 if(!alive(u)||u.hp>=u.max)return
 if('tree' in u){
  const s=this.build.stacks
  if(!u.tree)value*=this.guardStats[u.id].healingMultiplier
  value*=(s.nurse&&!u.tree?1.4:1)*(1-.5*s.hunger)
 }
 u.hp=Math.min(u.hp+value,u.max)
 if('encounter' in u&&(u as Enemy).encounter)(u as Enemy).encounter!.hp=u.hp
 if(value>10)this.fx('heal',u.x,u.y,0)
 }
 hurt(e:Enemy,value:number,el:number,pierce=false,part?:BossPartId){
 if(!alive(e)||value<=0)return
 const m=monsterFor(e.id)
 let damage=value
 if(!pierce){
 if(this.challenge)damage*=1-this.challenge.reduction
 if(m.family===2)damage*=.72
 if(!e.encounter){
  const shield=Math.min(damage,e.shield);e.shield-=shield;damage-=shield
 }
 }
 const boss=e.encounter
 if(boss){
  boss.shield=pierce?0:e.shield
  const events=boss.damage(damage,part)
  if(pierce)boss.shield=e.shield
  this.bossEvents(e,boss,events)
 }else e.hp-=damage
 e.hit=.12
 if(value>=6)this.fx('hit',e.x,e.y,el)
 if(e.hp<=0){
 this.kills++
 if(m.boss)this.bossKills++
 if(this.world)this.world.kills.set(e.id,(this.world.kills.get(e.id)??0)+1)
 const s=this.build.stacks
 this.energy+=(this.bonuses.killDew??0)+(this.level.weather===5?9:5)+3*s.bounty-4*s.loan+(m.rank===2?42*s.guild:0)
 this.fx('down',e.x,e.y,m.el)
 if(!e.child&&(m.family===6||m.rank===2&&this.level.mod===10))
 for(let j=0;j<2;j++)this.spawn(mobId(0,m.el),e.y,e.x+.35*j,true,e)
 }
 }
 private arc(origin:Enemy,damage:number,el:number,limit:number,boundary?:number){
 const visited=[origin]
 for(let i=0;i<limit;i++){
  const from=visited[i]
  let target:Enemy|undefined,nearest=2.65
  for(let j=0;j<(boundary??this.enemies.length);j++){
   const e=this.enemies[j]
   if(!alive(e)||e.hidden||visited.includes(e))continue
   const d=distance(from,e)
   if(d<nearest){nearest=d;target=e}
  }
  if(!target)break
  visited.push(target)
  this.fx('ray',from.x,from.y,el,undefined,target)
  this.hurt(target,damage*Math.pow(.82,i),el)
 }
 }
 private resonate(u:Unit,e:Enemy,id:Reaction,damage:number,boundary?:number){
  if(id==='life')e.root=Math.max(e.root,1.6)
  if(id==='current')this.arc(e,damage*.8,4,3+2*this.build.stacks.current,boundary)
  this.fields.trigger(this,id,u,e)
 }
 // A support cast consumes compatible marks without leaving a second
 // mark behind. Do not overwrite an existing unrelated element.
 bellMark(u:Unit,e:Enemy){
  const el=guards[u.id].el,combo=react(e.mark,el)
  const fresh=e.mark<0,consumed=combo==='life'||combo==='current'
  if(consumed){
   if(combo==='life')this.hurt(e,24,0)
   this.resonate(u,e,combo,24)
   e.mark=-1;e.markTime=0
  }else if(fresh){
   e.mark=el;e.markTime=this.markDuration
  }
  if(consumed||fresh||u.evolution)this.fx('ray',u.x,u.y,el,undefined,e)
  return consumed
 }
 get canShoot(){return this.shots.length<MAX_SHOTS}
 shoot(u:Unit,to:Enemy,atk:number,index=0,binding?:Shot['binding'],flight?:Flight){
  if(!this.canShoot)return
  const speed=6*(1+.6*this.build.stacks.nimble)*(this.level.mod===8?.75:1)
  this.shots.push({id:u.id,x:u.x+.2-index*.5,y:u.y,from:u,to,speed,atk,binding,flight})
 }
 strike(u:Unit,e:Enemy,damage=u.atk,pierce=false,impact?:{ignite?:number;splashLimit?:number;wind?:WindFlight}){
 if(!alive(e))return
 const g=guards[u.id],el=g.el,m=monsterFor(e.id),tile=this.tile(Math.floor(u.x),u.y)
 const ignite=impact?.ignite??0,splashLimit=impact?.splashLimit
 const impactCount=this.enemies.length
 const mul=counters(el,m.el),s=this.build.stacks
 if(!u.tree&&mul>1&&this.boostTicks.element)damage*=1+supplyBoosts.element.damage/100
 const piercing=pierce||g.role==='pierce'||!!s.ruins&&this.terrain.stoneAt(Math.floor(u.x),u.y)?.kind==='ruins'
 // Resolve against the previous mark. Like the elemental multiplier, this
 // scales the initiating strike once, before any splash or chain is derived.
 if(!piercing)damage*=markedHitFactor(e.mark,el,mul,repeatResistance(this.level,this.wave))
 if(!u.tree&&this.guardStats[u.id].passive.unlocked)damage*=passiveMultiplier(this.guardStats[u.id].passive,e,m.rank,distance(u,e))
 damage*=this.siteMultiplier(u,'attack')*mul*(this.level.mod===5&&mul>1?1.5:1)*(tile===4?1.45:1)*attackFactor(this,u,e,tile,mul)*(this.level.weather===1&&el===1?1.4:1)
 const f=this.festival
 if(f?.kind==='moonphase'){
  if(f.lane(u.y))damage*=1.45
  if(f.fullMoon&&u.id===14)damage*=1.35
 }
 if(u.id===13&&f?.kind==='river'&&f.lane(u.y))e.x=Math.min(9.6,e.x+.5)
 if(this.canPursue(u))damage*=pursuitMultiplier(this.level)
 if(u.id===17)this.arc(e,damage*.65,el,1)
 if(this.units.some(a=>a.id===19&&a!==u&&alive(a)&&near(a,u)))damage*=f?.ripe?1.2:1.1
 const combo=react(e.mark,el)
 if(combo==='relay')damage*=relayMultiplier(s)
 if(s.thunder&&el===4)this.arc(e,damage*.45,el,2,splashLimit)
 if(s.winter&&el===3&&e.slow>0)e.root=Math.max(e.root,1.5)
 // A core can kill a splitter before the blast. Its new children were
 // never in this detonation, even when the core killed the main target.
 const victims=g.role==='mine'?this.enemies.slice():undefined
 if(s.inferno&&e.burn>0){
  for(const a of this.enemies.slice(0,g.role==='wind'?impactCount:splashLimit))if(distance(a,e)<=1)this.hurt(a,26,2)
  this.fx('boom',e.x,e.y,2)
 }
 if(s.eclipse&&e.mark>=0)this.hurt(e,damage*.35,4,true)
 if(s.lance&&g.role==='pierce')e.shield=Math.max(0,e.shield-lanceShred(s))
 if(victims)mineBlast(this,u,e,victims,damage,combo==='shock')
 else if(g.role==='wind')windBlast(this,u,e,damage,combo==='shock',impactCount,impact?.wind)
 else if(combo==='shock'||g.role==='fire'){
 const area=(g.role==='fire'?fireRadius(s):1.48)+(combo==='shock'?.37:0)+(ignite===6?.7:0)
 for(const a of this.enemies.slice(0,splashLimit)){
 if(!alive(a)||distance(a,e)>area)continue
 if(combo==='shock')a.shield*=s.shatter?0:.5
 if(ignite&&a!==e)a.burn=Math.max(a.burn,ignite)
 if(a!==e)this.hurt(a,damage*(combo==='shock'?.95:.62),el)
 }
 this.fx('boom',e.x,e.y,el)
 }
 if(combo==='relay'||combo==='shock')this.fx('gain',e.x,e.y,el,combo==='relay'?'接力':'震爆')
 if(g.role==='fire')e.burn=Math.max(e.burn,ignite||3)
 if(g.role==='ice'){if(e.slow>0&&u.casts%3===0)e.root=Math.max(e.root,1);e.slow=Math.max(e.slow,frostDuration(s))}
 if(g.role==='blade')this.heal(u,drainHeal(s))
 e.mark=el;e.markTime=this.markDuration
 this.hurt(e,damage,el,piercing,e.focus)
 if(combo&&combo!=='shock'&&combo!=='relay')this.resonate(u,e,combo,damage,splashLimit)
 this.terrain.strike(this,u,e)
 }
 private act(u:Unit,dt:number){
 if(!alive(u)||this.swallowed(u))return
 const s=this.build.stacks,{role,el}=guards[u.id],tile=this.tile(Math.floor(u.x),u.y)
 u.hit-=dt;u.action-=dt;u.jam-=dt
 if(u.poison>0||u.scorch>0){
  this.damageUnit(u,poisonDps*Math.min(dt,u.poison)+scorchDps*Math.min(dt,u.scorch))
  u.poison=Math.max(0,u.poison-dt);u.scorch=Math.max(0,u.scorch-dt)
  if(!alive(u))return
 }
 if(u.hp<u.max)this.heal(u,dt*((!u.tree?3*s.vitality+(this.build.traits.get(u.id)==='verdant'?15:0):0)+(role==='wall'?6:0)+(tile===1?18+(this.bonuses.wellHeal??0):0)+(this.level.weather===2?3:0)))
 const f=this.festival
 let aura=1,warm=false
 for(const a of this.auraSources)if(alive(a)&&a!==u&&near(a,u)){
  if(a.id===10)aura=Math.max(aura,1+magnetBoost(a.evolution?.id)/100)
  if(a.id===18)aura=Math.max(aura,1.2)
  if(a.id===12)warm=true
 }
 if(warm)this.heal(u,4*dt)
 if(u.frozen>1e-9){u.frozen=Math.max(0,u.frozen-dt);return}
 if(f&&u.id===12&&this.time%8<dt){this.energy+=8;this.fx('gain',u.x,u.y,2,'+8')}
 if(f?.lane(u.y)&&(f.kind==='waterpark'||f.kind==='ice'))aura*=1.35
 if(this.fields.active.length&&this.fields.covers('bio',u))aura*=1.2+.25*s.bio+(this.bonuses.bio??0)/100
 if(this.build.total)aura*=actionFactor(this,u)
 if(!u.tree&&this.boostTicks.rage)aura*=1+supplyBoosts.rage.haste/100
 u.timer-=dt*this.siteMultiplier(u,'haste')*this.terrain.speed(this,u)*(this.level.weather===3?.88:1)*(tile===3?1.32:1)*aura*(u.jam>0?.5:1)
 if(u.timer>0)return
 const blind=f?.eclipse&&!f.lane(u.y)
 // Resolve each evolved family before the base role switch. This keeps wall
 // routes out of the archer fallback and makes future routes fail loudly at
 // their own dispatch branch.
 if(u.evolution){
  if((u.evolution.id==='wind'||u.evolution.id==='moon')&&!this.canShoot)return
  // Snapshot a charged round before the evolution increments its meter.
  // Projectile damage is copied into Shot and survives subsequent casts.
  const atk=u.atk
  if(this.bonuses.ultimate&&ultimateReady(u.evolution))u.atk=skillBonuses(this.bonuses,{ultimateDamage:atk}).ultimateDamage
  actEvolution(this,u,u.evolution,!!blind)
  u.atk=atk
  return
 }
 if(u.id===9)return actRabbit(this,u,!!blind)
 if(role==='blade')return actBlade(this,u)
 if(role==='aura')return actAura(this,u)
 if(role==='pierce')return actLion(this,u,!!blind)
 if(role==='mine')return actMine(this,u)
 if(role==='sun')return actBell(this,u)
 if(role==='heal')return actHealer(this,u,!!blind)
 // Idle shooters usually have no target. Avoid allocating and sorting a
 // full target list on every tick unless the attack hits the entire group.
 const close=role==='wall'
 let t:Enemy|undefined,targets:Enemy[]|undefined
 for(const e of this.enemies){
  if(!alive(e)||e.hidden||e.x>=9.55||blind&&e.x-u.x>3.5)continue
  const dx=e.x-u.x,dy=Math.abs(e.y-u.y)
  if(close){
   if(dy||Math.abs(dx)>=.95+this.rangeBonus(u))continue
  }else if(dx<-.4||dy>(role==='bolt'?1:0)+this.rangeBonus(u))continue
  if(!t||e.x<t.x)t=e
  if(close)(targets??=[]).push(e)
 }
 if(!t)return
 u.timer=u.cd;u.casts++;u.action=.3
 this.fx('cast',u.x,u.y,el)
 if(targets){
 targets.sort((a,b)=>a.x-b.x)
 for(const a of targets){this.strike(u,a);this.fx('ray',u.x,u.y,el,undefined,a)}
 }else if(role==='bolt'){
 const first=t
 const chain=[first,...this.enemies.filter(a=>a!==first&&alive(a)&&!a.hidden&&distance(a,first)<2.6+s.jump).slice(0,chainLimit(s)-1)]
 chain.forEach((a,i)=>{
 const last=i?chain[i-1]:u
 this.fx('ray',last.x,last.y,el,undefined,a);this.strike(u,a,u.atk*(1-i*.16))
 })
 }else{
 for(let i=0;i<(role==='bow'&&u.casts%3===0?volleySize(s):1);i++)
 this.shoot(u,t,u.atk,i)
 }
 }
 damageUnit(u:Unit,value:number,attacker?:Enemy,direct=true){
 if(!alive(u))return false
 const s=this.build.stacks
 if(attacker&&s.earth)this.hurt(attacker,attacker.attack*.9,0)
 if(attacker&&direct&&u.wallBlocks>0){
  if(s.parry)this.hurt(attacker,80,0)
  u.wallBlocks--
  attacker.slow=Math.max(attacker.slow,1.5)
  this.fx('block',u.x,u.y,0,undefined,attacker)
  return false
 }
 if(attacker&&(u.cloaked||u.shielded)){
  if(s.parry)this.hurt(attacker,80,0)
  this.festival?.onBlock(this,u,u.cloaked)
  if(u.cloaked){
   u.cloaked=false;attacker.root=Math.max(attacker.root,2)
   this.fx('ray',u.x,u.y,2,undefined,attacker)
   this.hurt(attacker,140,2);this.energy+=15
   this.fx('gain',u.x,u.y,2,'反击 +15')
  }else{
   u.shielded=false;attacker.slow=Math.max(attacker.slow,3)
   this.fx('gain',u.x,u.y,3,'格挡')
  }
  return false
 }
 if(!u.tree)value*=this.guardStats[u.id].damageTaken
 if(this.build.total)value*=defenseFactor(this,u)
 u.hp-=value;if(value>=1)u.hit=.16
 // Bramble's thorn counter is resolved after damage so a direct hit can
 // still be answered on the same fixed step. Blocked or shielded hits return
 // above and never trigger this passive.
 if(attacker&&direct&&value>0&&u.evolution?.id==='bramble'&&alive(u)&&alive(attacker)){
  const power=u.counterPower||brambleCounter
  u.counterPower=0
  attacker.root=Math.max(attacker.root,brambleRoot)
  this.hurt(attacker,u.atk*power,0)
  this.fx('ray',u.x,u.y,0,undefined,attacker)
 }
 if(u.hp<=0){this.networkDirty=true;this.fx('down',u.x,u.y,0)}
 return true
 }
 wallBlock(u:Unit,count:number){
  if(u.tree||u.evolution?.id!=='bastion'||!alive(u)||!Number.isInteger(count)||count<=0)return
  const prior=u.wallBlocks
  u.wallBlocks=Math.min(bastionMaxBlocks,prior+count)
  if(count>1)for(const ally of this.units)if(ally!==u&&!ally.tree&&alive(ally)&&near(ally,u))ally.shielded=true
  if(prior!==u.wallBlocks)this.fx('block',u.x,u.y,0,`${u.wallBlocks} 层树甲`)
 }
 focusPart(partId?:BossPartId){
  const e=this.boss,boss=e?.encounter
  if(!e||!boss||!this.playable)return false
  const part=boss.parts.find(p=>p.id===partId)
  if(partId&&!part?.hp)return false
  e.focus=e.focus===partId?undefined:partId
  this.notify(e.focus?'集火 · '+part!.name:'集火首领本体')
  return true
 }
 private bossEvents(e:Enemy,boss:BossEncounter,events:BossEvent[]){
  e.hp=boss.hp;e.shield=boss.shield
  const el=monsterFor(e.id).el
  for(const event of events){
   switch(event.type){
    case 'phase':
     e.stage=event.phase-1;e.attack*=1.2;e.speed*=1.12
     this.fx('warning',e.x,e.y,el)
     this.fx('gain',e.x,e.y,el,'阶段 '+event.phase)
     this.notify(boss.definition.name+' · 阶段 '+event.phase)
     break
    case 'warning':
     this.notify(event.warning.skill.name+' · '+event.warning.skill.hint)
     break
    case 'cast':
     e.action=.35
     for(const {col,row} of event.warning.cells)this.fx('boom',col+.5,row,el)
     this.networkDirty=true
     break
    case 'interrupt':
     this.fx('gain',e.x,e.y,el,'打断')
     break
    case 'break':{
     const part=boss.parts.find(p=>p.id===event.partId)!
     if(e.focus===event.partId)e.focus=undefined
     this.networkDirty=true
     this.notify(part.name+'破坏 · 首领易伤 +'+Math.round((boss.vulnerability-1)*100)+'%')
     this.fx('boom',e.x,e.y,el)
     break
    }
    case 'defeat':
     this.networkDirty=true
     this.fx('gain',e.x,e.y,el,'首领击破')
     this.fx('wave',e.x,e.y,el)
   }
  }
 }
 private tickBoss(e:Enemy,boss:BossEncounter,dt:number){
  const battle=this
  const field:BossField={
   get units(){return battle.units},
   get energy(){return battle.energy},
   set energy(n){battle.energy=n},
   get population(){return battle.enemies.length},
   get livingSummons(){return battle.enemies.filter(a=>a.summoner===e.uid&&alive(a)).length},
   summon(type,row){
    const id=mobId(enemyTypes[type].families[0],monsterFor(e.id).el)
    battle.spawn(id,row,9.4,true).summoner=e.uid
   },
   damageUnit(u,value){return battle.damageUnit(u as Unit,value,e,false)},
  }
  boss.shield=e.shield
  const events=boss.tick(dt,field)
  this.bossEvents(e,boss,events)
 }
 private advanceEnemy(e:Enemy,dt:number){
 if(!alive(e))return
 const m=monsterFor(e.id),f=m.family
 e.age+=dt;e.hit-=dt;e.action-=dt;e.slow-=dt;e.burn-=dt;e.markTime-=dt;e.root-=dt
 if(e.markTime<0)e.mark=-1
 this.terrain.cross(this,e,dt)
 if(e.burn>0)this.hurt(e,(10+12*this.build.stacks.burn)*dt,2)
 if(this.tile(Math.floor(e.x),e.y)===5)this.hurt(e,dt*(24+(this.bonuses.thornDamage??0)),0)
 if(this.level.mod===9)this.heal(e,dt*2)
 if(!alive(e))return
 if(e.encounter){
  this.tickBoss(e,e.encounter,dt)
  if(!alive(e))return
 }else if(m.boss&&e.stage<2&&e.hp/e.max<=.68-e.stage*.34){
 e.stage++;e.speed*=1.12;e.attack*=1.2
 this.notify(m.name+' · 阶段 '+(e.stage+1))
 this.fx('warning',e.x,e.y,m.el)
 const event=this.event
 for(const y of [1,3])this.spawn(event?event.enemyIds[e.stage-1]:mobId((f+e.stage)%16,m.el),y,Math.min(9.5,e.x+1.25),true)
 if(this.festival)this.festival.onStage(this,e)
 else switch(f%4){case 0:e.shield+=e.max*.16;break
 case 1:for(const a of this.units)this.damageUnit(a,30);break
 case 2:e.speed*=1.35;break
 case 3:for(const a of this.units)a.jam=3;break}
 }
 if(e.root>0)return
 e.timer-=dt;e.skill-=dt
 if(e.hidden&&e.x<=4.9)e.hidden=false
 if(!this.world&&f===8&&e.x<5.7&&!e.shifted){e.shifted=true;e.y+=e.y===4||e.y>0&&this.random()<.5?-1:1}
 if(e.skill<=0){
 e.skill=5
 if(f===9||f===13)for(const a of this.enemies)if(distance(e,a)<2){
 if(f===9)this.heal(a,35);else a.shield=Math.max(a.shield,35)
 }
 // Bound each caller's living retinue. Slowing a summoner should not
 // generate an entire extra wave at a single point in the lane.
 if(f===11&&this.enemies.length<70&&this.enemies.filter(a=>a.summoner===e.uid&&alive(a)).length<3)
  this.spawn(mobId(0,m.el),e.y,e.x+.32,true,e).summoner=e.uid
 if(f===15)for(const a of this.units)if(distance(e,a)<2.8)a.jam=3.5
 }
 const mechanic=m.eventRole
 if(mechanic==='ice'&&!m.boss&&e.x<=6&&!e.shifted&&!this.festival?.lane(e.y)){
  e.shifted=true;e.speed*=1.18
  if(!this.units.some(u=>alive(u)&&u.y===e.y&&u.x<=e.x&&e.x-u.x<1.5))e.x-=1
 }
 const reach=f===5?2.8:f===4?2.3:mechanic==='ice'? .72:.64
 // Ranged attackers meet the front of the line first, even when the
 // tank was deployed after the shooter. Melee reach spans only one cell.
 let target:Unit|undefined
 if(f!==3&&!e.hidden)for(const a of this.units){
  if(a.y!==e.y||!alive(a)||e.x-a.x<-.23||e.x-a.x>reach||this.swallowed(a))continue
  if(!target||a.x>target.x)target=a
  if(reach<1)break
 }
 if(target&&f===12&&!e.shifted){e.shifted=true;if(this.world)this.world.move(e,1.2);else e.x-=1.2}
 else if(target){
 if(e.timer<=0){
 e.timer=f===5?2:1;e.action=.3
 const hit=this.damageUnit(target,e.attack,e)
 this.fx('ray',e.x,e.y,m.el,undefined,target)
 if(!hit)return
 if(target.id===2)this.hurt(e,e.attack*reflectRate(target.tree?undefined:this.build.stacks),0)
 else if(this.build.stacks.wall&&guards[target.id].role==='wall')this.hurt(e,e.attack*thornReflect,0)
 if(f===7||mechanic==='river'&&m.rank===2&&!this.festival?.lane(e.y))target.poison=3
 if(f===14)this.heal(e,e.attack*.65)
 if(f===5)for(const a of this.units)if(a!==target&&near(a,target))this.damageUnit(a,e.attack*.55,e,false)
 }
 }else{
 const distance=dt*e.speed*(e.slow>0?.52:1)*(this.dark?1.12:1)*(this.level.weather===3?.88:1)*(f===1&&e.age%4<1?1.65:1)
 if(this.world)this.world.move(e,distance)
 else e.x-=distance
 }
 if(e.x<=-.05){
 if(e.encounter){this.hp=0;this.reason='首领突破了防线'}
 e.hp=0
 this.fx('block',0,e.y,m.el)
 if(this.ward[e.y])this.ward[e.y]=false
 else{this.hp=Math.max(0,this.hp-(m.boss?3:1));this.escaped++}
 }
 }
 private step(){
 this.time+=STEP;this.messageTime-=STEP;this.starCD=Math.max(0,this.starCD-STEP)
 this.energy=Math.min(maxEnergy,this.energy+this.rate*STEP)
 this.festival?.tick(this,STEP)
 if(this.breakTime>0){
  if(this.breakTime<=STEP+1e-9)this.nextWave()
  else this.breakTime-=STEP
 }else{this.waveTime+=STEP;this.spawnDue()}
 this.terrain.tick(this)
 this.disaster.tick(this)
 this.fields.tick(this,STEP)
 if(this.build.spirits.length)tickSpirits(this,STEP)
 if(this.level.mod===6&&this.time%10<STEP)for(const u of this.units)this.heal(u,35)
 // Reuse one short list per step. A single magnet shouldn't make every
 // ally scan the whole formation. Recheck life at the point of use.
 this.auraSources.length=0
 for(const u of this.units)if(u.id===10||u.id===12||u.id===18)this.auraSources.push(u)
 for(const u of this.units)this.act(u,STEP)
 for(let i=this.shots.length-1;i>=0;i--){
  const s=this.shots[i],d=distance(s,s.to)
  const travel=s.speed*STEP*(this.festival?.kind==='river'&&this.festival.lane(s.y)?2.4:1)
  if(!alive(s.to)||d<=travel){
  if(alive(s.to)){
   // The shot, not the shooter's current form, owns its impact effect.
   if(s.flight)rangedImpact(this,s.from,s.to,s.atk,s.flight)
   else this.strike(s.from,s.to,s.atk)
   if(s.binding)bindArrow(this,s.to,s.atk,s.binding==='bloom')
  }
  this.shots.splice(i,1)
 }
  else{s.x+=(s.to.x-s.x)/d*travel;s.y+=(s.to.y-s.y)/d*travel}
 }
 for(const e of this.enemies)this.advanceEnemy(e,STEP)
 // Count complete simulation steps so pause, draft and preparation cost no time.
 for(const id of boostIds)if(this.boostTicks[id])this.boostTicks[id]--
 this.enemies=this.enemies.filter(alive);this.units=this.units.filter(alive)
 const g=this.level.goal
 if(this.world?.status(this)==='failed'){
  this.phase='lost'
  this.reason='挑战失败 · '+this.world.progress(this)
 }else if(this.hp<=0||g===1&&this.hp<3||g===2&&!this.units.some(u=>u.tree)||g===4&&this.escaped){
  this.phase='lost'
  this.reason||=this.hp<=0?'树心的光熄灭了':g===1?'树心剩余不足 3 颗':g===2?'古树倒下了':'有敌军突破了战线'
 }else if(this.breakTime<=0&&this.cursor>=this.schedule.length&&!this.enemies.length){
  if(this.world)this.world.clearedWaves=this.wave+1
  if(this.wave+1>=this.total){
   if(this.world?.status(this,true)==='failed'){
    this.phase='lost';this.reason='未达成目标 · '+this.world.progress(this)
   }else this.phase='won'
  }else{
   this.festival?.onWaveClear(this)
   this.phase='draft'
   this.draftRemaining=DRAFT_SECONDS
   this.build.offer(this)
  }
 }
 if(!this.active)this.disaster.reset()
 }
 nextWave(){
 if(!this.active||this.breakTime<=0||this.enemies.length||this.wave+1>=this.total)return
 this.wave++;this.breakTime=0;this.waveTime=0;this.cursor=0
 this.world?.nextWave(this.wave)
 this.energy+=this.bonuses.waveDew??0
 this.terrain.nextWave(this.wave)
 startWave(this)
 this.fields.active.length=0
 this.schedule=this.level.waves[this.wave]??waveFor(this.level,this.wave)
 const resistance=repeatResistance(this.level,this.wave)
 const tip=resistance&&(this.wave===1||this.wave===Math.floor(this.total/2))?
  ' · 同印减伤 '+Math.round(resistance*100)+'%，换元素或穿透破防':''
 this.notify('第 '+(this.wave+1)+' 波来袭'+(this.world?.stage.map.kind==='dynamic'&&this.world.stage.map.phases.some(p=>p.fromWave===this.wave)?' · 路线已改变':!this.world&&isCampaign(this.level.mode)&&this.level.index>=3?' · '+campaignPattern(this.level,this.wave).name:'')+tip)
 this.spawnDue()
 }
 retreat(){if(this.level.mode==='endless'&&!this.finished&&this.phase!=='ready'){this.build.discard();this.draftRemaining=0;this.phase='lost';this.reason='已安全撤离'}}
 advance(seconds:number){
 if(!this.active)return
 this.pending+=seconds
 while(this.pending+1e-10>=STEP&&this.active){this.step();this.pending-=STEP}
 // A large frame must never fast-forward past a player's choice.
 if(!this.active)this.pending=0
 }
 result():Result{return {run:this.run,level:this.level,won:this.phase==='won',wave:this.wave+1,kills:this.kills,bossKills:this.bossKills,placed:this.placed,hp:this.hp,seen:Array.from(this.seen),time:this.time,escaped:this.escaped,mastered:this.festival?.mastered}}
}


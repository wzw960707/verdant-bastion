import type {reactionBonuses} from './relics'
import type {Battle, Enemy, Unit} from './battle'

// Only the five guard elements participate in the damage counter cycle.
// Wind, earth and shadow come from the ground under the attacker.
export const elements = ['森','潮','烬','霜','雷'] as const
export const affinities = [...elements,'风','土','影'] as const
export const recipes = {
 firestorm: {pair:['烬','风'],name:'烈焰风暴',description:'火旋风向左移动，点燃沿途敌人',color:'#ff9348',duration:3,radius:1.3},
 frozen: {pair:['霜','雷'],name:'冻结电场',description:'进入电场的敌人冻结 1 秒，每敌一次',color:'#a5eaff',duration:3,radius:1.5},
 current: {pair:['潮','雷'],name:'大范围导电',description:'跳电至多 3 敌，水圈持续电击并揭隐',color:'#53ffef',duration:2,radius:2.3},
 lava: {pair:['土','烬'],name:'熔岩地带',description:'每半秒灼蚀护盾并造成 7 点伤害',color:'#ff714e',duration:4,radius:1.3},
 life: {pair:['森','潮'],name:'生命领域',description:'定身 1.6 秒，周围回血并免疫沼泽减速',color:'#b0f969',duration:3,radius:1.5},
 void: {pair:['影','烬'],name:'虚空爆燃',description:'蓄力 1 秒后爆炸，穿透护盾造成 48 点伤害',color:'#e89aff',duration:1,radius:1.6},
 blizzard: {pair:['霜','风'],name:'极寒风暴',description:'大范围冰风使敌人移速降低 48%',color:'#7bbfff',duration:4,radius:2},
 bio: {pair:['森','雷'],name:'生物电场',description:'施术者与周围守卫行动加快 20%',color:'#b6ffc5',duration:3,radius:1.5}
} as const
export type Reaction = keyof typeof recipes
export const reactionIds = Object.keys(recipes) as Reaction[]
const width=affinities.length
const pairs = new Map<number,Reaction>()
for(const id of reactionIds){
 const [a,b]=recipes[id].pair.map(name=>affinities.indexOf(name))
 pairs.set(a*width+b,id)
 pairs.set(b*width+a,id)
}
export function react(a:number,b:number){
 if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>=width||b>=width||a===b)return
 const id=pairs.get(a*width+b)
 if(id)return id
 if(a>=elements.length||b>=elements.length)return
 return (a===2&&b===3||a===3&&b===2)?'shock':'relay'
}

export type Field={id:Reaction;x:number;y:number;age:number;nextPulse:number;bonus:ReturnType<typeof reactionBonuses>;frozen?:Set<number>}
export const MAX_FIELDS=10
function inside(field:Field,actor:Enemy|Unit){
 return Math.hypot(field.x-actor.x,field.y-actor.y)<=field.bonus.radius
}

/** A field is a simulation object. Visual effects and audio can be dropped safely. */
export class ReactionFields {
 readonly active:Field[]=[]
 readonly counts=new Map<Reaction,number>()
 last?:{id:Reaction;until:number}

 trigger(b:Battle,id:Reaction,source:Unit,target:Enemy){
  const {x,y}=id==='life'||id==='bio'?source:target
  const bonus=b.reactionStats(id)
  // Repeated hits (including a whole volley) cannot stack the same aura or
  // postpone a charged blast. Never evict a field that a player can still see.
  if(this.active.length>=MAX_FIELDS||this.active.some(f=>f.id===id&&Math.hypot(f.x-x,f.y-y)<=bonus.radius*2))return false
  const field:Field={id,x,y,age:0,nextPulse:.5,bonus}
  if(id==='frozen')field.frozen=new Set()
  this.active.push(field)
  this.counts.set(id,(this.counts.get(id)??0)+1)
  this.last={id,until:b.time+1.6}
  b.fx('reaction',x,y,0,undefined,undefined,id)
  const s=b.build.stacks
  b.energy+=bonus.dew+16*s.alchemy
  if(s.echo)b.hurt(target,28,4,true)
  if(id!=='void'&&id!=='bio')this.pulse(b,field)
  return true
 }

 covers(id:'bio'|'life',u:Unit){
  return this.active.some(f=>f.id===id&&inside(f,u))
 }

 private pulse(b:Battle,field:Field){
  const s=b.build.stacks,{damage,heal,root}=field.bonus
  if(field.id==='life'){
   for(const u of b.units)if(inside(field,u))b.heal(u,6+10*s.life+heal)
   return
  }
  // A pulse can split a monster. Its children join on the next pulse.
  for(const e of b.enemies.slice()){
   if(e.hp<=0||!inside(field,e))continue
   switch(field.id){
    case 'firestorm': e.burn=Math.max(e.burn,1.5);if(s.firestorm||damage)b.hurt(e,14*s.firestorm+damage,2);break
    case 'frozen':
     if(!field.frozen!.has(e.uid)){
      field.frozen!.add(e.uid)
      e.root=Math.max(e.root,1+1.5*s.frozen+root)
     }
     break
    case 'current': e.hidden=false;b.hurt(e,4+4*s.current+damage,4);break
    case 'lava': e.shield=Math.max(0,e.shield-10-25*s.lava);b.hurt(e,7+9*s.lava+damage,2);break
    case 'void': b.hurt(e,48+77*s.abyss+damage,4,true);break
    case 'blizzard': e.slow=Math.max(e.slow,1);if(s.blizzard||damage)b.hurt(e,12*s.blizzard+damage,3);break
   }
  }
 }

 tick(b:Battle,dt:number){
  for(let i=this.active.length-1;i>=0;i--){
   const f=this.active[i]
   f.age+=dt
   if(f.id==='firestorm')f.x=Math.max(0,f.x-.55*dt)
   if(f.age+1e-9>=f.bonus.duration){
    if(f.id==='void'){
     b.fx('boom',f.x,f.y,4)
     this.pulse(b,f)
    }
    this.active.splice(i,1)
   }else if(f.id!=='bio'&&f.id!=='void'&&f.age+1e-9>=f.nextPulse){
    f.nextPulse+=.5
    this.pulse(b,f)
   }
  }
 }
}

import type {IconName} from '../art/items'
import type {Battle,Enemy} from './battle'
import {monsterFor} from './content'

// Companions perch beside the tree. They do not take up deployment cells,
// block enemies, masquerade as guards or count towards deployment rewards.
export const spirits={
 cinder:{name:'烛火雀',icon:'fire',el:2,delay:4,description:'每 4 秒攻击前敌及一格内敌人，造成 32 点伤害。'},
 glint:{name:'雪绒蝶',icon:'frost',el:3,delay:5,description:'每 5 秒冻住前敌 1.5 秒，造成 44 点伤害。'},
 spark:{name:'弧光蜂',icon:'bolt',el:4,delay:5,description:'每 5 秒攻击最前方三敌，各造成 30 点伤害。'},
 petal:{name:'花羽鸽',icon:'heart',el:0,delay:3,description:'每 3 秒为生命比例最低的友军恢复 65 点。'},
 wisp:{name:'拾露萤',icon:'firefly',el:1,delay:4,description:'每 4 秒收集 15 灵露。'},
 shade:{name:'影貂灵',icon:'ruins',el:4,delay:4,description:'每 4 秒对生命最高的敌人造成 60 点穿透伤害。'},
 scout:{name:'巡林隼',icon:'wind',el:3,delay:3,description:'每 3 秒揭露所有潜行敌军，攻击前敌 36 点。'},
 sprout:{name:'森芽灵',icon:'seed',el:0,delay:2,description:'每 2 秒对前敌造成 42 点伤害并定身 0.6 秒。'}
} as const satisfies Record<string,{name:string;icon:IconName;el:number;delay:number;description:string}>
export type SpiritId=keyof typeof spirits
export type Spirit={id:SpiritId;timer:number;flash:number}
export const MAX_SPIRITS=3
export function addSpirit(b:Battle,id:SpiritId){
 b.build.spirits.push({id,timer:spirits[id].delay,flash:0})
}
export function summonRoom(b:Battle):boolean{
 return b.build.spirits.filter(s=>s.id!=='sprout').length<MAX_SPIRITS
}
export function tickSpirits(b:Battle,dt:number){
 const {spirits:all,stacks:s}=b.build
 for(const [i,spirit] of all.entries()){
  spirit.flash=Math.max(0,spirit.flash-dt)
  if(b.breakTime>0)continue
  spirit.timer-=dt*(1+.35*s.chorus+.25*s.spiritWind)
  if(spirit.timer>1e-9)continue
  const {id}=spirit,{delay,el}=spirits[id]
  const x=-.95,y=i+.5
  const targets=b.enemies.filter(e=>e.hp>0&&(!e.hidden||id==='scout')).sort((a,z)=>a.x-z.x)
  const first=targets[0]
  const strike=(e:Enemy,damage:number,pierce=false)=>{
   b.fx('ray',x,y,el,undefined,e)
   b.hurt(e,damage*(1+.5*s.fang+(monsterFor(e.id).boss?.8*s.quarry:0)),el,pierce)
  }
  if(id==='wisp'){
   b.energy+=15;b.fx('gain',x,y,el,'+15')
  }else if(id==='petal'){
   const unit=b.units.filter(u=>u.hp>0&&u.hp<u.max).sort((a,z)=>a.hp/a.max-z.hp/z.max)[0]
   if(!unit)continue
   b.fx('ray',x,y,el,undefined,unit)
   b.heal(unit,65)
  }else{
   if(!first)continue
   switch(id){
    case 'cinder':
     for(const e of targets)if(Math.hypot(e.x-first.x,e.y-first.y)<=1)strike(e,32)
     break
    case 'glint':first.root=Math.max(first.root,1.5);strike(first,44);break
    case 'spark':for(const e of targets.slice(0,3))strike(e,30);break
    case 'shade':strike(targets.reduce((a,z)=>a.hp>=z.hp?a:z),60,true);break
    case 'scout':for(const e of targets)e.hidden=false;strike(first,36);break
    case 'sprout':first.root=Math.max(first.root,.6);strike(first,42);break
   }
  }
  spirit.timer=delay
  spirit.flash=.32
 }
}

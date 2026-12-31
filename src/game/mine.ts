import type {Battle,Enemy,Unit} from './battle'
import {guards} from './content'
import {mineRadius,mineRoot,mineSplash} from './skills'

const contact=.95,magmaRadius=1,magmaPower=1.8
const silkRadius=2.1,silkPower=.75,silkSlow=3
const cometReach=2.4,cometBurn=3

// A mine has one action in its whole lifetime. Its first contact is the
// finisher, including when the player evolves it with an enemy already near.
export const minePaths={
 magma:{
  guard:7,name:'熔核伞菇',cost:85,color:'#ff974c',period:1,ultimate:'裂甲喷发',
  attack:'本行接敌，优先有盾者。',
  passive:'直击无视护盾与甲壳。',
  burst:`威力 ${magmaPower*100}%，半径缩至 ${magmaRadius} 格。`
 },
 silk:{
  guard:7,name:'织雾伞菇',cost:80,color:'#81efb7',period:1,ultimate:'蔓延菌幕',
  attack:'本行或邻行接敌，优先前敌。',
  passive:`定身后再减速 ${silkSlow} 秒。`,
  burst:`半径扩大至 ${silkRadius} 格，威力 ${silkPower*100}%。`
 },
 comet:{
  guard:7,name:'飞星伞菇',cost:95,color:'#beafff',period:1,ultimate:'流火星径',
  attack:`锁定本行前方 ${cometReach} 格内最远敌人。`,
  passive:`点燃主目标 ${cometBurn} 秒。`,
  burst:'沿途敌人也受全额伤害与定身。'
 }
} as const
export type MineId=keyof typeof minePaths
export function isMine(id:string):id is MineId{
 return Object.hasOwn(minePaths,id)
}

export function actMine(b:Battle,u:Unit,id?:MineId){
 const reach=b.closeReach(u,id==='comet'?cometReach:contact)
 let target:Enemy|undefined
 for(const e of b.enemies){
  if(e.hp<=0||e.hidden||e.x>=9.55||Math.abs(e.y-u.y)>(id==='silk'?1:0))continue
  const dx=e.x-u.x
  if(id==='comet'?dx<0||e.x>u.x+reach:Math.abs(dx)>=reach)continue
  if(target){
   if(id==='magma'&&(e.shield>0)!==(target.shield>0)){
    if(e.shield<=0)continue
   }else if(id==='comet'?e.x<=target.x:e.x>=target.x)continue
  }
  target=e
 }
 if(!target)return
 u.casts++;u.timer=u.cd;u.action=.3
 const el=guards[u.id].el,cast=b.fx('cast',u.x,u.y,el,undefined,target)
 if(id){
  u.evolution!.rounds++
  b.ultimates++
  if(cast)cast.mine=id
  b.fx('gain',u.x,u.y,el,minePaths[id].ultimate)
 }
 const power=id==='magma'?magmaPower:id==='silk'?silkPower:1
 b.strike(u,target,u.atk*power,id==='magma')
 // Stay alive through strike so that formation bonuses and terrain apply.
 u.hp=0
}

// Resolve the circular blast and the comet's line in one pass. A victim in
// both takes only the stronger hit. Only the direct strike can apply a mark.
export function mineBlast(b:Battle,u:Unit,main:Enemy,targets:Enemy[],damage:number,shock:boolean){
 const id=u.evolution?.id,s=b.build.stacks,seconds=mineRoot(s)
 const radius=(id==='magma'?magmaRadius:id==='silk'?silkRadius:mineRadius)+(shock?.37:0)
 const el=guards[u.id].el
 for(const e of targets){
  if(e.hp<=0)continue
  const trail=id==='comet'&&e.y===u.y&&e.x>=u.x&&e.x<=main.x
  if(!trail&&Math.hypot(e.x-main.x,e.y-main.y)>radius)continue
  if(shock)e.shield*=s.shatter?0:.5
  e.root=Math.max(e.root,seconds)
  if(id==='silk')e.slow=Math.max(e.slow,e.root+silkSlow)
  if(e!==main)b.hurt(e,damage*(trail?1:shock?.95:mineSplash),el)
  else if(id==='comet')e.burn=Math.max(e.burn,cometBurn)
 }
 b.fx('boom',main.x,main.y,el)
}

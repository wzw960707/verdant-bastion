import type {Battle,Effect,Enemy,Unit} from './battle'
import {guards,monsterFor} from './content'

const royalPower=140,royalBonus=40,royalBurst=200
const pinionPower=65,pinionSlow=1.2
const wheelPower=90,wheelBurn=3,wheelRoot=1.5

export const lionPaths={
 royal:{
  guard:8,name:'金戟战狮',cost:110,color:'#ffbf50',period:3,ultimate:'王戟破军',
  attack:`贯穿本行前两敌，威力 ${royalPower}%。`,
  passive:`对有盾或甲壳敌人增伤 ${royalBonus}%。`,
  burst:`贯穿本行全体，威力升至 ${royalBurst}%。`
 },
 pinion:{
  guard:8,name:'流霞翼狮',cost:105,color:'#62efda',period:4,ultimate:'霞光万道',
  attack:`贯穿本行和邻行，威力 ${pinionPower}%。`,
  passive:`其他行敌人减速 ${pinionSlow} 秒。`,
  burst:'本行或邻行有敌时贯穿五行，威力 100%。'
 },
 sunwheel:{
  guard:8,name:'赤轮灵狮',cost:95,color:'#ff87ac',period:3,ultimate:'双曜焚天',
  attack:`本行双向贯穿，威力 ${wheelPower}%。`,
  passive:`点燃最近一敌 ${wheelBurn} 秒。`,
  burst:`本行全体点燃并定身 ${wheelRoot} 秒。`
 }
} as const
export type LionId=keyof typeof lionPaths
export type LanceId=LionId|'dawn'
export function isLion(id:string):id is LionId{
 return Object.hasOwn(lionPaths,id)
}

// Lock all lanes before the first strike. A splitter's children and any
// replacement for a fallen front target must wait for the next cast.
export function actLion(b:Battle,u:Unit,blind:boolean,id?:LionId,burst=false){
 const wings=id==='pinion',wheel=id==='sunwheel'
 let targets:Enemy[]|undefined,ready=false
 for(const e of b.enemies){
  const dx=e.x-u.x,dy=Math.abs(e.y-u.y)
  if(e.hp<=0||e.hidden||e.x>=9.55||!wheel&&e.x<u.x-.4||blind&&Math.abs(dx)>3.5)continue
  if(dy<=(wings?1:0)+u.bonusRange)ready=true
  else if(!wings||!burst)continue
  ;(targets??=[]).push(e)
 }
 // The two remote lanes cannot spend the winged lion's stored finisher.
 if(!ready||!targets)return
 targets.sort((a,z)=>a.x-z.x)
 if(id==='royal'&&!burst&&targets.length>2)targets.length=2
 // The list is home-first. Decimal coordinates can differ by one rounding error.
 const closest=wheel&&!burst?targets.reduce((a,e)=>Math.abs(e.x-u.x)+1e-9<Math.abs(a.x-u.x)?e:a):undefined
 const el=guards[u.id].el
 u.timer=u.cd;u.casts++;u.action=burst?.55:.3
 b.fx('cast',u.x,u.y,el)
 if(id){
  u.evolution!.rounds++
  if(burst){b.ultimates++;b.fx('gain',u.x,u.y,el,lionPaths[id].ultimate)}
 }
 const power=id==='royal'?(burst?royalBurst:royalPower):wings&&!burst?pinionPower:wheel?wheelPower:100
 // Deaths append children. Keep the original boundary for every shock
 // and core splash, including off-lane neighbours outside the direct line.
 const impact={splashLimit:b.enemies.length}
 // Keep one visible weapon trail per lane and direction, even in a crowd.
 let tip:Effect|undefined
 const ends=id?new Map<number,Enemy>():undefined
 for(const e of targets){
  if(e.hp<=0)continue
  const armoured=id==='royal'&&(e.shield>0||monsterFor(e.id).family===2)
  b.strike(u,e,u.atk*power/100*(armoured?1+royalBonus/100:1),true,impact)
  if(wings&&e.y!==u.y)e.slow=Math.max(e.slow,pinionSlow)
  if(wheel&&(e===closest||burst)){
   e.burn=Math.max(e.burn,wheelBurn)
   if(burst)e.root=Math.max(e.root,wheelRoot)
  }
  if(ends){
   // The list is ordered left to right, so the first rear hit is farthest.
   if(e.x>=u.x)ends.set(e.y,e)
   else if(!ends.has(~e.y))ends.set(~e.y,e)
  }else tip=b.fx('ray',u.x,u.y,el,undefined,e)??tip
 }
 // Base rays still record each impact in order. Only the last carries the spear.
 if(tip)tip.lion='dawn'
 if(ends)for(const end of ends.values()){
  const ray=b.fx('ray',u.x,u.y,el,undefined,end)
  if(ray){ray.lion=id;ray.burst=burst}
 }
}

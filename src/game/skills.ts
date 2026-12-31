import type {EvolutionId} from './evolution'
import type {Build} from './boons'

// The roster has no run. Battle previews and actions read the same live stacks.
// Keep conditional speed and incoming healing modifiers out of base skill values.
type Stacks=Build['stacks']
export type SkillText=(cd:number,stacks?:Stacks,dewFactor?:number,battleLevel?:number)=>string
export const volleySize=(s?:Stacks)=>2+(s?.volley??0)
export const bellDewPerLevel=4
export function bellDew(s?:Stacks,id?:EvolutionId,{battleLevel=1,dewFactor=1,bonus=0}={}){
 const base=24+bellDewPerLevel*(battleLevel-1)+12*(s?.pollen??0)+(id==='nectar'?10:id==='tide'?-8:0)
 // Apply advancement and festival percentages once, including conditional nectar drops.
 return +((base+bonus)*dewFactor).toFixed(4)
}
export const bellHeal=(s?:Stacks,id?:EvolutionId)=>16+20*(s?.bell??0)-(id==='nectar'?8:0)
export const remedyRadius=2.4,coralPenalty=20
export const remedyHeal=(s?:Stacks,id?:EvolutionId,burst=false)=>52+45*(s?.remedy??0)-(id==='coral'&&!burst?coralPenalty:0)
export const mineRadius=1.48,mineSplash=.62,sporeBonus=2
export const mineRoot=(s?:{spore:number})=>2+sporeBonus*(s?.spore??0)
export const lanceBonus=60
export const lanceShred=(s?:Stacks)=>s?.lance?lanceBonus:0
export const lanceText=(s?:Stacks)=>'穿透护盾与甲壳。'+(s?.lance?`日蚀削盾 ${lanceShred(s)} 点。`:'')
export const windRadius=1.48,windSplash=.62,gustBonus=45,galeBonus=50
export function windPush(s:Stacks|undefined,boss:boolean,id?:EvolutionId,primary=true){
 const factor=id==='rime'?.5:id==='gale'&&primary?1+galeBonus/100:1
 return (boss?.15:.88)*(1+gustBonus/100*(s?.gust??0))*factor
}
export function windText(s?:Stacks,id?:EvolutionId){
 const amount=(boss:boolean)=>+windPush(s,boss,id).toFixed(5)
 return (s?.gust?`飓风 +${gustBonus}%，`:'')+(id==='gale'?'主目标':'')+`击退 ${amount(false)} 格，首领 ${amount(true)} 格。`
}
export const pulseLanes=(s?:Stacks)=>1+(s?.halo??0)
export const pulseDepth=(s?:Stacks)=>pulseLanes(s)+.1
export const dynamoBoost=45
export const magnetBoost=(id?:EvolutionId)=>id==='dynamo'?dynamoBoost:30
export const pulseText=(s?:Stacks)=>(s?.halo?'环鸣·':'')+`前后 ${pulseDepth(s)} 格，跨线 ${pulseLanes(s)} 格。`
export const magnetText:SkillText=(_,s)=>`邻格攻速 +${magnetBoost()}%，电场扫击`+pulseText(s)
export const bladeReach=1.1
export const drainHeal=(s?:{siphon:number})=>8+20*(s?.siphon??0)
export const drainText=(s?:Stacks)=>(s?.siphon?'青刃回春·':'')+`每击基础吸血 ${drainHeal(s)} 点。`
export const barkReflect=.35,thornReflect=.5
export const reflectRate=(s?:Stacks)=>barkReflect+(s?.wall?thornReflect:0)
export const wallDefense=(s?:Stacks)=>`受击反弹敌方攻击力的 ${Math.round(reflectRate(s)*100)}%，每秒基础自愈 6。`
export const fireRadius=(s?:Stacks)=>(148+70*(s?.wildfire??0))/100
export const frostDuration=(s?:Stacks)=>2.6+2*(s?.hoarfrost??0)
export const chainLimit=(s?:Stacks)=>3+(s?.jump??0)
export const refundPercent=(s?:Stacks)=>s?.rebate?85:60
export const markSeconds=(s?:Stacks)=>3+2*(s?.memory??0)
export const relayMultiplier=(s?:Stacks)=>s?.relay?1.7:1.28

export const bowText:SkillText=(_,s)=>`沿本行射击，每第三轮连射${volleySize(s)===3?'三':'两'}箭。`
export const bellText:SkillText=(cd,s,dewFactor,battleLevel)=>`每次产露 ${bellDew(s,undefined,{battleLevel,dewFactor})}、邻格基础治疗 ${bellHeal(s)}，附潮或接续森、雷印。基础间隔 ${+cd.toFixed(2)} 秒。`
export const wallText:SkillText=(_,s)=>'近战阻拦本行敌军，'+wallDefense(s)
export const fireText:SkillText=(_,s)=>`火球溅射半径 ${fireRadius(s)} 格，点燃主目标 3 秒，每秒伤害 ${10+12*(s?.burn??0)}。`
export const iceText:SkillText=(_,s)=>`霜息减速 48%，持续 ${frostDuration(s)} 秒。每第三轮击中已减速者时冻结 1 秒。`
export const boltText:SkillText=(_,s)=>`可锁定邻行目标，闪电连锁至多命中 ${chainLimit(s)} 名敌人。`
export const healText:SkillText=(_,s)=>`治疗 ${remedyRadius} 格内生命比例最低的伤员，基础回复 ${remedyHeal(s)}，同时射出水弹。`
export const mineText:SkillText=(_,s)=>`本行接敌自爆，半径 ${mineRadius} 格，溅射 ${mineSplash*100}%，定身 ${mineRoot(s)} 秒。`
export const lionText:SkillText=(_,s)=>'日矛贯穿本行，'+lanceText(s)
export const rabbitText:SkillText=(_,s)=>`冰风射向本行前敌，半径 ${windRadius} 格，溅射 ${windSplash*100}%。`+windText(s)
export const bladeText:SkillText=(_,s)=>`横扫本行和邻行，前后 ${bladeReach} 格。`+drainText(s)
export const lotusRoot=.8,lotusDeepRoot=1.4
export const lotusHeal=(s?:Stacks)=>36+45*(s?.remedy??0)
export const irisReturn=.65
export const lotusText:SkillText=(_,s)=>`攻击本行或邻行最靠前的敌人，定身 ${lotusRoot} 秒。为该行生命比例最低的伤员回复 ${lotusHeal(s)}，没有伤员时改为定身 ${lotusDeepRoot} 秒。`
export const irisText:SkillText=()=>`向本行最远敌人的位置掷出月镰，沿原路飞回。沿途每敌去程受 100% 伤害，回程受 ${irisReturn*100}% 伤害，每程限一次。`

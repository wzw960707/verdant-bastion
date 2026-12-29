import type {EvolutionId} from './evolution'
import type {Build} from './boons'

// The roster has no run. Battle previews and actions read the same live stacks.
// Keep conditional speed and incoming healing modifiers out of base skill values.
type Stacks=Build['stacks']
export type SkillText=(cd:number,stacks?:Stacks)=>string
export const volleySize=(s?:Stacks)=>2+(s?.volley??0)
export const bellDew=(s?:Stacks,id?:EvolutionId)=>24+12*(s?.pollen??0)+(id==='nectar'?10:id==='tide'?-8:0)
export const bellHeal=(s?:Stacks,id?:EvolutionId)=>16+20*(s?.bell??0)-(id==='nectar'?8:0)
export const remedyHeal=(s?:Stacks)=>52+45*(s?.remedy??0)
export const drainHeal=(s?:Stacks)=>8+20*(s?.siphon??0)
export const barkReflect=.35,thornReflect=.5
export const chainLimit=(s?:Stacks)=>3+(s?.jump??0)
export const refundPercent=(s?:Stacks)=>s?.rebate?85:60
export const markSeconds=(s?:Stacks)=>3+2*(s?.memory??0)
export const relayMultiplier=(s?:Stacks)=>s?.relay?1.7:1.28

export const bowText:SkillText=(_,s)=>`沿本行射击，每第三轮连射${volleySize(s)===3?'三':'两'}箭。`
export const bellText:SkillText=(cd,s)=>`每次产露 ${bellDew(s)}、邻格基础治疗 ${bellHeal(s)}，附潮或接续森、雷印。基础间隔 ${+cd.toFixed(2)} 秒。`
export const wallText:SkillText=(_,s)=>`阻拦近身敌军，反弹攻击力的 ${Math.round((barkReflect+(s?.wall?thornReflect:0))*100)}%，扎根后自愈。`
export const boltText:SkillText=(_,s)=>`可锁定邻行目标，闪电连锁至多命中 ${chainLimit(s)} 名敌人。`
export const healText:SkillText=(_,s)=>`为附近受伤最重的友军治疗，基础回复 ${remedyHeal(s)}，同时射出水弹。`
export const bladeText:SkillText=(_,s)=>`近距离横扫本行和邻行，每击基础吸血 ${drainHeal(s)} 点。`

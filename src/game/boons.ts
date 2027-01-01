import {drainHeal,gustBonus,lanceBonus,mineRoot,sporeBonus} from './skills'
import type {IconName} from '../art/items'
import type {Battle} from './battle'
import {rng,guards,matchup,monsterFor,type Role} from './content'
import type {Change} from './terrain'
import {addSpirit,spirits,summonRoom,type Spirit,type SpiritId} from './spirits'

export const rarities=['普通','稀有','史诗','传说'] as const
export const categories=['单位','元素','经济','地形','召唤','风险','核心'] as const
export type Category=typeof categories[number]
export type Boon={
 name:string;description:string;icon:IconName;category:Category;tier:0|1|2|3
 weight:number;max:number;group?:'contract'|'core';trait?:boolean;temporary?:boolean
 available?:(b:Battle)=>boolean
 take?:(b:Battle)=>void
}
function card(category:Category,tier:Boon['tier'],icon:IconName,name:string,description:string,
 options:Partial<Pick<Boon,'max'|'weight'|'group'|'trait'|'temporary'|'available'|'take'>>={}):Boon{
 return {category,tier,icon,name,description,weight:[12,7,4,2][tier],max:1,...options}
}
const meteor=(b:Battle)=>b.terrain.meteorAllowed
const roster=(b:Battle)=>[...new Set([...b.profile.team,...b.units.filter(u=>!u.tree).map(u=>u.id)])]
const role=(...roles:Role[])=>(b:Battle)=>roster(b).some(id=>roles.includes(guards[id].role))
const elementsOf=(b:Battle)=>new Set(roster(b).map(id=>guards[id].el))
const element=(el:number)=>(b:Battle)=>elementsOf(b).has(el)
const pair=(first:number,second:number)=>(b:Battle)=>element(first)(b)&&element(second)(b)
const ground=(kind:Change['kind'])=>(b:Battle)=>b.terrain.change?.kind===kind||
 !!b.level.world?.map.tiles.some(t=>t.element===({bog:'bog',spring:'resource',storm:'storm',frost:'frost',vent:'lava',gate:'portal'} as const)[kind])
const canReact=(b:Battle)=>element(2)(b)||element(3)(b)||pair(0,1)(b)||pair(0,4)(b)||pair(1,4)(b)
function incoming(b:Battle,test:(m:ReturnType<typeof monsterFor>)=>boolean){
 return b.level.mode==='endless'||b.level.waves.slice(b.wave+1).some(w=>w.some(s=>test(monsterFor(s.id))))
}
function attackingSpirit(b:Battle):boolean{
 return b.build.spirits.some(s=>s.id!=='wisp'&&s.id!=='petal')
}
function summon(id:Exclude<SpiritId,'sprout'>):Boon{
 const {icon,name,description}=spirits[id]
 return card('召唤',1,icon,name,description,{available:summonRoom,take:b=>addSpirit(b,id)})
}
function core(icon:IconName,name:string,desc:string,available?:(b:Battle)=>boolean,take?:(b:Battle)=>void){
 return card('核心',3,icon,name,desc,{group:'core',available,take,weight:3})
}
function trait(icon:IconName,name:string,desc:string){
 return card('单位',2,icon,name,desc,{trait:true})
}
function reserve(icon:IconName,name:string,desc:string){
 return card('单位',0,icon,name,desc,{temporary:true})
}

export const boons={
 sunlight:card('单位',0,'swords','丰收之光','守卫攻击伤害提高 8%。',{max:3}),
 drill:card('单位',0,'flag','合拍操练','守卫行动速度提高 8%。',{max:3}),
 fountain:card('经济',0,'dew','灵露喷泉','立即获得 85 灵露。',{max:3,available:b=>b.energy+85<=b.maxEnergy,take:b=>{b.energy+=85}}),
 renew:card('单位',0,'heart','古树疗愈','立即为全体友军恢复 40% 生命。',{max:3,available:b=>b.units.some(u=>u.hp<u.max),take:b=>{for(const u of b.units)b.heal(u,u.max*.4)}}),
 recharge:card('元素',1,'meteor','星雨充能','立即结束星雨冷却。',{max:3,available:b=>meteor(b)&&b.starCD>0,take:b=>{b.starCD=0}}),
 tithe:card('风险',2,'crystal','铸星契约','支付 120 灵露，守卫攻击伤害提高 24%。',{group:'contract',available:b=>b.energy>=120,take:b=>b.spend(120)}),
 haste:card('风险',2,'bolt','疾风契约','自然产露每秒减少 2，守卫行动加快 20%。',{group:'contract'}),
 // Unit powers follow a formation or a target condition, including late deployments.
 vitality:card('单位',0,'heart','新枝','守卫每秒恢复 3 点生命。',{max:3}),
 hide:card('单位',1,'shield','铁木皮','友军受到的伤害降低 12%。',{max:2}),
 watch:card('单位',1,'tower','晨岗','每波开始时，最靠前的守卫获得一层护盾。'),
 nurse:card('单位',1,'potion','草药包','守卫受到的治疗提高 40%。'),
 fort:card('单位',1,'rock','固守','生命不足一半的守卫受到的伤害降低 30%。'),
 veteran:card('单位',1,'crown','斩王','守卫对精英和首领增伤 25%。',{available:b=>incoming(b,m=>m.rank>=2)}),
 opener:card('单位',0,'flag','先声','每波前 10 秒，守卫攻击增伤 18%。'),
 finish:card('单位',0,'swords','收割','对生命低于 40% 的敌军增伤 25%。'),
 siege:card('单位',1,'tower','长弓阵','前两列守卫攻击增伤 15%。'),
 vanguard:card('单位',1,'shield','前锋','第 4 列起的守卫行动加快 28%。'),
 wings:card('单位',0,'wind','双翼','最上行和最下行的守卫行动加快 20%。'),
 spine:card('单位',0,'rock','中坚','中间一行守卫攻击增伤 30%。'),
 rally:card('单位',1,'flag','肩并肩','相邻八格有友军时，守卫攻击增伤 13%。'),
 lonely:card('单位',1,'moon','孤星','相邻八格没有友军的守卫行动加快 24%。'),
 breach:card('单位',0,'swords','破阵','对有护盾的敌军增伤 40%。',{available:b=>b.level.mod===2||incoming(b,m=>m.rank===2||m.family===13||m.boss&&m.family%4===0)}),
 hunt:card('单位',1,'leaf','拦截','守卫对进入左半场的敌军增伤 35%。'),
 rescue:card('单位',1,'heart','驰援','守誓盾已碎的行，守卫行动加快 35%。'),
 nimble:card('单位',0,'wind','顺风箭','射出的弹丸飞行速度提高 60%。',{available:role('bow','heal','wind','ice','fire','iris')}),
 cover:card('单位',2,'shield','援护','部署新守卫时，给相邻八格守卫套盾。'),
 parry:card('单位',1,'shield','反震','格挡或伪装生效时，额外反击 80 点。',{available:(b):boolean=>b.units.some(u=>u.evolution?.id==='bastion')||b.build.stacks.watch>0||b.build.stacks.cover>0||roster(b).some(id=>id===15||id===16)||['ice','disguise'].includes(b.festival?.kind??'')}),
 // Each role changes an action instead of merely rescaling its attack.
 volley:card('单位',1,'leaf','三叶矢','芽弓手每第三轮再多射一箭。',{available:role('bow')}),
 bell:card('单位',0,'sun','暖铃','日铃灵产露时，邻近治疗从 16 提高到 36。',{available:role('sun')}),
 wall:card('单位',1,'rock','棘甲','壁垒类守卫挨打时额外反弹 50% 攻击力。',{available:role('wall')}),
 wildfire:card('单位',1,'fire','漫山火','火球波及半径扩大 0.7 格。',{available:role('fire')}),
 hoarfrost:card('单位',1,'frost','白霜','霜翼龙的减速延长 2 秒。',{available:role('ice')}),
 jump:card('单位',1,'bolt','弧光','连锁守卫多跳 1 敌，最大跳跃距离增加一格。',{available:role('bolt')}),
 remedy:card('单位',1,'potion','回潮','治疗守卫施法时多回复 45 点，命中时的额外治疗不变。',{available:role('heal','lotus')}),
 spore:card('单位',1,'seed','菌丝网',`赤伞菇及其进化引爆时，定身从 ${mineRoot()} 秒延长至 ${mineRoot()+sporeBonus} 秒。`,{available:role('mine')}),
 lance:card('单位',1,'swords','日蚀',`曦鬃狮及其进化每次直击额外削去目标 ${lanceBonus} 点护盾。`,{available:role('pierce')}),
 gust:card('单位',1,'wind','飓风',`击退型守卫的推力提高 ${gustBonus}%。`,{available:role('wind')}),
 halo:card('单位',1,'sun','环鸣','光环型守卫的电场前后与两侧各扩大 1 格，支援范围不变。',{available:role('aura')}),
 siphon:card('单位',1,'leaf','青刃回春',`青刃客及其进化每击基础吸血从 ${drainHeal()} 提高到 ${drainHeal({siphon:1})} 点。`,{available:role('blade')}),
 // Elemental pairings, fields and active casts.
 cycle:card('元素',1,'star','捕风','顺向克制时额外增伤 25%。'),
 adapt:card('元素',1,'moon','逆流而上',`被敌军克制时，伤害倍率改为 ${matchup.adapted*100}%。`),
 relay:card('元素',0,'bolt','接力棒','普通接力倍率由 1.28 提升至 1.7。',{available:b=>elementsOf(b).size>1}),
 memory:card('元素',0,'book','长明印','守卫留下的属性印记延长 2 秒。',{available:b=>elementsOf(b).size>1}),
 shatter:card('元素',1,'fire','碎冰','烬霜震爆清空范围内所有护盾。',{available:pair(2,3)}),
 burn:card('元素',0,'fire','余烬','燃烧每秒额外造成 12 点伤害。',{available:role('fire')}),
 chill:card('元素',1,'frost','冰凿','守卫攻击减速中的敌人增伤 26%。',{available:role('ice')}),
 fracture:card('元素',1,'rock','裂地','守卫攻击定身中的敌人增伤 40%。',{available:b=>meteor(b)||pair(0,1)(b)||role('ice','mine','lotus')(b)}),
 firestorm:card('元素',2,'wind','火旋涡','烈焰风暴每次脉冲额外造成 14 点伤害。',{available:element(2)}),
 frozen:card('元素',2,'frost','永冻圈','冻结电场每敌冻结延长到 2.5 秒。',{available:pair(3,4)}),
 current:card('元素',2,'bolt','连环潮','大范围导电最多再跳 2 敌，水圈伤害翻倍。',{available:pair(1,4)}),
 lava:card('元素',2,'rock','地火','熔岩每跳额外削盾 25，伤害提高 9 点。',{available:element(2)}),
 life:card('元素',1,'leaf','春回','生命领域每跳治疗从 6 提高到 16。',{available:pair(0,1)}),
 abyss:card('元素',2,'ruins','夜爆','虚空爆燃的穿透伤害提高到 125。',{available:element(2)}),
 blizzard:card('元素',2,'wind','冰刃风','极寒风暴每次脉冲额外造成 12 点伤害。',{available:element(3)}),
 bio:card('元素',2,'seed','共生','生物电场的加速从 20% 提高到 45%。',{available:pair(0,4)}),
 starfall:card('元素',1,'meteor','星陨','星雨每次命中增加 140 点穿透伤害。',{available:meteor}),
 orbit:card('元素',1,'moon','短轨','星雨冷却缩短 3 秒，立即减去当前冷却 3 秒。',{available:meteor,take:b=>{b.starCD=Math.max(0,b.starCD-3)}}),
 prison:card('元素',0,'meteor','引力井','星雨命中定身延长 1.5 秒。',{available:meteor}),
 dawn:card('元素',2,'sun','破晓','每波开场时星雨冷却清零。',{available:meteor}),
 echo:card('元素',1,'star','回响','成功生成反应区域时追加 28 点穿透伤害。',{available:canReact}),
 // Resource powers only modify this battle's dew, never the save balance.
 dew:card('经济',0,'dew','甘露','每秒额外获得 1.5 灵露。',{max:2}),
 bounty:card('经济',0,'skull','追赏','每击退一名敌人多得 3 灵露。',{max:2}),
 rebate:card('经济',1,'shovel','惜苗','战中回收返还实付费用的 85%。'),
 coupon:card('经济',1,'ticket','招募令','部署费用降低 15%。'),
 bag:card('经济',0,'bag','军需袋','每波开场时获得 65 灵露。'),
 interest:card('经济',1,'grain','金穗','每波开场获得当前灵露的 20%，至多 150。'),
 pollen:card('经济',1,'sun','采蜜','日铃灵每次产露多得 12 灵露。',{available:role('sun')}),
 casting:card('经济',0,'meteor','星屑','每次施放星雨获得 40 灵露。',{available:meteor}),
 alchemy:card('经济',1,'potion','炼金','每生成一个反应区域获得 16 灵露。',{available:canReact}),
 reserve:card('经济',1,'chest','储备','持有至少 300 灵露时，守卫攻击增伤 20%。'),
 thrift:card('经济',1,'seed','低耗','少于 150 灵露时，守卫行动加快 18%。'),
 guild:card('经济',1,'crown','重赏','击退精英额外获得 42 灵露。',{available:b=>incoming(b,m=>m.rank===2)}),
 rescueWard:card('经济',2,'shield','补给线','每波开场修复最上方一面已破的守誓盾。'),
 // Map mechanics. Only offer local conditions which can occur on this map.
 rune:card('地形',0,'rock','刻石','站在元素格上的守卫攻击增伤 25%。'),
 wind:card('地形',1,'wind','乘风','站在风眼上的守卫行动加快 45%。'),
 ruins:card('地形',1,'ruins','影步','站在暗影遗迹的守卫攻击穿透护盾和甲壳。'),
 rock:card('地形',1,'rock','岩壁','与岩石同线相邻的守卫受到伤害减半。'),
 spring:card('地形',1,'dew','涌泉','有人驻守的资源泉每秒额外产露 6 点。',{available:ground('spring')}),
 bog:card('地形',1,'bog','苔径','沼泽上的守卫免疫沼泽减速，行动加快 30%。',{available:ground('bog')}),
 vent:card('地形',1,'fire','熔流','熔岩裂缝每秒额外造成 60 点伤害。',{available:ground('vent')}),
 frost:card('地形',1,'frost','冰棱','冰霜地块对地面敌军每秒造成 40 点伤害。',{available:ground('frost')}),
 storm:card('地形',1,'bolt','引雷台','风暴能量格的行动加速从 25% 提高到 75%。',{available:ground('storm')}),
 gate:card('地形',1,'gate','时空剪','传送门启动时附加 210 点穿透伤害。',{available:b=>ground('gate')(b)&&incoming(b,m=>m.rank===2&&m.family!==3&&m.family!==10)}),
 conductor:card('地形',2,'bolt','避雷针','雷暴不再减速守卫，天气落雷伤害翻倍。',{available:b=>b.level.weather===4}),
 seal:card('地形',1,'gate','封土','掘机无法开通地下通道。',{available:b=>!b.world&&incoming(b,m=>m.family===10)}),
 glyph:card('地形',2,'book','灵纹','三种元素格的触发冷却缩短到 2 秒。',{available:b=>element(2)(b)||element(3)(b)}),
 wild:card('地形',0,'leaf','原野','在无元素格、无固定地貌的格子上攻击增伤 10%。'),
 outpost:card('地形',1,'tower','前哨站','在有固定地貌的格子部署费用减半。',{available:b=>b.level.terrain!==0&&b.level.terrain!==2&&b.level.tiles.length>0}),
 // Trade-offs are mutually exclusive and disclosed before confirmation.
 glass:card('风险',2,'crystal','琉璃契约','守卫攻击增伤 32%，友军承伤提高 35%。',{group:'contract'}),
 heavy:card('风险',2,'rock','重甲契约','友军承伤降低 45%，守卫行动减慢 12%。',{group:'contract'}),
 tax:card('风险',2,'coin','佣兵契约','守卫行动加快 22%，部署费提高 30%。',{group:'contract'}),
 lunar:card('风险',2,'meteor','残月契约','星雨多造成 400 点伤害，后续冷却增加 6 秒。',{group:'contract',available:meteor}),
 rush:card('风险',2,'wind','疾行契约','守卫攻击增伤 38%，新敌人移速提高 18%。',{group:'contract'}),
 loan:card('风险',1,'chest','借贷契约','立即获得 350 灵露，此后每次击退少得 4 点。',{group:'contract',available:b=>b.energy+350<=b.maxEnergy,take:b=>{b.energy+=350}}),
 hunger:card('风险',2,'heart','饥渴契约','守卫攻击增伤 30%，友军受到的治疗减半。',{group:'contract'}),
 oath:card('风险',2,'shield','断盾契约','消耗最上方一面守誓盾，守卫行动加快 25%。',{group:'contract',available:b=>b.ward.includes(true),take:b=>{b.ward[b.ward.indexOf(true)]=false}}),
 cinder:summon('cinder'),glint:summon('glint'),spark:summon('spark'),petal:summon('petal'),
 wisp:summon('wisp'),shade:summon('shade'),scout:summon('scout'),
 chorus:card('召唤',1,'moon','众灵合唱','所有召唤灵行动加快 35%。',{available:(b):boolean=>b.build.spirits.length>0}),
 fang:card('召唤',1,'swords','灵牙','所有召唤灵伤害提高 50%。',{available:attackingSpirit}),
 quarry:card('召唤',2,'crown','狩王','召唤灵对首领的伤害提高 80%。',{available:b=>attackingSpirit(b)&&incoming(b,m=>m.boss)}),
 // Before committing, the player sees both the affix and its rolled recipient.
 keen:trait('swords','锐意','攻击增伤 38%。'),
 quick:trait('wind','轻盈','行动加快 28%。'),
 sturdy:trait('shield','坚韧','受到伤害降低 45%。'),
 verdant:trait('leaf','回芽','每秒恢复 15 点生命。'),
 frugal:trait('dew','节俭','部署费用降低 40%。'),
 // A build can bind one of these seven keystones, independent of a contract.
 inferno:core('fire','烈焰爆破','守卫命中燃烧目标时，对其及一格内敌人造成 26 点伤害。',role('fire')),
 winter:core('frost','极寒控制','霜守卫命中已减速的敌人时，定身 1.5 秒。',element(3)),
 thunder:core('bolt','雷霆连锁','雷守卫命中时向附近两敌跳电，首跳伤害为本击的 45%。',element(4)),
 grove:core('seed','自然召唤','额外召唤森芽灵。每 2 秒攻击前敌 42 点并定身 0.6 秒。',()=>true,b=>addSpirit(b,'sprout')),
 earth:core('rock','大地反击','每次遭受直接攻击，友军反弹攻击力的 90%，包括格挡。'),
 eclipse:core('ruins','虚空侵蚀','守卫命中已有属性印记的敌人时，追加 35% 穿透伤害。'),
 overload:core('crystal','能量过载','每次守卫命中有 2 灵露就消耗 2 点，攻击增伤 65%。'),
 // Evolutions add to their prerequisites. Legendary evolutions are not cores.
 sunrise:card('单位',2,'sun','迎曦斩','守卫对生命至少一半的敌人增伤 20%。',{max:2}),
 dusk:card('单位',2,'moon','逐暮刃','守卫对生命不足一半的敌人增伤 30%。',{max:2}),
 zenith:card('单位',3,'swords','极昼','守卫攻击增伤 14%，行动加快 8%。',{max:3,weight:8}),
 formation:card('单位',2,'flag','叠阵','相邻八格有友军时，守卫行动加快 18%。',{max:2}),
 skirmish:card('单位',2,'wind','游击','相邻八格没有友军时，守卫攻击增伤 28%。',{max:2}),
 march:card('单位',3,'bolt','风驰','每波前 10 秒，守卫行动加快 30%。',{max:3,weight:8}),
 bark:card('单位',2,'shield','年轮','生命至少一半的友军受到的伤害降低 16%。',{max:2}),
 sap:card('单位',2,'leaf','返青','生命不足一半的友军受到的伤害降低 26%。',{max:2}),
 sanctuary:card('单位',3,'heart','长青','每波开场全体友军恢复 15% 生命，额外为最前方 1 名守卫套盾。',{max:3,weight:8}),
 resonance:card('元素',2,'star','叠印','守卫命中同属性印记的敌人时增伤 26%。',{max:2}),
 prism:card('元素',2,'crystal','棱光','守卫命中异属性印记的敌人时增伤 26%。',{max:2,available:b=>elementsOf(b).size>1}),
 aurora:card('元素',3,'bolt','极光','守卫命中已有印记的敌人时，追加 30 点穿透伤害。',{max:3,weight:8}),
 rain:card('经济',2,'dew','甘霖','每波开场额外获得 95 灵露。',{max:2}),
 spoils:card('经济',2,'chest','满载','每击退一名敌人多得 5 灵露。',{max:2}),
 prosperity:card('经济',3,'grain','富饶','每持有 100 灵露，守卫攻击增伤 4%，每层至多 20%。',{max:3,weight:8}),
 spiritWind:card('召唤',2,'wind','灵风','所有召唤灵行动加快 25%。',{max:2}),
 spiritGift:card('召唤',2,'dew','灵泉','每波开场，每只召唤灵带来 40 灵露。',{max:2}),
 constellation:card('召唤',3,'star','群星','每有 1 只召唤灵，守卫攻击增伤 6%。',{max:3,weight:8}),
 // Non-stacking reserves avoid exhausting the hand in very long endless games.
 banner:reserve('swords','战旗','仅下一波，守卫攻击增伤 18%。'),
 vigil:reserve('shield','铁幕','仅下一波，友军受到的伤害降低 25%。'),
 sprint:reserve('wind','疾风','仅下一波，守卫行动加快 18%。'),
}
export type BoonId=keyof typeof boons
export const boonIds=Object.keys(boons) as BoonId[]
type Evolution={school:string;parents:readonly BoonId[];next:readonly BoonId[]}
export const boonEvolution:Partial<Record<BoonId,Evolution>>={}
function path(school:string,roots:BoonId[],branches:[BoonId,BoonId],legend:BoonId){
 for(const id of roots)boonEvolution[id]={school,parents:[],next:branches}
 for(const id of branches)boonEvolution[id]={school,parents:roots,next:[legend]}
 boonEvolution[legend]={school,parents:branches,next:[]}
}
path('攻势',['sunlight','opener','finish','siege','veteran','breach','hunt','wild','volley','lance'],['sunrise','dusk'],'zenith')
path('战阵',['drill','rally','lonely','vanguard','wings','spine','rescue','nimble','wind','halo'],['formation','skirmish'],'march')
path('守护',['vitality','hide','watch','nurse','fort','cover','parry','wall','renew','remedy'],['bark','sap'],'sanctuary')
path('元素',['cycle','adapt','relay','memory','chill','burn','fracture','shatter','echo','jump'],['resonance','prism'],'aurora')
path('经济',['dew','fountain','bounty','rebate','coupon','bag','interest','pollen','reserve','thrift','spring'],['rain','spoils'],'prosperity')
path('召唤',['cinder','glint','spark','petal','wisp','shade','scout','grove'],['spiritWind','spiritGift'],'constellation')

const foundations:BoonId[]=['sunlight','drill','opener','finish','siege','rally','wild','cycle','adapt','veteran']
function recipients(b:Battle,id:BoonId):number[]{
 return b.profile.team.filter(g=>!b.build.traits.has(g)&&(id!=='keen'||guards[g].atk>0))
}
export type Choice={readonly id:BoonId;readonly card:Boon;readonly guard?:number}

export class Build {
 readonly spirits:Spirit[]=[]
 readonly traits=new Map<number,BoonId>()
 private temporary?:BoonId
 readonly stacks=Object.fromEntries(boonIds.map(id=>[id,0])) as Record<BoonId,number>
 private readonly groups=new Set<string>()
 private readonly roll:()=>number
 private readonly rollEvolution:()=>number
 private readonly rollAutomatic:()=>number
 private hand:Choice[]=[]
 private automatic?:Choice
 get choices():readonly Choice[]{return this.hand}
 get automaticBoon(){return this.automatic}
 chimes=0
 total=0

 constructor(seed:number){
  this.roll=rng(seed^0x3497bc)
  this.rollEvolution=rng(seed^0x7a12)
  this.rollAutomatic=rng(seed^0x4155544f)
 }
 eligible(b:Battle,id:BoonId){
  const c=boons[id]
  const parents=boonEvolution[id]?.parents
  if(parents?.length&&!parents.some(parent=>this.stacks[parent]>0))return false
  return (!c.trait||recipients(b,id).length>0)&&this.stacks[id]<c.max&&(!c.group||!this.groups.has(c.group))&&(!c.available||c.available(b))
 }
 endWave(){
  if(this.temporary){this.stacks[this.temporary]=0;this.temporary=undefined}
 }
 offer(b:Battle){
  if(this.hand.length||!b.drafting)return
  const pool:BoonId[]=[],evolutions:BoonId[]=[]
  for(const id of boonIds){
   if(boons[id].temporary||!this.eligible(b,id))continue
   if(boonEvolution[id]?.parents.length)evolutions.push(id)
   else pool.push(id)
  }
  // One chance per hand, independent of the size of the general catalogue.
  // In endless play spend the remaining upgrades before resorting to reserves.
  const evolve=evolutions.length>0&&(pool.length<3||this.rollEvolution()<.65)
  if(pool.length+(evolve?1:0)<3||pool.every(id=>boons[id].category==='风险'))pool.push('banner','vigil','sprint')
  for(let i=0;i<3;i++){
   const unique=pool.filter(id=>!this.hand.some(h=>h.card.category===boons[id].category))
   const reliable=pool.filter(id=>foundations.includes(id))
   const safe=pool.filter(id=>boons[id].category!=='风险')
   const preferred=i===0?(reliable.length?reliable:safe):i===1?(evolve?evolutions:pool):unique
   const candidates=preferred.length?preferred:pool
   let r=this.roll()*candidates.reduce((sum,id)=>sum+boons[id].weight,0)
   const id=candidates.find(id=>(r-=boons[id].weight)<0)!
   if(candidates!==evolutions)pool.splice(pool.indexOf(id),1)
   const card=boons[id]
   const targets=card.trait?recipients(b,id):[]
   const guard=card.trait?targets[Math.floor(this.roll()*targets.length)]:undefined
   this.hand.splice(Math.floor(this.roll()*(i+1)),0,{id,card,guard})
  }
  // Roll once, independently of future offers. A timeout must never opt
  // the player into a risk card when a safe alternative exists.
  const safe=this.hand.filter(choice=>choice.card.category!=='风险')
  const options=safe.length?safe:this.hand
  this.automatic=options[Math.floor(this.rollAutomatic()*options.length)]
 }
 discard(){this.hand=[];this.automatic=undefined}
 take(b:Battle,choice:Choice){
  // Identity matters when a stackable card reappears on a later wave.
  if(!b.drafting||!this.hand.includes(choice)||!this.eligible(b,choice.id))return false
  this.discard()
  const {id,card}=choice
  this.stacks[id]++
  this.total++
  if(card.group)this.groups.add(card.group)
  if(card.temporary)this.temporary=id
  if(choice.guard!==undefined)this.traits.set(choice.guard,id)
  card.take?.(b)
  return true
 }
}

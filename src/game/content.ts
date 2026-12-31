import {rushExpansion} from './rushExpansion'
import {remedyHeal,remedyRadius,bellText,fireText,iceText,bladeText,boltText,bowText,healText,irisText,lionText,lotusText,magnetText,mineText,rabbitText,wallText,type SkillText} from './skills'
export {elements,react} from './reactions'
export const colors = ['#a3ef58','#52ead8','#ff9350','#7bdcff','#d3a3ff']
export const matchup = {strong:1.8,weak:.3,adapted:1.2} as const
export const counters = (a:number,b:number,weak:number=matchup.weak)=> (a+1)%5===b?matchup.strong:(b+1)%5===a?weak:1
// All attackers share the same target's streak, even on favourable or piercing hits.
export function markedHitFactor(repeats:number,resistance:number){
 if(!repeats||!resistance)return 1
 return (1-resistance)*(repeats===1?1:.5)
}
export type Role = 'bow'|'sun'|'wall'|'fire'|'ice'|'bolt'|'heal'|'mine'|'pierce'|'wind'|'aura'|'blade'|'lotus'|'iris'
export type Guard={name:string;el:number;role:Role;cost:number;hp:number;atk:number;cd:number;skill:string;desc:string;describe:SkillText;story:string;theme:string;event?:string}
const guard=(name:string,el:number,role:Role,cost:number,hp:number,atk:number,cd:number,skill:string,text:string|SkillText,story:string,theme:string,event?:string):Guard=>{
 const describe=typeof text==='string'?()=>text:text
 return {name,el,role,cost,hp,atk,cd,skill,desc:describe(cd),describe,story,theme,event}
}
export const guards=[
guard('芽弓手',0,'bow',75,150,15,1.12,'连珠叶矢',bowText,'听见了芽尖顶开泥土的声音，便循着它来到了岸边。','#66ba50'),
guard('日铃灵',1,'sun',50,135,0,6,'采光铃',bellText,'日出前先摇一摇铃，让睡过头的露水醒来。','#edac39'),
guard('岩木卫',0,'wall',100,930,14,1.4,'荆棘重甲',wallText,'背上的那一小片森林，曾是一座岛。','#9a7545'),
guard('焰尾狐',2,'fire',125,140,33,1.85,'焰心爆',fireText,'收拢九十九颗坠落的火种，换来尾巴上的一束焰。','#df6439'),
guard('霜翼龙',3,'ice',100,150,17,1.38,'霜息',iceText,'北海最后一缕冬风藏在翅膀下面。','#399bcd'),
guard('星咒鸮',4,'bolt',150,145,32,1.7,'跃迁电弧',boltText,'她把夜空的裂纹抄在了帽檐内侧。','#9556c7'),
guard('泡沫使',1,'heal',100,240,14,1.5,'回潮之歌',healText,'她在海螺里养了一场只下在伤口的雨。','#35bdad'),
guard('赤伞菇',2,'mine',50,110,146,1,'喷发孢子',mineText,'伞下的星火总在最需要时绽开。','#d84a40'),
guard('曦鬃狮',2,'pierce',175,280,33,1.8,'穿云日矛',lionText,'上一位守种人留给他的长矛仍然温热。','#e78832'),
guard('雪耳兔',3,'wind',125,165,17,2,'逆流',rabbitText,'从前逆风送信，现在为大家送来逆风。','#629ed9'),
guard('磁甲兽',4,'aura',125,480,10,1.2,'雷鸣阵',magnetText,'吸住了星舟上最后一枚指南针。','#7260b8'),
guard('青刃客',0,'blade',100,430,53,.83,'回旋斩',bladeText,'曾在群岛间独行三百日，寻找一片不会枯黄的叶子。','#37a67b')
]
export const eventGuards:Guard[]=[
 guard('灯火灵',2,'aura',65,175,14,1.42,'暖灯结界','点亮相邻格，范围内守卫每秒回复 4 生命，活动中每 8 秒额外生成 8 灵露。','她把第一盏年灯挂在了迷路的星舟上。','#ed5941','spring-festival'),
 guard('舟歌巫女',1,'heal',105,260,15,1.42,'逆潮和声',(_,s)=>`治疗 ${remedyRadius} 格内最虚弱的伤员 ${remedyHeal(s)}，水弹在龙舟水路将敌人推回半格。`,'她的歌声能让逆流也记得回家的方向。','#2faec0','dragon-boat'),
 guard('桂月弦师',4,'bolt',145,190,35,1.58,'月弦回响','弦音可跨行弹射，满月时额外增伤 35%。','她在桂树影子里调弦，等月亮重新圆满。','#d6b1ff','moon-tide'),
 guard('糖果术士',2,'fire',120,185,32,1.75,'伪装糖衣','免疫首次袭击，反击并定身攻击者。','她把最甜的陷阱藏进最苦的南瓜里。','#c46be8','halloween'),
 guard('暖炉邮差',3,'wall',125,1040,14,1.5,'霜信护盾','开战或战中入场时为邻格套盾，自己不滑行。','每一封寄往春天的信都在他的炉火边解冻。','#e7a85c','ice-festival'),
 guard('浪花领航员',1,'wind',115,220,19,1.7,'折射水枪','水枪可折射一次，浮圈泳道内击退距离翻倍。','她记得每一条不会撞上礁石的泳道。','#38d5ec','pool-party'),
 guard('萤火观星师',4,'aura',135,230,16,1.35,'星轨连线','邻格攻速提高 20%，三点连线时额外释放电弧。','她把萤火一颗颗放回星图，直到夜空重新有路。','#a77cff','firefly-festival'),
 guard('麦穗守望者',0,'aura',110,510,13,1.25,'丰收脉冲','相邻守卫增伤 10%，丰收格成熟时加成翻倍。','她把今年最饱满的一束麦穗留给了树心。','#e4b94e','harvest-night')
]
guards.push(...eventGuards)
// Append recruits after the festival slots. IDs are also equipment and wardrobe indices.
export const lotusId=guards.length,irisId=lotusId+1
guards.push(
 guard('绯莲灵',1,'lotus',125,230,17,2.15,'并蒂牵心',lotusText,'她把莲池两岸的根须系在一起。一头拦住急流，另一头把甘露送到伤员手中。','#eb7797'),
 guard('弦月兰',4,'iris',150,185,20,2.1,'返月飞镰',irisText,'第一枚弯月落进兰谷时，她伸出叶片接住了它。从此月光认得回家的路。','#8572ef')
)
export const relics=[
 {name:'烈阳印',desc:'伤害提高 22%',icon:'sun',price:220},
 {name:'月露坠',desc:'攻击与生产速度提高 18%',icon:'moon',price:220},
 {name:'古树契',desc:'生命提高 55%，入场治疗邻居',icon:'book',price:180},
 {name:'森心玉',desc:'部署费用降低 20%',icon:'shield',price:260},
] as const
export const behaviors=['步行','疾跑','甲壳','飞行','远射','炮轰','分裂','剧毒','换线','医治','钻地','召唤','跃击','结界','汲取','干扰'] as const
export const habits=['成群缓步逼近','每四秒突然加速','受到的直接伤害减少 28%','从阻拦者上方飞过','从两格外释放暗箭','远程炮击一小片阵地','倒下时分出两只幼体','攻击附带持续腐蚀','越过中场时切至邻线','周期性治疗邻近潮群','潜行到第五列才会现身，留下可供一名地面敌军绕行的隧道，允许星雨时可封洞','每 5 秒召来一只同脉幼体，最多同时维持 3 只','首次接敌时越过一格','为附近潮群补充护盾','每次攻击都会恢复自身','接近时使附近守卫攻速减半']
export const families=['角团','棘狼','钢鬃','夜蝠','咒术师','铳甲虫','孢囊','晶蝎','影貂','祭面','掘机','唤潮使','跳蛛','壳卫','噬魂蛾','钟摆偶']
export const ranks=['游离','异化','精英']
const prefixes=['苔荆','沧澜','熔心','白霜','惊雷']
export const bossNames=['断枝王','沉钟鲸','燎原将','寒冕后','鸣霆兽','蚀星者','暗礁公','雾纱灵','星陨卫','裂谷侯','无眠者','长夜君']
export const mobId=(family:number,el:number,rank=0)=>rank*80+el*16+family
export const bossId=(kind:number,el:number)=>240+kind*5+el
function species(id:number){
 const boss=id>=240, family=boss?16+Math.floor((id-240)/5):id%16
 const el=boss?(id-240)%5:Math.floor(id%80/16),rank=boss?3:Math.floor(id/80)
 const hp=[78,61,155,64,75,115,96,98,85,90,103,104,84,149,88,118]
 const speed=[.31,.42,.225,.38,.27,.225,.32,.34,.37,.27,.4,.24,.4,.23,.345,.29]
 return {id,boss,family,el,rank,name:boss?prefixes[el]+bossNames[family-16]:ranks[rank]+prefixes[el]+families[family],
 hp:boss?660+((family-16)%4)*65:Math.round(hp[family]*[1,1.47,2.22][rank]),
 speed:boss?.192:speed[family]*(1+.06*rank),
 atk:boss?44:Math.round((family===5?22:family===1?12:16)*(1+.35*rank)),
 desc:boss?'生命降至 68% 和 34% 时换阶段，召唤援军，并发动'+['护甲重构','全场震击','狂怒突进','凝时咒'][family%4]+'。':habits[family]}
}
export interface Monster{ id:number;boss:boolean;family:number;el:number;rank:number;name:string;hp:number;speed:number;atk:number;desc:string;rush?:boolean;event?:EventId;eventRole?:string }
export const monsters:Monster[]=Array.from({length:300},(_,i)=>species(i))
export const chapters=[
 ['雾芽森林','记忆潮第一次叩响了树门。守住林中的渡口，接回运送晨露的斥候。','晨露林地','风铃草坡','日光溪','古木长桥','回声石滩','蝶栖谷','雷雨边林','断枝王座'],
 ['海镜群礁','潮池里倒映着一座沉没的城。让潮声与电光相遇，唤醒水底的钟。','白沙航路','珍珠阶','鲸落屿','逐浪岸','珊瑚桥','海镜迷宫','暮色灯塔','沉钟回廊'],
 ['余烬群峰','熔岩下埋着星舟的引擎。避开裂隙，赶在大火吞没森林前取回火种。','焦糖石坡','赤铁要塞','火羽林','灰烬之河','琥珀深井','烈阳熔炉','飞火崖','熔冠之巅'],
 ['雪信高原','漂来的旧信指向北方。和沉睡的冰龙一起守住这座寄往春天的邮局。','初雪哨站','雪松庭院','晶花谷','冻湖栈道','飞雪隘口','不融雪原','苍白天穹','寒冕宫'],
 ['惊雷云港','雷光是星舟还在发出的求救讯号。踏上云港，接续断开的航线。','电光之森','风帆坪','云深渡','暴风眼','雷霆悬桥','星轨塔','风暴环','鸣霆港'],
 ['翡翠壁垒','潮群的面具下，是旧日同伴的脸。把五脉的歌送入树心，带它们回家。','归乡小径','辉光瀑','晶壁内庭','沉眠花园','暗潮隘','旧日星舟','无名年轮','树海之心']
]
export const weathers=['晴朗','细雨','落英','飘雪','雷暴','暮夜']
export const weatherInfo=['灵露恢复加快 10%','潮脉伤害提高 40%','所有守卫每秒回复 3 生命','双方行动减速 12%','每 7 秒雷击前敌，随机一名守卫行动加快 35% 或减慢 20%，持续 4 秒','敌人加速 12%，击杀额外获得 4 灵露']
export const terrains=['芳草','泉眼','断层','风口','晶脉','荆棘','浮岛']
export const terrainInfo=['整片草甸可自由部署','泉眼让守卫持续自愈','破损的格子无法部署','风口使守卫行动加快 32%','晶脉增伤 45%','荆棘会持续刺伤踏过的敌人','浮岛部署费用减半']
export const mods=['丰饶','急流','镜甲','薄暮','强韧','共振','节拍','长昼','逆风','滋长','残响','流星']
export const modInfo=['开局增加 100 灵露','敌军速度提高 16%','全体敌人带护盾','每 20 秒昼夜交错，黑夜敌人加速','敌军生命提高 20%','克制倍率额外提高 50%','每十秒全体守卫回复生命','灵露产出提高 35%','投射物减速 25%','敌军持续再生','精英阵亡时分裂','星雨冷却时间减半']
export const goals=['守住树心','剩余至少 3 颗心','保护古树','禁用星雨','不失守任一战线']
export const seasons=['雪融节','月汐节','春芽节','风信节','花火节','逐浪节','耀阳节','星落节','金穗节','萤夜节','霜降节','长夜节']
export type EventId='spring-festival'|'dragon-boat'|'moon-tide'|'halloween'|'ice-festival'|'pool-party'|'firefly-festival'|'harvest-night'
export type EventMechanic='lantern'|'river'|'moonphase'|'disguise'|'ice'|'waterpark'|'starpath'|'harvest'
export interface EventDefinition{
 id:EventId;name:string;season:string;tagline:string;story:string;mechanic:EventMechanic;mechanicName:string;mechanicDesc:string;colors:[string,string,string];currency:string;items:[string,string,string];relic:string;badge:string;guard:number;enemyIds:number[];boss:number;weather:number;mod:number;featuredMonth:number
}
export const eventDefinitions:EventDefinition[]=[
 {id:'spring-festival',name:'春节 · 年兽爆竹阵',season:'新春',tagline:'灯火照归途，爆竹惊年兽',story:'星舟在红灯笼林降落，赤鬃年兽把旧年记忆藏进烟火深处。',mechanic:'lantern',mechanicName:'爆竹惊年兽',mechanicDesc:'点一格，爆竹依次炸响同排三列，暖光治疗 6 秒。命中金甲或赤鬃年兽可破盾并驱退一格。趁首领换阶段前点燃爆竹，能阻止它吞火。',colors:['#ffcf58','#e33c42','#551d3f'],currency:'压岁钱',items:['红包','年灯芯','爆竹签'],relic:'福纹玉佩',badge:'赤鬃年兽徽章',guard:12,enemyIds:[300,301,302],boss:303,weather:2,mod:0,featuredMonth:0},
 {id:'dragon-boat',name:'端午 · 江潮龙舟',season:'端阳',tagline:'鼓点破逆潮，艾草护江心',story:'五色龙舟穿过记忆江，粽灵水鬼正把渡口拖回逆流。',mechanic:'river',mechanicName:'龙舟迎潮击鼓',mechanicDesc:'每 8 秒逆潮换线。龙舟净化毒素、揭露潜行，锁住一行并加速飞弹 6 秒。迎上逆潮时击鼓，该行守卫行动加快 60%，持续 3 秒。',colors:['#50e1c1','#1879a2','#193c61'],currency:'香囊签',items:['五彩香囊','艾草束','龙舟桨'],relic:'镇水龙纹',badge:'玄水粽龙徽章',guard:13,enemyIds:[304,305,306],boss:307,weather:1,mod:1,featuredMonth:4},
 {id:'moon-tide',name:'中秋 · 月汐桂影',season:'月汐',tagline:'月满桂香，潮起玉兔',story:'月相牵动桂影潮汐，月蚀玉兔傀儡守着失落的月核。',mechanic:'moonphase',mechanicName:'月相盈亏',mechanicDesc:'每 12 秒或清波时换相。朔月后，上弦加快行动 25%，满月加快自然产露 65%，月蚀限制远射。引月让一行恢复视野并增伤 45%，满月施放可得 65 灵露。',colors:['#f7e6a2','#8d7bd8','#26204e'],currency:'桂花灵露',items:['月饼','桂花酿','玉兔灯'],relic:'月相坠',badge:'月蚀玉兔徽章',guard:14,enemyIds:[308,309,310],boss:311,weather:5,mod:3,featuredMonth:8},
 {id:'halloween',name:'万圣节 · 幽林化装夜',season:'万圣',tagline:'南瓜点灯，糖衣藏影',story:'幽林南瓜灯把潮群变成戴面具的客人，真正的敌人藏在糖果影子里。',mechanic:'disguise',mechanicName:'南瓜灯与幽灵',mechanicDesc:'远处的幽灵无法被锁定。点守卫披糖衣，南瓜灯照亮整行 8 秒，灯灭后远处幽灵重新隐身。糖衣可在本波挡下一击并反击。',colors:['#ffb33e','#8a45b5','#201637'],currency:'面具碎片',items:['幽光糖','蝙蝠披风','南瓜灯'],relic:'夜宴面具',badge:'南瓜骑士徽章',guard:15,enemyIds:[312,313,314],boss:315,weather:5,mod:3,featuredMonth:9},
 {id:'ice-festival',name:'冰雪节 · 寒霜邮局',season:'冰雪',tagline:'炉火融霜，寄信向春',story:'寄往春天的信被冻结，冰霜巨魔在邮局门口堆起雪墙。',mechanic:'ice',mechanicName:'冰封与碎裂',mechanicDesc:'点守卫前滑一格并套盾，受阻也能套盾。暖炉解冻友军，冰封同线一格以外的前方敌人和被格挡的攻击者 3 秒。守卫直击碎冰，对周围造成 60 点伤害。',colors:['#d9ffff','#64b9e8','#20365e'],currency:'霜晶邮票',items:['热可可','霜晶邮票','暖炉煤'],relic:'春信封蜡',badge:'冰霜巨魔徽章',guard:16,enemyIds:[316,317,318],boss:319,weather:3,mod:7,featuredMonth:11},
 {id:'pool-party',name:'泳池派对 · 浪花竞速',season:'夏日',tagline:'水枪折射，浪潮开场',story:'星舟甲板变成水上乐园，墨镜鲨鱼抢走了树心浮标。',mechanic:'waterpark',mechanicName:'浮圈定锚与浪涌',mechanicDesc:'每 8 秒浪涌推退敌人，未定锚的前排守卫也后退一格。射水定锚一条泳道 6 秒，水枪最多折射两次。被打湿的敌人在下次浪涌额外后退一格。',colors:['#7af8ee','#ff8fc9','#176b9d'],currency:'浪花气泡',items:['冰镇果汁','浮圈票','水枪零件'],relic:'潮汐墨镜',badge:'冲浪鲨王徽章',guard:17,enemyIds:[320,321,322],boss:323,weather:1,mod:8,featuredMonth:6},
 {id:'firefly-festival',name:'星穹萤火祭 · 星轨夜航',season:'萤火',tagline:'萤光引星，织路归舟',story:'萤火精灵点亮星舟残骸上的星轨，虚空蛾群试图吞掉星光。',mechanic:'starpath',mechanicName:'三星连线落雷',mechanicDesc:'在三条不同战线上各点一格。节点揭露潜行，连成三星后沿节点和连线落雷，每名敌人只受一次落雷伤害，并立即刷新星雨。',colors:['#bafff0','#7c70ff','#171b4d'],currency:'星砂',items:['萤光瓶','星砂罗盘','纸鹤签'],relic:'观星棱镜',badge:'坠星织女徽章',guard:18,enemyIds:[324,325,326],boss:327,weather:4,mod:11,featuredMonth:7},
 {id:'harvest-night',name:'秋实丰收夜 · 金穗集市',season:'丰收',tagline:'金穗入仓，守住今秋',story:'金穗集市在树海边缘开张，果核兽把成熟的收获搬进迷雾。',mechanic:'harvest',mechanicName:'守田与抢收',mechanicDesc:'每清一波麦田长一级，满三级收割得 100 灵露并伤害整行。敌人逼近两格时抢收，额外得 20 灵露并定身该行敌人。被偷吃的麦穗会变成敌人的护盾。',colors:['#ffe28a','#c76739','#4e2c3b'],currency:'金穗',items:['丰收篮','蜂蜜饼','稻草签'],relic:'金穗冠',badge:'收割王徽章',guard:19,enemyIds:[328,329,330],boss:331,weather:2,mod:9,featuredMonth:10}
]
// A second appearance for each seasonal theme in the four gap months.
const encore:Partial<Record<number,EventId>>={1:'spring-festival',2:'moon-tide',3:'firefly-festival',5:'dragon-boat'}
export function featuredEventIndex(month:number){
 return eventDefinitions.findIndex(e=>e.featuredMonth===month||e.id===encore[month])
}
export const events=eventDefinitions
export const eventById=(id:string)=>eventDefinitions.find(e=>e.id===id)
const phaseSkills:Record<EventMechanic,string>={
 lantern:'吞掉未爆的引线转为护盾，熄灭暖光并加速。若被本串爆竹惊退，暖光持续期间无法吞火。',
 river:'将下一次逆潮提前到 0.8 秒后，龙舟行可免疫换线。',
 moonphase:'先唤起月蚀，再切回满月。未受引月保护的守卫会被干扰。',
 disguise:'让远处的随从重新潜行，糖衣照亮的战线不受影响。',
 ice:'重塑冰盾并干扰守卫，暖炉能护住一行。',
 waterpark:'加速冲刺并提前掀起浪潮，浮圈行可以定锚。',
 starpath:'移走最后点亮的星轨节点。没有节点时获得护盾。',
 harvest:'优先吞食成熟度最高的麦田并获得护盾。'
}
export const eventMonsters:Monster[]=eventDefinitions.flatMap((event,index)=>event.enemyIds.concat(event.boss).map((id,slot)=>({
 id,boss:slot===3,family:16+slot,el:[2,1,4,2,3,1,4,0][index],rank:slot===3?3:slot===2?2:slot===1?1:0,
 name:[['灯笼小妖','爆竹鼠','金甲年兽','赤鬃年兽'],['粽灵水鬼','艾叶鳄','鼓浪童','玄水粽龙'],['桂影兔','月饼甲','影蟾','月蚀玉兔傀儡'],['南瓜幽灵','糖果拟怪','墓碑蝙蝠','南瓜骑士'],['雪绒鼹','冰晶鹿','霜铃投手','冰霜巨魔'],['墨镜鲨鱼','浮板蟹','水枪水母','冲浪鲨王'],['星尘蛾','星轨盗火者','虚空纸鹤','坠星织女'],['果核兽','稻草傀儡','南瓜车','金穗收割王']][index][slot],
 hp:slot===3?760+index*38:96+slot*27,speed:slot===3?.18:.25+slot*.035,atk:slot===3?52+index*2:18+slot*5,desc:slot===3?'生命降至 68% 和 34% 时召援。'+phaseSkills[event.mechanic]:
  slot===0&&['river','starpath','disguise'].includes(event.mechanic)?'潜行到第五列。可用活动技能提前揭露。':
  slot===2&&event.mechanic==='river'?'带盾入场，攻击附带毒素。用龙舟及时净化。':
  slot===2?'自带护盾，穿透攻击或烬霜震爆可以破防。':event.mechanicDesc,event:event.id,eventRole:event.mechanic
})))
// Keep the 300 campaign configurations and 32 festival IDs stable. Each
// additional throne is its own species, never a recycled festival actor.
export const rushMonsters:Monster[]=Object.values(rushExpansion).map(({id,el,name,hp,speed,atk,phases})=>({
 id,el,name,hp,speed,atk,boss:true,rush:true,rank:3,family:28+id-332,
 desc:'首领连战专属。生命降至 68% 和 34% 时换阶段。'+phases.map(s=>s.name).join(' · '),
}))
export const allMonsters=[...monsters,...eventMonsters,...rushMonsters]
export function monsterFor(id:number):Monster{return allMonsters[id]??monsters[0]}
export const supplyBoosts={
 spring:{label:'涌泉',seconds:15,dew:16},
 rage:{label:'狂暴',seconds:12,haste:40},
 element:{label:'增幅',seconds:15,damage:50}
} as const
const {spring,rage,element}=supplyBoosts
const freezeSeconds=4
// Bag indices are part of the save format. Keep the original three slots
// stable for the greenhouse, guild shop and season pass.
export const goods=[
 {effect:'bottle',name:'星露瓶',desc:'战斗中补充 120 灵露',icon:'dew',price:60},
 {effect:'heart',name:'树心果',desc:'战斗中修复 1 点树心',icon:'heart',price:90},
 {effect:'fertilizer',name:'月华肥',desc:'让温室作物提前成熟',icon:'leaf',price:40},
 {effect:'spring',name:'灵露涌泉',desc:`${spring.seconds} 秒内，每秒额外获得 ${spring.dew} 灵露`,icon:'dewSpring',price:105},
 {effect:'rage',name:'全队狂暴药剂',desc:`全体守卫行动速度 +${rage.haste}%，持续 ${rage.seconds} 秒`,icon:'ragePotion',price:120},
 {effect:'shield',name:'护盾结晶',desc:'在场守卫各获得一层护盾，格挡一次敌袭',icon:'shield',price:120},
 {effect:'freeze',name:'冻结卷轴',desc:`场上敌人停止移动和普攻 ${freezeSeconds} 秒，首领技能照常`,icon:'iceScroll',price:100,seconds:freezeSeconds},
 {effect:'element',name:'元素增幅符',desc:`守卫的元素克制伤害 +${element.damage}%，持续 ${element.seconds} 秒`,icon:'elementSeal',price:110}
] as const
export const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(n,max))
export {BOARD_COLS, BOARD_ROWS, isBoardCell} from './grid'
export function rng(seed:number){let s=seed|0;return ()=>{s=s+0x6D2B79F5|0;let v=Math.imul(s^s>>>15,1|s);v=v+Math.imul(v^v>>>7,61|v)^v;return ((v^v>>>14)>>>0)/4294967296}}


export const masteryKey=(id:EventId)=>'event/'+id+'/mastery'

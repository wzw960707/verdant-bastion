export const elements = ['森','潮','烬','霜','雷'] as const
export const colors = ['#a3ef58','#52ead8','#ff9350','#7bdcff','#d3a3ff']
export const counters = (a:number,b:number)=> (a+1)%5===b?1.45:(b+1)%5===a?.8:1
export const reactions = ['双脉接力造成 28% 追加伤害','森潮结根，定身 1.6 秒','潮雷传导，电击周围敌群','烬霜震爆，伤及邻线']
export function react(a:number,b:number){
 if(a<0||a===b)return -1
 const pair=Math.min(a,b)*5+Math.max(a,b)
 return pair===1?1:pair===9?2:pair===13?3:0
}
export type Role = 'bow'|'sun'|'wall'|'fire'|'ice'|'bolt'|'heal'|'mine'|'pierce'|'wind'|'aura'|'blade'
export type Guard={name:string;el:number;role:Role;cost:number;hp:number;atk:number;cd:number;skill:string;desc:string;story:string;theme:string}
const guard=(name:string,el:number,role:Role,cost:number,hp:number,atk:number,cd:number,skill:string,desc:string,story:string,theme:string):Guard=>({name,el,role,cost,hp,atk,cd,skill,desc,story,theme})
export const guards=[
guard('芽弓手',0,'bow',75,170,25,1.12,'连珠叶矢','沿本行射击，每第三轮连射两箭。','听见了芽尖顶开泥土的声音，便循着它来到了岸边。','#66ba50'),
guard('日铃灵',1,'sun',50,150,0,6,'采光铃','每 6 秒凝出 24 灵露，并治疗相邻守卫 16 生命。','日出前先摇一摇铃，让睡过头的露水醒来。','#edac39'),
guard('岩木卫',0,'wall',100,930,22,1.4,'荆棘重甲','阻拦近身敌军，反弹 35% 伤害，扎根后自愈。','背上的那一小片森林，曾是一座岛。','#9a7545'),
guard('焰尾狐',2,'fire',125,160,48,1.85,'焰心爆','火球命中后产生跨行溅射，灼烧主目标。','收拢九十九颗坠落的火种，换来尾巴上的一束焰。','#df6439'),
guard('霜翼龙',3,'ice',100,180,24,1.38,'霜息','冻气让敌军减速 48%，连续命中可冻结。','北海最后一缕冬风藏在翅膀下面。','#399bcd'),
guard('星咒鸮',4,'bolt',150,165,43,1.7,'跃迁电弧','可锁定邻行的目标，闪电连续跳跃至多 3 次。','她把夜空的裂纹抄在了帽檐内侧。','#9556c7'),
guard('泡沫使',1,'heal',100,240,18,1.5,'回潮之歌','为附近受伤最重的友军回复 52 生命，同时射出水弹。','她在海螺里养了一场只下在伤口的雨。','#35bdad'),
guard('赤伞菇',2,'mine',50,110,195,1,'喷发孢子','接敌时自爆，震晕邻近三线敌军并造成范围伤害。','伞下的星火总在最需要时绽开。','#d84a40'),
guard('曦鬃狮',2,'pierce',175,280,44,1.8,'穿云日矛','日矛贯穿整条战线，穿透护盾与甲壳。','上一位守种人留给他的长矛仍然温热。','#e78832'),
guard('雪耳兔',3,'wind',125,165,22,2,'逆流','以冰风击退前方敌人，风压也能波及邻线。','从前逆风送信，现在为大家送来逆风。','#629ed9'),
guard('磁甲兽',4,'aura',125,480,13,1.2,'雷鸣阵','相邻守卫攻速提高 30%，自身向四周释放电场。','吸住了星舟上最后一枚指南针。','#7260b8'),
guard('青刃客',0,'blade',100,430,70,.83,'回旋斩','近距离横扫本行和邻行，每击吸取 8 点生命。','曾在群岛间独行三百日，寻找一片不会枯黄的叶子。','#37a67b')
]
export const relics=[
 {name:'烈阳印',desc:'伤害提高 22%',icon:'sun',price:220},
 {name:'月露坠',desc:'攻击与生产速度提高 18%',icon:'moon',price:220},
 {name:'古树契',desc:'生命提高 55%，入场治疗邻居',icon:'book',price:180},
 {name:'森心玉',desc:'部署费用降低 20%',icon:'shield',price:260},
] as const
export const behaviors=['步行','疾跑','甲壳','飞行','远射','炮轰','分裂','剧毒','换线','医治','钻地','召唤','跃击','结界','汲取','干扰'] as const
export const habits=['成群缓步逼近','每四秒突然加速','受到的直接伤害减少 28%','从阻拦者上方飞过','从两格外释放暗箭','远程炮击一小片阵地','倒下时分出两只幼体','攻击附带持续腐蚀','越过中场时切至邻线','周期性治疗邻近潮群','潜行到第五列才会现身','定期召来一只同脉幼体','首次接敌时越过一格','为附近潮群补充护盾','每次攻击都会恢复自身','接近时使附近守卫攻速减半']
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
export const monsters=Array.from({length:300},(_,i)=>species(i))
export const chapters=[
 ['雾芽森林','记忆潮第一次叩响了树门。守住林中的渡口，接回运送晨露的斥候。','晨露林地','风铃草坡','日光溪','古木长桥','回声石滩','蝶栖谷','雷雨边林','断枝王座'],
 ['海镜群礁','潮池里倒映着一座沉没的城。让潮声与电光相遇，唤醒水底的钟。','白沙航路','珍珠阶','鲸落屿','逐浪岸','珊瑚桥','海镜迷宫','暮色灯塔','沉钟回廊'],
 ['余烬群峰','熔岩下埋着星舟的引擎。避开裂隙，赶在大火吞没森林前取回火种。','焦糖石坡','赤铁要塞','火羽林','灰烬之河','琥珀深井','烈阳熔炉','飞火崖','熔冠之巅'],
 ['雪信高原','漂来的旧信指向北方。和沉睡的冰龙一起守住这座寄往春天的邮局。','初雪哨站','雪松庭院','晶花谷','冻湖栈道','飞雪隘口','不融雪原','苍白天穹','寒冕宫'],
 ['惊雷云港','雷光是星舟还在发出的求救讯号。踏上云港，接续断开的航线。','电光之森','风帆坪','云深渡','暴风眼','雷霆悬桥','星轨塔','风暴环','鸣霆港'],
 ['翡翠壁垒','潮群的面具下，是旧日同伴的脸。把五脉的歌送入树心，带它们回家。','归乡小径','辉光瀑','晶壁内庭','沉眠花园','暗潮隘','旧日星舟','无名年轮','树海之心']
]
export const weathers=['晴朗','细雨','落英','飘雪','雷暴','暮夜']
export const weatherInfo=['灵露恢复加快 10%','潮脉伤害提高 40%','所有守卫每秒回复 3 生命','双方行动减速 12%','每 7 秒雷击最前方的敌人','敌人加速 12%，击杀额外获得 4 灵露']
export const terrains=['芳草','泉眼','断层','风口','晶脉','荆棘','浮岛']
export const terrainInfo=['整片草甸可自由部署','泉眼让守卫持续自愈','破损的格子无法部署','风口使守卫行动加快 32%','晶脉增伤 45%','荆棘会持续刺伤踏过的敌人','浮岛部署费用减半']
export const mods=['丰饶','急流','镜甲','薄暮','强韧','共振','节拍','长昼','逆风','滋长','残响','流星']
export const modInfo=['开局增加 100 灵露','敌军速度提高 16%','全体敌人带护盾','每 20 秒昼夜交错，黑夜敌人加速','敌军生命提高 20%','克制倍率额外提高 50%','每十秒全体守卫回复生命','灵露产出提高 35%','投射物减速 25%','敌军持续再生','精英阵亡时分裂','星雨冷却时间减半']
export const goals=['守住树心','剩余至少 3 颗心','保护古树','禁用星雨','不失守任一战线']
export const seasons=['雪融节','月汐节','春芽节','风信节','花火节','逐浪节','耀阳节','星落节','金穗节','萤夜节','霜降节','长夜节']
export const blessings=['灵露喷泉','古树疗愈','星雨充能','丰收之光']
export const blessingInfo=['获得 85 灵露','全体恢复 40% 生命','立即刷新星雨','本场伤害提高 8%']
export const goods=[
 {name:'星露瓶',desc:'战斗中补充 120 灵露',icon:'dew',price:60},
 {name:'树心果',desc:'战斗中修复 1 点树心',icon:'heart',price:90},
 {name:'月华肥',desc:'让温室作物提前成熟',icon:'leaf',price:40}
] as const
export const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(n,max))
export function rng(seed:number){let s=seed|0;return ()=>{s=s+0x6D2B79F5|0;let v=Math.imul(s^s>>>15,1|s);v=v+Math.imul(v^v>>>7,61|v)^v;return ((v^v>>>14)>>>0)/4294967296}}


import {guards} from './content'

// The three colours run from deep folds through the fabric to bright trim.
const palettes={
 blossom:['#951347','#fc309f','#aaffea'],
 frost:['#273d97','#49cbff','#e5ffff'],
 ember:['#921628','#ff591d','#fff48a'],
 tide:['#074f50','#1dd891','#d8ff88'],
 moon:['#3d1785','#bf8aff','#fff498'],
 dawn:['#945313','#f4c912','#e6ffff']
} as const
const themedTiers=[
 {key:'festival',rarity:'稀有',level:2},
 {key:'astral',rarity:'史诗',level:5},
 {key:'mecha',rarity:'传说',level:8}
] as const
type Theme=typeof themedTiers[number]['key']
type Motif=keyof typeof palettes|Theme
export const motifNames:Record<Motif,string>={
 blossom:'花影',frost:'冰霜',ember:'烈焰',tide:'潮汐',moon:'月华',dawn:'晨曦',
 festival:'节庆',astral:'星界',mecha:'机械'
}
type Palette=readonly [deep:string,base:string,light:string]
type Design=readonly [name:string,motif:keyof typeof palettes]
type Collection={classic:readonly [Design,Design,Design]} & Record<Theme,readonly [name:string,...Palette]>
export type GuardSkin={
 readonly id:string
 readonly guard:number
 readonly name:string
 readonly rarity:'稀有'|'史诗'|'传说'
 readonly motif:Motif
 readonly colors:Palette
 readonly level:number
 readonly price:number
 readonly dye?:{readonly baseId:string;readonly label:string}
}

// Each row follows the permanent guard ID. Changing a display name or palette
// must never invalidate the ID recorded by an older save.
const designs:Collection[]=[
 {classic:[['樱雨轻弓','blossom'],['霜林游侠','frost'],['月影追风','moon']],
  festival:['朱羽春弓','#83201f','#d84b1b','#84fffa'],
  astral:['星河引矢','#191755','#5864e8','#7ffbff'],
  mecha:['脉冲弩手','#152d36','#308a73','#b4ff39']},
 {classic:[['潮汐银铃','tide'],['绯樱摇铃','blossom'],['星夜祈愿','moon']],
  festival:['福满金铃','#84300f','#c36310','#87fffb'],
  astral:['天琴回响','#1b1957','#404aeb','#7afaff'],
  mecha:['谐振音叉','#243448','#5986a8','#ffe531']},
 {classic:[['琥珀树心','dawn'],['冰川堡垒','frost'],['熔岩古木','ember']],
  festival:['瑞狮门神','#4b145e','#9d38bc','#ffef64'],
  astral:['天穹石卫','#131951','#475bd6','#e1abff'],
  mecha:['铆钉重盾','#203545','#397e68','#4fffdc']},
 {classic:[['雪原白焰','frost'],['花火祭典','blossom'],['月食灵狐','moon']],
  festival:['锦尾迎春','#004739','#008a61','#ffea6f'],
  astral:['彗尾夜巡','#231a60','#4f5edb','#59f8ff'],
  mecha:['涡轮焰尾','#362a21','#857342','#aaff43']},
 {classic:[['碧海巡翼','tide'],['紫晶飞羽','moon'],['赤日天龙','ember']],
  festival:['龙舞元宵','#741044','#d92182','#93ffda'],
  astral:['星云展翼','#1b184d','#4963ef','#e1a9ff'],
  mecha:['寒钢飞翼','#112c42','#378593','#8affce']},
 {classic:[['金羽司书','dawn'],['深海密语','tide'],['绯夜占星','blossom']],
  festival:['灯谜博士','#491365','#9d3ace','#ffe480'],
  astral:['星图编者','#18165d','#4453dd','#73f7ff'],
  mecha:['镜片学者','#26334c','#5e89a1','#c6ff42']},
 {classic:[['桃枝春露','blossom'],['琉璃雪沫','frost'],['金湾歌姬','dawn']],
  festival:['鲤跃花灯','#004831','#05874e','#fff475'],
  astral:['星泉浮沫','#1a1461','#674bdb','#f99dff'],
  mecha:['汽泡医师','#42272c','#975552','#cbff69']},
 {classic:[['青苔小伞','tide'],['暮夜幻菇','moon'],['鎏金流星','dawn']],
  festival:['爆竹红伞','#7c1327','#d52437','#92ffe9'],
  astral:['超新星菇','#17165c','#434eeb','#93f4ff'],
  mecha:['定时孢弹','#203143','#607e94','#efff40']},
 {classic:[['极地雄狮','frost'],['暗月王座','moon'],['红莲战旗','blossom']],
  festival:['醒狮贺岁','#73230f','#c65613','#80fffc'],
  astral:['狮座流光','#171459','#495cda','#80efff'],
  mecha:['钢鬃破阵','#203439','#42836b','#ffac29']},
 {classic:[['焰风信使','ember'],['绿洲旅人','tide'],['金曦逐日','dawn']],
  festival:['剪纸飞信','#64114e','#c8289a','#91ffde'],
  astral:['星航特派','#171350','#4856ed','#74eaff'],
  mecha:['弹簧快递','#1c3242','#487e90','#c3ff4f']},
 {classic:[['珊瑚铁甲','blossom'],['焰心机匣','ember'],['冰极磁环','frost']],
  festival:['如意双环','#104429','#17853b','#fff361'],
  astral:['双星磁场','#271049','#7e42df','#ff9cec'],
  mecha:['超导机芯','#3d3321','#8c8441','#67ffef']},
 {classic:[['紫电刀客','moon'],['烈火长歌','ember'],['雪境无痕','frost']],
  festival:['绣锦花刀','#5d1049','#be1b98','#dfff58'],
  astral:['星轨裁夜','#171554','#4253e7','#60ffed'],
  mecha:['锯齿双锋','#1d384b','#358669','#deff33']},
 {classic:[['流萤灯会','tide'],['冰灯初雪','frost'],['樱花万盏','blossom']],
  festival:['百福长灯','#471568','#9632c2','#ffe66e'],
  astral:['星火引路','#1d165a','#4b52ed','#ff97ee'],
  mecha:['灯塔机兵','#423226','#92753b','#8efeff']},
 {classic:[['花舟踏浪','blossom'],['龙焰竞渡','ember'],['月河祭司','moon']],
  festival:['鼓乐龙舟','#033c26','#068444','#ffe94f'],
  astral:['银河摆渡','#131c5b','#414de5','#a5fcff'],
  mecha:['蒸汽桨轮','#153542','#397794','#cfff42']},
 {classic:[['桂花金弦','dawn'],['冰轮玉笛','frost'],['碧海潮生','tide']],
  festival:['花市琴歌','#861033','#cd1559','#a3ffda'],
  astral:['织女星弦','#291453','#824be0','#ffabe8'],
  mecha:['八音机匣','#3a2841','#895a8a','#adff38']},
 {classic:[['薄荷软糖','tide'],['葡萄魔咒','moon'],['琥珀糖屋','dawn']],
  festival:['糖画贺春','#841630','#d82649','#8cfff4'],
  astral:['星砂软糖','#18135e','#4049e5','#80ffff'],
  mecha:['齿轮糖罐','#193444','#527b94','#eaff57']},
 {classic:[['春日来信','blossom'],['金印驿使','dawn'],['赤焰快递','ember']],
  festival:['贺岁红封','#063b34','#008463','#ffea6d'],
  astral:['光年邮戳','#151552','#5e64e3','#ca9aff'],
  mecha:['发条邮车','#233740','#477d98','#b2ff43']},
 {classic:[['落日帆影','ember'],['星海罗盘','moon'],['冰洋船长','frost']],
  festival:['锦帆报喜','#074536','#0a8556','#ffef75'],
  astral:['星海灯塔','#20104a','#4554d4','#ff99de'],
  mecha:['深潜装甲','#312d21','#87783f','#79ffea']},
 {classic:[['花间微光','blossom'],['天河月晕','moon'],['晨星引路','dawn']],
  festival:['焰火游园','#093d51','#008495','#fffe7a'],
  astral:['群星巡礼','#1b1157','#4857df','#7dffff'],
  mecha:['测星仪师','#15353b','#398358','#95ff99']},
 {classic:[['霜田巡夜','frost'],['红枫谷仓','ember'],['星月丰年','moon']],
  festival:['五谷迎春','#761444','#cc227f','#94ffe8'],
  astral:['星穗满仓','#181453','#4351cf','#79f4ff'],
  mecha:['蒸汽镰刀','#213b43','#478574','#effe30']},
 {classic:[['碧池新雨','tide'],['金露初绽','dawn'],['琉璃睡莲','frost']],
  festival:['锦鲤莲灯','#72133f','#c52872','#88ffdb'],
  astral:['天河并蒂','#272158','#9751df','#80ffef'],
  mecha:['水镜花匣','#24283e','#5a649f','#e3ff75']},
 {classic:[['朝霞兰影','blossom'],['流火双弦','ember'],['潮生半月','tide']],
  festival:['元夕花轮','#461458','#8b32bf','#fffa69'],
  astral:['星蚀回环','#1e1753','#6252ef','#fcadff'],
  mecha:['磁轨飞镰','#202f52','#4477ac','#92ffe0']}
]
const classicTiers=[
 {key:'recruit',rarity:'稀有',level:1,price:0},
 {key:'veteran',rarity:'史诗',level:3,price:0},
 {key:'legend',rarity:'传说',level:1,price:25}
] as const
const collections=designs.map((row,guard):GuardSkin[]=>{
 const prefix='guard-'+guard+'-'
 const classic=row.classic.map(([name,motif],i)=>{
  const {key,...tier}=classicTiers[i]
  return {id:prefix+key,guard,name,motif,colors:palettes[motif],...tier}
 })
 const themed=themedTiers.map(({key,...tier})=>{
  const [name,...colors]=row[key]
  return {id:prefix+key,guard,name,motif:key,colors,price:0,...tier}
 })
 return [...classic,...themed]
})
export const guardSkins:readonly GuardSkin[]=collections.flat()

// One daily task pays 3 gems, a full set pays 9 and a first clear pays 12.
// Keep level rewards free. Each dye is a permanent variant of one design.
const dyePrices={'稀有':6,'史诗':9,'传说':12} as const
const dyePalettes=[
 ['jade','青瓷','#0e2339','#067455','#ffd0f9'],
 ['amber','琥珀','#772109','#a55f00','#eed6ff'],
 ['iris','鸢尾','#510f5c','#6b36bc','#80ffb1'],
 ['rose','蔷薇','#631432','#b31f61','#e5ff81'],
 ['ink','墨银','#041628','#364766','#fff0ce']
] as const
const dyesBySkin=new Map(guardSkins.map(s=>[s.id,dyePalettes.map(([key,label,...colors]):GuardSkin=>({
 ...s,id:s.id+'-dye-'+key,name:s.name+' · '+label,colors,price:dyePrices[s.rarity],dye:{baseId:s.id,label}
}))]))
export function dyesFor(skinId:string):readonly GuardSkin[]{return dyesBySkin.get(skinId)??[]}
export const skinDyes:readonly GuardSkin[]=guardSkins.flatMap(s=>dyesFor(s.id))

// The order matches the colour indices in v1–v5 saves. A colour is bought
// once, but occupies only the wearer's slot, just like an exclusive skin.
export const guardColors=[
 {id:null,name:'原初绿境',label:'原色',hue:0,swatch:'#93da63',price:0},
 {id:'color-maple',name:'秋枫琉璃',label:'秋枫',hue:-38,swatch:'#ffa550',price:35},
 {id:'color-moon',name:'月下幽蓝',label:'幽蓝',hue:94,swatch:'#63cbff',price:35},
 {id:'color-dusk',name:'暮光绯樱',label:'绯樱',hue:206,swatch:'#ff8ab5',price:35}
] as const
type Appearance=GuardSkin|typeof guardColors[number]
const byId=new Map<string,Appearance>()
for(const style of [...guardSkins,...guardColors,...skinDyes]){
 if(style.id!==null)byId.set(style.id,style)
}
export function skinsFor(guard:number):readonly GuardSkin[]{return collections[guard]??[]}
export function appearanceFor(guard:number,id:string|null=null){
 if(!Number.isInteger(guard)||!guards[guard])return
 if(id===null)return guardColors[0]
 const style=byId.get(id)
 if(style&&(!('guard' in style)||style.guard===guard))return style
}
export function skinForGuard(guard:number,id?:string|null){
 const style=appearanceFor(guard,id)
 return style&&'guard' in style?style:undefined
}
export type GuardSkins={unlocked:string[];equipped:(string|null)[]}
type Wardrobe={guardSkins:GuardSkins;levels:number[];gems:number}
export function createGuardSkins(levels:number[]):GuardSkins{
 return {unlocked:guardSkins.filter(s=>!s.price&&levels[s.guard]>=s.level).map(s=>s.id),
  equipped:guards.map(()=>null)}
}
export function unlockGuardSkins(p:Wardrobe,guard:number){
 const {unlocked}=p.guardSkins
 for(const s of skinsFor(guard)){
  if(!s.price&&p.levels[guard]>=s.level&&!unlocked.includes(s.id))unlocked.push(s.id)
 }
}
// The panel and purchase path use the same quote. Recheck on the profile
// being committed, since the balance or ownership can change after preview.
export function previewGuardSkin(p:Wardrobe,guard:number,id:string|null){
 const style=appearanceFor(guard,id)
 if(!style)return
 const {unlocked,equipped}=p.guardSkins
 const owned=id===null||unlocked.includes(id)
 const price=owned?0:style.price
 const level=p.levels[guard]
 const requirement=!Number.isInteger(level)||level<1?'尚未招募':
  'level' in style&&level<style.level?'达到 '+style.level+' 级解锁':
  'dye' in style&&style.dye&&!unlocked.includes(style.dye.baseId)?'请先解锁原皮肤':''
 const validBalance=Number.isSafeInteger(p.gems)&&p.gems>=0
 const missing=price&&validBalance?Math.max(0,price-p.gems):0
 const locked=requirement||(price&&!validBalance?'晶石余额无效':
  missing?'还差 '+missing+' 晶石':'')
 return {style,owned,price,active:equipped[guard]===id,locked,requirement,missing}
}
function canEquip(p:Wardrobe,guard:number,id:string|null){
 const preview=previewGuardSkin(p,guard,id)
 return !!preview?.owned&&!preview.locked
}
export function validGuardSkins(p:Wardrobe){
 const {unlocked,equipped}=p.guardSkins
 if(!Array.isArray(unlocked)||!Array.isArray(equipped)||equipped.length!==guards.length||
    unlocked.length>byId.size)return false
 const owned=new Set(unlocked)
 if(owned.size!==unlocked.length)return false
 return unlocked.every(id=>{
  const s=byId.get(id)
  return s&&(!('guard' in s)||p.levels[s.guard]>=s.level&&(!s.dye||owned.has(s.dye.baseId)))
 })&&equipped.every((id,i)=>id===null||canEquip(p,i,id))
}
export function buyGuardSkin(p:Wardrobe,guard:number,id:string){
 const preview=previewGuardSkin(p,guard,id)
 if(!preview?.price||preview.locked)return false
 p.gems-=preview.price
 p.guardSkins.unlocked.push(id)
 return true
}
export function equipGuardSkin(p:Wardrobe,guard:number,id:string|null){
 if(!canEquip(p,guard,id))return false
 p.guardSkins.equipped[guard]=id
 return true
}

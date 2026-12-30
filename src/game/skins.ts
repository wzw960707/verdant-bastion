import {guards} from './content'

// The three colours run from deep folds through the fabric to bright trim.
const palettes={
 blossom:['#822557','#ff639d','#fff3b4'],
 frost:['#273d97','#49cbff','#e5ffff'],
 ember:['#972145','#ff8238','#ffef93'],
 tide:['#09475b','#20d6be','#caff80'],
 moon:['#421a8b','#a880ff','#ffe49a'],
 dawn:['#963723','#ffbf38','#fffbc0']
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
}

// Each row follows the permanent guard ID. Changing a display name or palette
// must never invalidate the ID recorded by an older save.
const designs:Collection[]=[
 {classic:[['樱雨轻弓','blossom'],['霜林游侠','frost'],['月影追风','moon']],
  festival:['朱羽春弓','#80152d','#f44631','#ffdd65'],
  astral:['星河引矢','#191755','#5864e8','#7ffbff'],
  mecha:['脉冲弩手','#152d36','#308a73','#b4ff39']},
 {classic:[['潮汐银铃','tide'],['绯樱摇铃','blossom'],['星夜祈愿','moon']],
  festival:['福满金铃','#98222d','#f54858','#fff298'],
  astral:['天琴回响','#2b1256','#9563ee','#7afaff'],
  mecha:['谐振音叉','#243448','#5986a8','#ffe531']},
 {classic:[['琥珀树心','dawn'],['冰川堡垒','frost'],['熔岩古木','ember']],
  festival:['瑞狮门神','#751328','#d43131','#ffd076'],
  astral:['天穹石卫','#131951','#475bd6','#e1abff'],
  mecha:['铆钉重盾','#203545','#477982','#4fffdc']},
 {classic:[['雪原白焰','frost'],['花火祭典','blossom'],['月食灵狐','moon']],
  festival:['锦尾迎春','#861433','#e3335b','#ffe679'],
  astral:['彗尾夜巡','#28124d','#8842dc','#59f8ff'],
  mecha:['涡轮焰尾','#1e3442','#537988','#aaff43']},
 {classic:[['碧海巡翼','tide'],['紫晶飞羽','moon'],['赤日天龙','ember']],
  festival:['龙舞元宵','#851524','#ef3829','#ffeaa5'],
  astral:['星云展翼','#1b184d','#4963ef','#e1a9ff'],
  mecha:['寒钢飞翼','#112c42','#378593','#8affce']},
 {classic:[['金羽司书','dawn'],['深海密语','tide'],['绯夜占星','blossom']],
  festival:['灯谜博士','#790e39','#de234a','#ffe387'],
  astral:['星图编者','#1d144c','#6750d9','#73f7ff'],
  mecha:['镜片学者','#26334c','#5e89a1','#c6ff42']},
 {classic:[['桃枝春露','blossom'],['琉璃雪沫','frost'],['金湾歌姬','dawn']],
  festival:['鲤跃花灯','#891736','#ff4e4b','#ffea79'],
  astral:['星泉浮沫','#1a1461','#674bdb','#f99dff'],
  mecha:['汽泡医师','#183d47','#29997f','#cbff69']},
 {classic:[['青苔小伞','tide'],['暮夜幻菇','moon'],['鎏金流星','dawn']],
  festival:['爆竹红伞','#831b30','#ed3c31','#ffd457'],
  astral:['超新星菇','#251157','#624bec','#93f4ff'],
  mecha:['定时孢弹','#203143','#607994','#efff40']},
 {classic:[['极地雄狮','frost'],['暗月王座','moon'],['红莲战旗','blossom']],
  festival:['醒狮贺岁','#8e1625','#e7302b','#ffd875'],
  astral:['狮座流光','#171459','#4e4ada','#80efff'],
  mecha:['钢鬃破阵','#273545','#638c9e','#ffac29']},
 {classic:[['焰风信使','ember'],['绿洲旅人','tide'],['金曦逐日','dawn']],
  festival:['剪纸飞信','#850c34','#e02d49','#ffe18f'],
  astral:['星航特派','#23134c','#8158ed','#74eaff'],
  mecha:['弹簧快递','#1c3242','#487e90','#c3ff4f']},
 {classic:[['珊瑚铁甲','blossom'],['焰心机匣','ember'],['冰极磁环','frost']],
  festival:['如意双环','#75122a','#e63539','#ffe568'],
  astral:['双星磁场','#271049','#7e42df','#ff9cec'],
  mecha:['超导机芯','#143640','#29937e','#a6ff31']},
 {classic:[['紫电刀客','moon'],['烈火长歌','ember'],['雪境无痕','frost']],
  festival:['绣锦花刀','#8a0f28','#f9363c','#ffe175'],
  astral:['星轨裁夜','#171554','#514de7','#60ffed'],
  mecha:['锯齿双锋','#1d384b','#358686','#deff33']},
 {classic:[['流萤灯会','tide'],['冰灯初雪','frost'],['樱花万盏','blossom']],
  festival:['百福长灯','#921326','#e6322c','#ffe582'],
  astral:['星火引路','#20124e','#7150f1','#ff97ee'],
  mecha:['灯塔机兵','#25334b','#5b7d99','#ffe050']},
 {classic:[['花舟踏浪','blossom'],['龙焰竞渡','ember'],['月河祭司','moon']],
  festival:['鼓乐龙舟','#830f31','#f13946','#ffe277'],
  astral:['银河摆渡','#131c5b','#4057e5','#a5fcff'],
  mecha:['蒸汽桨轮','#153542','#417e80','#cfff42']},
 {classic:[['桂花金弦','dawn'],['冰轮玉笛','frost'],['碧海潮生','tide']],
  festival:['花市琴歌','#8a1337','#f32f4a','#fff198'],
  astral:['织女星弦','#291453','#824be0','#ffabe8'],
  mecha:['八音机匣','#243b48','#558499','#adff38']},
 {classic:[['薄荷软糖','tide'],['葡萄魔咒','moon'],['琥珀糖屋','dawn']],
  festival:['糖画贺春','#931334','#f73452','#ffd074'],
  astral:['星砂软糖','#28135e','#8754e5','#80ffff'],
  mecha:['齿轮糖罐','#193444','#527b94','#eaff57']},
 {classic:[['春日来信','blossom'],['金印驿使','dawn'],['赤焰快递','ember']],
  festival:['贺岁红封','#761129','#e53441','#ffdf65'],
  astral:['光年邮戳','#151552','#5e64e3','#ca9aff'],
  mecha:['发条邮车','#193745','#3b9082','#b2ff43']},
 {classic:[['落日帆影','ember'],['星海罗盘','moon'],['冰洋船长','frost']],
  festival:['锦帆报喜','#761633','#f4384c','#ffed83'],
  astral:['星海灯塔','#20104a','#5845d4','#ff99de'],
  mecha:['深潜装甲','#1b3146','#497a9b','#d4ff35']},
 {classic:[['花间微光','blossom'],['天河月晕','moon'],['晨星引路','dawn']],
  festival:['焰火游园','#89152f','#f6492f','#ffe579'],
  astral:['群星巡礼','#1b1157','#6555df','#7dffff'],
  mecha:['测星仪师','#16314b','#388b99','#95ff99']},
 {classic:[['霜田巡夜','frost'],['红枫谷仓','ember'],['星月丰年','moon']],
  festival:['五谷迎春','#89112b','#ec372d','#ffd76b'],
  astral:['星穗满仓','#181453','#5d49cf','#79f4ff'],
  mecha:['蒸汽镰刀','#213b43','#478574','#effe30']}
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
for(const style of [...guardSkins,...guardColors]){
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
function canEquip(p:Wardrobe,guard:number,id:string|null){
 return p.levels[guard]>0&&!!appearanceFor(guard,id)&&(id===null||p.guardSkins.unlocked.includes(id))
}
export function validGuardSkins(p:Wardrobe){
 const {unlocked,equipped}=p.guardSkins
 if(!Array.isArray(unlocked)||!Array.isArray(equipped)||equipped.length!==guards.length||
    unlocked.length>byId.size||new Set(unlocked).size!==unlocked.length)return false
 return unlocked.every(id=>{
  const s=byId.get(id)
  return s&&(!('guard' in s)||p.levels[s.guard]>=s.level)
 })&&equipped.every((id,i)=>id===null||canEquip(p,i,id))
}
export function buyGuardSkin(p:Wardrobe,guard:number,id:string){
 const s=appearanceFor(guard,id)
 if(!s||!s.price||!p.levels[guard]||('level' in s&&p.levels[guard]<s.level)||
    p.gems<s.price||p.guardSkins.unlocked.includes(id))return false
 p.gems-=s.price
 p.guardSkins.unlocked.push(id)
 return true
}
export function equipGuardSkin(p:Wardrobe,guard:number,id:string|null){
 if(!canEquip(p,guard,id))return false
 p.guardSkins.equipped[guard]=id
 return true
}

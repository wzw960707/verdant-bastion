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
type Motif=keyof typeof palettes
type Design=readonly [name:string,motif:Motif]
type Collection=readonly [Design,Design,Design]
export type GuardSkin={
 readonly id:string
 readonly guard:number
 readonly name:string
 readonly rarity:'稀有'|'史诗'|'传说'
 readonly motif:Motif
 readonly colors:readonly [string,string,string]
 readonly level:number
 readonly price:number
}

// Each row follows the permanent guard ID. Changing a display name or palette
// must never invalidate the ID recorded by an older save.
const designs:Collection[]=[
 [['樱雨轻弓','blossom'],['霜林游侠','frost'],['月影追风','moon']],
 [['潮汐银铃','tide'],['绯樱摇铃','blossom'],['星夜祈愿','moon']],
 [['琥珀树心','dawn'],['冰川堡垒','frost'],['熔岩古木','ember']],
 [['雪原白焰','frost'],['花火祭典','blossom'],['月食灵狐','moon']],
 [['碧海巡翼','tide'],['紫晶飞羽','moon'],['赤日天龙','ember']],
 [['金羽司书','dawn'],['深海密语','tide'],['绯夜占星','blossom']],
 [['桃枝春露','blossom'],['琉璃雪沫','frost'],['金湾歌姬','dawn']],
 [['青苔小伞','tide'],['暮夜幻菇','moon'],['鎏金流星','dawn']],
 [['极地雄狮','frost'],['暗月王座','moon'],['红莲战旗','blossom']],
 [['焰风信使','ember'],['绿洲旅人','tide'],['金曦逐日','dawn']],
 [['珊瑚铁甲','blossom'],['焰心机匣','ember'],['冰极磁环','frost']],
 [['紫电刀客','moon'],['烈火长歌','ember'],['雪境无痕','frost']],
 [['流萤灯会','tide'],['冰灯初雪','frost'],['樱花万盏','blossom']],
 [['花舟踏浪','blossom'],['龙焰竞渡','ember'],['月河祭司','moon']],
 [['桂花金弦','dawn'],['冰轮玉笛','frost'],['碧海潮生','tide']],
 [['薄荷软糖','tide'],['葡萄魔咒','moon'],['琥珀糖屋','dawn']],
 [['春日来信','blossom'],['金印驿使','dawn'],['赤焰快递','ember']],
 [['落日帆影','ember'],['星海罗盘','moon'],['冰洋船长','frost']],
 [['花间微光','blossom'],['天河月晕','moon'],['晨星引路','dawn']],
 [['霜田巡夜','frost'],['红枫谷仓','ember'],['星月丰年','moon']]
]
const tiers=[
 {key:'recruit',rarity:'稀有',level:1,price:0},
 {key:'veteran',rarity:'史诗',level:3,price:0},
 {key:'legend',rarity:'传说',level:1,price:25}
] as const
const collections=designs.map((row,guard)=>row.map(([name,motif],i):GuardSkin=>{
 const {key,...tier}=tiers[i]
 return {id:'guard-'+guard+'-'+key,guard,name,motif,colors:palettes[motif],...tier}
}))
export const guardSkins:readonly GuardSkin[]=collections.flat()
const byId=new Map(guardSkins.map(s=>[s.id,s]))
export function skinsFor(guard:number):readonly GuardSkin[]{return collections[guard]??[]}
export function skinForGuard(guard:number,id?:string|null){
 const skin=id?byId.get(id):undefined
 return skin?.guard===guard?skin:undefined
}
export const teamHue=[0,-38,94,206] as const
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
export function validGuardSkins(p:Wardrobe){
 const {unlocked,equipped}=p.guardSkins
 if(!Array.isArray(unlocked)||!Array.isArray(equipped)||equipped.length!==guards.length||
    unlocked.length>guardSkins.length||new Set(unlocked).size!==unlocked.length)return false
 return unlocked.every(id=>{
  const s=byId.get(id)
  return s&&p.levels[s.guard]>=s.level
 })&&equipped.every((id,i)=>id===null||skinForGuard(i,id)&&unlocked.includes(id))
}
export function buyGuardSkin(p:Wardrobe,guard:number,id:string){
 const s=skinForGuard(guard,id)
 if(!s||!s.price||p.levels[guard]<s.level||p.gems<s.price||p.guardSkins.unlocked.includes(id))return false
 p.gems-=s.price
 p.guardSkins.unlocked.push(id)
 return true
}
export function equipGuardSkin(p:Wardrobe,guard:number,id:string|null){
 if(!Number.isInteger(guard)||!p.levels[guard])return false
 if(id!==null&&(!skinForGuard(guard,id)||!p.guardSkins.unlocked.includes(id)))return false
 p.guardSkins.equipped[guard]=id
 return true
}

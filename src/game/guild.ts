import {setRelicState} from './loadout'
import {relics as designs,relicCount} from './relics'
import {bossId,bossNames,elements,goods,monsters,relics} from './content'
import {calendar} from './levels'
import type {Profile} from './profile'

export const guildName='森誓公会'
export const guildBossReward={coins:120,gems:5,contribution:50} as const
export const guildRaid={maxHp:1800,damage:200,killsPerOrder:40,orders:6,contribution:5} as const

// A different member joins each phase. As in battle, phases start at 68% and 34% HP.
const allies=[
 {name:'鹿栖',guard:0,damage:90},
 {name:'云间舟',guard:3,damage:120},
 {name:'蓝雀',guard:5,damage:150}
] as const

export const guildTaskDefinitions=[
 {key:'watch',period:'daily',name:'巡守林道',goal:'击退潮群',metric:'kills',need:40,contribution:10},
 {key:'supply',period:'daily',name:'驰援前哨',goal:'部署守卫',metric:'placed',need:8,contribution:10},
 {key:'dawn',period:'daily',name:'守至天明',goal:'战斗胜利',metric:'wins',need:1,contribution:15},
 {key:'rally',period:'weekly',name:'集结号角',goal:'出击公会首领',metric:'raids',need:3,contribution:25},
 {key:'tide',period:'weekly',name:'清剿潮群',goal:'击退潮群',metric:'kills',need:300,contribution:35},
 {key:'victory',period:'weekly',name:'连捷战报',goal:'战斗胜利',metric:'wins',need:5,contribution:40}
] as const

export const guildShop=[
 {key:'dew',name:goods[0].name,icon:goods[0].icon,desc:goods[0].desc,cost:15,limit:3,reward:{bag:0}},
 {key:'heart',name:goods[1].name,icon:goods[1].icon,desc:goods[1].desc,cost:25,limit:2,reward:{bag:1}},
 {key:'leaf',name:goods[2].name,icon:goods[2].icon,desc:goods[2].desc,cost:10,limit:4,reward:{bag:2}},
 {key:'purse',name:'林间钱袋',icon:'coin',desc:'获得 120 金币',cost:35,limit:3,reward:{coins:120}},
 {key:'crystals',name:'幻晶簇',icon:'crystal',desc:'获得 8 幻晶',cost:55,limit:2,reward:{gems:8}},
 {key:'pact',name:relics[2].name,icon:relics[2].icon,desc:relics[2].desc,cost:65,limit:1,reward:{relic:2}}
] as const
export const GUILD_BOSS=guildRaid
export const GUILD_TASKS=guildTaskDefinitions
export const GUILD_SHOP=guildShop

// Keep receipts in the same save transaction as their rewards. The v2 decoder
// drops extra fields. Version the price table with the IDs so historical
// purchases never change value when a new shop is introduced.
const prefix='guild/v1/'
const strikeKey=(slot:number)=>'strike-'+slot
const shopKey=(key:string,slot:number)=>'shop-'+key+'-'+slot
const credits=new Map<string,{period:'daily'|'weekly';amount:number}>()
for(const t of guildTaskDefinitions)credits.set(t.key,{period:t.period,amount:t.contribution})
for(let i=1;i<=guildRaid.orders;i++)credits.set(strikeKey(i),{period:'weekly',amount:guildRaid.contribution})
credits.set('chest',{period:'weekly',amount:guildBossReward.contribution})
for(const item of guildShop){
 for(let i=1;i<=item.limit;i++)credits.set(shopKey(item.key,i),{period:'weekly',amount:-item.cost})
}

function balance(receipts:Set<string>){
 let earned=0,spent=0,purchases=0,bossChests=0
 for(const id of receipts){
  if(!id.startsWith(prefix))continue
  const [period,key,extra]=id.slice(prefix.length).split('/')
  const entry=credits.get(key)
  if(!entry||extra!==undefined)continue
  if(entry.period==='daily'?!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(period):!/^w(0|[1-9]\d{0,7})$/.test(period))continue
  if(entry.amount<0){spent-=entry.amount;purchases++}
  else earned+=entry.amount
  if(key==='chest')bossChests++
 }
 return {contribution:Math.max(0,earned-spent),earned,spent,purchases,bossChests}
}

function strike(hp:number){
 const phase=hp>guildRaid.maxHp*.68?1:hp>guildRaid.maxHp*.34?2:3
 const ally=allies[phase-1]
 const personal=Math.min(hp,guildRaid.damage)
 const support=Math.min(hp-personal,ally.damage)
 return {phase,ally,personal,support,damage:personal+support}
}

function bossStatus(p:Profile,week:number,weekly:string,receipts:Set<string>){
 // calendar().week is the Monday's day serial, so advancing one week changes
 // the rotation while a seven-day interval remains the same guild season.
 const rotation=week
 const monster=monsters[bossId(rotation%bossNames.length,rotation%elements.length)]
 const {maxHp,killsPerOrder,orders}=guildRaid
 const unlocked=Math.min(orders,1+Math.floor(p.weekly[0]/killsPerOrder))
 let hp:number=maxHp,personal=0,support=0,attacks=0
 while(hp>0&&attacks<orders&&receipts.has(weekly+strikeKey(attacks+1))){
  const hit=strike(hp)
  hp-=hit.damage
  personal+=hit.personal
  support+=hit.support
  attacks++
 }
 const remaining=Math.max(0,unlocked-attacks)
 const chestId=weekly+'chest'
 return {monster,hp,maxHp,personal,support,attacks,remaining,defeated:hp===0,
  next:hp?strike(hp):null,attackId:hp&&remaining?weekly+strikeKey(attacks+1):null,
  killsNeeded:hp&&unlocked<orders?unlocked*killsPerOrder-p.weekly[0]:0,
  chestId,claimed:receipts.has(chestId)}
}

/** Read-only view of the profile's local day and Monday-based week, set by rollover(). */
export function guildState(p:Profile){
 const {day,week}=p.day?p:calendar()
 const daily=prefix+day+'/',weekly=prefix+'w'+week+'/'
 const receipts=new Set(p.claims.filter(id=>id.startsWith(prefix)))
 const account=balance(receipts)
 const boss=bossStatus(p,week,weekly,receipts)
 const tasks=guildTaskDefinitions.map(t=>{
  const id=(t.period==='daily'?daily:weekly)+t.key
  const [kills,wins,placed]=p[t.period]
  const value={kills,wins,placed,raids:boss.attacks}[t.metric]
  const claimed=receipts.has(id)
  return {...t,id,value,claimed,ready:!claimed&&value>=t.need}
 })
 const shop=guildShop.map(item=>{
  let bought=0
  while(bought<item.limit&&receipts.has(weekly+shopKey(item.key,bought+1)))bought++
  const left=item.limit-bought
  const id=weekly+shopKey(item.key,bought+1)
  return {...item,id,left,available:left>0&&account.contribution>=item.cost}
 })
 return {...account,boss,tasks,shop}
}
export type GuildState=ReturnType<typeof guildState>

// Use the slot ID shown to the player. Replaying an old click cannot consume
// another order, buy a second item or apply to a new week after rollover.
export function attackGuildBoss(p:Profile,id:string){
 if(!id||guildState(p).boss.attackId!==id)return false
 p.claims.push(id)
 return true
}

export function claimGuildTask(p:Profile,id:string){
 if(!guildState(p).tasks.some(t=>t.id===id&&t.ready))return false
 p.claims.push(id)
 return true
}

export function claimGuildBossReward(p:Profile,id:string){
 const boss=guildState(p).boss
 if(id!==boss.chestId||!boss.defeated||boss.claimed)return false
 if(p.coins+guildBossReward.coins>1e8||p.gems+guildBossReward.gems>1e8)return false
 p.coins+=guildBossReward.coins
 p.gems+=guildBossReward.gems
 p.claims.push(id)
 return true
}

export function buyGuildItem(p:Profile,id:string){
 const item=guildState(p).shop.find(i=>i.id===id)
 if(!item?.available)return false
 const r=item.reward
 if('bag' in r){
  if(p.bag[r.bag]>=1e8)return false
  p.bag[r.bag]++
 }else if('relic' in r){
  const id=designs[r.relic].id
  if(relicCount(p.relicState,id)>=1e8)return false
  setRelicState(p,{...p.relicState,bag:{...p.relicState.bag,[id]:(p.relicState.bag[id]??0)+1}})
 }else if('coins' in r){
  if(p.coins+r.coins>1e8)return false
  p.coins+=r.coins
 }else{
  if(p.gems+r.gems>1e8)return false
  p.gems+=r.gems
 }
 p.claims.push(id)
 return true
}

// Descriptive aliases keep this module convenient for screens and for callers
// that prefer verbs matching the copy shown in the UI.
export const getGuildState=guildState
export const guildBossProgress=(p:Profile)=>guildState(p).boss
export const raidGuildBoss=attackGuildBoss
export const claimGuildQuest=claimGuildTask
export const redeemGuildItem=buyGuildItem

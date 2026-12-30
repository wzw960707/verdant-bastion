import {bossId,bossNames,elements,eventDefinitions} from './content'
import {guildState,type GuildState} from './guild'
import type {Profile} from './profile'
import {masteryKey} from './content'
import {bossRush,bossRushTitle,mainLevels} from './worlds'

type AchievementDefinition={
 id:string
 name:string
 description:string
 hint?:string
 need:number
 value:(p:Profile,guild:GuildState)=>number
 coins:number
 gems:number
 title:string
}

// Only permanent records count. This also unlocks honors for old saves, even
// when the player didn't visit the guild at the time of the accomplishment.
function mostBossElements(p:Profile){
 const seen=new Set(p.seen)
 return Math.max(...bossNames.map((_,kind)=>elements.filter((_,el)=>seen.has(bossId(kind,el))).length))
}

function threeDifficulties(p:Profile){
 const cleared=new Set(p.cleared)
 return Number(mainLevels.some(stage=>cleared.has(stage.id)&&cleared.has('elite-'+stage.id)&&cleared.has('abyss-'+stage.id))||p.stars.some((_,i)=>['story','elite','abyss'].every(mode=>cleared.has(mode+'-'+i))))
}

export const achievementDefinitions:readonly AchievementDefinition[]=[
 {id:'dawn',name:'初战告捷',description:'赢得第一场战斗',need:1,value:p=>p.wins,
  coins:40,gems:2,title:'新芽守卫'},
 {id:'chapter',name:'一路繁星',description:'主线前八关全部获得三星',need:8,value:p=>Math.max(...[p.stars,p.worldStars].map(stars=>stars.slice(0,8).filter(n=>n===3).length)),
  coins:120,gems:6,title:'引星人'},
 {id:'journey',name:'翠境远征',description:'通关 48 关战役',need:48,value:p=>p.stars.filter(Boolean).length+p.worldStars.filter(Boolean).length,
  coins:300,gems:15,title:'翠境守望者'},
 {id:'worlds',name:'长夜尽头',description:'通关六大世界全部主线',need:mainLevels.length,value:p=>p.worldStars.filter(Boolean).length,
  coins:600,gems:30,title:'星舟领航者'},
 {id:'thrones',name:bossRushTitle,description:`完成全部 ${bossRush.waves.length} 波首领连战，在同一局击败 ${bossRush.objective.bosses.length} 位不同的首领，不能漏掉任何一位`,need:1,value:p=>Number(p.cleared.includes(bossRush.id)),
  coins:300,gems:15,title:'王座终结者'},
 {id:'squad',name:'百炼成军',description:'将六名守卫升至 5 级',need:6,value:p=>p.levels.filter(n=>n>=5).length,
  coins:100,gems:5,title:'练兵官'},
 {id:'garden',name:'温室常青',description:'累计收获 30 株作物',need:30,value:p=>p.harvest,
  coins:65,gems:3,title:'花圃主人'},
 {id:'endless',name:'长夜灯塔',description:'无尽深渊抵达第 15 波',need:15,value:p=>p.best,
  coins:150,gems:8,title:'长夜掌灯人'},
 {id:'festival',name:'四时来信',description:'收集四种不同的节日徽章',need:4,value:p=>new Set(p.eventBadges).size,
  coins:100,gems:5,title:'节庆使者'},
 {id:'oath',name:'同袍之誓',description:'累计获得 100 点公会贡献',need:100,value:(_,g)=>g.earned,
  coins:80,gems:4,title:'森誓骑士'},
 {id:'raid',name:'众志成城',description:'领取一次公会首领宝箱',need:1,value:(_,g)=>g.bossChests,
  coins:80,gems:4,title:'破阵先锋'},
 {id:'merchant',name:'满载而归',description:'在公会商店累计兑换 10 次',need:10,value:(_,g)=>g.purchases,
  coins:90,gems:4,title:'林海行商'},
 {id:'secret-1',name:'第一片星空',description:'主线第一关取得三星',hint:'回到旅途的起点，让三颗星同时亮起。',need:1,
  value:p=>Number(p.stars[0]===3||p.worldStars[0]===3),coins:60,gems:3,title:'晨星之子'},
 {id:'secret-2',name:'三重回响',description:'同一关通关主线、精英和深渊三种难度',hint:'同一处战场，留下三种难度的足迹。',need:1,
  value:threeDifficulties,coins:160,gems:8,title:'破境者'},
 {id:'secret-3',name:'五色真身',description:'图鉴发现同一首领的五种元素形态',hint:'同一张面孔，藏在五种元素之中。',need:elements.length,
  value:mostBossElements,coins:140,gems:7,title:'万象观测者'},
 {id:'secret-4',name:'灯月相映',description:'完成新春与中秋战场的技艺挑战并通关',hint:'红灯笼与桂花月，各有一门技艺。',need:2,
  value:p=>eventDefinitions.filter(e=>(e.id==='spring-festival'||e.id==='moon-tide')&&p.claims.includes(masteryKey(e.id))).length,
  coins:120,gems:6,title:'执灯邀月人'},
 {id:'secret-5',name:'三周战旗',description:'累计领取三次公会首领宝箱',hint:'三面不同周的讨伐战旗，见证同袍的约定。',need:3,
  value:(_,g)=>g.bossChests,coins:180,gems:9,title:'森誓统领'}
]

const rewardKey=(id:string)=>'honor/'+id
const wornPrefix='title/equipped/'

/** Public view. Locked secrets disclose only a stable number and a clue. */
export function achievements(p:Profile,guild=guildState(p)){
 return achievementDefinitions.map(a=>{
  const claimed=p.claims.includes(rewardKey(a.id))
  const value=claimed||p.unlockedAchievements.includes(a.id)?a.need:Math.min(a.need,a.value(p,guild))
  const unlocked=value>=a.need
  if(a.hint&&!unlocked){
   return {id:a.id,name:'隐藏成就',description:a.hint,hidden:true,unlocked:false,claimed:false,
    value:null,need:null,reward:null,title:null} as const
  }
  return {id:a.id,name:a.name,description:a.description,hidden:!!a.hint,unlocked,claimed,
   value,need:a.need,reward:{coins:a.coins,gems:a.gems},title:a.title}
 })
}
export function syncAchievements(p:Profile,guild=guildState(p)){
 const names:string[]=[]
 for(const a of achievements(p,guild)){
  if(!a.unlocked||p.unlockedAchievements.includes(a.id))continue
  p.unlockedAchievements.push(a.id)
  if(!a.claimed)names.push(a.name)
 }
 return names
}
export type Achievement=ReturnType<typeof achievements>[number]

export function claimAchievement(p:Profile,id:string){
 const a=achievements(p).find(entry=>entry.id===id)
 if(!a?.unlocked||a.claimed||!a.reward)return false
 const {coins,gems}=a.reward
 if(p.coins+coins>1e8||p.gems+gems>1e8)return false
 p.coins+=coins
 p.gems+=gems
 p.claims.push(rewardKey(id))
 return true
}

// A title shares its achievement's stable ID and is awarded with the currency.
export function playerTitles(p:Profile){
 const owned=achievementDefinitions.filter(a=>p.claims.includes(rewardKey(a.id)))
 const worn=owned.find(a=>p.claims.includes(wornPrefix+a.id))
 return owned.map(a=>({id:a.id,name:a.title,source:a.name,hidden:!!a.hint,equipped:a===worn}))
}

export function equippedTitle(p:Profile){
 return playerTitles(p).find(t=>t.equipped)??null
}

export function equipTitle(p:Profile,id:string|null){
 const titles=playerTitles(p)
 if(id!==null&&!titles.some(t=>t.id===id))return false
 if((titles.find(t=>t.equipped)?.id??null)===id)return false
 p.claims=p.claims.filter(key=>!key.startsWith(wornPrefix))
 if(id!==null)p.claims.push(wornPrefix+id)
 return true
}

export const ACHIEVEMENTS=achievementDefinitions
export const getAchievements=achievements
export const achievementState=achievements
export const claimAchievementReward=claimAchievement
export const getTitles=playerTitles
export const titles=playerTitles
export const equipPlayerTitle=equipTitle

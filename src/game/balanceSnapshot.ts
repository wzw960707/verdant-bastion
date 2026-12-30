import {calculateBaseBonuses} from './base'
import type {Battle} from './battle'
import {elements,eventDefinitions,goods,guards,mods,terrains,weathers} from './content'
import {label,levelObjective,repeatResistance,waveScale} from './levels'
import {squadBonuses} from './loadout'
import {guardBonuses,stats,type Profile} from './profile'
import {calculateRelicBonuses,relicById,relicLoadout,relicSets} from './relics'
import {guardColors,guardSkins,previewGuardSkin,skinDyes} from './skins'

const rounded=(value:number)=>Number(value.toFixed(4))

function wardrobeSummary(p:Profile){
 const owned=new Set(p.guardSkins.unlocked)
 const colors=guardColors.filter(color=>color.id!==null)
 const count=(styles:readonly {id:string}[])=>({
  unlocked:styles.filter(s=>owned.has(s.id)).length,total:styles.length,
 })
 // Count shared colours once. Available excludes locked prerequisites, while
 // remaining includes the entire catalogue. Neither is a historical receipt.
 let totalGems=0,remainingGems=0,availableGems=0,affordableCount=0
 for(const s of [...guardSkins,...colors,...skinDyes]){
  totalGems+=s.price
  if(!s.price||owned.has(s.id))continue
  remainingGems+=s.price
  const offer=previewGuardSkin(p,'guard' in s?s.guard:p.team[0],s.id)
  if(!offer||offer.requirement)continue
  availableGems+=s.price
  if(!offer.locked)affordableCount++
 }
 return {skins:count(guardSkins),colors:count(colors),dyes:count(skinDyes),
  totalGems,remainingGems,availableGems,affordableCount}
}

function battleSummary(b:Battle){
 const l=b.level
 return {
  level:{
   key:l.key,name:l.name,label:label(l),mode:l.mode,seed:l.seed,
   objective:levelObjective(l),map:l.world?.map.kind??terrains[l.terrain],
   weather:weathers[l.weather],modifier:mods[l.mod],disaster:b.disaster.theme.name,
  },
  // Match the HUD's one-based wave. An endless run has no final wave.
  wave:b.wave+1,totalWaves:Number.isFinite(b.total)?b.total:null,phase:b.phase,
  elapsedSeconds:rounded(b.time),waveSeconds:rounded(b.waveTime),
  hp:b.hp,wards:b.ward.filter(Boolean).length,energy:rounded(b.energy),
  dewPerSecond:rounded(b.rate),meteorCooldownSeconds:rounded(b.starCD),
  kills:b.kills,bossKills:b.bossKills,escaped:b.escaped,placed:b.placed,
  enemiesAlive:b.enemies.filter(e=>e.hp>0).length,
  levelScale:rounded(l.scale),waveScale:rounded(waveScale(l,b.wave)),
  repeatResistance:rounded(repeatResistance(l,b.wave)),
  evolutions:b.evolved,ultimates:b.ultimates,
  boons:Object.fromEntries(Object.entries(b.build.stacks).filter(([,count])=>count>0)),
  reactions:Object.fromEntries(b.fields.counts),
 }
}

/** Only project balance data. A battle keeps its starting loadout, while
 * consumables and currency live on the latest committed profile. */
export function balanceSnapshot(p:Profile,battle:Battle|null){
 const roster=battle?.profile??p
 const squad=squadBonuses(roster)
 const items=relicLoadout(roster.relicState,roster.team)
 const relics=calculateRelicBonuses(items)
 return {
  saveVersion:p.v,
  battle:battle?battleSummary(battle):null,
  team:roster.team.map((id,slot)=>{
   const guard=guards[id]
   const {hp,atk,cd,cost,passive}=stats(roster,id,guardBonuses(roster,id,squad))
   const item=items[slot]?relicById(items[slot]):undefined
   const deployed=battle?.units.filter(u=>u.id===id&&!u.tree&&u.hp>0)
   return {
    id,name:guard.name,element:elements[guard.el],level:roster.levels[id],skinId:roster.guardSkins.equipped[id],
    advancementRank:roster.advancementRanks[id],talent:roster.talents[id],
    passive:passive.unlocked?passive.description:null,
    stats:{hp,atk,cd:rounded(cd),cost},
    relic:item?{id:item.id,name:item.name,set:item.setId,scope:item.scope,effects:{...item.effects}}:null,
    ...(battle&&deployed&&{
     deployed:deployed.length,evolutions:deployed.flatMap(u=>u.evolution?[u.evolution.id]:[]),
     trait:battle.build.traits.get(id)??null,attackPercent:battle.attackPercent(id),deployCost:battle.cost(id),
    }),
   }
  }),
  base:{levels:{...roster.baseLevels},bonuses:calculateBaseBonuses(roster.baseLevels)},
  relics:{
   sets:relics.sets.filter(s=>s.count>0).map(s=>({...s,name:relicSets[s.id].name})),
   teamBonuses:relics.team,
  },
  // The combined team effects already include the base, sets and bonus caps.
  teamBonuses:{...(battle?.bonuses??squad.team)},
  wardrobe:wardrobeSummary(p),
  resources:{
   coins:p.coins,gems:p.gems,prismStones:p.prismStones,parts:{...p.parts},seasonXp:p.xp,
   bag:Object.fromEntries(goods.map(({name},i)=>[name,p.bag[i]])),
   eventTokens:Object.fromEntries(eventDefinitions.map(({id})=>[id,p.eventTokens[id]])),
  },
  progress:{
   wins:p.wins,kills:p.kills,placed:p.placed,harvest:p.harvest,bestEndlessWave:p.best,
   storyClears:p.stars.filter(Boolean).length,worldClears:p.worldStars.filter(Boolean).length,
  },
 }
}

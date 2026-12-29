import {calculateBaseBonuses} from './base'
import {relics as originals} from './content'
import type {Profile} from './profile'
import {calculateRelicBonuses, relicLoadout, relics, type RelicState} from './relics'

// v3 owns exactly one inventory. The two numeric views remain available to
// the classic guard/shop screens and never contribute an additional bonus.
export function setRelicState(p:Profile,state:RelicState){
 p.relicState=state
 p.relics=originals.map((_,i)=>state.bag[relics[i].id]??0)
 p.equipment=state.equipment.map(id=>originals.findIndex((_,i)=>relics[i].id===id))
}

export function squadBonuses(p:Profile){
 const items=relicLoadout(p.relicState,p.team)
 return calculateRelicBonuses(items,calculateBaseBonuses(p.baseLevels))
}

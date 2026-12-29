import {eventDefinitions,type EventId} from '../../game/content'
import {eventBadgeIcons,eventCurrencyIcons,eventItemIcons,festivalItemIcons,type IconName} from '../items'
import type {Ink} from '../paint'
import {brush,type FestivalArt,type Illustration} from './brush'
import {spring} from './spring'
import {dragonBoat} from './dragonBoat'
import {moon} from './moon'
import {halloween} from './halloween'
import {winter} from './winter'
import {pool} from './pool'
import {firefly} from './firefly'
import {harvest} from './harvest'

// Use the roster's explicit IDs. Families 16–19 mean something else in
// campaign battles, and the order of the events can change in the lobby.
const art:Record<EventId,FestivalArt>={
 'spring-festival':spring,'dragon-boat':dragonBoat,'moon-tide':moon,halloween,
 'ice-festival':winter,'pool-party':pool,'firefly-festival':firefly,'harvest-night':harvest
}
export type FestivalIconSet={items:readonly [IconName,IconName,IconName];action:IconName;currency:IconName;badge:IconName}
// Keep icon selection keyed by the explicit event ID, just like actor art.
// This prevents a future archive rotation from pairing one festival's reward
// with another festival's badge or battle skill.
export const festivalIcons:Record<EventId,FestivalIconSet>={
 'spring-festival':{items:festivalItemIcons[0],action:eventItemIcons[0],currency:eventCurrencyIcons[0],badge:eventBadgeIcons[0]},
 'dragon-boat':{items:festivalItemIcons[1],action:eventItemIcons[1],currency:eventCurrencyIcons[1],badge:eventBadgeIcons[1]},
 'moon-tide':{items:festivalItemIcons[2],action:eventItemIcons[2],currency:eventCurrencyIcons[2],badge:eventBadgeIcons[2]},
 halloween:{items:festivalItemIcons[3],action:eventItemIcons[3],currency:eventCurrencyIcons[3],badge:eventBadgeIcons[3]},
 'ice-festival':{items:festivalItemIcons[4],action:eventItemIcons[4],currency:eventCurrencyIcons[4],badge:eventBadgeIcons[4]},
 'pool-party':{items:festivalItemIcons[5],action:eventItemIcons[5],currency:eventCurrencyIcons[5],badge:eventBadgeIcons[5]},
 'firefly-festival':{items:festivalItemIcons[6],action:eventItemIcons[6],currency:eventCurrencyIcons[6],badge:eventBadgeIcons[6]},
 'harvest-night':{items:festivalItemIcons[7],action:eventItemIcons[7],currency:eventCurrencyIcons[7],badge:eventBadgeIcons[7]}
}
const cast=new Map<number,Illustration>()
for(const event of eventDefinitions){
 const group=art[event.id]
 cast.set(event.guard,group.guard)
 event.enemyIds.forEach((id,i)=>cast.set(id,group.enemies[i]))
 cast.set(event.boss,group.boss)
}

export function drawFestivalActor(c:Ink,id:number,pose:number,wing:number,blink:boolean,hit:boolean,stage=0){
 const draw=cast.get(id)
 if(!draw)return
 const p=brush(c,pose,wing,blink,hit,stage)
 // Compress through the feet on impact while the individual joints animate.
 p.pivot(80,145,0,()=>draw(p),hit?1.018:1,hit?.95:1)
}

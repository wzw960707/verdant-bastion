import {eventDefinitions,type EventId} from '../../game/content'
import type {IconName} from '../items/catalog'
export {festivalIcons} from '../items/catalog'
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

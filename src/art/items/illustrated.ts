import type {Ink} from '../paint'
import type {IconName} from './catalog'
import {cachedIcon,item as standardItem} from './draw'
import {drawExpeditionIcon,isExpeditionIcon} from './expedition'
import {drawFestivalIcon,isFestivalAction,isFestivalIcon} from './festival'

export function item(c:Ink,key:IconName){
 if(isExpeditionIcon(key))return drawExpeditionIcon(c,key,item)
 if(isFestivalIcon(key))return drawFestivalIcon(c,key)
 standardItem(c,key)
}

export function iconCanvas(name:IconName){
 // Only the eight poster illustrations are enlarged on high-density screens.
 return cachedIcon(name,item,isFestivalAction(name)?2:1)
}

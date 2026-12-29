import type {Battle,Enemy} from '../src/game/battle'
import {BOARD_COLS,clamp} from '../src/game/content'

// Enemies enter at x=9.4 and can move just past x=0 before leaving the field.
export const targetColumn=(x:number)=>clamp(Math.floor(x),0,BOARD_COLS-1)

export function castMeteor(b:Battle,lead:Enemy){
 const col=targetColumn(lead.x)
 const error=b.meteor(col,lead.y)
 if(error)throw new Error(b.level.key+' meteor ('+col+', '+lead.y+'): '+error)
}

// A conservative player favours broadly useful damage and tempo over
// conditional powers. Use the actual offer, including on endless runs.
export function pickBoon(b:Battle){
 if(!b.drafting)return
 const choices=b.build.choices
 const choice=choices.find(c=>c.id==='sunlight')??choices.find(c=>c.id==='drill')??
  choices.find(c=>c.card.category!=='风险')??choices[0]
 if(choices.length!==3||!b.chooseBoon(choice))throw new Error(b.level.key+' invalid draft on wave '+(b.wave+1))
}

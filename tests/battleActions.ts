import type {Battle,Enemy} from '../src/game/battle'
import {BOARD_COLS,clamp} from '../src/game/content'
import {decode,fresh,upgrade} from '../src/game/profile'

// Buy a regular guard with the starting coins and replace the sixth slot,
// exactly as in the roster. Never widen the starter squad or grant levels.
export function squadFor(guard:number){
 const p=fresh()
 if(p.team.includes(guard))return p
 if(!upgrade(p,guard))throw Error('Cannot recruit guard '+guard)
 p.team[5]=guard
 return decode(JSON.stringify(p))
}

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

// From an untouched roster, the first two selections unlock the recruit's
// own unit card on wave five. No save edits or assumed 100-kill clears.
export function chooseOpeningPath(b:Battle){
 const opener=b.profile.team.some(id=>id===8||id===9)?'fracture':'chill'
 for(const id of [opener,'tax']){
  b.advance(90)
  const choice=b.build.choices.find(c=>c.id===id)
  if(!choice||!b.chooseBoon(choice))throw Error('Missing opening choice '+id)
 }
 b.advance(90)
}

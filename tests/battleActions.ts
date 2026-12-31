import type {Battle,Enemy} from '../src/game/battle'
import {BOARD_COLS,clamp,guards} from '../src/game/content'
import {decode,fresh,replaceTeamGuard,upgrade} from '../src/game/profile'

// Six-slot mechanics and historical saves use the original full formation.
export function fullSquad(){
 return {...fresh(),teamSlots:6,team:[0,1,2,3,4,5]}
}

export function squadFor(guard:number){
 const p=fullSquad()
 if(p.team.includes(guard))return p
 if(guards[guard].event){
  // A first-clear reward is required for these slots. They cannot be bought.
  p.eventGuards.push(guard)
  p.levels[guard]=1
 }else if(!upgrade(p,guard))throw Error('Cannot recruit guard '+guard)
 if(!replaceTeamGuard(p,5,guard))throw Error('Cannot deploy guard '+guard)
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

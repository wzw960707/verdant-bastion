import type {Battle,Enemy} from '../src/game/battle'
import type {BoonId} from '../src/game/boons'
import {BOARD_COLS,clamp,guards} from '../src/game/content'
import {decode,fresh,replaceTeamGuard,upgrade} from '../src/game/profile'

// Six-slot mechanics and historical saves use the original full formation.
export function fullSquad(){
 return {...fresh(),teamSlots:6,team:[0,1,2,3,4,5]}
}

export function squadFor(guard:number,slot=5){
 const p=fullSquad()
 if(p.team.includes(guard))return p
 if(guards[guard].event){
  // A first-clear reward is required for these slots. They cannot be bought.
  p.eventGuards.push(guard)
  p.levels[guard]=1
 }else if(!upgrade(p,guard))throw Error('Cannot recruit guard '+guard)
 if(!replaceTeamGuard(p,slot,guard))throw Error('Cannot deploy guard '+guard)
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

// The roster and combat state affect each draw. Play the specified path
// and leave the fifth-wave card in hand for the test to confirm.
export function openingOffer(b:Battle,first:BoonId,second:BoonId,target:BoonId){
 function draw(id:BoonId,wave:number){
  b.advance(90)
  const choice=b.build.choices.find(c=>c.id===id)
  if(!b.drafting||b.wave+1!==wave||!choice){
   const offered=b.build.choices.map(c=>c.id).join(', ')
   throw Error(`Expected ${id} on wave ${wave}, got ${b.phase} on wave ${b.wave+1} with [${offered}]`)
  }
  return choice
 }
 if(!b.chooseBoon(draw(first,1)))throw Error('Cannot choose '+first)
 if(!b.chooseBoon(draw(second,3)))throw Error('Cannot choose '+second)
 return draw(target,5)
}

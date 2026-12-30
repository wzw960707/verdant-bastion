// Full deterministic runs with the starter team and the public battle actions.
import {strict as assert} from 'node:assert'
import {Battle} from '../src/game/battle'
import {eventDefinitions} from '../src/game/content'
import {makeLevel} from '../src/game/levels'
import {fresh,decode,settle} from '../src/game/profile'
import {pickBoon,castMeteor,targetColumn} from './battleActions'

// Use a starter attacker that fits the event. An owl in lanes 2 and 4
// covers the whole board before we start filling the gaps.
export function deployFestivalGuard(b:Battle){
 const id=[0,3,5,4].find(id=>b.disaster.matches(id))!
 for(let col=0;col<4;col++)for(const row of [1,3,2,0,4])if(!b.deploy(id,col,row))return
}

export function playFestival(i:number,p=fresh()){
 const event=eventDefinitions[i]
 const b=new Battle(makeLevel('event',i),p),f=b.festival!
 let masteryTime:number|undefined,masteryWave:number|undefined
 function recordMastery(){
  if(masteryTime===undefined&&f.mastered){
   masteryTime=b.time
   masteryWave=b.wave+1
  }
 }
 b.start()
 while(b.active&&b.time<b.total*40){
  const living=b.enemies.filter(e=>e.hp>0&&e.x<=9).sort((a,z)=>a.x-z.x)
  if(!f.mastered&&!f.cooldown){
   if(f.kind==='harvest'){
    const ripe=f.plots.find(a=>a.age===3&&a.available)
    if(ripe)b.eventAction(ripe.col,ripe.row)
   }else if(f.kind==='river'){
    const target=living.find(a=>a.hidden)
    if(target)b.eventAction(4,target.y)
   }else if(f.kind==='moonphase'&&f.fullMoon)b.eventAction(4,2)
   else if(f.kind==='waterpark'){
    if(living.length>=3)b.eventAction(targetColumn(living[0].x),living[0].y)
   }else if(f.kind==='disguise'||f.kind==='ice'){
    const front=living.find(e=>e.x>4&&!e.hidden)
    if(front){
     const col=Math.floor(front.x-1.1)
     if(!b.deploy(2,col,front.y))b.eventAction(col,front.y)
    }
   }else if(f.kind==='lantern'){
    for(let row=0;row<5;row++)for(let col=7;col>=1;col--){
     if(living.filter(e=>e.y===row&&Math.abs(e.x-col-.5)<1.4).length>=2)b.eventAction(col,row)
    }
   }else if(f.kind==='starpath'&&b.starCD>0&&living.length){
    // Start on a visible enemy position instead of casting at three empty cells.
    const target=living[0]
    for(let k=0;k<3;k++)b.eventAction(targetColumn(target.x),(target.y+k)%5)
   }
  }
  recordMastery()
  deployFestivalGuard(b)
  if(!b.starCD&&living.length)castMeteor(b,living[0])
  b.advance(.5);pickBoon(b);b.effects.length=0
  recordMastery()
 }
 assert.equal(b.phase,'won',event.id)
 assert.equal(b.wave+1,20)
 const reward=settle(p,b.result())
 assert(reward?.mastery,event.id+' mastery not earned')
 const restored=decode(JSON.stringify(p))
 assert.equal(restored.eventTokens[event.id],reward.tokens)
 assert(masteryTime!==undefined&&masteryWave!==undefined)
 return {kind:f.kind,seconds:Math.round(b.time),hp:b.hp,kills:b.kills,masteryTime,masteryWave,tokens:reward.tokens}
}

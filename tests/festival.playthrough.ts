// Full deterministic runs with the starter team and the public battle actions.
import {strict as assert} from 'node:assert'
import {Battle} from '../src/game/battle'
import {eventDefinitions} from '../src/game/content'
import {makeLevel} from '../src/game/levels'
import {fresh,decode,settle} from '../src/game/profile'

for(const [i,event] of eventDefinitions.entries()){
 const p=fresh(),b=new Battle(makeLevel('event',i),p),f=b.festival!
 let time=0
 b.start()
 while(b.active&&b.time<480){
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
    if(living.length>=3)b.eventAction(Math.min(8,Math.floor(living[0].x)),living[0].y)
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
   }else if(f.kind==='starpath'&&b.starCD>0){
    for(const y of [0,2,4])b.eventAction(6,y)
   }
  }
  if(!time&&f.mastered)time=b.time
  for(let k=0;k<15;k++)if(!b.deploy(0,Math.floor(k/5),k%5))break
  if(!b.starCD&&living.length)b.meteor(Math.min(8,Math.floor(living[0].x)),living[0].y)
  b.advance(.5);b.effects.length=0
 }
 const reward=settle(p,b.result())
 assert.equal(b.phase,'won',event.id)
 assert(reward?.mastery,event.id+' mastery not earned')
 const restored=decode(JSON.stringify(p))
 assert.equal(restored.eventTokens[event.id],reward.tokens)
 console.log(f.kind,Math.round(b.time),'seconds, hp',b.hp,'mastery at',time.toFixed(1),'tokens',reward.tokens)
}

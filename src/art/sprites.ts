import {skinForGuard} from '../game/skins'
import {dressGuard} from './skins'
import type {EvolutionId} from '../game/evolution'
import {guards,monsterFor} from '../game/content'
import {canvas} from './paint'
import {drawEnemy} from './enemies'
import {drawGuard} from './guards'
const atlas=new Map<string,HTMLCanvasElement>()
// 0–3 idle, 4–5 strike and follow-through, 6 blink, 7–10 evolution,
// 11 the short wind-up on festival actors.
const poses=[0,0,0,0,1,.5,0,1.3,.65,-.55,.75,-.38]
const wings=[0,1,0,-1,1,0,0,-2,2,-2,2,-1]
export function sprite(id:number,enemy=false,frame=0,flash=false,form?:EvolutionId,stage=0,skinId?:string|null){
 const monster=enemy?monsterFor(id):undefined
 const festival=enemy?monster?.event:guards[id]?.event
 const phase=festival&&monster?.boss?stage:0
 const skin=enemy?undefined:skinForGuard(id,skinId)
 const key=[id,+enemy,frame,+flash,form,phase,skin?.id].join('-')
 const prev=atlas.get(key)
 if(prev)return prev
 const size=festival?(frame===0&&!flash?448:256):frame===0?352:224
 const pic=canvas(size),ctx=pic.getContext('2d')!
 ctx.scale(size/160,size/160)
 const pose=festival&&frame===2?-.09:poses[frame]??0
 const wing=wings[frame]??0
 if(enemy)drawEnemy(ctx,id,pose,wing,phase,flash)
 else drawGuard(ctx,id,pose,wing,frame===6,form,frame===7||frame===8,flash)
 if(skin)dressGuard(ctx,skin,pose,wing)
 if(flash){
  ctx.globalCompositeOperation='source-atop'
  // Preserve the dark contours and phase marks during sustained damage.
  ctx.fillStyle=festival?'#fff5ce59':'#fffbedad'
  ctx.fillRect(0,0,160,160)
 }
 if(atlas.size>=180)atlas.delete(atlas.keys().next().value!)
 atlas.set(key,pic)
 return pic
}

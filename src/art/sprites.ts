import {canvas} from './paint'
import {drawEnemy} from './enemies'
import {drawGuard} from './guards'
const atlas=new Map<string,HTMLCanvasElement>()
export function sprite(id:number,enemy=false,frame=0,flash=false){
 const key=[id,+enemy,frame,+flash].join('-')
 const prev=atlas.get(key)
 if(prev)return prev
 const size=frame===0?352:224
 const pic=canvas(size),ctx=pic.getContext('2d')!
 ctx.scale(size/160,size/160)
 const pose=frame===4?1:frame===5?.5:0
 const wing=[0,1,0,-1,1,0,0][frame]||0
 if(enemy)drawEnemy(ctx,id,pose,wing)
 else drawGuard(ctx,id,pose,wing,frame===6)
 if(flash){ctx.globalCompositeOperation='source-atop';ctx.fillStyle='#fffbedad';ctx.fillRect(0,0,160,160)}
 if(atlas.size>180)atlas.delete(atlas.keys().next().value!)
 atlas.set(key,pic)
 return pic
}


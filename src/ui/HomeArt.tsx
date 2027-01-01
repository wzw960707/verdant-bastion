import {lazy,Suspense,useLayoutEffect,useRef} from 'react'
import {ChevronLeft} from 'lucide-react'
import {drawIsland} from '../art/clearing'
import {cachedIcon,item,type StandardIcon} from '../art/items/draw'
import {cachedSprite,guardActor} from '../art/sprites/atlas'
import {guards} from '../game/content'
import type {Profile} from '../game/profile'
import {Picture} from './CanvasPicture'

const FestivalPortrait=lazy(()=>import('./Picture').then(m=>({default:m.Portrait})))

export function Icon({name,size=34}:{name:StandardIcon;size?:number}){
 return <Picture source={cachedIcon(name,item)} size={size} className="icon"/>
}

function PartyGuard({id,profile,size}:{id:number;profile:Profile;size:number}){
 if(guards[id].event)return <Suspense fallback={<canvas className="portrait" aria-hidden="true"/>}>
  <FestivalPortrait id={id} profile={profile} size={size}/>
 </Suspense>
 const image=cachedSprite(guardActor,id,false,0,false,undefined,0,profile.guardSkins.equipped[id])
 return <Picture source={image} size={size} className="portrait"/>
}

export function Party({p}:{p:Profile}){
 const ground=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>drawIsland(ground.current!.getContext('2d')!),[])
 const [lead,second,third,fourth,fifth]=p.team
 return <div className="party" aria-hidden="true">
  <canvas className="island" ref={ground} width={720} height={192}/>
  {[fifth??second,lead,fourth??third].map((id,j)=>id!==undefined&&
   <PartyGuard profile={p} key={id} id={id} size={j===1?240:198}/>)}
 </div>
}

function balance(n:number){
 if(n<100000)return String(n)
 return n>=100000000?'1亿':Math.floor(n/10000)+'万'
}
export function Currencies({p,home=false}:{p:Profile;home?:boolean}){
 return <div className="currencies" role="status" aria-label="当前余额">
  <span role="group" aria-label="金币余额" title={'金币 '+p.coins}><Icon name="coin"/>{home?balance(p.coins):p.coins}</span>
  <span role="group" aria-label="晶石余额" title={'晶石 '+p.gems}><Icon name="crystal"/>{home?balance(p.gems):p.gems}</span>
  {home&&<span role="group" aria-label="彩石余额" title={'彩石 '+p.prismStones}><Icon name="prismStones"/>{balance(p.prismStones)}</span>}
 </div>
}
export function Top({title,back,p}:{title:string;back:()=>void;p:Profile}){return <div className="top"><button className="round" aria-label="返回" onClick={back}><ChevronLeft/></button><h2>{title}</h2><Currencies p={p}/></div>}

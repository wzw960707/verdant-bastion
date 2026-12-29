import {useLayoutEffect,useRef,type CSSProperties} from 'react'
import {bossForm,BossEncounter} from '../game/bosses'
import {drawBoss} from '../art/bosses'

export function BossPortrait({id,size=110}:{id:number;size?:number}){
 const canvas=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{
  const c=canvas.current!.getContext('2d')!
  c.setTransform(2,0,0,2,0,0)
  c.clearRect(0,0,160,160)
  drawBoss(c,new BossEncounter(bossForm(id)),false)
 },[id])
 return <canvas className="portrait bossPortrait" ref={canvas} width={320} height={320}
  aria-hidden="true" style={{'--original-size':size+'px'} as CSSProperties}/>
}

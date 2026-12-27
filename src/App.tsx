import {useEffect,useRef,useState,type CSSProperties} from 'react'
import {Battle} from './game/battle'
import {type Level,calendar} from './game/levels'
import {load,save,rollover,type Profile} from './game/profile'
import {BattleScreen} from './ui/BattleScreen'
import {Hub} from './ui/Hub'
import {Guide,Preferences} from './ui/Options'
import type {Actions} from './ui/common'
import {audio} from './audio/sound'
function viewportSize(){
 const viewport=window.visualViewport
 return {w:viewport?.width||window.innerWidth,h:viewport?.height||window.innerHeight}
}
function dimensions(battle=false):CSSProperties{
 const {w,h}=viewportSize()
 if(!battle&&(Math.max(w,h)<1100||Math.min(w,h)<650))return {left:0,top:0,width:'100vw',height:'100vh',transform:'none'}
 const s=Math.min(Math.max(w,h)/1600,Math.min(w,h)/940)
 return {transform:`translate(-50%, -50%) rotate(${h>w?90:0}deg) scale(${s})`}
}
export type ViewportSupport='portrait'|'supported'
export function viewportSupport(width:number,height:number,_coarse=false):ViewportSupport{
 if(height>width)return 'portrait'
 return 'supported'
}
export default function App(){
 const [initial]=useState(()=>load())
 const [p,setP]=useState(initial.profile)
 const current=useRef(p)
 const [battle,setBattle]=useState<Battle|null>(null)
 const [popup,show]=useState<'help'|'settings'|null>(null)
 const [size,resize]=useState(()=>dimensions(false))
 const [message,setMessage]=useState('')
 const timer=useRef(0)
 function toast(s:string){
 clearTimeout(timer.current);setMessage(s)
 timer.current=window.setTimeout(()=>setMessage(''),2900)
 }
 function commit(next:Profile,msg=''){
 current.current=next;setP(next)
 audio.volume(next.settings)
 try{save(next);if(msg)toast(msg)}catch{toast('写入存档失败，请在设置中导出进度')}
 }
 const update:Actions['update']=(fn,msg)=>{
 const copy=rollover(structuredClone(current.current))
 if(fn(copy)===false){toast('当前条件未满足');return false}
 commit(copy,msg)
 return true
 }
 function play(l:Level){
 setMessage('');show(null)
 setBattle(new Battle(l,current.current))
 }
 const actions:Actions={p,update,toast,play,help:()=>show('help'),settings:()=>show('settings')}
 useEffect(()=>{
 const layout=()=>resize(dimensions(!!battle))
 layout()
  window.addEventListener('resize',layout)
  window.addEventListener('orientationchange',layout)
  window.visualViewport?.addEventListener('resize',layout)
  return ()=>{
   window.removeEventListener('resize',layout)
   window.removeEventListener('orientationchange',layout)
   window.visualViewport?.removeEventListener('resize',layout)
  }
 },[battle])
 useEffect(()=>{
 const focus=()=>audio.focus(!document.hidden)
 const unlock=()=>audio.unlock(current.current.settings)
 const button=(e:MouseEvent)=>{if((e.target as HTMLElement)?.closest('button'))audio.play('click')}
 if(initial.warning)toast(initial.warning)
 document.addEventListener('visibilitychange',focus)
 document.addEventListener('pointerdown',unlock,true)
 document.addEventListener('keydown',unlock,true)
 document.addEventListener('click',button,true)
 const dateTimer=setInterval(()=>{
 if(calendar().day!==current.current.day)update(()=>{})
 },15000)
 return ()=>{
 document.removeEventListener('visibilitychange',focus)
 document.removeEventListener('pointerdown',unlock,true)
 document.removeEventListener('keydown',unlock,true)
 document.removeEventListener('click',button,true)
 clearInterval(dateTimer);clearTimeout(timer.current);audio.dispose()
 }
 },[])
 useEffect(()=>{
 function esc(e:KeyboardEvent){if(popup&&e.key==='Escape')show(null)}
 window.addEventListener('keydown',esc)
 return ()=>window.removeEventListener('keydown',esc)
 },[popup])
 return <>
 <main style={size} className={'game '+(battle?'battleMode':'hubMode')}>
 {battle?<BattleScreen key={battle.run} {...actions} battle={battle} home={()=>setBattle(null)} covered={!!popup}/>:<Hub {...actions}/>}
 {popup==='help'&&<Guide close={()=>show(null)}/>}
 {popup==='settings'&&<Preferences {...actions} close={()=>show(null)} restore={s=>{commit(rollover(s),'存档已恢复');show(null);setBattle(null)}}/>}
 {message&&<div role="status" className="toast" key={message}>{message}</div>}
 </main>
 </>
}


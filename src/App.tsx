import {useEffect,useRef,useState} from 'react'
import {Smartphone} from 'lucide-react'
import {Battle} from './game/battle'
import {makeLevel, type Level,calendar} from './game/levels'
import {load,save,rollover,type Profile} from './game/profile'
import {BattleScreen} from './ui/BattleScreen'
import {Hub} from './ui/Hub'
import {Guide,Preferences} from './ui/Options'
import type {Actions} from './ui/common'
import {audio} from './audio/sound'
function dimensions(){
 const {innerWidth:w,innerHeight:h}=window
 const s=Math.min(Math.max(w,h)/1600,Math.min(w,h)/940)
 return {transform:`translate(-50%, -50%) rotate(${h>w?90:0}deg) scale(${s})`}
}
export type ViewportSupport='portrait'|'short-landscape'|'supported'
export function viewportSupport(width:number,height:number,coarse:boolean):ViewportSupport{
 if(height>width)return 'portrait'
 if(coarse&&Math.min(width,height)<620)return 'short-landscape'
 return 'supported'
}
function needsOrientationGuard(){
 const {innerWidth:w,innerHeight:h}=window
 const coarse=window.matchMedia?.('(pointer: coarse)').matches||navigator.maxTouchPoints>0
 return viewportSupport(w,h,coarse)!=='supported'
}
export default function App(){
 const [initial]=useState(()=>load())
 const [p,setP]=useState(initial.profile)
 const current=useRef(p)
 const [battle,setBattle]=useState<Battle|null>(()=>initial.profile.tutorial?new Battle(makeLevel(),initial.profile):null)
 const [popup,show]=useState<'help'|'settings'|null>(null)
 const [size,resize]=useState(dimensions)
 const [portrait,setPortrait]=useState(needsOrientationGuard)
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
 const layout=()=>{resize(dimensions());setPortrait(needsOrientationGuard())}
 const focus=()=>audio.focus(!document.hidden)
 const unlock=()=>audio.unlock(current.current.settings)
 const button=(e:MouseEvent)=>{if((e.target as HTMLElement)?.closest('button'))audio.play('click')}
 if(initial.warning)toast(initial.warning)
 window.addEventListener('resize',layout)
 document.addEventListener('visibilitychange',focus)
 document.addEventListener('pointerdown',unlock,true)
 document.addEventListener('keydown',unlock,true)
 document.addEventListener('click',button,true)
 const dateTimer=setInterval(()=>{
 if(calendar().day!==current.current.day)update(()=>{})
 },15000)
 return ()=>{
 window.removeEventListener('resize',layout)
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
 <main style={size} className="game">
 {battle?<BattleScreen key={battle.run} {...actions} battle={battle} home={()=>setBattle(null)} covered={!!popup}/>:<Hub {...actions}/>}
 {popup==='help'&&<Guide close={()=>show(null)}/>}
 {popup==='settings'&&<Preferences {...actions} close={()=>show(null)} restore={s=>{commit(rollover(s),'存档已恢复');show(null);setBattle(null)}}/>}
 {message&&<div role="status" className="toast" key={message}>{message}</div>}
 </main>
 {portrait&&<div className="orientationGuard" role="status" aria-live="polite">
 <div className="orientationCard"><Smartphone size={76} aria-hidden="true"/><h2>{window.innerHeight>window.innerWidth?'请横屏游玩':'屏幕尺寸不足'}</h2><p>{window.innerHeight>window.innerWidth?'翠境守望为横屏策略战斗设计。旋转设备后即可继续守护树心。':'请使用更大的横屏窗口，以确保战场和触控按钮清晰可用。'}</p></div>
 </div>}
 </>
}


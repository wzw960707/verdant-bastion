import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from 'react'
import {syncAchievements} from './game/achievements'
import {Battle} from './game/battle'
import {type Level,calendar} from './game/levels'
import {newBadgeNames,openProfile,SaveConflict,rollover,type Profile} from './game/profile'
import {BattleScreen} from './ui/BattleScreen'
import {Hub} from './ui/Hub'
import {Guide,Preferences} from './ui/Options'
import type {Actions} from './ui/common'
import {audio} from './audio/sound'
function viewportSize(){
 const viewport=window.visualViewport
 return {w:viewport?.width||window.innerWidth,h:viewport?.height||window.innerHeight}
}
function dimensions():CSSProperties{
 const {w,h}=viewportSize()
 // Only the desktop frame uses this scale. Compact layouts size the canvas separately.
 return {'--frame-scale':Math.min(w/1600,h/940),'--visual-height':h+'px'} as CSSProperties
}
export type ViewportSupport='portrait'|'supported'
export function viewportSupport(width:number,height:number,_coarse=false):ViewportSupport{
 if(height>width)return 'portrait'
 return 'supported'
}
export default function App(){
 const [initial]=useState(()=>openProfile())
 const [p,setP]=useState(initial.profile)
 const current=useRef(p)
 const [battle,setBattle]=useState<Battle|null>(null)
 const [popup,show]=useState<'help'|'settings'|null>(null)
 const [size,resize]=useState(dimensions)
 const [saveError,setSaveError]=useState('')
 const [message,setMessage]=useState('')
 const timer=useRef(0)
 function toast(s:string){
 clearTimeout(timer.current);setMessage(s)
 timer.current=window.setTimeout(()=>setMessage(''),2900)
 }
 function commit(next:Profile,msg='',restoring=false){
  try{
   initial.write(next)
   setSaveError('')
   if(msg)toast(msg)
  }catch(error){
   const reason=error instanceof SaveConflict?'其他页面已更新存档，请先导出再刷新':'本地存储写入失败，请在设置中导出进度'
   if(restoring){toast('恢复失败，已保留原进度。'+reason);return false}
   setSaveError(reason)
   toast(reason)
  }
  current.current=next;setP(next)
  audio.volume(next.settings)
  return true
 }
 const update:Actions['update']=(fn,msg)=>{
 const copy=rollover(structuredClone(current.current))
 const before=copy.seasonAlbum[copy.season]??0
 if(fn(copy)===false){toast('当前条件未满足');return false}
 const honors=syncAchievements(copy)
 if(msg&&honors.length)msg+=' · 解锁成就「'+honors.join('、')+'」'
 // A bulk task claim can cross a milestone partway through the transaction.
 // Battles show their own unlocks in the result dialog.
 if(msg&&copy.seasonAlbum[copy.season]>before){
  const badges=newBadgeNames(copy,before)
  if(badges.length)msg+=' · 收藏年轮徽章「'+badges.join('、')+'」'
 }
 commit(copy,msg)
 return true
 }
 function play(l:Level){
 clearTimeout(timer.current);setMessage('');show(null)
 setBattle(new Battle(l,current.current))
 }
 const actions:Actions={p,update,toast,play,help:()=>show('help'),settings:()=>show('settings')}
 useLayoutEffect(()=>{
 const layout=()=>resize(dimensions())
 layout()
  window.addEventListener('resize',layout)
  window.addEventListener('orientationchange',layout)
  window.visualViewport?.addEventListener('resize',layout)
  return ()=>{
   window.removeEventListener('resize',layout)
   window.removeEventListener('orientationchange',layout)
   window.visualViewport?.removeEventListener('resize',layout)
  }
 },[])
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
 {popup==='help'&&<Guide battle={battle} close={()=>show(null)}/>}
 {popup==='settings'&&<Preferences {...actions} battle={battle} saveError={saveError} close={()=>show(null)} restore={s=>{if(commit(rollover(s),'存档已恢复',true)){show(null);setBattle(null)}}}/>}
 {message&&<div role="status" className="toast" key={message}>{message}</div>}
 </main>
 </>
}


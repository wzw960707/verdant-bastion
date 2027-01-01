import {lazy,Suspense,useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from 'react'
import {syncAchievements} from './game/achievements'
import type {Battle} from './game/battle'
import {type Level,calendar} from './game/levels'
import {newBadgeNames,openProfile,SaveConflict,rollover,type Profile} from './game/profile'
import {Hub} from './ui/Hub'
import type {Actions} from './ui/common'
import {audio} from './audio/sound'

const BattleSession=lazy(()=>import('./ui/BattleSession'))
const Guide=lazy(()=>import('./ui/Options').then(m=>({default:m.Guide})))
const Preferences=lazy(()=>import('./ui/Options').then(m=>({default:m.Preferences})))

function viewportSize(){
 const viewport=window.visualViewport
 return {w:viewport?.width||window.innerWidth,h:viewport?.height||window.innerHeight}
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
 const [run,setRun]=useState<{level:Level;attempt:number}|null>(null)
 const [popup,show]=useState<'help'|'settings'|null>(null)
 const [{w,h},resize]=useState(viewportSize)
 const portrait=viewportSupport(w,h)==='portrait'
 const size={'--visual-width':w+'px','--visual-height':h+'px'} as CSSProperties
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
 setRun(prev=>({level:l,attempt:(prev?.attempt??0)+1}))
 }
 const actions:Actions={p,portrait,update,toast,play,help:()=>show('help'),settings:()=>show('settings')}
 useLayoutEffect(()=>{
  const layout=()=>{
   const next=viewportSize()
   resize(prev=>prev.w===next.w&&prev.h===next.h?prev:next)
  }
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
 function options(battle:Battle|null){
  if(!popup)return null
  return <Suspense fallback={<div className="scrim" role="status">正在加载…</div>}>
   {popup==='help'?<Guide battle={battle} close={()=>show(null)}/>:
    <Preferences {...actions} battle={battle} saveError={saveError} close={()=>show(null)} restore={s=>{if(commit(rollover(s),'存档已恢复',true)){show(null);setRun(null)}}}/>}
  </Suspense>
 }
 return <main style={size} className={'game '+(run?'battleMode':'hubMode')}>
 {run?<Suspense fallback={<div className="scrim" role="status">正在加载战场…</div>}>
  <BattleSession key={run.attempt} {...actions} level={run.level} home={()=>setRun(null)} covered={!!popup}>
   {options}
  </BattleSession>
 </Suspense>:<><Hub {...actions}/>{options(null)}</>}
 {message&&<div role="status" className="toast" key={message}>{message}</div>}
 </main>
}


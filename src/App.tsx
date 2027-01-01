import {Component,Fragment,lazy,Suspense,useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type ComponentType,type LazyExoticComponent,type ReactNode} from 'react'
import {syncAchievements} from './game/achievements'
import {echoChapter,echoUnlocked} from './game/echo'
import type {Battle} from './game/battle'
import {type Level,calendar} from './game/levels'
import {BACKUP,KEY,decode,newBadgeNames,openProfile,SaveConflict,rollover,type Profile} from './game/profile'
import {Hub} from './ui/Hub'
import type {Actions} from './ui/common'
import {audio} from './audio/sound'

const CHUNK_RELOAD_KEY='verdant-bastion:chunk-reload'
let memoryReloaded=false

function isChunkLoadError(error:unknown){
 const message=error instanceof Error?error.message:String(error)
 return /ChunkLoadError|Failed to fetch dynamically imported module|Importing a module script failed|Unable to preload CSS|Loading chunk|dynamically imported module/i.test(message)
}

/** Reload once after a deployment invalidates a route chunk. */
export function reloadForChunkFailure(){
 if(typeof window==='undefined'||memoryReloaded)return false
 try{
  if(window.sessionStorage.getItem(CHUNK_RELOAD_KEY)==='1')return false
  window.sessionStorage.setItem(CHUNK_RELOAD_KEY,'1')
 }catch{
  // Private browsing or a blocked storage area still gets an in-memory guard.
  if(memoryReloaded)return false
 }
 memoryReloaded=true
 window.location.reload()
 return true
}

export function lazyWithRetry<T extends ComponentType<any>>(loader:()=>Promise<{default:T}>):LazyExoticComponent<T>{
 return lazy(async()=>{
  try{return await loader()}
  catch(error){
   if(isChunkLoadError(error))reloadForChunkFailure()
   throw error
  }
 })
}

function restoreBackupAndReload(){
 try{
  const backup=window.localStorage.getItem(BACKUP)
  if(backup){
   decode(backup)
   window.localStorage.setItem(KEY,backup)
  }
 }catch{
  // Keep the current record intact when the backup is unavailable or invalid.
 }
 window.location.reload()
}

type ErrorBoundaryProps={children:ReactNode}
type ErrorBoundaryState={error:unknown;attempt:number}

export class ErrorBoundary extends Component<ErrorBoundaryProps,ErrorBoundaryState>{
 state:ErrorBoundaryState={error:null,attempt:0}
 static getDerivedStateFromError(error:unknown):Partial<ErrorBoundaryState>{return {error}}
 retry=()=>this.setState(state=>({error:null,attempt:state.attempt+1}))
 render(){
  if(this.state.error){
   const detail=this.state.error instanceof Error?this.state.error.message:String(this.state.error)
   return <div role="alert" className="appError" style={{minHeight:'100vh',display:'grid',placeItems:'center',padding:'24px',boxSizing:'border-box',background:'#102f29',color:'#fff5d7',fontFamily:'sans-serif'}}>
    <section style={{maxWidth:'36rem',textAlign:'center'}}>
     <h1>页面资源加载失败</h1>
     <p>可以先重试当前页面。若仍无法恢复，请使用上一份存档重载。</p>
     <div style={{display:'flex',justifyContent:'center',gap:'12px',flexWrap:'wrap'}}>
      <button type="button" onClick={this.retry}>重试</button>
      <button type="button" onClick={restoreBackupAndReload}>恢复存档 / 重载</button>
     </div>
     <details style={{marginTop:'18px',textAlign:'left',opacity:.75}}><summary>错误详情</summary><pre style={{whiteSpace:'pre-wrap'}}>{detail}</pre></details>
    </section>
   </div>
  }
  return <Fragment key={this.state.attempt}>{this.props.children}</Fragment>
 }
}

const BattleSession=lazyWithRetry(()=>import('./ui/BattleSession'))
const Guide=lazyWithRetry(()=>import('./ui/Options').then(m=>({default:m.Guide})))
const Preferences=lazyWithRetry(()=>import('./ui/Options').then(m=>({default:m.Preferences})))

function viewportSize(){
 const viewport=window.visualViewport
 return {w:viewport?.width||window.innerWidth,h:viewport?.height||window.innerHeight}
}
export type ViewportSupport='portrait'|'supported'
export function viewportSupport(width:number,height:number,_coarse=false):ViewportSupport{
 if(height>width)return 'portrait'
 return 'supported'
}
function AppContent(){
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
 if(l.kind==='echo'&&(!echoUnlocked(current.current)||l.chapter!==echoChapter())){
  setRun(null)
  toast('请返回活动中心查看本期年轮回廊')
  return
 }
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
 const preloadError=(event:Event)=>{
  event.preventDefault()
  reloadForChunkFailure()
 }
 window.addEventListener('vite:preloadError',preloadError)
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
 window.removeEventListener('vite:preloadError',preloadError)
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

export default function App(){
 return <ErrorBoundary><AppContent/></ErrorBoundary>
}


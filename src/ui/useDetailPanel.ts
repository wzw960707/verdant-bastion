import {useEffect,useRef} from 'react'

export const scrollBehavior=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'

// Measure after selection. A short entry can already be fully in view.
export function useDetailPanel(autoReveal=false){
 const ref=useRef<HTMLElement>(null)
 function reveal(){
  requestAnimationFrame(()=>{
   const panel=ref.current
   if(!panel)return
   const page=panel.closest('.page')
   if(getComputedStyle(panel).overflowY==='auto')panel.scrollTop=0
   if(!page||getComputedStyle(page).overflowY!=='auto')return
   const bounds=page.getBoundingClientRect(),entry=panel.getBoundingClientRect()
   if(entry.bottom<=bounds.bottom-8&&entry.top>=bounds.top)return
   panel.scrollIntoView({
    block:entry.height>bounds.height?'start':'nearest',
    behavior:scrollBehavior()
   })
  })
 }
 useEffect(()=>{if(autoReveal)reveal()},[autoReveal])
 return {ref,reveal}
}

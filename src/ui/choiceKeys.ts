import type {KeyboardEvent} from 'react'

export function choiceKeys(selector:string,selected:number,select:(index:number)=>void,confirm:()=>void){
 return (e:KeyboardEvent<HTMLElement>)=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.nativeEvent.isComposing)return
  const cards=Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>(selector))
  const focused=cards.findIndex(card=>card===e.target)
  const from=focused>=0?focused:selected
  if(e.key==='Enter'){
   // Enter on a newly tabbed card previews that card, never a stale choice.
   if(e.repeat){e.preventDefault();return}
   if(selected>=0&&(focused===selected||e.target===e.currentTarget)){
    e.preventDefault();e.stopPropagation();confirm()
   }
   return
  }
  let index=-1
  if(/^[1-3]$/.test(e.key))index=+e.key-1
  if(e.key==='ArrowLeft')index=from<0?2:(from+2)%3
  if(e.key==='ArrowRight')index=(from+1)%3
  if(index<0||e.repeat)return
  e.preventDefault()
  select(index);cards[index].focus()
 }
}

// Boons are immediate actions. Arrows only move focus and the native
// button handles Enter / Space. Consume the digit before the board sees it.
export function draftKeys(e:KeyboardEvent<HTMLElement>){
 if(e.ctrlKey||e.metaKey||e.altKey||e.nativeEvent.isComposing)return
 const digit=/^[1-3]$/.test(e.key)
 const left=e.key==='ArrowLeft'||e.key==='ArrowUp'
 if(!digit&&!left&&e.key!=='ArrowRight'&&e.key!=='ArrowDown')return
 e.preventDefault()
 e.stopPropagation()
 const cards=Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('.boon'))
 if(digit){
  if(!e.repeat)cards[Number(e.key)-1]?.click()
  return
 }
 const from=cards.findIndex(card=>card===e.target)
 const index=from<0?(left?cards.length-1:0):(from+(left?-1:1)+cards.length)%cards.length
 cards[index]?.focus()
}

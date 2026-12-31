import type {KeyboardEvent} from 'react'

// Digits activate the corresponding card. Arrows only move focus, leaving
// Enter and Space to the native button. Keep disabled cards in digit order.
function choiceKeys(selector:string){
 return (e:KeyboardEvent<HTMLElement>)=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.nativeEvent.isComposing)return
  const digit=/^[1-3]$/.test(e.key)
  const left=e.key==='ArrowLeft'||e.key==='ArrowUp'
  if(!digit&&!left&&e.key!=='ArrowRight'&&e.key!=='ArrowDown')return
  e.preventDefault()
  e.stopPropagation()
  const cards=Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>(selector))
  if(digit){
   if(!e.repeat)cards[Number(e.key)-1]?.click()
   return
  }
  const enabled=cards.filter(card=>!card.disabled)
  if(!enabled.length)return
  const from=enabled.findIndex(card=>card===e.target)
  const index=from<0?(left?enabled.length-1:0):(from+(left?-1:1)+enabled.length)%enabled.length
  enabled[index].focus()
 }
}

export const draftKeys=choiceKeys('.boon')
export const evolutionKeys=choiceKeys('.branch')

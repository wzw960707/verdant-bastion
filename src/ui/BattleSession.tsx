import {useState,type ReactNode} from 'react'
import {Battle} from '../game/battle'
import type {Level} from '../game/levels'
import {BattleScreen} from './BattleScreen'
import type {Actions} from './common'

type Props=Actions&{
 level:Level
 home:()=>void
 covered:boolean
 children:(battle:Battle)=>ReactNode
}

// A new attempt remounts this component. Profile updates and dialogs keep the same battle.
export default function BattleSession({level,children,...props}:Props){
 const [battle]=useState(()=>new Battle(level,props.p))
 return <>
  <BattleScreen {...props} battle={battle}/>
  {children(battle)}
 </>
}

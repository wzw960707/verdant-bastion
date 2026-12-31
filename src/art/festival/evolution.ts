import {festivalPaths,isFestivalEvolution} from '../../game/festivalEvolution'
import type {EvolutionId} from '../../game/evolution'
import {item} from '../items'
import {painter,tau,type Ink} from '../paint'
import {drawFestivalActor} from './index'
import {ink} from './brush'

// The three silhouettes sit behind the original rig. The matching festival
// charm hangs in front, so it stays readable in the small hand and on skins.
export function drawFestivalGuard(c:Ink,id:number,pose:number,wing:number,blink:boolean,hit:boolean,form?:EvolutionId,skill=false){
 const actor=()=>drawFestivalActor(c,id,pose,wing,blink,hit)
 if(!form||!isFestivalEvolution(form)||festivalPaths[form].guard!==id)return actor()
 const {color,icon,crest}=festivalPaths[form]
 const {dot,line,move,oval,path,shade,star}=painter(c)
 const metal=shade(14,125,'#fffac3',color,'#49437c')
 const lift=wing*2-pose*3
 if(crest==='orbit'){
  move(80,79+lift*.5,wing*.09+pose*.23,()=>{
   const rim=skill?'#fff8bc':color
   dot(0,0,65,'',ink,10)
   dot(0,0,65,'',rim,6)
   dot(0,0,61,'','#fffad2',2)
   for(let i=0;i<8;i++)move(0,0,tau*i/8,()=>{
    path('M0 -74L7 -65L0 -56L-7 -65Z',rim,ink,2)
    star(0,-65,6)
   })
  })
 }else for(const side of [-1,1])move(80,lift,0,()=>{
  if(crest==='wings'){
   path('M32 68Q59 52 71 22Q76 51 60 67L73 60Q69 84 54 89L65 90Q54 105 25 110Z',metal,ink,3)
   path('M44 72L67 42L54 74L68 67L45 88L56 90L28 103Z',color,'')
   line('M66 42L45 71M63 72L43 85M52 93L34 100','#fffbc5',2.5)
   star(62,55,skill?11:6)
  }else{
   path('M21 61Q70 62 73 103L62 97L68 135L53 124L46 143L24 110Z',metal,ink,3)
   line('M31 70Q61 80 56 94L61 119L52 114L46 129L37 106',color,6)
   line('M42 79Q60 87 54 95L59 112','#fff8d8',2)
   oval(53,97,7,11,color,ink,2,-.4)
   star(53,97,skill?13:7)
  }
 },side,1)
 actor()
 move(30+pose*4,112+wing*3-pose*6,wing*.12,()=>{
  dot(0,0,22,shade(-21,22,'#fff6c4',color,'#583369'),ink,3)
  dot(0,0,18,'#243551','#fff6b8',1.5)
  move(0,0,0,()=>item(c,icon),.32)
  star(15,-14,skill?10:5)
 },skill?1.1:1)
}

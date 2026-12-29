import {BOARD_COLS,BOARD_ROWS,isBoardCell} from '../game/content'
import type {Cell} from '../game/festival'
import type {Ink} from './paint'

// Landscape drawing coordinates also serve as the local coordinate system for
// lane-shaped effects. World x increases away from the tree, row is a lane.
export const W=1600,H=940,L=226,T=151,CW=130,CH=114
export const worldX=(x:number)=>L+x*CW
export const worldY=(row:number)=>T+(row+.5)*CH

export class BoardView{
 readonly width:number
 readonly height:number
 readonly left:number
 readonly top:number
 readonly cw:number
 readonly ch=CH
 readonly right:number
 readonly bottom:number
 constructor(readonly portrait=false,aspect=0.7){
  // One cell of scenery at either end and a fifth of a lane on each bank.
  // Vary lane width, not sprite proportions, as browser chrome changes height.
  this.height=portrait?(BOARD_COLS+2)*CH:H
  this.width=portrait?this.height*aspect:W
  this.cw=portrait?this.width/(BOARD_ROWS+.4):CW
  this.left=portrait?this.cw*.2:L
  this.top=portrait?CH:T
  this.right=this.left+this.cw*(portrait?BOARD_ROWS:BOARD_COLS)
  this.bottom=this.top+CH*(portrait?BOARD_COLS:BOARD_ROWS)
 }
 point(x:number,row:number){
  return this.portrait?{x:this.left+(row+.5)*this.cw,y:this.bottom-x*CH}:{x:worldX(x),y:worldY(row)}
 }
 grid(col:number,row:number){
  return this.portrait?{col:row,row:BOARD_COLS-1-col}:{col,row}
 }
 step(cell:Cell,dx:number,dy:number){
  const col=cell.col+(this.portrait?-dy:dx),row=cell.row+(this.portrait?dx:dy)
  return isBoardCell(col,row)?{col,row}:cell
 }
 // Project only paths tied to the ground. Actors, text and icons stay upright.
 projectGround(c:Ink){
  if(!this.portrait)return
  const sx=this.cw/CH,sy=CH/CW
  c.transform(0,-sy,sx,0,this.left-T*sx,this.bottom+L*sy)
 }
}

export const landscapeView=new BoardView()

export function cellAt(x:number,y:number,view=landscapeView):Cell|null{
 const {left,top,right,bottom,cw,ch,portrait}=view
 if(x<left||x>=right||y<top||y>=bottom)return null
 const across=Math.floor((x-left)/cw),down=Math.floor((y-top)/ch)
 const col=portrait?BOARD_COLS-1-down:across,row=portrait?across:down
 return isBoardCell(col,row)?{col,row}:null
}

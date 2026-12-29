import {describe,expect,test} from 'vitest'
import {BoardView,landscapeView,worldX,worldY} from '../src/art/board'
import {cellAt} from '../src/art/render'
import {Battle} from '../src/game/battle'
import {guards} from '../src/game/content'
import {lionPaths} from '../src/game/lion'
import {battleText} from '../src/ui/common'
import {campaign} from '../src/game/levels'
import {fresh} from '../src/game/profile'

describe('portrait battlefield',()=>{
 test.each([449,581,388])('the 390 × %i canvas maps all target areas back to the unchanged world',height=>{
  const view=new BoardView(true,390/height)
  for(let lane=0;lane<5;lane++)for(let depth=0;depth<9;depth++){
   const {x,y}=view.point(depth+.5,lane)
   expect(view.grid(depth,lane)).toEqual({col:lane,row:8-depth})
   expect(x/view.width).toBeCloseTo((lane+.7)/5.4)
   expect(y/view.height).toBeCloseTo((9.5-depth)/11)
   // Include all four corners of every cell, just inside the dividing lines.
   for(const dx of [-.499,0,.499])for(const dy of [-.499,0,.499]){
    const clientX=390*(lane+.7+dx)/5.4,clientY=height*(9.5-depth+dy)/11
    expect(cellAt(clientX/390*view.width,clientY/height*view.height,view)).toEqual({col:depth,row:lane})
   }
  }
 })
 test('banks, portals and wards cannot be selected',()=>{
  const view=new BoardView(true)
  const {left,top,right,bottom}=view
  expect(cellAt(left,top,view)).toEqual({col:8,row:0})
  expect(cellAt(right-.01,bottom-.01,view)).toEqual({col:0,row:4})
  for(const [x,y] of [[left-.01,top],[left,top-.01],[right,top],[left,bottom],[NaN,top]]){
   expect(cellAt(x,y,view)).toBeNull()
  }
  for(let lane=0;lane<5;lane++)for(const depth of [-.25,9.4]){
   const {x,y}=view.point(depth,lane)
   expect(cellAt(x,y,view)).toBeNull()
  }
 })
 test('ground effects follow the same projection as actors, even between cells',()=>{
  const view=new BoardView(true,390/449)
  let m:number[]=[]
  view.projectGround({transform:(...args:number[])=>{m=args}} as CanvasRenderingContext2D)
  const [a,b,c,d,e,f]=m
  for(const depth of [-.2,0,.5,3.42,7.8,9.4])for(const lane of [0,1.12,2,4]){
   const point=view.point(depth,lane)
   expect(a*worldX(depth)+c*worldY(lane)+e).toBeCloseTo(point.x)
   expect(b*worldX(depth)+d*worldY(lane)+f).toBeCloseTo(point.y)
  }
 })
 test('arrows move in visual directions, stop at edges and preserve the target across rotation',()=>{
  const portrait=new BoardView(true)
  const start={col:4,row:2}
  expect(portrait.step(start,-1,0)).toEqual({col:4,row:1})
  expect(portrait.step(start,1,0)).toEqual({col:4,row:3})
  expect(portrait.step(start,0,-1)).toEqual({col:5,row:2})
  expect(portrait.step(start,0,1)).toEqual({col:3,row:2})
  expect(portrait.step({col:8,row:0},0,-1)).toEqual({col:8,row:0})
  expect(portrait.step({col:0,row:4},1,0)).toEqual({col:0,row:4})
  expect(landscapeView.step(start,1,0)).toEqual({col:5,row:2})
  const target=portrait.step(start,0,1)
  const {x,y}=landscapeView.point(target.col+.5,target.row)
  expect(cellAt(x,y)).toEqual(target)
 })
 test('opening formation defends the bottom of each lane and attackers advance downwards',()=>{
  const b=new Battle(campaign[0],fresh()),view=new BoardView(true)
  const before=b.enemies.map(enemy=>view.point(enemy.x,enemy.y))
  for(const enemy of b.enemies){
   const guard=b.units.find(u=>u.y===enemy.y)!
   const defender=view.point(guard.x,guard.y),attacker=view.point(enemy.x,enemy.y)
   expect(defender.x).toBe(attacker.x)
   expect(defender.y).toBeGreaterThan(view.height/2)
   expect(attacker.y).toBeLessThan(view.height/2)
  }
  b.start()
  b.advance(.1)
  before.forEach(({x,y},i)=>{
   const enemy=b.enemies[i],after=view.point(enemy.x,enemy.y)
   expect(after.x).toBe(x)
   expect(after.y).toBeGreaterThan(y)
  })
 })
})

test('lion skills describe the lanes as columns in portrait, including passives and finishers',()=>{
 for(const text of [guards[8].desc,...Object.values(lionPaths).flatMap(path=>[path.attack,path.passive,path.burst])]){
  expect(battleText(text,false)).toBe(text)
  expect(battleText(text,true)).toBe(text.replaceAll('行','列'))
 }
})

import {rng} from '../game/content'
import {painter,type Ink} from './paint'
import {background,foreground,landscapes,type Landscape} from './chapter/landscape'
import {airship,beacon,citadel,lodge,portal,spire,volcano} from './chapter/landmarks'
import {bridge,cascade,coral,ledge,pine} from './chapter/scenery'
import {stageSite,type ChapterScene} from './chapter/stages'

export type {Landscape,ChapterScene}
export const chapterScenes=['forest','tide','lava','frost','storm','citadel'] as const
export function chapterTint(scene:Landscape){return landscapes[scene].rim}

// The readable title occupies the left 38% and the guardian stands on the
// right bank. Keep the landmark in the gap, including at compact widths.
function panorama(c:Ink,scene:Landscape,rand:()=>number){
 const {move,path,line,shade,glow,oval}=painter(c)
 const t=landscapes[scene]
 const island=(x:number,y:number,s:number)=>move(x,y,0,()=>ledge(c,t.rim,t.rock,t.ink),s)
 const falls=(x:number,y:number,s:number)=>move(x,y,0,()=>cascade(c),s,(143-y)/86)
 const focus=430
 switch(scene){
  case 'forest':
  case 'citadel':
   for(const x of [253,289,520,552,696])move(x,130,0,()=>pine(c),.38+rand()*.58)
   island(306,91,.85)
   falls(316,85,.55)
   island(551,114,.62)
   falls(548,108,.41)
   move(349,134,0,()=>bridge(c,t.rim,'#b57037'),.91,.75)
   island(focus,143,1.27)
   move(focus,134,0,()=>scene==='forest'?lodge(c,rand):citadel(c),.95)
   if(scene==='citadel'){
    for(const x of [300,537]){
     island(x,87,.5)
     move(x,82,0,()=>spire(c),.55)
    }
   }
   break
  case 'tide':
   path('M218 133Q237 18 319 37Q382 44 398 139L355 139Q341 75 307 76Q278 78 269 133Z',shade(37,137,'#93e6ac','#30859e','#214474'),'')
   line('M263 64L302 43L330 47L353 65','#c0efad',6)
   island(focus,141,.97)
   move(focus,132,0,()=>beacon(c),.94)
   for(const x of [386,468])move(x,136,0,()=>coral(c),.48)
   move(520,132,0,()=>{
    path('M-30 -7H27L20 0H-23Z','#3c5067','')
    path('M-2 -41L-25 -10H-2ZM1 -46L25 -12H1Z','#ffffcf','#f7b45c',1.5)
   },.78)
   break
  case 'lava':
   move(focus,139,0,()=>volcano(c,rand),1.1)
   for(const x of [295,566]){
    island(x,142,.77)
    move(x,138,0,()=>citadel(c,true),.5)
   }
   glow(focus,135,62,'#ff9b1d93')
   break
  case 'frost':
   for(const x of [288,347,506,554,636])move(x,132,0,()=>pine(c,true),.66+rand()*.62)
   island(focus,141,1.34)
   move(focus,132,0,()=>lodge(c,rand,true),.96)
   for(const [x,y] of [[379,135],[410,142],[471,138]])oval(x,y,29,4,'#eaffff')
   break
  case 'storm':
   for(const [x,y,s] of [[288,96,.71],[538,123,.43],[695,85,.58]]){
    island(x,y,s)
    move(x,y-3,0,()=>spire(c),s*.86)
   }
   move(focus,138,-.09,()=>airship(c),1.08)
   break
  case 'ruins':
   for(const [x,s] of [[280,.64],[367,.81],[512,.57],[580,.47]])move(x,138,0,()=>spire(c),s)
   island(focus,143,1.24)
   move(focus,139,0,()=>citadel(c,true))
   break
  case 'rift':
   island(focus,143,1.17)
   move(focus,137,0,()=>portal(c))
   break
 }
 // Ground the guardian against a bright patch of sky and a shaded lip.
 glow(613,85,98,t.mist+'a9')
 island(614,171,1.38)
}

export function drawChapter(c:Ink,scene:Landscape){
 const rand=rng(1601)
 c.save()
 c.setTransform(c.canvas.width/800,0,0,c.canvas.height/180,0,0)
 background(c,scene,800,rand)
 panorama(c,scene,rand)
 foreground(c,scene,800,rand,true)
 c.restore()
}

export function drawStage(c:Ink,scene:ChapterScene,stage:number){
 const rand=rng(7919+stage*197)
 c.save()
 c.setTransform(c.canvas.width/240,0,0,c.canvas.height/180,0,0)
 background(c,scene,240,rand,stage)
 c.save()
 c.translate(120,92)
 stageSite(c,scene,stage,rand)
 c.restore()
 foreground(c,scene,240,rand,false)
 c.restore()
}

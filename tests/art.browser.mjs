import {strict as assert} from 'node:assert'

// Sample source pixels at atlas resolution before any camera transforms.
// Use the same poses the renderer displays, including the contact frame.
export async function exerciseArtEdges(page){
 await exerciseBossArt(page)
 const result=await page.evaluate(async()=>{
  const {sprite}=await import('/src/art/sprites.ts')
  const {evolutionIds,evolutions}=await import('/src/game/evolution.ts')
  const {icons,iconCanvas}=await import('/src/art/items.ts')
  const {drawSpirits}=await import('/src/art/spirits.ts')
  const {spirits}=await import('/src/game/spirits.ts')
  const {BoardView}=await import('/src/art/board.ts')
  const {landscape}=await import('/src/art/scene.ts')
  const {campaign}=await import('/src/game/levels.ts')
  const canvas=document.createElement('canvas')
  const c=canvas.getContext('2d',{willReadFrequently:true})
  const clipped=[],blank=[],masks=new Set(),colours=new Set(),tiles=[]
  let frames=0
  function check(pic,name,frame){
   if(canvas.width!==pic.width||canvas.height!==pic.height){
    canvas.width=pic.width;canvas.height=pic.height
   }
   const w=canvas.width,h=canvas.height
   c.clearRect(0,0,w,h);c.drawImage(pic,0,0)
   const p=c.getImageData(0,0,w,h).data
   let edge=0,filled=0,mask='',colour=''
   for(let i=0;i<w;i++)for(const j of [i,(h-1)*w+i])edge=Math.max(edge,p[4*j+3])
   for(let i=0;i<h;i++)for(const j of [i*w,i*w+w-1])edge=Math.max(edge,p[4*j+3])
   if(edge>0)clipped.push([name,frame,edge])
   for(let i=3;i<p.length;i+=4*37)if(p[i]>100)filled++
   if(filled<100)blank.push([name,frame])
   if(frame===0){
    for(let i=0;i<p.length;i+=4*149){
     mask+=p[i+3]>128?'1':'0'
     colour+=String.fromCharCode(p[i],p[i+1],p[i+2],p[i+3])
    }
    if(name.startsWith('family'))masks.add(mask)
    if(name.startsWith('icon'))colours.add(colour)
   }
   frames++
  }
  for(const id of new Set(evolutionIds.map(f=>evolutions[f].guard))){
   const forms=[undefined,...evolutionIds.filter(f=>evolutions[f].guard===id)]
   for(const form of forms)for(let i=0;i<=10;i++)check(sprite(id,false,i,false,form),form??'guard'+id,i)
  }
  for(let id=0;id<300;id++)for(let i=0;i<=6;i++){
   check(sprite(id,true,i),id<16?'family'+id:'enemy'+id,i)
  }
  for(const icon of icons)check(iconCanvas(icon),'icon-'+icon,0)
  for(const portrait of [false,true]){
   const view=new BoardView(portrait,.46)
   const field=document.createElement('canvas')
   field.width=view.width;field.height=view.height
   const ctx=field.getContext('2d')
   for(const id of Object.keys(spirits))for(const [t,flash] of [[0,0],[.4,.25],[1.2,0]]){
    ctx.clearRect(0,0,field.width,field.height)
    drawSpirits(ctx,Array(4).fill({id,flash}),t,true,view)
    check(field,'spirit-'+id+(portrait?'-portrait':''),t)
   }
   // Extract the same four corners in each orientation. The rest of the
   // atlas must stay unchanged when a single static terrain cell changes.
   const backgrounds=[0,1,2,3,4,5,6].map(terrain=>landscape({...campaign[0],terrain,tiles:terrain?[0,8,36,44]:[]},1,view))
   const read=pic=>pic.getContext('2d').getImageData(0,0,pic.width,pic.height).data
   const base=read(backgrounds[0]),w=backgrounds[0].width
   for(const pic of backgrounds.slice(1)){
    const current=read(pic),counts=[0,0,0,0]
    let outside=0
    for(let i=0;i<base.length;i+=4){
     if(Math.abs(base[i]-current[i])+Math.abs(base[i+1]-current[i+1])+Math.abs(base[i+2]-current[i+2])<32)continue
     const x=(i/4)%w,y=Math.floor(i/4/w)
     const col=Math.floor((x+.5-view.left)/view.cw),row=Math.floor((y+.5-view.top)/view.ch)
     if((col!==0&&col!==(portrait?4:8))||(row!==0&&row!==(portrait?8:4)))outside++
     else counts[Number(col>0)+2*Number(row>0)]++
    }
    tiles.push([portrait,Math.min(...counts),outside])
    pic.width=0
   }
   field.width=0;backgrounds[0].width=0
  }
  return {frames,clipped,blank,icons:icons.length,unique:colours.size,masks:masks.size,tiles}
 })
 console.log('Source art and corner terrain',JSON.stringify(result))
 assert.deepEqual(result.blank,[])
 assert.deepEqual(result.clipped,[])
 assert.equal(result.masks,16)
 assert.equal(result.unique,result.icons)
 for(const [,pixels,outside] of result.tiles){
  assert(pixels>1200)
  assert.equal(outside,0)
 }
}

// Use the real Canvas implementation for Path2D, gradients and clipping.
export async function exerciseBossArt(page){
 const result=await page.evaluate(async()=>{
  const {bossIds,BossEncounter,bossPartAt,bossForm}=await import('/src/game/bosses.ts')
  const {bossRush}=await import('/src/game/worlds.ts')
  const {drawBoss,drawBossWarning}=await import('/src/art/bosses.ts')
  const {illustrations}=await import('/src/art/bosses/bodies.ts')
  const {brush}=await import('/src/art/festival/brush.ts')
  const {BoardView}=await import('/src/art/board.ts')
  const {BOARD_COLS,BOARD_ROWS}=await import('/src/game/grid.ts')
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=160
  const c=canvas.getContext('2d',{willReadFrequently:true})
  const field={units:[],population:0,livingSummons:0,energy:0}
  const views=[new BoardView(),new BoardView(true,.5)]
  const board=document.createElement('canvas')
  const ctx=board.getContext('2d',{willReadFrequently:true})
  const issues=[]
  let frames=0,forecasts=0
  function checkEdges(pixels,id,phase,...pose){
   for(let i=0;i<160;i++){
    if(pixels[i]||pixels[159*160+i]||pixels[160*i]||pixels[160*i+159]){
     issues.push([id,phase,'clipped',...pose])
     return
    }
   }
  }
  function draw(boss,rich=false){
   c.clearRect(0,0,160,160)
   drawBoss(c,boss,rich)
   const pixels=new Uint32Array(c.getImageData(0,0,160,160).data.buffer)
   frames++
   if(!boss.hp){
    if(pixels.some(Boolean))issues.push([boss.id,'defeat'])
    return
   }
   if(pixels.filter(Boolean).length<7000)issues.push([boss.id,'empty'])
   checkEdges(pixels,boss.id,boss.phase)
   return pixels
  }
  function difference(a,b,{x=80,y=80,radius=80}={}){
   let changed=0
   for(let j=y-radius;j<y+radius;j++)for(let i=x-radius;i<x+radius;i++){
    if(a[j*160+i]!==b[j*160+i])changed++
   }
   return changed
  }
  // The usual combat samples miss the widest swing of the clocktower's
  // wings and the tidal gate's waves. Check both ends of each animation.
  for(const [first,last,art] of [
   [61,75,await import('/src/art/bosses/rush/expedition7.ts')],
   [91,100,await import('/src/art/bosses/rush/expedition9.ts')],
  ]){
   const ids=bossRush.objective.bosses.slice(first-1,last).map(bossForm)
   const parts=ids.flatMap(id=>new BossEncounter(id).parts)
   if(Object.keys(art.bodies).length!==ids.length||ids.some(id=>art.bodies[id]!==illustrations[id]))
    issues.push([first,last,'body registration'])
   if(Object.keys(art.organs).length!==parts.length||parts.some(part=>typeof art.organs[part.id]!=='function'))
    issues.push([first,last,'missing organ'])
   for(const id of ids)for(const stage of [0,1,2])for(const pose of [-.5,1])for(const wing of [-1,1]){
    c.clearRect(0,0,160,160)
    illustrations[id](brush(c,pose,wing,false,pose<0,stage))
    checkEdges(new Uint32Array(c.getImageData(0,0,160,160).data.buffer),id,stage+1,pose,wing)
   }
  }
  const silhouettes=new Set()
  for(const id of bossIds){
   // Compare body coverage alone, ignoring palettes, weak points and effects.
   c.clearRect(0,0,160,160)
   illustrations[id](brush(c,0,0))
   const body=c.getImageData(0,0,160,160).data
   let mask=''
   for(let y=2;y<160;y+=4)for(let x=2;x<160;x+=4)mask+=body[(y*160+x)*4+3]>128?'1':'0'
   if(silhouettes.has(mask))issues.push([id,'duplicate silhouette'])
   silhouettes.add(mask)
   let previous
   for(const phase of [1,2,3]){
    const boss=new BossEncounter(id)
    if(phase>1)boss.damage(boss.max*(phase===2?.33:.67))
    const part=boss.parts[phase-1]
    const key=id+'/'+part.id
    boss.tick(.25,field)
    const idle=draw(boss)
    if(previous&&difference(idle,previous)<100)issues.push([key,'unchanged phase'])
    previous=idle
    draw(boss,true)
    const windup=boss.definition.phases[phase-1].windup
    boss.tick((phase===1?2:1)-.25+windup*.6,field)
    draw(boss,true)
    const charging=draw(boss)
    if(difference(idle,charging,{...part,radius:part.radius+8})<60)issues.push([key,'no warning'])
    for(const view of views){
     board.width=view.width
     board.height=view.height
     drawBossWarning(ctx,boss,view)
     forecasts++
     for(let row=0;row<BOARD_ROWS;row++)for(let col=0;col<BOARD_COLS;col++){
      const {x,y}=view.point(col+.5,row)
      const marked=ctx.getImageData(x,y,1,1).data[3]>0
      const locked=boss.warning.cells.some(cell=>cell.col===col&&cell.row===row)
      if(marked!==locked)issues.push([key,view.portrait,'wrong cell',col,row])
     }
    }
    boss.damage(10,part.id)
    if(difference(charging,draw(boss),part)<100)issues.push([key,'no hit flash'])
    boss.damage(part.max,part.id)
    draw(boss,true)
    const broken=draw(boss)
    if(difference(idle,broken,part)<100||bossPartAt(boss,part.x,part.y))issues.push([key,'wrong socket'])
    for(const other of boss.parts)if(other!==part&&difference(idle,broken,other))issues.push([key,'other part moved'])
    boss.damage(boss.max)
    draw(boss)
   }
  }
  return {frames,forecasts,silhouettes:silhouettes.size,issues}
 })
 console.log('Boss art',JSON.stringify(result))
 assert.deepEqual(result.issues,[])
 assert.equal(result.silhouettes,100)
 assert.equal(result.frames,100*3*8)
 assert.equal(result.forecasts,100*3*2)
}

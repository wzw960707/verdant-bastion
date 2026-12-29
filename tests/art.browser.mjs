import {strict as assert} from 'node:assert'

// Sample source pixels at atlas resolution before any camera transforms.
// Use the same poses the renderer displays, including the contact frame.
export async function exerciseArtEdges(page){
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
  for(let id=0;id<12;id++){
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

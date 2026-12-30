import {flame,ice,jade,painter,tau,type Ink} from '../paint'
import {bolt,bough,coral,crystal,pendant,pine} from './scenery'

// Paint both formats in a common 180-unit vertical space. Peaks fade toward
// the horizon, while the near bank keeps its local colour and sharp edges.
export const landscapes={
 forest: {sky:'#13629b',air:'#72e2cb',mist:'#fff7ad',far:'#75bd92',near:'#258477',rock:'#105054',ink:'#082e40',water:'#1abba6',rim:'#dafa73'},
 tide:   {sky:'#1656b8',air:'#38d6ef',mist:'#fffcbe',far:'#79cdda',near:'#2986b2',rock:'#165988',ink:'#162f60',water:'#10bfc8',rim:'#99fff0'},
 lava:   {sky:'#521845',air:'#eb4536',mist:'#ffce63',far:'#ca5643',near:'#842548',rock:'#512443',ink:'#25152e',water:'#fe4c1a',rim:'#ffbd4e'},
 frost:  {sky:'#25216f',air:'#448bd4',mist:'#f0feff',far:'#86c7e9',near:'#4683c1',rock:'#365697',ink:'#1d2454',water:'#61c9f2',rim:'#c2ffff'},
 storm:  {sky:'#281456',air:'#8e53cb',mist:'#ffccbc',far:'#b379ce',near:'#6544ad',rock:'#372975',ink:'#211846',water:'#a077e0',rim:'#ffe489'},
 citadel:{sky:'#086588',air:'#4ce6bf',mist:'#fffab8',far:'#73c88c',near:'#128f80',rock:'#11606a',ink:'#0f3144',water:'#3ad9be',rim:'#fff184'},
 ruins:  {sky:'#963c49',air:'#ee985d',mist:'#ffeaa3',far:'#d38448',near:'#985144',rock:'#633344',ink:'#342038',water:'#d68149',rim:'#ffda71'},
 rift:   {sky:'#191139',air:'#67299b',mist:'#ffaceb',far:'#a453b8',near:'#51327c',rock:'#341d65',ink:'#171438',water:'#a453e3',rim:'#ffbdee'},
}
export type Landscape=keyof typeof landscapes

export function background(c:Ink,scene:Landscape,width:number,rand:()=>number,stage?:number){
 const {box,shade,path,oval,line,move,dot,glow}=painter(c)
 const t=landscapes[scene],wide=stage===undefined
 const dusk=stage===4||stage===6&&scene==='tide'
 const night=stage===7||scene==='forest'&&stage===6||scene==='citadel'&&stage===3
 const sky=night?'#171849':dusk?'#4f357f':t.sky
 const air=night?t.near:dusk?'#ed7f86':t.air
 const light=dusk?'#ffdd89':night?'#a2cfff':t.mist
 const sun=wide?521:width/2+(stage%2?45:-41),altitude=wide?65:43+rand()*33
 const horizon=wide?128:119
 box(0,0,width,180,0,shade(0,horizon,sky,air,light))

 if(scene==='frost'||scene==='rift'){
  for(let i=0;i<3;i++)move(0,15+i*17,0,()=>{
   const ribbon='M-20 -22Q120 59 243 -4T505 -18T830 -26'
   line(ribbon,shade(-42,23,'#d6fffd00','#69ffe686','#b6ffed0d'),19)
   line(ribbon,'#c4ffff69',2)
  })
 }
 if(night||scene==='frost'||scene==='storm'||scene==='rift'){
  for(let i=0;i<width/5;i++)dot(rand()*width,rand()*100,.25+rand(),'#ffffecad')
 }
 glow(sun,altitude,wide?185:108,light+'e6')
 dot(sun,altitude,wide?42:28,light+'77')
 dot(sun,altitude,wide?34:21,'#ffffed')
 if(!night&&scene!=='lava'){
  for(let i=0;i<7;i++)move(sun-100+rand()*175,-20,.28+rand()*.43,()=>{
   path('M0 0H8L49 235H-16Z',shade(0,235,'#fffff600','#fffad524','#fffaab00'),'')
  })
 }
 // Scalloped cloud silhouettes, thin highlights and a harder lit edge.
 for(let i=0;i<width/78;i++){
  const x=rand()*width,y=11+rand()*70
  if(Math.abs(x-sun)<48)continue
  move(x,y,0,()=>{
   const storm=scene==='storm'||scene==='lava'
   path('M-84 6Q-80 -1 -46 -3Q-43 -17 -26 -13C-21 -44 23 -39 28 -17Q50 -23 54 -5Q73 -4 84 4Q19 15 -84 6Z',
    shade(-35,10,...(storm?[sky+'ee',t.near+'ce',light+'9e']:['#fffff4e0','#fff5d785',light+'18'])),'')
   oval(15,13,58,1.6,light+'9e')
  },rand()*.68+.43)
 }
 if(scene==='storm'||stage===6&&scene==='forest'){
  move(wide?366:186,0,-.17,()=>bolt(c),.93)
  if(wide)move(699,0,.25,()=>bolt(c),-.76,.76)
 }
 if(wide&&scene!=='lava'){
  for(const [x,y,s] of [[337,49,.58],[361,34,.9],[380,46,.48],[542,31,.55]])
   move(x,y,-.18,()=>line('M-12 -4Q-5 -4 0 3Q3 -5 12 -6',t.rock,2.6),s)
 }
 for(const layer of [0,1]){
  const fill=layer?t.near:t.far,step=layer?68:51
  for(let i=-1;i<=width/step+1;i++){
   const x=i*step+rand()*step*.6
   const y=18+layer*26+rand()*48+Math.max(0,56-Math.abs(x-sun)*.44)
   move(x,y,0,()=>{
    if(scene==='forest'||scene==='citadel'||scene==='tide'){
     path('M-78 126Q-48 92 -37 39Q-30 2 -6 6Q3 -10 21 5Q36 6 39 41L58 115Z',fill,'')
     path('M-5 7L-17 36L-12 40L-24 85L-6 65L1 34L9 28L17 5Z','#ffffbb33','')
     for(let j=0;j<7;j++){
      const dx=j*9-28,dy=Math.abs(dx)*.58-5
      if(scene==='tide')dot(dx,dy,6+rand()*7,fill)
      else move(dx,dy,0,()=>path('M-8 18L0 -17L9 18Z',fill,''),.55+rand()*.76)
     }
    }else{
     path('M-91 113L-46 49L-30 41L0 0L21 24L31 30L49 73L98 121Z',fill,'')
     path('M0 0L-10 40L-21 42L-38 74L-68 91L-46 49L-30 41Z',scene==='frost'?'#edffff':'#fff1c04a','')
     path('M0 0L31 30L37 44L8 22L0 29L-10 40Z',scene==='frost'?'#b9eaff':'#ffcd9738','')
     if(scene==='lava')line('M0 1L12 26L9 40L28 55L32 79',t.rim,2)
    }
   },.78+rand()*.56,1.2)
  }
  box(0,66+layer*17,width,78,0,shade(66+layer*17,horizon,light+'00',light+(layer?'5e':'b9')))
 }
 // Light on the water broadens into broken horizontal strokes near the viewer.
 box(0,horizon,width,180-horizon,0,shade(horizon,186,light,t.water,t.rock))
 for(let i=0;i<width*.28;i++){
  const d=rand(),x=rand()*width,y=horizon+d*(180-horizon)
  oval(x,y,1+rand()*(6+d*17),.3+rand()*d*1.5,i%4?light+'80':t.rock+'52')
 }
 for(let i=0;i<39;i++){
  const d=rand()
  oval(sun+(rand()-.5)*(17+72*d),horizon+52*d,1+rand()*12,.4+rand()*1.4,'#ffffdabb')
 }
 if(scene==='storm'){
  for(let i=0;i<width/22;i++){
   const y=146+rand()*36
   oval(rand()*width,y,20+rand()*44,17+rand()*7,shade(y-20,y+10,'#fff3ff','#c08bea',t.near))
  }
 }
}

export function foreground(c:Ink,scene:Landscape,width:number,rand:()=>number,wide:boolean){
 const {path,move,shade,oval,dot,line,glow,star,leaf,box}=painter(c)
 const t=landscapes[scene],forest=scene==='forest'||scene==='citadel'
 for(const side of [1,-1])move(side===1?0:width,0,0,()=>{
  const reach=wide?(side===1?284:138):56
  if(forest){
   move(reach,0,0,()=>{
    path('M-137 -8L-38 -7Q-51 29 2 23Q-50 41 -47 60Q-62 122 -8 154L-128 174Z',shade(0,150,'#103d4b','#7f5938',t.ink),'')
    line('M-54 -6Q-55 27 -23 25M-58 43Q-94 122 -37 149','#ffcc7157',5)
    for(let i=0;i<3;i++){
     const x=i*24-18,y=21+rand()*42
     line(`M${x} 0q-7 ${y*.7} 2 ${y}`,t.rock,2.4)
     leaf(x+3,y,14,2.4,[t.rim,t.near,t.rock],t.rock)
    }
    if(wide)move(-19,65,0,()=>pendant(c),.96)
    for(let i=-2;i<=1;i++)move(i*58,-9+rand()*16,0,()=>bough(c,rand,i<0),i===1?.65:1.1)
   })
  }
  if(scene==='frost')for(let i=0;i<4;i++)move(reach-i*31,158,0,()=>pine(c,true),.7+rand()*.86)
  move(reach,0,0,()=>{
   const bank=forest?'M-351 73Q-116 100 -46 137L4 140L119 183H-351Z':'M-351 44L-93 90L-68 117L-17 128L-3 143L42 146L84 183H-351Z'
   path(bank,shade(118,180,t.near,t.rock,t.ink),'')
   if(!forest&&scene!=='frost'){
    for(let j=0;j<5;j++)move(20-j*23,150-j*7,-.15+rand()*.76,()=>{
     if(scene==='tide')coral(c)
     else crystal(c,scene==='lava'?flame:scene==='storm'?ice:jade)
    },.45+rand()*.96)
   }
   for(let i=0;i<10;i++){
    const x=rand()*140-77,y=161+x*.28+rand()*14
    oval(x,y,9+rand()*16,3+rand()*5,shade(y-6,y+5,scene==='frost'?'#f4fdff':t.near,t.rock,t.ink))
    if(forest){
     leaf(x,y,12+rand()*24,rand()*2-1,[t.rim,'#50af47',t.rock],t.ink)
     if(i%2){
      for(let j=0;j<5;j++)move(x,y-4,tau*j/5,()=>oval(0,-4,3,5,i%3?'#98eaff':'#ffd978'))
      dot(x,y-4,2.7,'#fff6a8')
     }
    }
   }
  })
 },side,1)
 box(0,153,width,27,0,shade(153,180,t.ink+'00',t.ink+'90'))
 for(let i=0;i<width/13;i++){
  const x=rand()*width,y=rand()*180,r=1+rand()*3
  if(!wide&&Math.abs(x-width*.5)<52&&y>38&&y<139)continue
  if(scene==='frost')dot(x,y,r*.65,'#ffffffce')
  else if(scene==='lava')oval(x,y,r*.58,r*1.6,t.rim,'',0,.52)
  else if(scene==='tide')dot(x,y,r,'#d3fffc4d','#e0ffffbf',.8)
  else{
   glow(x,y,r*3,t.rim+'88')
   if(i%3)dot(x,y,r*.55,'#fffed5')
   else star(x,y,r*1.5,'#fffbbc')
  }
 }
}

import type {EvolutionId} from '../game/evolution'
import {painter,outline as ink,flame,ice,gold,jade,violet,type Ink} from './paint'

const rose=['#fff8cc','#ff83b6','#b6346d','#703057']
const night=['#d1baff','#7365cb','#3f386f','#1c2142']
const cloud=['#fff','#c0f5ff','#5393da','#384582']

// Secondary joints use the existing 160-unit stage. Back pieces sit under
// the head and paws. The attack wind-up rotates the front staff separately.
export function foxTails(c:Ink,id:EvolutionId,w:number,p:number){
 const {move,path,line,shade,gem}=painter(c)
 const eclipse=id==='sunfall',twins=id==='twins'
 const colors=eclipse?night:twins?rose:flame
 const count=eclipse?1:twins?2:3
 if(eclipse){
  // A crescent behind the tail stays readable at card and board scale.
  move(41,79,w*.05,()=>{
   path('M-4 -53C-57 -22 -45 42 8 58L30 45C-30 16 -21 -31 -4 -53Z',shade(-54,54,...gold),ink,3.5)
   line('M-13 -39Q-36 -13 -25 18','#fffed5',3)
   gem(-27,-7,8,violet)
  })
 }
 for(let i=0;i<count;i++){
  move(62,126,-.25+i*.46+w*.045-p*.055,()=>{
   path('M0 4C-28 17 -53 -4 -39 -39L-32 -29Q-33 -55 -14 -73Q-19 -39 -4 -24L-10 -30Q-14 -9 3 -4Z',shade(-68,7,...colors),ink,3.4)
   path('M-40 -16Q-47 -32 -39 -39L-32 -29Q-33 -55 -14 -73Q-18 -50 -9 -35L-21 -42L-27 -22L-31 -27Z',shade(-70,-16,'#fffbd0',colors[1]),ink,2)
   line('M-34 -7Q-27 3 -17 2','#fff0a9',2.6)
   if(eclipse)gem(-28,-16,12,gold)
  })
 }
}

export function foxCharm(c:Ink,id:EvolutionId,w:number,p:number,skill:boolean){
 const {move,path,line,shade,oval,star,gem,glow}=painter(c)
 const eclipse=id==='sunfall',twins=id==='twins'
 const pal=eclipse?gold:twins?rose:flame
 if(eclipse){
  path('M43 51L49 25L72 39L89 8L103 37L128 23L126 51L101 46L89 58L69 45Z',shade(8,56,...night),ink,3)
  line('M50 32L73 43L89 18L101 42L122 31','#ffdf75',3)
  gem(89,37,12,gold)
 }else if(twins){
  for(const side of [-1,1])move(85+side*36,55,side*.15,()=>{
   path('M-2 1Q-34 -29 -22 11Q-18 19 -2 7Q11 20 18 -6Q14 -14 -2 1',shade(-10,14,...rose),ink,3)
   gem(-1,3,8,gold)
  },side,1)
 }else{
  path('M56 53L59 32L75 39L84 9L94 33L114 19L111 44L86 55Z',shade(8,53,...flame),ink,3)
  line('M68 39L80 45L87 27L92 40L104 32','#fff3a6',3)
 }
 move(129+p*4,103-p*12,w*.13+p*.17,()=>{
  if(eclipse){
   oval(0,0,18,18,shade(-18,15,...night),ink,3)
   path('M6 -14C-16 -12 -10 11 9 5C-7 25 -28 -9 6 -14Z','#ffe26f','')
   star(5,-6,6)
  }else for(const side of twins?[-1,1]:[0])move(4*side,side*11,side*.38,()=>{
   path('M-14 8Q-20 -4 -6 -14L-8 -4Q0 -8 2 -21Q24 1 8 12Q-5 18 -14 8Z',shade(-18,15,...pal),ink,3)
   path('M-8 5L-1 -6L0 -1L6 -7Q13 12 -4 10Z','#fff6a6','')
  },twins?.78:1.17)
  if(skill){
   glow(0,0,21,pal[1]+'cc')
   for(const side of [-1,1])star(side*12,-15*side,9,pal[0],p)
  }
 })
}

export function dragonWings(c:Ink,id:EvolutionId,w:number,p:number,skill:boolean){
 const {move,path,line,shade,leaf,gem,star}=painter(c)
 const mist=id==='mist',crystal=id==='shard'
 const palette=mist?cloud:crystal?violet:jade
 for(const side of [-1,1])move(80,0,0,()=>{
  move(34,100,-.08+.045*w+.045*p,()=>{
   if(mist){
    path('M-8 11Q-4 -29 25 -71Q44 -51 27 -33Q48 -23 25 -9Q38 9 0 20Z',shade(-69,20,...cloud),ink,3.5)
    line('M1 0Q22 -12 24 -28M5 -11Q11 -30 25 -42','#fff',4)
   }else if(crystal){
    for(let i=0;i<3;i++)move(3,i*7,.15+i*.44,()=>{
     path('M-12 5L-9 -41L8 -69L14 -29L3 6Z',shade(-68,4,...violet),ink,3)
     line('M-6 -27L6 -56L1 -17','#e7ffff',2.5)
    },1,1-i*.29)
   }else{
    path('M-7 16Q20 -3 16 -55Q39 -35 21 -12L32 -18Q39 23 -8 30Z',shade(-47,30,...jade),ink,3)
    line('M0 18Q24 10 18 -4','#fffdb8',3)
    leaf(9,18,26,1.53+.08*w,gold,ink)
   }
   if(skill)star(18,-15,10,palette[0],w*.45)
  })
 },side,1)
 move(82,42,w*.035,()=>{
  if(crystal){
   for(let i=-1;i<=1;i++)gem(i*14,i===0?-17:-9,i===0?14:10,violet)
  }else if(mist){
   path('M-27 -4Q-25 -26 -12 -18Q-2 -44 12 -19Q30 -23 25 -5L5 5Z',shade(-29,7,...cloud),ink,3)
  }else{
   leaf(-2,-7,31,-.89,jade,ink);leaf(0,-7,35,.8,jade,ink)
  }
  gem(0,0,12,palette)
 })
}

export function dragonClaw(c:Ink,id:EvolutionId,w:number,p:number,skill:boolean){
 const {move,oval,gem,star,glow,line}=painter(c)
 move(123+p*4,117-p*9,w*.19-p*.32,()=>{
  const pal=id==='mist'?ice:id==='shard'?violet:jade
  if(id==='aurora'){
   oval(0,0,19,18,'#69e5d86b',ink,3)
   line('M0 -10V10M-10 0H10','#fff6a7',6)
  }else if(id==='mist'){
   for(let i=0;i<3;i++)move(0,0,i*Math.PI/3,()=>{
    line('M0 -19V19M-6 -13L0 -8L6 -13M-6 13L0 8L6 13',ink,5)
    line('M0 -19V19M-6 -13L0 -8L6 -13M-6 13L0 8L6 13','#adffff',2)
   })
  }else for(let i=-1;i<=1;i++)gem(i*9,i*4,10,pal)
  if(skill){glow(0,0,24,pal[1]+'ee');star(0,0,21,'#ffffff',p)}
 })
}

export function owlHat(c:Ink,id:EvolutionId,w:number,p:number,skill:boolean){
 const {path,line,move,shade,oval,gem,star,glow}=painter(c)
 const chain=id==='arc',moon=id==='quasar'
 const pal=chain?gold:moon?violet:ice
 move(80,54,.044*w-.07*p,()=>{
  if(chain){
   path('M-51 -2L-56 -39L-26 -24L-13 -43L-2 -27L26 -39L25 -17L50 -28L47 3Z',shade(-40,7,...night),ink,3.5)
   path('M-17 -34L9 -36L-4 -17L18 -19L-9 8L-3 -10L-23 -7Z',shade(-35,6,...gold),ink,2.6)
  }else if(moon){
   path('M-48 -2Q-35 -51 19 -43L45 -24L21 -26L39 2Z',shade(-44,4,...night),ink,3.5)
   path('M7 -41Q-19 -27 7 -12Q-24 -8 -19 -30Q-16 -44 7 -41Z','#ffdc83',ink,2)
   star(11,-25,8)
  }else{
   oval(0,-15,49,26,shade(-40,12,...cloud),ink,3)
   oval(2,-16,68,12,'#76bffe27',ink,6,-.25)
   oval(2,-16,68,12,'','#fff5a9',3,-.25)
   for(let i=-1;i<=1;i++)gem(i*43,-13-i*12,8,gold)
  }
  path('M-49 -5Q-78 2 -57 10Q-6 22 50 10Q73 0 47 -8Q14 3 -49 -5Z',shade(-6,14,...pal),ink,3.6)
  gem(4,3,11,moon?gold:violet)
 })
 for(const side of [-1,1])move(80+side*40,110,side*(.4+.07*w+.24*p),()=>{
  path('M-14 -3Q-4 -18 14 -11L22 22L11 15L7 28L-2 19L-8 23Z',shade(-14,25,...pal),ink,3)
  line('M-1 -3L6 13L9 1',pal[0],3)
  if(skill){glow(1,3,22,pal[1]+'ce');star(3,2,14,pal[0],p)}
 },side,1)
}

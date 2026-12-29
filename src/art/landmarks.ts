import {painter,jade,violet,wood,lime,gold,tau,type Ink} from './paint'
import {iconCanvas} from './items'

const rock=['#e7edd1','#aebeb2','#657e7e','#344658']
const edge='#263946'

// These decorations are baked once into the landscape. A deterministic local
// drawing keeps a changed tile from moving the grass on unrelated cells.
export function landmark(c:Ink,id:number,cx:number,cy:number,width:number){
 const {move,line,path,oval,shade,grad,leaf,gem,star}=painter(c)
 const s=Math.min(1,(width-8)/120)
 move(cx,cy,0,()=>{
  oval(0,18,56,27,grad(0,13,56,'#112d3b95','#1c403766','#21304000'))
  const shard=(x:number,y:number,r:number,a:number)=>move(x,y,a,()=>{
   path('M-19 10L-14 -10L1 -18L16 -9L21 6L10 14L-8 15Z',shade(-18,16,...rock),edge,2.7)
   path('M-13 -9L0 -16L12 -10L4 -3L-9 0Z',rock[0],'')
   path('M4 -2L14 -7L19 5L9 12L-1 11Z',rock[2],'')
   line('M-16 5L-8 2L-3 6M9 2L8 8','#fffad6',1.8)
  },r)
  if(id===2){
   // A jagged floor break remains recognisable between adjacent blockers.
   path('M-54 -11L-32 -21L-23 -40L-6 -22L15 -35L16 -17L50 -23L35 -4L54 11L24 18L2 40L-11 16L-47 26L-39 8Z',shade(-39,33,'#425654','#211c32','#52776a'),edge,4)
   line('M-48 -10L-28 -16L-19 -6L-12 -13M-39 22L-8 9L2 35M17 18L38 8','#ecce94',3)
   shard(-30,3,1.1,-.28);shard(15,-17,1.3,.15);shard(29,15,.9,.08)
   shard(-10,24,.6,.36);shard(-32,-24,.53,-.16)
   line('M4 -23L12 -26L10 -15L23 -10','#48586a',3)
   leaf(-39,0,15,-.52,lime,edge)
   return
  }
  if(id===1){
   oval(0,7,51,34,shade(-30,39,'#194e6e','#269cb1','#78f8e6'),edge,3)
   for(let i=0;i<10;i++)shard(48*Math.cos(i*tau/10),6+30*Math.sin(i*tau/10),.4+i%2*.12,i*.91)
   for(const r of [22,33,41])oval(0,6,r,r*.54,'','#a2fff4be',2)
   for(const side of [-1,1])move(side*26,20,0,()=>{
    oval(0,0,13,6,shade(-6,6,...lime),edge,1.7)
    for(let i=-1;i<=1;i++)leaf(1,-2,14,i*.81,['#fff','#ffafd1','#cf5490'],edge)
   })
   c.drawImage(iconCanvas('dew'),-29,-41,58,58)
  }else if(id===3){
   for(let i=0;i<3;i++)move(0,0,i*tau/3,()=>{
    path('M-48 7Q-45 -34 -2 -42L-9 -48L21 -39L-3 -24L-1 -32Q-32 -28 -48 7Z',shade(-48,5,...jade),edge,2)
    line('M-34 -20Q-23 -32 -8 -35','#fffed7',2.3)
    leaf(34,-24,19,2.1,lime,edge)
   })
   oval(0,1,29,25,'#135863ae','#deffbf',2)
   c.drawImage(iconCanvas('wind'),-28,-27,56,56)
  }else if(id===4){
   for(let i=0;i<5;i++)shard((i-2)*18,19+4*Math.sin(i*2),.76,i*.7)
   for(const i of [-2,2,-1,1,0])move(i*16,6+i*i,i*.38,()=>{
    path('M-11 12L-13 -23L0 -47L13 -21L11 14L-2 20Z',shade(-46,20,...violet),edge,2)
    path('M0 -43L-9 -20L-5 11L1 -8Z','#fbecff','')
    path('M2 -7L10 -19L8 11L-2 17Z','#48207b99','')
    line('M-10 -22L2 -10L9 -20','#ffe2ff',1.8)
   },1,1-Math.abs(i)*.17)
   star(16,-24,10);star(-23,-4,7)
  }else if(id===5){
   oval(0,5,50,31,shade(-24,35,'#643e58','#993542','#5a2734'),edge,3)
   for(let i=0;i<8;i++)move(0,0,i*tau/8,()=>{
    path('M-27 -15Q-2 -43 26 -22L29 -12Q3 -30 -21 -4Z',shade(-36,-7,...wood),edge,2.4)
    path('M-10 -27L-3 -46L7 -29L0 -23Z',shade(-46,-23,'#fffcb7','#ff864c','#cf2554'),edge,2)
    line('M-4 -38L-5 -30M10 -25L17 -21','#fffcc8',1.9)
   })
   for(let i=0;i<6;i++)leaf(0,0,24,i*tau/6,['#ffe38f','#f34c44','#8c114b'],edge)
   gem(0,0,9,gold)
  }else if(id===6){
   oval(0,35,36,9,'#21383f49')
   path('M-47 -2L-35 16L-19 14L-9 30L2 22L18 27L26 9L37 13L47 -4Z',shade(-7,32,...rock),edge,3)
   path('M-27 1L-10 6L-8 25L-19 9L-31 11ZM4 1L14 1L18 22L6 15Z',rock[2],'')
   oval(0,-7,49,23,shade(-29,15,...lime),edge,3)
   line('M-40 -6Q-10 10 37 -4','#fff8a8',3)
   for(const side of [-1,1]){
    leaf(side*29,1,23,.72*side,lime,edge)
    gem(side*24,26,5,jade)
    star(side*47,-23,7)
   }
   c.drawImage(iconCanvas('coin'),-25,-43,50,50)
  }
 },s)
}

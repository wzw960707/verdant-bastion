import {bladePaths,type BladeId} from '../game/blade'
import {painter,outline as ink,gold,lime,jade,tau,type Ink} from './paint'

const rose=['#fff7e4','#ffafca','#d14982','#733466']
const bronze=['#fffec3','#ffc658','#cb5737','#702842']
const silk=['#c3ffca','#31bc91','#126868','#142c42']

// Tied cloth, flower streamers and the brim sit behind the hood. The mask,
// eyes and scarf share an anchor in all forms, leaving the sword arms free.
export function drawBlade(c:Ink,id:BladeId|undefined,w:number,p:number,blink:boolean,skill:boolean,hit:boolean){
 const {move,path,line,oval,shade,grad,dot,star,gem,leaf}=painter(c)
 const sword=id==='cleave',flower=id==='blossom',medic=id==='grove'
 const pal=sword?bronze:flower?rose:medic?jade:lime
 const sway=w*.05,flinch=hit?3:0
 const bloom=(x:number,y:number,r:number,a:number)=>move(x,y,a,()=>{
  for(let i=0;i<5;i++)move(0,0,i*tau/5,()=>{
   path('M0 2Q-10 -7 -4 -12L0 -10L5 -12Q9 -4 0 2',shade(-12,1,...rose),ink,1.5)
   line('M0 0V-6','#fff5af',1.4)
  })
  dot(0,0,4,'#ffe07f',ink,1.5)
 },r/13)
 // Rear folds open as the blade is raised.
 for(const s of [-1,1])move(78,96,.05*w*s,()=>{
  path('M0 0Q27 7 50 -6L43 9L62 17Q44 41 11 31L15 18Z',shade(-5,36,...pal),ink,3)
  line('M12 13Q32 16 45 11M27 23L44 21','#fff3a9',2)
 },s,1)
 for(const side of [-1,1])move(80+side*22,135,side*.18,()=>{
  oval(0,0,17,11,shade(-12,10,...silk),ink,3)
  path('M-14 0L-1 -7L15 -4L7 2L0 0L-7 5Z',shade(-7,5,...gold),ink,2)
 })
 path('M56 93L111 95L116 133L84 140L43 132Z',shade(90,140,...silk),ink,4)
 path('M48 102L95 125L88 135L51 119M110 98L62 129L78 136L113 119',shade(99,133,...pal),ink,2.5)
 line('M52 127Q78 134 111 125','#ffda7f',5)
 move(79-flinch,72+flinch,-.035*p+sway*.45,()=>{
  if(flower){
   for(const s of [-1,1])move(21*s,-29,s*(.2+sway),()=>{
    path('M-10 28Q-20 -22 6 -37L9 -20L24 -24Q25 6 4 28',shade(-38,26,...rose),ink,3)
    line('M0 20Q11 -9 5 -28M6 6L18 -13','#fffadc',3)
   },s,1)
  }else if(!medic){
   for(const s of [-1,1])move(30*s,-23,s*(.22+sway),()=>{
    path(sword?'M-9 9L-14 -20L-3 -17L14 -39L18 -7L10 13Z':'M-13 7Q-13 -16 17 -29L16 -6L28 -10L10 16Z',shade(-33,15,...pal),ink,3.5)
    line('M-4 6L10 -15L9 5',pal[0],3)
   },s,1)
  }
  path('M-49 6C-57 -56 48 -64 52 -8L56 11L42 26L8 39L-31 30L-53 18Z',grad(-13,-34,80,...pal),ink,3.7)
  path('M-48 -1L-14 2L10 7L49 -8L45 14L14 28L-16 25L-42 17Z',shade(-8,26,'#0c1832','#0f2b3c','#145653'),ink,3)
  line('M-40 -13Q-31 -31 -15 -32M-38 -9L-32 -8',pal[0],3.3)
  for(const s of [-1,1])move(8+s*19,12,-.15*s,()=>{
   if(blink){line('M-8 3Q0 -3 8 2','#eaffad',3);return}
   oval(0,0,7.5,10.6,shade(-10,10,'white','#ffeca0',pal[1]),ink,2)
   oval(2,1,2.1,7,'#355247')
   dot(-2,-4,2.7,'white')
  })
  line('M-37 13L-27 18M-32 20L-26 23M46 9L41 13',pal[1],2.5)
  path('M-45 22Q-14 32 0 22Q21 18 45 21L36 35Q7 50 -37 36Z',shade(21,43,...silk),ink,3)
  line('M-30 31Q-11 35 10 27M-14 37L18 32','#8bf2b4',2.3)
  if(medic){
   path('M-65 -6L-12 -57L6 -59L70 -11Q37 1 -4 -5Q-52 -3 -65 -6Z',shade(-58,2,'#ffffbf','#d9c66e','#916339','#44314a'),ink,3.5)
   for(let i=-3;i<=3;i++)line(`M-3 -52L${i*15} -9`,'#6949399c',2)
   line('M-54 -15Q0 -9 54 -19M-32 -35Q-4 -31 29 -38','#fcf3ab',3)
   leaf(19,-26,32,.84,jade,ink);leaf(21,-22,30,1.5,lime,ink)
   gem(20,-19,8,jade)
  }else if(flower){
   bloom(-31,-21,22,w*.13);bloom(-11,-30,14,-w*.16)
   for(let i=0;i<3;i++)dot(-46+i*2,-9+8*i,3,'#ffe196',ink,1.3)
  }else{
   path('M-40 -10L-30 -23L-8 -17L6 -35L21 -20L41 -29L31 -11L7 2Z',shade(-33,2,...gold),ink,2.7)
   gem(6,-16,11,sword?bronze:jade)
  }
 })
 gem(81,127,8,gold)
 // The heavy sword has a broad asymmetric spine. The other hilts carry
 // paired petals or a silver sickle and a stoppered medicinal gourd.
 for(const s of [-1,1]){
  const active=s>0||(!sword&&!medic)
  const x=79+s*(sword?38:36)+p*3,y=117-(active?7:2)*p+flinch
  if(s<0&&medic)move(x-8,y-6,sway-.25,()=>{
   path('M-7 -28H8V-19Q19 -12 10 -4C36 30 -35 31 -12 -3Q-19 -12 -7 -19Z',shade(-28,22,...gold),ink,3)
   line('M-11 -3H11M-6 -22H7','#bf4240',5)
   line('M-9 7L-5 4','#fffbc6',3)
   gem(1,8,7,jade)
  })
  if(active)move(x,y,s*(.07+.14*p+.02*w),()=>{
   line('M0 21V-22',ink,10);line('M0 21V-22','#a26044',5)
   if(medic){
    path('M-3 -13Q-18 -45 4 -72Q-5 -39 15 -21L8 -11Z',shade(-74,-10,...jade),ink,3)
    line('M-4 -53Q-10 -34 0 -21','white',2.7)
   }else{
    const d=sword?'M-7 -14L-17 -56L-8 -51L-6 -75L4 -91L14 -66L9 -14Z':
     flower?'M-5 -12Q-25 -50 5 -69L5 -56L14 -60L12 -37L5 -11Z':'M-5 -13L-12 -38L6 -64L10 -35L5 -12Z'
    path(d,shade(-85,-12,'#fffdf2',pal[0],pal[1],pal[2]),ink,3)
    path('M-4 -16L1 -48L6 -31L4 -16Z',pal[3]+'99','')
    line('M-6 -34L1 -51M-4 -22L-4 -28','#fff',2.7)
   }
   path('M-15 -22L0 -17L15 -23L12 -12L0 -8L-13 -13Z',shade(-25,-8,...gold),ink,2.5)
   if(flower)bloom(0,-15,10,w*.12)
   else gem(0,-15,6,pal)
   if(skill){star(-4,-41,11);star(6,-31,5)}
  },s,1)
  oval(x,y+2,12,10,shade(y-9,y+12,...silk),ink,3,-s*.42)
  line(`M${x-6} ${y}l5 -4l6 1`,pal[0],2.5)
 }
}

type Point={x:number;y:number}
export type Slash={id:BladeId|'leaf';start:number;from:Point;to:Point;burst:boolean}

export function drawSlash(c:Ink,{id,from,to,burst}:Slash,q:number){
 const {move,path,line,star,leaf}=painter(c)
 const hue=id==='leaf'?'#dafa8a':bladePaths[id].color
 const dx=to.x-from.x,dy=to.y-from.y,d=Math.hypot(dx,dy)
 move(from.x,from.y-7,Math.atan2(dy,dx),()=>{
  c.globalAlpha=1-q*q
  const head=Math.max(58,d)*(1-(1-q)**3)
  const tail=head*q*.85,arc=burst?44:29
  path(`M${tail} 4Q${head*.72} ${-arc} ${head+14} 0Q${head*.72} ${-arc*.28} ${tail} 10Z`,hue,'#213b46',2)
  line(`M${tail} 3Q${head*.72} ${-arc+6} ${head+10} 0`,'#ffffdb',2.7)
  if(id==='grove')leaf(head,-13,21,1+q*2,jade,ink)
  if(id==='blossom')for(let i=0;i<3;i++)leaf(head,-12,17,tau*i/3+q*3,rose,ink)
  if(burst)star(head,0,14,'#fffbe3',q*tau)
 })
}

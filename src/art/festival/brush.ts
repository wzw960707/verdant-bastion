import {painter,stops,type Ink} from '../paint'

// All the illustrations use the same ground line (145) and a key light from
// the top left. Keep secondary contours thin so the outer shape reads at 48px.
export const ink='#251c39'
export const brass=['#fff9be','#ffcd54','#c46928','#81313a']
export const porcelain=['#ffffff','#fff3de','#e7b594','#a46475']
export const midnight=['#8683b5','#474873','#2b264c','#191732']
export const lacquer=['#ffba63','#ff5340','#bf1e3f','#681f48']
export const sea=['#deffef','#5aecd3','#139b9c','#11547a']
export const snow=['#ffffff','#e4faff','#91d4f4','#677bb5']

type Color=string|CanvasGradient|CanvasPattern
export type Brush=ReturnType<typeof brush>
export type Illustration=(p:Brush)=>void
export type FestivalArt={
 guard:Illustration
 enemies:[Illustration,Illustration,Illustration]
 boss:Illustration
}
export function brush(c:Ink,pose:number,wing:number,blink=false,hit=false,stage=0){
 const p=painter(c)
 const {path,line,move,oval,grad,dot,star,shade,glow}=p
 const sweep=(x:number,y:number,u:number,v:number,...colors:string[])=>stops(c.createLinearGradient(x,y,u,v),colors)
 const wash=(d:string,color:Color)=>path(d,color,'')
 const band=(d:string,w:number,fill:Color,edge:Color=ink)=>{
  line(d,edge,w+4);line(d,fill,w)
 }
 // Absolute coordinates inside a joint, local coordinates inside move().
 const pivot=(x:number,y:number,angle:number,draw:()=>void,sx=1,sy=sx)=>move(x,y,angle,()=>{
  c.translate(-x,-y);draw()
 },sx,sy)
 const pair=(x:number,draw:(side:number)=>void)=>{
  for(const side of [-1,1])move(x,0,0,()=>draw(side),side,1)
 }
 const clip=(d:string,draw:()=>void)=>{
  c.save();c.clip(new Path2D(d));draw();c.restore()
 }
 const spark=(x:number,y:number,r:number,tint:string,angle=0)=>{
  glow(x,y,r*2,tint+'ac');star(x,y,r,tint,angle);star(x,y,r*.67,'#ffffed',angle)
 }
 const eye=(x:number,y:number,color:string,size=1,side=1)=>move(x,y,0,()=>{
  if(blink||hit){line(hit?'M-6 -4L5 0L-6 3':'M-6 1Q1 -4 7 1',ink,3);return}
  oval(0,0,6.5,9,shade(-6,9,ink,color),ink,2.2)
  oval(-.2,-1,3.9,6,ink)
  line('M-5 6Q0 11 5 5','#fffacd9c',1.5)
  oval(-2,-4,2.8,3.3,'white');dot(2,3,1.35,'#fff')
  line('M-5 -5Q-1 -10 5 -7L8 -9',ink,2.3)
 },side*size,size)
 // A tapered luminous iris, oriented towards the muzzle.
 const glare=(x:number,y:number,side=1,size=1,color='#ff3464')=>move(x,y,side*(pose*.16+(hit?.26:0)),()=>{
  glow(0,0,18,color+'86')
  path('M-12 2Q1 -1 12 -10Q15 6 4 8Q-5 10 -12 2Z',shade(-6,9,'#fffdc5',color,'#a01b60'),ink,2.6)
  oval(1,2,2.1,5,ink);dot(5,-1,2,'#fff')
  line('M-8 1L10 -8','#fffacaa3',1.3)
 },side*size,size)
 const mitt=(x:number,y:number,r:number,pal=porcelain,a=0)=>move(x,y,a,()=>{
  path('M-9 4Q-13 -3 -7 -7Q-5 -10 0 -8Q6 -10 8 -5Q14 0 8 6Q-3 13 -9 4Z',grad(-4,-6,17,...pal),ink,2.5)
  line('M-5 -5L-3 -2M1 -6L2 -4','#fffac6cc',1.8)
 },r/10)
 const boot=(x:number,y:number,pal:string[],a=0)=>move(x,y,a,()=>{
  path('M-11 -9L6 -8Q7 -3 13 -2Q22 6 10 8H-9Q-16 6 -11 -9Z',shade(-9,9,...pal),ink,2.8)
  line('M-10 4Q2 7 13 4','#ffde95',2.1);oval(8,0,4,1.6,'#ffffff93')
 })
 return {...p,sweep,wash,band,pivot,pair,clip,spark,eye,glare,mitt,boot,
  pose:Math.max(-.55,Math.min(1,pose)),wing:Math.max(-1,Math.min(1,wing)),blink,hit,stage}
}

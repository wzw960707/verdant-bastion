export type Ink=CanvasRenderingContext2D
export const outline='#202337'
export const tau=Math.PI*2
export function canvas(w:number,h=w){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
export function stops(g:CanvasGradient,colors:string[]){
 colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
 return g
}
type Paint=string|CanvasGradient|CanvasPattern
export function painter(c:Ink){
 c.lineJoin='round';c.lineCap='round'
 const shade=(a:number,b:number,...colors:string[])=>stops(c.createLinearGradient(0,a,0,b),colors)
 const grad=(x:number,y:number,r:number,...colors:string[])=>stops(c.createRadialGradient(x,y,0,x,y,r),colors)
 const shape=(d:Path2D,fill:Paint,stroke:Paint='',w=3)=>{
 if(fill){c.fillStyle=fill;c.fill(d)}
 if(stroke&&w){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(d)}
 }
 const path=(s:string,fill:Paint='',stroke:Paint=outline,w=3)=>shape(new Path2D(s),fill,stroke,w)
 const line=(s:string,stroke:Paint,w=2)=>path(s,'',stroke,w)
 const oval=(x:number,y:number,rx:number,ry:number,f:Paint,s:Paint='',w=3,a=0)=>{
 const d=new Path2D();d.ellipse(x,y,rx,ry,a,0,tau);shape(d,f,s,w)
 }
 const dot=(x:number,y:number,r:number,f:Paint,s:Paint='',w=3)=>oval(x,y,r,r,f,s,w)
 const box=(x:number,y:number,b:number,h:number,r:number,f:Paint,s:Paint='',w=3)=>{
 const d=new Path2D();d.roundRect(x,y,b,h,r);shape(d,f,s,w)
 }
 const move=(x:number,y:number,a:number,fn:()=>void,sx=1,sy=sx)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);fn();c.restore()}
 const star=(x:number,y:number,r:number,color:Paint='#fffddd',spin=0)=>move(x,y,spin,()=>path('M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10',color,''),r/10)
 const glow=(x:number,y:number,r:number,color:string)=>dot(x,y,r,grad(x,y,r,color,color.slice(0,7)+'00'))
 const gem=(x:number,y:number,r:number,pal:string[],stroke=outline)=>move(x,y,0,()=>{
 path('M0 -14L10 -3L7 8L0 14L-8 7L-10 -3Z',pal[1],stroke,2)
 path('M0 -14L3 -4L-3 5L-10 -3Z',pal[0],'')
 path('M3 -4L10 -3L7 8L0 14L-3 5Z',pal[2],'')
 line('M-7 -4L0 -12L3 -4L9 -3M3 -4L-3 5L0 12','#ffffff96',1.5)
 star(-3,-6,4)
 },r/10)
 const leaf=(x:number,y:number,size:number,a:number,pal=['#e5fc7d','#65c847','#187550'],edge='#173d32')=>move(x,y,a,()=>{
 path('M0 0C-23 -9 -16 -29 0 -41Q28 -13 0 0Z',shade(-40,1,...pal),edge,2)
 path('M0 -1Q6 -23 0 -38Q26 -13 0 -1','#12342638','')
 line('M0 0Q7 -20 0 -35M2 -11L-6 -20M3 -19L9 -25','#ffffafab',1.8)
 },size/40)
 return {shade,grad,path,line,oval,dot,box,move,star,glow,gem,leaf}
}
export const gold=['#fffee0','#ffe069','#e49430','#9c4c1d']
export const ice=['#e3ffff','#64eaf5','#2071df']
export const violet=['#fff0ff','#dc8bff','#7944e9']
export const lime=['#faff9b','#9fea46','#25a656','#106353']
export const flame=['#fff383','#ff8929','#e03c29','#9b2442']
export const jade=['#fffed1','#50ffce','#0aa3a2','#134a6b']
export const wood=['#ffd881','#bf7035','#743b2a','#422538']


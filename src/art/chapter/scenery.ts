import {gold,ice,jade,painter,wood,type Ink} from '../paint'

// The base of each prop is at (0, 0), so the same painted objects can sit
// on a distant bank in the panorama or fill the foreground of a stage.
export function pine(c:Ink,snow=false){
 const {path,line,box,shade}=painter(c)
 box(-3,-54,6,55,2,'#433649')
 for(let i=0;i<4;i++){
  const y=-6-i*17,w=30-i*5
  const skirt=`M0 ${y-42}Q${w*.48} ${y-13} ${w} ${y-3}L${w*.46} ${y-6}L${w*.64} ${y}L0 ${y-5}L${-w} ${y-1}Q${-w*.54} ${y-12} 0 ${y-42}Z`
  path(skirt,shade(y-39,y,snow?'#609dd3':'#309a70',snow?'#233f76':'#104454'),'')
  path(`M0 ${y-42}Q${w*.31} ${y-20} ${w*.94} ${y-8}L${w*.4} ${y-13}L0 ${y-9}L${-w*.34} ${y-18}L${-w*.79} ${y-11}Z`,
   shade(y-35,y,snow?'#ffffff':'#c1eb64',snow?'#8ceaff':'#209575'),'')
  line(`M0 ${y-40}L${-w*.33} ${y-21}`,snow?'#fff':'#eeff94',2)
 }
}

export function bough(c:Ink,rand:()=>number,shaded=false){
 const {oval,shade}=painter(c)
 const [rim,top,leaf,base]=shaded?['#6cba67','#248d65','#12575b','#082638']:['#f4ff9c','#aeed49','#43af59','#13665b']
 oval(0,5,52,26,shade(-20,27,top,leaf,base))
 for(let j=0;j<9;j++){
  const x=(j%5-2)*20+(j>4?8:0),y=(j>4?-17:-1)+x*x*.005+rand()*6
  const r=13+rand()*8
  oval(x,y,r*1.25,r,shade(y-r,y+r,rim,top,leaf,base))
  for(let k=0;k<5;k++)oval(x+(rand()-.5)*r*1.6,y-r*.6+rand()*7,2+rand()*4,1.6,k%2?rim:top,'',0,rand()-.6)
 }
}

export function ledge(c:Ink,top:string,rock:string,dark:string){
 const {path,line,shade}=painter(c)
 path('M-68 0L-58 -10L-16 -13L6 -17L40 -12L64 -7L70 3L43 17L24 16L4 29L-18 16L-49 14Z',shade(-13,25,rock,dark),dark,2)
 path('M-64 0L-58 -10L-16 -13L6 -17L40 -12L64 -7L44 -2L20 -4L5 2L-22 -3L-32 2Z',shade(-16,1,top,rock),'')
 path('M-32 2L-22 -3L-14 12L-27 9ZM5 2L20 -4L7 23L-6 9ZM44 -2L64 -7L50 9L40 14Z','#ffffff26','')
 line('M-57 -8L-35 -10L-26 -8M-16 -12L7 -16L37 -11M45 -5L57 -7',top,2)
}

export function cascade(c:Ink){
 const {path,line,oval,shade}=painter(c)
 path('M-15 0Q-13 62 -22 87H26Q14 72 13 0Z',shade(0,86,'#fffee3','#64fbed','#429fe1','#cafefd'),'')
 for(const [x,y] of [[-11,49],[-4,68],[3,32],[8,55]])line(`M${x} 2l${x*.2} ${y}`,'#ffffffbd',2.6)
 oval(0,86,34,5,'#defeffa6')
 for(let i=-3;i<=3;i++)oval(i*8,84+Math.abs(i),8,10-Math.abs(i)*2,'#edfffbce')
}

export function bridge(c:Ink,rail:string,deck:string){
 const {line,path,box,dot,glow,shade}=painter(c)
 path('M-100 -2Q0 -54 100 -2V13Q0 -33 -100 13Z',shade(-28,8,...wood),'#302537',3)
 line('M-98 -2Q0 -54 98 -2',deck,7)
 for(let i=-4;i<=4;i++){
  const x=i*24,y=-28+i*i*1.55
  box(x-3,y-32,6,42,2,deck,'#342535',2)
  if(!(i%2)){
   glow(x,y-33,17,'#ffd557d9')
   dot(x,y-33,5,'#fff694','#aa582d',1.4)
  }
 }
 line('M-97 -28Q0 -81 97 -28','#372b3d',7)
 line('M-97 -29Q0 -82 97 -29',rail,4)
 line('M-97 -4Q0 -56 97 -4','#fff1b7',2)
}

export function crystal(c:Ink,colors=ice){
 const {path,line,shade,star}=painter(c)
 path('M-8 -1L-12 -38L0 -57L11 -37L7 -2Z',shade(-57,0,...colors),'#273560',1.6)
 path('M-11 -37L1 -29L-4 -2L-7 -4ZM1 -30L0 -55L10 -37Z','#ffffff91','')
 path('M1 -29L10 -37L6 -3L-3 -1Z','#232a734a','')
 line('M-10 -37L1 -30L10 -37M1 -30L0 -53','#ffffee',1.4)
 star(-8,-39,4)
}

export function coral(c:Ink){
 const {line,dot,move}=painter(c)
 for(const s of [-1,1])move(0,0,0,()=>{
  const branch='M0 0Q-3 -22 13 -27T27 -52M11 -26Q4 -34 7 -45M23 -36Q39 -35 39 -46'
  line(branch,'#802951',10)
  line(branch,'#f85964',7)
  line('M1 -8Q4 -20 13 -24M25 -40L27 -51M8 -36L7 -45','#ffb08a',3)
  for(const [x,y] of [[7,-45],[27,-52],[39,-46]])dot(x,y,3.2,'#ffd19b')
 },s,s<0?.77:1)
}

export function bolt(c:Ink){
 const {path,line,glow}=painter(c)
 const flash='M-32 -8L18 -6L-7 43L18 40L-22 109L-5 57L-28 61Z'
 glow(-8,45,57,'#e3ceffce')
 path(flash,'#fafcff','#9b77ff',4)
 line('M-7 45L31 24L35 10L60 -3M0 63L22 71L37 96M-16 27L-46 14L-41 39L-68 37','#f9ebff',2)
 line('M-14 0L-16 48L4 48L-19 101','#ffffff',3)
}

// Small gilt lights, close enough to silhouette against the shaded canopy.
export function pendant(c:Ink){
 const {line,oval,box,glow,grad,gem}=painter(c)
 line('M0 -84V15','#40313b',2.6)
 line('M0 -60V-10',gold[1],1)
 glow(0,0,35,'#ffbc3be3')
 oval(0,0,7,12,grad(0,-3,14,'#fff','#fff681','#f58629'),'#6d3c34',1.6)
 for(const y of [-11,9])box(-6,y,12,3,1,gold[1],'#63333c',1)
 gem(0,16,3,jade)
}

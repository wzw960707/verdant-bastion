import {flame,gold,ice,jade,lime,painter,tau,violet,wood,type Ink} from '../paint'
import {bough,crystal,pendant,pine} from './scenery'

export function lodge(c:Ink,rand:()=>number,snow=false){
 const {box,shade,line,path,dot,move,glow,grad,oval}=painter(c)
 const trim='#492a38',roof=snow?ice:lime
 if(snow){
  for(const [x,y,s] of [[-50,0,1.12],[41,-5,1.23],[55,1,.89]])move(x,y,0,()=>pine(c,true),s)
 }else{
  path('M-73 0Q-28 -6 -29 -48L-67 -83L-46 -85L-22 -71L-13 -118L26 -114L17 -70L55 -92L67 -83L29 -42Q34 -3 78 0Z',shade(-110,1,...wood),trim,3)
  for(const [x,y,s] of [[-52,-76,.56],[46,-81,.59],[12,-102,.72],[-24,-101,.57]])move(x,y,0,()=>bough(c,rand),s)
  for(const [x,y] of [[-60,-42],[59,-62]])move(x,y,0,()=>pendant(c),.8)
 }
 box(-40,-53,82,53,9,shade(-54,0,'#753d2c','#f3ab55','#974637'),trim,3)
 for(let y=-45;y<0;y+=8)line(`M-38 ${y}h77`,'#4d1b3488',2)
 box(19,-87,13,33,2,shade(-86,-50,...wood),trim,3)
 box(15,-88,21,7,2,snow?'#edffff':gold[1],trim,2)
 const gable='M-56 -37Q-35 -49 -9 -84Q1 -97 11 -84Q31 -52 55 -39L51 -30Q21 -39 1 -57Q-20 -36 -51 -30Z'
 path(gable,shade(-86,-28,...roof),trim,3)
 for(let i=-2;i<=2;i++)line(`M${i*11} ${-77+Math.abs(i)*13}l${i*5} 12`,'#093d5466',3)
 line('M-53 -38Q-35 -48 -7 -82Q1 -92 10 -82Q33 -50 53 -40',snow?'#fcffff':'#edff90',snow?9:4)
 path('M-27 -36L1 -61L29 -36Z',wood[1],trim,2)
 box(-15,-39,32,41,15,shade(-36,0,'#fff5ae','#ef8933','#824130'),trim,4)
 for(const x of [-8,1,10])line(`M${x} -29V-3`,trim,1.6)
 box(-14,-10,30,11,1,'#81392b',trim,2)
 for(const [x,y,r] of [[-28,-19,7],[29,-19,7],[1,-42,8]]){
  glow(x,y,25,'#ffb017dc')
  dot(x,y,r+2,'#ae672c',trim,2)
  dot(x,y,r,grad(x-1,y-3,r,'#fff','#fffba1','#ffae26'))
  line(`M${x-r} ${y}h${r*2}M${x} ${y-r}v${r*2}`,'#a9572e',1.6)
 }
 for(let j=0;j<3;j++)box(-17-j*4,-6+j*4,36+j*8,5,1,snow?ice[0]:wood[0],trim,1.5)
 for(const s of [-1,1])oval(s*40,-1,19,5,snow?ice[0]:lime[1])
}

export function beacon(c:Ink){
 const {path,shade,oval,box,move,glow,dot,line,star}=painter(c)
 const edge='#243254',red=shade(-100,2,'#ffc255','#f1543a','#a51b45')
 path('M-24 0L-14 -81H14L24 0Z',shade(-81,0,'#fff4b9','#fffbe0','#87c9d1'),edge,3)
 for(const y of [-33,-66])move(0,y,0,()=>path('M-17 0L17 -11L19 5L-19 16Z',red,''),y===-33?1.13:.9,1)
 path('M2 -78H14L24 0H4Q10 -47 2 -78Z','#2342834f','')
 box(-6,-21,12,23,6,edge,'#efe0a4',2)
 dot(-3,-49,5,'#ffef75',edge,2)
 box(-22,-81,44,8,3,shade(-82,-72,...gold),edge,3)
 box(-15,-102,30,21,3,'#ffea68',edge,3)
 for(const x of [-9,9])line(`M${x} -102v20`,edge,2)
 path('M-21 -102L0 -120L21 -102Z',red,edge,3)
 dot(0,-120,4,'#fff281',edge,1.6)
 path('M0 -92L-129 -110V-72ZM0 -92L126 -108V-75Z','#fffcb452','')
 glow(0,-91,45,'#fff046f2')
 oval(0,-91,10,8,'#fffcad')
 star(0,-91,17,'#fff')
}

export function volcano(c:Ink,rand:()=>number){
 const {path,shade,line,oval,glow,move,dot}=painter(c)
 for(let i=0;i<14;i++){
  const x=rand()*58-20,y=-108-rand()*44,r=7+rand()*17
  oval(x,y,r*1.3,r,shade(y-r,y+r,'#542444','#a72e45','#ff7839'))
 }
 glow(0,-75,104,'#ff8d24f2')
 for(let i=0;i<18;i++){
  const x=rand()*144-72,y=-93-rand()*42
  line(`M${x*.18} -75Q${x*.48} ${y-12} ${x} ${y+15}`,i%2?'#ffb521':'#ff603a',1+rand()*3)
  dot(x,y+15,2+rand()*2,'#fff791')
 }
 path('M-129 2L-71 -31L-51 -42L-27 -85L-6 -78L22 -85L47 -50L63 -44L92 -19L132 2Z',shade(-82,4,'#c44037','#67203c','#2b193c'),'#57203c',2)
 for(const side of [1,-1])move(0,0,0,()=>{
  path('M14 -74L32 -47L24 -55L47 -26L19 -43L21 -32L9 -54Z','#ec4b35','')
  path('M51 -40L67 -28L86 -11L62 -17L45 -30L58 -26ZM18 -37L30 -18L49 -8L6 -8Z','#341b3d','')
  const flow='M23 -80L29 -60L45 -39L43 -30L60 -17L81 -8'
  line(flow,'#f04e24',9)
  line(flow,'#ffbc32',4)
 },side,1)
 path('M-21 -82L21 -82L9 -59L17 -41L5 -31L29 -5L-34 -4L-10 -23L-14 -36L-1 -53Z',shade(-79,-7,...flame),'')
 line('M-9 -77L3 -51L-5 -34L4 -23L-9 -7','#fff57b',5)
 oval(0,-81,26,5,'#fff494')
 glow(0,-81,51,'#ffec66cb')
}

export function spire(c:Ink,burning=false){
 const {box,line,shade,path,gem,move,glow,dot}=painter(c)
 const trim=burning?'#421d37':'#143553',roof=burning?flame:jade
 box(-21,-76,42,78,3,shade(-74,0,...(burning?['#e78752','#9c4945','#4b243e']:['#fffab9','#ffe3a3','#549d94'])),trim,3)
 path('M4 -74H19V0H4Z','#2c205e44','')
 for(const y of [-11,-48,-69]){
  box(-24,y,48,6,2,shade(y,y+7,...gold),trim,1.8)
  for(const x of [-12,0,12])dot(x,y+3,1.6,trim)
 }
 for(const x of [-11,0,11])move(x,-31,0,()=>{
  box(-3,-10,6,18,3,trim)
  box(-1,-7,3,13,2,burning?'#ffac3d':'#c4ffdb')
 },1,x?1:1.25)
 path('M-30 -74Q-10 -91 0 -123Q11 -89 30 -74Q0 -67 -30 -74Z',shade(-119,-68,...roof),trim,3)
 path('M2 -111L21 -78L6 -75Z','#15285b66','')
 line('M-18 -87Q0 -81 18 -87M0 -130V-116','#fff296',3)
 gem(0,-124,5,gold,trim)
 glow(0,-69,15,'#ffffa580')
 gem(0,-69,8,roof,trim)
}

export function citadel(c:Ink,burning=false){
 const {move,shade,path,box,line,glow,gem}=painter(c)
 for(const [x,y,s] of [[-55,-2,.53],[51,-5,.6],[24,-11,.72],[-27,-5,.8],[0,-6,.97]])
  move(x,y,0,()=>spire(c,burning),s)
 box(-58,-26,116,28,3,shade(-26,1,...(burning?wood:['#ffefad','#ccac71','#54858b'])),'#432c43',2)
 for(const x of [-45,-29,29,45])box(x-4,-18,8,18,4,'#243356')
 path('M-17 1V-23L0 -39L17 -23V1Z','#1e3448','#f6c963',4)
 glow(0,-14,30,burning?'#ff782ec9':'#57ffeac9')
 gem(0,-14,12,burning?flame:jade,'#fffec0')
 for(const x of [-55,55]){
  line(`M${x} -8V-48`,'#622c34',2)
  path(`M${x} -47l16 6 -16 5Z`,'#fe6654','#6e3649',1.5)
 }
}

export function airship(c:Ink){
 const {path,line,oval,dot,gem,star,glow,shade,box}=painter(c)
 const dark='#382540',brass=shade(-97,-37,...gold)
 for(const x of [-34,34])line(`M${x} -58L${x*.7} -12`,dark,3.5)
 path('M-53 -73L-83 -99L-80 -72L-87 -51L-49 -61Z',brass,dark,3)
 oval(0,-73,71,35,shade(-107,-39,'#ffffe6','#ffda82','#ef8752','#ac3a4a'),dark,3)
 path('M-70 -73Q-4 -129 69 -74Q0 -97 -70 -73ZM-69 -71Q-2 -27 68 -70Q0 -12 -69 -71Z',shade(-95,-42,...violet),dark,2)
 for(const s of [-1,1]){
  const x=s*35
  const strap=`M${x} -102Q${x*.32} -74 ${x} -44`
  line(strap,dark,8);line(strap,'#e8a448',4)
 }
 gem(0,-73,18,violet,dark)
 star(-5,-81,8)
 box(-19,-33,38,21,3,shade(-33,-12,...wood),dark,3)
 path('M-54 -25Q0 -12 54 -29L36 -4Q-13 9 -38 -4Z',shade(-27,0,'#ffe18b','#b9653b','#65284a'),dark,3)
 line('M-45 -19Q-2 -9 45 -22','#ffe66f',3)
 for(const x of [-24,-8,8,24])dot(x,-9,3,'#fffb9a',dark,1.6)
 glow(49,-23,20,'#ffc439ad')
 gem(49,-23,8,ice,dark)
}

export function portal(c:Ink){
 const {oval,glow,move,path}=painter(c)
 glow(0,-58,96,'#ff99ffb3')
 oval(0,-55,41,53,'#4f236a','#ffebb0',5)
 for(let i=0;i<8;i++)move(0,-55,i*tau/8,()=>{
  path('M0 -45Q45 -12 0 0Q24 -20 0 -45Z','#e4a4ff','')
 },.8,1)
 for(const s of [-1,1])move(s*49,0,s*.26,()=>crystal(c,violet),1.75)
}

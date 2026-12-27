import {canvas,gold,jade,lime,painter,wood,tau} from './paint'
import {rng} from '../game/content'
let haven:HTMLCanvasElement|undefined
export function havenArt(){
 if(haven)return haven
 const c=(haven=canvas(2400,1410)).getContext('2d')!
 c.scale(1.5,1.5)
 const {path,glow,oval,dot,move,leaf,shade,box,gem,line,star}=painter(c)
 const r=rng(825),edge='#143c3c'
 box(0,0,1600,940,0,shade(0,850,'#165785','#39b4bc','#9ddfc2','#ffed98','#f2bc70'))
 glow(785,333,500,'#ffffacdf')
 dot(800,371,169,'#fffadba3')
 for(let i=0;i<60;i++){
 const x=r()*1600,y=60+r()*510
 oval(x,y,40+r()*170,3+r()*10,'#efffe834')
 }
 for(let k=0;k<4;k++){
 for(let j=0;j<12;j++){
 const x=j*160+r()*100-50,y=290+r()*165+k*75+(1-Math.abs(x-800)/800)*155
 move(x,y,0,()=>{
 const co=['#90cdb5','#53aeab','#277f85','#15596a'][k]
 path('M-180 470L-70 112Q-14 43 -12 -24L-1 -40L24 -26L54 93L220 470Z',co,'')
 for(let n=0;n<10;n++){
 const dx=(r()-.5)*112,dy=Math.abs(dx)*1.45-22,s=20+r()*26
 path(`M${dx-s*.37} ${dy+22}l${s*.37} ${-s-22}l${s*.38} ${s+24}Z`,co,'')
 }
 },.88+r()*.83)
 }
 box(0,610+k*66,1600,99,0,shade(610+k*66,710+k*66,'#ffe89000','#95e9d65e'))
 }
 function leaves(x:number,y:number,size:number,deep=false){
 move(x,y,0,()=>{
 const colors=deep?['#318463','#125447','#092d36']:['#b8de57','#4da453','#166859']
 for(let j=0;j<14;j++){
 const a=j*tau/14
 const x=Math.cos(a)*(40+r()*25),y=Math.sin(a)*(21+r()*21)
 dot(x,y,35,shade(y-35,y+24,...colors))
 }
 for(let j=0;j<20;j++){
 const x=r()*127-65,y=r()*49-34
 oval(x,y,25,15,shade(y-18,y+22,...colors))
 oval(x-5,y-9,14,4,'#eeff9645','',0,-.25)
 }
 for(let j=0;j<40;j++)oval(r()*132-66,r()*50-52,r()*7+3,3,'#d4fb7455','',0,r()*2)
 },size)
 }
 for(let i=0;i<9;i++){
 const x=60+r()*1490,y=245+r()*288
 if(x>546&&x<1060)continue
 move(x,y,0,()=>{
 path('M-94 0L-67 37L-38 43L-15 110L18 80L32 49L69 29L88 -4Z',shade(-8,96,'#70a38a','#206c69','#37697c'),edge,2)
 box(12,14,13,227,4,shade(14,241,'#bafcffff','#6debff00'))
 leaves(0,0,.84)
 },.41+r()*.49)
 }
 // A curved stone viaduct leads to the Heart Tree.
 path('M-88 810Q479 567 819 623L824 702Q337 659 -18 930Z',shade(580,882,'#9b9671','#375753','#0d3639'),edge)
 for(let i=0;i<10;i++)box(46+i*80,722-i*4,42,200,21,'#123f49')
 move(798,538,0,()=>{
 for(let j=0;j<8;j++){
 const x=(r()-.5)*330
 box(x,-34,52,180,8,shade(-34,160,'#f2e49a','#739484','#305a5a'),edge,3)
 box(x-4,-38,60,15,2,'#f2db85',edge)
 }
 oval(0,95,286,57,'#6a9958',edge,4)
 for(let i=0;i<10;i++)leaves(-230+50*i,106+r()*25,.7)
 path('M-205 67Q-23 22 -56 -124L-204 -238L-111 -207L-29 -167L0 -286L38 -201L170 -271L61 -127Q11 34 185 61L95 75L12 41L-45 73Z',shade(-220,94,...wood),edge,6)
 for(let j=0;j<10;j++){
 const x=(j-5)*10
 line(`M${x*2.1} -213Q${x*.51} -109 ${x} -27Q${x*1.3} 27 ${x*2.8} 57`,j%2?'#ffdc874b':'#431b352b',7)
 }
 for(let i=0;i<10;i++){
 const dx=(i-5)*57
 leaves(dx,-283+Math.abs(dx)*.29,1.08+r()*.44)
 line(`M${dx} -197q-14 71 14 ${50+r()*96}`,'#3b784b',4)
 }
 for(let j=0;j<7;j++)leaves(-217+j*72,-286-r()*72,1.5)
 glow(0,-52,176,'#75ffbca8')
 for(const side of [-1,1])move(0,0,0,()=>{
 path('M-24 35Q-122 -12 -98 -122Q-75 -38 0 -18L-1 33Z',shade(-123,40,...gold),edge,4)
 for(let i=0;i<3;i++)leaf(-66-i*9,-34-i*21,63,-1.46+.3*i,lime,edge)
 },side,1)
 gem(0,-78,60,jade,'#fff9b5');star(-20,-109,22);star(11,-60,12)
 })
 for(let i=0;i<17;i++){
 leaves(i*110,810+r()*68,1.53,true)
 leaf(i*117,915,113,r()-.5)
 }
 for(let j=0;j<7;j++){
 leaves(39+r()*76,80+j*120,1.9,true)
 leaves(1470+r()*120,80+j*120,1.9,true)
 }
 for(let j=0;j<16;j++)leaves(110*j,-46+r()*52,1.53,true)
 box(0,0,1600,940,0,shade(0,928,'#061e2bb3','#123d3200','#062a2420','#041922ba'))
 for(let i=0;i<88;i++){
 const x=r()*1600,y=r()*940
 glow(x,y,15,'#fcff8799');star(x,y,2+r()*6)
 }
 return haven
}


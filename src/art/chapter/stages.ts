import {item} from '../items'
import {drawLandmark} from '../items/landmarks'
import {flame,gold,ice,jade,lime,painter,tau,violet,type Ink} from '../paint'
import {airship,beacon,citadel,lodge,spire} from './landmarks'
import {landscapes} from './landscape'
import {bridge,cascade,coral,crystal,ledge,pine} from './scenery'

// In campaign order. The eighth site uses the actual enemy portrait over a
// separate arena so it always matches the boss shown in the mission panel.
const sites={
 forest: ['dew','bluebells','sun','bridge','stone','butterfly','bolt'],
 tide: ['boat','shell','whale','wave','bridge','mirror','beacon'],
 lava: ['rock','fort','plume','river','well','anvil','meteor'],
 frost: ['lodge','pine','crystal','bridge','mountain','frost','moon'],
 storm: ['bolt','kite','airship','vortex','bridge','spire','planet'],
 citadel: ['sign','cascade','castle','lotus','gate','airship','rings'],
} as const
export type ChapterScene=keyof typeof sites

export function stageSite(c:Ink,scene:ChapterScene,stage:number,rand:()=>number){
 const {dot,oval,glow,line,path,move,gem,shade,star,leaf,grad}=painter(c)
 const t=landscapes[scene],site=sites[scene][stage]
 const island=(x:number,y:number,s:number)=>move(x,y,0,()=>ledge(c,t.rim,t.rock,t.ink),s)
 const onWater=site==='boat'||site==='whale'||site==='wave'||site==='bridge'||site==='river'
 const light=site?t.rim:'#ff8449'
 glow(0,-3,94,light+'b0')
 if(onWater){
  for(const r of [42,68,90])oval(0,45,r,r*.15,'',t.mist,2)
 }else{
  island(0,57,1.15)
  oval(0,42,51,9,grad(0,40,51,t.ink+'e0',t.ink+'00'))
 }
 if(!site){
  // Split, red-gold halo and flanking shards frame the last encounter.
  glow(0,0,110,'#ed434de6')
  for(const r of [62,68])dot(0,0,r,'','#ffdc8cbf',2)
  for(let i=0;i<12;i++)move(0,0,i*tau/12,()=>path('M-4 -65L0 -75L4 -65L0 -59Z','#fff4a5','#b34136',1.5))
  for(const s of [1,-1])move(s*54,48,s*.36,()=>crystal(c,flame),1.15)
  return
 }
 switch(site){
  case 'bluebells':
   line('M-22 46Q-6 -82 22 -38M-17 18Q-52 -53 -56 -4','#135747',7)
   for(const s of [1,-1])leaf(-16,45,53,s*1.24,lime)
   for(const [x,y,s] of [[-47,4,.62],[19,-10,1.06]])move(x,y,-.22,()=>{
    path('M-36 20Q-25 14 -23 -10C-20 -47 24 -47 25 -4Q27 13 36 22L17 18L9 27L-6 20L-23 26Z',shade(-33,24,'#fbffff','#748cfc','#4835ab','#b7fbff'),'#272e64',3)
    line('M-10 -21Q-17 -16 -14 2M9 -19L14 6','#c8faff',4)
    dot(0,27,8,'#ffda47','#834542',2)
    leaf(2,-28,19,1.3)
   },s)
   break
  case 'bridge':
   for(const s of [-1,1]){
    island(s*110,45,.86)
    move(s*74,27,0,()=>{
     if(scene==='tide')coral(c)
     if(scene==='frost'||scene==='forest')pine(c,scene==='frost')
     if(scene==='storm')crystal(c,violet)
    },.79)
   }
   move(0,30,0,()=>bridge(c,t.rim,scene==='tide'?'#ff8c76':scene==='frost'?ice[1]:'#dc8744'),.94,1.35)
   break
  case 'whale':
   path('M-8 37Q-8 -20 -65 -34Q-33 -52 -3 -12Q25 -53 65 -47Q23 -20 15 37Z',shade(-43,42,'#80fff7','#4080d6','#2b366d'),'#233453',4)
   path('M-55 -34Q-24 -40 0 -3Q21 -37 52 -43L3 4Z','#d2fff5','')
   for(const s of [1,-1])move(0,32,0,()=>path('M0 0Q20 -3 34 -23L32 -8L56 -18L45 -3L71 4Q24 17 0 6Z','#cdffff','#507ace',2),s,1)
   star(23,-26,9)
   break
  case 'beacon':move(0,47,0,()=>beacon(c),.91);break
  case 'fort':case 'castle':move(0,48,0,()=>citadel(c,site==='fort'),.87);break
  case 'plume':
   path('M-40 35Q-65 -11 9 -35L5 -18L49 -51L39 -15L21 -5L38 -4Q4 38 -40 35Z',shade(-42,35,...flame),'#7f2439',4)
   line('M-50 47L28 -22M-20 13V-8M0 -5L4 -20M-17 11L6 12','#fff293',5)
   star(20,-26,11)
   break
  case 'river':
   for(const s of [-1,1])move(0,0,0,()=>{
    path('M-106 52L-84 -21L-53 -33L-34 -57L-9 -47L-36 31Z',shade(-53,51,t.near,t.ink),t.ink,2)
    line('M-50 -28L-67 6L-64 19L-80 34',flame[1],4)
   },s,1)
   path('M-17 -54H10C111 3 -45 -17 62 57L-77 57C-83 -7 65 13 -17 -54Z',shade(-51,54,...flame),'#9a2641',4)
   line('M-4 -49C71 -1 -41 -16 -32 46','#fff282',6)
   break
  case 'lodge':move(0,47,0,()=>lodge(c,rand,true),.91);break
  case 'pine':
   for(const [x,s] of [[-35,.72],[35,.93],[-5,1.25]])move(x,44,0,()=>pine(c,true),s)
   star(-5,-60,11)
   break
  case 'crystal':
   for(let i=-2;i<=2;i++)move(i*13,41,i*.41,()=>crystal(c,i%2?violet:ice),1.76-Math.abs(i)*.23)
   break
  case 'airship':move(0,42,-.12,()=>airship(c),.9);break
  case 'spire':
   move(0,46,0,()=>spire(c),.85)
   oval(0,-12,51,14,'',gold[1],4,-.43)
   star(41,-38,9)
   break
  case 'cascade':
   island(0,-29,.83)
   for(const s of [-1,1])move(s*36,-32,0,()=>pine(c),.47)
   move(0,-38,0,()=>cascade(c),1.58,1.04)
   break
  case 'lotus':
   for(const i of [-2,2,-1,1,0])leaf(0,36,i?70:88,i*.62,['#fffcd4','#ffadd7','#d34490'],'#772e67')
   gem(0,10,19,jade,'#fff7ac')
   break
  case 'rings':
   for(let i=0;i<5;i++)oval(-i*2,0,54-i*9,48-i*8,i%2?'#ae5a37':'#eea34b','#713e32',3,-.35)
   leaf(24,-23,36,.48,lime)
   gem(-7,0,16,jade)
   break
  case 'dew':case 'sun':case 'bolt':case 'boat':case 'rock':case 'meteor':case 'frost':case 'moon':case 'gate':
   move(0,-4,0,()=>item(c,site),1.15)
   break
  default:
   move(0,-3,0,()=>drawLandmark(c,site),1.19)
 }
 if(site==='well'||site==='anvil')gem(3,site==='well'?4:-46,14,flame,'#7f3021')
 if(site==='shell')dot(0,8,18,grad(-7,0,24,'#fff','#ffe4f3','#96e9ef','#5175be'),'#fff0b9',2)
 if(site==='dew'||site==='sun'||site==='butterfly'||site==='sign'){
  for(const s of [-1,1]){
   leaf(s*31,50,43,s*1.08,lime)
   leaf(s*40,52,31,s*1.57,jade)
  }
 }
 star(-43,-24,6,'#fff')
 star(39,17,4,'#fff')
}

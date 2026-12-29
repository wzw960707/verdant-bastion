import type {Reaction} from '../game/reactions'
import type {Effect} from '../game/battle'
import type {Level} from '../game/levels'
import type {Profile} from '../game/profile'
import type {EventId} from '../game/content'

/** Musical states exposed to the UI. Each state has its own motif, harmony and groove. */
export type MusicScene='hub'|'prep'|'day'|'night'|'boss'|'victory'|'defeat'
export type BattleMusicPhase='ready'|'playing'|'pause'|'won'|'lost'

type LayerName='bass'|'harmony'|'melody'|'drums'|'pulse'|'ambient'
type DestinationName=LayerName|'sfx'
type MotifValue=number|null
interface Theme{
 bpm:number
 root:number
 chords:number[][]
 melody:MotifValue[]
 counter:MotifValue[]
 bass:MotifValue[]
 lead:'pluck'|'mallet'|'flute'|'harpsichord'
 groove:'soft'|'light'|'sparse'|'driving'|'ceremony'
}

// Motifs use semitone offsets from the root. They are intentionally short enough to
// remember, with a second bar that answers the first rather than random note soup.
const THEMES:Record<MusicScene,Theme>={
 hub:{
  bpm:84,root:60,
  chords:[[0,4,7],[5,9,12],[3,7,10],[0,4,7]],
  melody:[0,null,4,7,9,null,7,4,2,null,4,null,7,4,2,null, 0,null,4,7,12,null,9,7,5,null,4,2,4,null,null],
  counter:[null,null,12,null,null,9,null,null,7,null,null,4,null,null,2,null],
  bass:[0,null,null,null,5,null,null,null,3,null,null,null,0,null,null,null],
  lead:'mallet',groove:'soft'
 },
 prep:{
  bpm:104,root:62,
  chords:[[0,4,7],[2,5,9],[5,9,12],[0,4,7]],
  melody:[0,null,4,null,7,4,null,2, 0,null,4,7,9,null,7,null, 2,null,5,null,9,7,null,4, 0,2,4,null,7,null,4,null],
  counter:[null,7,null,9,null,7,null,4,null,5,null,7,null,4,null,2],
  bass:[0,null,0,null,5,null,5,null,2,null,2,null,0,null,0,null],
  lead:'pluck',groove:'light'
 },
 day:{
  bpm:116,root:60,
  chords:[[0,4,7],[5,9,12],[3,7,10],[0,4,7]],
  melody:[0,2,4,7, 9,7,4,2, 0,2,4,9, 7,4,2,null, 4,7,9,12, 11,9,7,4, 2,4,7,9, 7,4,2,null],
  counter:[null,null,12,null,null,11,null,9,null,null,7,null,9,null,7,null],
  bass:[0,null,0,7, 5,null,5,12, 3,null,3,10, 0,null,7,null],
  lead:'flute',groove:'driving'
 },
 night:{
  bpm:92,root:57,
  chords:[[0,3,7],[8,12,15],[5,8,12],[0,3,7]],
  melody:[0,null,3,7,null,10,7,null, 0,null,3,8,null,7,5,null, 3,null,7,10,null,12,10,null, 7,null,5,3,null,0,null],
  counter:[null,12,null,null,10,null,8,null,null,7,null,null,5,null,3,null],
  bass:[0,null,null,7, 8,null,null,15, 5,null,null,12, 0,null,7,null],
  lead:'harpsichord',groove:'sparse'
 },
 boss:{
  bpm:132,root:53,
  chords:[[0,3,7],[0,5,8],[8,12,15],[5,8,12]],
  melody:[0,0,3,7, 8,7,3,0, 0,3,5,8, 10,8,5,3, 0,0,3,7, 12,10,8,7, 5,7,8,10, 12,10,8,null],
  counter:[null,7,null,10, null,8,null,12, null,7,null,10, null,8,5,null],
  bass:[0,0,0,7, 0,0,5,8, 8,8,7,12, 5,5,3,7],
  lead:'harpsichord',groove:'driving'
 },
 victory:{
  bpm:96,root:60,
  chords:[[0,4,7],[5,9,12],[0,4,7],[7,11,14]],
  melody:[0,4,7,12,null,12,9,7, 4,7,9,12,null,14,12,9, 7,9,12,16,null,14,12,9, 7,4,0,null,null,null,null,null],
  counter:[null,null,12,null,null,null,14,null,null,12,null,null,16,null,null,14],
  bass:[0,null,0,null,5,null,5,null,0,null,0,null,7,null,7,null],
  lead:'flute',groove:'ceremony'
 },
 defeat:{
  bpm:72,root:57,
  chords:[[0,3,7],[5,8,12],[3,7,10],[0,3,7]],
  melody:[7,null,5,null,3,null,0,null, 7,null,5,null,3,null,-1,null, 0,null,3,null,5,null,3,null, 0,null,null,null,null,null,null],
  counter:[null,null,10,null,null,null,8,null,null,null,7,null,null,null,5,null],
  bass:[0,null,null,null,5,null,null,null,3,null,0,null,null,null,null,null],
  lead:'harpsichord',groove:'ceremony'
 }
}
const EVENT_THEMES:Record<EventId,Partial<Theme>>={
 'spring-festival':{bpm:126,root:62,lead:'mallet',groove:'ceremony',chords:[[0,4,7],[5,9,12],[7,11,14],[0,4,7]],melody:[0,4,7,12,9,7,4,2,0,4,9,12,14,12,9,7],counter:[null,12,null,9,null,7,null,4],bass:[0,null,0,7,5,null,5,null]},
 'dragon-boat':{bpm:116,root:57,lead:'flute',groove:'driving',chords:[[0,4,7],[3,7,10],[5,9,12],[0,4,7]],melody:[0,2,4,7,9,7,4,2,0,4,7,12,9,7,4,null],counter:[null,7,null,9,null,12,null,7],bass:[0,null,0,7,3,null,5,null]},
 'moon-tide':{bpm:78,root:54,lead:'harpsichord',groove:'sparse',chords:[[0,3,7],[5,8,12],[8,12,15],[0,3,7]],melody:[0,null,3,7,null,10,7,null,12,null,10,7,null,3,0,null],counter:[null,12,null,null,10,null,8,null],bass:[0,null,null,7,5,null,null,12]},
 halloween:{bpm:108,root:51,lead:'harpsichord',groove:'driving',chords:[[0,3,7],[1,5,8],[8,12,15],[0,3,7]],melody:[0,0,3,7,8,7,3,0,0,3,5,8,10,8,5,3],counter:[null,7,null,10,null,8,null,12],bass:[0,0,0,7,0,0,5,8]},
 'ice-festival':{bpm:70,root:59,lead:'flute',groove:'soft',chords:[[0,4,7],[5,9,12],[3,7,10],[0,4,7]],melody:[0,null,4,7,null,9,7,null,12,null,9,7,null,4,2,null],counter:[null,null,12,null,null,9,null,7],bass:[0,null,null,null,5,null,null,null]},
 'pool-party':{bpm:132,root:64,lead:'pluck',groove:'driving',chords:[[0,4,7],[5,9,12],[3,7,10],[0,4,7]],melody:[0,4,7,9,12,9,7,4,2,4,7,12,14,12,9,7],counter:[null,12,null,14,null,9,null,7],bass:[0,null,0,7,5,null,5,12]},
 'firefly-festival':{bpm:88,root:65,lead:'mallet',groove:'soft',chords:[[0,4,7],[2,5,9],[5,9,12],[0,4,7]],melody:[0,null,4,7,12,null,9,7,5,null,7,9,14,null,12,9],counter:[null,null,14,null,null,12,null,9],bass:[0,null,null,null,5,null,null,null]},
 'harvest-night':{bpm:104,root:55,lead:'pluck',groove:'ceremony',chords:[[0,4,7],[5,9,12],[3,7,10],[0,4,7]],melody:[0,2,4,7,9,7,4,2,0,4,7,9,12,9,7,4],counter:[null,9,null,12,null,7,null,4],bass:[0,null,0,7,5,null,5,null]}
}

const LAYERS:LayerName[]=['bass','harmony','melody','drums','pulse','ambient']
const MASTER_LEVEL:Record<MusicScene,Record<LayerName,number>>={
 hub:{bass:.42,harmony:.86,melody:.72,drums:.12,pulse:.04,ambient:.52},
 prep:{bass:.46,harmony:.70,melody:.78,drums:.36,pulse:.28,ambient:.24},
 day:{bass:.82,harmony:.62,melody:.96,drums:.66,pulse:.18,ambient:.16},
 night:{bass:.62,harmony:.72,melody:.66,drums:.42,pulse:.56,ambient:.48},
 boss:{bass:1,harmony:.68,melody:1,drums:1,pulse:1,ambient:.25},
 victory:{bass:.58,harmony:.86,melody:1,drums:.35,pulse:.12,ambient:.38},
 defeat:{bass:.52,harmony:.66,melody:.74,drums:.16,pulse:.08,ambient:.30}
}
const midi=(n:number)=>440*Math.pow(2,(n-69)/12)
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))

/** Pick a musical state from the procedural level and battle phase. */
export function sceneForLevel(level:Pick<Level,'weather'|'mod'|'mode'>,phase:BattleMusicPhase,climax=false):MusicScene{
 if(phase==='won')return 'victory'
 if(phase==='lost')return 'defeat'
 if(phase==='ready')return 'prep'
 if(climax)return 'boss'
 // Weather 3/4/5 cover frost, storm and the moon. Mod 3 is the fog/dusk cycle.
 if(level.weather>=3||level.mod===3)return 'night'
 return 'day'
}

export class Soundscape{
 private ac?:AudioContext
 private master?:GainNode
 private music?:GainNode
 private sfx?:GainNode
 private musicFilter?:BiquadFilterNode
 private layers?:Record<LayerName,GainNode>
 private reverbSend?:GainNode
 private delaySend?:GainNode
 private noise?:AudioBuffer
 private next=0
 private step=0
 private bar=0
 private stepLength=.18
 private currentScene:MusicScene='hub'
 private currentEvent:EventId|undefined
 private pendingScene:MusicScene|null=null
 private sceneIntensity=.65
 private clock?:number
 private hidden=false
 private disposed=false
 private scheduled=new Set<AudioScheduledSourceNode>()
 private lastFx=new Map<string,number>()

 unlock(settings:Profile['settings']){
  if(this.disposed||typeof window==='undefined')return
  const audioWindow=window as typeof window & {webkitAudioContext?:typeof AudioContext}
  const Context=window.AudioContext||audioWindow.webkitAudioContext
  if(!Context)return
  if(!this.ac){
   let a:AudioContext
   try{a=new Context()}catch{return}
   this.ac=a
   this.master=a.createGain();this.master.gain.value=.72
   const compressor=a.createDynamicsCompressor()
   compressor.threshold.value=-20;compressor.knee.value=18;compressor.ratio.value=3.2
   compressor.attack.value=.01;compressor.release.value=.22
   this.master.connect(compressor);compressor.connect(a.destination)

   this.music=a.createGain();this.music.gain.value=.9
   this.sfx=a.createGain();this.sfx.gain.value=.9
   this.musicFilter=a.createBiquadFilter();this.musicFilter.type='lowpass';this.musicFilter.frequency.value=9200;this.musicFilter.Q.value=.45
   this.music.connect(this.musicFilter);this.musicFilter.connect(this.master)
   this.sfx.connect(this.master)

   const space=a.createConvolver(),spaceReturn=a.createGain(),spaceFilter=a.createBiquadFilter()
   space.buffer=this.impulse(a,1.25,2.8)
   spaceReturn.gain.value=.19;spaceFilter.type='lowpass';spaceFilter.frequency.value=5200
   this.reverbSend=a.createGain();this.reverbSend.gain.value=.13
   this.reverbSend.connect(space);space.connect(spaceFilter);spaceFilter.connect(spaceReturn);spaceReturn.connect(this.master)

   const delay=a.createDelay(1),feedback=a.createGain(),delayReturn=a.createGain(),delayFilter=a.createBiquadFilter()
   delay.delayTime.value=.27;feedback.gain.value=.18;delayReturn.gain.value=.14
   delayFilter.type='lowpass';delayFilter.frequency.value=3400
   this.delaySend=a.createGain();this.delaySend.gain.value=.10
   this.delaySend.connect(delay);delay.connect(delayFilter);delayFilter.connect(delayReturn);delayFilter.connect(feedback);feedback.connect(delay);delayReturn.connect(this.master)

   this.layers={} as Record<LayerName,GainNode>
   for(const name of LAYERS){
    const bus=a.createGain();bus.gain.value=1;bus.connect(this.music);this.layers[name]=bus
   }
   // A restrained amount of the complete score is sent to space and delay. This
   // keeps the individual instruments clear while giving the mix a room tail.
   this.music.connect(this.reverbSend);this.music.connect(this.delaySend)

   this.noise=a.createBuffer(1,a.sampleRate,Math.max(1,Math.floor(a.sampleRate*.8)))
   const data=this.noise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   this.currentScene=this.pendingScene??this.currentScene
   this.pendingScene=null
   this.applyScene(this.currentScene,this.sceneIntensity)
   this.next=a.currentTime+.06
   this.clock=window.setInterval(()=>this.schedule(),45)
  }
  this.volume(settings)
  if(this.ac.state==='suspended'&&!this.hidden)this.resume()
 }

 private resume(){
  const promise=this.ac?.state==='suspended'?this.ac.resume():undefined
  if(promise)void promise.catch(()=>{})
 }
 private suspend(){
  const promise=this.ac?.state==='running'?this.ac.suspend():undefined
  if(promise)void promise.catch(()=>{})
 }

 private impulse(a:AudioContext,seconds:number,decay:number){
  const buffer=a.createBuffer(2,Math.floor(a.sampleRate*seconds),a.sampleRate)
  for(let c=0;c<buffer.numberOfChannels;c++){
   const data=buffer.getChannelData(c)
   for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,decay)
  }
  return buffer
 }

 volume(s:Profile['settings']){
  const t=this.ac?.currentTime||0
  this.sfx?.gain.setTargetAtTime(clamp(s.sound,0,1),t,.04)
  this.music?.gain.setTargetAtTime(clamp(s.music,0,1),t,.06)
 }

 focus(enabled:boolean){
  this.hidden=!enabled
  if(!enabled){this.suspend();return}
  this.resume()
 }

 /** Queue a new arrangement. It is applied at the next bar boundary. */
 setScene(scene:MusicScene,intensity=.7){
  this.sceneIntensity=clamp(intensity,0,1)
  if(this.disposed)return
  if(!this.ac){this.currentScene=scene;return}
  if(scene===this.currentScene&&!this.pendingScene){this.applyLayers(scene,this.sceneIntensity);return}
  this.pendingScene=scene
 }

 setEventTheme(id:EventId|undefined){
  this.currentEvent=id
 }

 // Kept as a compatibility shim for callers from older screens.
 fighting(value:boolean){
  if(value&&this.currentScene==='hub')this.setScene('day',.65)
  if(!value&&['day','night','boss'].includes(this.currentScene))this.setScene('hub',.55)
 }

 private applyScene(scene:MusicScene,intensity:number){
  this.currentScene=scene
  this.bar=0;this.step=0
  const theme=THEMES[scene]
  this.stepLength=60/theme.bpm/4
  this.applyLayers(scene,intensity)
 }

 private applyLayers(scene:MusicScene,intensity:number){
  if(!this.layers||!this.ac)return
  const t=this.ac.currentTime
  const levels=MASTER_LEVEL[scene]
  for(const name of LAYERS)this.layers[name].gain.setTargetAtTime(levels[name]*(.58+.42*intensity),t,.20)
 }

 private schedule(){
  const a=this.ac
  if(!a||this.hidden||a.state!=='running'||!this.layers)return
  const now=a.currentTime
  if(this.next<now+.01)this.next=now+.02
  while(this.next<now+.34){
   if(this.step===0&&this.pendingScene){
    this.applyScene(this.pendingScene,this.sceneIntensity)
    this.pendingScene=null
   }
   // Victory and defeat are deliberately short chapters. After four bars the
   // next bar fades into the home arrangement, even if the result card stays open.
   if(this.step===0&&this.bar>=4&&(this.currentScene==='victory'||this.currentScene==='defeat')){
    this.pendingScene=null
    this.applyScene('hub',.55)
   }
   this.scheduleStep(this.next)
   this.next+=this.stepLength
   this.step++
   if(this.step>=16){this.step=0;this.bar++}
  }
 }

 private scheduleStep(t:number){
  const theme=this.currentEvent?{...THEMES[this.currentScene],...EVENT_THEMES[this.currentEvent]}:THEMES[this.currentScene],s=this.step,bar=this.bar
  const chord=theme.chords[bar%theme.chords.length]
  const root=theme.root
  const motif=theme.melody[(bar*16+s)%theme.melody.length]
  const counter=theme.counter[(bar*16+s)%theme.counter.length]
  const bass=theme.bass[(bar*16+s)%theme.bass.length]

  if(s===0||s===8)this.padChord(chord.map(n=>midi(root+n)),this.stepLength*8,.035,'harmony',t)
  if(bass!==null&&s%2===0)this.bassTone(midi(root-12+bass),this.stepLength*1.85,.18,t)
  if(motif!==null){
   const velocity=this.currentScene==='boss'?.105:this.currentScene==='day'?.085:.072
   this.leadToneByStyle(midi(root+motif),this.stepLength*(s%4===0?1.65:1.2),velocity,t,theme.lead)
  }
  if(counter!==null&&s%4===2)this.leadToneByStyle(midi(root+counter+12),this.stepLength*.78,.036,t,theme.lead)

  if(theme.groove==='driving'||theme.groove==='light'){
   if(s===0||s===8)this.kick(t,this.currentScene==='boss'?.21:.14)
   if(s===4||s===12)this.snare(t,this.currentScene==='boss'?.11:.065)
   if(s%2===1)this.shaker(t,this.currentScene==='boss'?.032:.018)
  }else if(theme.groove==='sparse'){
   if(s===0||s===10)this.kick(t,.09)
   if(s===6||s===14)this.shaker(t,.022)
  }else if(theme.groove==='ceremony'){
   if(s===0||s===8)this.kick(t,.07)
   if(s===4||s===12)this.shaker(t,.018)
  }else if(s===0||s===8){
   this.shaker(t,.012)
  }
  if(this.currentScene==='boss'&&s%2===0)this.pulseTone(midi(root+((s/2)%2?0:7)),this.stepLength*.42,.055,t)
  if(this.currentScene==='night'&&(s===3||s===11))this.airTone(midi(root+24),this.stepLength*1.7,.018,t)
  if(this.currentScene==='hub'&&(s===6||s===14))this.harpTone(midi(root+chord[1]+12),this.stepLength*1.6,.048,t)
  if(this.currentScene==='prep'&&s%4===3)this.shaker(t,.028)
 }

 private track(source:AudioScheduledSourceNode){
  this.scheduled.add(source)
  source.addEventListener('ended',()=>this.scheduled.delete(source),{once:true})
 }
 private voiceDestination(layer:DestinationName){return layer==='sfx'?this.sfx:this.layers?.[layer]||this.music}
 private oscillator(freq:number,type:OscillatorType,t:number,duration:number,level:number,layer:DestinationName,attack=.012,release=.12,slide=1){
  const a=this.ac;if(!a)return
  const o=a.createOscillator(),env=a.createGain(),filter=a.createBiquadFilter()
  o.type=type;o.frequency.setValueAtTime(Math.max(20,freq),t)
  if(slide!==1)o.frequency.exponentialRampToValueAtTime(Math.max(20,freq*slide),t+duration*.82)
  filter.type='lowpass';filter.frequency.setValueAtTime(Math.min(10500,Math.max(280,freq*3.5)),t);filter.Q.value=.35
  env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(level,t+attack)
  env.gain.setTargetAtTime(.0001,t+Math.max(attack,duration-release),Math.max(.025,release/3))
  o.connect(filter);filter.connect(env);env.connect(this.voiceDestination(layer)!)
  this.track(o);o.start(t);o.stop(t+duration+.15)
 }
 private bassTone(freq:number,duration:number,level:number,t:number){
  const a=this.ac;if(!a)return
  const o=a.createOscillator(),sub=a.createOscillator(),env=a.createGain(),filter=a.createBiquadFilter()
  o.type='triangle';sub.type='sine';o.frequency.value=freq;sub.frequency.value=freq/2
  filter.type='lowpass';filter.frequency.setValueAtTime(720,t);filter.frequency.exponentialRampToValueAtTime(280,t+duration*.8)
  env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(level,t+.025);env.gain.setTargetAtTime(.0001,t+duration*.68,.12)
  o.connect(filter);sub.connect(filter);filter.connect(env);env.connect(this.voiceDestination('bass')!)
  this.track(o);this.track(sub);o.start(t);sub.start(t);o.stop(t+duration+.12);sub.stop(t+duration+.12)
 }
 private leadTone(freq:number,duration:number,level:number,t:number,style:Theme['lead']){
  const wave=style==='flute'?'triangle':style==='harpsichord'?'square':'sine'
  this.oscillator(freq,wave,t,duration,level,'melody',style==='flute'?.035:.008,style==='flute'?.22:.09,style==='flute'?1.012:1)
  if(style==='flute')this.oscillator(freq*2,'sine',t,duration*.75,level*.16,'melody',.04,.15,1.004)
  if(style==='harpsichord')this.oscillator(freq*2,'triangle',t,duration*.7,level*.22,'melody',.004,.06,.995)
 }
 private padChord(freqs:number[],duration:number,level:number,layer:LayerName,t:number){
  for(const [i,f] of freqs.entries())this.oscillator(f,'sine',t,duration,level*(i===1?1.08:.82),layer,.18,.35,1.002)
 }
 private pluck(freq:number,duration:number,level:number,t:number,layer:DestinationName='melody'){
  const a=this.ac;if(!a)return
  const o=a.createOscillator(),harm=a.createOscillator(),env=a.createGain(),filter=a.createBiquadFilter()
  o.type='triangle';harm.type='sine';o.frequency.value=freq;harm.frequency.value=freq*2.01
  filter.type='lowpass';filter.frequency.setValueAtTime(Math.min(6200,freq*7),t);filter.frequency.exponentialRampToValueAtTime(Math.max(700,freq*1.8),t+duration)
  env.gain.setValueAtTime(level,t);env.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(filter);harm.connect(filter);filter.connect(env);env.connect(this.voiceDestination(layer)!)
  this.track(o);this.track(harm);o.start(t);harm.start(t);o.stop(t+duration+.04);harm.stop(t+duration+.04)
 }
 private mallet(freq:number,duration:number,level:number,t:number){
  this.oscillator(freq,'sine',t,duration,level,'melody',.003,.18,1.001)
  this.oscillator(freq*2.01,'sine',t,duration*.66,level*.25,'melody',.002,.12,1)
 }
 private harpTone(freq:number,duration:number,level:number,t:number){this.pluck(freq,duration,level,t)}
 private leadToneByStyle(freq:number,duration:number,level:number,t:number,style:Theme['lead']){
  if(style==='pluck')this.pluck(freq,duration,level,t)
  else if(style==='mallet')this.mallet(freq,duration,level,t)
  else this.leadTone(freq,duration,level,t,style)
 }
 private kick(t:number,level:number){
  const a=this.ac;if(!a)return
  const o=a.createOscillator(),env=a.createGain(),filter=a.createBiquadFilter()
  o.type='sine';o.frequency.setValueAtTime(125,t);o.frequency.exponentialRampToValueAtTime(42,t+.16)
  filter.type='lowpass';filter.frequency.value=430
  env.gain.setValueAtTime(level,t);env.gain.exponentialRampToValueAtTime(.0001,t+.24)
  o.connect(filter);filter.connect(env);env.connect(this.voiceDestination('drums')!)
  this.track(o);o.start(t);o.stop(t+.27)
 }
 private shaker(t:number,level:number){this.noiseBurst(t,.075,level,2300,6200,'drums')}
 private snare(t:number,level:number){
  this.noiseBurst(t,.16,level,1450,4800,'drums')
  this.oscillator(185,'sine',t,.09,level*.32,'drums',.002,.05,.48)
 }
 private noiseBurst(t:number,duration:number,level:number,low:number,high:number,layer:DestinationName){
  const a=this.ac;if(!a||!this.noise)return
  const source=a.createBufferSource(),filter=a.createBiquadFilter(),env=a.createGain()
  source.buffer=this.noise;filter.type='bandpass';filter.frequency.setValueAtTime((low+high)/2,t);filter.Q.value=.7
  env.gain.setValueAtTime(level,t);env.gain.exponentialRampToValueAtTime(.0001,t+duration)
  source.connect(filter);filter.connect(env);env.connect(this.voiceDestination(layer)!)
  this.track(source);source.start(t);source.stop(t+duration+.02)
 }
 private pulseTone(freq:number,duration:number,level:number,t:number){this.oscillator(freq,'sawtooth',t,duration,level,'pulse',.004,.08,.97)}
 private airTone(freq:number,duration:number,level:number,t:number){this.noiseBurst(t,duration,level,Math.max(900,freq*.6),freq*1.2,'ambient')}

 private note(freq:number,duration:number,level:number,type:OscillatorType='sine',delay=0,slide=1,song=false,attack=.01){
  const a=this.ac;if(!a)return
  const t=a.currentTime+delay
  this.oscillator(freq,type,t,duration,level,song?'melody':'sfx',attack,.1,slide)
 }


 private reaction(id:Reaction,t:number){
  // Short, non-musical textures stay on the SFX bus even with the score muted.
  switch(id){
   case 'firestorm':this.noiseBurst(t,.35,.10,380,1400,'sfx');this.note(160,.26,.08,'triangle',0,2.1);break
   case 'frozen':this.note(1480,.18,.047,'sine',0,.5);this.noiseBurst(t,.09,.065,3800,5800,'sfx');break
   case 'current':this.noiseBurst(t,.16,.085,1800,2900,'sfx');this.note(510,.13,.047,'sawtooth',.025,.4);break
   case 'lava':this.note(135,.31,.12,'triangle',0,.46);this.noiseBurst(t+.05,.22,.08,420,840,'sfx');break
   case 'life':this.note(390,.23,.07,'sine',0,2.3,false,.06);this.noiseBurst(t,.25,.042,1200,2500,'sfx');break
   case 'void':this.note(310,.35,.095,'sine',0,.18,false,.07);this.noiseBurst(t,.20,.069,260,900,'sfx');break
   case 'blizzard':this.noiseBurst(t,.41,.076,2100,3400,'sfx');this.note(870,.27,.041,'sine',0,.61);break
   case 'bio':this.note(580,.15,.067,'triangle',0,1.73);this.noiseBurst(t+.04,.1,.045,1100,2300,'sfx');break
  }
 }

 play(kind:Effect['kind']|'click'|'win'|'lost'|'claim'|'select',reaction?:Reaction){
  const a=this.ac
  if(!a||a.state!=='running'||this.hidden)return
  if(a.currentTime-(this.lastFx.get(kind)??-1)<(kind==='reaction'?.18:.055))return
  this.lastFx.set(kind,a.currentTime)
  const t=a.currentTime
  switch(kind){
   case 'reaction':if(reaction)this.reaction(reaction,t);break
   case 'charge':this.noiseBurst(t,.23,.1,2200,4800,'sfx');this.note(720,.17,.05,'triangle',0,.33);break
   case 'tunnel':this.noiseBurst(t,.24,.12,180,510,'sfx');this.note(98,.19,.08,'triangle',0,.48);break
   case 'click':this.note(740,.075,.10,'sine',0,.82);break
   case 'select':this.pluck(622,.22,.13,t,'sfx');this.pluck(932,.16,.06,t+.055,'sfx');break
   case 'spawn':this.noiseBurst(t,.18,.16,800,2600,'sfx');this.note(220,.3,.11,'triangle',0,1.8);break
   case 'hit':this.noiseBurst(t,.09,.085,1200,3600,'sfx');this.note(170,.11,.07,'triangle',0,.62);break
   case 'down':this.note(250,.24,.11,'triangle',0,.32);this.noiseBurst(t,.20,.14,500,1400,'sfx');break
   case 'ray':case 'cast':this.note(kind==='cast'?620:1040,.16,.065,'triangle',0,kind==='cast'?1.7:.7);break
   case 'rain':case 'block':case 'boom':this.note(116,.42,.15,'sine',0,.24);this.noiseBurst(t,.32,.15,280,1000,'sfx');break
   case 'heal':case 'gain':this.pluck(1047,.2,.055,t,'sfx');break
   case 'warning':this.note(180,.34,.14,'sawtooth',0,.55);this.note(270,.3,.09,'triangle',.12,.58);break
   case 'wave':this.pluck(392,.28,.10,t,'sfx');this.pluck(587,.34,.08,t+.09,'sfx');break
   default:{
    const notes=kind==='win'?[0,4,7,12,16,19,24]:kind==='lost'?[7,3,0,-5]:kind==='claim'?[12,16,19,24]:[0,7,12]
    notes.forEach((n,i)=>this.pluck(midi(60+n),.5,.11,t+i*.10,'sfx'))
   }
  }
 }

 playEvent(id:EventId,cue:'open'|'reward'|'boss'='open'){
  const a=this.ac;if(!a||a.state!=='running'||this.hidden)return
  const t=a.currentTime,roots:{open:number[];reward:number[];boss:number[]}={open:[0,4,7],reward:[7,12,16],boss:[0,3,8]}
  const base={
   'spring-festival':62,'dragon-boat':57,'moon-tide':54,'halloween':51,'ice-festival':59,'pool-party':64,'firefly-festival':65,'harvest-night':55
  }[id]
  roots[cue].forEach((n,i)=>this.mallet(midi(base+n),.28,.08,t+i*.07))
 }

 dispose(){
  if(this.disposed)return
  this.disposed=true
  if(this.clock!==undefined)window.clearInterval(this.clock)
  this.clock=undefined
  for(const source of this.scheduled){try{source.stop()}catch{ /* already stopped */ }}
  this.scheduled.clear();this.lastFx.clear()
  if(this.ac)void this.ac.close().catch(()=>{})
  this.ac=undefined;this.master=undefined;this.music=undefined;this.sfx=undefined;this.layers=undefined;this.noise=undefined
  this.disposed=false
 }
}

export const audio=new Soundscape()

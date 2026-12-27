import type {Effect} from '../game/battle'
import type {Profile} from '../game/profile'

// Original score. Four rotating Dorian harmonies, a plucked upper voice and a quiet breathing bass.
const steps=[0,2,3,5,7,9,10,12,14,15,17,19,21,22,24]
const phrases=[[4,7,-1,8,9,-1,7,4,5,-1,2,-1,4,7,-1,-1],[9,-1,8,7,4,5,-1,3,4,-1,7,-1,1,4,-1,-1],[5,9,-1,7,4,-1,5,9,11,9,-1,8,7,-1,5,-1],[4,-1,8,7,5,-1,3,4,2,1,-1,4,0,-1,-1,-1]]
const hz=(n:number)=>146.83*Math.pow(2,n/12)
class Soundscape{
 private ac?:AudioContext
 private master?:GainNode
 private music?:GainNode
 private sfx?:GainNode
 private room?:GainNode
 private noise?:AudioBuffer
 private next=0
 private index=0
 private clock?:number
 private battle=false
 private muted=false
 private lastFx=new Map<string,number>()
 unlock(settings:Profile['settings']){
 if(!window.AudioContext)return
 if(!this.ac){
 const a=this.ac=new AudioContext()
 this.master=a.createGain();this.master.gain.value=.66
 const compressor=a.createDynamicsCompressor()
 this.master.connect(compressor);compressor.connect(a.destination)
 this.music=a.createGain();this.sfx=a.createGain()
 this.music.connect(this.master);this.sfx.connect(this.master)
 const echo=a.createDelay(),regen=a.createGain(),tone=a.createBiquadFilter()
 echo.delayTime.value=.34;regen.gain.value=.21;tone.frequency.value=1900
 this.room=a.createGain();this.room.gain.value=.23
 this.room.connect(echo);echo.connect(tone);tone.connect(this.music);tone.connect(regen);regen.connect(echo)
 this.noise=a.createBuffer(1,a.sampleRate,a.sampleRate)
 const channel=this.noise.getChannelData(0)
 for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1
 this.clock=window.setInterval(()=>this.schedule(),90)
 }
 this.volume(settings)
 if(this.ac.state==='suspended'&&!this.muted)void this.ac.resume()
 }
 volume(s:Profile['settings']){
 const t=this.ac?.currentTime||0
 this.sfx?.gain.setTargetAtTime(s.sound,t,.03)
 this.music?.gain.setTargetAtTime(s.music,t,.03)
 }
 focus(enabled:boolean){
 this.muted=!enabled
 if(!enabled)void this.ac?.suspend()
 else void this.ac?.resume()
 }
 fighting(v:boolean){this.battle=v}
 private note(f:number,d:number,level:number,type:OscillatorType='sine',delay=0,slide=1,song=false,attack=.01){
 const a=this.ac
 if(!a)return
 const t=a.currentTime+delay,o=a.createOscillator(),env=a.createGain()
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*slide,t+d*.9)
 env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(level,t+attack);env.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(env);env.connect(song?this.music!:this.sfx!)
 if(song)env.connect(this.room!)
 o.start(t);o.stop(t+d+.02)
 }
 private air(f:number,d:number,v:number,delay=0,song=false){
 const a=this.ac
 if(!a)return
 const buffer=a.createBufferSource(),eq=a.createBiquadFilter(),env=a.createGain(),t=a.currentTime+delay
 buffer.buffer=this.noise!;eq.type='bandpass';eq.frequency.setValueAtTime(f,t);eq.frequency.exponentialRampToValueAtTime(f*.32,t+d)
 env.gain.setValueAtTime(v,t);env.gain.exponentialRampToValueAtTime(.0001,t+d)
 buffer.connect(eq);eq.connect(env);env.connect(song?this.music!:this.sfx!);buffer.start(t);buffer.stop(t+d)
 }
 private schedule(){
 if(!this.ac||this.ac.state!=='running')return
 const now=this.ac.currentTime
 this.next=Math.max(this.next,now)
 while(this.next<now+.25){
 const i=this.index++,bar=Math.floor(i/16)%4,k=i%16,t=this.next-now
 const n=phrases[bar][k],root=[0,-5,-2,-7][bar],fast=this.battle
 if(n>=0){
 this.note(hz(steps[n]+12),1,.19,'sine',t,1,true)
 this.note(hz(steps[n]+24),.38,.052,'triangle',t,1,true)
 }
 if(i%8===0){
 this.note(hz(root-12),2.8,.27,'sine',t,1,true,.19)
 for(const x of [0,7,12])this.note(hz(root+x),3.1,.068,'triangle',t+.03*x,1,true,.54)
 }
 if(fast&&i%4===0)this.note(126,.37,.29,'sine',t,.41,true)
 if(fast&&i%2===1)this.air(4300,.15,.065,t,true)
 this.next+=fast?.218:.30
 }
 }
 play(kind:Effect['kind']|'click'|'win'|'lost'|'claim'|'select'){
 const a=this.ac;if(!a||a.state!=='running')return
 if(a.currentTime-(this.lastFx.get(kind)??-1)<.065)return
 this.lastFx.set(kind,a.currentTime)
 switch(kind){
 case 'click':this.note(760,.09,.12,'sine',0,.7);break
 case 'select':this.note(622,.23,.17);this.note(932,.18,.08,'sine',.06);break
 case 'spawn':this.air(950,.32,.43);this.note(246,.35,.22,'sine',0,2.1);break
 case 'hit':this.air(1640,.14,.19);this.note(170,.12,.11,'triangle',0,.62);break
 case 'down':this.note(260,.28,.15,'triangle',0,.28);this.air(800,.29,.32);break
 case 'ray':case 'cast':this.air(kind==='cast'?3400:2400,.24,.18);break
 case 'rain':case 'block':case 'boom':this.note(155,.57,.25,'sine',0,.22);this.air(620,.68,.45);break
 case 'heal':case 'gain':this.note(1109,.24,.068,'sine',0,1.17);break
 default:{
 const notes=kind==='win'?[0,4,7,12,16,19,24]:kind==='lost'?[7,3,0,-5]:kind==='claim'?[12,16,19,24]:[0,7,12]
 notes.forEach((n,i)=>this.note(hz(n+5),1.2,.24,'triangle',i*.12))
 }
 }
 }
 dispose(){
 clearInterval(this.clock)
 if(this.ac)void this.ac.close()
 this.ac=undefined
 }
}
export const audio=new Soundscape()


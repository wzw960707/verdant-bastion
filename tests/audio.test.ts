import {afterEach,describe,expect,test} from 'vitest'
import {Soundscape,sceneForLevel} from '../src/audio/sound'
import {reactionIds} from '../src/game/reactions'
import {fresh} from '../src/game/profile'

type AnyRecord=Record<string,unknown>

class FakeParam{
 value=0
 targets:number[]=[]
 setTargetAtTime(value:number){this.value=value;this.targets.push(value)}
 setValueAtTime(value:number){this.value=value}
 linearRampToValueAtTime(value:number){this.value=value}
 exponentialRampToValueAtTime(value:number){this.value=value}
}
class FakeNode{
 inputs:FakeNode[]=[]
 outputs:FakeNode[]=[]
 connect(target:FakeNode){this.outputs.push(target);target.inputs.push(this);return target}
 disconnect(){this.outputs=[]}
}
class FakeSource extends FakeNode{
 started=false
 stopped=false
 private endListeners:(()=>void)[]=[]
 addEventListener(type:string,listener:()=>void){if(type==='ended')this.endListeners.push(listener)}
 start(){this.started=true}
 stop(){this.stopped=true;for(const listener of this.endListeners.splice(0))listener()}
}
class FakeGain extends FakeNode{gain=new FakeParam()}
class FakeFilter extends FakeNode{frequency=new FakeParam();Q=new FakeParam();type='lowpass'}
class FakeCompressor extends FakeNode{threshold=new FakeParam();knee=new FakeParam();ratio=new FakeParam();attack=new FakeParam();release=new FakeParam()}
class FakeConvolver extends FakeNode{buffer:FakeBuffer|undefined}
class FakeDelay extends FakeNode{delayTime=new FakeParam()}
class FakeOscillator extends FakeSource{frequency=new FakeParam();type:'sine'|OscillatorType='sine'}
class FakeBufferSource extends FakeSource{buffer:FakeBuffer|undefined}
class FakeBuffer{
 private channels:Float32Array[]
 constructor(readonly numberOfChannels:number,readonly length:number){this.channels=Array.from({length:numberOfChannels},()=>new Float32Array(length))}
 getChannelData(channel:number){return this.channels[channel]}
}
class FakeAudioContext{
 static instances:FakeAudioContext[]=[]
 readonly sampleRate=44100
 readonly destination=new FakeNode()
 currentTime=0
 state:'running'|'suspended'|'closed'='running'
 closed=false
 gains:FakeGain[]=[]
 sources:FakeSource[]=[]
 constructor(){FakeAudioContext.instances.push(this)}
 createGain(){const node=new FakeGain();this.gains.push(node);return node}
 createDynamicsCompressor(){return new FakeCompressor()}
 createBiquadFilter(){return new FakeFilter()}
 createConvolver(){return new FakeConvolver()}
 createDelay(){return new FakeDelay()}
 createBuffer(channels:number,length:number){return new FakeBuffer(channels,length)}
 createOscillator(){const node=new FakeOscillator();this.sources.push(node);return node}
 createBufferSource(){const node=new FakeBufferSource();this.sources.push(node);return node}
 resume(){this.state='running';return Promise.resolve()}
 suspend(){this.state='suspended';return Promise.resolve()}
 close(){this.state='closed';this.closed=true;return Promise.resolve()}
}

const oldWindow=globalThis.window
let callbacks:(()=>void)[]=[]
let cleared:number[]=[]
function installWindow(){
 callbacks=[];cleared=[];FakeAudioContext.instances=[]
 const fakeWindow={
  AudioContext:FakeAudioContext,
  setInterval:(callback:()=>void)=>{callbacks.push(callback);return callbacks.length},
  clearInterval:(id:number)=>{cleared.push(id)}
 }
 ;(globalThis as AnyRecord).window=fakeWindow
}
function restoreWindow(){
 if(oldWindow===undefined)delete (globalThis as AnyRecord).window
 else (globalThis as AnyRecord).window=oldWindow
}
afterEach(restoreWindow)

const settings=()=>fresh().settings

describe('music scene routing',()=>{
 test('routes every authored arrangement and special battle state',()=>{
  const base={weather:0,mod:0,mode:'story' as const}
  expect(sceneForLevel(base,'ready')).toBe('prep')
  expect(sceneForLevel(base,'playing')).toBe('day')
  expect(sceneForLevel({...base,weather:5},'playing')).toBe('night')
  expect(sceneForLevel({...base,weather:3},'playing')).toBe('night')
  expect(sceneForLevel({...base,weather:4},'playing')).toBe('night')
  expect(sceneForLevel({...base,mod:3},'playing')).toBe('night')
  expect(sceneForLevel(base,'playing',true)).toBe('boss')
  expect(sceneForLevel(base,'won')).toBe('victory')
  expect(sceneForLevel(base,'lost')).toBe('defeat')
  expect(new Set(['hub','prep','day','night','boss','victory','defeat'])).toHaveLength(7)
 })
})

describe('Soundscape Web Audio lifecycle',()=>{
 test('applies layer intensity independently of music and SFX settings',()=>{
  installWindow();const sound=new Soundscape();sound.unlock(settings())
  const context=FakeAudioContext.instances[0]
  const layerGains=context.gains.slice(-6)
  expect(layerGains).toHaveLength(6)
  sound.setScene('hub',.1)
  const quiet=layerGains.map(node=>node.gain.value)
  sound.setScene('hub',1)
  const loud=layerGains.map(node=>node.gain.value)
  expect(loud.some((value,index)=>value>quiet[index])).toBe(true)
  sound.volume({...settings(),music:0,sound:.75})
  expect(context.gains[1].gain.value).toBe(0)
  expect(context.gains[2].gain.value).toBe(.75)
  sound.play('click')
  expect(context.gains[2].inputs.length).toBeGreaterThan(0)
  expect(context.gains[1].inputs.length).toBe(6)
  sound.dispose()
 })

 test('queues scene changes at a bar boundary and pauses on loss of focus',()=>{
  installWindow();const sound=new Soundscape();sound.unlock(settings());const context=FakeAudioContext.instances[0]
  sound.setScene('boss',1)
  const state=sound as unknown as {currentScene:string;pendingScene:string|null}
  expect(state.currentScene).toBe('hub')
  expect(state.pendingScene).toBe('boss')
  expect(context.gains.slice(-6).every(node=>node.gain.targets.length===1)).toBe(true)
  callbacks[0]()
  expect(state.currentScene).toBe('boss')
  expect(state.pendingScene).toBeNull()
  const layers=context.gains.filter(node=>node.outputs.includes(context.gains[1]))
  expect(layers).toHaveLength(6)
  expect(layers.every(node=>node.gain.targets.length===2)).toBe(true)
  expect(context.sources.length).toBeGreaterThan(0)
  sound.focus(false)
  expect(context.state).toBe('suspended')
  sound.focus(true)
  expect(context.state).toBe('running')
  sound.dispose()
 })

 test('finishes victory and defeat chapters before returning to the home theme',()=>{
  installWindow();const sound=new Soundscape();sound.unlock(settings());const context=FakeAudioContext.instances[0]
  const state=sound as unknown as {currentScene:string}
  sound.setScene('victory',.8)
  for(let i=0;i<280;i++){context.currentTime+=.05;callbacks[0]()}
  expect(state.currentScene).toBe('hub')
  sound.setScene('defeat',.8)
  for(let i=0;i<420;i++){context.currentTime+=.05;callbacks[0]()}
  expect(state.currentScene).toBe('hub')
  sound.dispose()
 })

 test('all environmental cues use the SFX bus, throttle bursts, respect focus and release sources',()=>{
  installWindow()
  const sound=new Soundscape()
  sound.unlock({...settings(),music:0})
  const ctx=FakeAudioContext.instances[0],sfx=ctx.gains[2]
  const musicInputs=ctx.gains[1].inputs.length
  for(const id of reactionIds){
   const before=sfx.inputs.length
   sound.play('reaction',id)
   expect(sfx.inputs.length).toBeGreaterThan(before)
   const count=ctx.sources.length
   sound.play('reaction',id)
   expect(ctx.sources).toHaveLength(count)
   ctx.currentTime+=.2
  }
  const before=ctx.sources.length
  sound.focus(false)
  sound.play('tunnel');sound.play('charge')
  expect(ctx.sources).toHaveLength(before)
  sound.focus(true)
  sound.play('tunnel');sound.play('charge')
  expect(ctx.sources.length).toBeGreaterThan(before)
  expect(ctx.gains[1].inputs).toHaveLength(musicInputs)
  sound.volume({...settings(),sound:0})
  expect(sfx.gain.value).toBe(0)
  sound.dispose()
  expect(ctx.sources.every(source=>source.stopped)).toBe(true)
 })

 test('stops scheduled sources, clears the timer and closes the context',()=>{
  installWindow();const sound=new Soundscape();sound.unlock(settings());const context=FakeAudioContext.instances[0]
  callbacks[0]()
  expect(context.sources.some(source=>source.started)).toBe(true)
  sound.dispose()
  expect(context.closed).toBe(true)
  expect(cleared).toEqual([1])
  expect(context.sources.every(source=>source.stopped)).toBe(true)
 })
})

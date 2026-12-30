import {fullSquad} from './battleActions'
import {expect,test} from 'vitest'
import {Battle,STEP} from '../src/game/battle'
import {boonIds,boons,type BoonId} from '../src/game/boons'
import {bossId,mobId} from '../src/game/content'
import {makeLevel} from '../src/game/levels'
import {startWave} from '../src/game/powers'
import {addSpirit,tickSpirits} from '../src/game/spirits'
import type {Change,Stone} from '../src/game/terrain'

// For each card compare a matching combat situation with and without its
// effect. Acquisition through an actual three-card hand is tested separately.
function range(){
 const b=new Battle({...makeLevel('story',1),weather:0,terrain:0,tiles:[],goal:0,mod:0,
  waves:[[{at:0,id:0,row:4},{at:999,id:0,row:4}]]},fullSquad())
 b.enemies=[]
 b.start()
 expect(b.deploy(0,0,2)).toBe('')
 const u=b.units[0]
 u.hp=60;u.timer=90
 const e=b.spawn(0,2,5.5)
 e.hp=e.max=2000
 b.energy=400;b.starCD=7
 return {b,u,e}
}
type Field=ReturnType<typeof range>
type Probe=(f:Field)=>number
const hit:Probe=({b,u,e})=>{b.strike(u,e,100);return e.hp+e.shield}
const tempo:Probe=({b,u})=>{b.advance(STEP);return u.timer}
const hp:Probe=({b,u})=>{b.advance(STEP);return u.hp}
const price:Probe=({b})=>b.cost(0)
const energy:Probe=({b})=>b.energy
const incoming:Probe=({b,u,e})=>{e.x=u.x+.4;e.timer=0;b.advance(STEP);return u.hp}
const counter:Probe=({b,u,e})=>{incoming({b,u,e});return e.hp}
const meteor:Probe=({b,e})=>{b.starCD=0;expect(b.meteor(5,2)).toBe('');return e.hp+e.root+b.starCD+b.energy}
const reward:Probe=({b,e})=>{b.hurt(e,e.hp,0);return b.energy}
const wave:Probe=({b,u})=>{b.ward[0]=false;startWave(b);return b.energy+b.starCD+Number(u.shielded)+Number(b.ward[0])}
function role(id:number,probe:Probe):Probe{
 return f=>{f.u.id=id;return probe(f)}
}
function weather(kind:Change['kind'],probe:Probe):Probe{
 return f=>{
  const {b,u,e}=f
  b.terrain.change={kind,row:2,col:0,spent:false}
  b.waveTime=8;e.x=u.x
  return probe(f)
 }
}
function stone(kind:Stone['kind'],probe:Probe):Probe{
 return f=>{f.b.terrain.stones.unshift({kind,col:kind==='rock'?1:0,row:2,readyAt:0});return probe(f)}
}
const crossing:Probe=({b,e})=>{e.id=160;b.terrain.cross(b,e,1);return e.hp}
const spirit:Probe=({b,u,e})=>{
 for(const sp of b.build.spirits)sp.timer=0
 tickSpirits(b,STEP)
 return b.energy+e.hp+u.hp+e.root
}
const probes:Record<BoonId,Probe>={
 sunlight:hit,drill:tempo,fountain:energy,renew:({u})=>u.hp,recharge:({b})=>b.starCD,
 tithe:hit,haste:tempo,vitality:hp,hide:incoming,watch:wave,nurse:({b,u})=>{b.heal(u,20);return u.hp},
 fort:incoming,veteran:f=>{f.e.id=bossId(0,0);return hit(f)},opener:hit,
 finish:f=>{f.e.hp=500;return hit(f)},siege:hit,vanguard:f=>{f.u.x=3.5;return tempo(f)},
 wings:f=>{f.u.y=4;return tempo(f)},spine:hit,rally:f=>{f.b.deploy(2,0,1);return hit(f)},lonely:tempo,
 breach:f=>{f.e.shield=150;return hit(f)},hunt:f=>{f.e.x=3;return hit(f)},rescue:f=>{f.b.ward[2]=false;return tempo(f)},
 nimble:({b,u})=>{u.timer=0;b.advance(STEP);return b.shots[0].speed},
 cover:({b,u})=>{b.deploy(0,1,1);return Number(u.shielded)},parry:f=>{f.u.shielded=true;return counter(f)},
 volley:({b,u})=>{u.casts=2;u.timer=0;b.advance(STEP);return b.shots.length},
 bell:role(1,f=>{f.u.timer=0;return hp(f)}),wall:role(2,counter),
 wildfire:role(3,f=>{const z=f.b.spawn(0,2,7.5);hit(f);return z.hp}),
 hoarfrost:role(4,f=>{hit(f);return f.e.slow}),
 jump:role(5,({b,u})=>{u.timer=0;const z=b.spawn(0,2,8.7);b.advance(STEP);return z.hp}),
 remedy:role(6,f=>{f.u.timer=0;return hp(f)}),spore:role(7,f=>{hit(f);return f.e.root}),
 lance:role(8,f=>{f.e.shield=100;hit(f);return f.e.shield}),gust:role(9,f=>{hit(f);return f.e.x}),
 halo:role(10,({b,u,e})=>{u.timer=0;e.x=2.5;b.advance(STEP);return e.hp}),
 siphon:role(11,f=>{hit(f);return f.u.hp}),
 cycle:f=>{f.e.id=mobId(0,1);return hit(f)},adapt:f=>{f.e.id=mobId(0,4);return hit(f)},
 relay:f=>{f.e.mark=2;return hit(f)},memory:f=>{hit(f);return f.e.markTime},
 shatter:role(3,f=>{f.e.shield=500;f.e.mark=3;return hit(f)}),
 burn:({b,e})=>{e.burn=1;b.advance(STEP);return e.hp},
 chill:f=>{f.e.slow=1;return hit(f)},fracture:f=>{f.e.root=1;return hit(f)},
 firestorm:({b,u,e})=>{b.fields.trigger(b,'firestorm',u,e);return e.hp},
 frozen:({b,u,e})=>{b.fields.trigger(b,'frozen',u,e);return e.root},
 current:({b,u,e})=>{b.fields.trigger(b,'current',u,e);return e.hp},
 lava:({b,u,e})=>{b.fields.trigger(b,'lava',u,e);return e.hp},
 life:({b,u,e})=>{b.fields.trigger(b,'life',u,e);return u.hp},
 abyss:({b,u,e})=>{b.fields.trigger(b,'void',u,e);b.fields.tick(b,1);return e.hp},
 blizzard:({b,u,e})=>{b.fields.trigger(b,'blizzard',u,e);return e.hp},
 bio:f=>{f.b.fields.trigger(f.b,'bio',f.u,f.e);return tempo(f)},
 starfall:meteor,orbit:({b})=>b.starCD,prison:meteor,dawn:wave,echo:({b,u,e})=>{b.fields.trigger(b,'bio',u,e);return e.hp},
 dew:({b})=>b.rate,bounty:reward,rebate:({b})=>{b.recycle(0,2);return b.energy},coupon:price,
 bag:wave,interest:wave,pollen:role(1,({b,u})=>{u.timer=0;b.advance(STEP);return b.energy}),
 casting:meteor,alchemy:({b,u,e})=>{b.fields.trigger(b,'bio',u,e);return b.energy},
 reserve:hit,thrift:f=>{f.b.energy=50;return tempo(f)},guild:f=>{f.e.id=160;return reward(f)},rescueWard:wave,
 rune:stone('wind',hit),wind:stone('wind',tempo),ruins:stone('ruins',f=>{f.e.shield=200;hit(f);return f.e.hp}),
 rock:stone('rock',incoming),spring:weather('spring',({b})=>b.rate),bog:weather('bog',tempo),
 vent:weather('vent',crossing),frost:weather('frost',crossing),storm:weather('storm',tempo),gate:weather('gate',crossing),
 conductor:({b,e})=>{b.level.weather=4;b.time=7;b.terrain.tick(b);return e.hp},
 seal:({b,e})=>{e.id=10;e.x=4.8;b.terrain.cross(b,e,STEP);return b.terrain.tunnels.size},
 glyph:stone('rock',role(3,f=>{hit(f);return f.b.terrain.stones[0].readyAt})),wild:hit,
 outpost:({b})=>{b.level.terrain=3;b.level.tiles=[3];return b.cost(0,3,0)},
 glass:incoming,heavy:tempo,tax:price,lunar:meteor,rush:({b})=>b.spawn(0,2).speed,loan:energy,
 hunger:({b,u})=>{b.heal(u,40);return u.hp},oath:({b})=>Number(b.ward[0]),
 cinder:spirit,glint:spirit,spark:spirit,petal:spirit,wisp:spirit,shade:spirit,scout:spirit,
 chorus:({b})=>{addSpirit(b,'spark');tickSpirits(b,STEP);return b.build.spirits[0].timer},
 fang:f=>{addSpirit(f.b,'spark');return spirit(f)},
 quarry:f=>{addSpirit(f.b,'spark');f.e.id=bossId(1,0);return spirit(f)},
 keen:hit,quick:tempo,sturdy:incoming,verdant:hp,frugal:price,
 inferno:f=>{f.e.burn=1;return hit(f)},winter:role(4,f=>{f.e.slow=1;f.u.casts=1;hit(f);return f.e.root}),
 thunder:role(5,f=>{const z=f.b.spawn(0,2,6.5);hit(f);return z.hp}),
 grove:spirit,earth:counter,eclipse:f=>{f.e.mark=0;return hit(f)},overload:hit,
 sunrise:hit,dusk:f=>{f.e.hp=600;return hit(f)},zenith:hit,
 formation:f=>{f.b.deploy(2,0,1);return tempo(f)},skirmish:hit,march:tempo,
 bark:f=>{f.u.hp=f.u.max;return incoming(f)},sap:f=>{f.u.hp=f.u.max*.4;return incoming(f)},sanctuary:wave,
 resonance:f=>{f.e.mark=0;return hit(f)},prism:f=>{f.e.mark=2;return hit(f)},aurora:f=>{f.e.mark=0;return hit(f)},
 rain:wave,spoils:reward,prosperity:hit,
 spiritWind:f=>{addSpirit(f.b,'spark');tickSpirits(f.b,STEP);return f.b.build.spirits[0].timer},
 spiritGift:f=>{addSpirit(f.b,'wisp');return wave(f)},constellation:f=>{addSpirit(f.b,'wisp');return hit(f)},
 banner:hit,vigil:incoming,sprint:tempo
}

test.each(boonIds)('boon %s changes a numeric combat outcome',id=>{
 const before=range(),after=range()
 const card=boons[id]
 after.b.build.stacks[id]=1
 after.b.build.total=1
 if(card.trait)after.b.build.traits.set(after.u.id,id)
 card.take?.(after.b)
 const a=probes[id](before),z=probes[id](after)
 expect(Number.isFinite(a)&&Number.isFinite(z)).toBe(true)
 expect(z).not.toBeCloseTo(a,6)
})

test('trio requires both living neighbours at the actual bell pulse and resets when recycled',()=>{
 const {b,u,e}=range()
 const cast=()=>{bell.timer=0;e.slow=0;b.advance(STEP)}
 b.deploy(1,1,2);b.deploy(4,2,1)
 const bell=b.at(1,2)!
 b.at(2,1)!.timer=90
 const hp=e.hp
 cast()
 expect(e.hp).toBe(hp-36)
 expect(e.slow).toBeGreaterThan(1.9)
 expect(b.build.chimes).toBe(1)
 b.recycle(2,1);cast()
 expect(e.slow).toBeLessThanOrEqual(0)
 expect(b.build.chimes).toBe(1)
 b.deploy(4,2,2);u.hp=0;cast()
 expect(b.build.chimes).toBe(1)
})

test('costs and penalties apply alongside benefits and never refund more than the actual price',()=>{
 const {b,u,e}=range()
 const s=b.build.stacks
 b.build.total=1
 s.coupon=s.rebate=1
 b.build.traits.set(0,'frugal')
 b.level.terrain=6;b.level.tiles=[2]
 const energy=b.energy,cost=b.cost(0,2,0)
 expect(b.deploy(0,2,0)).toBe('')
 expect(b.energy).toBe(energy-cost)
 b.recycle(2,0)
 expect(b.energy).toBe(energy-cost+Math.floor(cost*.85))
 s.overload=1
 b.energy=2
 b.strike(u,e,100)
 expect(e.hp).toBe(e.max-165)
 expect(b.energy).toBe(0)
 b.strike(u,e,100)
 expect(e.hp).toBe(e.max-265)
 expect(b.energy).toBe(0)
})

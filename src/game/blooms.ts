import type { Battle, Enemy, Shot, Unit } from './battle'
import { guards, irisId, lotusId } from './content'
import { irisReturn, lotusDeepRoot, lotusHeal as lotusHealValue, lotusRoot } from './skills'

const veilBonus = 18, bindRadius = 1.35, bindBurst = 2, heavyHit = 1.5
const razorPower = 1.3, chillSeconds = 1.6, freezeSeconds = 1.2
const lotusAim = '牵住本行或邻行前敌，治疗该行伤员。'
const irisAim = '月镰沿本行往返，各击每敌一次。'

export const bloomPaths = {
  veil: {
    guard: lotusId, name: '琉璃净莲', cost: 90, color: '#71f7ec', period: 3, ultimate: '净水琉璃',
    attack: lotusAim, passive: `基础回复提高 ${veilBonus}，同时解毒。`,
    burst: '治疗该行所有伤员，并为他们各套一层护盾。',
  },
  briar: {
    guard: lotusId, name: '棘冠红莲', cost: 105, color: '#ff8193', period: 4, ultimate: '荆池封潮',
    attack: lotusAim, passive: `定身也作用于目标周围 ${bindRadius} 格内的可见敌人。`,
    burst: `定身范围与时长均升至 ${bindBurst} 格、${bindBurst} 秒。`,
  },
  royalbud: {
    guard: lotusId, name: '金盏王莲', cost: 100, color: '#ffcf62', period: 3, ultimate: '破浪金盏',
    attack: '改锁本行或邻行生命最高的敌人，治疗该行伤员。',
    passive: '直击穿透护盾与甲壳。', burst: `直击威力 ${heavyHit*100}%，治疗量翻倍。`,
  },
  razor: {
    guard: irisId, name: '赤锋兰', cost: 100, color: '#ff995c', period: 3, ultimate: '赤月破甲',
    attack: irisAim, passive: '回程穿透护盾与甲壳。', burst: `回程威力提升至 ${razorPower*100}%。`,
  },
  sleet: {
    guard: irisId, name: '霜环兰', cost: 95, color: '#8beaff', period: 3, ultimate: '月落凝霜',
    attack: irisAim, passive: `去程命中减速 ${chillSeconds} 秒。`, burst: `回程命中定身 ${freezeSeconds} 秒。`,
  },
  equinox: {
    guard: irisId, name: '星轮兰', cost: 110, color: '#f4afff', period: 4, ultimate: '三星并照',
    attack: irisAim, passive: '回程威力提升至 100%。', burst: '去程与回程同时扫过邻行。',
  },
} as const

type BloomId = keyof typeof bloomPaths
type IrisId = 'razor' | 'sleet' | 'equinox'
export type Crescent = {
  id?: IrisId
  burst: boolean
  lanes: number
  origin: number
  turn: number
  returning: boolean
  hit: Set<number>
}

// The lotus links one enemy lane to its own wounded defenders. Snapshot
// before reactions so a life field or a split cannot change the cast.
function bindLotus(b: Battle, u: Unit, target: Enemy, id: BloomId | undefined, burst: boolean) {
  const el = guards[u.id].el
  const wounded = b.units.filter(a => a.y === target.y && a.hp > 0 && a.hp < a.max && !b.swallowed(a))
  const patient = wounded.sort((a, z) => a.hp / a.max - z.hp / z.max)[0]
  const heal = (lotusHealValue(b.build.stacks) + (id === 'veil' ? veilBonus : 0)) * (id === 'royalbud' && burst ? 2 : 1)
  const root = id === 'briar' && burst ? bindBurst : patient ? lotusRoot : lotusDeepRoot
  const thorns = id === 'briar' && b.enemies.filter(e => e !== target && !e.hidden && e.hp > 0 &&
    Math.hypot(e.x - target.x, e.y - target.y) <= (burst ? bindBurst : bindRadius))
  b.fx('ray', u.x, u.y, el, undefined, target)
  b.strike(u, target, u.atk * (id === 'royalbud' && burst ? heavyHit : 1), id === 'royalbud')
  target.root = Math.max(target.root, root)
  if (thorns) for (const e of thorns) {
    e.root = Math.max(e.root, root)
    b.fx('ray', target.x, target.y, 0, undefined, e)
  }
  for (const a of wounded) {
    if (id === 'veil') {
      a.poison = 0
      if (burst) a.shielded = true
    }
    b.heal(a, heal)
    b.fx('ray', target.x, target.y, 0, undefined, a)
    if (id !== 'veil' || !burst) break
  }
}

export function actBloom(b: Battle, u: Unit, blind: boolean, id?: BloomId, burst = false) {
  const iris = u.id === irisId
  if (iris && !b.canShoot) return
  const lanes = iris ? u.bonusRange : 1 + b.rangeBonus(u)
  let target: Enemy | undefined
  for (const e of b.enemies) {
    const dx = e.x - u.x
    if (e.hp <= 0 || e.hidden || e.x >= 9.55 || dx < -.4 || (blind && dx > 3.5) || Math.abs(e.y - u.y) > lanes) continue
    if (!target || (iris ? e.x > target.x : id === 'royalbud' && e.hp !== target.hp ? e.hp > target.hp : e.x < target.x))
      target = e
  }
  if (!target) return
  u.timer = u.cd
  u.action = burst ? .55 : .3
  u.casts++
  const el = guards[u.id].el
  b.fx('cast', u.x, u.y, el)
  if (id) {
    u.evolution!.rounds++
    if (burst) {
      b.ultimates++
      b.fx('gain', u.x, u.y, el, bloomPaths[id].ultimate)
    }
  }
  if (!iris) return bindLotus(b, u, target, id, burst)
  const shot = b.shoot(u, target, u.atk)
  if (!shot) return
  shot.x = u.x
  shot.crescent = {
    id: id as IrisId | undefined, burst, lanes: lanes + (id === 'equinox' && burst ? 1 : 0),
    origin: u.x, turn: Math.max(u.x + .5, target.x),
    returning: false, hit: new Set(),
  }
}

// Sweep the full distance travelled this tick, even under river and speed
// bonuses. A moving or dead target never steers the blade off its path.
export function advanceCrescent(b: Battle, s: Shot, flight: Crescent, travel: number) {
  const { returning, id, burst, hit, lanes } = flight
  const end = returning ? flight.origin : flight.turn
  const next = returning ? Math.max(s.x - travel, end) : Math.min(s.x + travel, end)
  const left = Math.min(s.x, next) - .4, right = Math.max(s.x, next)
  const power = !returning || id === 'equinox' ? 1 : id === 'razor' && burst ? razorPower : irisReturn
  const count = b.enemies.length
  for (let i = 0; i < count; i++) {
    const e = b.enemies[i]
    if (e.hp <= 0 || e.hidden || Math.abs(e.y - s.y) > lanes || e.x < left || e.x > right || hit.has(e.uid)) continue
    hit.add(e.uid)
    b.strike(s.from, e, s.atk * power, returning && id === 'razor', { splashLimit: count })
    if (id === 'sleet') {
      if (!returning) e.slow = Math.max(e.slow, chillSeconds)
      else if (burst) e.root = Math.max(e.root, freezeSeconds)
    }
  }
  s.x = next
  if (next !== end) return false
  if (returning) return true
  flight.returning = true
  hit.clear()
  return false
}

import { goods, supplyBoosts } from '../content'
import type { Profile } from '../profile'
import { type Unit, STEP, maxEnergy, alive } from './model'
import type { Battle } from './engine'

type Boost = keyof typeof supplyBoosts
const boostIds = Object.keys(supplyBoosts) as Boost[]

export class Supplies {
  private readonly ticks: Record<Boost, number> = { spring: 0, rage: 0, element: 0 }

  active(id: Boost) {
    return this.ticks[id] > 0
  }

  tick() {
    // Count complete simulation steps so pause, draft and preparation cost no time.
    for (const id of boostIds) if (this.ticks[id]) this.ticks[id]--
  }

  get status() {
    return boostIds
      .filter(id => this.ticks[id] > 0)
      .map(id => supplyBoosts[id].label + ' ' + Math.ceil(this.ticks[id] * STEP) + ' 秒')
      .join(' · ')
  }
  private canShield(b: Battle, u: Unit) {
    return alive(u) && !u.tree && !u.shielded && !b.swallowed(u)
  }
  // Opening the backpack pauses play. A paused boon draft must still block use.
  issue(b: Battle, i: number, { bag }: Pick<Profile, 'bag'>) {
    const item = goods[i]
    if (!Number.isInteger(i) || !item || b.finished || b.drafting || b.build.choices.length) return '无法使用'
    const id = item.effect
    if (id === 'fertilizer') return '仅限温室'
    if ((id === 'spring' || id === 'rage' || id === 'element') && this.ticks[id])
      return '剩余 ' + Math.ceil(this.ticks[id] * STEP) + ' 秒'
    if (!Number.isSafeInteger(bag[i]) || bag[i] <= 0) return '暂无库存'
    if ((id === 'bottle' || id === 'spring') && b.energy >= maxEnergy) return '灵露已满'
    if (id === 'heart' && b.hp >= 5) return '树心已满'
    if (id === 'shield' && !b.units.some(u => this.canShield(b, u))) return '无需护盾'
    if (id === 'freeze' && !b.enemies.some(e => alive(e) && e.root < item.seconds)) return '无可冻目标'
    return ''
  }
  // App.update supplies the latest inventory copy. The battle's starting
  // profile is a snapshot and can be stale after the first purchase or use.
  use(b: Battle, i: number, inventory: Pick<Profile, 'bag'>) {
    if (b.itemIssue(i, inventory)) return false
    const item = goods[i]
    switch (item.effect) {
      case 'bottle': {
        const before = Math.floor(b.energy)
        b.energy = Math.min(maxEnergy, b.energy + b.bottleDew)
        b.notify('灵露 +' + (Math.floor(b.energy) - before))
        break
      }
      case 'heart':
        b.hp++
        b.notify('树心恢复 1 点')
        break
      case 'spring':
      case 'rage':
      case 'element': {
        const boost = supplyBoosts[item.effect]
        this.ticks[item.effect] = Math.round(boost.seconds / STEP)
        b.notify(item.name + ' · ' + boost.seconds + ' 秒')
        break
      }
      case 'shield':
        for (const u of b.units)
          if (this.canShield(b, u)) {
            u.shielded = true
            b.fx('block', u.x, u.y, 3)
          }
        b.notify('护盾结晶 · 在场守卫已获得护盾')
        break
      case 'freeze':
        for (const e of b.enemies)
          if (alive(e) && e.root < item.seconds) {
            e.root = item.seconds
            b.fx('gain', e.x, e.y, 3, '冻结')
          }
        b.notify('冻结卷轴 · ' + item.seconds + ' 秒')
        break
      default:
        return false
    }
    inventory.bag[i]--
    return true
  }
}

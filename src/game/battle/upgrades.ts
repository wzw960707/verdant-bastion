import { guards } from '../content'
import { bellDew } from '../skills'
import type { Battle } from './engine'
import { alive, type Unit } from './model'
import type { BattleModifiers } from './modifiers'

// The first upgrades cost less than deploying another archer. Subsequent
// levels get progressively more expensive while the stat gains stay linear.
export function guardUpgradeCost(level: number) {
  const n = level - 1
  return 35 + 10 * n + 3 * n * n
}

export function guardUpgradeQuote(b: Battle, u: Unit) {
  const cost = guardUpgradeCost(u.battleLevel)
  const goal = b.world?.stage.objective
  let reason = ''
  if (!b.playable) reason = '当前无法升级'
  else if (u.tree) reason = '护送古树不能升级'
  else if (!alive(u) || !b.units.includes(u)) reason = '请选择在场的守卫'
  else if (b.swallowed(u)) reason = '被吞噬的守卫暂时无法升级'
  else if (goal?.kind === 'resources' && b.world!.spent + cost > goal.limit) reason = '超过本关累计灵露上限'
  else if (b.energy < cost) reason = '灵露不足，还需 ' + Math.ceil(cost - b.energy)
  if (guards[u.id]?.role === 'sun') {
    const dewFactor = b.dewFactor(u.id)
    const yieldAt = (battleLevel: number) => bellDew(b.build.stacks, u.evolution?.id, { battleLevel, dewFactor })
    return { cost, reason, dew: yieldAt(u.battleLevel), nextDew: yieldAt(u.battleLevel + 1) }
  }
  return { cost, reason }
}

export function upgradeGuard(b: Battle, modifiers: BattleModifiers, u: Unit) {
  const { cost, reason } = guardUpgradeQuote(b, u)
  if (reason) return reason
  b.spend(cost)
  u.upgradePaid += cost
  u.battleLevel++
  // Keep room for this guard's investment and its next upgrade, even if it
  // leaves the board. Otherwise the old dew ceiling would impose a level cap.
  b.maxEnergy = Math.max(b.maxEnergy, u.upgradePaid + guardUpgradeCost(u.battleLevel))

  const base = modifiers.guardStats[u.id]
  const n = u.battleLevel - 1
  const max = Math.round(base.hp * (1 + 0.12 * n))
  u.hp += max - u.max
  u.max = max
  u.atk = base.atk * b.guardAttackFactor(u.id) * (1 + 0.15 * n)
  u.bonusRange = n / 5
  b.fx('spawn', u.x, u.y, guards[u.id].el)
  return ''
}

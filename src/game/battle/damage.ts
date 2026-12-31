import type { BossPartId } from '../bosses'
import { defenseFactor, near } from '../powers'
import { bastionMaxBlocks, brambleCounter, brambleRoot } from '../evolution'
import { mobId, monsterFor } from '../content'
import { type Actor, type Unit, type Enemy, alive } from './model'
import type { Battle } from './engine'
import type { BattleModifiers } from './modifiers'
import { applyBossEvents } from './encounters'

export function heal(b: Battle, modifiers: BattleModifiers, u: Actor, value: number) {
  if (!alive(u) || u.hp >= u.max) return
  if ('tree' in u) {
    const s = b.build.stacks
    if (!u.tree) value *= modifiers.guardStats[u.id].healingMultiplier
    value *= (s.nurse && !u.tree ? 1.4 : 1) * (1 - 0.5 * s.hunger)
  }
  u.hp = Math.min(u.hp + value, u.max)
  if ('encounter' in u && (u as Enemy).encounter) (u as Enemy).encounter!.hp = u.hp
  if (value > 10) b.fx('heal', u.x, u.y, 0)
}

export function hurt(
  b: Battle,
  modifiers: BattleModifiers,
  e: Enemy,
  value: number,
  el: number,
  pierce: boolean,
  part?: BossPartId
) {
  if (!alive(e) || value <= 0) return
  const m = monsterFor(e.id)
  let damage = value
  if (!pierce) {
    if (b.challenge) damage *= 1 - b.challenge.reduction
    if (m.family === 2) damage *= 0.72
    // Armor keeps growing without ever granting immunity. Piercing bypasses it and shields.
    if (e.armor) damage *= 100 / (100 + e.armor)
    if (!e.encounter) {
      const shield = Math.min(damage, e.shield)
      e.shield -= shield
      damage -= shield
    }
  }
  const boss = e.encounter
  if (boss) {
    boss.shield = e.shield
    const events = boss.damage(damage, part, el, pierce)
    applyBossEvents(b, modifiers, e, boss, events)
  } else e.hp -= damage
  e.hit = 0.12
  if (value >= 6) b.fx('hit', e.x, e.y, el)
  if (e.hp <= 0) {
    b.kills++
    if (m.boss) b.bossKills++
    if (b.world) b.world.kills.set(e.id, (b.world.kills.get(e.id) ?? 0) + 1)
    const s = b.build.stacks
    b.energy +=
      (b.bonuses.killDew ?? 0) +
      (b.level.weather === 5 ? 9 : 5) +
      3 * s.bounty -
      4 * s.loan +
      5 * s.spoils +
      (m.rank === 2 ? 42 * s.guild : 0)
    b.fx('down', e.x, e.y, m.el)
    if (!e.child && (m.family === 6 || (m.rank === 2 && b.level.mod === 10)))
      for (let j = 0; j < 2; j++) b.spawn(mobId(0, m.el), e.y, e.x + 0.35 * j, true, e)
  }
}

export function damageUnit(
  b: Battle,
  modifiers: BattleModifiers,
  u: Unit,
  value: number,
  attacker: Enemy | undefined,
  direct: boolean
) {
  if (!alive(u)) return false
  const s = b.build.stacks
  if (attacker && s.earth) b.hurt(attacker, attacker.attack * 0.9, 0)
  if (attacker && direct && u.wallBlocks > 0) {
    if (s.parry) b.hurt(attacker, 80, 0)
    u.wallBlocks--
    attacker.slow = Math.max(attacker.slow, 1.5)
    b.fx('block', u.x, u.y, 0, undefined, attacker)
    return false
  }
  if (attacker && (u.cloaked || u.shielded)) {
    if (s.parry) b.hurt(attacker, 80, 0)
    b.festival?.onBlock(b, u, u.cloaked, attacker)
    if (u.cloaked) {
      u.cloaked = false
      attacker.root = Math.max(attacker.root, 2)
      b.fx('ray', u.x, u.y, 2, undefined, attacker)
      b.hurt(attacker, 140, 2)
      b.energy += 15
      b.fx('gain', u.x, u.y, 2, '反击 +15')
    } else {
      u.shielded = false
      attacker.slow = Math.max(attacker.slow, 3)
      b.fx('gain', u.x, u.y, 3, '格挡')
    }
    return false
  }
  // Two points of armour per battle upgrade, with diminishing mitigation.
  if (!u.tree) value *= modifiers.guardStats[u.id].damageTaken / (1 + 0.02 * (u.battleLevel - 1))
  if (b.build.total) value *= defenseFactor(b, u)
  u.hp -= value
  if (value >= 1) u.hit = 0.16
  // Bramble's thorn counter is resolved after damage so a direct hit can
  // still be answered on the same fixed step. Blocked or shielded hits return
  // above and never trigger b passive.
  if (attacker && direct && value > 0 && u.evolution?.id === 'bramble' && alive(u) && alive(attacker)) {
    const power = u.counterPower || brambleCounter
    u.counterPower = 0
    attacker.root = Math.max(attacker.root, brambleRoot)
    b.hurt(attacker, u.atk * power, 0)
    b.fx('ray', u.x, u.y, 0, undefined, attacker)
  }
  if (u.hp <= 0) {
    modifiers.invalidateNetwork()
    b.fx('down', u.x, u.y, 0)
  }
  return true
}

export function wallBlock(b: Battle, u: Unit, count: number) {
  if (u.tree || u.evolution?.id !== 'bastion' || !alive(u) || !Number.isInteger(count) || count <= 0) return
  const prior = u.wallBlocks
  u.wallBlocks = Math.min(bastionMaxBlocks, prior + count)
  if (count > 1)
    for (const ally of b.units) if (ally !== u && !ally.tree && alive(ally) && near(ally, u)) ally.shielded = true
  if (prior !== u.wallBlocks) b.fx('block', u.x, u.y, 0, `${u.wallBlocks} 层树甲`)
}

import { skillBonuses } from '../relics'
import { actBlade } from '../blade'
import { actBloom } from '../blooms'
import { actAura } from '../magnet'
import { actRabbit } from '../rabbit'
import { actLion } from '../lion'
import { actMine } from '../mine'
import { actHealer } from '../foam'
import { actionFactor, near } from '../powers'
import { chainLimit, magnetBoost, volleySize } from '../skills'
import { ultimateReady, actBell, actEvolution } from '../evolution'
import { poisonDps, scorchDps } from '../disaster'
import { guards, supplyBoosts } from '../content'
import { type Unit, type Enemy, STEP, distance, alive } from './model'
import type { Battle } from './engine'
import type { BattleModifiers } from './modifiers'

export function actGuards(b: Battle, modifiers: BattleModifiers, auraSources: Unit[]) {
  // Reuse one short list per step. A single magnet shouldn't make every
  // ally scan the whole formation. Recheck life at the point of use.
  auraSources.length = 0
  for (const u of b.units) if (u.id === 10 || u.id === 12 || u.id === 18) auraSources.push(u)
  for (const u of b.units) {
    act(b, modifiers, auraSources, u, STEP)
    if (b.finished) break
  }
}

function act(b: Battle, modifiers: BattleModifiers, auraSources: Unit[], u: Unit, dt: number) {
  if (!alive(u) || b.swallowed(u)) return
  const s = b.build.stacks,
    { role, el } = guards[u.id],
    tile = b.tile(Math.floor(u.x), u.y)
  u.hit -= dt
  u.action -= dt
  u.jam -= dt
  if (u.poison > 0 || u.scorch > 0) {
    b.damageUnit(u, poisonDps * Math.min(dt, u.poison) + scorchDps * Math.min(dt, u.scorch))
    u.poison = Math.max(0, u.poison - dt)
    u.scorch = Math.max(0, u.scorch - dt)
    if (!alive(u)) return
  }
  if (u.hp < u.max)
    b.heal(
      u,
      dt *
        ((!u.tree ? 3 * s.vitality + (b.build.traits.get(u.id) === 'verdant' ? 15 : 0) : 0) +
          (role === 'wall' ? 6 : 0) +
          (tile === 1 ? 18 + (b.bonuses.wellHeal ?? 0) : 0) +
          (b.level.weather === 2 ? 3 : 0))
    )
  const f = b.festival
  let aura = 1,
    warm = 0
  for (const a of auraSources)
    if (alive(a) && a !== u && near(a, u)) {
      if (a.id === 10) aura = Math.max(aura, 1 + magnetBoost(a.evolution?.id) / 100)
      if (a.id === 18) aura = Math.max(aura, a.evolution?.id === 'timefly' ? 1.35 : 1.2)
      if (a.id === 12) warm = Math.max(warm, a.evolution?.id === 'hearth' ? 8 : 4)
    }
  if (warm) b.heal(u, warm * dt)
  if (u.frozen > 1e-9) {
    u.frozen = Math.max(0, u.frozen - dt)
    return
  }
  if (f && u.id === 12 && b.time % 8 < dt) {
    b.energy += 8
    b.fx('gain', u.x, u.y, 2, '+8')
  }
  if (f) aura *= f.guardSpeed(u.y)
  if (b.fields.active.length && b.fields.covers('bio', u)) aura *= 1.2 + 0.25 * s.bio + (b.bonuses.bio ?? 0) / 100
  if (b.build.total) aura *= actionFactor(b, u)
  if (!u.tree && modifiers.supplies.active('rage')) aura *= 1 + supplyBoosts.rage.haste / 100
  u.timer -=
    dt *
    modifiers.siteMultiplier(b, u, 'haste') *
    b.terrain.speed(b, u) *
    (b.level.weather === 3 ? 0.88 : 1) *
    (tile === 3 ? 1.32 : 1) *
    aura *
    (u.jam > 0 ? 0.5 : 1)
  if (u.timer > 0) return
  const blind = f?.eclipse && !f.lane(u.y)
  // Resolve each evolved family before the base role switch. This keeps wall
  // routes out of the archer fallback and makes future routes fail loudly at
  // their own dispatch branch.
  if (u.evolution) {
    if ((u.evolution.id === 'wind' || u.evolution.id === 'moon') && !b.canShoot) return
    // Snapshot a charged round before the evolution increments its meter.
    // Projectile damage is copied into Shot and survives subsequent casts.
    const atk = u.atk
    if (b.bonuses.ultimate && ultimateReady(u.evolution))
      u.atk = skillBonuses(b.bonuses, { ultimateDamage: atk }).ultimateDamage
    actEvolution(b, u, u.evolution, !!blind)
    u.atk = atk
    return
  }
  if (u.id === 9) return actRabbit(b, u, !!blind)
  if (role === 'lotus' || role === 'iris') return actBloom(b, u, !!blind)
  if (role === 'blade') return actBlade(b, u)
  if (role === 'aura') return actAura(b, u)
  if (role === 'pierce') return actLion(b, u, !!blind)
  if (role === 'mine') return actMine(b, u)
  if (role === 'sun') return actBell(b, u)
  if (role === 'heal') return actHealer(b, u, !!blind)
  // Idle shooters usually have no target. Avoid allocating and sorting a
  // full target list on every tick unless the attack hits the entire group.
  const close = role === 'wall'
  let t: Enemy | undefined, targets: Enemy[] | undefined
  for (const e of b.enemies) {
    if (!alive(e) || e.hidden || e.x >= 9.55 || (blind && e.x - u.x > 3.5)) continue
    const dx = e.x - u.x,
      dy = Math.abs(e.y - u.y)
    if (close) {
      if (dy || Math.abs(dx) >= 0.95 + b.rangeBonus(u)) continue
    } else if (dx < -0.4 || dy > (role === 'bolt' ? 1 : 0) + b.rangeBonus(u)) continue
    if (!t || e.x < t.x) t = e
    if (close) (targets ??= []).push(e)
  }
  if (!t) return
  u.timer = u.cd
  u.casts++
  u.action = 0.3
  b.fx('cast', u.x, u.y, el)
  if (targets) {
    targets.sort((a, b) => a.x - b.x)
    for (const a of targets) {
      b.strike(u, a)
      b.fx('ray', u.x, u.y, el, undefined, a)
    }
  } else if (role === 'bolt') {
    const first = t
    const chain = [
      first,
      ...b.enemies
        .filter(a => a !== first && alive(a) && !a.hidden && distance(a, first) < 2.6 + s.jump)
        .slice(0, chainLimit(s) - 1),
    ]
    chain.forEach((a, i) => {
      const last = i ? chain[i - 1] : u
      b.fx('ray', last.x, last.y, el, undefined, a)
      b.strike(u, a, u.atk * (1 - i * 0.16))
    })
  } else {
    for (let i = 0; i < (role === 'bow' && u.casts % 3 === 0 ? volleySize(s) : 1); i++) b.shoot(u, t, u.atk, i)
  }
}

import { passiveMultiplier } from '../advancement'
import { skillBonuses } from '../relics'
import { windBlast } from '../rabbit'
import { advanceCrescent } from '../blooms'
import { mineBlast } from '../mine'
import { rangedImpact } from '../ranged'
import { attackFactor, near } from '../powers'
import { fireRadius, frostDuration, drainHeal, lanceShred, relayMultiplier } from '../skills'
import { bindArrow } from '../evolution'
import type { Reaction } from '../reactions'
import { counters, markedHitFactor, guards, isBoardCell, monsterFor, react, supplyBoosts } from '../content'
import { pursuitMultiplier } from '../levels'
import { type Unit, type Enemy, type StrikeImpact, STEP, distance, alive } from './model'
import type { Battle } from './engine'
import type { BattleModifiers } from './modifiers'

function arc(b: Battle, origin: Enemy, damage: number, el: number, limit: number, boundary?: number, decay = 0.82) {
  const visited = [origin]
  for (let i = 0; i < limit; i++) {
    const from = visited[i]
    let target: Enemy | undefined,
      nearest = 2.65
    for (let j = 0; j < (boundary ?? b.enemies.length); j++) {
      const e = b.enemies[j]
      if (!alive(e) || e.hidden || visited.includes(e)) continue
      const d = distance(from, e)
      if (d < nearest) {
        nearest = d
        target = e
      }
    }
    if (!target) break
    visited.push(target)
    b.fx('ray', from.x, from.y, el, undefined, target)
    b.hurt(target, damage * Math.pow(decay, i), el)
  }
}

function resonate(b: Battle, u: Unit, e: Enemy, id: Reaction, damage: number, boundary?: number) {
  if (id === 'life') e.root = Math.max(e.root, 1.6)
  if (id === 'current') arc(b, e, damage * 0.8, 4, 3 + 2 * b.build.stacks.current, boundary)
  b.fields.trigger(b, id, u, e)
}

// A support cast consumes compatible marks without leaving a second
// mark behind. Do not overwrite an existing unrelated element.
export function bellMark(b: Battle, u: Unit, e: Enemy) {
  const el = guards[u.id].el,
    combo = react(e.mark, el)
  const fresh = e.mark < 0,
    consumed = combo === 'life' || combo === 'current'
  if (consumed) {
    if (combo === 'life') b.hurt(e, 24, 0)
    resonate(b, u, e, combo, 24)
    e.mark = -1
    e.markTime = 0
    e.repeats = 0
  } else if (fresh) {
    e.mark = el
    e.markTime = b.markDuration
  }
  if (consumed || fresh || u.evolution) b.fx('ray', u.x, u.y, el, undefined, e)
  return consumed
}

export function resolveStrike(
  b: Battle,
  modifiers: BattleModifiers,
  u: Unit,
  e: Enemy,
  damage: number,
  pierce: boolean,
  impact?: StrikeImpact
) {
  if (!alive(e)) return
  const g = guards[u.id],
    el = g.el,
    m = monsterFor(e.id),
    tile = b.tile(Math.floor(u.x), u.y)
  const ignite = impact?.ignite ?? 0,
    splashLimit = impact?.splashLimit
  const impactCount = b.enemies.length
  const mul = counters(el, m.el, b.disaster.theme.weak),
    s = b.build.stacks
  if (!u.tree && mul > 1 && modifiers.supplies.active('element')) damage *= 1 + supplyBoosts.element.damage / 100
  const piercing =
    pierce || g.role === 'pierce' || (!!s.ruins && b.terrain.stoneAt(Math.floor(u.x), u.y)?.kind === 'ruins')
  // Matching the enemy's own element costs a quarter of the wave resistance
  // even on first contact. Repeating the previous mark is a separate penalty.
  // Apply both once, before deriving splash or chains from the initiating hit.
  const resistance = b.repeatResistance
  const combo = react(e.mark, el)
  e.repeats = e.mark === el ? e.repeats + 1 : 0
  if (el === m.el) damage *= 1 - resistance * 0.25
  damage *= combo ? 1 + resistance * 0.5 : markedHitFactor(e.repeats, resistance)
  if (!u.tree && modifiers.guardStats[u.id].passive.unlocked)
    damage *= passiveMultiplier(modifiers.guardStats[u.id].passive, e, m.rank, distance(u, e))
  damage *=
    modifiers.siteMultiplier(b, u, 'attack') *
    mul *
    (b.level.mod === 5 && mul > 1 ? 1.5 : 1) *
    (tile === 4 ? 1.45 : 1) *
    attackFactor(b, u, e, tile, mul) *
    (b.level.weather === 1 && el === 1 ? 1.4 : 1)
  const f = b.festival
  if (f?.kind === 'moonphase') {
    if (f.lane(u.y)) damage *= 1.45
    if (f.fullMoon && u.id === 14) damage *= 1.35
  }
  if (u.id === 13 && f?.kind === 'river' && f.lane(u.y)) e.x = Math.min(9.6, e.x + 0.5)
  if (b.canPursue(u)) damage *= pursuitMultiplier(b.level)
  if (u.id === 17) {
    const prism = impact?.wind?.id === 'prismJet'
    const burst = prism && impact.wind?.burst
    arc(b, e, damage * 0.65, el, burst ? 4 : prism ? 2 : 1, impactCount, burst ? 1 : 0.82)
  }
  let harvest = 0
  for (const a of b.units) {
    if (a.id === 19 && a !== u && alive(a) && near(a, u)) {
      harvest = Math.max(harvest, a.evolution?.id === 'granary' ? 0.15 : 0.1)
    }
  }
  damage *= 1 + harvest * (f?.ripe ? 2 : 1)
  if (combo === 'relay') damage *= relayMultiplier(s)
  if (s.thunder && el === 4) arc(b, e, damage * 0.45, el, 2, splashLimit)
  if (s.winter && el === 3 && e.slow > 0) e.root = Math.max(e.root, 1.5)
  // A core can kill a splitter before the blast. Its new children were
  // never in b detonation, even when the core killed the main target.
  const victims = g.role === 'mine' ? b.enemies.slice() : undefined
  if (s.inferno && e.burn > 0) {
    for (const a of b.enemies.slice(0, g.role === 'wind' ? impactCount : splashLimit))
      if (distance(a, e) <= 1) b.hurt(a, 26, 2)
    b.fx('boom', e.x, e.y, 2)
  }
  if ((s.eclipse || s.aurora) && e.mark >= 0) b.hurt(e, damage * 0.35 * s.eclipse + 30 * s.aurora, 4, true)
  if (s.lance && g.role === 'pierce') e.shield = Math.max(0, e.shield - lanceShred(s))
  if (victims) mineBlast(b, u, e, victims, damage, combo === 'shock')
  else if (g.role === 'wind') windBlast(b, u, e, damage, combo === 'shock', impactCount, impact?.wind)
  else if (combo === 'shock' || g.role === 'fire') {
    const area = (g.role === 'fire' ? fireRadius(s) : 1.48) + (combo === 'shock' ? 0.37 : 0) + (ignite === 6 ? 0.7 : 0)
    for (const a of b.enemies.slice(0, splashLimit)) {
      if (!alive(a) || distance(a, e) > area) continue
      if (combo === 'shock') a.shield *= s.shatter ? 0 : 0.5
      if (ignite && a !== e) a.burn = Math.max(a.burn, ignite)
      if (a !== e) b.hurt(a, damage * (combo === 'shock' ? 0.95 : 0.62), el)
    }
    b.fx('boom', e.x, e.y, el)
  }
  if (combo === 'relay' || combo === 'shock') b.fx('gain', e.x, e.y, el, combo === 'relay' ? '接力' : '震爆')
  if (g.role === 'fire') e.burn = Math.max(e.burn, ignite || 3)
  if (g.role === 'ice') {
    if (e.slow > 0 && u.casts % 3 === 0) e.root = Math.max(e.root, 1)
    e.slow = Math.max(e.slow, frostDuration(s))
  }
  if (g.role === 'blade') b.heal(u, drainHeal(s))
  e.mark = el
  e.markTime = b.markDuration
  b.hurt(e, damage, el, piercing, e.focus)
  if (f?.kind === 'ice') f.shatter(b, e)
  if (combo && combo !== 'shock' && combo !== 'relay') resonate(b, u, e, combo, damage, splashLimit)
  b.terrain.strike(b, u, e)
}

export function castMeteor(b: Battle, col: number, row: number) {
  if (!b.active) return '开战后可释放星雨'
  if (!b.terrain.meteorAllowed) return '本关禁用星雨'
  if (!isBoardCell(col, row)) return '请在草甸内选择星雨中心'
  if (b.starCD > 0) return '星雨尚在冷却'
  const s = b.build.stacks
  const skill = skillBonuses(b.bonuses, {
    meteorCooldown: (b.level.mod === 11 ? 10 : 20) - 3 * s.orbit + 6 * s.lunar,
    meteorDamage: 300 + b.wave * 12 + 140 * s.starfall + 400 * s.lunar,
    meteorRoot: 1.6 + 1.5 * s.prison,
  })
  b.starCD = skill.meteorCooldown
  b.energy += 40 * s.casting + skill.meteorDew
  b.terrain.seal(col, row)
  b.fx('rain', col + 0.5, row, 2)
  for (const e of b.enemies.slice())
    if (Math.abs(e.y - row) <= 1 && Math.abs(e.x - col - 0.5) <= skill.meteorWidth) {
      e.root = Math.max(e.root, skill.meteorRoot)
      b.hurt(e, skill.meteorDamage, 2, true, e.focus ?? e.encounter?.warning?.partId)
    }
  return ''
}

export function advanceShots(b: Battle) {
  for (let i = b.shots.length - 1; i >= 0; i--) {
    const s = b.shots[i]
    const travel = s.speed * STEP * (b.festival?.kind === 'river' && b.festival.lane(s.from.y) ? 2.4 : 1)
    if (s.crescent) {
      if (advanceCrescent(b, s, s.crescent, travel)) b.shots.splice(i, 1)
      continue
    }
    const d = distance(s, s.to)
    if (!alive(s.to) || d <= travel) {
      if (alive(s.to)) {
        // A shot keeps the impact effect it had when fired.
        if (s.flight) rangedImpact(b, s.from, s.to, s.atk, s.flight)
        else b.strike(s.from, s.to, s.atk)
        if (s.binding) bindArrow(b, s.to, s.atk, s.binding === 'bloom')
      }
      b.shots.splice(i, 1)
    } else {
      s.x += ((s.to.x - s.x) / d) * travel
      s.y += ((s.to.y - s.y) / d) * travel
    }
  }
}

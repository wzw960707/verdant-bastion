import { BossEncounter, bossForm } from '../bosses'
import { near } from '../powers'
import { reflectRate, thornReflect } from '../skills'
import { guards, mobId, monsterFor } from '../content'
import { festivalArmorPerWave } from '../festival'
import { eliteAttackFactor, waveScale } from '../levels'
import { type Unit, type Enemy, distance, alive } from './model'
import type { Battle } from './engine'
import type { BattleModifiers } from './modifiers'
import { tickBoss } from './encounters'

export function spawnEnemy(b: Battle, id: number, y: number, x: number, child: boolean, parent?: Enemy) {
  const m = monsterFor(id)
  const rush = b.level.mode === 'rush'
  const factor = b.level.scale * waveScale(b.level, b.wave) * (b.level.mod === 4 ? 1.2 : 1)
  const attackMultiplier = (rush ? 1.4 : (b.challenge?.attack ?? 1)) * (m.rank >= 2 ? eliteAttackFactor(b.level, b.wave) : 1)
  const max = Math.round(m.hp * factor * (child ? 0.45 : 1))
  const e: Enemy = {
    uid: ++b.nextId,
    id,
    y,
    x,
    hp: max,
    max,
    hit: 0,
    action: 0,
    timer: 0.5,
    attack: m.atk * Math.sqrt(factor) * attackMultiplier * (child ? 0.55 : 1),
    armor: b.festival && b.level.mode === 'endless' ? b.wave * festivalArmorPerWave : 0,
    speed: m.speed * (b.level.mod === 1 ? 1.16 : 1) * (1 + 0.18 * b.build.stacks.rush),
    age: 0,
    shield: b.level.mod === 2 || m.rank === 2 ? 0.23 * max : 0,
    slow: 0,
    root: 0,
    burn: 0,
    mark: -1,
    markTime: 0,
    repeats: 0,
    shifted: false,
    stage: 0,
    skill: 3,
    child,
    hidden:
      m.family === 10 ||
      (m.family === 16 &&
        ['disguise', 'river', 'starpath'].includes(m.eventRole ?? '') &&
        x > 5 &&
        !b.festival?.lane(y)),
  }
  if (b.world && m.boss) {
    e.encounter = new BossEncounter(bossForm(id), factor, rush)
    e.max = e.hp = e.encounter.max
    e.shield = e.encounter.shield = b.level.mod === 2 ? 0.23 * e.max : 0
    e.attack = e.encounter.attack * Math.sqrt(factor) * attackMultiplier
    e.speed = e.encounter.speed * (b.level.mod === 1 ? 1.16 : 1) * (1 + 0.18 * b.build.stacks.rush)
  }
  b.world?.register(e, parent)
  b.enemies.push(e)
  b.seen.add(id)
  return e
}

const defenseLine = -0.05

function breach(b: Battle, e: Enemy) {
  const m = monsterFor(e.id)
  e.hp = 0
  b.fx('block', 0, e.y, m.el)
  if (b.ward[e.y]) b.ward[e.y] = false
  else {
    b.hp = Math.max(0, b.hp - (m.boss ? 3 : 1))
    b.escaped++
  }
  if (e.encounter) {
    b.hp = 0
    b.reason = '首领突破了防线'
  }
  b.checkDefeat()
}

export function advanceEnemy(b: Battle, modifiers: BattleModifiers, random: () => number, e: Enemy, dt: number) {
  if (!alive(e)) return
  // An enemy already across the line cannot be held there by a stun.
  if (e.x <= defenseLine) return breach(b, e)
  const m = monsterFor(e.id),
    f = m.family
  e.age += dt
  e.hit -= dt
  e.action -= dt
  e.slow -= dt
  e.burn -= dt
  e.markTime -= dt
  e.root -= dt
  if (e.mark >= 0 && e.markTime < 0) {
    e.mark = -1
    e.repeats = 0
  }
  b.terrain.cross(b, e, dt)
  if (b.finished) return
  if (e.burn > 0) b.hurt(e, (10 + 12 * b.build.stacks.burn) * dt, 2)
  if (b.tile(Math.floor(e.x), e.y) === 5) b.hurt(e, dt * (24 + (b.bonuses.thornDamage ?? 0)), 0)
  if (b.level.mod === 9) b.heal(e, dt * 2)
  if (!alive(e)) return
  if (e.encounter) {
    tickBoss(b, modifiers, e, e.encounter, dt)
    if (!alive(e)) return
  } else if (m.boss && e.stage < 2 && e.hp / e.max <= 0.68 - e.stage * 0.34) {
    e.stage++
    e.speed *= 1.12
    e.attack *= 1.2
    b.notify(m.name + ' · 阶段 ' + (e.stage + 1))
    b.fx('warning', e.x, e.y, m.el)
    const event = b.event
    for (const y of [1, 3])
      b.spawn(event ? event.enemyIds[e.stage - 1] : mobId((f + e.stage) % 16, m.el), y, Math.min(9.5, e.x + 1.25), true)
    if (b.festival) b.festival.onStage(b, e)
    else
      switch (f % 4) {
        case 0:
          e.shield += e.max * 0.16
          break
        case 1:
          for (const a of b.units) {
            b.damageUnit(a, 30)
            if (b.finished) return
          }
          break
        case 2:
          e.speed *= 1.35
          break
        case 3:
          for (const a of b.units) a.jam = 3
          break
      }
  }
  if (e.root > 0 || (b.festival?.kind === 'ice' && b.festival.frozenFor(e))) return
  e.timer -= dt
  e.skill -= dt
  if (e.hidden && !e.encounter && e.x <= 4.9) e.hidden = false
  if (!b.world && f === 8 && e.x < 5.7 && !e.shifted) {
    e.shifted = true
    e.y += e.y === 4 || (e.y > 0 && random() < 0.5) ? -1 : 1
  }
  if (e.skill <= 0) {
    e.skill = 5
    if (f === 9 || f === 13)
      for (const a of b.enemies)
        if (distance(e, a) < 2) {
          if (f === 9) b.heal(a, 35)
          else a.shield = Math.max(a.shield, 35)
        }
    // Bound each caller's living retinue. Slowing a summoner should not
    // generate an entire extra wave at a single point in the lane.
    if (f === 11 && b.enemies.length < 70 && b.enemies.filter(a => a.summoner === e.uid && alive(a)).length < 3)
      b.spawn(mobId(0, m.el), e.y, e.x + 0.32, true, e).summoner = e.uid
    if (f === 15) for (const a of b.units) if (distance(e, a) < 2.8) a.jam = 3.5
  }
  const mechanic = m.eventRole
  if (mechanic === 'ice' && !m.boss && e.x <= 6 && !e.shifted && !b.festival?.lane(e.y)) {
    e.shifted = true
    e.speed *= 1.18
    if (!b.units.some(u => alive(u) && u.y === e.y && u.x <= e.x && e.x - u.x < 1.5)) e.x -= 1
  }
  const reach = f === 5 ? 2.8 : f === 4 ? 2.3 : mechanic === 'ice' ? 0.72 : 0.64
  // Ranged attackers meet the front of the line first, even when the
  // tank was deployed after the shooter. Melee reach spans only one cell.
  let target: Unit | undefined
  if (f !== 3 && !e.hidden)
    for (const a of b.units) {
      if (a.y !== e.y || !alive(a) || e.x - a.x < -0.23 || e.x - a.x > reach || b.swallowed(a)) continue
      if (!target || a.x > target.x) target = a
      if (reach < 1) break
    }
  if (target && f === 12 && !e.shifted) {
    e.shifted = true
    if (b.world) b.world.move(e, 1.2)
    else e.x -= 1.2
  } else if (target) {
    if (e.timer <= 0) {
      e.timer = f === 5 ? 2 : 1
      e.action = 0.3
      const hit = b.damageUnit(target, e.attack, e)
      b.fx('ray', e.x, e.y, m.el, undefined, target)
      if (!hit || b.finished) return
      if (target.id === 2) b.hurt(e, e.attack * reflectRate(target.tree ? undefined : b.build.stacks), 0)
      else if (b.build.stacks.wall && guards[target.id].role === 'wall') b.hurt(e, e.attack * thornReflect, 0)
      if (f === 7 || (mechanic === 'river' && m.rank === 2 && !b.festival?.lane(e.y))) target.poison = 3
      if (f === 14) b.heal(e, e.attack * 0.65)
      if (f === 5)
        for (const a of b.units) {
          if (a !== target && near(a, target)) b.damageUnit(a, e.attack * 0.55, e, false)
          if (b.finished) return
        }
    }
  } else {
    const distance =
      dt *
      e.speed *
      (e.encounter?.stride ?? 1) *
      (e.slow > 0 ? 0.52 : 1) *
      (b.dark ? 1.12 : 1) *
      (b.level.weather === 3 ? 0.88 : 1) *
      (f === 1 && e.age % 4 < 1 ? 1.65 : 1)
    if (b.world) b.world.move(e, distance)
    else e.x -= distance
  }
  if (e.x <= defenseLine) breach(b, e)
  else b.world?.checkProtection(b, e)
}

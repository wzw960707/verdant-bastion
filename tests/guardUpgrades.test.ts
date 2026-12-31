import { describe, expect, test } from 'vitest'
import { Battle, STEP, type Unit } from '../src/game/battle'
import { guardUpgradeCost } from '../src/game/battle/upgrades'
import { bossId, guards, irisId, lotusId } from '../src/game/content'
import { type EvolutionId } from '../src/game/evolution'
import { campaign, makeWorldLevel } from '../src/game/levels'
import { fresh } from '../src/game/profile'
import { specialChallenges } from '../src/game/worlds'
import { fullSquad } from './battleActions'

function field(id: number, evolution?: EvolutionId) {
  const p = fullSquad()
  if (!p.team.includes(id)) {
    p.team[5] = id
    p.levels[id] = 1
  }
  const b = new Battle({ ...campaign[1], terrain: 0, tiles: [], goal: 0, mod: 0, waves: [[], []] }, p)
  b.energy = 3000
  expect(b.deploy(id, 1, 2)).toBe('')
  const u = b.at(1, 2)!
  if (evolution) expect(b.evolve(u, evolution)).toBe('')
  b.start()
  return { b, u }
}

function upgrade(b: Battle, u: Unit, times = 1) {
  for (let i = 0; i < times; i++) expect(b.upgradeGuard(u)).toBe('')
}

describe('individual battle levels', () => {
  test('prices increase beyond the old wallet limit and exact funds can buy every level during a wave', () => {
    expect([1, 2, 3, 4, 10, 20].map(guardUpgradeCost)).toEqual([35, 48, 67, 92, 368, 1308])
    const b = new Battle(campaign[0], fresh()), u = b.at(1, 0)!
    const { atk, max } = u
    b.start()
    let total = 0, previous = 0
    for (let level = 1; level <= 200; level++) {
      const { cost } = b.guardUpgradeQuote(u)
      expect(cost).toBeGreaterThan(previous)
      expect(cost).toBeLessThanOrEqual(b.maxEnergy)
      b.energy = cost - 0.1
      expect(b.upgradeGuard(u)).toContain('还需 1')
      expect([u.battleLevel, u.upgradePaid, b.energy]).toEqual([level, total, cost - 0.1])
      b.advance(STEP)
      expect(b.energy).toBeGreaterThanOrEqual(cost)
      expect(b.guardUpgradeQuote(u)).toEqual({ cost, reason: '' })
      b.energy = cost
      upgrade(b, u)
      total += cost
      previous = cost
      expect([u.battleLevel, u.upgradePaid, b.energy]).toEqual([level + 1, total, 0])
      expect(u.atk).toBeCloseTo(atk * (1 + level * 0.15))
      expect(u.max).toBe(Math.round(max * (1 + level * 0.12)))
      expect(b.rangeBonus(u)).toBeCloseTo(level / 5)
    }
    expect(previous).toBeGreaterThan(9999)
    expect(b.active).toBe(true)
  })

  test('retains wounds, cooldowns and evolution charge without changing siblings or permanent levels', () => {
    const p = fullSquad()
    p.levels[0] = 10
    p.talents[0] = 1
    const before = structuredClone(p)
    const b = new Battle(campaign[0], p), u = b.at(1, 0)!, sibling = b.at(1, 4)!
    const { atk, max } = u
    b.energy = 2500.5
    upgrade(b, u)
    expect(b.evolve(u, 'wind')).toBe('')
    b.start()
    u.evolution!.rounds = 3
    u.timer = 0.812
    b.damageUnit(u, 102)
    expect(u.max - u.hp).toBeCloseTo(100)
    upgrade(b, u, 10)
    expect(u).toMatchObject({ battleLevel: 12, timer: 0.812, evolution: { id: 'wind', rounds: 3 } })
    expect(u.atk).toBeCloseTo(atk * 2.65)
    expect(u.max - u.hp).toBeCloseTo(100)
    b.damageUnit(u, 122)
    expect(u.max - u.hp).toBeCloseTo(200)
    expect(sibling).toMatchObject({ atk, max, battleLevel: 1, bonusRange: 0 })
    expect(p).toEqual(before)
    expect(new Battle(campaign[0], p).at(1, 0)).toMatchObject({ atk, max, battleLevel: 1 })
  })

  test('an in-flight shot keeps its damage while the guard levels up and moves to the next wave', () => {
    const { b, u } = field(0)
    const e = b.spawn(0, 2, 7)
    u.timer = 0
    b.advance(STEP)
    const damage = u.atk
    expect(b.shots[0].atk).toBe(damage)
    upgrade(b, u)
    expect(b.shots[0].atk).toBe(damage)
    expect(u.atk).toBeGreaterThan(damage)
    b.hurt(e, e.hp + 1, 0, true)
    b.advance(STEP)
    expect(b.drafting).toBe(true)
    expect(b.upgradeGuard(u)).toContain('无法升级')
    expect(b.chooseBoon(b.automaticBoon!)).toBe(true)
    upgrade(b, u)
    b.nextWave()
    expect(b.wave).toBe(1)
    expect(b.at(1, 2)).toMatchObject({ battleLevel: 3, upgradePaid: 83 })
  })

  test('recycling refunds the combined investment once and leaves replacement guards at level one', () => {
    const b = new Battle(campaign[0], fresh()), starter = b.at(1, 0)!
    b.energy = 600.25
    upgrade(b, starter, 2)
    expect(b.evolve(starter, 'wind')).toBe('')
    expect(b.refund(starter)).toBe(83 + b.evolutionCost('wind'))
    expect(b.recycle(1, 0)).toBe('')
    expect([b.energy, b.placed, b.evolved]).toEqual([600.25, 0, 0])
    expect(b.deploy(0, 1, 0)).toBe('')
    const replacement = b.at(1, 0)!
    expect(replacement).toMatchObject({ battleLevel: 1, upgradePaid: 0 })
    expect(b.upgradeGuard(starter)).toContain('在场')
    b.start()
    upgrade(b, replacement)
    const refund = Math.floor((replacement.paid + 35) * b.combatRefund / 100)
    expect(b.refund(replacement)).toBe(refund)
    expect(b.recycle(1, 0)).toBe('')
    expect(b.energy).toBe(600.25 - replacement.paid - 35 + refund)
  })

  test('blocks invalid targets and inactive battles without spending', () => {
    const b = new Battle({ ...campaign[1], goal: 2, tiles: [], terrain: 0 }, fresh())
    expect(b.deploy(0, 0, 0)).toBe('')
    const tree = b.at(2, 2)!, u = b.at(0, 0)!, energy = b.energy
    expect(b.upgradeGuard(tree)).toContain('古树')
    expect(b.upgradeGuard({ ...u })).toContain('在场')
    u.hp = 0
    expect(b.upgradeGuard(u)).toContain('在场')
    u.hp = u.max
    for (const phase of ['pause', 'draft', 'won', 'lost'] as const) {
      b.phase = phase
      expect(b.upgradeGuard(u)).toContain('无法升级')
    }
    expect([b.energy, u.battleLevel, tree.battleLevel]).toEqual([energy, 1, 1])
  })

  test('counts upgrades against cumulative world spending even after a refund', () => {
    const i = specialChallenges.findIndex(s => s.objective.kind === 'resources')
    const b = new Battle(makeWorldLevel('special', i), fresh())
    const world = b.world!, goal = world.stage.objective
    if (goal.kind !== 'resources') throw Error('Expected a resource challenge')
    expect(b.deploy(0, 0, 0)).toBe('')
    expect(b.deploy(0, 0, 1)).toBe('')
    world.spent = goal.limit - 35
    const u = b.at(0, 0)!
    upgrade(b, u)
    expect(world.spent).toBe(goal.limit)
    expect(b.recycle(0, 0)).toBe('')
    const other = b.at(0, 1)!, energy = b.energy
    expect(b.guardUpgradeQuote(other).reason).toContain('累计灵露上限')
    expect(b.upgradeGuard(other)).toContain('累计灵露上限')
    expect([b.energy, world.spent, other.battleLevel]).toEqual([energy, goal.limit, 1])
  })

  test('a swallowed guard cannot buy an upgrade until released', () => {
    const b = new Battle(makeWorldLevel('story', 1), fresh())
    expect(b.deploy(0, 0, 0)).toBe('')
    const u = b.at(0, 0)!, boss = b.spawn(bossId(5, 0), 2)
    b.start()
    b.advance(4)
    const energy = b.energy
    expect(b.upgradeGuard(u)).toContain('吞噬')
    expect(b.energy).toBe(energy)
    b.hurt(boss, 10000, 0, true, 'maw')
    upgrade(b, u)
  })
})

describe('upgrade reach in live combat', () => {
  const ranged: [number, EvolutionId?, number?][] = [
    [0], [0, 'moon'], [0, 'wind', 2], [3, 'blaze'], [4], [5, undefined, 2],
    [6], [8], [9], [17], [lotusId, 'veil', 2], [irisId],
  ]
  test.each(ranged)('guard %i with path %s gains another lane after five upgrades', (id, path, distance = 1) => {
    const { b, u } = field(id, path)
    const e = b.spawn(0, u.y + distance, 4)
    e.speed = 0
    u.timer = 0
    upgrade(b, u, 4)
    b.advance(STEP)
    expect(u.casts).toBe(0)
    upgrade(b, u)
    b.advance(STEP)
    expect(u.casts).toBe(1)
    b.advance(0.7)
    expect(e.hp).toBeLessThan(e.max)
  })

  test.each([2, 7, 10, 11, 16])('guard %i extends melee contact immediately', id => {
    const { b, u } = field(id)
    const e = b.spawn(0, u.y, u.x + (id === 7 || guards[id].role === 'wall' ? 1 : 1.2))
    e.speed = 0
    u.timer = 0
    b.advance(STEP)
    expect(u.casts).toBe(0)
    upgrade(b, u)
    b.advance(STEP)
    expect(e.hp).toBeLessThan(e.max)
  })

  test('a zero-attack bell extends its healing range without gaining attack', () => {
    const { b, u } = field(1)
    expect(b.deploy(0, 1, 4)).toBe('')
    const ally = b.at(1, 4)!
    b.spawn(0, 3, 8)
    b.damageUnit(ally, 50)
    const hp = ally.hp
    upgrade(b, u, 5)
    u.timer = 0
    b.advance(STEP)
    expect(ally.hp).toBeGreaterThan(hp)
    expect(u.atk).toBe(0)
  })
})

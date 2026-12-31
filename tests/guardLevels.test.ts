import { describe, expect, test } from 'vitest'
import { MAX_ADVANCEMENT } from '../src/game/advancement'
import { Battle } from '../src/game/battle'
import { guards } from '../src/game/content'
import { campaign } from '../src/game/levels'
import { fresh, itemLimit, previewUpgrade, stats, upgrade, upgradeCost } from '../src/game/profile'
import { trainingGoal } from '../src/game/training'

describe('守卫殿堂永久等级', () => {
  test('从 1 级到 15 级只花金币，15 级起只花晶石，过期报价不能扣款', () => {
    const p = fresh()
    p.coins = 7350
    p.gems = 11
    for (let level = 1; level < 15; level++) {
      const coins = p.coins
      expect(previewUpgrade(p, 0)).toMatchObject({ currency: 'coins', cost: 70 * level, canUpgrade: true })
      expect(upgrade(p, 0, level)).toBe(true)
      expect([p.levels[0], p.coins, p.gems]).toEqual([level + 1, coins - 70 * level, 11])
    }
    expect(previewUpgrade(p, 0)).toMatchObject({ currency: 'gems', cost: 5, nextLevel: 16, canUpgrade: true })
    expect(upgrade(p, 0, 14)).toBe(false)
    expect([p.levels[0], p.coins, p.gems]).toEqual([15, 0, 11])
    expect(upgrade(p, 0, 15)).toBe(true)
    expect([p.levels[0], p.coins, p.gems]).toEqual([16, 0, 6])
    expect(upgrade(p, 0, 16)).toBe(true)
    expect([p.levels[0], p.coins, p.gems]).toEqual([17, 0, 0])
    p.coins = 99999
    expect(previewUpgrade(p, 0)).toMatchObject({ cost: 7, missing: 7, canUpgrade: false })
    expect(upgrade(p, 0)).toBe(false)
    expect([p.levels[0], p.coins, p.gems]).toEqual([17, 99999, 0])
  })

  test('余额或等级无效时不修改存档，活动守卫仍需首通', () => {
    const p = fresh()
    const before = structuredClone(p)
    for (const id of [-1, 0.5, NaN, guards.length, 12]) expect(upgrade(p, id)).toBe(false)
    expect(p).toEqual(before)
    for (const level of [-1, NaN, Infinity, 1.5, Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER + 1]) {
      p.levels[0] = level
      expect(previewUpgrade(p, 0)).toBeNull()
      expect(upgrade(p, 0)).toBe(false)
    }
    for (const level of [0, 14, 15, 31]) {
      p.levels[0] = level
      for (const stock of [upgradeCost(level) - 1, -1, NaN, Infinity, 1000.5, itemLimit + 1]) {
        p.coins = level < 15 ? stock : itemLimit
        p.gems = level < 15 ? itemLimit : stock
        const snapshot = structuredClone(p)
        expect(previewUpgrade(p, 0)?.canUpgrade).toBe(false)
        expect(upgrade(p, 0)).toBe(false)
        expect(p).toEqual(snapshot)
      }
    }
  })

  test('晶石报价平滑递增，极高等级的单次费用仍可存入钱包', () => {
    const p = fresh()
    for (let level = 15; level < 1000; level++) {
      const cost = upgradeCost(level)
      expect(Number.isSafeInteger(cost)).toBe(true)
      expect([0, 1]).toContain(upgradeCost(level + 1) - cost)
      if (level < 100) expect(cost).toBe(5 + level - 15)
    }
    p.levels[0] = Number.MAX_SAFE_INTEGER - 1
    p.gems = upgradeCost(p.levels[0])
    expect(p.gems).toBeGreaterThan(upgradeCost(1000))
    expect(p.gems).toBeLessThanOrEqual(itemLimit)
    expect(upgrade(p, 0)).toBe(true)
    expect(p.levels[0]).toBe(Number.MAX_SAFE_INTEGER)
    expect(p.gems).toBe(0)
  })

  test('沿用金币阶段的基础成长，晶石阶段在满阶、天赋、基地和秘宝叠加后仍受控', () => {
    const p = fresh()
    for (const level of [1, 10, 11, 14, 15]) {
      p.levels[0] = level
      expect(stats(p, 0)).toMatchObject({
        hp: Math.round(150 * (1 + (level - 1) * .085)),
        atk: Math.round(15 * (1 + (level - 1) * .075)),
      })
    }
    p.baseLevels = { ...p.baseLevels, hall: 5, training: 5 }
    guards.forEach((g, id) => {
      p.advancementRanks[id] = MAX_ADVANCEMENT
      p.talents[id] = id % 2 ? 2 : 1
      p.equipment[id] = id % 2 ? 2 : 0
      const at = (level: number) => stats(p, id, undefined, MAX_ADVANCEMENT, level)
      const base = at(15), first = at(16), second = at(17), late = at(1000), extreme = at(Number.MAX_SAFE_INTEGER)
      for (const key of ['hp', 'atk'] as const) {
        if (!g[key]) {
          expect(extreme[key]).toBe(0)
          continue
        }
        expect(first[key]).toBeGreaterThan(base[key])
        expect(first[key]).toBeLessThan(base[key] * 1.004)
        expect(second[key] - first[key]).toBeLessThan(first[key] - base[key])
        expect(late[key]).toBeGreaterThan(second[key])
        expect(extreme[key]).toBeGreaterThan(late[key])
        expect(extreme[key]).toBeLessThanOrEqual(base[key] * 1.15)
      }
      expect(extreme).toEqual({ ...base, hp: extreme.hp, atk: extreme.atk })
    })
  })

  test('预览和部署保留微幅成长，战斗内升级不改变永久等级', () => {
    const p = fresh()
    p.levels[0] = 15
    const before = structuredClone(p)
    const next = stats(p, 0, undefined, undefined, previewUpgrade(p, 0)!.nextLevel)
    expect(p).toEqual(before)
    expect(upgrade(p, 0)).toBe(true)
    expect(stats(p, 0)).toEqual(next)
    const battle = new Battle(campaign[0], p)
    const unit = battle.at(1, 0)!
    expect(unit).toMatchObject({ battleLevel: 1, max: next.hp, atk: next.atk })
    expect(battle.upgradeGuard(unit)).toBe('')
    expect(unit.atk).toBeCloseTo(next.atk * 1.15)
    expect(p.levels[0]).toBe(16)
  })

  test('培养指引先完成金币升级和进阶，再给最低等级的守卫推荐晶石升级', () => {
    const p = fresh()
    p.levels[0] = 14
    p.levels[1] = 15
    p.talents[0] = p.talents[1] = 1
    p.advancementRanks[0] = p.advancementRanks[1] = MAX_ADVANCEMENT - 1
    p.coins = 980
    expect(trainingGoal(p)).toMatchObject({ id: 0, tab: 0, detail: '980 金币 · 提高基础属性' })
    expect(upgrade(p, 0)).toBe(true)
    expect(trainingGoal(p)).toMatchObject({ id: 0, tab: 3 })
    p.advancementRanks[0] = p.advancementRanks[1] = MAX_ADVANCEMENT
    p.gems = 4
    expect(trainingGoal(p)).toMatchObject({ id: 0, tab: 0, title: '芽弓手升至 16 级', detail: '还缺 1 晶石' })
    p.gems = 5
    expect(trainingGoal(p)?.detail).toContain('5 晶石')
    expect(upgrade(p, 0)).toBe(true)
    expect(trainingGoal(p)).toMatchObject({ id: 1, tab: 0, detail: '还缺 5 晶石' })
  })
})

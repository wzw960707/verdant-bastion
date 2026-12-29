import { strict as assert } from 'node:assert'
import { describe, test } from '@vitest/runner'
import { guards, relics as legacyRelics } from '../src/game/content'
import { recipes } from '../src/game/reactions'
import {
  applyGuardBonuses, applyResourceBonuses, buyRelic, calculateRelicBonuses, combineBonuses,
  createRelicState, describeBonuses, energyNetwork, equipRelic, growthTime, reactionBonuses,
  readRelicState, relicById, relicCategories, relicCount, relicLoadout, relicPrice, relicRarities,
  relics, relicSetIds, relicSets, RELIC_SLOTS, skillBonuses, terrainBonuses,
} from '../src/game/relics'
import {
  BASE_MAX_LEVEL, baseBuildings, buildingBonuses, calculateBaseBonuses, createBaseLevels,
  previewUpgrade, readBaseLevels, upgradeBuilding, upgradeCost, type BaseState,
} from '../src/game/base'

function close(actual: number, expected: number) {
  assert.ok(Math.abs(actual - expected) < 1e-9, actual + ' ≠ ' + expected)
}

describe('遗物图鉴与库存', () => {
  test('至少 80 件独立遗物，六类都有可凑齐的套装', () => {
    assert.ok(relics.length >= 80)
    assert.equal(new Set(relics.map(r => r.id)).size, relics.length)
    assert.equal(new Set(relics.map(r => r.name)).size, relics.length)
    assert.deepEqual(new Set(relics.map(r => r.category)), new Set(Object.keys(relicCategories)))
    assert.equal(Object.keys(relicCategories).length, 6)
    for (const id of relicSetIds) {
      const members = relics.filter(r => r.setId === id)
      assert.ok(members.length >= 4, id)
      assert.equal(members.every(r => r.category === relicSets[id].category), true)
    }
    for (const r of relics) {
      assert.equal(relicById(r.id), r)
      assert.ok(relicRarities[r.tier])
      assert.ok(r.price > 0)
      assert.ok(r.desc)
      assert.deepEqual(combineBonuses(r.effects), r.effects)
    }
  })

  test('逐件验证购买、穿戴、读档和卸下，库存与金币守恒', () => {
    const start = createRelicState()
    for (const item of relics) {
      const { id, price } = item
      const count = relicCount(start, id)
      assert.equal(buyRelic(start, id, price - 1), null)
      const purchase = buyRelic(start, id, price)!
      assert.equal(purchase.coins, 0)
      const equipped = equipRelic(purchase.state, 2, id)!
      assert.equal(equipped.equipment[2], id)
      assert.equal(equipped.bag[id] ?? 0, count)
      assert.equal(relicCount(equipped, id), count + 1)
      const saved = readRelicState(JSON.parse(JSON.stringify(equipped)))
      assert.deepEqual(saved, equipped)
      assert.deepEqual(equipRelic(saved, 2, null), purchase.state)
    }
    assert.deepEqual(start, createRelicState())
  })

  test('旧存档保留四种索引与替补装备，替换时只归还原件', () => {
    const equipment = guards.map((_, i) => i < 4 ? i : -1)
    const state = createRelicState({ relics: [1, 0, 0, 0], equipment })
    assert.deepEqual(relics.slice(0, 4).map(r => r.name), legacyRelics.map(r => r.name))
    assert.deepEqual(state.equipment.slice(0, 4), ['sun-seal', 'moon-dew', 'elder-pact', 'heart-jade'])
    assert.equal(relicCount(state, 'sun-seal'), 2)
    const next = equipRelic(state, 1, 'sun-seal')!
    assert.deepEqual(next.bag, { 'moon-dew': 1 })
    assert.deepEqual(state.bag, { 'sun-seal': 1 })
    assert.deepEqual(relicLoadout(next, [1, 1, 0, 5, 4, 3, 2]), ['sun-seal', null, 'sun-seal', null, null, 'heart-jade'])
    assert.equal(equipRelic(next, 2, 'sun-seal'), null)
    assert.equal(equipRelic(next, 1, 'sun-seal'), null)
    assert.equal(equipRelic(next, -1, 'moon-dew'), null)
    assert.equal(equipRelic(next, guards.length, 'moon-dew'), null)
  })

  test('拒绝损坏的库存、装备和版本，无法透支或溢出', () => {
    const state = createRelicState()
    for (const patch of [
      { version: 99 }, { bag: { unknown: 1 } }, { bag: { 'sun-seal': -1 } },
      { bag: { 'sun-seal': 1.5 } }, { equipment: [] },
      { equipment: state.equipment.map((_, i) => i === 0 ? 'unknown' : null) },
    ]) assert.throws(() => readRelicState({ ...state, ...patch }))
    assert.equal(buyRelic(state, 'sun-seal', NaN), null)
    assert.equal(buyRelic({ ...state, bag: { 'sun-seal': 100_000_000 } }, 'sun-seal', 500), null)
    assert.throws(() => createRelicState({ relics: [1], equipment: [] }))
  })
})

describe('属性、套装和协同', () => {
  test('守卫独享单件属性，全队共享 2 件与 4 件效果，基地只加一次', () => {
    const base = calculateBaseBonuses({ ...createBaseLevels(), training: 1 })
    const two = calculateRelicBonuses(['sun-seal', 'moon-dew', 'sun-seal', null], base)
    assert.deepEqual(two.team, { startDew: 15, attack: 3, health: 17 })
    assert.deepEqual(two.slots.map(b => b.attack), [25, 3, 25, 3])
    assert.deepEqual(two.slots.map(b => b.haste), [undefined, 18, undefined, undefined])
    const four = calculateRelicBonuses(['sun-seal', 'moon-dew', 'elder-pact', 'heart-jade', null], base)
    assert.deepEqual(four.team, { startDew: 15, attack: 15, health: 17, haste: 8 })
    assert.partialDeepStrictEqual(four.slots[2], { health: 72, entryHeal: 120 })
    assert.deepEqual(four.slots[4], four.team)
    const stats = applyGuardBonuses({ hp: 100, atk: 100, cd: 1.08, cost: 76 }, four.slots[3])
    assert.partialDeepStrictEqual(stats, { hp: 117, atk: 115, cd: 1, cost: 61, entryHeal: 0 })
  })

  test('同款全队效果只算一次，跨套组合与第六个槽位的边界一致', () => {
    assert.equal(RELIC_SLOTS, 6)
    const result = calculateRelicBonuses(['gold-sickle', 'gold-sickle', 'sprout-box',
      'full-sack', 'star-sand', 'hourglass', 'old-ledger'])
    assert.equal(result.slots.length, 6)
    assert.deepEqual(result.sets.filter(s => s.two), [
      { id: 'granary', count: 3, two: true, four: false },
      { id: 'comet', count: 2, two: true, four: false },
    ])
    assert.deepEqual(result.team, { coins: 12, growth: 8, victoryCoins: 12, meteorDamage: 18, meteorCooldown: 20 })
    assert.partialDeepStrictEqual(skillBonuses(result.team), { meteorDamage: 354, meteorCooldown: 16 })
  })

  test('各属性独立封顶，无效数值不生效，折扣和开关显示正确', () => {
    const capped = combineBonuses({ attack: 65, armor: 38, diagonal: 1, discount: 25 },
      { attack: 50, armor: 11, diagonal: 1, discount: 30, health: -5, haste: Infinity, coins: NaN })
    assert.deepEqual(capped, { attack: 80, armor: 45, diagonal: 1, discount: 50 })
    assert.ok(describeBonuses(capped).includes('部署消耗 -50%'))
    assert.ok(describeBonuses(capped).includes('可连接斜角邻格'))
    close(applyGuardBonuses(guards[0], capped).damageTaken, 0.55)
  })

  test('能量网络沿斜角与跨格传导，源点、环路和重叠中继不重复产露', () => {
    const bonuses = calculateRelicBonuses(['copper-wire', 'firefly-jar', 'diode', 'relay-rod']).team
    const net = energyNetwork([
      { col: 0, row: 0, source: true }, { col: 1, row: 1 }, { col: 3, row: 1 },
      { col: 3, row: 1 }, { col: 3, row: 2 }, { col: 2, row: 2 },
      { col: 8, row: 4 }, { col: -1, row: 1, source: true },
    ], bonuses)
    assert.equal(net.sources, 1)
    assert.equal(net.relays, 4)
    close(net.rate, 5 + 0.75 + 4 * 0.45)
    assert.deepEqual(net.linked, { attack: 15, haste: 10 })
  })

  test('地形按当前格生效，元素协同扩大领域且不延长虚空蓄力', () => {
    const terrain = calculateRelicBonuses(['spring-scoop', 'rune-wheel']).team
    assert.equal(terrainBonuses('spring', terrain).dewPerSecond, 3)
    assert.equal(terrainBonuses('bog', terrain).dewPerSecond, 0)
    close(terrainBonuses('rock', terrain).stoneCooldownMultiplier, 0.58)
    const effects = calculateRelicBonuses(['cinder-fan', 'still-needle', 'life-bud', 'night-fuse']).team
    const field = reactionBonuses('firestorm', effects)
    close(field.radius, recipes.firestorm.radius * 1.12)
    close(field.duration, recipes.firestorm.duration * 1.2)
    assert.partialDeepStrictEqual(field, { damage: 8, dew: 6 })
    assert.partialDeepStrictEqual(reactionBonuses('void', effects), { damage: 50, duration: recipes.void.duration })
    assert.equal(reactionBonuses('life', effects).heal, 10)
    assert.equal(reactionBonuses('frozen', effects).root, 0.6)
  })
})

describe('星芽基地', () => {
  const prices = {
    hall: 150, training: 120, lab: 110, workshop: 100,
    warehouse: 90, museum: 80, expedition: 110, garden: 70,
  }
  test('初始只开放 1 级大厅，其他建筑不能超过大厅等级', () => {
    assert.deepEqual(baseBuildings.map(b => b.id).sort(), Object.keys(prices).sort())
    assert.equal(BASE_MAX_LEVEL, 5)
    const levels = createBaseLevels()
    assert.deepEqual(calculateBaseBonuses(levels), { startDew: 15 })
    for (const { id } of baseBuildings) {
      if (id === 'hall') continue
      const state = upgradeBuilding({ levels, coins: 1000, gems: 10 }, id)!
      assert.partialDeepStrictEqual(previewUpgrade(state, id), { level: 1, needsHall: true, canUpgrade: false })
      assert.equal(upgradeBuilding(state, id), null)
      assert.equal(previewUpgrade(upgradeBuilding(state, 'hall')!, id).canUpgrade, true)
    }
  })

  test.each(baseBuildings)('$name 逐级扣款，预览与结果一致，满级不可重复扣款', ({ id }) => {
    let state: BaseState = {
      levels: { ...createBaseLevels(), hall: id === 'hall' ? 1 : BASE_MAX_LEVEL },
      coins: 10_000, gems: 100,
    }
    for (let level = state.levels[id]; level < BASE_MAX_LEVEL; level++) {
      const cost = { coins: prices[id] * [1, 2, 3, 5, 8][level], gems: [0, 0, 2, 5, 9][level] }
      const preview = previewUpgrade(state, id)
      assert.partialDeepStrictEqual(preview, { level, cost, canUpgrade: true })
      assert.notDeepEqual(preview.next, preview.current)
      const before = structuredClone(state)
      const next = upgradeBuilding(state, id)!
      assert.deepEqual(state, before)
      assert.deepEqual(next, {
        levels: { ...state.levels, [id]: level + 1 },
        coins: state.coins - cost.coins, gems: state.gems - cost.gems,
      })
      assert.deepEqual(buildingBonuses(id, next.levels[id]), preview.next)
      assert.deepEqual(readBaseLevels(JSON.parse(JSON.stringify(next.levels))), next.levels)
      state = next
    }
    assert.equal(upgradeCost(id, BASE_MAX_LEVEL), null)
    assert.partialDeepStrictEqual(previewUpgrade(state, id), { maxed: true, canUpgrade: false, next: null })
    assert.equal(upgradeBuilding(state, id), null)
  })

  test('校验两种货币、精确差额和异常等级', () => {
    const levels = { ...createBaseLevels(), hall: 2 }
    const state = { levels, coins: 449, gems: 1 }
    assert.deepEqual(previewUpgrade(state, 'hall').missing, { coins: 1, gems: 1 })
    for (const wallet of [{ coins: 450, gems: 1 }, { coins: 449, gems: 2 },
      { coins: 450.5, gems: 2 }, { coins: 450, gems: NaN }]) {
      assert.equal(upgradeBuilding({ ...state, ...wallet }, 'hall'), null)
    }
    assert.partialDeepStrictEqual(upgradeBuilding({ levels, coins: 450, gems: 2 }, 'hall'), { coins: 0, gems: 0 })
    for (const invalid of [{}, { ...levels, hall: 0 }, { ...levels, hall: 6 },
      { ...levels, lab: 3 }, { ...levels, garden: -1 }, { ...levels, museum: 1.5 }]) {
      assert.throws(() => readBaseLevels(invalid))
    }
  })

  test('八座建筑的收益按等级叠加，与工坊折扣、自然回露及战斗结算联动', () => {
    const base = calculateBaseBonuses({
      hall: 3, training: 2, lab: 2, workshop: 3, warehouse: 3, museum: 2, expedition: 1, garden: 2,
    })
    assert.deepEqual(base, {
      startDew: 45, attack: 6, health: 10, dewRate: 8, sourceDew: 0.5,
      forgeDiscount: 9, evolutionDiscount: 6, coins: 9, growth: 9, xp: 10,
      tokens: 4, waveDew: 6, victoryCoins: 4, healing: 8, entryHeal: 20,
    })
    const { team } = calculateRelicBonuses(['gold-sickle', 'sprout-box', 'full-sack', 'old-ledger',
      'brass-coin', 'prism-map'], base)
    const reward = { coins: 101, gems: 2, xp: 103, tokens: 51, won: true, first: true }
    // 21% applied once, then 4 + 12 + 12 flat victory coins. The caravan adds 7% XP.
    assert.deepEqual(applyResourceBonuses(reward, team), { coins: 150, gems: 3, xp: 130, tokens: 53 })
    assert.equal(applyResourceBonuses({ ...reward, first: false }, team).gems, 2)
    assert.partialDeepStrictEqual(applyResourceBonuses({ ...reward, won: false }, team), { coins: 122, gems: 2 })
    assert.equal(growthTime(101, team), 76)
    assert.partialDeepStrictEqual(energyNetwork([{ col: 1, row: 0, source: true }], team), { rate: 5.9, startDew: 45, waveDew: 6 })
    assert.equal(relicPrice(relics[0], team), 190)
    assert.equal(buyRelic(createRelicState(), 'sun-seal', 200, team)?.coins, 10)
    assert.equal(skillBonuses(team, { evolutionCost: 125 }).evolutionCost, 118)
  })
})

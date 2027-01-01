import { describe, expect, test, vi } from 'vitest'
import { achievements, claimAchievement } from '../src/game/achievements'
import { MAX_ADVANCEMENT } from '../src/game/advancement'
import { Battle, STEP } from '../src/game/battle'
import { BREAK_SECONDS } from '../src/game/battle/model'
import { bossForm, bossIds, type BossId } from '../src/game/bosses'
import { BOARD_COLS, BOARD_ROWS, guards, isBoardCell, mobId, mods, monsterFor, monsters, rushMonsters, weathers } from '../src/game/content'
import { campaign, campaignModes, eliteAttackFactor, hasElementPressure, makeLevel, makeWorldLevel, repeatResistance, waveScale } from '../src/game/levels'
import { buy, decode, equip, fresh, settle } from '../src/game/profile'
import { react, recipes } from '../src/game/reactions'
import { fullSquad, pickBoon, targetColumn } from './battleActions'
import {
  bossRush, crossPortal, describeObjective, mainLevels, objectiveStatus, pathsForWave,
  specialChallenges, tileEffects, tileElements, worlds, worldTileAt,
  type WorldMap, type WorldProgress, type WorldTile,
} from '../src/game/worlds'

const encounters = [...mainLevels, ...specialChallenges, bossRush]
const maps = encounters.map(l => l.map)
const idAt = (col: number, row: number) => row * BOARD_COLS + col
const unique = <T>(items: T[]) => new Set(items).size === items.length

describe('six-world campaign', () => {
  test('mark resistance ramps up earlier in both campaigns and stays below immunity', () => {
    for (const make of [makeLevel, makeWorldLevel]) {
      for (const [mode, peak] of [['story', .94], ['elite', .96]] as const) {
        const last = make(mode, make === makeLevel ? 47 : mainLevels.length - 1)
        const final = last.waves.length - 1
        expect(repeatResistance(make(mode, 4), final)).toBe(0)
        expect(repeatResistance(last, 0)).toBe(0)
        expect(repeatResistance(last, final / 2)).toBeCloseTo(peak * .875)
        expect(repeatResistance(last, final)).toBeCloseTo(peak)
        expect(repeatResistance(last, final + 1)).toBeCloseTo(peak)
      }
    }
  })

  test('element pressure starts at stage six in both campaigns and leaves standalone modes unchanged', () => {
    for (const make of [makeLevel, makeWorldLevel]) {
      for (const mode of campaignModes) {
        const intro = new Battle(make(mode, 4), fresh())
        const siege = new Battle(make(mode, 5), fresh())
        expect(intro.disaster.theme).toMatchObject({ weak: .55, offThemePercent: 50 })
        expect(siege.disaster.theme).toMatchObject({ weak: .3, offThemePercent: 35 })
        const curve = siege.level.waves.map((_, wave) => repeatResistance(siege.level, wave))
        expect(curve[0]).toBe(0)
        expect(curve.slice(1).every((r, i) => r > curve[i] && r < 1)).toBe(true)
      }
    }
    for (const mode of ['daily', 'weekly', 'season', 'event', 'endless', 'special', 'rush'] as const) {
      const b = new Battle(makeLevel(mode), fresh())
      expect(b.disaster.theme).toMatchObject({ weak: .55, offThemePercent: 50 })
      expect(repeatResistance(b.level, 20)).toBe(0)
      expect(eliteAttackFactor(b.level, 20)).toBe(1)
    }
  })

  test('each world gives five stages of relief before element and elite attack pressure return', () => {
    expect(campaignModes).toEqual(['story', 'elite'])
    for (const mode of campaignModes) {
      for (const stage of mainLevels) {
        const level = makeWorldLevel(mode, stage.index)
        const last = level.waves.length - 1
        const pressure = stage.number >= 6
        expect(hasElementPressure(level), level.key).toBe(pressure)
        expect(repeatResistance(level, last) > 0, level.key).toBe(pressure)
        expect(eliteAttackFactor(level, 0), level.key).toBe(1)
        expect(eliteAttackFactor(level, last), level.key).toBeCloseTo(
          pressure ? 1 + .25 * stage.index / (mainLevels.length - 1) : 1)
      }
    }
  })

  test('equal-cost frost, lightning and a wall clear a siege that two bells and two lightning columns lose', () => {
    const level = makeWorldLevel('story', 110)
    function defend(columns: number[]) {
      const p = fullSquad()
      for (const id of p.team) {
        p.levels[id] = 10
        p.talents[id] = 1
        p.equipment[id] = id === 1 ? 1 : id === 2 ? 2 : 0
      }
      const b = new Battle(level, p)
      const layout = columns.flatMap((id, col) => [1, 3, 2, 0, 4].map(row => ({ id, col, row })))
      b.start()
      while (b.active && b.time < 900) {
        const spot = layout.find(({ id, col, row }) => typeof b.deploymentQuote(id, col, row) === 'number')
        if (spot) b.deploy(spot.id, spot.col, spot.row)
        if (!b.starCD && b.enemies.length) {
          const lead = b.enemies.reduce((a, z) => a.x <= z.x ? a : z)
          b.meteor(targetColumn(lead.x), lead.y)
        }
        b.advance(.4)
        pickBoon(b)
      }
      return b
    }
    const stacked = [5, 1, 1, 5], mixed = [5, 1, 4, 2]
    const cost = (ids: number[]) => ids.reduce((sum, id) => sum + guards[id].cost, 0)
    expect(cost(mixed)).toBe(cost(stacked))
    const loss = defend(stacked)
    expect(loss.phase).toBe('lost')
    expect(loss.placed).toBeGreaterThanOrEqual(4 * BOARD_ROWS)
    const win = defend(mixed)
    expect(win.phase).toBe('won')
    expect(win.fields.counts.get('frozen')).toBeGreaterThan(0)
    expect(win.escaped).toBe(0)
  }, 15_000)

  test('only elites and bosses gain the extra attack as a campaign siege progresses', () => {
    const level = makeWorldLevel('story', mainLevels.length - 1)
    const b = new Battle(level, fresh())
    for (const wave of [0, b.total - 1]) {
      b.wave = wave
      const factor = level.scale * waveScale(level, wave)
      for (const id of [mobId(0, 0), mobId(0, 0, 1), mobId(0, 0, 2), level.boss]) {
        const e = b.spawn(id, 2)
        const base = e.encounter?.definition.atk ?? monsters[id].atk
        const boost = wave && monsters[id].rank >= 2 ? 1.25 : 1
        expect(e.attack).toBeCloseTo(base * Math.sqrt(factor) * boost)
      }
    }
  })

  test('the opening route builds up to its first elite at 1-7 and boss at 1-8', () => {
    expect(worlds[0].levels.slice(0, 8).map(l => [l.kind, l.waves.length])).toEqual([
      ['normal', 10], ['normal', 10], ['normal', 10], ['normal', 15],
      ['normal', 15], ['normal', 15], ['elite', 15], ['boss', 15],
    ])
  })

  test('200 ordered stages with four boss strongholds per world and one fewer elite in the tutorial', () => {
    expect(worlds.map(w => w.name)).toEqual(['星芽森林', '烈焰峡谷', '永冻群岛', '雷鸣荒原', '机械遗迹', '虚空边境'])
    expect(new Set(worlds.map(w => w.id)).size).toBe(6)
    expect(mainLevels).toHaveLength(200)
    expect(mainLevels.every((level, index) => level.index === index)).toBe(true)
    expect(worlds.flatMap(w => w.levels).every((l, i) => mainLevels[i] === l)).toBe(true)
    for (const world of worlds) {
      const { levels } = world
      expect(world.story).toBeTruthy()
      expect([33, 34]).toContain(levels.length)
      expect(levels.every((l, i) => l.worldId === world.id && l.number === i + 1)).toBe(true)
      const elites = world === worlds[0] ? 7 : 8
      expect(levels.filter(l => l.kind === 'elite')).toHaveLength(elites)
      expect(levels.filter(l => l.kind === 'boss')).toHaveLength(4)
      expect(levels.filter(l => l.kind === 'normal')).toHaveLength(levels.length - elites - 4)
      expect(levels[0].kind).toBe('normal')
      expect(levels.at(-1)?.kind).toBe('boss')
      expect(levels.at(-1)!.scale).toBeGreaterThan(levels[0].scale)
      expect(new Set(levels.map(l => l.map.kind))).toEqual(new Set(['hex', 'islands', 'dynamic']))
      expect(levels.every(l => l.map.tiles.some(t => t.element === world.theme))).toBe(true)
      expect(new Set(levels.flatMap(l => l.map.tiles.map(t => t.element)))).toEqual(new Set(Object.keys(tileElements)))
    }
  })

  test('story, special and rush keys are independent from each other and the old campaign', () => {
    expect(encounters).toHaveLength(221)
    const keys = new Set(campaign.map(l => l.key))
    for (const field of ['id', 'name', 'seed'] as const) {
      expect(new Set(encounters.map(l => l[field])).size).toBe(encounters.length)
    }
    expect(encounters.every(l => l.name.trim() && l.id && !keys.has(l.id))).toBe(true)
    expect(unique(maps.map(m => JSON.stringify(m)))).toBe(true)
    expect(unique(encounters.map(l => JSON.stringify(l.waves)))).toBe(true)
  })

  test('rebuilding the catalog gives the same maps, objectives and schedules', async () => {
    vi.resetModules()
    const rebuilt = await import('../src/game/worlds')
    expect(rebuilt.mainLevels).not.toBe(mainLevels)
    expect(JSON.stringify([...rebuilt.mainLevels, ...rebuilt.specialChallenges, rebuilt.bossRush]))
      .toBe(JSON.stringify(encounters))
  })

  test('every scheduled spawn has a valid species, lane, time and route', () => {
    for (const l of encounters) {
      expect(weathers[l.weather] && mods[l.mod] && describeObjective(l.objective), l.id).toBeTruthy()
      expect(Number.isSafeInteger(l.seed) && Number.isFinite(l.scale) && l.scale > 0, l.id).toBe(true)
      expect(l.waves.length, l.id).toBeGreaterThan(0)
      expect(l.waves.every((wave, n) => {
        const paths = pathsForWave(l.map, n)
        return wave.length > 0 && wave.every((s, i) =>
          monsterFor(s.id).id === s.id && Number.isInteger(s.row) && paths[s.row]?.[0] === idAt(8, s.row)
          && Number.isFinite(s.at) && s.at >= 0 && (i === 0 || wave[i - 1].at <= s.at))
      }), l.id).toBe(true)
    }
  })

  test('elites deploy in every elite wave and only boss stages spawn a final boss', () => {
    const species = new Set(mainLevels.flatMap(l => l.waves.flat().map(s => s.id)))
    expect(monsters.filter(m => !m.boss).every(m => species.has(m.id))).toBe(true)
    expect([...species].filter(id => monsters[id].boss)).toHaveLength(24)
    for (const level of mainLevels) {
      const { waves, kind } = level
      const leaders = waves.flat().filter(s => monsters[s.id].boss)
      expect(waves, level.id).toHaveLength(level.index < 3 ? 10 : 15)
      if (kind === 'elite') {
        expect(waves.every(w => w.some(s => monsters[s.id].rank === 2)), level.id).toBe(true)
      }
      if (kind === 'boss') {
        expect(leaders.map(s => s.id)).toEqual([level.boss])
        expect(waves.at(-1)).toContain(leaders[0])
        expect(level.objective).toEqual({ kind: 'kill', enemyId: level.boss, count: 1 })
      } else {
        expect(leaders).toHaveLength(0)
        expect(['defend', 'escort', 'resources', 'reaction', 'timed'], level.id).toContain(level.objective.kind)
      }
    }
  })
})

// Independently walk the graph rather than comparing the map to its generator.
function connected(tiles: Map<number, WorldTile>) {
  const seen = new Set([0])
  for (const id of seen) {
    for (const next of tiles.get(id)!.neighbors) seen.add(next)
  }
  return seen.size === tiles.size
}

function validPaths(map: WorldMap) {
  const tiles = new Map(map.tiles.map(t => [t.id, t]))
  return map.phases.every(({ paths }) => paths.length === BOARD_ROWS && paths.every((path, row) =>
    path[0] === idAt(8, row) && path.at(-1) === idAt(0, row) && unique(path) &&
    path.every((id, i) => tiles.has(id) && (!i || tiles.get(path[i - 1])!.neighbors.includes(id)))))
}

describe('board topology and routes', () => {
  test('every cell is addressable, every edge is reciprocal and every phase reaches the tree', () => {
    for (const { id, map, waves } of encounters) {
      const tiles = new Map(map.tiles.map(t => [t.id, t]))
      expect(tiles.size, id).toBe(map.tiles.length)
      expect(map.tiles.every(t =>
        isBoardCell(t.col, t.row) && t.id === idAt(t.col, t.row) && worldTileAt(map, t.col, t.row) === t &&
        t.element in tileElements && !t.neighbors.includes(t.id) && unique(t.neighbors) &&
        t.neighbors.every(n => tiles.get(n)?.neighbors.includes(t.id))), id).toBe(true)
      expect(connected(tiles), id).toBe(true)
      expect(map.phases[0].fromWave, id).toBe(0)
      expect(map.phases.every((p, i) => Number.isInteger(p.fromWave) && p.fromWave < waves.length &&
        (!i || map.phases[i - 1].fromWave < p.fromWave)), id).toBe(true)
      expect(validPaths(map), id).toBe(true)
      const reached = new Set(map.phases.flatMap(p => p.paths.flat()))
      expect(map.tiles.filter(t => t.element !== 'normal').every(t =>
        reached.has(t.id) && t.col > 0 && t.col < 8 && t.id !== 20), id).toBe(true)
    }
  })

  test('hex modules have six true neighbors in odd-column offset coordinates', () => {
    for (const map of maps) {
      if (map.kind !== 'hex') continue
      expect(map.tiles).toHaveLength(45)
      expect(map.modules).toHaveLength(3)
      expect(unique(map.modules.flatMap(m => [m.center, ...m.ring]))).toBe(true)
      for (const { center, ring } of map.modules) {
        const c = map.tiles[center]
        const r = c.row + (c.col % 2 ? 1 : -1)
        expect(new Set(ring)).toEqual(new Set([
          center - BOARD_COLS, center + BOARD_COLS, center - 1, center + 1,
          idAt(c.col - 1, r), idAt(c.col + 1, r),
        ]))
        expect(c.neighbors).toEqual(ring)
      }
      expect(map.phases[0].paths.every((path, row) => path.some(id => map.tiles[id].row !== row))).toBe(true)
    }
  })

  test('floating islands span two real gaps with bridges between high and low ground', () => {
    for (const map of maps) {
      if (map.kind !== 'islands') continue
      const tiles = new Map(map.tiles.map(t => [t.id, t]))
      expect(tiles.size).toBe(35)
      expect(map.bridges).toHaveLength(4)
      expect(map.bridges.every(([a, b]) => {
        const east = tiles.get(a)!, west = tiles.get(b)!
        return east.neighbors.includes(b) && east.row === west.row && east.col === west.col + 2 &&
          east.height !== west.height && !worldTileAt(map, east.col - 1, east.row)
      })).toBe(true)
      expect(map.tiles.every(t => tileEffects(t).rangeBonus === t.height)).toBe(true)
      expect(map.phases[0].paths.every(path =>
        map.bridges.filter(([a, b]) => path.some((id, i) => id === a && path[i + 1] === b)).length === 2)).toBe(true)
    }
  })

  test('dynamic forks change every lane only at the scheduled wave boundaries', () => {
    for (const { map, waves } of encounters) {
      if (map.kind !== 'dynamic') {
        expect(map.phases).toHaveLength(1)
        continue
      }
      expect(map.phases).toHaveLength(3)
      for (let i = 0; i < map.phases.length; i++) {
        const { fromWave, paths } = map.phases[i]
        const end = map.phases[i + 1]?.fromWave ?? waves.length
        expect(pathsForWave(map, fromWave)).toBe(paths)
        expect(pathsForWave(map, end - 1)).toBe(paths)
        if (i) expect(paths.every((p, row) => p.join() !== map.phases[i - 1].paths[row].join())).toBe(true)
      }
    }
  })

  test('out-of-bounds coordinates cannot wrap to a valid cell or select a bogus phase', () => {
    for (const n of [-1, 1.5, NaN, Infinity]) {
      expect(worldTileAt(maps[0], n, 1)).toBeUndefined()
      expect(worldTileAt(maps[0], 2, n)).toBeUndefined()
      expect(() => pathsForWave(maps[0], n)).toThrow(RangeError)
    }
    expect(worldTileAt(maps[0], BOARD_COLS, 1)).toBeUndefined()
    expect(worldTileAt(maps[0], 2, BOARD_ROWS)).toBeUndefined()
  })
})

describe('tile effects', () => {
  test('world rocks and island gaps reject guards without charging the run, other elements remain usable', () => {
    const seen = new Set<string>()
    for (const level of mainLevels.slice(1)) {
      const b = new Battle(makeWorldLevel('story', level.index), fresh())
      const before = b.energy
      for (let row = 0; row < BOARD_ROWS; row++) for (let col = 0; col < BOARD_COLS; col++) {
        const element = b.world!.tile(col, row)?.element ?? 'gap'
        if (seen.has(element)) continue
        seen.add(element)
        const quote = b.deploymentQuote(0, col, row)
        if (element === 'rock' || element === 'gap') {
          expect(quote).toMatch(element === 'rock' ? /岩石.*无法部署/ : /浮岛间隙.*无法部署/)
          expect(b.deploy(0, col, row)).toBe(quote)
          expect([b.energy, b.placed, b.units.length, b.world!.spent, b.world!.peakGuards]).toEqual([before, 0, 0, 0, 0])
        } else expect(quote).toBe(b.cost(0, col, row))
      }
      if (seen.size === Object.keys(tileElements).length + 1) break
    }
    expect(seen).toEqual(new Set([...Object.keys(tileElements), 'gap']))
  })

  test('the nine elements have distinct game effects and use existing reaction recipes', () => {
    expect(Object.values(tileElements).map(t => t.name)).toEqual([
      '普通', '能量', '岩石', '熔岩', '冰霜', '风暴', '传送', '资源', '遗迹',
    ])
    const tiles = maps.flatMap(m => m.tiles)
    const effect = (key: keyof typeof tileElements, el?: number) =>
      tileEffects(tiles.find(t => t.element === key && !t.height)!, el)
    expect(effect('normal')).toEqual({
      rangeBonus: 0, damage: 1, actionRate: 1, groundDps: 0, groundSpeed: 1, dewPerSecond: 0, reaction: undefined,
    })
    expect(effect('energy').damage).toBe(1.45)
    expect(effect('rock', 2).reaction).toBe('lava')
    expect(effect('rock', 1).reaction).toBeUndefined()
    expect(effect('lava').groundDps).toBe(22)
    expect(effect('frost').groundSpeed).toBe(0.52)
    expect(effect('storm', 2)).toMatchObject({ actionRate: 1.25, reaction: 'firestorm' })
    expect(effect('storm', 3).reaction).toBe('blizzard')
    expect(effect('resource').dewPerSecond).toBe(3)
    expect(effect('ruins', 2).reaction).toBe('void')
  })

  test('a portal rewinds two steps on the active path and can only fire once per wave', () => {
    const kinds = new Set<string>()
    for (const map of maps) {
      for (const tile of map.tiles.filter(t => t.element === 'portal')) {
        kinds.add(map.kind)
        const paths = map.phases.flatMap(p => p.paths)
        const path = paths.find(p => p.includes(tile.id))!
        const step = path.indexOf(tile.id)
        const spent = new Set<number>()
        expect(step).toBeGreaterThanOrEqual(2)
        expect(crossPortal(tile, [], spent)).toBeUndefined()
        expect(crossPortal(tile, path, spent)).toBe(path[step - 2])
        expect(crossPortal(tile, path, spent)).toBeUndefined()
        expect(crossPortal(tile, path, new Set())).toBe(path[step - 2])
        expect(crossPortal(map.tiles.find(t => t.id === path[0])!, path, spent)).toBeUndefined()
      }
    }
    expect(kinds).toEqual(new Set(['hex', 'islands', 'dynamic']))
  })
})

function result(overrides: Partial<WorldProgress> = {}): WorldProgress {
  return {
    outcome: 'won', seconds: 0, spent: 0, peakGuards: 0, breachedTiles: new Set(),
    kills: new Map(), reactions: new Map(), escortHp: 0, clearedWaves: 0, ...overrides,
  }
}

test('all 18 timed campaign stages allow overtime and budget combat beyond the spawn schedule', () => {
  const timed = mainLevels.filter(stage => stage.objective.kind === 'timed')
  expect(timed).toHaveLength(18)
  for (const { id, index, objective } of timed) {
    if (objective.kind !== 'timed') throw Error(id)
    expect(describeObjective(objective)).toContain('超时仍可通关')
    for (const mode of campaignModes) {
      const { waves, key } = makeWorldLevel(mode, index)
      const lastSpawns = waves.reduce((sum, wave) => sum + Math.max(...wave.map(s => s.at)), 0)
      const minimum = lastSpawns + (waves.length - 1) * BREAK_SECONDS
      expect(objective.seconds, key).toBeGreaterThanOrEqual(1.6 * minimum)
    }
    const seconds = objective.seconds + STEP
    expect(objectiveStatus(objective, result({ seconds, outcome: 'playing' })), id).toBe('pending')
    expect(objectiveStatus(objective, result({ seconds })), id).toBe('won')
    expect(objectiveStatus(objective, result({ seconds, outcome: 'lost' })), id).toBe('failed')
  }
})

describe('20 special challenges', () => {
  test('seven kinds of objectives span all worlds with actual targets and achievable prerequisites', () => {
    expect(specialChallenges).toHaveLength(20)
    expect(new Set(specialChallenges.map(c => c.worldId))).toEqual(new Set(worlds.map(w => w.id)))
    expect(new Set(specialChallenges.map(c => c.objective.kind))).toEqual(
      new Set(['timed', 'escort', 'resources', 'protect', 'kill', 'reaction', 'guards']))
    for (const { id, map, waves, objective: goal } of specialChallenges) {
      const spawns = waves.flat()
      expect(spawns.every(s => !monsters[s.id].boss), id).toBe(true)
      switch (goal.kind) {
        case 'timed': {
          const lastSpawns = waves.reduce((seconds, wave) => seconds + wave.at(-1)!.at, 0)
          expect(goal.seconds).toBeGreaterThan(lastSpawns + (waves.length - 1) * BREAK_SECONDS)
          break
        }
        case 'escort':
          expect(goal.hp).toBeGreaterThan(0)
          expect(goal.path).toHaveLength(waves.length + 1)
          expect(pathsForWave(map, 0)).toContainEqual([...goal.path].reverse())
          break
        case 'protect': {
          const traffic = new Set(waves.flatMap((wave, i) => wave.flatMap(s => pathsForWave(map, i)[s.row])))
          expect(goal.tiles.length).toBeGreaterThan(0)
          expect(unique(goal.tiles)).toBe(true)
          expect(goal.tiles.every(t => traffic.has(t) && map.tiles.some(c => c.id === t && c.element !== 'normal')), id).toBe(true)
          break
        }
        case 'kill':
          expect(goal.count).toBeGreaterThan(0)
          expect(spawns.filter(s => s.id === goal.enemyId).length).toBeGreaterThanOrEqual(goal.count)
          break
        case 'reaction':
          expect(goal.count).toBeGreaterThan(0)
          expect(recipes[goal.reaction]).toBeTruthy()
          expect(guards.some(a => guards.some(b => react(a.el, b.el) === goal.reaction) ||
            map.tiles.some(t => tileEffects(t, a.el).reaction === goal.reaction)), id).toBe(true)
          break
        case 'guards':
        case 'resources':
          expect(goal.limit).toBeGreaterThan(0)
          break
      }
    }
  })

  test.each(specialChallenges)('$name checks success, failure and a still-running defense', ({ objective: goal, waves }) => {
    let success: Partial<WorldProgress>, failure: Partial<WorldProgress>
    switch (goal.kind) {
      case 'timed':
        success = { seconds: goal.seconds }
        failure = { seconds: goal.seconds + 1 / 30 }
        break
      case 'resources':
        success = { spent: goal.limit }
        failure = { spent: goal.limit + 1 }
        break
      case 'guards':
        success = { peakGuards: goal.limit }
        failure = { peakGuards: goal.limit + 1 }
        break
      case 'protect':
        success = { breachedTiles: new Set([0]) }
        failure = { breachedTiles: new Set([goal.tiles.at(-1)!]) }
        break
      case 'escort':
        success = { escortHp: 1, clearedWaves: waves.length }
        failure = { escortHp: 0, clearedWaves: waves.length }
        expect(objectiveStatus(goal, result({ escortHp: goal.hp, clearedWaves: waves.length - 1 }))).toBe('failed')
        break
      case 'kill':
        success = { kills: new Map([[goal.enemyId, goal.count]]) }
        failure = { kills: new Map([[goal.enemyId, goal.count - 1], [0, 50]]) }
        break
      case 'reaction':
        success = { reactions: new Map([[goal.reaction, goal.count]]) }
        failure = { reactions: new Map([[goal.reaction, goal.count - 1], ['life', 50]]) }
        break
    }
    expect(objectiveStatus(goal, result(success))).toBe('won')
    expect(objectiveStatus(goal, result(failure))).toBe('failed')
    expect(objectiveStatus(goal, result({ ...success, outcome: 'playing' }))).toBe('pending')
    expect(objectiveStatus(goal, result({ ...success, outcome: 'lost' }))).toBe('failed')
    const canRecover = goal.kind === 'kill' || goal.kind === 'reaction'
    expect(objectiveStatus(goal, result({ ...failure, outcome: 'playing' }))).toBe(canRecover ? 'pending' : 'failed')
  })
})

describe('boss rush', () => {
  test('the preview lists all 100 boss forms exactly once', () => {
    const level = makeWorldLevel('rush')
    const forms = bossRush.objective.bosses.map(bossForm)
    expect(level.name).toContain('百重王座')
    expect(level.boss).toBe(bossRush.objective.bosses[0])
    expect(level.waves).toHaveLength(100)
    expect(forms).toHaveLength(100)
    expect(unique(bossRush.objective.bosses)).toBe(true)
    expect(unique(forms)).toBe(true)
    expect(new Set(forms)).toEqual(new Set(bossIds))
    expect(bossRush.objective.bosses.slice(50)).toEqual(rushMonsters.map(m => m.id))
    expect(forms.slice(50)).toEqual(bossIds.slice(50))
    expect(describeObjective(bossRush.objective)).toContain('全部 100 位首领')
  })

  test('each throne brings mixed ranks in dense five-lane squads with a growing elite escort', () => {
    const level = makeLevel('rush')
    expect(level.key).toBe('boss-rush')
    expect(level.world).toBe(bossRush)
    expect(level.waves).toBe(bossRush.waves)
    let previousElites = 0
    for (const [i, wave] of level.waves.entries()) {
      const [leader, ...escorts] = wave
      expect(leader).toMatchObject({ id: bossRush.objective.bosses[i], at: 0 })
      expect(escorts).toHaveLength(Math.min(12 + i, 65))
      expect(wave.length + 3).toBeLessThanOrEqual(70)
      const elites = escorts.filter(s => monsters[s.id].rank === 2)
      expect(elites.length).toBeGreaterThanOrEqual(Math.max(previousElites, i < 25 ? 5 : 22))
      previousElites = elites.length
      expect(elites[0].row).toBe(leader.row)
      expect(elites.every(s => monsters[s.id].el === monsterFor(leader.id).el)).toBe(true)
      expect(new Set(escorts.map(s => monsters[s.id].rank))).toEqual(new Set([0, 1, 2]))
      expect(new Set(escorts.map(s => monsters[s.id].family)).size).toBeGreaterThanOrEqual(6)
      expect(escorts.at(-1)!.at).toBeLessThan(10)
      for (let start = 0; start + BOARD_ROWS <= escorts.length; start += BOARD_ROWS) {
        const group = escorts.slice(start, start + BOARD_ROWS)
        expect(unique(group.map(s => s.row))).toBe(true)
        expect(group.at(-1)!.at - group[0].at).toBeLessThan(1)
        // Starting on wave 55, one more squad gains a fourth elite every four waves.
        const promoted = i >= 54 + 4 * (start / BOARD_ROWS)
        expect(group.filter(s => monsters[s.id].rank === 2)).toHaveLength(i < 25 ? 2 : promoted ? 4 : 3)
      }
      if (i === 49) expect(elites).toHaveLength(37)
    }
    expect(previousElites).toBe(51)
  })

  test('repeated Sphinx retreats stop at the entrance and still allow re-entry', () => {
    const b = new Battle(makeWorldLevel('rush'), fresh())
    const [leader] = bossRush.waves[89]
    const e = b.spawn(leader.id, leader.row)
    expect(e.encounter?.id).toBe('sphinx')
    for (let i = 0; i < 3; i++) b.world!.move(e, -1)
    expect(e.x).toBe(9.7)
    b.world!.move(e, 1.2)
    expect(e.x).toBeCloseTo(8.5)
    expect(e.y).toBe(leader.row)
  })

  test('rush growth reaches live enemies and bosses without leaking to other world modes', () => {
    const level = makeWorldLevel('rush')
    expect(level.scale).toBe(4.2)
    const factors = level.waves.map((_, i) => waveScale(level, i))
    expect(factors[0]).toBe(1)
    expect(factors.at(-1)).toBe(12)
    expect(factors.every((v, i) => !i || v > factors[i - 1])).toBe(true)
    const b = new Battle(level, fresh())
    const boss = b.boss!.encounter!
    expect(boss.max).toBe(Math.round(boss.definition.hp * 1.8 * level.scale))
    // Probe the same species at both ends to isolate scaling from rank changes.
    for (const wave of [0, level.waves.length - 1]) {
      b.wave = wave
      const factor = level.scale * factors[wave]
      for (const s of level.waves[0].slice(0, 5)) {
        const e = b.spawn(s.id, s.row)
        const stats = e.encounter?.definition ?? monsters[s.id]
        expect(e.max).toBe(Math.round(stats.hp * (e.encounter ? 1.8 : 1) * factor))
        expect(e.attack).toBeCloseTo(stats.atk * Math.sqrt(factor) * 1.4)
        if (monsters[s.id].rank === 2) expect(e.shield).toBeCloseTo(.23 * e.max)
      }
    }
    for (const mode of [...campaignModes, 'special'] as const) {
      const normal = makeWorldLevel(mode, 0)
      const battle = new Battle(normal, fresh())
      expect(waveScale(normal, normal.waves.length - 1)).toBe(1)
      const e = battle.spawn(level.boss, 2)
      const stats = e.encounter!.definition
      expect(e.max).toBe(Math.round(stats.hp * normal.scale))
      expect(e.attack).toBeCloseTo(stats.atk * Math.sqrt(normal.scale) * (battle.challenge?.attack ?? 1))
      battle.start()
      battle.advance(1.5)
      expect(e.encounter!.warning).toBeUndefined()
    }
  })

  test('the upgraded formation defeats all 100 bosses in preview order and earns the rush achievement', () => {
    // Both runs use the same level-five guards, starting base and ordinary
    // relics. Only advancement changes. The first run clears the old 50 waves
    // but must not earn the achievement for a partial run.
    const columns = [5, 1, 3, 5, 4, 2, 5, 3]
    const layout = columns.flatMap((id, col) => [1, 3, 2, 0, 4].map(row => ({ id, col, row })))
    function play(rank: number) {
      const p = fullSquad()
      p.coins = 10000
      for (const id of p.team) {
        p.levels[id] = 5
        p.advancementRanks[id] = rank
        p.talents[id] = id === 2 ? 2 : 1
        const relic = id === 1 ? 1 : id === 2 ? 2 : 0
        if (!p.relics[relic]) expect(buy(p, 'relic', relic)).toBe(true)
        expect(equip(p, id, relic)).toBe(true)
      }
      const profile = decode(JSON.stringify(p))
      const b = new Battle(makeWorldLevel('rush'), profile)
      const liveForms: BossId[] = []
      b.start()
      while (b.active && b.time < 2800) {
        const encounter = b.boss?.encounter
        if (encounter) liveForms[b.wave] = encounter.id
        const spot = layout.find(({ id, col, row }) => !b.at(col, row) && typeof b.deploymentQuote(id, col, row) === 'number')
        if (spot) b.deploy(spot.id, spot.col, spot.row)
        if (b.starCD <= 0 && b.enemies.length) {
          const lead = b.enemies.reduce((a, z) => a.x <= z.x ? a : z)
          b.meteor(targetColumn(lead.x), Math.max(1, Math.min(3, lead.y)))
        }
        b.advance(.75)
        pickBoon(b)
      }
      settle(profile, b.result())
      return { battle: b, liveForms, profile }
    }
    const lost = play(0)
    expect(lost.battle.phase).toBe('lost')
    expect(lost.battle.bossKills).toBeGreaterThanOrEqual(50)
    expect(lost.battle.bossKills).toBeLessThan(100)
    expect(claimAchievement(lost.profile, 'thrones')).toBe(false)
    const { battle: victory, liveForms, profile } = play(MAX_ADVANCEMENT)
    expect(victory.phase).toBe('won')
    expect(liveForms).toEqual(bossRush.objective.bosses.map(bossForm))
    expect(victory.bossKills).toBe(100)
    expect(bossRush.objective.bosses.every(id => victory.world!.kills.get(id) === 1)).toBe(true)
    expect(achievements(profile).find(a => a.id === 'thrones')).toMatchObject({
      name: '百重王座', description: expect.stringContaining('100 波首领连战'), unlocked: true, claimed: false,
    })
    expect(claimAchievement(profile, 'thrones')).toBe(true)
    const restored = decode(JSON.stringify(profile))
    expect(restored.seen).toEqual(expect.arrayContaining(bossRush.objective.bosses))
    expect(claimAchievement(restored, 'thrones')).toBe(false)
  }, 30_000)

  test('one boss per wave with 20 stronghold forms and 80 challengers', () => {
    const { waves, objective: { bosses } } = bossRush
    expect(bossRush.kind).toBe('bossRush')
    expect(waves).toHaveLength(bossIds.length)
    expect(bosses).toHaveLength(waves.length)
    const strongholds = mainLevels.filter(l => l.kind === 'boss').filter(l => bosses.includes(l.boss))
    expect(strongholds).toHaveLength(20)
    expect(bosses.slice(0, 20)).toEqual(expect.arrayContaining(strongholds.map(l => l.boss)))
    expect(bosses.slice(20)).toHaveLength(80)
    expect(new Set(strongholds.map(l => l.worldId))).toEqual(new Set(worlds.map(w => w.id)))
    waves.forEach((wave, i) => {
      expect(wave.filter(s => monsterFor(s.id).boss).map(s => s.id)).toEqual([bosses[i]])
      if (i) expect(wave.length).toBe(Math.min(waves[i - 1].length + 1, 66))
    })
  })

  test('repeated kills and a surviving tree cannot compensate for an escaped boss', () => {
    const goal = bossRush.objective
    const kills = new Map(goal.bosses.map(id => [id, 1]))
    expect(objectiveStatus(goal, result({ kills, outcome: 'playing' }))).toBe('pending')
    expect(objectiveStatus(goal, result({ kills, outcome: 'lost' }))).toBe('failed')
    expect(objectiveStatus(goal, result({ kills }))).toBe('won')
    kills.delete(goal.bosses[99])
    kills.set(goal.bosses[0], 2)
    expect(objectiveStatus(goal, result({ kills }))).toBe('failed')
    for (const l of mainLevels) {
      const expected = ['defend', 'resources', 'timed'].includes(l.objective.kind) ? 'won' : 'failed'
      expect(objectiveStatus(l.objective, result()), l.id).toBe(expected)
    }
  })
})

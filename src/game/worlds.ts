import { bossForm, bossIds } from './bosses'
import { BOARD_COLS, BOARD_ROWS, bossId, isBoardCell, mobId, monsters, rng } from './content'
import type { Spawn } from './levels'
import { react, recipes, type Reaction } from './reactions'

// Cell ids use the existing board's row-major addressing. A missing id is open sky.
export const tileElements = {
  normal: { name: '普通' },
  energy: { name: '能量', damage: 1.45 },
  rock: { name: '岩石', affinity: 6 },
  lava: { name: '熔岩', groundDps: 22 },
  frost: { name: '冰霜', groundSpeed: 0.52 },
  storm: { name: '风暴', actionRate: 1.25, affinity: 5 },
  portal: { name: '传送', rewind: 2 },
  resource: { name: '资源', dewPerSecond: 3 },
  ruins: { name: '遗迹', affinity: 7 },
} as const
export type TileElement = keyof typeof tileElements
type SpecialTile = Exclude<TileElement, 'normal'>
export type WorldTile = {
  id: number
  col: number
  row: number
  height: 0 | 1
  element: TileElement
  neighbors: number[]
}

// A path is indexed by the spawn row, from the right bank to the tree.
// Both wave and path offsets are zero based, as in Battle.
type PathPhase = { fromWave: number; paths: number[][] }
type Layout =
  | { kind: 'hex'; modules: { center: number; ring: number[] }[] }
  | { kind: 'islands'; bridges: [number, number][] }
  | { kind: 'dynamic' }
export type MapKind = Layout['kind']
export type WorldMap = Layout & { tiles: WorldTile[]; phases: PathPhase[] }

const cell = (col: number, row: number) => row * BOARD_COLS + col
const lanes = Array.from({ length: BOARD_ROWS }, (_, row) => row)

export function worldTileAt(map: WorldMap, col: number, row: number) {
  if (isBoardCell(col, row)) return map.tiles.find(t => t.id === cell(col, row))
}

export function pathsForWave(map: WorldMap, wave: number) {
  if (!Number.isInteger(wave) || wave < 0) throw new RangeError('Invalid wave index')
  let phase = map.phases[0]
  for (const next of map.phases) {
    if (next.fromWave > wave) break
    phase = next
  }
  return phase.paths
}

// Ground effects apply to walkers. Only an occupied cell earns dew or grants
// its guard bonuses. A high platform adds one cell of range on any element.
export function tileEffects(tile: WorldTile, guardElement?: number) {
  const effect = tileElements[tile.element]
  const reaction = guardElement !== undefined && 'affinity' in effect
    ? react(effect.affinity, guardElement) : undefined
  return {
    rangeBonus: tile.height,
    damage: 'damage' in effect ? effect.damage : 1,
    actionRate: 'actionRate' in effect ? effect.actionRate : 1,
    dewPerSecond: 'dewPerSecond' in effect ? effect.dewPerSecond : 0,
    groundDps: 'groundDps' in effect ? effect.groundDps : 0,
    groundSpeed: 'groundSpeed' in effect ? effect.groundSpeed : 1,
    reaction,
  }
}

// The first walker to enter a portal per wave is sent back along its actual
// path. The caller owns the per-wave set, so runs never mutate the map.
export function crossPortal(tile: WorldTile, path: readonly number[], spent: Set<number>) {
  const step = path.indexOf(tile.id)
  if (tile.element !== 'portal' || step <= 0 || spent.has(tile.id)) return
  spent.add(tile.id)
  return path[Math.max(0, step - tileElements.portal.rewind)]
}

type Roll = (limit: number) => number
function roller(seed: number): Roll {
  const random = rng(seed)
  return limit => Math.floor(random() * limit)
}

function makeTiles(kind: MapKind, roll: Roll) {
  const highMiddle = roll(2) === 0
  const tiles: WorldTile[] = []
  for (const row of lanes) {
    for (let col = 0; col < BOARD_COLS; col++) {
      if (kind === 'islands' && (col === 3 || col === 6)) continue
      const high = kind === 'islands' && (col === 4 || col === 5) === highMiddle
      tiles.push({ id: cell(col, row), col, row, height: high ? 1 : 0, element: 'normal', neighbors: [] })
    }
  }
  const byId = new Map(tiles.map(t => [t.id, t]))
  for (const tile of tiles) {
    const { col, row } = tile
    const add = (x: number, y: number) => {
      if (isBoardCell(x, y) && byId.has(cell(x, y))) tile.neighbors.push(cell(x, y))
    }
    add(col, row - 1)
    add(col, row + 1)
    for (const dx of [-1, 1]) {
      add(col + dx, row)
      // Odd columns of the hex grid are shifted down half a cell.
      if (kind === 'hex') add(col + dx, row + (col % 2 ? 1 : -1))
    }
  }
  return { tiles, byId }
}

function hexMap(tiles: Map<number, WorldTile>, roll: Roll): Layout & { phases: PathPhase[] } {
  const modules = [1, 4, 7].map(col => {
    const center = cell(col, 1 + roll(BOARD_ROWS - 2))
    return { center, ring: [...tiles.get(center)!.neighbors] }
  })
  const paths = lanes.map(row => {
    const down = row === 0 || (row < BOARD_ROWS - 1 && roll(2) === 0)
    const bend = (down ? 6 : 7) - 2 * roll(3)
    return Array.from({ length: BOARD_COLS }, (_, i) => {
      const col = BOARD_COLS - 1 - i
      return cell(col, col === bend ? row + (down ? 1 : -1) : row)
    })
  })
  return { kind: 'hex', modules, phases: [{ fromWave: 0, paths }] }
}

// At a bank or switch the path can turn vertically before continuing west.
function turn(path: number[], col: number, row: number, to: number) {
  path.push(cell(col, row))
  while (row !== to) {
    row += Math.sign(to - row)
    path.push(cell(col, row))
  }
}

function islandMap(tiles: Map<number, WorldTile>, roll: Roll): Layout & { phases: PathPhase[] } {
  const bridges: [number, number][] = []
  // Two crossings per gap. Every platform is connected, including off-path cells.
  const crossings = (col: number) => {
    const rows = [roll(2), BOARD_ROWS - 1 - roll(2)]
    for (const row of rows) {
      const a = cell(col, row), b = cell(col - 2, row)
      bridges.push([a, b])
      tiles.get(a)!.neighbors.push(b)
      tiles.get(b)!.neighbors.push(a)
    }
    return rows
  }
  const east = crossings(7), west = crossings(4)
  const paths = lanes.map(row => {
    const side = row === 2 ? roll(2) : Number(row > 2)
    const a = east[side], b = west[side]
    const path = [cell(8, row)]
    turn(path, 7, row, a)
    path.push(cell(5, a))
    turn(path, 4, a, b)
    turn(path, 2, b, row)
    path.push(cell(1, row), cell(0, row))
    return path
  })
  return { kind: 'islands', bridges, phases: [{ fromWave: 0, paths }] }
}

function dynamicMap(waves: number, roll: Roll): Layout & { phases: PathPhase[] } {
  // Keep three readable route-change moments, while deriving each map from a
  // wider family of forks and detour lengths. The previous `roll(3)` made all
  // dynamic maps collapse into the same three whole-map signatures.
  const start = roll(6)
  const style = roll(4)
  const phases = [0, 1, 2].map(i => {
    const fork = 5 + (start + i * (1 + style % 3)) % 4
    const detour = 2 + (style + i) % 3
    const paths = lanes.map(row => {
      const direction = (style + i) % 2 ? -1 : 1
      const next = row === 0 ? 1 : row === BOARD_ROWS - 1 ? row - 1 : row + direction
      const returnCol = fork - detour
      const path: number[] = []
      for (let col = BOARD_COLS - 1; col > fork; col--) path.push(cell(col, row))
      turn(path, fork, row, next)
      for (let col = fork - 1; col > returnCol; col--) path.push(cell(col, next))
      turn(path, returnCol, next, row)
      for (let col = returnCol - 1; col >= 0; col--) path.push(cell(col, row))
      return path
    })
    return { fromWave: Math.floor(waves * i / 3), paths }
  })
  return { kind: 'dynamic', phases }
}

const accents: SpecialTile[] = ['rock', 'energy', 'frost', 'resource', 'portal', 'ruins', 'lava', 'storm']

function makeMap(kind: MapKind, seed: number, waves: number, theme: SpecialTile, accent: SpecialTile): WorldMap {
  const roll = roller(seed ^ 0x59ad)
  const { tiles, byId } = makeTiles(kind, roll)
  const layout = kind === 'hex' ? hexMap(byId, roll)
    : kind === 'islands' ? islandMap(byId, roll) : dynamicMap(waves, roll)
  // Ground hazards and targets must be on a route. Keep the entry, exit and
  // old tree position clear. Sampling without replacement also bounds RNG work.
  const routes = new Set(layout.phases.flatMap(phase => phase.paths.flat()))
  const available = tiles.filter(t => t.col > 0 && t.col < 7 && t.id !== cell(2, 2) && routes.has(t.id))
  for (const element of [theme, theme, theme, accent, accent, accents[roll(8)], accents[roll(8)]]) {
    const [tile] = available.splice(roll(available.length), 1)
    tile.element = element
  }
  return { ...layout, tiles }
}

type WorldPlan = {
  id: string
  name: string
  story: string
  theme: SpecialTile
  element: number
  weather: readonly number[]
  families: readonly number[]
  routes: readonly { boss: number; names: string[] }[]
}

const route = (boss: number, ...names: string[]) => ({ boss, names })

// Each route finishes at a named stronghold. The middle and penultimate
// encounters are elite formations. Boss and family ids use the base bestiary.
const worldPlans = [
  {
    id: 'forest', name: '星芽森林', theme: 'resource', element: 0,
    story: '晨露沿着树根逆流。循着发光的足迹穿过林海，唤醒守护第一颗星芽的古树。',
    weather: [0, 2, 1], families: [0, 1, 6, 3, 7, 12],
    routes: [
      route(bossId(0, 1), '星芽初醒', '苔衣小径', '鹿鸣浅滩', '露珠哨所', '萤灯桥', '卷叶溪', '荆棘关', '枯枝庭院'),
      route(bossId(7, 0), '风信子坡', '蝶翼泉', '林间旧碑', '蜂巢栈道', '蓝莓渡口', '软泥洼', '月桂营地', '雾纱温室'),
      route(bossId(10, 0), '树梢车站', '琥珀花房', '蕨叶阶梯', '赤伞隘口', '水车磨坊', '空壳村', '巢穴回廊', '守夜岗', '不眠花谷'),
      route(bossId(0, 0), '星粉河岸', '金穗林场', '旧巢岔路', '禁果篱墙', '根脉暗道', '环木浅井', '落叶祭坛', '树心卫门', '断枝王庭'),
    ],
  },
  {
    id: 'canyon', name: '烈焰峡谷', theme: 'lava', element: 2,
    story: '火种正沿裂谷向林地蔓延。截断运煤车队，夺回熔炉里的星舟引擎。',
    weather: [0, 5, 4], families: [2, 5, 1, 7, 10, 13],
    routes: [
      route(bossId(2, 0), '红砂入口', '余温石床', '炭火营盘', '飞灰岗楼', '燧石古道', '干涸河湾', '硫磺关', '火舌哨塔'),
      route(bossId(9, 2), '碎陶集市', '玻璃沙丘', '火蚁巢', '赤铜矿口', '黑曜浮桥', '沸泉口', '灼风壁垒', '裂谷侯府'),
      route(bossId(8, 2), '硝烟驿站', '焦岩坡道', '赤潮堤坝', '煤车岔口', '铁索渡', '熔金水道', '炼钢前庭', '流星坩埚'),
      route(bossId(2, 2), '余烬营地', '烟柱林', '炉渣山', '爆裂石门', '熔岩瀑', '风箱塔', '火山喉口', '赤焰禁军', '燎原帅帐'),
    ],
  },
  {
    id: 'isles', name: '永冻群岛', theme: 'frost', element: 3,
    story: '航海钟冻在海底。护住冰桥，沿着鲸歌逐岛点亮航标，找回北海的春信。',
    weather: [3, 1, 5], families: [3, 9, 13, 4, 8, 11],
    routes: [
      route(bossId(6, 3), '白帆港', '雪绒沙滩', '浮冰水道', '冰锚前哨', '蓝鲸骨架', '霜花海峡', '海豹礁', '暗礁船坞'),
      route(bossId(1, 1), '雾凇浅湾', '潮声洞', '驯鹿冰原', '寒潮堤', '海盐冰窟', '风雪渡轮', '冰封钟楼', '沉钟海沟'),
      route(bossId(7, 3), '极光航线', '雪盲岬', '碎雪码头', '冰镜迷津', '霜羽栈桥', '高悬灯塔', '长雾关', '幻雪冰宫'),
      route(bossId(3, 3), '松针信箱', '北风邮路', '霜铃广场', '白熊驿站', '浮岛天梯', '寒晶矿脉', '雪幕长廊', '冰刃护城河', '寒冕王座'),
    ],
  },
  {
    id: 'wastes', name: '雷鸣荒原', theme: 'storm', element: 4,
    story: '旧天线送来断续的求救声。穿过逐雷群兽，在风暴汇合前接通荒原上的引雷塔。',
    weather: [4, 1, 0], families: [1, 8, 3, 12, 15, 4],
    routes: [
      route(bossId(4, 1), '野风草浪', '枯木雷痕', '辙印岔道', '沙暴前线', '雨燕营', '风车牧场', '落雷峡口', '惊兽石圈'),
      route(bossId(6, 4), '磁砂盆地', '轰鸣丘', '黄铜导线', '风筝山寨', '带电湖', '雨幕孤帆', '绝缘石堤', '雷礁高台'),
      route(bossId(9, 4), '闪光断崖', '风暴信标', '星火长坡', '线圈要塞', '倒悬云河', '青电瀑', '狭光门', '天裂祭场'),
      route(bossId(4, 4), '无人车队', '霹雳古道', '聚云石阵', '疾风营垒', '云间索桥', '避雷针林', '万钧平台', '风眼卫城', '鸣霆之巅'),
    ],
  },
  {
    id: 'ruins', name: '机械遗迹', theme: 'energy', element: 1,
    story: '荒原尽头的工坊仍在制造潮群。重接齿轮，借沉睡的升降机抵达星舟控制室。',
    weather: [4, 5, 2], families: [10, 5, 15, 2, 13, 11],
    routes: [
      route(bossId(8, 1), '锈蚀大门', '旧履带', '维修井', '巡逻机库', '黄铜隧道', '铁轨转盘', '零件高墙', '星铁货场'),
      route(bossId(10, 4), '蒸汽街区', '冷凝水槽', '棘轮桥', '装配工位', '回收天井', '深层泵房', '封锁闸', '昼夜工厂'),
      route(bossId(1, 4), '废弃船台', '钟表大厅', '液压坡道', '齿轮哨站', '回声管线', '发条回廊', '水银阀门', '共振机房'),
      route(bossId(8, 4), '空轨总站', '磁浮升降梯', '深蓝电池', '脉冲方阵', '信号转台', '断电走廊', '铆钉栈道', '主控内门', '星陨中枢'),
    ],
  },
  {
    id: 'frontier', name: '虚空边境', theme: 'ruins', element: 2,
    story: '星图最后一笔落在裂隙另一端。穿过折叠的航路，在长夜吞没群星前把星芽送回故土。',
    weather: [5, 3, 4], families: [14, 11, 8, 15, 6, 9],
    routes: [
      route(bossId(11, 3), '黄昏边站', '无重力港', '漂流信笺', '暗星哨卡', '余光石带', '破碎星环', '霜夜回廊', '夜幕城门'),
      route(bossId(5, 2), '暮色航标', '吞光井', '时差裂缝', '黑潮漩涡', '星砂漏斗', '熄灯长街', '逆行阶梯', '蚀星祭坛'),
      route(bossId(3, 4), '镜像庭院', '无声瀑布', '倒影山', '棱镜关', '忘却花园', '星海孤岛', '航迹交点', '零时防线', '碎冠圣殿'),
      route(bossId(11, 4), '失落船歌', '永夜航线', '深空栈道', '裂隙守军', '五脉星图', '往日之门', '归航灯火', '最后的界碑', '长夜尽头'),
    ],
  },
] as const satisfies readonly WorldPlan[]

export type WorldId = typeof worldPlans[number]['id']

export type ChallengeObjective =
  | { kind: 'timed'; seconds: number }
  | { kind: 'escort'; unit: string; hp: number; path: number[] }
  | { kind: 'resources'; limit: number }
  | { kind: 'protect'; tiles: number[] }
  | { kind: 'kill'; enemyId: number; count: number }
  | { kind: 'reaction'; reaction: Reaction; count: number }
  | { kind: 'guards'; limit: number }

export type WorldObjective = ChallengeObjective | { kind: 'defend' } | { kind: 'rush'; bosses: number[] }
type MainObjective = { kind: 'defend' } | Exclude<ChallengeObjective, { kind: 'kill' | 'guards' | 'protect' }>

type Encounter = {
  id: string
  name: string
  seed: number
  map: WorldMap
  weather: number
  mod: number
  scale: number
  waves: Spawn[][]
}

export type WorldLevel = Encounter & {
  worldId: WorldId
  index: number // global, zero based
  number: number // within this world, one based
} & (
  | { kind: 'normal' | 'elite'; objective: MainObjective }
  | { kind: 'boss'; boss: number; objective: Extract<ChallengeObjective, { kind: 'kill' }> }
)

export type World = {
  id: WorldId
  name: string
  story: string
  theme: SpecialTile
  levels: WorldLevel[]
}

export type SpecialChallenge = Encounter & {
  kind: 'challenge'
  worldId: WorldId
  objective: ChallengeObjective
}

export type BossRush = Encounter & {
  kind: 'bossRush'
  objective: { kind: 'rush'; bosses: number[] }
}

function seedFor(id: string) {
  let seed = 7919
  for (const char of id) seed = (Math.imul(seed, 31) + char.charCodeAt(0)) >>> 0
  return seed
}

const formations = [
  [0, 1, 2, 3, 4], [0, 4, 1, 3, 2], [2, 1, 2, 3, 0, 4],
  [0, 2, 4, 1, 3], [0, 0, 3, 3, 1, 4, 2], [0, 1, 2, 3, 4, 3, 2, 1],
]

// The campaign has its own difficulty curve. Passing a new index through
// makeLevel/waveScale would clamp it to 47 or scale it against only 48 levels.
function makeWaves(plan: WorldPlan, seed: number, count: number, depth: number,
  kind: WorldLevel['kind'] | 'challenge', objective: WorldObjective): Spawn[][] {
  const elite = kind === 'elite'
  return Array.from({ length: count }, (_, wave) => {
    const roll = roller(seed + wave * 131)
    const rows = formations[roll(formations.length)]
    const offset = roll(BOARD_ROWS)
    const size = 5 + Math.floor(depth * 8 + wave * (0.9 + depth * 0.35)) + (elite ? 2 : 0)
    const interval = Math.min(16 / (size - 1), (1.18 - depth * 0.46) * (elite ? 0.8 : 1))
    const spawns: Spawn[] = []
    for (let i = 0; i < size; i++) {
      const row = (rows[i % rows.length] + offset + Math.floor(i / rows.length)) % BOARD_ROWS
      const local = plan.families[roll(depth < 0.025 ? 2 : plan.families.length)]
      const family = depth > 0.1 && roll(4) === 0 ? roll(16) : local
      const element = roll(2) ? plan.element : roll(5)
      const rank = elite && i % 5 === 0 ? 2 : depth < 0.025 ? 0
        : roll(100) < depth * 15 ? 2 : roll(100) < 20 + depth * 25 ? 1 : 0
      spawns.push({ id: mobId(family, element, rank), row, at: i * interval })
    }
    if (kind === 'boss' && objective.kind === 'kill' && wave === count - 1) {
      spawns.push({ id: objective.enemyId, row: 2, at: 6 })
    }
    // Designated prey must actually arrive, regardless of random family rolls.
    if (kind === 'challenge' && objective.kind === 'kill' && wave >= count - objective.count) {
      spawns.push({ id: objective.enemyId, row: offset, at: 4 })
    }
    return spawns.sort((a, b) => a.at - b.at)
  })
}

const mainCount = worldPlans.reduce((sum, plan) =>
  sum + plan.routes.reduce((n, section) => n + section.names.length, 0), 0)
const mapKinds: MapKind[] = ['hex', 'islands', 'dynamic']

// Twelve non-boss stages per world use a secondary victory condition. Four
// modes appear three times in every world, with the gaps intentionally spread
// across the route so the opening tutorial remains a plain defense.
const mainSpecialSlots = [5, 7, 9, 11, 14, 16, 18, 20, 23, 25, 27, 29]
const mainSpecialKinds = ['escort', 'resources', 'reaction', 'timed'] as const
const mainReactionByWorld: readonly Reaction[] = ['life', 'lava', 'frozen', 'current', 'firestorm', 'void']

function mainObjective(
  plan: WorldPlan,
  chapter: number,
  index: number,
  map: WorldMap,
  depth: number,
  nonBossOrdinal: number,
): MainObjective {
  const slot = mainSpecialSlots.indexOf(nonBossOrdinal)
  if (slot < 0) return { kind: 'defend' }
  const kind = mainSpecialKinds[(slot + chapter) % mainSpecialKinds.length]
  if (kind === 'escort') {
    const row = (chapter + index) % BOARD_ROWS
    return {
      kind,
      unit: `${plan.name}补给车`,
      hp: Math.round(1150 + chapter * 100 + depth * 500),
      path: [...pathsForWave(map, 0)[row]].reverse(),
    }
  }
  if (kind === 'resources') {
    // Main stages still impose a real budget, while leaving room for the
    // regular build and one evolution in the longer late-world sieges.
    return { kind, limit: Math.round(3500 + chapter * 350 + depth * 2200) }
  }
  if (kind === 'reaction') {
    return { kind, reaction: mainReactionByWorld[chapter], count: 2 + Math.floor(depth * 2) }
  }
  return { kind, seconds: Math.round(175 + chapter * 12 + depth * 55) }
}

function buildWorlds(): World[] {
  let index = 0
  return worldPlans.map((plan, chapter) => {
    const levels: WorldLevel[] = []
    let nonBossOrdinal = 0
    for (const section of plan.routes) {
      const last = section.names.length - 1
      section.names.forEach((name, i) => {
        const number = levels.length + 1
        const id = `world-${plan.id}-${String(number).padStart(2, '0')}`
        const seed = seedFor(id)
        const depth = index / (mainCount - 1)
        const kind = i === last ? 'boss' : i === 3 || i === last - 1 ? 'elite' : 'normal'
        const count = kind === 'elite' ? 20 : index < 5 ? 10 : 15
        const mapKind = mapKinds[(number - 1 + chapter) % mapKinds.length]
        const map = makeMap(mapKind, seed, count, plan.theme, accents[index % accents.length])
        if (kind !== 'boss') nonBossOrdinal++
        const stage = {
          id, name, seed, map, worldId: plan.id, index, number,
          mod: index % 12, weather: plan.weather[(number - 1) % plan.weather.length],
          scale: 0.72 + depth * 1.6 + depth ** 3 + (kind === 'normal' ? 0 : 0.15),
        }
        if (kind === 'boss') {
          const objective = { kind: 'kill', enemyId: section.boss, count: 1 } as const
          levels.push({ ...stage, kind, boss: section.boss, objective,
            waves: makeWaves(plan, seed, count, depth, kind, objective) })
        } else {
          const objective = mainObjective(plan, chapter, index, map, depth, nonBossOrdinal)
          levels.push({ ...stage, kind, objective, waves: makeWaves(plan, seed, count, depth, kind, objective) })
        }
        index++
      })
    }
    return { id: plan.id, name: plan.name, story: plan.story, theme: plan.theme, levels }
  })
}

export const worlds = buildWorlds()
export const mainLevels = worlds.flatMap(world => world.levels)

type ChallengePlan =
  | Exclude<ChallengeObjective, { kind: 'escort' | 'protect' }>
  | { kind: 'escort'; unit: string; hp: number; row: number }
  | { kind: 'protect'; element: SpecialTile; count: number }

function challenge(worldId: WorldId, key: string, name: string, kind: MapKind, rule: ChallengePlan): SpecialChallenge {
  const chapter = worldPlans.findIndex(w => w.id === worldId)
  const plan = worldPlans[chapter]
  const id = 'challenge-' + key, seed = seedFor(id)
  const accent = rule.kind === 'protect' ? rule.element
    : rule.kind === 'reaction' && rule.reaction === 'lava' ? 'rock'
    : rule.kind === 'reaction' && rule.reaction === 'void' ? 'ruins' : accents[seed % accents.length]
  let count = 6 + Math.floor(chapter / 2)
  const map = makeMap(kind, seed, count, plan.theme, accent)
  let objective: ChallengeObjective
  if (rule.kind === 'escort') {
    // The convoy marches out from the tree, one edge per cleared wave.
    const path = [...pathsForWave(map, 0)[rule.row]].reverse()
    count = path.length - 1
    objective = { kind: 'escort', unit: rule.unit, hp: rule.hp, path }
  } else if (rule.kind === 'protect') {
    const tiles = map.tiles.filter(t => t.element === rule.element)
      .sort((a, b) => a.col - b.col).slice(0, rule.count).map(t => t.id)
    objective = { kind: 'protect', tiles }
  } else objective = rule
  return {
    id, worldId, name, kind: 'challenge', seed, map, objective,
    weather: plan.weather[seed % plan.weather.length], mod: seed % 12, scale: 1 + chapter * 0.24,
    waves: makeWaves(plan, seed, count, (chapter + 1) / worlds.length, 'challenge', objective),
  }
}

export const specialChallenges: SpecialChallenge[] = [
  challenge('forest', 'first-light', '晨光竞速', 'hex', { kind: 'timed', seconds: 150 }),
  challenge('forest', 'dew-cart', '护送采露车', 'islands', { kind: 'escort', unit: '采露车', hp: 900, row: 2 }),
  challenge('forest', 'nursery', '幼苗保卫战', 'dynamic', { kind: 'protect', element: 'resource', count: 1 }),
  challenge('canyon', 'ration', '余烬配给', 'islands', { kind: 'resources', limit: 1200 }),
  challenge('canyon', 'magma', '点燃地脉', 'hex', { kind: 'reaction', reaction: 'lava', count: 4 }),
  challenge('canyon', 'artillery', '截断炮队', 'dynamic', { kind: 'kill', enemyId: mobId(5, 2, 2), count: 3 }),
  challenge('isles', 'thin-ice', '薄冰小队', 'islands', { kind: 'guards', limit: 8 }),
  challenge('isles', 'last-mail', '送春信', 'hex', { kind: 'escort', unit: '雪橇邮差', hp: 1050, row: 1 }),
  challenge('isles', 'thaw', '解冻倒计时', 'dynamic', { kind: 'timed', seconds: 160 }),
  challenge('wastes', 'lightning', '雷池接力', 'dynamic', { kind: 'reaction', reaction: 'current', count: 5 }),
  challenge('wastes', 'beacons', '守住双塔', 'hex', { kind: 'protect', element: 'energy', count: 2 }),
  challenge('wastes', 'raiders', '追猎影貂', 'islands', { kind: 'kill', enemyId: mobId(8, 4, 2), count: 4 }),
  challenge('ruins', 'shutdown', '停机检修', 'dynamic', { kind: 'resources', limit: 1100 }),
  challenge('ruins', 'squad', '精密编组', 'hex', { kind: 'guards', limit: 7 }),
  challenge('ruins', 'cargo', '核心转运', 'islands', { kind: 'escort', unit: '运芯机', hp: 1200, row: 3 }),
  challenge('ruins', 'drills', '拆除掘机', 'dynamic', { kind: 'kill', enemyId: mobId(10, 1, 2), count: 5 }),
  challenge('frontier', 'detonation', '引爆虚空', 'hex', { kind: 'reaction', reaction: 'void', count: 6 }),
  challenge('frontier', 'eclipse', '日蚀之前', 'dynamic', { kind: 'timed', seconds: 180 }),
  challenge('frontier', 'anchors', '守护时空锚', 'islands', { kind: 'protect', element: 'ruins', count: 2 }),
  challenge('frontier', 'outpost', '孤星前哨', 'dynamic', { kind: 'guards', limit: 6 }),
]

export const bossRushTitle = '八大王座'

function buildBossRush(): BossRush {
  const id = 'boss-rush', seed = seedFor(id)
  // Keep the first stronghold for each form, including its element and escorts.
  const remaining = new Set(bossIds)
  const lineup = []
  for (const route of [1, 3]) {
    for (const plan of worldPlans) {
      const { boss } = plan.routes[route]
      if (remaining.delete(bossForm(boss))) lineup.push({ plan, boss })
    }
  }
  const bosses = lineup.map(({ boss }) => boss)
  const formation = [0, -1, 1, -2, 2]
  const waves = lineup.map(({ plan, boss }, i) => {
    const bossRow = (i * 2 + 2) % BOARD_ROWS
    const wave: Spawn[] = [{ id: boss, row: bossRow, at: 0 }]
    // Five-lane squads start in the boss's lane, then shift their lead
    // lane. The second half adds a third elite without dropping the fodder.
    const interval = 2.7 - i * .125
    for (let n = 0; n < 12 + 2 * i; n++) {
      const squad = Math.floor(n / BOARD_ROWS), slot = n % BOARD_ROWS
      const row = (bossRow + squad * 2 + formation[slot] + BOARD_ROWS) % BOARD_ROWS
      const family = plan.families[(n + i * 2) % plan.families.length]
      const elite = slot === 0 || slot === 2 || (i >= lineup.length / 2 && slot === 4)
      const rank = elite ? 2 : slot === 1 ? 0 : 1
      const element = elite ? monsters[boss].el : (plan.element + squad + slot) % 5
      wave.push({ id: mobId(family, element, rank), row, at: .35 + squad * interval + slot * .21 })
    }
    return wave
  })
  return {
    id, name: bossRushTitle + ' · Boss 连战', kind: 'bossRush', seed, waves, objective: { kind: 'rush', bosses },
    map: makeMap('dynamic', seed, waves.length, 'energy', 'portal'), weather: 5, mod: 6, scale: 4.2,
  }
}

export const bossRush = buildBossRush()

export function describeObjective(goal: WorldObjective) {
  switch (goal.kind) {
    case 'defend': return '守住树心，清除所有波次'
    case 'timed': return `${goal.seconds} 秒内清除所有波次`
    case 'escort': return `护送${goal.unit}抵达终点，每清除一波前进一格`
    case 'resources': return `累计消耗不超过 ${goal.limit} 灵露，回收不抵扣`
    case 'protect': return '禁止敌人踏入' + goal.tiles.map(id =>
      `第 ${Math.floor(id / BOARD_COLS) + 1} 行第 ${id % BOARD_COLS + 1} 列`).join('、')
    case 'kill': return `击败${monsters[goal.enemyId].name} × ${goal.count}`
    case 'reaction': return `触发「${recipes[goal.reaction].name}」${goal.count} 次`
    case 'guards': return `同时在场的守卫不超过 ${goal.limit} 名`
    case 'rush': return `连续击败全部 ${goal.bosses.length} 位首领，期间保留阵容与树心`
  }
}

// Read a run snapshot without putting mutable progress on shared level data.
// spent and peakGuards are cumulative, so refunds and deaths cannot erase a breach.
export type WorldProgress = {
  outcome: 'playing' | 'won' | 'lost'
  seconds: number
  spent: number
  peakGuards: number
  breachedTiles: ReadonlySet<number>
  kills: ReadonlyMap<number, number>
  reactions: ReadonlyMap<Reaction, number>
  clearedWaves: number
  escortHp: number
}

export function objectiveStatus(goal: WorldObjective, run: WorldProgress): 'pending' | 'won' | 'failed' {
  if (run.outcome === 'lost') return 'failed'
  let met = true
  switch (goal.kind) {
    case 'defend': break
    case 'timed': if (run.seconds > goal.seconds + 1e-9) return 'failed'; break
    case 'resources': if (run.spent > goal.limit) return 'failed'; break
    case 'guards': if (run.peakGuards > goal.limit) return 'failed'; break
    case 'protect': if (goal.tiles.some(id => run.breachedTiles.has(id))) return 'failed'; break
    case 'escort':
      if (run.escortHp <= 0) return 'failed'
      met = run.clearedWaves >= goal.path.length - 1
      break
    case 'kill': met = (run.kills.get(goal.enemyId) ?? 0) >= goal.count; break
    case 'reaction': met = (run.reactions.get(goal.reaction) ?? 0) >= goal.count; break
    case 'rush': met = goal.bosses.every(id => (run.kills.get(id) ?? 0) > 0); break
  }
  if (run.outcome === 'playing') return 'pending'
  return met ? 'won' : 'failed'
}

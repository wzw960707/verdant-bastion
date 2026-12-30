import { BOARD_COLS, BOARD_ROWS, isBoardCell } from './grid'

// Families refer to content.behaviors, independent of rank and element. The
// representative stats are for new spawns, not overrides for existing saves.
export const enemyTypes = {
  raider: {
    name: '突袭者', families: [0, 1, 12], hp: 61, speed: .42, atk: 12,
    tactic: '每 4 秒冲刺 1 秒，移速提高 65%', counter: '在冲刺前定身，留出第二道防线',
  },
  heavy: {
    name: '重装者', families: [2, 13], hp: 155, speed: .225, atk: 16,
    tactic: '甲壳减免 28% 伤害', counter: '用穿甲攻击绕过甲壳',
  },
  flyer: {
    name: '飞行者', families: [3], hp: 64, speed: .38, atk: 16,
    tactic: '飞越阻拦并避开地面攻击', counter: '在后排部署对空射手',
  },
  engineer: {
    name: '工程者', families: [5, 10], hp: 115, speed: .24, atk: 22,
    tactic: '入场 3 秒后架起 45 点护盾，之后每 6 秒修复', counter: '在修复前集火或用穿甲攻击',
  },
  summoner: {
    name: '召唤者', families: [9, 11], hp: 104, speed: .24, atk: 16,
    tactic: '每 5 秒召来一名突袭者，最多同时维持 3 名', counter: '越过前排优先击倒召唤者',
  },
  siphoner: {
    name: '吸能者', families: [4, 14, 15], hp: 88, speed: .345, atk: 16,
    tactic: '命中时吸取至多 12 灵露，按实得量的两倍回血', counter: '提前花掉灵露，用护盾格挡攻击',
  },
  stalker: {
    name: '潜行者', families: [8], hp: 85, speed: .37, atk: 16,
    tactic: '进入前五列前潜行，可绕过阻拦和锁定', counter: '用范围攻击或揭隐技能拦截',
  },
  mutant: {
    name: '变异者', families: [6, 7], hp: 96, speed: .32, atk: 16,
    tactic: '半血时蜕变一次，获得 24 点护盾，移速与攻击提高 30%', counter: '在半血前蓄力，一击越过蜕变期',
  },
} as const

export type EnemyType = keyof typeof enemyTypes
export const enemyTypeIds = Object.keys(enemyTypes) as EnemyType[]

export function enemyTypeFor(family: number) {
  return enemyTypeIds.find(id => (enemyTypes[id].families as readonly number[]).includes(family))
}

// The host supplies live counts for this summoner and for the whole board.
// update summon counts synchronously, including when a large tick spans two casts.
export interface EnemyField {
  energy: number
  readonly livingSummons: number
  readonly population: number
  summon(type: EnemyType, row: number): void
}

function reinforce(field: EnemyField, type: EnemyType, row: number, count: number) {
  const n = Math.min(count, 3 - field.livingSummons, 70 - field.population)
  // Consecutive lanes fan back toward the board at the bottom edge.
  const step = row + n <= BOARD_ROWS ? 1 : -1
  for (let i = 0; i < n; i++) field.summon(type, row + step * i)
}

function drain(field: EnemyField, amount: number) {
  const taken = Math.max(0, Math.min(field.energy, amount))
  field.energy -= taken
  return taken
}

const epsilon = 1e-9
const valid = (n: number) => Number.isFinite(n) && n > 0

/** One instance per ordinary enemy. Distances are board cells, time is in seconds. */
export class EnemyBehavior {
  readonly stats
  readonly max: number
  hp: number
  shield = 0
  age = 0
  mutated = false
  private revealedUntil = 0
  private emerged = false
  private next: number

  constructor(readonly type: EnemyType, max: number = enemyTypes[type].hp) {
    this.stats = enemyTypes[type]
    this.max = this.hp = valid(max) ? max : this.stats.hp
    this.next = type === 'engineer' ? 3 : 5
  }

  get hidden() {
    return this.type === 'stalker' && !this.emerged && this.age + epsilon >= this.revealedUntil
  }
  get flying() { return this.type === 'flyer' }
  get bypassesBlockers() { return this.flying || this.hidden }
  get speed() {
    const rushing = this.type === 'raider' && (this.age + epsilon) % 4 < 1
    return this.stats.speed * (rushing ? 1.65 : this.mutated ? 1.3 : 1)
  }
  get attack() { return this.stats.atk * (this.mutated ? 1.3 : 1) }

  reveal(seconds: number) {
    if (valid(seconds)) this.revealedUntil = Math.max(this.revealedUntil, this.age + seconds)
  }

  tick(dt: number, field: EnemyField, position: { x: number; y: number }) {
    if (!valid(dt) || !this.hp) return
    this.age += dt
    if (position.x < 5) this.emerged = true
    if (this.type !== 'engineer' && this.type !== 'summoner') return
    while (this.next <= this.age + epsilon) {
      if (this.type === 'engineer') {
        this.shield = 45
        this.next += 6
      } else {
        reinforce(field, 'raider', position.y, 1)
        this.next += 5
      }
    }
  }

  /** Call only after an unblocked strike. */
  onStrike(field: EnemyField) {
    if (this.type !== 'siphoner' || !this.hp) return 0
    const taken = drain(field, 12)
    this.hp = Math.min(this.max, this.hp + taken * 2)
    return taken
  }

  damage(amount: number, hit: { pierce?: boolean; area?: boolean; groundOnly?: boolean } = {}) {
    if (!this.hp || !valid(amount) || (this.hidden && !hit.area) || (this.flying && hit.groundOnly)) return 0
    if (!hit.pierce) {
      if (this.type === 'heavy') amount *= .72
      const absorbed = Math.min(amount, this.shield)
      this.shield -= absorbed
      amount -= absorbed
    }
    const lost = Math.min(amount, this.hp)
    this.hp -= lost
    if (this.type === 'mutant' && !this.mutated && this.hp > 0 && this.hp <= this.max / 2) {
      this.mutated = true
      this.shield = 24
    }
    return lost
  }
}

export type BossPhase = 1 | 2 | 3
export const phaseThresholds = [.68, .34] as const
const rushRecovery = [.65, .52, .4] as const
export type BossCell = { readonly col: number; readonly row: number }
type Pattern = 'point' | 'pair' | 'sweep' | 'cross' | 'diagonal' | 'lane' | 'column' | 'axes' | 'board'
type Status = 'frozen' | 'jam' | 'scorch' | 'poison'
type Effect =
  | { kind: Status | 'rupture' | 'swallow' | 'delay'; seconds: number }
  | { kind: 'summon'; type: EnemyType; count: number }
  | { kind: 'drain' | 'shield' | 'heal' | 'leech'; amount: number }
  | { kind: 'strike' }

type WeakPoint<Id extends string> = {
  readonly id: Id
  readonly name: string
  readonly x: number
  readonly y: number
  readonly radius: number
  readonly hp: number
}

export interface BossSkill<Id extends string = BossPartId> {
  readonly part: WeakPoint<Id>
  readonly name: string
  readonly hint: string
  readonly pattern: Pattern
  readonly windup: number
  readonly recovery: number
  readonly damage: number
  readonly effect: Effect
}

interface BossDefinition {
  name: string
  color: string
  hp: number
  speed: number
  atk: number
  phases: readonly [BossSkill<string>, BossSkill<string>, BossSkill<string>]
}

// Weak points and the artwork use the same 160 × 160 logical sprite space.
function part<Id extends string>(id: Id, name: string, x: number, y: number, radius: number, hp: number) {
  return { id, name, x, y, radius, hp }
}

// Each phase unlocks its signature attack and retains surviving earlier attacks.
export const bosses = {
  lava: {
    name: '熔岩巨兽', color: '#ff8340', hp: 960, speed: .17, atk: 50,
    phases: [
      { part: part('gauntlet', '碎岩重拳', 32, 104, 14, 115),
        name: '崩地拳', hint: '横砸三格，裂地 4 秒，阻止部署', pattern: 'sweep',
        windup: 1.6, recovery: 4, damage: 36, effect: { kind: 'rupture', seconds: 4 } },
      { part: part('vent', '喷火山口', 125, 61, 12, 105),
        name: '熔浆喷涌', hint: '十字溅射，灼烧 3 秒', pattern: 'cross',
        windup: 1.4, recovery: 3.4, damage: 28, effect: { kind: 'scorch', seconds: 3 } },
      { part: part('furnace', '地火熔炉', 80, 111, 15, 145),
        name: '地幔断层', hint: '震裂整行，封锁部署 6 秒', pattern: 'lane',
        windup: 2, recovery: 3, damage: 62, effect: { kind: 'rupture', seconds: 6 } },
    ],
  },
  storm: {
    name: '风暴领主', color: '#76edff', hp: 825, speed: .23, atk: 40,
    phases: [
      { part: part('quill', '闪电翎', 30, 61, 12, 85),
        name: '双生落雷', hint: '锁定最前方的两处阵地', pattern: 'pair',
        windup: 1.2, recovery: 3.8, damage: 46, effect: { kind: 'strike' } },
      { part: part('turbine', '风轮', 130, 61, 12, 100),
        name: '逆风墙', hint: '整列行动减速 3 秒', pattern: 'column',
        windup: 1.5, recovery: 3.2, damage: 30, effect: { kind: 'jam', seconds: 3 } },
      { part: part('cyclone', '飓风眼', 80, 101, 14, 125),
        name: '雷霆天幕', hint: '贯穿整行与整列，延迟行动 1 秒', pattern: 'axes',
        windup: 1.8, recovery: 2.8, damage: 54, effect: { kind: 'delay', seconds: 1 } },
    ],
  },
  frost: {
    name: '冰霜女王', color: '#aff5ff', hp: 840, speed: .18, atk: 42,
    phases: [
      { part: part('scepter', '寒星权杖', 27, 61, 13, 90),
        name: '穿心冰枪', hint: '冻结前锋 2 秒', pattern: 'point',
        windup: 1.2, recovery: 3.5, damage: 42, effect: { kind: 'frozen', seconds: 2 } },
      { part: part('diadem', '冰棱宝冠', 80, 28, 11, 105),
        name: '冰脊', hint: '整列升起冰墙，封锁部署 5 秒', pattern: 'column',
        windup: 1.6, recovery: 3.4, damage: 32, effect: { kind: 'rupture', seconds: 5 } },
      { part: part('mirror', '霜花镜', 129, 91, 14, 130),
        name: '永夜白霜', hint: '全场冰封 1.5 秒', pattern: 'board',
        windup: 2.2, recovery: 3.5, damage: 26, effect: { kind: 'frozen', seconds: 1.5 } },
    ],
  },
  void: {
    name: '虚空吞噬者', color: '#e397ff', hp: 910, speed: .19, atk: 46,
    phases: [
      { part: part('maw', '无底咽喉', 80, 94, 16, 110),
        name: '吞噬', hint: '吞下前锋 5 秒，击破咽喉可立即营救', pattern: 'point',
        windup: 1.8, recovery: 4.5, damage: 0, effect: { kind: 'swallow', seconds: 5 } },
      { part: part('tendril', '汲魂触须', 27, 75, 12, 95),
        name: '虹吸裂隙', hint: '横扫三格，命中后吸走至多 24 灵露', pattern: 'sweep',
        windup: 1.3, recovery: 3.2, damage: 24, effect: { kind: 'drain', amount: 24 } },
      { part: part('pupil', '观星魔瞳', 80, 42, 13, 130),
        name: '坍缩星域', hint: '沿两条对角线引爆虚空', pattern: 'diagonal',
        windup: 1.9, recovery: 2.8, damage: 76, effect: { kind: 'strike' } },
    ],
  },
  machine: {
    name: '机械母体', color: '#ffcf64', hp: 1020, speed: .16, atk: 48,
    phases: [
      { part: part('hatch', '蜂巢舱', 32, 97, 14, 120),
        name: '蜂群出舱', hint: '向目标行与邻行放出两名突袭者', pattern: 'point',
        windup: 1.7, recovery: 4.5, damage: 0, effect: { kind: 'summon', type: 'raider', count: 2 } },
      { part: part('laser', '聚光炮口', 128, 89, 14, 110),
        name: '脉冲切割', hint: '激光贯穿整行', pattern: 'lane',
        windup: 1.4, recovery: 3.5, damage: 58, effect: { kind: 'strike' } },
      { part: part('reactor', '反应堆', 80, 70, 15, 145),
        name: '超载装甲', hint: '冲击十字五格并重建 100 点护盾', pattern: 'cross',
        windup: 1.8, recovery: 3, damage: 38, effect: { kind: 'shield', amount: 100 } },
    ],
  },
  tree: {
    name: '远古树灵', color: '#bbf473', hp: 985, speed: .165, atk: 45,
    phases: [
      { part: part('seed', '风种荚', 128, 59, 12, 95),
        name: '风播', hint: '在目标行孵出一名飞行者', pattern: 'point',
        windup: 1.5, recovery: 4.2, damage: 0, effect: { kind: 'summon', type: 'flyer', count: 1 } },
      { part: part('knot', '缠根瘤', 32, 100, 13, 115),
        name: '棘根缠绕', hint: '横扫三格，注入 3 秒树毒', pattern: 'sweep',
        windup: 1.5, recovery: 3.3, damage: 30, effect: { kind: 'poison', seconds: 3 } },
      { part: part('sap', '琥珀树心', 80, 107, 14, 135),
        name: '万木回春', hint: '每击中一名守卫，回复 18 点生命', pattern: 'axes',
        windup: 2, recovery: 3, damage: 42, effect: { kind: 'leech', amount: 18 } },
    ],
  },
  time: {
    name: '时空旅者', color: '#5dffe0', hp: 860, speed: .215, atk: 43,
    phases: [
      { part: part('hourglass', '逆流沙漏', 35, 88, 13, 90),
        name: '流沙迟滞', hint: '延迟两名守卫的下一次行动 1.5 秒', pattern: 'pair',
        windup: 1.4, recovery: 3.8, damage: 28, effect: { kind: 'delay', seconds: 1.5 } },
      { part: part('dial', '回溯表盘', 115, 48, 14, 110),
        name: '回溯', hint: '震荡时间轴，回复 64 点生命，阶段不回退', pattern: 'column',
        windup: 1.8, recovery: 4, damage: 25, effect: { kind: 'heal', amount: 64 } },
      { part: part('pendulum', '停时钟摆', 99, 120, 12, 125),
        name: '静止时刻', hint: '定格两条对角线上的守卫 2.5 秒', pattern: 'diagonal',
        windup: 2, recovery: 2.8, damage: 46, effect: { kind: 'frozen', seconds: 2.5 } },
    ],
  },
  chaos: {
    name: '混沌之核', color: '#ff68aa', hp: 1100, speed: .185, atk: 52,
    phases: [
      { part: part('sun', '灼日', 42, 51, 13, 120),
        name: '日冕爆发', hint: '沿两条对角线燃烧 3 秒', pattern: 'diagonal',
        windup: 1.6, recovery: 3.6, damage: 30, effect: { kind: 'scorch', seconds: 3 } },
      { part: part('moon', '蚀月', 118, 51, 13, 120),
        name: '月蚀潮', hint: '冲击整行与整列，命中后吸走至多 36 灵露', pattern: 'axes',
        windup: 1.7, recovery: 3.2, damage: 38, effect: { kind: 'drain', amount: 36 } },
      { part: part('singularity', '混沌奇点', 80, 105, 16, 160),
        name: '万象归零', hint: '席卷全场，行动减速 4 秒', pattern: 'board',
        windup: 2.4, recovery: 3, damage: 55, effect: { kind: 'jam', seconds: 4 } },
    ],
  },
} as const satisfies Record<string, BossDefinition>

export type BossId = keyof typeof bosses
export const bossIds = Object.keys(bosses) as BossId[]
// Twelve bestiary families share eight forms. A form determines both the
// portrait and the skills, while sightings and objectives use the full ID.
const formsByFamily: readonly BossId[] = ['tree', 'time', 'lava', 'frost', 'storm', 'void',
  'frost', 'tree', 'machine', 'lava', 'time', 'chaos']
export function bossForm(monsterId: number): BossId {
  return formsByFamily[Math.floor((monsterId - 240) / 5)] ?? 'chaos'
}
export type BossPartId = (typeof bosses)[BossId]['phases'][number]['part']['id']

export type BossPart = Omit<WeakPoint<BossPartId>, 'hp'> & {
  readonly max: number
  hp: number
  hitUntil: number
}

export type BossGuard = {
  readonly uid: number
  readonly x: number
  readonly y: number
  readonly hp: number
  readonly tree?: boolean
  timer: number
} & Record<Status, number>

/** Bind damageUnit to the host's normal damage/block pipeline. A false return
 * also stops status effects, lifesteal and draining for this target. */
export interface BossField extends EnemyField {
  readonly units: readonly BossGuard[]
  damageUnit(unit: BossGuard, value: number): boolean
}

export interface BossWarning {
  readonly partId: BossPartId
  readonly skill: BossSkill
  readonly cells: readonly BossCell[]
  readonly endsAt: number
}

export type BossEvent =
  | { type: 'hit'; partId?: BossPartId; damage: number; absorbed: number }
  | { type: 'break' | 'interrupt'; partId: BossPartId }
  | { type: 'phase'; phase: BossPhase }
  | { type: 'warning'; warning: BossWarning }
  | { type: 'cast'; warning: BossWarning; hits: number }
  | { type: 'defeat' }

const occupies = (u: BossGuard, c: BossCell) => Math.floor(u.x) === c.col && u.y === c.row

// Lock cells, not guard references. An empty board still has a deterministic
// target so that a summon, a repair or a terrain attack can resolve normally.
function footprint(skill: BossSkill, targets: BossGuard[]): BossCell[] {
  targets.sort((a, b) => b.x - a.x || a.uid - b.uid)
  const col = targets.length ? Math.floor(targets[0].x) : Math.floor(BOARD_COLS / 2)
  const row = targets.length ? targets[0].y : Math.floor(BOARD_ROWS / 2)
  const cells = [{ col, row }]
  const add = (x: number, y: number) => {
    if (isBoardCell(x, y) && (x !== col || y !== row)) cells.push({ col: x, row: y })
  }
  switch (skill.pattern) {
    case 'point': break
    case 'pair': {
      const next = targets.find(u => !occupies(u, cells[0]))
      if (next) add(Math.floor(next.x), next.y)
      break
    }
    case 'cross':
    case 'sweep':
      add(col - 1, row)
      add(col + 1, row)
      if (skill.pattern === 'cross') {
        add(col, row - 1)
        add(col, row + 1)
      }
      break
    default:
      for (let y = 0; y < BOARD_ROWS; y++) for (let x = 0; x < BOARD_COLS; x++) {
        if (skill.pattern === 'board'
          || (skill.pattern === 'lane' && y === row)
          || (skill.pattern === 'column' && x === col)
          || (skill.pattern === 'axes' && (x === col || y === row))
          || (skill.pattern === 'diagonal' && Math.abs(x - col) === Math.abs(y - row))) add(x, y)
      }
  }
  return cells
}

export function bossPartAt(boss: Pick<BossEncounter, 'hp' | 'parts'>, x: number, y: number) {
  if (boss.hp > 0) return boss.parts.find(p => p.hp > 0 && Math.hypot(x - p.x, y - p.y) <= p.radius)
}

type Binding = { partId: BossPartId; until: number } & (
  | { kind: 'rupture'; cells: readonly BossCell[] }
  | { kind: 'swallow'; uid: number }
)

/**
 * Per-spawn state. Use damage(value) for the body or damage(value, part.id)
 * for a called shot. The host owns movement, melee and the board. Check
 * blocksPlacement before deploying and swallowed before targeting/updating a
 * guard. These temporary overlays never overwrite tiles or remove host units.
 */
export class BossEncounter {
  readonly definition
  readonly max: number
  readonly parts: BossPart[]
  hp: number
  shield = 0
  phase: BossPhase = 1
  time = 0
  hitUntil = 0
  warning?: BossWarning
  private bindings: Binding[] = []
  private nextAt: number
  private cursor = 0

  constructor(readonly id: BossId, scale = 1, private readonly rush = false) {
    if (!valid(scale)) throw new RangeError('Boss scale must be positive and finite')
    this.definition = bosses[id]
    this.nextAt = rush ? 1.25 : 2
    const scaled = (hp: number) => Math.max(1, Math.round(hp * scale))
    // Reinforce the body separately so breaking a part is still worth the time.
    this.max = this.hp = scaled(this.definition.hp * (rush ? 1.8 : 1))
    this.parts = this.definition.phases.map(({ part }) => {
      const hp = scaled(part.hp)
      return { ...part, max: hp, hp, hitUntil: 0 }
    })
  }

  get speed() { return this.definition.speed * 1.12 ** (this.phase - 1) }
  get attack() { return this.definition.atk * 1.2 ** (this.phase - 1) }
  get vulnerability() { return 1 + .15 * this.parts.filter(p => !p.hp).length }

  blocksPlacement(col: number, row: number) {
    return this.bindings.some(b => b.kind === 'rupture' && b.cells.some(c => c.col === col && c.row === row))
  }
  swallowed(uid: number) {
    return this.bindings.some(b => b.kind === 'swallow' && b.uid === uid)
  }

  private cancel(events: BossEvent[]) {
    if (!this.warning) return
    events.push({ type: 'interrupt', partId: this.warning.partId })
    this.warning = undefined
    this.nextAt = this.time + 2
  }

  damage(amount: number, partId?: BossPartId): BossEvent[] {
    if (!valid(amount) || !this.hp) return []
    const events: BossEvent[] = []
    if (partId !== undefined) {
      const target = this.parts.find(p => p.id === partId)
      if (!target?.hp) return []
      // A telegraph opens the weak point. Excess damage never leaks into the
      // body or a neighbouring part, even on the frame of a phase transition.
      const charging = this.warning?.partId === partId
      const damage = Math.min(target.hp, amount * (charging ? 1.5 : 1))
      target.hp -= damage
      target.hitUntil = this.time + .16
      events.push({ type: 'hit', partId, damage, absorbed: 0 })
      if (!target.hp) {
        if (charging) this.cancel(events)
        this.bindings = this.bindings.filter(b => b.partId !== partId)
        if (this.definition.phases.some(s => s.part.id === partId && s.effect.kind === 'shield')) this.shield = 0
        events.push({ type: 'break', partId })
      }
      return events
    }

    const incoming = amount * this.vulnerability
    const absorbed = Math.min(this.shield, incoming)
    this.shield -= absorbed
    const damage = Math.min(this.hp, incoming - absorbed)
    this.hp -= damage
    this.hitUntil = this.time + .16
    events.push({ type: 'hit', damage, absorbed })
    if (!this.hp) {
      this.cancel(events)
      this.bindings = []
      events.push({ type: 'defeat' })
      return events
    }
    // A single hit can cross both thresholds. Healing never re-arms them.
    while (this.phase < 3 && this.hp <= this.max * phaseThresholds[this.phase - 1] + epsilon) {
      this.cancel(events)
      this.phase = this.phase === 1 ? 2 : 3
      this.cursor = this.phase - 1
      this.nextAt = this.time + (this.rush ? .5 : 1)
      events.push({ type: 'phase', phase: this.phase })
    }
    return events
  }

  private targets(field: BossField) {
    return field.units.filter(u => u.hp > 0 && !u.tree && !this.swallowed(u.uid) && isBoardCell(Math.floor(u.x), u.y))
  }

  private prepare(field: BossField, events: BossEvent[]) {
    for (let i = 0; i < this.phase; i++) {
      const index = this.cursor
      this.cursor = (index + 1) % this.phase
      const part = this.parts[index]
      if (!part.hp) continue
      // Keep the full warning and interrupt windows. Surviving earlier
      // attacks also accelerate as the boss enters its later phases.
      const base = this.definition.phases[index]
      const skill = this.rush ? {
        ...base, recovery: base.recovery * rushRecovery[this.phase - 1],
        damage: Math.round(base.damage * 1.45),
      } : base
      this.nextAt = this.time + skill.windup
      this.warning = { partId: part.id, skill, cells: footprint(skill, this.targets(field)), endsAt: this.nextAt }
      events.push({ type: 'warning', warning: this.warning })
      return
    }
    // Melee remains available. Unlocking another phase restarts the scheduler.
    this.nextAt = Infinity
  }

  private resolve(field: BossField, warning: BossWarning) {
    const { skill, partId, cells } = warning
    const effect = skill.effect
    if (effect.kind === 'summon') {
      reinforce(field, effect.type, cells[0].row, effect.count)
      return 0
    }
    if (effect.kind === 'rupture') {
      this.bindings.push({ kind: 'rupture', partId, cells, until: this.time + effect.seconds })
    }
    let hits = 0
    for (const u of this.targets(field)) {
      if (!cells.some(cell => occupies(u, cell))) continue
      if (effect.kind === 'swallow') {
        this.bindings.push({ kind: 'swallow', partId, uid: u.uid, until: this.time + effect.seconds })
        return 1
      }
      if (!field.damageUnit(u, skill.damage)) continue
      hits++
      if (u.hp <= 0) continue
      switch (effect.kind) {
        case 'frozen': case 'jam': case 'scorch': case 'poison':
          u[effect.kind] = Math.max(u[effect.kind], effect.seconds)
          break
        case 'delay': u.timer += effect.seconds; break
      }
    }
    switch (effect.kind) {
      case 'drain': if (hits) drain(field, effect.amount); break
      case 'shield': this.shield = Math.max(this.shield, effect.amount); break
      case 'heal': this.hp = Math.min(this.max, this.hp + effect.amount); break
      case 'leech': this.hp = Math.min(this.max, this.hp + hits * effect.amount); break
    }
    return hits
  }

  private advanceTo(time: number) {
    this.time = time
    if (this.bindings.length) this.bindings = this.bindings.filter(b => b.until > time + epsilon)
  }

  /** Resolve every elapsed warning and recovery in chronological order. */
  tick(dt: number, field: BossField): BossEvent[] {
    const events: BossEvent[] = []
    if (!valid(dt) || !this.hp) return events
    const end = this.time + dt
    while (this.nextAt <= end + epsilon) {
      this.advanceTo(this.nextAt)
      const warning = this.warning
      if (!warning) this.prepare(field, events)
      else {
        this.warning = undefined
        this.nextAt = this.time + warning.skill.recovery
        const hits = this.resolve(field, warning)
        events.push({ type: 'cast', warning, hits })
      }
    }
    this.advanceTo(end)
    return events
  }
}

import { bossId } from './content'
import { rushBosses, rushSpecies } from './rushBosses'
import { rushTactics, type RushTactic } from './bossTactics'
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
  | 'fan' | 'burst' | 'diamond' | 'saltire' | 'knight' | 'checker' | 'rails' | 'ranks'
  | 'ring' | 'hourglass' | 'trident' | 'stripes' | 'zigzag'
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
  magnet: {
    name: '磁极巨像', color: '#ff5476', hp: 1040, speed: .16, atk: 48,
    phases: [
      { part: part('northPole', '北极线圈', 37, 48, 13, 100),
        name: '双极干扰', hint: '使两处前线阵地行动减速 2.5 秒', pattern: 'pair',
        windup: 1.3, recovery: 3.8, damage: 34, effect: { kind: 'jam', seconds: 2.5 } },
      { part: part('southPole', '南极绕组', 123, 48, 13, 110),
        name: '磁轨虹吸', hint: '扫过整行，命中后吸走至多 26 灵露', pattern: 'lane',
        windup: 1.6, recovery: 3.4, damage: 35, effect: { kind: 'drain', amount: 26 } },
      { part: part('lodestone', '悬磁石', 80, 117, 14, 150),
        name: '交错力场', hint: '电击两条对角线，重建 112 点护盾', pattern: 'diagonal',
        windup: 2, recovery: 3.1, damage: 50, effect: { kind: 'shield', amount: 112 } },
    ],
  },
  dragon: {
    name: '碧潭蛟王', color: '#35eab2', hp: 940, speed: .205, atk: 44,
    phases: [
      { part: part('rainPearl', '行雨珠', 80, 27, 12, 95),
        name: '悬瀑', hint: '水柱贯穿前锋所在的整列', pattern: 'column',
        windup: 1.5, recovery: 4, damage: 48, effect: { kind: 'strike' } },
      { part: part('whisker', '缚水龙须', 31, 92, 13, 105),
        name: '蛟须结', hint: '缠住十字五格，延迟行动 1.3 秒', pattern: 'cross',
        windup: 1.4, recovery: 3.5, damage: 31, effect: { kind: 'delay', seconds: 1.3 } },
      { part: part('riverScale', '逆流鳞', 105, 119, 14, 135),
        name: '百川归海', hint: '朝树心扇形冲刷，每命中一人回复 16 点生命', pattern: 'fan',
        windup: 2, recovery: 3, damage: 52, effect: { kind: 'leech', amount: 16 } },
    ],
  },
  mantis: {
    name: '翡翠刀螳', color: '#77ed44', hp: 850, speed: .24, atk: 47,
    phases: [
      { part: part('sickle', '断枝镰', 29, 81, 13, 90),
        name: '掠叶斩', hint: '镰刃横切前锋左右三格', pattern: 'sweep',
        windup: 1.2, recovery: 3.6, damage: 50, effect: { kind: 'strike' } },
      { part: part('saw', '毒刃锯', 131, 67, 12, 100),
        name: '双锋淬毒', hint: '撕裂两处前线阵地，施毒 4 秒', pattern: 'pair',
        windup: 1.4, recovery: 3.1, damage: 36, effect: { kind: 'poison', seconds: 4 } },
      { part: part('compoundEye', '千刃复眼', 80, 44, 12, 120),
        name: '纵横刀痕', hint: '切开整行与整列，封锁部署 4 秒', pattern: 'axes',
        windup: 1.9, recovery: 2.9, damage: 46, effect: { kind: 'rupture', seconds: 4 } },
    ],
  },
  crab: {
    name: '霜礁巨蟹', color: '#62caff', hp: 1090, speed: .155, atk: 51,
    phases: [
      { part: part('crusher', '裂礁钳', 30, 70, 14, 120),
        name: '碎礁夹击', hint: '砸碎前锋脚下的地面，封锁部署 5 秒', pattern: 'point',
        windup: 1.4, recovery: 3.8, damage: 50, effect: { kind: 'rupture', seconds: 5 } },
      { part: part('carapace', '冰礁背甲', 80, 51, 14, 140),
        name: '霜壳横推', hint: '横扫三格，重建 90 点护盾', pattern: 'sweep',
        windup: 1.6, recovery: 3.6, damage: 37, effect: { kind: 'shield', amount: 90 } },
      { part: part('brine', '寒盐囊', 120, 110, 12, 115),
        name: '盐冰爆裂', hint: '冻结前锋周围九宫格 2 秒', pattern: 'burst',
        windup: 2.1, recovery: 3, damage: 47, effect: { kind: 'frozen', seconds: 2 } },
    ],
  },
  whale: {
    name: '鸣潮天鲸', color: '#759dff', hp: 1000, speed: .175, atk: 45,
    phases: [
      { part: part('blowhole', '鲸喷水孔', 73, 45, 12, 95),
        name: '冲天浪', hint: '整列喷涌，延迟行动 1.4 秒', pattern: 'column',
        windup: 1.4, recovery: 3.8, damage: 31, effect: { kind: 'delay', seconds: 1.4 } },
      { part: part('echoFin', '回声长鳍', 31, 111, 13, 110),
        name: '空谷回声', hint: '两步内的菱形区域行动减速 3 秒', pattern: 'diamond',
        windup: 1.7, recovery: 3.5, damage: 34, effect: { kind: 'jam', seconds: 3 } },
      { part: part('baleen', '鸣潮鲸须', 100, 97, 14, 140),
        name: '鲸落长鸣', hint: '音浪席卷全场，伤害所有守卫', pattern: 'board',
        windup: 2.3, recovery: 3.3, damage: 48, effect: { kind: 'strike' } },
    ],
  },
  anchor: {
    name: '深海潜航者', color: '#ffb26b', hp: 1030, speed: .165, atk: 49,
    phases: [
      { part: part('fluke', '沉船锚', 32, 110, 14, 115),
        name: '重锚坠落', hint: '震裂十字五格，封锁部署 3 秒', pattern: 'cross',
        windup: 1.6, recovery: 4, damage: 32, effect: { kind: 'rupture', seconds: 3 } },
      { part: part('periscope', '探照潜镜', 98, 31, 12, 100),
        name: '双束探照', hint: '照射两处阵地，命中后吸走至多 28 灵露', pattern: 'pair',
        windup: 1.5, recovery: 3.4, damage: 39, effect: { kind: 'drain', amount: 28 } },
      { part: part('harpoon', '破浪鱼叉', 130, 86, 13, 130),
        name: '贯流索', hint: '鱼叉贯穿整行，延迟行动 1.8 秒', pattern: 'lane',
        windup: 1.9, recovery: 3, damage: 56, effect: { kind: 'delay', seconds: 1.8 } },
    ],
  },
  wolf: {
    name: '极夜白狼', color: '#cad7ff', hp: 910, speed: .225, atk: 48,
    phases: [
      { part: part('fang', '冰狼牙', 80, 86, 12, 95),
        name: '霜牙猎袭', hint: '咬住两处阵地，冻结 1.6 秒', pattern: 'pair',
        windup: 1.3, recovery: 3.7, damage: 32, effect: { kind: 'frozen', seconds: 1.6 } },
      { part: part('nightEar', '夜猎耳坠', 39, 44, 12, 105),
        name: '呼唤影群', hint: '从目标行和邻行唤来两名潜行者', pattern: 'point',
        windup: 1.8, recovery: 4.2, damage: 0, effect: { kind: 'summon', type: 'stalker', count: 2 } },
      { part: part('howl', '长啸喉骨', 80, 125, 13, 130),
        name: '蚀骨狼烟', hint: '毒雾沿整行和整列扩散，施毒 4 秒', pattern: 'axes',
        windup: 1.9, recovery: 2.9, damage: 40, effect: { kind: 'poison', seconds: 4 } },
    ],
  },
  spore: {
    name: '梦孢菇皇', color: '#d885ff', hp: 950, speed: .17, atk: 43,
    phases: [
      { part: part('toadstool', '迷幻菌伞', 60, 36, 14, 105),
        name: '斑斓菌雨', hint: '向十字五格散播毒孢，施毒 3 秒', pattern: 'cross',
        windup: 1.5, recovery: 3.8, damage: 28, effect: { kind: 'poison', seconds: 3 } },
      { part: part('mycelium', '吸露菌丝', 34, 119, 13, 110),
        name: '掘地菌网', hint: '菌丝刺穿整列，命中后吸走至多 32 灵露', pattern: 'column',
        windup: 1.6, recovery: 3.6, damage: 30, effect: { kind: 'drain', amount: 32 } },
      { part: part('gills', '瘴气菌褶', 122, 72, 12, 125),
        name: '酣眠瘴气', hint: '所有守卫的下一次行动延迟 1.3 秒', pattern: 'board',
        windup: 2.2, recovery: 3.1, damage: 35, effect: { kind: 'delay', seconds: 1.3 } },
    ],
  },
  tank: {
    name: '赤铜战车', color: '#ff5832', hp: 1120, speed: .15, atk: 54,
    phases: [
      { part: part('mortar', '余烬重炮', 103, 42, 14, 120),
        name: '燃烧弹幕', hint: '轰炸前锋周围九宫格，灼烧 3 秒', pattern: 'burst',
        windup: 1.8, recovery: 4, damage: 38, effect: { kind: 'scorch', seconds: 3 } },
      { part: part('tread', '熔铜履带', 34, 116, 13, 130),
        name: '辗压阵线', hint: '碾过整行，行动减速 3.5 秒', pattern: 'lane',
        windup: 1.6, recovery: 3.5, damage: 44, effect: { kind: 'jam', seconds: 3.5 } },
      { part: part('ram', '攻城撞角', 83, 98, 14, 145),
        name: '钢壁冲锋', hint: '撞击整列，重建 128 点护盾', pattern: 'column',
        windup: 1.9, recovery: 3, damage: 52, effect: { kind: 'shield', amount: 128 } },
    ],
  },
  moth: {
    name: '幻雪蝶后', color: '#c695ff', hp: 855, speed: .22, atk: 41,
    phases: [
      { part: part('dust', '霜粉囊', 35, 54, 12, 90),
        name: '扑翅飞雪', hint: '朝树心扇形撒粉，冻结 1.8 秒', pattern: 'fan',
        windup: 1.6, recovery: 3.9, damage: 27, effect: { kind: 'frozen', seconds: 1.8 } },
      { part: part('ocellus', '迷光眼斑', 121, 94, 14, 110),
        name: '眩光鳞粉', hint: '十字五格内的守卫行动减速 3 秒', pattern: 'cross',
        windup: 1.5, recovery: 3.4, damage: 33, effect: { kind: 'jam', seconds: 3 } },
      { part: part('cocoon', '雪丝茧', 80, 115, 13, 125),
        name: '冰丝化蛹', hint: '冰丝切过两条对角线，回复 96 点生命', pattern: 'diagonal',
        windup: 2, recovery: 3.2, damage: 57, effect: { kind: 'heal', amount: 96 } },
    ],
  },
  scorpion: {
    name: '雷砂巨蝎', color: '#ffd936', hp: 975, speed: .195, atk: 49,
    phases: [
      { part: part('sting', '麻痹尾针', 65, 30, 12, 100),
        name: '蝎尾刺', hint: '刺中前锋，施毒 5 秒', pattern: 'point',
        windup: 1.2, recovery: 3.7, damage: 49, effect: { kind: 'poison', seconds: 5 } },
      { part: part('sandPincer', '吸髓螯', 32, 88, 14, 115),
        name: '双螯夺髓', hint: '夹击两处阵地，每命中一人回复 34 点生命', pattern: 'pair',
        windup: 1.5, recovery: 3.3, damage: 42, effect: { kind: 'leech', amount: 34 } },
      { part: part('voltaic', '雷砂晶簇', 104, 117, 14, 135),
        name: '雷砂地陷', hint: '震裂两步内的菱形区域，封锁部署 4 秒', pattern: 'diamond',
        windup: 2.1, recovery: 3, damage: 55, effect: { kind: 'rupture', seconds: 4 } },
    ],
  },
  serpent: {
    name: '碎镜蛇后', color: '#ff86d9', hp: 965, speed: .2, atk: 47,
    phases: [
      { part: part('shard', '映光棱片', 120, 55, 13, 100),
        name: '折光迷阵', hint: '两条对角线上的守卫行动延迟 1 秒', pattern: 'diagonal',
        windup: 1.5, recovery: 3.7, damage: 30, effect: { kind: 'delay', seconds: 1 } },
      { part: part('fork', '分叉毒信', 80, 86, 12, 105),
        name: '蛇毒长河', hint: '毒液贯穿整行，施毒 3 秒', pattern: 'lane',
        windup: 1.6, recovery: 3.3, damage: 39, effect: { kind: 'poison', seconds: 3 } },
      { part: part('prism', '万花镜心', 52, 123, 14, 140),
        name: '焚镜辉光', hint: '聚光灼烧整行与整列 3 秒', pattern: 'axes',
        windup: 2, recovery: 2.9, damage: 48, effect: { kind: 'scorch', seconds: 3 } },
    ],
  },
  ...rushBosses,
} as const satisfies Record<string, BossDefinition>

export type BossId = keyof typeof bosses
export const bossIds = Object.keys(bosses) as BossId[]
// A stronghold can have its own multipart form without changing the bestiary
// ID used by saves, sightings and kill objectives. Other elements keep the
// family default. Previews and combat both resolve through bossForm.
const formsByFamily: readonly BossId[] = ['tree', 'time', 'lava', 'frost', 'storm', 'void',
  'frost', 'tree', 'machine', 'lava', 'time', 'chaos']
const strongholdForms: Partial<Record<number, BossId>> = {
  ...Object.fromEntries(Object.entries(rushSpecies).map(([form, id]) => [id, form])),
  [bossId(0, 1)]: 'dragon', [bossId(10, 0)]: 'spore',
  [bossId(2, 0)]: 'mantis', [bossId(8, 2)]: 'tank',
  [bossId(6, 3)]: 'crab', [bossId(7, 3)]: 'moth',
  [bossId(4, 1)]: 'whale', [bossId(9, 4)]: 'scorpion',
  [bossId(8, 1)]: 'anchor', [bossId(10, 4)]: 'magnet',
  [bossId(11, 3)]: 'wolf', [bossId(3, 4)]: 'serpent',
}
export function bossForm(monsterId: number): BossId {
  return strongholdForms[monsterId] ?? formsByFamily[Math.floor((monsterId - 240) / 5)] ?? 'chaos'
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
  readonly atk?: number
  readonly max?: number
  timer: number
} & Record<Status, number>

/** Bind damageUnit to the host's normal damage/block pipeline. A false return
 * also stops status effects, lifesteal and draining for this target. */
export interface BossEscort {
  readonly uid: number
  readonly x: number
  readonly y: number
  readonly max: number
  hp: number
  shield: number
  slow: number
  root: number
  burn: number
}

export interface BossField extends EnemyField {
  readonly escorts?: readonly BossEscort[]
  advance?(distance: number, escort?: BossEscort): void
  starCD?: number
  readonly units: readonly BossGuard[]
  damageUnit(unit: BossGuard, value: number): boolean
}

export interface BossWarning {
  readonly partId: BossPartId
  readonly skill: BossSkill
  readonly cells: readonly BossCell[]
  readonly endsAt: number
}

type Hazard = {
  kind: 'vent' | 'echo' | 'mirror' | 'ice' | 'bomb' | 'web' | 'sand'
  partId: BossPartId
  cells: readonly BossCell[]
  endsAt: number
  delay: number
}

export type BossEvent =
  | { type: 'revive' }
  | { type: 'hazard'; hazard: Hazard }
  | { type: 'hit'; partId?: BossPartId; damage: number; absorbed: number }
  | { type: 'break' | 'interrupt'; partId: BossPartId }
  | { type: 'phase'; phase: BossPhase }
  | { type: 'warning'; warning: BossWarning }
  | { type: 'cast'; warning: BossWarning; hits: number }
  | { type: 'defeat' }

const occupies = (u: BossGuard, c: BossCell) => Math.floor(u.x) === c.col && u.y === c.row

// Lock cells, not guard references. An empty board still has a deterministic
// target so that a summon, a repair or a terrain attack can resolve normally.
function footprint(skill: BossSkill, targets: BossGuard[], tactic?: RushTactic, previousColor?: number): BossCell[] {
  targets.sort((a, b) => tactic?.priority?.(a, b) || b.x - a.x || a.uid - b.uid)
  const col = targets.length ? Math.floor(targets[0].x) : Math.floor(BOARD_COLS / 2)
  const row = targets.length ? targets[0].y : Math.floor(BOARD_ROWS / 2)
  const alternate = skill.pattern === 'checker' && tactic?.alternate && (col + row) % 2 === previousColor
  const cells: BossCell[] = alternate ? [] : [{ col, row }]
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
        const dx = Math.abs(x - col), dy = Math.abs(y - row)
        if (skill.pattern === 'board'
          || (skill.pattern === 'lane' && y === row)
          || (skill.pattern === 'column' && x === col)
          || (skill.pattern === 'axes' && (x === col || y === row))
          || (skill.pattern === 'diagonal' && dx === dy)
          || (skill.pattern === 'burst' && Math.max(dx, dy) <= 1)
          || (skill.pattern === 'diamond' && dx + dy <= 2)
          || (skill.pattern === 'saltire' && dx === 1 && dy === 1)
          || (skill.pattern === 'knight' && dx * dy === 2)
          || (skill.pattern === 'checker' && (dx + dy) % 2 === (alternate ? 1 : 0))
          || (skill.pattern === 'rails' && (x === col || x === (col >= 2 ? col - 2 : col + 2)))
          || (skill.pattern === 'ranks' && dy <= 1)
          // All five shapes include their anchor and clip at the board edges.
          || (skill.pattern === 'ring' && Math.max(dx, dy) === 2)
          || (skill.pattern === 'hourglass' && dx <= dy && dy <= 2)
          || (skill.pattern === 'trident' && x <= col && (dx === 0 ? dy <= 2 : dy === 0 || dy === 2))
          || (skill.pattern === 'stripes' && dy % 2 === 0)
          || (skill.pattern === 'zigzag' && y === row + (dx % 2) * (row === BOARD_ROWS - 1 ? -1 : 1))
          || (skill.pattern === 'fan' && x <= col && dx <= 2 && dy <= dx)) add(x, y)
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
  hazard?: Hazard
  powerUntil = 0
  previousElement?: number
  casts = 0
  previousCast?: BossWarning
  lastRetreat?: BossPhase
  private previousColor?: number
  private revived = false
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

  get tactic() { return this.rush && this.hp && this.parts[0].hp ? rushTactics[this.id] : undefined }
  get burrowing() { return this.powerUntil > this.time && !!this.tactic?.stealth }
  get stride() { return this.powerUntil > this.time ? this.tactic?.sprint ?? 1 : 1 }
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

  damage(amount: number, partId?: BossPartId, element?: number, pierce = false): BossEvent[] {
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
        if (target === this.parts[0] || this.hazard?.partId === partId) this.hazard = undefined
        if (this.rush && target === this.parts[0]) this.powerUntil = 0
        this.bindings = this.bindings.filter(b => b.partId !== partId)
        if (this.definition.phases.some(s => s.part.id === partId && s.effect.kind === 'shield')) this.shield = 0
        events.push({ type: 'break', partId })
      }
      return events
    }

    const tactic = this.tactic
    if (element !== undefined && tactic?.defend) amount = tactic.defend(this, amount, element)
    const incoming = amount * this.vulnerability
    const absorbed = pierce ? 0 : Math.min(this.shield, incoming)
    this.shield -= absorbed
    const damage = Math.min(this.hp, incoming - absorbed)
    this.hp -= damage
    this.hitUntil = this.time + .16
    events.push({ type: 'hit', damage, absorbed })
    if (!this.hp && tactic?.revive && !this.revived) {
      this.revived = true
      this.hp = Math.max(1, Math.round(this.max * tactic.revive))
      events.push({ type: 'revive' })
    }
    if (!this.hp) {
      this.cancel(events)
      this.hazard = undefined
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
      this.warning = { partId: part.id, skill, cells: footprint(skill, this.targets(field), this.tactic, this.previousColor), endsAt: this.nextAt }
      events.push({ type: 'warning', warning: this.warning })
      return
    }
    // Melee remains available. Unlocking another phase restarts the scheduler.
    this.nextAt = Infinity
  }

  reinforce(field: BossField, type: EnemyType, row: number, count = 1) {
    reinforce(field, type, row, count)
  }

  // A second, visible lock survives phase changes but belongs to the organ
  // that fired it. Delays are shorter than the time to the next trap.
  trap(kind: Hazard['kind'], warning: BossWarning, delay: number, shift = 0) {
    const cells: BossCell[] = []
    for (const { col, row } of warning.cells) {
      if (kind === 'ice') {
        for (const y of [row - 1, row + 1]) if (isBoardCell(col, y)) cells.push({ col, row: y })
      } else {
        const x = kind === 'mirror' ? BOARD_COLS - 1 - col : col + shift
        if (isBoardCell(x, row)) cells.push({ col: x, row })
      }
    }
    if (cells.length) this.hazard = { kind, cells, partId: warning.partId, delay, endsAt: this.time + delay }
  }

  private detonate(field: BossField, hazard: Hazard) {
    const { cells, kind, partId } = hazard
    if (kind === 'sand') {
      this.bindings.push({ kind: 'rupture', partId, cells, until: this.time + 4 })
      return
    }
    for (const u of this.targets(field)) {
      if (!cells.some(c => occupies(u, c))) continue
      const hit = field.damageUnit(u, kind === 'bomb' ? 55 : 15)
      if (!this.hp) return
      if (!hit || u.hp <= 0) continue
      switch (kind) {
        case 'vent': u.scorch = Math.max(3, u.scorch); break
        case 'echo': u.frozen = Math.max(1, u.frozen); break
        case 'mirror': u.poison = Math.max(4, u.poison); break
        case 'ice': u.frozen = Math.max(1.5, u.frozen); break
        case 'web': u.timer += 2.5; break
      }
    }
  }

  private resolve(field: BossField, warning: BossWarning) {
    const { skill, partId, cells } = warning
    const effect = skill.effect
    const tactic = this.tactic
    if (tactic?.alternate && skill.pattern === 'checker') this.previousColor = (cells[0].col + cells[0].row) % 2
    if (effect.kind === 'summon') {
      this.reinforce(field, effect.type, cells[0].row, effect.count)
      tactic?.cast?.(this, field, warning, [], 0)
      return 0
    }
    if (effect.kind === 'rupture') {
      this.bindings.push({ kind: 'rupture', partId, cells, until: this.time + effect.seconds })
    }
    const hit: BossGuard[] = []
    const targets = this.targets(field)
    for (const u of targets) {
      if (!cells.some(cell => occupies(u, cell))) continue
      if (effect.kind === 'swallow') {
        this.bindings.push({ kind: 'swallow', partId, uid: u.uid, until: this.time + effect.seconds })
        hit.push(u)
        break
      }
      const damage = tactic?.impact?.(u, targets, skill.damage, this, warning) ?? skill.damage
      const landed = field.damageUnit(u, damage)
      // Reflected damage can defeat the caster inside the host's block pipeline.
      if (!this.hp) return hit.length + Number(landed)
      if (!landed) continue
      hit.push(u)
      if (u.hp <= 0) continue
      switch (effect.kind) {
        case 'frozen': case 'jam': case 'scorch': case 'poison':
          u[effect.kind] = Math.max(u[effect.kind], effect.seconds)
          break
        case 'delay': u.timer += effect.seconds; break
      }
    }
    let stolen = 0
    switch (effect.kind) {
      case 'drain': if (hit.length) stolen = drain(field, effect.amount); break
      case 'shield': this.shield = Math.max(this.shield, effect.amount); break
      case 'heal': this.hp = Math.min(this.max, this.hp + effect.amount); break
      case 'leech': this.hp = Math.min(this.max, this.hp + hit.length * effect.amount); break
    }
    tactic?.cast?.(this, field, warning, hit, stolen)
    return hit.length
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
    while (this.hp && Math.min(this.nextAt, this.hazard?.endsAt ?? Infinity) <= end + epsilon) {
      const hazard = this.hazard
      if (hazard && hazard.endsAt <= this.nextAt) {
        this.advanceTo(hazard.endsAt)
        this.hazard = undefined
        this.detonate(field, hazard)
        events.push({ type: 'hazard', hazard })
        continue
      }
      this.advanceTo(this.nextAt)
      const warning = this.warning
      if (!warning) this.prepare(field, events)
      else {
        this.warning = undefined
        this.nextAt = this.time + warning.skill.recovery
        const hits = this.resolve(field, warning)
        // Only completed casts feed combos. Interrupts and new spawns reset
        // the windup without adding a phantom step to a sequence.
        this.casts++
        this.previousCast = warning
        events.push({ type: 'cast', warning, hits })
      }
    }
    this.advanceTo(end)
    return events
  }
}

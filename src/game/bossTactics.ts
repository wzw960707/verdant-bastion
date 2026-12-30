import { BOARD_COLS, BOARD_ROWS } from './grid'
import type { BossEncounter, BossField, BossGuard, BossId, BossWarning } from './bosses'

// One extra rule per throne. Breaking the first organ disables its rule even
// when the second or third skill is the one currently being telegraphed.
// Nothing mutable belongs to this shared catalogue.
export interface RushTactic {
  tip: string
  revive?: number
  alternate?: boolean
  transport?: boolean
  stealth?: boolean
  sprint?: number
  priority?(a: BossGuard, b: BossGuard): number
  impact?(guard: BossGuard, targets: BossGuard[], damage: number, boss: BossEncounter, warning: BossWarning): number
  defend?(boss: BossEncounter, damage: number, element: number): number
  cast?(boss: BossEncounter, field: BossField, warning: BossWarning, hit: BossGuard[], stolen: number): void
}

const health = (u: BossGuard) => u.hp / (u.max || 200)
const nearby = (a: BossGuard, b: BossGuard) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) <= 1
function mend(boss: BossEncounter, fraction: number) {
  boss.hp = Math.min(boss.max, boss.hp + Math.round(boss.max * fraction))
}
function ward(boss: BossEncounter, fraction: number) {
  boss.shield = Math.max(boss.shield, Math.round(boss.max * fraction))
}

function inLock(u: BossGuard, w: BossWarning) {
  return w.cells.some(c => c.col === Math.floor(u.x) && c.row === u.y)
}

function addWard(b: BossEncounter, fraction: number, cap: number) {
  // A small passive gain must never replace a larger shield from a skill.
  b.shield += Math.max(0, Math.min(b.max * fraction, b.max * cap - b.shield))
}

export const rushTactics: Record<BossId, RushTactic> = {
  lava: {
    tip: '裂地 1.5 秒后喷火，击碎重拳熄灭',
    cast(b, _, w) {
      if (w.skill.effect.kind === 'rupture') b.trap('vent', w, 1.5)
    },
  },
  storm: {
    tip: '双雷同时命中时，两人额外停顿 2 秒',
    cast(_, __, w, hit) {
      if (w.skill.pattern === 'pair' && hit.length === 2) for (const u of hit) u.timer += 2
    },
  },
  frost: {
    tip: '优先冰封即将行动的守卫',
    priority: (a, b) => a.timer - b.timer,
  },
  void: {
    tip: '吞下守卫再吸取 30 灵露，按实得量回血',
    cast(b, f, w, hit) {
      if (w.skill.effect.kind !== 'swallow' || !hit.length) return
      const taken = Math.min(30, Math.max(0, f.energy))
      f.energy -= taken
      mend(b, taken / 1000)
    },
  },
  machine: {
    tip: '出舱时为同路护卫装配 25% 护盾',
    cast(_, f, w) {
      if (w.skill.effect.kind !== 'summon') return
      for (const e of f.escorts ?? []) if (e.y === w.cells[0].row) e.shield = Math.max(e.shield, e.max * .25)
    },
  },
  tree: {
    tip: '施法时每只存活风种为树灵回复 1% 生命',
    cast(b, f) { mend(b, f.livingSummons * .01) },
  },
  time: {
    tip: '行动越慢，迟滞额外延长的时间越多',
    cast(_, __, w, hit) {
      const effect = w.skill.effect
      if (effect.kind === 'delay') for (const u of hit) u.timer += Math.max(0, u.timer - effect.seconds) * .6
    },
  },
  chaos: {
    tip: '日冕命中越多，混沌护盾越厚，至多 8%',
    cast(b, _, w, hit) {
      if (w.skill.effect.kind === 'scorch') ward(b, .01 * Math.min(8, hit.length))
    },
  },
  magnet: {
    tip: '吸收护卫现有护盾的四分之一，至多 8%',
    cast(b, f) {
      let room = Math.max(0, .08 * b.max - b.shield)
      for (const e of f.escorts ?? []) {
        const taken = Math.min(room, e.shield / 4)
        b.shield += taken
        e.shield -= taken
        room -= taken
      }
    },
  },
  dragon: {
    tip: '每击中一人，目标行护卫顺流前进 0.25 格',
    cast(_, f, w, hit) {
      for (const e of f.escorts ?? []) if (e.y === w.cells[0].row) f.advance?.(.25 * hit.length, e)
    },
  },
  mantis: {
    tip: '猎杀剩余生命最低者，半血以下斩击加倍',
    priority: (a, b) => a.hp - b.hp,
    impact: (u, _, damage) => damage * (health(u) < .5 ? 2 : 1),
  },
  crab: {
    tip: '每次施法在空置预警格上结冰甲，每格 2%',
    cast(b, f, w) {
      const empty = w.cells.filter(c => !f.units.some(u => u.hp > 0 && u.y === c.row && Math.floor(u.x) === c.col))
      ward(b, .02 * empty.length)
    },
  },
  whale: {
    tip: '鲸鸣向后回荡，1.2 秒后震晕左邻格',
    cast(b, _, w) { b.trap('echo', w, 1.2, -1) },
  },
  anchor: {
    tip: '锁定生命最高者，额外造成其生命上限 6% 伤害',
    priority: (a, b) => b.hp - a.hp,
    impact: (u, _, damage) => damage + (u.max ?? u.hp) * .06,
  },
  wolf: {
    tip: '落单守卫受到 80% 额外伤害，紧邻布阵',
    impact: (u, targets, damage) => targets.some(v => u !== v && nearby(u, v)) ? damage : damage * 1.8,
  },
  spore: {
    tip: '菌雨命中至少三人时，孵出一名变异者',
    cast(b, f, w, hit) {
      if (w.skill.effect.kind === 'poison' && hit.length >= 3) b.reinforce(f, 'mutant', w.cells[0].row)
    },
  },
  tank: {
    tip: '炮击后坐力使战车后退半格，空炮也会后退',
    cast(_, f, w) { if (w.skill.effect.kind === 'scorch') f.advance?.(-.5) },
  },
  moth: {
    tip: '冰封期间霜击减半，烬击造成双倍伤害',
    cast(b, _, w, hit) {
      if (hit.length && w.skill.effect.kind === 'frozen') b.powerUntil = b.time + w.skill.effect.seconds
    },
    defend: (b, d, el) => b.powerUntil > b.time ? d * (el === 2 ? 2 : el === 3 ? .5 : 1) : d,
  },
  scorpion: {
    tip: '每次施法收割毒素，每名中毒守卫损失 12 灵露',
    cast(_, f) {
      const poisoned = f.units.filter(u => !u.tree && u.hp > 0 && u.poison > 0)
      f.energy = Math.max(0, f.energy - 12 * poisoned.length)
    },
  },
  serpent: {
    tip: '折射至中心的镜像格，1 秒后再射毒光',
    cast(b, _, w) { b.trap('mirror', w, 1) },
  },
  hive: {
    tip: '蜂群存活时每次施法按每只 3% 重建蜡盾',
    cast(b, f) { ward(b, .03 * f.livingSummons) },
  },
  forge: {
    tip: '风箱铸造 9% 护盾，潮击立即碎盾',
    cast(b, _, w) { if (w.skill.effect.kind === 'shield') ward(b, .09) },
    defend(b, d, el) {
      if (el === 1) b.shield = 0
      return d
    },
  },
  penguin: {
    tip: '冰道会向相邻行扩散，1.5 秒后冻住两翼',
    cast(b, _, w) { if (w.skill.pattern === 'lane') b.trap('ice', w, 1.5) },
  },
  kite: {
    tip: '同列每多一名守卫，雷线增伤 25%',
    impact: (u, targets, damage) => damage * (1 + .25 * targets.filter(v => u !== v && v.x === u.x).length),
  },
  drill: {
    stealth: true,
    tip: '钻地后潜行 2.5 秒，揭隐或星雨破钻头',
    cast(b, _, w) {
      if (w.skill.effect.kind === 'rupture') b.powerUntil = b.time + 2.5
    },
  },
  portal: {
    tip: '折跃向前 1.5 格，定身可阻止传送',
    cast(_, f, w) { if (w.skill.pattern === 'sweep') f.advance?.(1.5) },
  },
  orchid: {
    tip: '从最后排开始吞食，击破唇瓣救人',
    priority: (a, b) => a.x - b.x,
  },
  phoenix: {
    revive: .18,
    tip: '火卵未破时可涅槃一次，恢复 18% 生命',
  },
  beacon: {
    tip: '灯光清除所有护卫的定身、减速和灼烧',
    cast(_, f) {
      for (const e of f.escorts ?? []) e.root = e.slow = e.burn = 0
    },
  },
  drummer: {
    tip: '鼓点推进未定身护卫 0.7 格',
    cast(_, f, w) {
      if (w.skill.pattern === 'cross') for (const e of f.escorts ?? []) f.advance?.(.7, e)
    },
  },
  chess: {
    alternate: true,
    tip: '每次落子后改封另一色棋格',
  },
  bat: {
    tip: '优先攻击血量占比最低者，击中残血额外回血 3%',
    priority: (a, b) => health(a) - health(b),
    cast(b, _, __, hit) { mend(b, .03 * hit.filter(u => health(u) < .5).length) },
  },
  stag: {
    tip: '施法为所有受伤护卫回复 12% 生命',
    cast(_, f) {
      for (const e of f.escorts ?? []) e.hp = Math.min(e.max, e.hp + e.max * .12)
    },
  },
  tortoise: {
    tip: '母弹落地 2 秒后原地追加 55 点伤害',
    cast(b, _, w) { if (w.skill.pattern === 'diamond') b.trap('bomb', w, 2) },
  },
  jelly: {
    tip: '同次命中两人以上，所有命中者麻痹 1 秒',
    cast(_, __, ___, hit) {
      if (hit.length >= 2) for (const u of hit) u.frozen = Math.max(u.frozen, 1)
    },
  },
  compass: {
    tip: '每阶段首次施法后沿原路退回 1.5 格',
    cast(b, f) {
      if (b.lastRetreat === b.phase) return
      b.lastRetreat = b.phase
      f.advance?.(-1.5)
    },
  },
  spider: {
    tip: '蛛网 2 秒后收紧，原地守卫再延迟 2.5 秒',
    cast(b, _, w) { if (w.skill.pattern === 'cross') b.trap('web', w, 2) },
  },
  mimic: {
    tip: '每偷到 10 灵露获得 2% 护盾，提前花露',
    cast(b, _, __, ___, stolen) { ward(b, .002 * stolen) },
  },
  totem: {
    tip: '每次施法修复未击碎部位 15%，集中破坏',
    cast(b) {
      for (const part of b.parts) if (part.hp) part.hp = Math.min(part.max, part.hp + part.max * .15)
    },
  },
  bull: {
    sprint: 4,
    tip: '踏火后以四倍速度奔袭 2 秒，用前排拦截',
    cast(b, _, w) { if (w.skill.pattern === 'fan') b.powerUntil = b.time + 2 },
  },
  narwhal: {
    tip: '寒潮留下 7 秒霜痕，再次受击多受 55 点伤害',
    impact: (u, _, damage) => damage + (u.jam > 0 ? 55 : 0),
    cast(_, __, ___, hit) {
      for (const u of hit) u.jam = Math.max(7, u.jam)
    },
  },
  eel: {
    tip: '连续同元素伤害减半，换元素额外增伤 25%',
    defend(b, d, el) {
      const previous = b.previousElement
      b.previousElement = el
      return previous === undefined ? d : d * (el === previous ? .5 : 1.25)
    },
  },
  train: {
    transport: true,
    tip: '重装者直接从车头下车，优先破坏车钩',
  },
  oracle: {
    tip: '预言命中延长星雨冷却 4 秒，蓄力时打断',
    cast(_, f, w, hit) {
      if (w.skill.pattern === 'saltire' && hit.length && f.starCD !== undefined) f.starCD = Math.max(0, f.starCD) + 4
    },
  },
  snail: {
    tip: '蓄力时抵挡小额伤害，单击达生命上限 1% 可穿透',
    defend: (b, d) => b.warning && d < b.max * .01 ? d * .35 : d,
  },
  lantern: {
    tip: '打中已灼烧或中毒的守卫引爆，伤害翻倍',
    impact: (u, _, damage) => damage * (u.scorch > 0 || u.poison > 0 ? 2 : 1),
  },
  pirate: {
    tip: '专钩攻击最高的守卫，用护盾掩护主力',
    priority: (a, b) => (b.atk ?? 0) - (a.atk ?? 0),
  },
  harp: {
    tip: '命中时距离行动不足半秒的守卫受三倍伤害',
    impact: (u, _, damage) => damage * (u.timer < .5 ? 3 : 1),
  },
  pyramid: {
    tip: '流沙 2 秒后向树心扩散一格，持续 4 秒',
    cast(b, _, w) { if (w.skill.effect.kind === 'rupture') b.trap('sand', w, 2, -1) },
  },
  eclipse: {
    tip: '三阶段依次弱森、烬、雷，命中弱点伤害翻倍',
    defend: (b, d, el) => d * (el === (b.phase - 1) * 2 ? 2 : .75),
  },
  // 51–60 · 水墨长街
  inkCrane: {
    tip: '下一笔会重描上一笔的落点，1 秒后延迟行动 2.5 秒',
    cast(b, _, w) {
      if (b.previousCast) b.trap('web', { ...w, cells: b.previousCast.cells }, 1)
    },
  },
  kiln: {
    tip: '每烧中一人积 2% 瓷甲，上限 10%，霜击碎甲并增伤',
    cast(b, _, w, hit) {
      if (w.skill.effect.kind === 'scorch') addWard(b, hit.length * .02, .1)
    },
    defend(b, d, el) {
      if (el !== 3 || !b.shield) return d
      b.shield = 0
      return d * 1.5
    },
  },
  panda: {
    tip: '竹林夹住的两列之间，1 秒后生出一道禁部署的竹墙',
    cast(b, _, w) {
      if (w.skill.pattern !== 'rails') return
      const col = w.cells[0].col
      const middle = col + (col >= 2 ? -1 : 1)
      b.trap('sand', { ...w, cells: w.cells.filter(c => c.col === col).map(c => ({ ...c, col: middle })) }, 1)
    },
  },
  moonHare: {
    tip: '追打行动最慢者，双杵都命中时把两人计时同步至较慢者',
    priority: (a, b) => b.timer - a.timer,
    cast(_, __, w, hit) {
      if (w.skill.pattern === 'pair' && hit.length === 2) hit[0].timer = hit[1].timer = Math.max(hit[0].timer, hit[1].timer)
    },
  },
  thunderKoi: {
    tip: '电流每跨入一条新战线，就在该行唤来一名突袭者',
    cast(b, f, w, hit) {
      for (const row of new Set(hit.map(u => u.y))) if (row !== w.cells[0].row) b.reinforce(f, 'raider', row)
    },
  },
  shadowPuppet: {
    stealth: true,
    tip: '先牵走攻击最低的守卫，借其影子潜行 2 秒',
    priority: (a, b) => (a.atk ?? 0) - (b.atk ?? 0),
    cast(b, _, w, hit) {
      if (w.skill.effect.kind === 'swallow' && hit.length) b.powerUntil = b.time + 2
    },
  },
  teaSpirit: {
    tip: '每剩 1 秒茶毒增伤 12 点，热雾命中后将余毒转为减速',
    impact: (u, _, d) => d + Math.max(0, u.poison) * 12,
    cast(_, __, w, hit) {
      if (w.skill.effect.kind !== 'jam') return
      for (const u of hit) if (u.poison > 0) {
        u.jam += u.poison
        u.poison = 0
      }
    },
  },
  paperLion: {
    sprint: 3,
    tip: '命中便后跳半格，全部落空则以三倍速度追击 2 秒',
    cast(b, f, _, hit) {
      if (hit.length) f.advance?.(-.5)
      else b.powerUntil = b.time + 2
    },
  },
  chimes: {
    tip: '双数钟声震响对侧战线，1 秒后眩晕 1 秒',
    cast(b, _, w) {
      if (b.casts % 2) b.trap('echo', { ...w, cells: w.cells.map(c => ({ ...c, row: BOARD_ROWS - 1 - c.row })) }, 1)
    },
  },
  riverJudge: {
    tip: '先点名血量比例最高者，高于八成血额外受击，低于四成减伤',
    priority: (a, b) => health(b) - health(a),
    impact: (u, _, d) => d * (health(u) > .8 ? 1.75 : health(u) < .4 ? .5 : 1),
  },
  // 61–70 · 深海遗城
  angler: {
    tip: '吞人后灯下聚鱼，同排最靠后的护卫突进 2 格',
    cast(_, f, w, hit) {
      if (w.skill.effect.kind !== 'swallow' || !hit.length) return
      const last = f.escorts?.filter(e => e.y === hit[0].y).sort((a, b) => b.x - a.x)[0]
      if (last) f.advance?.(2, last)
    },
  },
  urchin: {
    tip: '棘针在外圈分裂，离中心至少两格时多受 60% 伤害',
    impact(u, _, d, __, w) {
      const { col, row } = w.cells[0]
      return d * (Math.max(Math.abs(Math.floor(u.x) - col), Math.abs(u.y - row)) >= 2 ? 1.6 : 1)
    },
  },
  coral: {
    tip: '每次施法让有盾护卫向同路无盾同伴共享 12% 护盾',
    cast(_, f) {
      const line = f.escorts ?? []
      const covered = new Set(line.filter(e => e.shield > 0).map(e => e.y))
      for (const e of line) if (!e.shield && covered.has(e.y)) e.shield = e.max * .12
    },
  },
  nautilus: {
    tip: '带盾时只受六成元素伤害，雷击额外削去等量盾值',
    defend(b, d, el) {
      if (!b.shield) return d
      if (el !== 4) return d * .6
      b.shield = Math.max(0, b.shield - d)
      return d
    },
  },
  kelp: {
    tip: '藻带命中后，每有一名紧邻守卫，缠绕减速延长 1 秒',
    cast(_, __, w, hit) {
      if (w.skill.effect.kind !== 'jam') return
      for (const u of hit) u.jam += hit.filter(v => u !== v && nearby(u, v)).length
    },
  },
  walrus: {
    tip: '犁沟拖动相邻两行的护卫，命中越多拖得越远，至多 1 格',
    cast(_, f, w, hit) {
      if (w.skill.pattern !== 'lane' || !hit.length) return
      for (const e of f.escorts ?? []) if (Math.abs(e.y - w.cells[0].row) === 1) f.advance?.(Math.min(1, hit.length * .3), e)
    },
  },
  diver: {
    tip: '换气后潜水 3 秒，潮击减半，雷击迫使其浮出并多受一倍伤害',
    cast(b, _, w) { if (w.skill.effect.kind === 'heal') b.powerUntil = b.time + 3 },
    defend(b, d, el) {
      if (b.powerUntil <= b.time) return d
      if (el !== 4) return el === 1 ? d * .5 : d
      b.powerUntil = 0
      return d * 2
    },
  },
  ray: {
    tip: '同次放电命中奇偶两列时，交错电流令双方迟滞 1.5 秒',
    cast(_, __, ___, hit) {
      if (new Set(hit.map(u => Math.floor(u.x) % 2)).size === 2) for (const u of hit) u.timer += 1.5
    },
  },
  oyster: {
    tip: '每次施法将剩余贝盾的一半转为等量生命，满血不消耗',
    cast(b) {
      const used = Math.min(b.max - b.hp, b.shield / 2)
      b.shield -= used
      b.hp += used
    },
  },
  kraken: {
    tip: '每条被击中的战线都令该行最前方的护卫解控并获得 15% 盾',
    cast(_, f, __, hit) {
      for (const row of new Set(hit.map(u => u.y))) {
        const first = f.escorts?.filter(e => e.y === row).sort((a, b) => a.x - b.x)[0]
        if (!first) continue
        first.root = first.slow = 0
        first.shield = Math.max(first.shield, first.max * .15)
      }
    },
  },
  // 71–80 · 齿轮天港
  airship: {
    tip: '空投后 1 秒，燃弹会沿树心方向漂移两格再起火',
    cast(b, _, w) {
      if (w.skill.pattern === 'knight') b.trap('vent', w, 1, -2)
    },
  },
  loom: {
    tip: '经纬交叠处伤害翻倍，避开上次的落点',
    impact: (u, _, d, b) => b.previousCast && inLock(u, b.previousCast) ? d * 2 : d,
  },
  dynamo: {
    tip: '每第三次施法满载放电，命中者麻痹 2 秒，打断可推迟',
    cast(b, _, __, hit) {
      if (b.casts % 3 === 2) for (const u of hit) u.frozen = Math.max(2, u.frozen)
    },
  },
  sawmill: {
    tip: '横向连成一排时，每侧相邻守卫都会使锯齿多切 30 点',
    impact: (u, targets, d) => d + 30 * targets.filter(v => v.y === u.y && Math.abs(v.x - u.x) === 1).length,
  },
  clocktower: {
    tip: '施法时若星雨尚在冷却，转为至多 8% 护盾，每秒 1%',
    cast(b, f) { ward(b, Math.min(8, Math.max(0, f.starCD ?? 0)) * .01) },
  },
  locust: {
    tip: '弹射命中时每条战线贡献 0.4 格跳距，未命中则召飞蝗',
    cast(b, f, w, hit) {
      if (w.skill.pattern !== 'knight') return
      if (hit.length) f.advance?.(new Set(hit.map(u => u.y)).size * .4)
      else b.reinforce(f, 'flyer', w.cells[0].row)
    },
  },
  printer: {
    alternate: true,
    tip: '黑白格交替上墨，1 秒后向右错印一格，引爆墨迹',
    cast(b, _, w) {
      if (w.skill.pattern === 'checker') b.trap('bomb', w, 1, 1)
    },
  },
  cannon: {
    tip: '试射标定弹坑，之后每次开炮 1 秒后轰炸上一次的中心',
    cast(b, _, w) {
      if (b.previousCast) b.trap('bomb', { ...w, cells: [b.previousCast.cells[0]] }, 1)
    },
  },
  glider: {
    tip: '先向后排送信，每跨过一列空地，冰封时间多半秒，至多加 2 秒',
    priority: (a, b) => a.x - b.x,
    cast(_, f, w, hit) {
      if (w.skill.pattern !== 'point' || !hit.length) return
      const u = hit[0]
      const filled = new Set(f.units.filter(v => v.hp > 0 && !v.tree && v.y === u.y && v.x > u.x).map(v => Math.floor(v.x)))
      const gaps = BOARD_COLS - 1 - Math.floor(u.x) - filled.size
      u.frozen += Math.min(4, Math.max(0, gaps)) * .5
    },
  },
  foundry: {
    tip: '出厂时整修残血护卫，满血者前进半格，其余回复 20%',
    cast(_, f, w) {
      if (w.skill.effect.kind !== 'summon') return
      for (const e of f.escorts ?? []) {
        if (e.hp === e.max) f.advance?.(.5, e)
        else e.hp = Math.min(e.max, e.hp + e.max * .2)
      }
    },
  },
  // 81–90 · 荒原百兽
  pangolin: {
    tip: '蓄力期间蜷成球，未断的每个部位减伤 15%，森击可穿透',
    defend: (b, d, el) => b.warning && el !== 0 ? d * (1 - .15 * b.parts.filter(p => p.hp > 0).length) : d,
  },
  vulture: {
    tip: '追猎失血量最大者，每击倒一人回复 4% 生命并突进半格',
    priority: (a, b) => ((b.max ?? 200) - b.hp) - ((a.max ?? 200) - a.hp),
    cast(b, f, _, hit) {
      const fallen = hit.filter(u => u.hp <= 0).length
      if (!fallen) return
      mend(b, .04 * fallen)
      f.advance?.(.5 * fallen)
    },
  },
  baobab: {
    tip: '每吸走 1 灵露就修复受损最重的存活侧枝 1%，破坏后无法再生',
    cast(b, _, __, ___, stolen) {
      if (!stolen) return
      const branch = b.parts.slice(1).filter(p => p.hp > 0).sort((a, z) => a.hp / a.max - z.hp / z.max)[0]
      if (branch) branch.hp = Math.min(branch.max, branch.hp + branch.max * stolen * .01)
    },
  },
  scarabKing: {
    tip: '雪球沿整排向树心滚去，1 秒后在最靠后的三个格子结冰',
    cast(b, _, w) {
      if (w.skill.pattern !== 'sweep') return
      const cells = [0, 1, 2].map(col => ({ col, row: w.cells[0].row }))
      b.trap('echo', { ...w, cells }, 1)
    },
  },
  mirageFox: {
    stealth: true,
    tip: '狐影每多一只便多藏身 1 秒，现身后首次烬击造成双倍伤害',
    cast(b, f, w) {
      if (w.skill.effect.kind === 'summon' && f.livingSummons) b.powerUntil = b.time + f.livingSummons
    },
    defend(b, d, el) {
      if (el !== 2 || !b.powerUntil || b.powerUntil > b.time) return d
      b.powerUntil = 0
      return d * 2
    },
  },
  rhino: {
    tip: '冲刺贯穿几列就推进几次，每列 0.25 格，定身可阻止',
    cast(_, f, w, hit) {
      if (w.skill.pattern === 'trident' && hit.length) f.advance?.(.25 * new Set(hit.map(u => Math.floor(u.x))).size)
    },
  },
  relicOwl: {
    tip: '先追打被冻结者，漏断命中时将剩余冻结转为双倍行动延迟',
    priority: (a, b) => Math.max(0, b.frozen) - Math.max(0, a.frozen),
    cast(_, __, w, hit) {
      if (w.skill.effect.kind === 'frozen') return
      for (const u of hit) if (u.frozen > 0) {
        u.timer += 2 * u.frozen
        u.frozen = 0
      }
    },
  },
  ibis: {
    tip: '将护卫身上的火焰收回，每熄灭一处便回复 1% 生命，至多 6%',
    cast(b, f) {
      const burning = f.escorts?.filter(e => e.burn > 0) ?? []
      for (const e of burning) e.burn = 0
      mend(b, Math.min(6, burning.length) * .01)
    },
  },
  hyena: {
    tip: '每有一只存活猎兽，咬中毒素的持续时间增加 1 秒',
    cast(_, f, w, hit) {
      if (w.skill.effect.kind === 'poison') for (const u of hit) u.poison += f.livingSummons
    },
  },
  sphinx: {
    tip: '命中奇数人则结 6% 盾，偶数人则后撤一格，全部格挡可解谜',
    cast(b, f, _, hit) {
      if (!hit.length) return
      if (hit.length % 2) ward(b, .06)
      else f.advance?.(-1)
    },
  },
  // 91–100 · 星舟尽头
  comet: {
    sprint: 2.5,
    tip: '命中后加速 2 秒，冲刺时承受的霜击翻倍',
    cast(b, _, __, hit) { if (hit.length) b.powerUntil = b.time + 2 },
    defend: (b, d, el) => b.powerUntil > b.time && el === 3 ? d * 2 : d,
  },
  nebula: {
    tip: '命中者中最长的行动计时化作茧盾，每秒 2%，至多 10%',
    cast(b, _, __, hit) {
      const longest = Math.max(0, ...hit.map(u => u.timer))
      if (longest > 0) ward(b, Math.min(5, longest) * .02)
    },
  },
  pulsar: {
    tip: '奇数脉冲每命中一行就增加半秒减速，偶数脉冲收走每人 5 灵露',
    cast(b, f, _, hit) {
      if (b.casts % 2) f.energy = Math.max(0, f.energy - 5 * hit.length)
      else {
        const duration = new Set(hit.map(u => u.y)).size * .5
        for (const u of hit) u.jam = Math.max(0, u.jam) + duration
      }
    },
  },
  greenhouse: {
    tip: '每逢放种，选生命比例最低的护卫培育，回满血并加 20% 盾',
    cast(_, f, w) {
      if (w.skill.effect.kind !== 'summon') return
      const escorts = f.escorts
      if (!escorts?.length) return
      const seedling = escorts.reduce((a, e) => e.hp / e.max < a.hp / a.max ? e : a)
      seedling.hp = seedling.max
      seedling.shield = Math.max(seedling.shield, .2 * seedling.max)
    },
  },
  glacier: {
    tip: '封入休眠舱时，星雨剩余冷却至少为 4.5 秒',
    cast(_, f, w, hit) {
      const effect = w.skill.effect
      if (effect.kind === 'swallow' && hit.length && f.starCD !== undefined) f.starCD = Math.max(f.starCD, effect.seconds)
    },
  },
  quasar: {
    tip: '以瞳心为焦点，射线每偏离一格多受 15% 伤害，至多 90%',
    impact(u, _, d, __, w) {
      const { col, row } = w.cells[0]
      const distance = Math.abs(Math.floor(u.x) - col) + Math.abs(u.y - row)
      return d * (1 + .15 * Math.min(6, distance))
    },
  },
  redDwarf: {
    tip: '至少三人遭灼烧时，1 秒后在两侧边线上爆发焰浪',
    cast(b, _, w, hit) {
      if (w.skill.effect.kind !== 'scorch' || hit.length < 3) return
      const cells = [0, BOARD_ROWS - 1].flatMap(row => Array.from({ length: BOARD_COLS }, (_, col) => ({ col, row })))
      b.trap('vent', { ...w, cells }, 1)
    },
  },
  archive: {
    tip: '封存每次蓄力时首个命中的元素，此后同元素减伤 60%，下次蓄力重置',
    defend(b, d, el) {
      if (!b.warning) return d
      if (b.powerUntil !== b.warning.endsAt) {
        b.powerUntil = b.warning.endsAt
        b.previousElement = el
        return d
      }
      return el === b.previousElement ? d * .4 : d
    },
  },
  starGate: {
    tip: '潮门交替涨落，涨潮前推命中行护卫，退潮回收未命中行护卫并赋盾',
    cast(b, f, _, hit) {
      const rows = new Set(hit.map(u => u.y))
      for (const e of f.escorts ?? []) {
        if (b.casts % 2 === 0 && rows.has(e.y)) f.advance?.(.8, e)
        if (b.casts % 2 === 1 && !rows.has(e.y)) {
          f.advance?.(-.6, e)
          e.shield = Math.max(e.shield, e.max * .18)
        }
      }
    },
  },
  worldSeed: {
    tip: '初相孕育星兽，二相将伤势化为盾，终相每只存活星兽使星种回生 3%',
    cast(b, f, w, hit) {
      if (b.phase === 1) {
        b.reinforce(f, 'mutant', w.cells[0].row, hit.length >= 3 ? 2 : 1)
      } else if (b.phase === 2) {
        ward(b, (1 - b.hp / b.max) * .18)
      } else {
        mend(b, .03 * f.livingSummons)
      }
    },
  },
}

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
  impact?(guard: BossGuard, targets: BossGuard[], damage: number): number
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
}

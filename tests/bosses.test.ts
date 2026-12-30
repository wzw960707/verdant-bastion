import { strict as assert } from 'node:assert'
import { describe, test } from '@vitest/runner'
import {
  BossEncounter, bossForm, bossIds, bosses, bossPartAt, phaseThresholds,
  EnemyBehavior, enemyTypeFor, enemyTypeIds, enemyTypes,
  type BossField, type BossId, type BossPhase, type BossSkill, type EnemyType,
} from '../src/game/bosses'
import { BOARD_COLS, BOARD_ROWS, isBoardCell } from '../src/game/grid'
import { bossRush } from '../src/game/worlds'

function guard(uid: number, col = 4, row = 2) {
  return { uid, x: col + .5, y: row, hp: 200, tree: false, timer: 1, frozen: 0, jam: 0, scorch: 0, poison: 0 }
}

class Field implements BossField {
  energy = 100
  population = 1
  livingSummons = 0
  spawns: [EnemyType, number][] = []
  blocked = new Set<number>()
  constructor(public units = [guard(1), guard(2, 3)]) {}

  damageUnit(unit: ReturnType<typeof guard>, value: number) {
    if (this.blocked.has(unit.uid)) return false
    unit.hp -= value
    return true
  }

  summon(type: EnemyType, row: number) {
    this.spawns.push([type, row])
    this.population++
    this.livingSummons++
  }
}

describe('ordinary enemy archetypes', () => {
  const position = { x: 7, y: 3 }

  test('all sixteen ordinary families have exactly one type and a counter', () => {
    assert.deepEqual(enemyTypeIds.map(id => enemyTypes[id].name),
      ['突袭者', '重装者', '飞行者', '工程者', '召唤者', '吸能者', '潜行者', '变异者'])
    const families: number[] = []
    for (const id of enemyTypeIds) {
      const type = enemyTypes[id]
      assert.ok(type.tactic && type.counter && type.hp > 0 && type.speed > 0 && type.atk > 0)
      for (const family of type.families) {
        assert.equal(enemyTypeFor(family), id)
        families.push(family)
      }
    }
    assert.deepEqual(families.sort((a, b) => a - b), Array.from({ length: 16 }, (_, i) => i))
    assert.equal(enemyTypeFor(16), undefined)
  })

  test('raider charges for the first second of each four-second cycle', () => {
    const enemy = new EnemyBehavior('raider'), field = new Field()
    assert.equal(enemy.speed, enemy.stats.speed * 1.65)
    for (let i = 0; i < 30; i++) enemy.tick(1 / 30, field, position)
    assert.equal(enemy.speed, enemy.stats.speed)
    enemy.tick(3, field, position)
    assert.equal(enemy.speed, enemy.stats.speed * 1.65)
  })

  test('piercing shots bypass both heavy armour and shields', () => {
    const enemy = new EnemyBehavior('heavy')
    enemy.shield = 10
    assert.equal(enemy.damage(100, { pierce: true }), 100)
    assert.equal(enemy.shield, 10)
    assert.equal(enemy.damage(50), 26)
    assert.equal(enemy.shield, 0)
  })

  test('flyers bypass blockers and ground attacks but take air damage', () => {
    const enemy = new EnemyBehavior('flyer')
    assert.ok(enemy.flying && enemy.bypassesBlockers)
    assert.equal(enemy.damage(50, { area: true, groundOnly: true }), 0)
    assert.equal(enemy.damage(50), 50)
  })

  test('engineer repairs rather than stacking its shield', () => {
    const enemy = new EnemyBehavior('engineer'), field = new Field()
    enemy.tick(2.99, field, position)
    assert.equal(enemy.shield, 0)
    enemy.tick(.01, field, position)
    assert.equal(enemy.damage(30), 0)
    assert.equal(enemy.shield, 15)
    enemy.tick(6, field, position)
    assert.equal(enemy.shield, 45)
  })

  test('summoner respects both live limits even across multiple cycles', () => {
    const enemy = new EnemyBehavior('summoner'), field = new Field()
    enemy.tick(20, field, position)
    assert.deepEqual(field.spawns, Array(3).fill(['raider', 3]))
    field.livingSummons = 1
    field.population = 69
    enemy.tick(10, field, position)
    assert.equal(field.population, 70)
    assert.equal(field.spawns.length, 4)
  })

  test('siphoner heals only from dew actually stolen', () => {
    const enemy = new EnemyBehavior('siphoner'), field = new Field()
    field.energy = 14
    enemy.damage(32)
    assert.equal(enemy.onStrike(field), 12)
    assert.equal(enemy.onStrike(field), 2)
    assert.equal(enemy.onStrike(field), 0)
    assert.equal(enemy.hp, enemy.max - 4)
    assert.equal(field.energy, 0)
  })

  test('stalker can be revealed temporarily or permanently after crossing the midpoint', () => {
    const enemy = new EnemyBehavior('stalker'), field = new Field()
    assert.ok(enemy.hidden && enemy.bypassesBlockers)
    assert.equal(enemy.damage(10), 0)
    assert.equal(enemy.damage(10, { area: true }), 10)
    enemy.reveal(1)
    assert.equal(enemy.damage(10), 10)
    enemy.tick(1, field, position)
    assert.ok(enemy.hidden)
    enemy.tick(.1, field, { ...position, x: 4.99 })
    enemy.tick(1, field, position)
    assert.equal(enemy.bypassesBlockers, false)
  })

  test('mutants transform once at half health and cannot transform on lethal damage', () => {
    const enemy = new EnemyBehavior('mutant')
    enemy.damage(enemy.max / 2)
    assert.equal(enemy.speed, enemy.stats.speed * 1.3)
    assert.equal(enemy.attack, enemy.stats.atk * 1.3)
    assert.equal(enemy.damage(25), 1)
    assert.equal(enemy.shield, 0)
    const other = new EnemyBehavior('mutant')
    other.damage(other.max)
    assert.equal(other.mutated, false)
  })
})

function enter(id: BossId, phase: BossPhase, rush = false) {
  const boss = new BossEncounter(id, 1, rush)
  if (phase !== 1) boss.damage(boss.max * (phase === 2 ? .33 : .67))
  assert.equal(boss.phase, phase)
  return boss
}

function prepare(boss: BossEncounter, field: Field, delay = boss.phase === 1 ? 2 : 1) {
  assert.deepEqual(boss.tick(delay - .01, field), [])
  const events = boss.tick(.01, field)
  const warning = boss.warning
  assert.ok(warning)
  assert.deepEqual(events, [{ type: 'warning', warning }])
  assert.equal(warning.endsAt, boss.time + warning.skill.windup)
  return warning
}

function cast(boss: BossEncounter, field: Field) {
  const warning = prepare(boss, field)
  const events = boss.tick(warning.skill.windup, field)
  const event = events[0]
  assert.equal(events.length, 1)
  assert.ok(event.type === 'cast')
  assert.equal(event.warning, warning)
  assert.equal(boss.warning, undefined)
  return event
}

const phases = [1, 2, 3] as const

describe('boss rush encounters', () => {
  test('no two waves share the same three-phase attack patterns and effects', () => {
    const rotations = bossRush.waves.map(([leader]) => {
      const { phases } = bosses[bossForm(leader.id)]
      return phases.map(({ pattern, effect }) => `${pattern}:${effect.kind}`).join('/')
    })
    assert.equal(new Set(rotations).size, rotations.length)
  })

  for (const id of bossIds) test(`${id} reinforces the body and accelerates all three phases only in rush`, () => {
    const normal = new BossEncounter(id, 5)
    const rush = new BossEncounter(id, 5, true)
    assert.equal(rush.max, Math.round(normal.max * 1.8))
    assert.deepEqual(rush.parts, normal.parts)
    const field = new Field()
    for (const phase of phases) {
      if (phase > 1) {
        // The previous cast may have restored health or granted a shield.
        const targetHp = rush.max * phaseThresholds[phase - 2]
        const events = rush.damage(rush.hp + rush.shield - targetHp)
        assert.deepEqual(events.filter(e => e.type === 'phase'), [{ type: 'phase', phase }])
      }
      const skill = bosses[id].phases[phase - 1]
      const [pattern, kind, damage] = attacks[id][phase - 1]
      assert.equal(rush.phase, phase)
      const warning = prepare(rush, field, phase === 1 ? 1.25 : .5)
      assert.equal(warning.partId, skill.part.id)
      assert.equal(warning.skill.pattern, pattern)
      assert.equal(warning.skill.effect.kind, kind)
      assert.deepEqual(warning.skill.effect, skill.effect)
      assert.equal(warning.skill.windup, skill.windup)
      assert.equal(warning.skill.damage, Math.round(damage * 1.45))
      assert.equal(warning.skill.recovery, skill.recovery * [.65, .52, .4][phase - 1])
      assert.deepEqual(rush.tick(skill.windup - .01, field), [])
      const [cast] = rush.tick(.01, field)
      assert.ok(cast.type === 'cast' && cast.warning === warning)
      const recoveryEvents = rush.tick(warning.skill.recovery - .01, field)
      assert.ok(recoveryEvents.every(e => e.type === 'hazard'))
      const next = rush.tick(.01, field).find(e => e.type === 'warning')
      assert.ok(next)
      assert.ok(next.type === 'warning')
      assert.equal(next.warning.partId, rush.parts[0].id)
      assert.equal(next.warning.skill.recovery, bosses[id].phases[0].recovery * [.65, .52, .4][phase - 1])
    }
    // A high scale alone must never activate rush timing or mutate the catalog.
    assert.equal(prepare(normal, new Field()).skill, bosses[id].phases[0])
  })

  test('accelerated casts still respect blocks, interrupts and the full weak-point window', () => {
    const field = new Field(), boss = new BossEncounter('storm', 5, true)
    field.blocked.add(2)
    const events = boss.tick(1.25 + bosses.storm.phases[0].windup, field)
    assert.deepEqual(events.map(e => e.type), ['warning', 'cast'])
    assert.deepEqual(field.units.map(u => u.hp), [200 - Math.round(46 * 1.45), 200])
    boss.damage(boss.max * .7)
    boss.tick(.5 + bosses.storm.phases[2].windup - .01, field)
    const part = boss.parts[2]
    assert.equal(boss.warning?.partId, part.id)
    assert.deepEqual(boss.damage(part.max * .7, part.id).map(e => e.type), ['hit', 'interrupt', 'break'])
    assert.equal(boss.warning, undefined)
    assert.deepEqual(boss.tick(1.99, field), [])
    const later = boss.tick(20, field).filter(e => e.type === 'cast')
    assert.ok(later.length > 0 && later.every(e => e.warning.partId !== part.id))
  })

  test('large ticks deliver more casts without exceeding reinforcement caps', () => {
    const regular = new BossEncounter('machine'), rush = new BossEncounter('machine', 1, true)
    const field = new Field()
    const casts = rush.tick(30, field).filter(e => e.type === 'cast')
    assert.ok(casts.length > regular.tick(30, new Field()).filter(e => e.type === 'cast').length)
    assert.equal(field.livingSummons, 3)
    const crowded = new Field()
    crowded.population = 69
    new BossEncounter('machine', 1, true).tick(30, crowded)
    assert.equal(crowded.population, 70)
  })
})

describe('boss roster', () => {
  test('100 distinct bosses have 300 independent weak points and signature skills', () => {
    assert.deepEqual(Object.fromEntries(bossIds.map(id => [id, bosses[id].name])), {
      lava: '熔岩巨兽', storm: '风暴领主', frost: '冰霜女王', void: '虚空吞噬者',
      machine: '机械母体', tree: '远古树灵', time: '时空旅者', chaos: '混沌之核',
      magnet: '磁极巨像', dragon: '碧潭蛟王', mantis: '翡翠刀螳', crab: '霜礁巨蟹',
      whale: '鸣潮天鲸', anchor: '深海潜航者', wolf: '极夜白狼', spore: '梦孢菇皇',
      tank: '赤铜战车', moth: '幻雪蝶后', scorpion: '雷砂巨蝎', serpent: '碎镜蛇后',
      hive: '蜜蜡蜂母', forge: '铸日铁砧', penguin: '极光帝企鹅', kite: '引雷纸鸢',
      drill: '穿山钻鼹', portal: '折界魔门', orchid: '食梦兰姬', phoenix: '烬羽朱雀',
      beacon: '雾海灯塔', drummer: '战鼓雷猿', chess: '黑曜棋王', bat: '血月翼爵',
      stag: '繁花鹿神', tortoise: '焦土火龟', jelly: '星灯水母', compass: '逆极罗盘',
      spider: '锁魂蛛妃', mimic: '贪宝魔箱', totem: '苔石图腾', bull: '爆角蛮牛',
      narwhal: '霜矛独角鲸', eel: '双生雷鳗', train: '幽轨列车', oracle: '星轨先知',
      snail: '晶蔓蜗皇', lantern: '鬼火提灯', pirate: '断帆海盗', harp: '弦音妖琴',
      pyramid: '流沙金字塔', eclipse: '终焉星冕',
      inkCrane: '泼墨仙鹤', kiln: '青瓷窑鬼', panda: '铁竹熊侯', moonHare: '捣霜玉兔',
      thunderKoi: '跃门雷鲤', shadowPuppet: '走马影偶', teaSpirit: '雾岭茶仙', paperLion: '醒狮纸将',
      chimes: '雪岭编钟', riverJudge: '渡川判官', angler: '渊灯鮟鱇', urchin: '针潮海胆',
      coral: '血珊瑚公爵', nautilus: '回潮鹦鹉螺', kelp: '藻海缚王', walrus: '破冰海象',
      diver: '锈海寻宝客', ray: '裂空电鳐', oyster: '翡翠珠母', kraken: '沉城巨章',
      airship: '焰帆飞艇', loom: '雾丝织机', dynamo: '雷涌发电机', sawmill: '棘轮伐木机',
      clocktower: '封冬钟楼', locust: '蒸汽飞蝗', printer: '油墨印王', cannon: '赤膛要塞',
      glider: '冰翼信使', foundry: '万械总督', pangolin: '赤砂穿山甲', vulture: '噬风秃鹫',
      baobab: '千岁瓶树', scarabKing: '寒玉蜣王', mirageFox: '蜃楼沙狐', rhino: '苔甲巨犀',
      relicOwl: '星砂夜枭', ibis: '丹霞朱鹮', hyena: '沼毒鬣王', sphinx: '天罚狮身像',
      comet: '逐日彗犬', nebula: '星云天蚕', pulsar: '脉冲星蛙', greenhouse: '星舟花房',
      glacier: '冻星方舟', quasar: '耀变星瞳', redDwarf: '红矮熔星', archive: '万象藏书塔',
      starGate: '无涯潮汐门', worldSeed: '创世星种',
    })
    assert.equal(new Set(bossIds.map(id => bosses[id].name)).size, 100)
    assert.equal(new Set(bossIds.map(id => bosses[id].color)).size, 100)
    const layouts = bossIds.map(id => bosses[id].phases.map(({ part }) => [part.x, part.y].join(',')).sort().join('/'))
    assert.equal(new Set(layouts).size, 100)
    assert.deepEqual(phaseThresholds, [.68, .34])
    const skills = bossIds.flatMap(id => bosses[id].phases as readonly BossSkill[])
    assert.equal(new Set(skills.map(s => s.name)).size, 300)
    assert.equal(new Set(skills.map(s => s.part.id)).size, 300)
    assert.equal(new Set(skills.map(s => s.part.name)).size, 300)
  })

  test('invalid scaling and non-positive or non-finite inputs cannot corrupt encounter state', () => {
    const boss = new BossEncounter('lava')
    for (const n of [0, -1, NaN, Infinity]) {
      assert.throws(() => new BossEncounter('lava', n), RangeError)
      assert.deepEqual(boss.damage(n), [])
      assert.deepEqual(boss.tick(n, new Field()), [])
    }
    assert.deepEqual(boss.damage(100, 'moon'), [])
    assert.deepEqual(boss, new BossEncounter('lava'))
  })
})

for (const id of bossIds) describe(bosses[id].name, () => {
  test('stats, scaled parts and hit circles are complete and independent per spawn', () => {
    const def = bosses[id], boss = new BossEncounter(id, 1.5)
    assert.ok(def.hp > 0 && def.atk > 0 && def.speed > 0)
    assert.match(def.color, /^#[0-9a-f]{6}$/i)
    assert.equal(boss.max, Math.round(def.hp * 1.5))
    assert.equal(boss.hp, boss.max)
    assert.equal(def.phases.length, 3)
    assert.equal(boss.parts.length, 3)
    for (let i = 0; i < boss.parts.length; i++) {
      const part = boss.parts[i]
      const skill = def.phases[i]
      assert.ok(skill.name.trim() && skill.hint.trim() && part.name.trim())
      assert.ok(skill.windup > 0 && skill.recovery > 0 && skill.damage >= 0)
      assert.equal(part.id, skill.part.id)
      assert.equal(part.max, Math.round(skill.part.hp * 1.5))
      assert.equal(part.hp, part.max)
      assert.ok(part.hp > 0 && part.radius > 0)
      assert.ok([part.x, part.y].every(n => part.radius <= n && n + part.radius <= 160))
      for (const other of boss.parts.slice(i + 1)) {
        assert.ok(Math.hypot(part.x - other.x, part.y - other.y) > part.radius + other.radius)
      }
      assert.equal(bossPartAt(boss, part.x, part.y), part)
      assert.equal(bossPartAt(boss, part.x + part.radius, part.y), part)
      assert.equal(bossPartAt(boss, part.x + part.radius + .01, part.y), undefined)
      boss.damage(part.hp, part.id)
      assert.equal(bossPartAt(boss, part.x, part.y), undefined)
      assert.equal(new BossEncounter(id).parts[i].hp, skill.part.hp)
    }
    assert.equal(boss.hp, boss.max)
    assert.equal(boss.vulnerability, 1.45)
    assert.deepEqual(boss.tick(30, new Field()), [])
    boss.damage(100)
    assert.equal(boss.hp, boss.max - 145)
  })

  test('crossing 68% and 34% upgrades movement and attack once, including a two-phase hit', () => {
    const boss = new BossEncounter(id)
    for (const phase of [2, 3] as const) {
      const speed = boss.speed, attack = boss.attack
      const threshold = phase === 2 ? .68 : .34
      boss.damage(boss.hp - boss.max * threshold - .01)
      assert.equal(boss.phase, phase - 1)
      assert.deepEqual(boss.damage(.01).slice(1), [{ type: 'phase', phase }])
      assert.equal(boss.phase, phase)
      assert.ok(boss.speed > speed && boss.attack > attack)
    }
    const other = new BossEncounter(id)
    const warning = prepare(other, new Field())
    assert.deepEqual(other.damage(other.max * .7).slice(1), [
      { type: 'interrupt', partId: warning.partId }, { type: 'phase', phase: 2 }, { type: 'phase', phase: 3 },
    ])
    assert.equal(prepare(other, new Field()).partId, boss.parts[2].id)
    assert.equal(other.phase, 3)
  })

  for (const phase of phases) test(`phase ${phase} has an interruptible weak point and skips it after breaking`, () => {
    const boss = enter(id, phase), field = new Field()
    const part = boss.parts[phase - 1], hp = boss.hp
    const warning = prepare(boss, field)
    assert.equal(warning.partId, part.id)
    assert.deepEqual(boss.damage(10, warning.skill.part.id), [{ type: 'hit', partId: part.id, damage: 15, absorbed: 0 }])
    assert.equal(part.hp, part.max - 15)
    assert.ok(part.hitUntil > boss.time)
    assert.deepEqual(boss.damage(9999, part.id), [
      { type: 'hit', partId: part.id, damage: part.max - 15, absorbed: 0 },
      { type: 'interrupt', partId: part.id }, { type: 'break', partId: part.id },
    ])
    assert.equal(boss.warning, undefined)
    assert.equal(boss.hp, hp)
    assert.equal(boss.vulnerability, 1.15)
    assert.deepEqual(boss.damage(1, part.id), [])
    const events = boss.tick(18, field)
    if (phase === 1) {
      assert.deepEqual(events, [])
      boss.damage(boss.max * .3)
      assert.equal(prepare(boss, field).partId, boss.parts[1].id)
    } else {
      const casts = events.filter(e => e.type === 'cast')
      assert.equal(casts[0].warning.partId, boss.parts[0].id)
      assert.ok(casts.every(e => e.warning.partId !== part.id))
    }
  })
})

// Cell numbers are row-major on the 9 × 5 board. Lock the central guard
// first, then fill the entire board to verify the exact footprint on impact.
const board = Array.from({ length: BOARD_COLS * BOARD_ROWS }, (_, i) => i)
const lane = board.slice(18, 27)
const footprints: Record<BossSkill['pattern'], number[]> = {
  point: [22], pair: [21, 22], sweep: [21, 22, 23], cross: [13, 21, 22, 23, 31],
  lane, column: [4, 13, 22, 31, 40], axes: [4, 13, ...lane, 31, 40],
  diagonal: [2, 6, 12, 14, 22, 30, 32, 38, 42], board,
  fan: [2, 11, 12, 20, 21, 22, 29, 30, 38],
  burst: [12, 13, 14, 21, 22, 23, 30, 31, 32],
  saltire: [12, 14, 22, 30, 32],
  knight: [3, 5, 11, 15, 22, 29, 33, 39, 41],
  checker: board.filter(i => i % 2 === 0),
  rails: [2, 4, 11, 13, 20, 22, 29, 31, 38, 40],
  ranks: board.slice(9, 36),
  diamond: [4, 12, 13, 14, 20, 21, 22, 23, 24, 30, 31, 32, 40],
  ring: [2, 3, 4, 5, 6, 11, 15, 20, 22, 24, 29, 33, 38, 39, 40, 41, 42],
  hourglass: [2, 3, 4, 5, 6, 12, 13, 14, 22, 30, 31, 32, 38, 39, 40, 41, 42],
  trident: [0, 1, 2, 3, 4, 13, 18, 19, 20, 21, 22, 31, 36, 37, 38, 39, 40],
  stripes: [...board.slice(0, 9), ...lane, ...board.slice(36)],
  zigzag: [18, 20, 22, 24, 26, 28, 30, 32, 34],
}
type Attack = [BossSkill['pattern'], BossSkill['effect']['kind'], number]
const attacks: Record<BossId, [Attack, Attack, Attack]> = {
  lava: [['sweep', 'rupture', 36], ['cross', 'scorch', 28], ['lane', 'rupture', 62]],
  storm: [['pair', 'strike', 46], ['column', 'jam', 30], ['axes', 'delay', 54]],
  frost: [['point', 'frozen', 42], ['column', 'rupture', 32], ['board', 'frozen', 26]],
  void: [['point', 'swallow', 0], ['sweep', 'drain', 24], ['diagonal', 'strike', 76]],
  machine: [['point', 'summon', 0], ['lane', 'strike', 58], ['cross', 'shield', 38]],
  tree: [['point', 'summon', 0], ['sweep', 'poison', 30], ['axes', 'leech', 42]],
  time: [['pair', 'delay', 28], ['column', 'heal', 25], ['diagonal', 'frozen', 46]],
  chaos: [['diagonal', 'scorch', 30], ['axes', 'drain', 38], ['board', 'jam', 55]],
  magnet: [['pair', 'jam', 34], ['lane', 'drain', 35], ['diagonal', 'shield', 50]],
  dragon: [['column', 'strike', 48], ['cross', 'delay', 31], ['fan', 'leech', 52]],
  mantis: [['sweep', 'strike', 50], ['pair', 'poison', 36], ['axes', 'rupture', 46]],
  crab: [['point', 'rupture', 50], ['sweep', 'shield', 37], ['burst', 'frozen', 47]],
  whale: [['column', 'delay', 31], ['diamond', 'jam', 34], ['board', 'strike', 48]],
  anchor: [['cross', 'rupture', 32], ['pair', 'drain', 39], ['lane', 'delay', 56]],
  wolf: [['pair', 'frozen', 32], ['point', 'summon', 0], ['axes', 'poison', 40]],
  spore: [['cross', 'poison', 28], ['column', 'drain', 30], ['board', 'delay', 35]],
  tank: [['burst', 'scorch', 38], ['lane', 'jam', 44], ['column', 'shield', 52]],
  moth: [['fan', 'frozen', 27], ['cross', 'jam', 33], ['diagonal', 'heal', 57]],
  scorpion: [['point', 'poison', 49], ['pair', 'leech', 42], ['diamond', 'rupture', 55]],
  serpent: [['diagonal', 'delay', 30], ['lane', 'poison', 39], ['axes', 'scorch', 48]],
  hive: [['point', 'summon', 0], ['saltire', 'jam', 30], ['checker', 'poison', 37]],
  forge: [['column', 'shield', 38], ['fan', 'scorch', 35], ['burst', 'rupture', 57]],
  penguin: [['lane', 'frozen', 31], ['point', 'summon', 0], ['rails', 'delay', 49]],
  kite: [['rails', 'strike', 26], ['cross', 'drain', 33], ['checker', 'delay', 44]],
  drill: [['saltire', 'rupture', 27], ['knight', 'strike', 50], ['diamond', 'delay', 48]],
  portal: [['sweep', 'jam', 28], ['point', 'swallow', 0], ['rails', 'rupture', 49]],
  orchid: [['point', 'swallow', 0], ['burst', 'poison', 32], ['diagonal', 'leech', 48]],
  phoenix: [['rails', 'scorch', 30], ['point', 'summon', 0], ['board', 'scorch', 36]],
  beacon: [['lane', 'delay', 30], ['point', 'summon', 0], ['diagonal', 'jam', 50]],
  drummer: [['cross', 'strike', 36], ['knight', 'delay', 33], ['ranks', 'jam', 45]],
  chess: [['checker', 'rupture', 24], ['knight', 'frozen', 38], ['axes', 'strike', 63]],
  bat: [['pair', 'leech', 37], ['fan', 'drain', 35], ['saltire', 'poison', 52]],
  stag: [['diamond', 'heal', 27], ['rails', 'poison', 34], ['ranks', 'leech', 40]],
  tortoise: [['diamond', 'scorch', 28], ['lane', 'shield', 42], ['knight', 'scorch', 50]],
  jelly: [['burst', 'jam', 29], ['column', 'poison', 36], ['board', 'drain', 39]],
  compass: [['diagonal', 'jam', 30], ['rails', 'frozen', 36], ['diamond', 'drain', 50]],
  spider: [['cross', 'jam', 26], ['diagonal', 'poison', 37], ['point', 'summon', 0]],
  mimic: [['burst', 'drain', 32], ['point', 'summon', 0], ['sweep', 'leech', 57]],
  totem: [['saltire', 'shield', 35], ['fan', 'rupture', 38], ['ranks', 'strike', 53]],
  bull: [['fan', 'strike', 40], ['pair', 'rupture', 44], ['lane', 'scorch', 52]],
  narwhal: [['cross', 'frozen', 28], ['ranks', 'frozen', 30], ['diamond', 'strike', 59]],
  eel: [['rails', 'jam', 32], ['diamond', 'shield', 36], ['checker', 'leech', 43]],
  train: [['point', 'summon', 0], ['fan', 'delay', 34], ['ranks', 'scorch', 46]],
  oracle: [['saltire', 'delay', 30], ['cross', 'heal', 34], ['knight', 'rupture', 56]],
  snail: [['pair', 'shield', 34], ['checker', 'jam', 32], ['fan', 'poison', 50]],
  lantern: [['sweep', 'scorch', 32], ['knight', 'poison', 35], ['burst', 'leech', 49]],
  pirate: [['pair', 'drain', 37], ['point', 'summon', 0], ['burst', 'delay', 53]],
  harp: [['sweep', 'delay', 32], ['saltire', 'frozen', 38], ['ranks', 'delay', 46]],
  pyramid: [['rails', 'rupture', 33], ['ranks', 'poison', 32], ['rails', 'heal', 55]],
  eclipse: [['checker', 'strike', 39], ['ranks', 'shield', 42], ['board', 'leech', 52]],
  inkCrane: [['diagonal', 'jam', 33], ['trident', 'rupture', 36], ['zigzag', 'delay', 55]],
  kiln: [['burst', 'scorch', 35], ['column', 'frozen', 41], ['ring', 'strike', 57]],
  panda: [['rails', 'rupture', 36], ['hourglass', 'heal', 34], ['sweep', 'delay', 64]],
  moonHare: [['pair', 'delay', 35], ['knight', 'frozen', 39], ['stripes', 'jam', 46]],
  thunderKoi: [['zigzag', 'strike', 35], ['fan', 'shield', 38], ['axes', 'drain', 51]],
  shadowPuppet: [['point', 'swallow', 0], ['stripes', 'scorch', 36], ['hourglass', 'leech', 51]],
  teaSpirit: [['diamond', 'poison', 32], ['lane', 'jam', 38], ['checker', 'poison', 45]],
  paperLion: [['cross', 'drain', 37], ['lane', 'delay', 42], ['burst', 'rupture', 56]],
  chimes: [['saltire', 'frozen', 33], ['zigzag', 'jam', 40], ['board', 'delay', 39]],
  riverJudge: [['pair', 'leech', 41], ['point', 'summon', 0], ['trident', 'rupture', 54]],
  angler: [['point', 'swallow', 0], ['ring', 'rupture', 39], ['fan', 'poison', 54]],
  urchin: [['ring', 'strike', 30], ['rails', 'poison', 39], ['knight', 'delay', 54]],
  coral: [['point', 'summon', 0], ['cross', 'scorch', 41], ['stripes', 'leech', 48]],
  nautilus: [['hourglass', 'shield', 35], ['sweep', 'drain', 40], ['axes', 'frozen', 48]],
  kelp: [['trident', 'jam', 32], ['saltire', 'poison', 41], ['column', 'rupture', 58]],
  walrus: [['lane', 'rupture', 40], ['zigzag', 'frozen', 38], ['ranks', 'delay', 49]],
  diver: [['column', 'heal', 36], ['diamond', 'scorch', 39], ['pair', 'drain', 60]],
  ray: [['stripes', 'delay', 30], ['diagonal', 'strike', 41], ['ring', 'jam', 49]],
  oyster: [['burst', 'shield', 32], ['point', 'swallow', 0], ['hourglass', 'poison', 53]],
  kraken: [['rails', 'leech', 37], ['board', 'jam', 32], ['trident', 'strike', 55]],
  airship: [['knight', 'scorch', 35], ['point', 'summon', 0], ['zigzag', 'rupture', 54]],
  loom: [['column', 'jam', 36], ['lane', 'poison', 38], ['checker', 'frozen', 47]],
  dynamo: [['cross', 'strike', 38], ['rails', 'rupture', 39], ['board', 'drain', 41]],
  sawmill: [['sweep', 'strike', 42], ['fan', 'jam', 39], ['ring', 'rupture', 54]],
  clocktower: [['axes', 'delay', 34], ['hourglass', 'frozen', 37], ['diamond', 'heal', 55]],
  locust: [['knight', 'jam', 36], ['point', 'summon', 0], ['ranks', 'leech', 47]],
  printer: [['checker', 'poison', 32], ['burst', 'delay', 40], ['stripes', 'strike', 51]],
  cannon: [['pair', 'scorch', 41], ['trident', 'delay', 40], ['diamond', 'strike', 61]],
  glider: [['point', 'frozen', 46], ['zigzag', 'leech', 39], ['board', 'jam', 41]],
  foundry: [['point', 'summon', 0], ['stripes', 'shield', 39], ['hourglass', 'rupture', 55]],
  pangolin: [['lane', 'shield', 38], ['hourglass', 'scorch', 40], ['diagonal', 'rupture', 56]],
  vulture: [['pair', 'poison', 40], ['ring', 'delay', 37], ['fan', 'leech', 54]],
  baobab: [['column', 'drain', 36], ['point', 'summon', 0], ['trident', 'poison', 54]],
  scarabKing: [['sweep', 'frozen', 34], ['checker', 'shield', 35], ['stripes', 'rupture', 49]],
  mirageFox: [['point', 'summon', 0], ['diagonal', 'drain', 39], ['burst', 'jam', 55]],
  rhino: [['trident', 'strike', 40], ['diamond', 'shield', 38], ['axes', 'delay', 54]],
  relicOwl: [['hourglass', 'delay', 33], ['cross', 'frozen', 39], ['point', 'summon', 0]],
  ibis: [['diagonal', 'scorch', 34], ['pair', 'heal', 44], ['stripes', 'scorch', 48]],
  hyena: [['point', 'summon', 0], ['sweep', 'poison', 43], ['diamond', 'jam', 53]],
  sphinx: [['knight', 'drain', 38], ['ring', 'delay', 41], ['board', 'strike', 44]],
  comet: [['fan', 'scorch', 38], ['zigzag', 'strike', 42], ['lane', 'rupture', 58]],
  nebula: [['ring', 'leech', 35], ['rails', 'delay', 41], ['hourglass', 'frozen', 52]],
  pulsar: [['ranks', 'jam', 34], ['knight', 'drain', 41], ['column', 'delay', 58]],
  greenhouse: [['point', 'summon', 0], ['checker', 'heal', 35], ['board', 'poison', 42]],
  glacier: [['point', 'swallow', 0], ['trident', 'frozen', 39], ['ring', 'drain', 53]],
  quasar: [['hourglass', 'strike', 38], ['pair', 'jam', 44], ['stripes', 'delay', 52]],
  redDwarf: [['diamond', 'scorch', 37], ['saltire', 'shield', 41], ['trident', 'scorch', 55]],
  archive: [['zigzag', 'frozen', 35], ['burst', 'drain', 42], ['checker', 'rupture', 50]],
  starGate: [['rails', 'delay', 39], ['stripes', 'leech', 41], ['board', 'frozen', 45]],
  worldSeed: [['ring', 'poison', 41], ['trident', 'shield', 47], ['board', 'leech', 53]],
}

describe('signature skills', () => {
  test('the attack table covers every rush form, all three phases and every footprint', () => {
    assert.equal(Object.keys(attacks).length, 100)
    assert.deepEqual(new Set(Object.keys(attacks)), new Set(bossRush.objective.bosses.map(bossForm)))
    const entries = Object.values(attacks).flat()
    assert.equal(entries.length, 300)
    assert.deepEqual(new Set(entries.map(([pattern]) => pattern)), new Set(Object.keys(footprints)))
  })

  for (const id of bossIds) for (const phase of phases) {
    const skill = bosses[id].phases[phase - 1]
    test(`${id} / ${phase} / ${skill.name} locks cells, resolves once and recovers`, () => {
      const boss = enter(id, phase), field = new Field(), hp = boss.hp
      const warning = prepare(boss, field)
      assert.equal(warning.skill, skill)
      assert.equal(warning.partId, skill.part.id)
      const [pattern, kind, damage] = attacks[id][phase - 1]
      assert.deepEqual([skill.pattern, skill.effect.kind, skill.damage], [pattern, kind, damage])
      const cells = footprints[pattern]
      assert.ok(warning.cells.every(c => isBoardCell(c.col, c.row)))
      assert.deepEqual(warning.cells.map(c => c.row * BOARD_COLS + c.col).sort((a, b) => a - b), cells)
      assert.deepEqual(boss.tick(skill.windup - .01, field), [])
      assert.deepEqual(field, new Field())
      field.units = board.map(i => guard(i, i % BOARD_COLS, Math.floor(i / BOARD_COLS)))
      const hits = kind === 'summon' ? 0 : cells.length
      assert.deepEqual(boss.tick(.01, field), [{ type: 'cast', warning, hits }])
      assert.equal(boss.warning, undefined)
      const effect = skill.effect
      for (const u of field.units) {
        const target = cells.includes(u.uid)
        assert.equal(u.hp, target ? 200 - damage : 200)
        assert.equal(boss.blocksPlacement(Math.floor(u.x), u.y), target && kind === 'rupture')
        assert.equal(boss.swallowed(u.uid), target && kind === 'swallow')
        for (const status of ['scorch', 'frozen', 'jam', 'poison'] as const) {
          assert.equal(u[status], target && effect.kind === status ? effect.seconds : 0)
        }
        assert.equal(u.timer, target && effect.kind === 'delay' ? 1 + effect.seconds : 1)
      }
      assert.equal(field.energy, effect.kind === 'drain' ? 100 - effect.amount : 100)
      assert.deepEqual(field.spawns, effect.kind === 'summon'
        ? Array.from({ length: effect.count }, (_, i) => [effect.type, 2 + i]) : [])
      assert.equal(boss.shield, effect.kind === 'shield' ? effect.amount : 0)
      const healing = effect.kind === 'heal' ? effect.amount : effect.kind === 'leech' ? effect.amount * hits : 0
      assert.equal(boss.hp, Math.min(boss.max, hp + healing))
      assert.deepEqual(boss.tick(skill.recovery - .01, field), [])
      const next = boss.tick(.01, field)
      assert.equal(next.length, 1)
      assert.ok(next[0].type === 'warning')
      assert.equal(next[0].warning.partId, boss.parts[0].id)
    })
  }
})

describe('combat edge cases', () => {
  // Read each stencil relative to the locked cell. Trident prongs reach the
  // tree even with an anchor on the far right. The zigzag turns up at row 4.
  for (const rush of [false, true]) for (const [id, phase, pattern] of [
    ['kiln', 3, 'ring'], ['panda', 2, 'hourglass'], ['inkCrane', 2, 'trident'],
    ['moonHare', 3, 'stripes'], ['inkCrane', 3, 'zigzag'],
  ] as const) test(`${pattern} locks and hits the correct cells at all 45 anchors in ${rush ? 'rush' : 'normal'} mode`, () => {
    for (const anchor of board) {
      const x = anchor % BOARD_COLS, y = Math.floor(anchor / BOARD_COLS)
      const field = new Field([guard(1, x, y)])
      const boss = enter(id, phase, rush)
      const warning = prepare(boss, field, rush ? .5 : 1)
      assert.equal(warning.skill.pattern, pattern)
      assert.deepEqual(warning.cells[0], { col: x, row: y })
      const expected = board.filter(i => {
        const col = i % BOARD_COLS, row = Math.floor(i / BOARD_COLS)
        const dx = col - x, dy = row - y
        switch (pattern) {
          case 'ring': return ['#####', '#...#', '#.#.#', '#...#', '#####'][dy + 2]?.[dx + 2] === '#'
          case 'hourglass': return ['#####', '.###.', '..#..', '.###.', '#####'][dy + 2]?.[dx + 2] === '#'
          case 'trident': return (dx === 0 && Math.abs(dy) <= 2) || (dx < 0 && [-2, 0, 2].includes(dy))
          case 'stripes': return row % 2 === y % 2
          case 'zigzag': return row === (col % 2 === x % 2 ? y : y === 4 ? 3 : y + 1)
        }
      })
      assert.ok(warning.cells.every(c => isBoardCell(c.col, c.row)))
      const locked = warning.cells.map(c => c.row * BOARD_COLS + c.col).sort((a, b) => a - b)
      assert.deepEqual(locked, expected, `warning at (${x}, ${y})`)
      field.units = board.map(i => guard(i, i % BOARD_COLS, Math.floor(i / BOARD_COLS)))
      assert.deepEqual(boss.tick(warning.skill.windup, field), [{ type: 'cast', warning, hits: expected.length }])
      const remainingHp = board.map(i => expected.includes(i) ? 200 - warning.skill.damage : 200)
      assert.deepEqual(field.units.map(u => u.hp), remainingHp, `impact at (${x}, ${y})`)
    }
  })

  test('fans face the tree and local areas clip at the corner without wrapping or double hits', () => {
    const edge = (id: BossId, phase: BossPhase, row = 0) => {
      const { warning } = cast(enter(id, phase), new Field([guard(1, 8, row)]))
      return warning.cells.map(c => c.row * BOARD_COLS + c.col).sort((a, b) => a - b)
    }
    assert.deepEqual(edge('dragon', 3), [6, 7, 8, 15, 16, 24])
    assert.deepEqual(edge('crab', 3), [7, 8, 16, 17])
    assert.deepEqual(edge('whale', 2), [6, 7, 8, 16, 17, 26])
    assert.deepEqual(edge('kiln', 3), [6, 8, 15, 24, 25, 26])
    assert.deepEqual(edge('panda', 2), [8, 16, 17, 24, 25, 26])
    assert.deepEqual(edge('inkCrane', 2), [...board.slice(0, 9), 17, ...lane])
    assert.deepEqual(edge('moonHare', 3, 1), [...board.slice(9, 18), ...board.slice(27, 36)])
    assert.deepEqual(edge('inkCrane', 3, 4), [28, 30, 32, 34, 36, 38, 40, 42, 44])
  })

  test('targeting ignores dead, tree and off-board guards, resolves ties by uid and clips at the corner', () => {
    const field = new Field([
      { ...guard(1, 8), tree: true }, { ...guard(2, 8), hp: 0 }, guard(3, 9),
      guard(5, 8, 4), guard(4, 8, 0), guard(6, 7, 0),
    ])
    const boss = enter('lava', 2)
    const { hits, warning } = cast(boss, field)
    assert.deepEqual(warning.cells, [{ col: 8, row: 0 }, { col: 7, row: 0 }, { col: 8, row: 1 }])
    assert.equal(hits, 2)
    assert.deepEqual(field.units.map(u => u.scorch), [0, 0, 0, 0, 3, 3])
  })

  test('moving out of the locked cells dodges attacks and blocked hits cannot drain or leech', () => {
    const field = new Field(), boss = enter('void', 2)
    field.blocked.add(2)
    const warning = prepare(boss, field)
    field.units[0].x = 8.5
    assert.deepEqual(boss.tick(warning.skill.windup, field), [{ type: 'cast', warning, hits: 0 }])
    assert.equal(field.energy, 100)
    field.energy = 5
    cast(enter('chaos', 2), field)
    assert.equal(field.energy, 0)
    const tree = enter('tree', 3), hp = tree.hp
    assert.equal(cast(tree, field).hits, 1)
    assert.equal(tree.hp, hp + 18)
    assert.equal(field.units[1].hp, 200)
  })

  test('blocked, lethal and overlapping status effects respect the guard damage pipeline', () => {
    const field = new Field([guard(1), guard(2, 3), guard(3, 5)])
    field.blocked.add(1)
    field.units[1].hp = 1
    field.units[2].frozen = 4
    assert.equal(cast(enter('frost', 3), field).hits, 2)
    assert.deepEqual(field.units.map(u => u.frozen), [0, 0, 4])
    assert.equal(field.units[0].hp, 200)
    assert.ok(field.units[1].hp <= 0)
  })

  test('the time dial can heal over a threshold without replaying the transition', () => {
    const boss = enter('time', 2)
    cast(boss, new Field([]))
    assert.ok(boss.hp > boss.max * .68)
    assert.equal(boss.phase, 2)
    assert.deepEqual(boss.damage(64).map(e => e.type), ['hit'])
    assert.equal(boss.phase, 2)
  })

  test('shield absorbs body shots only and breaking the reactor removes the remainder', () => {
    const boss = enter('machine', 3), hp = boss.hp
    cast(boss, new Field())
    assert.deepEqual(boss.damage(75), [{ type: 'hit', damage: 0, absorbed: 75 }])
    assert.equal(boss.shield, 25)
    boss.damage(999, 'reactor')
    assert.equal(boss.hp, hp)
    assert.equal(boss.shield, 0)
    assert.equal(boss.tick(20, new Field()).some(e => e.type === 'cast' && e.warning.partId === 'reactor'), false)
  })

  test('summons use neighbouring lanes at the bottom edge and obey both live caps across large ticks', () => {
    const field = new Field([guard(1, 0, BOARD_ROWS - 1)])
    new BossEncounter('machine').tick(30, field)
    assert.deepEqual(field.spawns, [['raider', 4], ['raider', 3], ['raider', 4]])
    const crowded = new Field([])
    crowded.population = 69
    new BossEncounter('machine').tick(30, crowded)
    assert.deepEqual(crowded.spawns, [['raider', 2]])
    assert.equal(crowded.population, 70)
  })

  for (const mode of ['expires', 'breaks', 'defeat'] as const) {
    test(`swallow cleanup / ${mode}`, () => {
      const boss = new BossEncounter('void'), field = new Field()
      cast(boss, field)
      assert.ok(boss.swallowed(1))
      boss.damage(boss.max * .33)
      const warning = prepare(boss, field)
      assert.deepEqual(warning.cells[0], { col: 3, row: 2 })
      boss.tick(3.99, field)
      assert.ok(boss.swallowed(1))
      assert.equal(field.units[0].hp, 200)
      if (mode === 'expires') boss.tick(.01, field)
      if (mode === 'breaks') boss.damage(999, 'maw')
      if (mode === 'defeat') boss.damage(boss.max)
      assert.equal(boss.swallowed(1), false)
    })

    test(`rupture cleanup / ${mode}`, () => {
      const boss = new BossEncounter('lava'), field = new Field([])
      cast(boss, field)
      boss.tick(3.99, field)
      assert.ok(boss.blocksPlacement(4, 2))
      assert.equal(boss.blocksPlacement(4, 1), false)
      if (mode === 'expires') boss.tick(.01, field)
      if (mode === 'breaks') boss.damage(999, 'gauntlet')
      if (mode === 'defeat') boss.damage(boss.max)
      assert.equal(boss.blocksPlacement(4, 2), false)
    })
  }

  test('breaking an unrelated part preserves the current attack and defeat cancels it permanently', () => {
    const boss = new BossEncounter('frost'), field = new Field()
    const warning = prepare(boss, field)
    boss.damage(999, 'mirror')
    assert.equal(boss.warning, warning)
    assert.deepEqual(boss.damage(9999).slice(1), [{ type: 'interrupt', partId: 'scepter' }, { type: 'defeat' }])
    assert.equal(bossPartAt(boss, 27, 61), undefined)
    assert.deepEqual(boss.tick(20, field), [])
    assert.deepEqual(boss.damage(10), [])
    assert.deepEqual(field, new Field())
  })
})

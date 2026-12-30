import type { IconName } from '../art/items'
import { BOARD_COLS, guards, isBoardCell, relics as originals } from './content'
import { recipes, type Reaction } from './reactions'
import type { Change, Stone } from './terrain'

export const relicCategories = {
  battle: '战斗属性', network: '能量网络', terrain: '地形机制',
  reaction: '元素反应', resource: '资源收益', skill: '特殊技能',
} as const
export type RelicCategory = keyof typeof relicCategories
export const relicRarities = ['普通', '稀有', '史诗', '传说'] as const
export const relicGemPrices = [0, 0, 6, 12] as const

// Values are additive percentage points unless the unit says otherwise.
// Share caps and labels between combat, building previews and the codex.
const bonusRules = {
  attack: ['攻击', 80, '%'], health: ['生命', 120, '%'], haste: ['行动速度', 65, '%'],
  discount: ['部署消耗', 50, '%', '-'], entryHeal: ['入场治疗邻格', 260, ''],
  armor: ['承伤', 45, '%', '-'], healing: ['治疗量', 70, '%'],
  startDew: ['开局灵露', 200, ''], dewRate: ['自然回露', 60, '%'],
  waveDew: ['每波灵露', 90, ''], killDew: ['击杀灵露', 4, ''],
  sourceDew: ['每个源点产露', 2, '/秒'], linkDew: ['每个中继产露', 1, '/秒'],
  diagonal: ['可连接斜角邻格', 1, '开关'], reach: ['直线连接距离', 1, '格'],
  linkHaste: ['通电时行动速度', 36, '%'], linkAttack: ['通电时攻击', 40, '%'],
  bogHaste: ['沼泽行动速度', 40, '%'], springDew: ['资源泉产露', 9, '/秒'],
  ventDamage: ['熔岩裂缝伤害', 60, '/秒'], frostDamage: ['冰霜伤害', 45, '/秒'],
  stormHaste: ['风暴能量行动速度', 40, '%'], gateDamage: ['传送门穿透伤害', 240, ''],
  stoneCooldown: ['元素石冷却', 65, '%', '-'], grassAttack: ['芳草攻击', 30, '%'],
  wellHeal: ['泉眼自愈', 25, '/秒'], windHaste: ['风口行动速度', 35, '%'],
  veinAttack: ['晶脉攻击', 45, '%'], thornDamage: ['荆棘伤害', 50, '/秒'],
  islandDiscount: ['浮岛部署消耗', 35, '%', '-'],
  radius: ['反应半径', 50, '%'], duration: ['持续领域时间', 60, '%'],
  reactionDew: ['触发领域回露', 20, ''],
  firestorm: ['烈焰风暴每次伤害', 26, ''], frozen: ['冻结电场定身', 2, '秒'],
  current: ['导电每次伤害', 12, ''], lava: ['熔岩每次伤害', 18, ''],
  life: ['生命领域每次治疗', 22, ''], void: ['虚空爆燃伤害', 100, ''],
  blizzard: ['极寒风暴每次伤害', 20, ''], bio: ['生物电场行动速度', 40, '%'],
  coins: ['战斗金币', 45, '%'], victoryCoins: ['胜利金币', 50, ''],
  firstGems: ['首通晶石', 4, ''], xp: ['赛季经验', 60, '%'],
  tokens: ['活动代币', 35, '%'], growth: ['作物生长时间', 40, '%', '-'],
  forgeDiscount: ['秘宝金币价格', 35, '%', '-'], refund: ['战中回收比例', 30, '%'],
  meteorDamage: ['星雨伤害', 90, '%'], meteorCooldown: ['星雨冷却', 50, '%', '-'],
  meteorWidth: ['星雨横向半径', 1.5, '格'], meteorRoot: ['星雨定身', 2.4, '秒'],
  meteorDew: ['星雨回露', 65, ''], evolutionDiscount: ['进化消耗', 40, '%', '-'],
  ultimate: ['终技伤害', 75, '%'], bottle: ['星露瓶补给', 100, ''],
} as const
export type BonusKey = keyof typeof bonusRules
export type Bonuses = Readonly<Partial<Record<BonusKey, number>>>

export function combineBonuses(...sources: Bonuses[]): Bonuses {
  const result: Partial<Record<BonusKey, number>> = {}
  for (const source of sources) {
    for (const key of Object.keys(source) as BonusKey[]) {
      const n = source[key]
      if (!Object.hasOwn(bonusRules, key) || !n || !Number.isFinite(n) || n < 0) continue
      result[key] = Math.min(bonusRules[key][1], (result[key] ?? 0) + n)
    }
  }
  return result
}

export function bonusDisplay(key: BonusKey, amount: number) {
  const [name, , unit, sign = '+'] = bonusRules[key]
  return { name, value: unit === '开关' ? '' : sign + amount + unit }
}

export function describeBonuses(bonuses: Bonuses): string[] {
  return (Object.keys(bonuses) as BonusKey[]).map(key => {
    const { name, value } = bonusDisplay(key, bonuses[key]!)
    return value ? name + ' ' + value : name
  })
}

function set(name: string, category: RelicCategory, two: Bonuses, four: Bonuses) {
  return { name, category, two, four }
}

export const relicSets = {
  oath: set('初代守望', 'battle', { health: 12 }, { attack: 12, haste: 8 }),
  bastion: set('琥珀壁垒', 'battle', { armor: 6 }, { entryHeal: 60, healing: 15 }),
  circuit: set('萤火回路', 'network', { linkDew: 0.2 }, { linkAttack: 15, linkHaste: 10 }),
  reservoir: set('朝露水庭', 'network', { startDew: 35 }, { dewRate: 12, waveDew: 20 }),
  fault: set('裂谷行者', 'terrain', { stoneCooldown: 12 }, { attack: 10, springDew: 2 }),
  isles: set('云海浮洲', 'terrain', { discount: 6 }, { haste: 10, grassAttack: 8 }),
  storm: set('八脉交响', 'reaction', { radius: 12 }, { reactionDew: 6, duration: 20 }),
  crucible: set('炼星秘典', 'reaction', { reactionDew: 4 }, { radius: 18, void: 35 }),
  granary: set('金穗丰年', 'resource', { coins: 6 }, { victoryCoins: 12, growth: 8 }),
  caravan: set('星舟商旅', 'resource', { xp: 7 }, { tokens: 10, firstGems: 1 }),
  comet: set('流星航标', 'skill', { meteorCooldown: 10 }, { meteorDamage: 22, meteorDew: 20 }),
  awakening: set('破茧之歌', 'skill', { evolutionDiscount: 8 }, { ultimate: 18, healing: 12 }),
} as const
export type RelicSetId = keyof typeof relicSets
export const relicSetIds = Object.keys(relicSets) as RelicSetId[]

function relic<Id extends string>(
  id: Id, setId: RelicSetId, name: string, icon: Exclude<IconName, 'coin' | 'crystal'>,
  tier: 0 | 1 | 2 | 3, effects: Bonuses, price = [140, 210, 300, 420][tier],
) {
  const category = relicSets[setId].category
  return { id, setId, name, icon, tier, price, gemPrice: relicGemPrices[tier], category, effects,
    scope: category === 'battle' ? 'wearer' as const : 'team' as const,
    desc: describeBonuses(effects).join('、') }
}

function original<Id extends string>(index: 0 | 1 | 2 | 3, id: Id, effects: Bonuses) {
  const { name, icon, price } = originals[index]
  return relic(id, 'oath', name, icon, 1, effects, price)
}

// Only the four legacy entries have numeric indices. Save all new items by ID.
export const relics = [
  original(0, 'sun-seal', { attack: 22 }),
  original(1, 'moon-dew', { haste: 18 }),
  original(2, 'elder-pact', { health: 55, entryHeal: 120 }),
  original(3, 'heart-jade', { discount: 20 }),
  relic('twin-leaves', 'oath', '双生叶刃', 'leaf', 0, { attack: 9, haste: 5 }),
  relic('watch-horn', 'oath', '破晓号角', 'flag', 2, { attack: 16, entryHeal: 75 }),
  relic('summer-diadem', 'oath', '长夏王冠', 'crown', 3, { attack: 18, health: 28, haste: 6 }),

  relic('bark-plate', 'bastion', '叠皮甲', 'rock', 0, { armor: 12 }),
  relic('red-sap', 'bastion', '红脂髓', 'heart', 0, { health: 25, healing: 8 }),
  relic('mender', 'bastion', '织伤针', 'potion', 1, { healing: 30 }),
  relic('bronze-bell', 'bastion', '铜叶风铃', 'wind', 1, { haste: 10, armor: 8 }),
  relic('iron-root', 'bastion', '铁根桩', 'tower', 2, { armor: 17, health: 20 }),
  relic('first-aid', 'bastion', '随军药箱', 'chest', 2, { discount: 12, entryHeal: 100 }),
  relic('amber-lion', 'bastion', '琥珀狮心', 'springLion', 3, { armor: 20, attack: 14, healing: 12 }),

  relic('copper-wire', 'circuit', '细铜藤', 'bolt', 0, { linkDew: 0.25 }),
  relic('firefly-jar', 'circuit', '萤光集瓶', 'fireflyBottle', 0, { sourceDew: 0.75 }),
  relic('diode', 'circuit', '偏光棱镜', 'prism', 1, { diagonal: 1 }),
  relic('relay-rod', 'circuit', '跃枝杖', 'dragonPaddle', 1, { reach: 1 }),
  relic('arc-dial', 'circuit', '弧光盘', 'fireflyCompass', 2, { linkHaste: 14 }),
  relic('coil', 'circuit', '鸣雷线圈', 'firefly', 2, { linkAttack: 18 }),
  relic('north-star', 'circuit', '北辰灯塔', 'lantern', 3, { sourceDew: 1, linkDew: 0.35, linkHaste: 6 }),

  relic('dew-cup', 'reservoir', '朝露盏', 'dew', 0, { startDew: 40 }),
  relic('reed-pipe', 'reservoir', '芦笛', 'dragonMugwort', 0, { dewRate: 8 }),
  relic('tide-basin', 'reservoir', '潮汐盆', 'float', 1, { waveDew: 24 }),
  relic('hunter-flask', 'reservoir', '猎潮壶', 'moonBrew', 1, { killDew: 1 }),
  relic('rain-wheel', 'reservoir', '听雨轮', 'poolFloat', 2, { dewRate: 12, sourceDew: 0.5 }),
  relic('canal-key', 'reservoir', '水闸钥', 'gate', 2, { startDew: 60, waveDew: 12 }),
  relic('deep-heart', 'reservoir', '深海之心', 'dragonBadge', 3, { killDew: 2, linkDew: 0.3 }),

  relic('mud-shoe', 'fault', '踏沼靴', 'bog', 0, { bogHaste: 25 }),
  relic('spring-scoop', 'fault', '银泉杓', 'poolJuice', 0, { springDew: 3 }),
  relic('magma-tooth', 'fault', '熔脊牙', 'iceCoal', 1, { ventDamage: 30 }),
  relic('ice-spike', 'fault', '寒棘刺', 'frost', 1, { frostDamage: 24 }),
  relic('storm-vane', 'fault', '风暴舵', 'boat', 2, { stormHaste: 24, linkHaste: 4 }),
  relic('rift-nail', 'fault', '界门钉', 'ruins', 2, { gateDamage: 150 }),
  relic('rune-wheel', 'fault', '三相法轮', 'fireflyBadge', 3, { stoneCooldown: 30, radius: 8 }),

  relic('grass-knot', 'isles', '芳草结', 'seed', 0, { grassAttack: 9 }),
  relic('well-lily', 'isles', '泉中睡莲', 'dew', 0, { wellHeal: 10 }),
  relic('kite-tail', 'isles', '纸鸢长尾', 'fireflyCrane', 1, { windHaste: 18 }),
  relic('quartz', 'isles', '晶簇石', 'quartz', 1, { veinAttack: 24 }),
  relic('bramble', 'isles', '荆棘腕环', 'swords', 2, { thornDamage: 28, armor: 3 }),
  relic('air-anchor', 'isles', '浮空锚', 'poolBadge', 2, { islandDiscount: 24, refund: 5 }),
  relic('sky-atlas', 'isles', '浮洲绘卷', 'book', 3, { grassAttack: 10, wellHeal: 8, veinAttack: 12 }),

  relic('cinder-fan', 'storm', '扬烬扇', 'fire', 0, { firestorm: 8 }),
  relic('still-needle', 'storm', '凝时针', 'iceStamp', 0, { frozen: 0.6 }),
  relic('eel-scale', 'storm', '雷鳗鳞', 'bolt', 1, { current: 5 }),
  relic('lava-core', 'storm', '地火核', 'rock', 1, { lava: 8 }),
  relic('life-bud', 'storm', '还生芽', 'leaf', 2, { life: 10, healing: 5 }),
  relic('night-fuse', 'storm', '暗燃引线', 'springFirecracker', 2, { void: 50 }),
  relic('white-out', 'storm', '苍白天幕', 'iceBadge', 3, { blizzard: 12, frozen: 0.4 }),

  relic('spark-seed', 'crucible', '电芽孢', 'firefly', 0, { bio: 12 }),
  relic('halo', 'crucible', '涟漪环', 'float', 0, { radius: 10 }),
  relic('long-night', 'crucible', '永夜烛', 'lantern', 1, { duration: 18 }),
  relic('rain-stone', 'crucible', '唤雨石', 'moon', 1, { reactionDew: 6 }),
  relic('steam', 'crucible', '沸腾釜', 'cocoa', 2, { firestorm: 6, lava: 6 }),
  relic('thunder-script', 'crucible', '奔雷符', 'ticket', 2, { current: 3, bio: 10 }),
  relic('eclipse', 'crucible', '日蚀天仪', 'moonBadge', 3, { void: 28, life: 8, radius: 12 }),

  relic('gold-sickle', 'granary', '镀金镰', 'grain', 0, { coins: 6 }),
  relic('sprout-box', 'granary', '育苗匣', 'seed', 0, { growth: 8 }),
  relic('full-sack', 'granary', '满仓袋', 'bag', 1, { victoryCoins: 12 }),
  relic('old-ledger', 'granary', '丰年账簿', 'book', 1, { xp: 10 }),
  relic('honey-pot', 'granary', '蜜封陶罐', 'harvestHoney', 2, { coins: 8, growth: 10 }),
  relic('windmill', 'granary', '麦田风车', 'harvestStraw', 2, { growth: 15, xp: 6 }),
  relic('harvest-cart', 'granary', '金穗辇', 'harvestBasket', 3, { coins: 12, victoryCoins: 14 }),

  relic('brass-coin', 'caravan', '黄铜通宝', 'brassCharm', 0, { forgeDiscount: 5 }),
  relic('salvage-hook', 'caravan', '打捞钩', 'shovel', 0, { refund: 8 }),
  relic('guild-pass', 'caravan', '商会通牒', 'springCurrency', 1, { tokens: 12 }),
  relic('prism-map', 'caravan', '探晶图', 'prismMap', 1, { firstGems: 1 }),
  relic('post-bag', 'caravan', '远邮袋', 'dragonPouch', 2, { tokens: 8, xp: 12 }),
  relic('trade-scale', 'caravan', '星港天平', 'chest', 2, { forgeDiscount: 8, refund: 7 }),
  relic('fleet-banner', 'caravan', '千帆总旗', 'flag', 3, { firstGems: 2, victoryCoins: 10, tokens: 10 }),

  relic('star-sand', 'comet', '流星砂', 'star', 0, { meteorDamage: 18 }),
  relic('hourglass', 'comet', '倒转沙漏', 'fireflyCurrency', 0, { meteorCooldown: 10 }),
  relic('tail-light', 'comet', '彗尾灯', 'springLantern', 1, { meteorWidth: 0.5 }),
  relic('sky-chain', 'comet', '缚天锁', 'frost', 1, { meteorRoot: 0.8 }),
  relic('blue-meteor', 'comet', '蓝陨晶', 'meteor', 2, { meteorDew: 30, meteorDamage: 10 }),
  relic('orbital', 'comet', '环星轨道', 'moonRabbit', 2, { meteorCooldown: 12, meteorRoot: 0.5 }),
  relic('falling-sun', 'comet', '坠日余辉', 'sun', 3, { meteorDamage: 32, meteorWidth: 0.45 }),

  relic('molt', 'awakening', '蝉蜕', 'evolution', 0, { evolutionDiscount: 10 }),
  relic('dew-cap', 'awakening', '琉璃瓶塞', 'potion', 0, { bottle: 35 }),
  relic('war-drum', 'awakening', '惊蛰鼓', 'dragonCurrency', 1, { ultimate: 16 }),
  relic('soul-lamp', 'awakening', '引魂灯', 'pumpkin', 1, { bottle: 25, entryHeal: 40 }),
  relic('dream-mask', 'awakening', '千梦面具', 'mask', 2, { ultimate: 12, evolutionDiscount: 8 }),
  relic('herald', 'awakening', '先声羽衣', 'halloweenCape', 2, { haste: 6, ultimate: 10 }),
  relic('phoenix', 'awakening', '涅槃金羽', 'springBadge', 3, { ultimate: 22, meteorCooldown: 8, bottle: 20 }),
] as const

export type Relic = (typeof relics)[number]
export type RelicId = Relic['id']
const byId = new Map<string, Relic>(relics.map(item => [item.id, item]))
export function relicById(id: string) { return byId.get(id) }

export const RELIC_VERSION = 1
export const RELIC_SLOTS = 6
export interface RelicState {
  readonly version: typeof RELIC_VERSION
  /** Unequipped copies only, as in Profile.relics. */
  readonly bag: Readonly<Partial<Record<RelicId, number>>>
  /** Indexed by guard, including guards currently on the bench. */
  readonly equipment: readonly (RelicId | null)[]
}

type LegacyInventory = { relics: readonly number[]; equipment: readonly number[] }
const countLimit = 100_000_000
const validCount = (n: unknown): n is number =>
  typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 && n <= countLimit

/** Import a decoded v2 profile once. An equipped copy is already out of the bag. */
export function createRelicState(legacy?: LegacyInventory): RelicState {
  const counts = legacy?.relics ?? [1, 0, 0, 0]
  const slots = legacy?.equipment ?? guards.map(() => -1)
  if (counts.length !== originals.length || slots.length !== guards.length) throw Error('旧版秘宝存档长度不符')
  const bag: Partial<Record<RelicId, number>> = {}
  for (let i = 0; i < counts.length; i++) {
    if (!validCount(counts[i])) throw Error('旧版秘宝数量无效')
    if (counts[i]) bag[relics[i].id] = counts[i]
  }
  const equipment = Array.from(slots, index => {
    if (!Number.isInteger(index) || index < -1 || index >= originals.length) throw Error('旧版秘宝索引无效')
    return index === -1 ? null : relics[index].id
  })
  return { version: RELIC_VERSION, bag, equipment }
}

/** Read the separate extension from parsed JSON. Reject unknown IDs instead of silently dropping gear. */
export function readRelicState(value: unknown): RelicState {
  const data = value as Partial<RelicState> | null
  if (data?.version !== RELIC_VERSION || !data.bag || typeof data.bag !== 'object' ||
    Array.isArray(data.bag) || !Array.isArray(data.equipment) || data.equipment.length !== guards.length)
    throw Error('秘宝存档格式或版本不符')
  const bag: Partial<Record<RelicId, number>> = {}
  for (const [id, count] of Object.entries(data.bag)) {
    const item = relicById(id)
    if (!item || !validCount(count)) throw Error('秘宝库存无效')
    if (count) bag[item.id] = count
  }
  const equipment = Array.from(data.equipment, id => {
    if (id !== null && (typeof id !== 'string' || !byId.has(id))) throw Error('已装备的秘宝无效')
    return id
  })
  return { version: RELIC_VERSION, bag, equipment }
}

export function relicCount(state: RelicState, id: RelicId) {
  return (state.bag[id] ?? 0) + state.equipment.filter(other => other === id).length
}

const discounted = (price: number, percent = 0) => Math.ceil(price * (100 - percent) / 100)

export function relicPrice(item: Relic, bonuses: Bonuses = {}) {
  return discounted(item.price, combineBonuses(bonuses).forgeDiscount)
}

type RelicWallet = { coins: number; gems: number }

/** Workshop and loadout discounts apply to gold only. */
export function previewRelicPurchase(state: RelicState, item: Relic, { coins, gems }: RelicWallet, bonuses: Bonuses = {}) {
  const cost = { coins: relicPrice(item, bonuses), gems: item.gemPrice }
  const missing = { coins: Math.max(0, cost.coins - coins), gems: Math.max(0, cost.gems - gems) }
  const full = relicCount(state, item.id) >= countLimit
  const canBuy = !full && validCount(coins) && validCount(gems) && !missing.coins && !missing.gems
  return { cost, missing, full, canBuy }
}

/** Legacy gold-only callers have no gems available for high-tier purchases. */
export function buyRelic(state: RelicState, id: RelicId, wallet: RelicWallet | number, bonuses: Bonuses = {}) {
  const item = relicById(id)
  if (!item || wallet == null) return null
  const funds = typeof wallet === 'number' ? { coins: wallet, gems: 0 } : wallet
  const { cost, canBuy } = previewRelicPurchase(state, item, funds, bonuses)
  if (!canBuy) return null
  const bag = { ...state.bag, [id]: (state.bag[id] ?? 0) + 1 }
  return { state: { ...state, bag }, coins: funds.coins - cost.coins, gems: funds.gems - cost.gems }
}

/** Replace in one transaction. The caller selects a recruited guard from the current team. */
export function equipRelic(state: RelicState, guard: number, id: RelicId | null): RelicState | null {
  if (!Number.isInteger(guard) || guard < 0 || guard >= state.equipment.length) return null
  const old = state.equipment[guard]
  if (old === id || (id !== null && (!byId.has(id) || !state.bag[id]))) return null
  const bag = { ...state.bag }
  if (old) {
    if ((bag[old] ?? 0) >= countLimit) return null
    bag[old] = (bag[old] ?? 0) + 1
  }
  if (id) {
    if (bag[id] === 1) delete bag[id]
    else bag[id]!--
  }
  const equipment = state.equipment.slice()
  equipment[guard] = id
  return { ...state, bag, equipment }
}

export function relicLoadout(state: RelicState, team: readonly number[]) {
  return team.slice(0, RELIC_SLOTS).map((guard, i) =>
    team.indexOf(guard) === i ? state.equipment[guard] ?? null : null)
}

/**
 * Supply at most one item per active guard, in squad order. Team effects and
 * set thresholds count distinct designs once. slots[i] already includes team
 * and optional base effects; use it directly on the guard's unequipped stats.
 */
export function calculateRelicBonuses(loadout: readonly (RelicId | null)[], base: Bonuses = {}) {
  const items = loadout.slice(0, RELIC_SLOTS).map(id => id ? relicById(id) : undefined)
  const unique = new Set(items.filter((item): item is Relic => !!item))
  const totals = new Map<RelicSetId, number>()
  const sources = [base]
  for (const item of unique) {
    totals.set(item.setId, (totals.get(item.setId) ?? 0) + 1)
    if (item.scope === 'team') sources.push(item.effects)
  }
  const sets = relicSetIds.map(id => {
    const count = totals.get(id) ?? 0
    const { two, four } = relicSets[id]
    if (count >= 2) sources.push(two)
    if (count >= 4) sources.push(four)
    return { id, count, two: count >= 2, four: count >= 4 }
  })
  const team = combineBonuses(...sources)
  const slots = items.map(item => item?.scope === 'wearer' ? combineBonuses(team, item.effects) : team)
  return { team, slots, sets }
}

type GuardStats = { hp: number; atk: number; cd: number; cost: number }
const factor = (percent = 0) => (100 + percent) / 100

export function applyGuardBonuses(stats: GuardStats, bonuses: Bonuses) {
  return {
    hp: Math.round(stats.hp * factor(bonuses.health)),
    atk: Math.round(stats.atk * factor(bonuses.attack)),
    cd: stats.cd / factor(bonuses.haste),
    cost: discounted(stats.cost, bonuses.discount),
    entryHeal: bonuses.entryHeal ?? 0,
    damageTaken: (100 - (bonuses.armor ?? 0)) / 100,
    healingMultiplier: factor(bonuses.healing),
  }
}

export type EnergyNode = { col: number; row: number; source?: boolean }

/**
 * A source (e.g. 日铃灵) energizes its connected component. Only occupied
 * squares conduct. Extra reach bridges one empty square in a straight line.
 * Multi-source breadth-first traversal counts a relay once, even on a loop.
 */
export function energyNetwork(nodes: readonly EnergyNode[], bonuses: Bonuses, naturalRate = 5) {
  const cells = new Map<number, EnergyNode>()
  for (const { col, row, source } of nodes) {
    if (!isBoardCell(col, row)) continue
    const key = row * BOARD_COLS + col
    if (!cells.has(key) || source) cells.set(key, { col, row, source: !!source })
  }
  const powered = new Set<number>()
  for (const [key, node] of cells) if (node.source) powered.add(key)
  const sources = powered.size
  const reach = 1 + (bonuses.reach ?? 0)
  // Set iterators also visit entries inserted during traversal.
  for (const key of powered) {
    const a = cells.get(key)!
    for (const [other, b] of cells) {
      if (powered.has(other)) continue
      const dx = Math.abs(a.col - b.col), dy = Math.abs(a.row - b.row)
      if ((!dx || !dy) && dx + dy <= reach || (bonuses.diagonal && dx === 1 && dy === 1)) powered.add(other)
    }
  }
  const relays = powered.size - sources
  const extra = sources * (bonuses.sourceDew ?? 0) + relays * (bonuses.linkDew ?? 0)
  return {
    powered, sources, relays, rate: naturalRate * factor(bonuses.dewRate) + extra,
    startDew: bonuses.startDew ?? 0, waveDew: bonuses.waveDew ?? 0, killDew: bonuses.killDew ?? 0,
    // Combine only for a powered cell, with combineBonuses(slot, network.linked).
    linked: combineBonuses({ attack: bonuses.linkAttack, haste: bonuses.linkHaste }),
  }
}

/** Pass the active ground, never a preview of a future change. Static tile IDs match Battle.tile(). */
export function terrainBonuses(ground: number | Change['kind'] | Stone['kind'], b: Bonuses) {
  const stone = ground === 'wind' || ground === 'rock' || ground === 'ruins'
  return {
    guard: combineBonuses({
      attack: ground === 0 ? b.grassAttack : ground === 4 ? b.veinAttack : 0,
      haste: ground === 'bog' ? b.bogHaste : ground === 'storm' ? b.stormHaste : ground === 3 ? b.windHaste : 0,
      discount: ground === 6 ? b.islandDiscount : 0,
    }),
    // Deltas on top of the map's normal damage, income and healing.
    damagePerSecond: (ground === 'vent' ? b.ventDamage : ground === 'frost' ? b.frostDamage : ground === 5 ? b.thornDamage : 0) ?? 0,
    healPerSecond: ground === 1 ? b.wellHeal ?? 0 : 0,
    dewPerSecond: ground === 'spring' ? b.springDew ?? 0 : 0,
    gateHit: ground === 'gate' ? b.gateDamage ?? 0 : 0,
    stoneCooldownMultiplier: stone ? (100 - (b.stoneCooldown ?? 0)) / 100 : 1,
  }
}

/** Damage/healing/root/haste are per-pulse additions, independent of boons. */
export function reactionBonuses(id: Reaction, b: Bonuses) {
  const recipe = recipes[id]
  return {
    radius: recipe.radius * factor(b.radius),
    // Void charges once. A longer fuse would penalize the player.
    duration: id === 'void' ? recipe.duration : recipe.duration * factor(b.duration),
    dew: b.reactionDew ?? 0,
    damage: id === 'life' || id === 'bio' || id === 'frozen' ? 0 : b[id] ?? 0,
    heal: id === 'life' ? b.life ?? 0 : 0,
    root: id === 'frozen' ? b.frozen ?? 0 : 0,
    haste: id === 'bio' ? b.bio ?? 0 : 0,
  }
}

type Payout = { coins: number; gems: number; xp: number; tokens: number; won: boolean; first: boolean }
export function applyResourceBonuses(reward: Payout, b: Bonuses) {
  // Scale the original payout once. Flat victory rewards do not multiply themselves.
  const scale = (amount: number, percent = 0) => Math.floor(amount * (100 + percent) / 100)
  return {
    coins: scale(reward.coins, b.coins) + (reward.won ? b.victoryCoins ?? 0 : 0),
    gems: reward.gems + (reward.won && reward.first ? b.firstGems ?? 0 : 0),
    xp: scale(reward.xp, b.xp),
    tokens: scale(reward.tokens, b.tokens),
  }
}

export function growthTime(seconds: number, b: Bonuses) {
  return discounted(seconds, b.growth)
}

/** Supply the current wave/boon-adjusted values before applying relic bonuses. */
export function skillBonuses(b: Bonuses, skill: {
  meteorDamage?: number; meteorCooldown?: number; meteorRoot?: number
  evolutionCost?: number; ultimateDamage?: number; refundPercent?: number
} = {}) {
  return {
    meteorDamage: Math.round((skill.meteorDamage ?? 300) * factor(b.meteorDamage)),
    meteorCooldown: (skill.meteorCooldown ?? 20) * (100 - (b.meteorCooldown ?? 0)) / 100,
    meteorWidth: 1.65 + (b.meteorWidth ?? 0),
    meteorRoot: (skill.meteorRoot ?? 1.6) + (b.meteorRoot ?? 0),
    meteorDew: b.meteorDew ?? 0,
    evolutionCost: discounted(skill.evolutionCost ?? 0, b.evolutionDiscount),
    ultimateDamage: Math.round((skill.ultimateDamage ?? 0) * factor(b.ultimate)),
    bottle: 120 + (b.bottle ?? 0),
    refundPercent: Math.min(100, (skill.refundPercent ?? 60) + (b.refund ?? 0)),
  }
}

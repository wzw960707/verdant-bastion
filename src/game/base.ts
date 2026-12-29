import { combineBonuses, type Bonuses, type BonusKey } from './relics'

export const BASE_MAX_LEVEL = 5
export const baseBuildings = [
  { id: 'hall', name: '核心大厅', subtitle: '树心庇护', desc: '大厅等级决定其他建筑的等级上限。开战前从树心领取灵露。',
    price: 150, perLevel: { startDew: 15 } },
  { id: 'training', name: '守卫训练场', subtitle: '常备军演', desc: '每次合练都能提升全体守卫的基础攻击和生命。',
    price: 120, perLevel: { attack: 3, health: 5 } },
  { id: 'lab', name: '能量研究所', subtitle: '灵露传导', desc: '加快自然回露。日铃灵等网络源点还会持续提供额外灵露。',
    price: 110, perLevel: { dewRate: 4, sourceDew: 0.25 } },
  { id: 'workshop', name: '遗物工坊', subtitle: '星火锻造', desc: '精炼回收的星砂，降低遗物的金币售价和战中进化的灵露消耗。',
    price: 100, perLevel: { forgeDiscount: 3, evolutionDiscount: 2 } },
  { id: 'warehouse', name: '资源仓库', subtitle: '四季丰收', desc: '战斗结算时额外获得金币，温室作物也会更快成熟。',
    price: 90, perLevel: { coins: 3, growth: 3 } },
  { id: 'museum', name: '图鉴馆', subtitle: '博物研习', desc: '整理远行笔记，提高战斗获得的赛季经验与活动代币。',
    price: 80, perLevel: { xp: 5, tokens: 2 } },
  { id: 'expedition', name: '探险大厅', subtitle: '远征补给', desc: '每波敌潮带来一批灵露补给，胜利后另有金币酬劳。',
    price: 110, perLevel: { waveDew: 6, victoryCoins: 4 } },
  { id: 'garden', name: '装饰区域', subtitle: '花园祝祷', desc: '花香增强守卫的治疗效果。部署时为邻格守卫恢复生命。',
    price: 70, perLevel: { healing: 4, entryHeal: 10 } },
] as const satisfies readonly {
  id: string; name: string; subtitle: string; desc: string; price: number; perLevel: Bonuses
}[]

export type Building = (typeof baseBuildings)[number]
export type BuildingId = Building['id']
export type BaseLevels = Readonly<Record<BuildingId, number>>
export type BaseCost = { coins: number; gems: number }
// Only levels need storage. Use the same wallet as the shop, never a second balance.
export type BaseState = BaseCost & { levels: BaseLevels }

export function createBaseLevels(): BaseLevels {
  return { hall: 1, training: 0, lab: 0, workshop: 0, warehouse: 0, museum: 0, expedition: 0, garden: 0 }
}

const validLevel = (level: number) => Number.isInteger(level) && level >= 0 && level <= BASE_MAX_LEVEL

export function readBaseLevels(value: unknown): BaseLevels {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('基地存档格式不符')
  const levels = { ...createBaseLevels() }
  for (const { id } of baseBuildings) {
    const lv = (value as BaseLevels)[id]
    if (!Object.hasOwn(value, id) || !validLevel(lv) || (id === 'hall' ? lv < 1 : lv > levels.hall))
      throw Error('建筑等级无效')
    levels[id] = lv
  }
  return levels
}

export function buildingBonuses(id: BuildingId, level: number): Bonuses {
  const building = baseBuildings.find(item => item.id === id)
  if (!building || !validLevel(level) || level === 0) return {}
  const result: Partial<Record<BonusKey, number>> = {}
  const stats: Bonuses = building.perLevel
  for (const key of Object.keys(stats) as BonusKey[]) result[key] = stats[key]! * level
  return result
}

/** Pass this as the second argument of calculateRelicBonuses, once per squad. */
export function calculateBaseBonuses(levels: BaseLevels) {
  return combineBonuses(...baseBuildings.map(({ id }) => buildingBonuses(id, levels[id])))
}

/** Cost from current level to current + 1. Level zero means construction. */
export function upgradeCost(id: BuildingId, level: number): BaseCost | null {
  const building = baseBuildings.find(item => item.id === id)
  if (!building || !validLevel(level) || level === BASE_MAX_LEVEL || (id === 'hall' && !level)) return null
  return { coins: building.price * [1, 2, 3, 5, 8][level], gems: [0, 0, 2, 5, 9][level] }
}

function validBalance(n: number) { return Number.isSafeInteger(n) && n >= 0 }

export function previewUpgrade({ levels, coins, gems }: BaseState, id: BuildingId) {
  const level = levels[id]
  const cost = upgradeCost(id, level)
  const maxed = level === BASE_MAX_LEVEL
  const needsHall = !maxed && id !== 'hall' && level >= levels.hall
  const missing = {
    coins: Math.max(0, (cost?.coins ?? 0) - coins),
    gems: Math.max(0, (cost?.gems ?? 0) - gems),
  }
  const reason = maxed ? '已满级'
    : !cost || !validLevel(levels.hall) || !levels.hall || !validBalance(coins) || !validBalance(gems) ? '基地数据无效'
    : needsHall ? `核心大厅需达到 ${level + 1} 级`
    : missing.coins || missing.gems ? '资源不足' : ''
  return { level, cost, maxed, needsHall, missing, reason, canUpgrade: !reason,
    current: buildingBonuses(id, level), next: cost ? buildingBonuses(id, level + 1) : null }
}

/** Atomic, immutable update. A refused request never consumes either currency. */
export function upgradeBuilding(state: BaseState, id: BuildingId): BaseState | null {
  const { level, cost, canUpgrade } = previewUpgrade(state, id)
  if (!cost || !canUpgrade) return null
  return {
    levels: { ...state.levels, [id]: level + 1 },
    coins: state.coins - cost.coins,
    gems: state.gems - cost.gems,
  }
}

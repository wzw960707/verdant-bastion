import { near } from '../powers'
import { pathsForUnit, escortHint, evolutionHint, type EvolutionId } from '../evolution'
import { BOARD_COLS, BOARD_ROWS, guards, isBoardCell } from '../content'
import { type Unit, alive } from './model'
import type { Battle } from './engine'
import type { BattleModifiers } from './modifiers'

export function grantShields(b: Battle, source: Unit) {
  if (source.id === 16 || b.build.stacks.cover)
    for (const u of b.units) if (u !== source && near(source, u) && (!u.tree || source.id === 16)) u.shielded = true
}

export function addUnit(
  b: Battle,
  modifiers: BattleModifiers,
  id: number,
  col: number,
  row: number,
  paid: number,
  tree = false
) {
  const { hp, cd, atk: baseAttack, entryHeal } = modifiers.guardStats[id],
    x = col + 0.5,
    max = tree ? 1800 : hp
  const atk = baseAttack * (tree ? 1 : b.guardAttackFactor(id))
  const u: Unit = {
    id,
    uid: ++b.nextId,
    x,
    y: row,
    hp: max,
    max,
    battleLevel: 1,
    upgradePaid: 0,
    bonusRange: 0,
    cd,
    atk,
    casts: 0,
    poison: 0,
    jam: 0,
    scorch: 0,
    frozen: 0,
    timer: guards[id].role === 'sun' ? cd : 0.15,
    hit: 0,
    action: 0,
    paid,
    tree,
    shielded: false,
    cloaked: id === 15,
    wallBlocks: 0,
    counterPower: 0,
  }
  b.units.push(u)
  modifiers.invalidateNetwork()
  if (b.world) b.world.peakGuards = Math.max(b.world.peakGuards, b.units.length)
  if (b.active) grantShields(b, u)
  if (entryHeal && !tree) for (const a of b.units) if (a !== u && near(a, u)) b.heal(a, entryHeal)
  b.fx('spawn', x, row, guards[id].el)
  return u
}

export function deploymentObstacle(b: Battle, col: number, row: number) {
  if (b.boss?.encounter?.blocksPlacement(col, row)) return '首领震裂地面，暂时无法部署'
  if (b.tile(col, row) === 2) return b.world ? '浮岛间隙无法部署' : '断层上无法部署'
  // Terrain includes both generated stones and the stones on world maps.
  if (b.terrain.stoneAt(col, row)?.kind === 'rock') return '岩石上无法部署'
}

// A failed placement can become legal while the player is still aiming.
// A quote never spends dew, deploys a guard or advances the simulation.
export function deploymentQuote(b: Battle, id: number, col: number, row: number) {
  if (!b.playable || !b.profile.team.includes(id) || !b.profile.levels[id]) return '请选择已出战的守卫'
  if (!isBoardCell(col, row)) return '请在草甸内布阵'
  const obstacle = b.deploymentObstacle(col, row)
  if (obstacle) return obstacle
  if (b.at(col, row)) return '此处已有守卫'
  const goal = b.world?.stage.objective
  if (goal?.kind === 'guards' && b.units.length >= goal.limit) return '本关最多同时部署 ' + goal.limit + ' 名守卫'
  const cost = b.cost(id, col, row)
  if (goal?.kind === 'resources' && b.world!.spent + cost > goal.limit) return '超过本关累计灵露上限'
  if (b.energy < cost) return '灵露不足，还需 ' + Math.ceil(cost - b.energy)
  return cost
}

// A discounted tile may still be affordable after spending the card price.
export function canDeployAgain(b: Battle, id: number) {
  for (let row = 0; row < BOARD_ROWS; row++)
    for (let col = 0; col < BOARD_COLS; col++) {
      if (typeof b.deploymentQuote(id, col, row) === 'number') return true
    }
  return false
}

export function deploy(b: Battle, modifiers: BattleModifiers, id: number, col: number, row: number) {
  const cost = b.deploymentQuote(id, col, row)
  if (typeof cost === 'string') return cost
  b.spend(cost)
  addUnit(b, modifiers, id, col, row, cost)
  b.placed++
  return ''
}

// The evolution dialog pauses combat. Quotes remain available while paused,
// but only a playable battle may spend dew or continue targeting.
export function evolutionQuote(b: Battle, u: Unit, id: EvolutionId) {
  if (u?.tree) return escortHint
  if (!b.units.includes(u) || !alive(u)) return evolutionHint
  if (u.evolution) return '这位守卫已经进化'
  if (!pathsForUnit(u).includes(id)) return '所选路线不属于这位守卫，请重新选择'
  if (b.swallowed(u)) return '被吞噬的守卫暂时无法进化'
  const cost = b.evolutionCost(id),
    goal = b.world?.stage.objective
  if (goal?.kind === 'resources' && b.world!.spent + cost > goal.limit) return '超过本关累计灵露上限'
  if (b.energy < cost) return '灵露不足，还需 ' + Math.ceil(cost - b.energy)
  return cost
}

export function canEvolveAgain(b: Battle) {
  return (
    b.playable &&
    b.units.some(u => !u.evolution && pathsForUnit(u).some(id => typeof b.evolutionQuote(u, id) === 'number'))
  )
}

export function evolve(b: Battle, u: Unit, id: EvolutionId) {
  if (!b.playable) return '当前无法进化'
  const cost = b.evolutionQuote(u, id)
  if (typeof cost === 'string') return cost
  b.spend(cost)
  u.evolution = { id, rounds: 0 }
  b.evolutionCounts.set(u.id, (b.evolutionCounts.get(u.id) ?? 0) + 1)
  b.fx('spawn', u.x, u.y, guards[u.id].el)
  return ''
}

export function refund(b: Battle, u: Unit) {
  if (u.tree) return 0
  const paid = u.paid + u.upgradePaid + (u.evolution ? b.evolutionCost(u.evolution.id) : 0)
  return Math.floor(paid * (b.phase === 'ready' ? 1 : b.combatRefund / 100))
}

export function recycle(b: Battle, modifiers: BattleModifiers, col: number, row: number) {
  const u = b.at(col, row)
  if (!b.playable || !u) return '请选择要回收的守卫'
  if (u.tree) return '古树需要你的保护'
  if (b.swallowed(u)) return '被吞噬的守卫暂时无法回收'
  modifiers.invalidateNetwork()
  const amount = b.refund(u)
  b.energy += amount
  b.units.splice(b.units.indexOf(u), 1)
  if (!b.active) {
    if (u.paid) b.placed--
    if (u.evolution) {
      const count = b.evolutionCounts.get(u.id)!
      if (count === 1) b.evolutionCounts.delete(u.id)
      else b.evolutionCounts.set(u.id, count - 1)
    }
  }
  b.fx('gain', u.x, u.y, 0, '+' + amount)
  return ''
}

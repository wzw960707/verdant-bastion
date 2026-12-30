import { squadBonuses } from '../loadout'
import { combineBonuses, energyNetwork, terrainBonuses, type Bonuses } from '../relics'
import { BOARD_COLS, guards, supplyBoosts } from '../content'
import { guardBonuses, stats, type Profile } from '../profile'
import { type Unit, alive } from './model'
import type { Battle } from './engine'
import { Supplies } from './supplies'

// The loadout is fixed at battle creation. Only the energy network and
// supply timers change as guards enter, leave or become unavailable.
export class BattleModifiers {
  readonly supplies = new Supplies()
  readonly bonuses: Bonuses
  readonly guardStats: ReturnType<typeof stats>[]
  private readonly slots: Bonuses[]
  private network = energyNetwork([], {}, 0)
  private networkDirty = true
  private readonly networkEnabled: boolean

  constructor(profile: Profile) {
    const squad = squadBonuses(profile)
    this.bonuses = squad.team
    this.slots = guards.map((_, id) => guardBonuses(profile, id, squad))
    this.guardStats = this.slots.map((slot, id) => stats(profile, id, slot))
    const { sourceDew, linkDew, linkAttack, linkHaste } = this.bonuses
    this.networkEnabled = !!(sourceDew || linkDew || linkAttack || linkHaste)
  }

  invalidateNetwork() {
    this.networkDirty = true
  }

  private grid(b: Battle) {
    if (this.networkDirty && this.networkEnabled) {
      const nodes = b.units
        .filter(u => alive(u) && !u.tree && !b.swallowed(u))
        .map(u => ({
          col: Math.floor(u.x),
          row: u.y,
          source: guards[u.id].role === 'sun',
        }))
      this.network = energyNetwork(nodes, this.bonuses, 0)
      this.networkDirty = false
    }
    return this.network
  }
  powered(b: Battle, u: Unit) {
    return this.networkEnabled && this.grid(b).powered.has(u.y * BOARD_COLS + Math.floor(u.x))
  }
  siteMultiplier(b: Battle, u: Unit, key: 'attack' | 'haste') {
    const bonus = this.bonuses,
      slot = this.slots[u.id]
    const linked = b.powered(u) ? (this.grid(b).linked[key] ?? 0) : 0
    if (!linked && !bonus.grassAttack && !bonus.veinAttack && !bonus.stormHaste && !bonus.bogHaste && !bonus.windHaste)
      return 1
    const tile = b.terrain.activeAt(b, u.x, u.y) ?? b.tile(Math.floor(u.x), u.y)
    const local = terrainBonuses(tile, bonus).guard
    const total = combineBonuses(slot, local, { [key]: linked })
    return (100 + (total[key] ?? 0)) / (100 + (slot[key] ?? 0))
  }

  cost(b: Battle, id: number, col: number, row: number) {
    const tile = b.tile(col, row),
      s = b.build.stacks
    const factor = (1 - 0.15 * s.coupon + 0.3 * s.tax) * (b.build.traits.get(id) === 'frugal' ? 0.6 : 1)
    const island = tile === 6 || (b.world?.stage.map.kind === 'islands' && b.world.tile(col, row))
    const price =
      island && this.bonuses.islandDiscount
        ? stats(b.profile, id, combineBonuses(this.slots[id], terrainBonuses(6, this.bonuses).guard)).cost
        : this.guardStats[id].cost
    return Math.ceil(price * (tile === 6 ? 0.5 : 1) * (tile && s.outpost ? 0.5 : 1) * factor)
  }

  rate(b: Battle) {
    const extra = this.supplies.active('spring') ? supplyBoosts.spring.dew : 0
    return (
      extra +
      this.grid(b).rate +
      5 *
        (1 + (this.bonuses.dewRate ?? 0) / 100) *
        (b.level.weather === 0 ? 1.1 : 1) *
        (b.level.mod === 7 ? 1.35 : 1) *
        (b.festival?.fullMoon ? 1.65 : 1) +
      1.5 * b.build.stacks.dew -
      2 * b.build.stacks.haste +
      b.terrain.rate(b)
    )
  }
}

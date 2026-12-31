import type { BossEncounter, BossPartId } from '../bosses'
import type { BladeId } from '../blade'
import type { MagnetId } from '../magnet'
import type { WindFlight } from '../rabbit'
import type { LanceId } from '../lion'
import type { MineId } from '../mine'
import type { Flight } from '../ranged'
import type { Crescent } from '../blooms'
import type { Evolution } from '../evolution'
import type { Reaction } from '../reactions'

export type Phase = 'ready' | 'playing' | 'draft' | 'pause' | 'won' | 'lost'
export type Actor = {
  id: number
  uid: number
  x: number
  y: number
  hp: number
  max: number
  timer: number
  hit: number
  action: number
}
export type Unit = Actor & {
  evolution?: Evolution
  battleLevel: number
  upgradePaid: number
  bonusRange: number
  atk: number
  cd: number
  casts: number
  poison: number
  jam: number
  scorch: number
  frozen: number
  paid: number
  tree: boolean
  shielded: boolean
  cloaked: boolean
  wallBlocks: number
  counterPower: number
}
export type Enemy = Actor & {
  encounter?: BossEncounter
  focus?: BossPartId
  displayRow?: number
  attack: number
  armor: number
  speed: number
  age: number
  shield: number
  slow: number
  root: number
  burn: number
  mark: number
  markTime: number
  repeats: number
  shifted: boolean
  summoner?: number
  stage: number
  skill: number
  child: boolean
  hidden: boolean
}
export type Shot = {
  x: number
  y: number
  to: Enemy
  from: Unit
  speed: number
  atk: number
  id: number
  binding?: 'vine' | 'bloom'
  flight?: Flight
  crescent?: Crescent
}
export type Effect = {
  kind:
    | 'spawn'
    | 'hit'
    | 'down'
    | 'cast'
    | 'heal'
    | 'gain'
    | 'ray'
    | 'boom'
    | 'rain'
    | 'block'
    | 'warning'
    | 'wave'
    | 'reaction'
    | 'charge'
    | 'tunnel'
  reaction?: Reaction
  mine?: MineId
  blade?: BladeId | 'leaf'
  magnet?: MagnetId
  lion?: LanceId
  burst?: boolean
  x: number
  y: number
  el: number
  toX?: number
  toY?: number
  text?: string
}
export type StrikeImpact = { ignite?: number; splashLimit?: number; wind?: WindFlight }

export const STEP = 1 / 30
export const DRAFT_SECONDS = 3
export const BREAK_SECONDS = 4
export const MAX_EFFECTS = 250
export const MAX_SHOTS = 256

export const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y)
export const alive = (a: Actor) => a.hp > 0

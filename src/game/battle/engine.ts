import { WorldRun } from '../worldRun'
import type { BossPartId } from '../bosses'
import { reactionBonuses, skillBonuses, type Bonuses } from '../relics'
import type { Flight } from '../ranged'
import { near } from '../powers'
import { tickSpirits } from '../spirits'
import { markSeconds, refundPercent } from '../skills'
import { evolutions, evolutionText, type EvolutionId } from '../evolution'
import { Build, type Choice } from '../boons'
import { ReactionFields, type Reaction } from '../reactions'
import { Terrain } from '../terrain'
import { Disaster } from '../disaster'
import { Festival } from '../festival'
import { BOARD_COLS, elements, guards, isBoardCell, monsterFor, rng, eventById } from '../content'
import { challengeRules, isChallenge, repeatResistance, type Level } from '../levels'
import type { Profile, Result } from '../profile'
import {
  type Phase,
  type Actor,
  type Unit,
  type Enemy,
  type Shot,
  type Effect,
  type StrikeImpact,
  STEP,
  BREAK_SECONDS,
  MAX_EFFECTS,
  MAX_SHOTS,
  alive,
} from './model'
import { BattleModifiers } from './modifiers'
import * as deployment from './deployment'
import { guardUpgradeQuote, upgradeGuard } from './upgrades'
import { advanceEnemy, spawnEnemy } from './enemies'
import { focusPart } from './encounters'
import * as damage from './damage'
import { advanceShots, bellMark, castMeteor, resolveStrike } from './attacks'
import { actGuards } from './guards'
import { WaveSchedule } from './waves'
import { hudSignature, type HudSection } from './hud'

// Public battle state and fixed-step orchestration. Subsystems use Battle as
// a type only, so no subsystem needs to load the engine or the public entry.
export class Battle {
  private readonly subscribers = new Set<() => void>()
  private revision = 0
  readonly level: Level
  readonly profile: Profile
  readonly world?: WorldRun
  readonly bonuses: Bonuses
  private readonly modifiers: BattleModifiers
  readonly challenge?: (typeof challengeRules)[keyof typeof challengeRules]
  readonly run = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)
  phase: Phase = 'ready'
  units: Unit[] = []
  enemies: Enemy[] = []
  shots: Shot[] = []
  effects: Effect[] = []
  seen = new Set<number>()
  ward = [true, true, true, true, true]
  energy = 175
  maxEnergy = 9999
  hp = 5
  bossKills = 0
  time = 0
  wave = 0
  kills = 0
  escaped = 0
  placed = 0
  starCD = 0
  readonly evolutionCounts = new Map<number, number>()
  ultimates = 0
  get evolved() {
    let count = 0
    for (const n of this.evolutionCounts.values()) count += n
    return count
  }
  cursor = 0
  waveTime = 0
  breakTime = 0
  nextId = 0
  draftRemaining = 0
  message = ''
  messageTime = 0
  reason = ''
  readonly fields = new ReactionFields()
  readonly terrain: Terrain
  readonly disaster: Disaster
  readonly festival?: Festival
  private readonly random: () => number
  private pending = 0
  private readonly auraSources: Unit[] = []
  readonly build: Build
  private readonly waves: WaveSchedule

  constructor(level: Level, profile: Profile) {
    this.level = level
    this.profile = profile
    this.random = rng(level.seed)
    if (isChallenge(level.mode)) this.challenge = challengeRules[level.mode]
    if (level.world) this.world = new WorldRun(level.world)
    this.modifiers = new BattleModifiers(profile)
    this.bonuses = this.modifiers.bonuses
    this.build = new Build(level.seed ^ profile.kills)
    this.terrain = new Terrain(level, this.build.stacks, this.bonuses, this.world)
    this.disaster = new Disaster(level)
    const event = this.event
    if (event) this.festival = new Festival(event)
    this.waves = new WaveSchedule(level)
    this.waves.prepare(this, this.modifiers, this.random)
    this.effects = []
  }

  /**
   * Subscribe to mutable battle state changes.
   *
   * The renderer publishes at its HUD cadence. Consumers should select the
   * smallest value they need so an unchanged number remains referentially
   * stable and does not cause a React update.
   */
  subscribe(listener: () => void) {
    this.subscribers.add(listener)
    return () => this.subscribers.delete(listener)
  }

  publish() {
    this.revision++
    for (const listener of this.subscribers) listener()
  }

  get revisionToken() {
    return this.revision
  }

  hudSignature(section?: HudSection) {
    return hudSignature(this, section)
  }

  get warningRemaining() {
    const warning = this.disaster.warning
    return warning ? Math.max(0, Math.ceil(warning.at - this.waveTime - 1e-9)) : 0
  }

  get bossWarningRemaining() {
    const boss = this.boss?.encounter
    return boss?.warning ? Math.max(0, Math.ceil(boss.warning.endsAt - boss.time - 1e-9)) : 0
  }

  get total() {
    return this.level.mode === 'endless' ? Infinity : this.level.waves.length
  }
  reactionStats(id: Reaction) {
    return reactionBonuses(id, this.bonuses)
  }
  get markDuration() {
    return markSeconds(this.build.stacks)
  }
  get repeatResistance() {
    return repeatResistance(this.level, this.wave)
  }
  get combatRefund() {
    return skillBonuses(this.bonuses, { refundPercent: refundPercent(this.build.stacks) }).refundPercent
  }
  evolutionCost(id: EvolutionId) {
    return skillBonuses(this.bonuses, { evolutionCost: evolutions[id].cost }).evolutionCost
  }
  spend(amount: number) {
    this.energy -= amount
    if (this.world) this.world.spent += amount
  }
  push(e: Enemy, distance: number) {
    if (this.world) this.world.move(e, -distance)
    else e.x = Math.min(9.7, e.x + distance)
  }
  slide(u: Unit, direction: -1 | 1) {
    const col = Math.floor(u.x) + direction
    if (u.tree || u.id === 16 || !isBoardCell(col, u.y) || this.deploymentObstacle(col, u.y) || this.at(col, u.y)) return
    if (this.enemies.some(e => alive(e) && e.y === u.y && Math.abs(e.x - col - 0.5) < 0.6)) return
    this.fx('spawn', u.x, u.y, 3)
    u.x += direction
    this.modifiers.invalidateNetwork()
  }
  rangeBonus(u: Unit) {
    return u.bonusRange + (this.world?.tile(u.x, u.y)?.height ?? 0)
  }
  // Short attacks can now grow past the moon festival's visibility limit.
  closeReach(u: Unit, base: number) {
    const reach = base + u.bonusRange
    return this.festival?.eclipse && !this.festival.lane(u.y) ? Math.min(3.5, reach) : reach
  }

  powered(u: Unit) {
    return this.modifiers.powered(this, u)
  }
  dewFactor(id: number) {
    return (this.festival?.dewFactor(id) ?? 1) * (1 + this.modifiers.guardStats[id].dew / 100)
  }
  // Snapshot the attack stat once for all attacks, evolutions and projectiles.
  // Independent sources such as reactions, fixed damage and healing keep their values.
  guardAttackFactor(id: number) {
    return (this.disaster.matches(id) ? 1 : this.disaster.theme.offThemePercent / 100) * (this.festival?.attackFactor(id) ?? 1)
  }
  attackPercent(id: number) {
    return Math.round(this.guardAttackFactor(id) * 1000) / 10
  }
  elementHint(id: number) {
    const match = this.disaster.matches(id)
    const affinity = elements[guards[id].el] + (match ? '契合' : '不契合')
    if (!guards[id].atk) return affinity + (this.festival ? ' · 无基础攻击，治疗不变' : ' · 无基础攻击，辅助技能照常生效')
    return (
      affinity + ' · ' + (this.festival ? '合计' : '') + '攻击' + (match ? ' ' : '仅 ') + this.attackPercent(id) + '%'
    )
  }
  skillText(id: number, evolution?: Unit['evolution'], battleLevel = 1) {
    const dew = this.dewFactor(id)
    const text = evolution
      ? evolutionText(evolution, this.build.stacks, dew, battleLevel)
      : guards[id].describe(this.modifiers.guardStats[id].cd, this.build.stacks, dew, battleLevel)
    return this.elementHint(id) + ' · ' + (this.festival ? this.festival.guardHint(id) + ' · ' : '') + text
  }
  get rate() {
    return this.modifiers.rate(this)
  }

  get event() {
    return this.level.event ? eventById(this.level.event) : undefined
  }
  get eventPhase() {
    return this.festival?.phase ?? 0
  }
  get eventText() {
    return this.festival?.status ?? ''
  }
  eventAction(col: number, row: number) {
    return this.festival?.use(this, col, row) ?? '本关没有活动技能'
  }
  get dark() {
    return this.level.weather === 5 || (this.level.mod === 3 && Math.floor(this.time / 20) % 2 === 1)
  }

  get progress() {
    return this.waves.progress(this)
  }
  get finished() {
    return this.phase === 'won' || this.phase === 'lost'
  }
  get paused() {
    return this.phase === 'pause'
  }
  get drafting() {
    return this.phase === 'draft'
  }
  get active() {
    return this.phase === 'playing'
  }
  get playable() {
    return this.active || this.phase === 'ready'
  }
  get boss() {
    return this.enemies.find(e => alive(e) && monsterFor(e.id).boss)
  }
  swallowed(u: Unit) {
    return !!this.world && !!this.boss?.encounter?.swallowed(u.uid)
  }
  get upcoming() {
    return this.waves.upcoming(this)
  }
  get pursuing() {
    return this.waves.pursuing(this)
  }
  canPursue(u: Unit) {
    // A projectile may outlive its shooter. Use the formation at impact.
    return (
      this.pursuing &&
      !u.tree &&
      alive(u) &&
      this.units.includes(u) &&
      this.units.some(a => !a.tree && alive(a) && guards[a.id].el !== guards[u.id].el && near(a, u))
    )
  }

  start() {
    if (this.phase === 'ready' && !this.checkDefeat()) {
      this.phase = 'playing'
      for (const u of this.units) deployment.grantShields(this, u)
      this.notify('第 1 波 · 守住树心')
      this.fx('wave', 4, 2)
    }
  }
  pause() {
    if (this.active || this.drafting) this.phase = 'pause'
    else if (this.paused) this.phase = this.build.choices.length ? 'draft' : 'playing'
  }

  get automaticBoon() {
    const hand = this.build.choices
    return hand.find(({ card }) => card.category !== '风险') ?? hand[0]
  }
  // Count visible reading time independently of combat speed. A late frame
  // must not spend any of the next intermission.
  advanceDraft(realSeconds: number) {
    if (!this.drafting || !Number.isFinite(realSeconds) || realSeconds <= 0) return false
    this.draftRemaining = Math.max(0, this.draftRemaining - realSeconds)
    if (this.draftRemaining > 1e-9) return false
    const choice = this.automaticBoon
    return !!choice && this.chooseBoon(choice)
  }
  chooseBoon(choice: Choice) {
    if (!this.drafting || !this.build.take(this, choice)) return false
    this.phase = 'playing'
    this.draftRemaining = 0
    this.breakTime = BREAK_SECONDS
    this.notify('已获得赐福 · ' + choice.card.name)
    this.fx('wave', 4, 2)
    return true
  }

  notify(msg: string) {
    this.message = msg
    this.messageTime = 2.6
  }
  fx(kind: Effect['kind'], x: number, y: number, el = 0, text?: string, target?: Actor, reaction?: Reaction) {
    if (this.effects.length >= MAX_EFFECTS) return
    const effect: Effect = { kind, x, y, el, text, reaction, toX: target?.x, toY: target?.y }
    this.effects.push(effect)
    return effect
  }

  tile(col: number, row: number) {
    if (this.world) {
      const tile = this.world.tile(col, row)
      if (!tile) return isBoardCell(col, row) ? 2 : 0
      return tile.element === 'energy' ? 4 : 0
    }
    return this.level.tiles.includes(row * BOARD_COLS + col) ? this.level.terrain : 0
  }
  at(col: number, row: number) {
    return this.units.find(a => a.x === col + 0.5 && a.y === row && alive(a))
  }

  cost(id: number, col = -1, row = -1) {
    return this.modifiers.cost(this, id, col, row)
  }
  deploymentObstacle(col: number, row: number) {
    return deployment.deploymentObstacle(this, col, row)
  }
  deploymentQuote(id: number, col: number, row: number) {
    return deployment.deploymentQuote(this, id, col, row)
  }
  canDeployAgain(id: number) {
    return deployment.canDeployAgain(this, id)
  }
  deploy(id: number, col: number, row: number) {
    return deployment.deploy(this, this.modifiers, id, col, row)
  }
  guardUpgradeQuote(u: Unit) {
    return guardUpgradeQuote(this, u)
  }
  upgradeGuard(u: Unit) {
    return upgradeGuard(this, this.modifiers, u)
  }
  evolutionQuote(u: Unit, id: EvolutionId) {
    return deployment.evolutionQuote(this, u, id)
  }
  canEvolveAgain() {
    return deployment.canEvolveAgain(this)
  }
  evolve(u: Unit, id: EvolutionId) {
    return deployment.evolve(this, u, id)
  }
  refund(u: Unit) {
    return deployment.refund(this, u)
  }
  recycle(col: number, row: number) {
    return deployment.recycle(this, this.modifiers, col, row)
  }
  meteor(col: number, row: number) {
    return castMeteor(this, col, row)
  }

  get bottleDew() {
    return skillBonuses(this.bonuses).bottle
  }
  get supplyStatus() {
    return this.modifiers.supplies.status
  }
  itemIssue(i: number, inventory: Pick<Profile, 'bag'> = this.profile) {
    return this.modifiers.supplies.issue(this, i, inventory)
  }
  useItem(i: number, inventory: Pick<Profile, 'bag'> = this.profile) {
    return this.modifiers.supplies.use(this, i, inventory)
  }

  spawn(id: number, y: number, x = 9.4, child = false, parent?: Enemy) {
    return spawnEnemy(this, id, y, x, child, parent)
  }

  heal(u: Actor, value: number) {
    damage.heal(this, this.modifiers, u, value)
  }
  hurt(e: Enemy, value: number, el: number, pierce = false, part?: BossPartId) {
    damage.hurt(this, this.modifiers, e, value, el, pierce, part)
  }
  bellMark(u: Unit, e: Enemy) {
    return bellMark(this, u, e)
  }
  get canShoot() {
    return this.shots.length < MAX_SHOTS
  }
  shoot(u: Unit, to: Enemy, atk: number, index = 0, binding?: Shot['binding'], flight?: Flight) {
    if (!this.canShoot) return
    const speed = 6 * (1 + 0.6 * this.build.stacks.nimble) * (this.level.mod === 8 ? 0.75 : 1)
    const shot: Shot = { id: u.id, x: u.x + 0.2 - index * 0.5, y: u.y, from: u, to, speed, atk, binding, flight }
    this.shots.push(shot)
    return shot
  }
  strike(u: Unit, e: Enemy, damage = u.atk, pierce = false, impact?: StrikeImpact) {
    resolveStrike(this, this.modifiers, u, e, damage, pierce, impact)
  }
  damageUnit(u: Unit, value: number, attacker?: Enemy, direct = true) {
    const hit = damage.damageUnit(this, this.modifiers, u, value, attacker, direct)
    if (u.tree && !alive(u)) this.checkDefeat()
    return hit
  }
  wallBlock(u: Unit, count: number) {
    damage.wallBlock(this, u, count)
  }
  focusPart(partId?: BossPartId) {
    return focusPart(this, partId)
  }

  // A breach can end the battle in the middle of an action. Waiting for the
  // wave cleanup lets later enemies move, summon or change the result.
  checkDefeat() {
    if (this.finished) return true
    const goal = this.level.goal
    if (this.hp <= 0) this.reason ||= '树心的光熄灭了'
    else if (goal === 1 && this.hp < 3) this.reason = '树心剩余不足 3 颗'
    else if (goal === 2 && !this.units.some(u => u.tree && alive(u))) this.reason = '古树倒下了'
    else if (goal === 4 && this.escaped) this.reason = '有敌军突破了战线'
    else if (this.world?.status(this) === 'failed') this.reason = '挑战失败 · ' + this.world.progress(this)
    else return false

    this.phase = 'lost'
    this.disaster.reset()
    return true
  }

  private step() {
    this.time += STEP
    if (this.world?.stage.objective.kind === 'timed' && this.checkDefeat()) return
    this.messageTime -= STEP
    this.starCD = Math.max(0, this.starCD - STEP)
    this.energy = Math.min(this.maxEnergy, this.energy + this.rate * STEP)
    this.festival?.tick(this, STEP)
    this.waves.advance(this)

    this.terrain.tick(this)
    this.disaster.tick(this)
    this.fields.tick(this, STEP)
    if (this.build.spirits.length) tickSpirits(this, STEP)
    if (this.level.mod === 6 && this.time % 10 < STEP) for (const u of this.units) this.heal(u, 35)

    actGuards(this, this.modifiers, this.auraSources)
    if (this.active) advanceShots(this)
    for (const e of this.enemies) {
      if (!this.active) break
      advanceEnemy(this, this.modifiers, this.random, e, STEP)
    }

    this.enemies = this.enemies.filter(alive)
    this.units = this.units.filter(alive)
    // Other objectives can change during combat, e.g. an attack spending dew.
    if (this.checkDefeat()) return
    this.modifiers.supplies.tick()
    this.waves.checkWaveClear(this)
  }

  nextWave() {
    this.waves.nextWave(this)
  }
  retreat() {
    if (this.level.mode === 'endless' && !this.finished && this.phase !== 'ready') {
      this.build.discard()
      this.draftRemaining = 0
      this.phase = 'lost'
      this.reason = '已安全撤离'
    }
  }
  advance(seconds: number) {
    if (!this.active || this.checkDefeat()) return
    this.pending += seconds
    while (this.pending + 1e-10 >= STEP && this.active) {
      this.step()
      this.pending -= STEP
    }
    // A large frame must never fast-forward past a player's choice.
    if (!this.active) this.pending = 0
  }

  result(): Result {
    return {
      run: this.run,
      level: this.level,
      won: this.phase === 'won',
      wave: this.wave + 1,
      kills: this.kills,
      bossKills: this.bossKills,
      placed: this.placed,
      hp: this.hp,
      seen: Array.from(this.seen),
      time: this.time,
      escaped: this.escaped,
      mastered: this.festival?.mastered,
    }
  }
}

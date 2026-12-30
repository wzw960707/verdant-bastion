import { monsterFor } from '../content'
import { campaignPattern, isCampaign, pursuitMultiplier, repeatResistance, waveFor, type Level } from '../levels'
import { startWave } from '../powers'
import { addUnit } from './deployment'
import type { Battle } from './engine'
import { BREAK_SECONDS, DRAFT_SECONDS, STEP } from './model'
import type { BattleModifiers } from './modifiers'

// The schedule belongs to one attempt. Preview spawns must leave the level's
// shared wave data intact, including when a player restarts during preparation.
export class WaveSchedule {
  private schedule: Level['waves'][number]

  constructor(level: Level) {
    this.schedule = level.waves[0]
  }

  prepare(b: Battle, modifiers: BattleModifiers, random: () => number) {
    const { level } = b
    const opening = level.mode === 'story' && level.index === 0
    // Classic and festival budgets already include the starting hall's 15 dew.
    const supply = (opening ? 100 : 430) - (b.world ? 0 : 15)
    b.energy = supply + (level.mod === 0 ? 100 : 0) + (b.bonuses.startDew ?? 0) + (b.bonuses.waveDew ?? 0)
    if (opening) {
      const starters = [
        [0, 1, 0],
        [1, 0, 1],
        [3, 2, 1],
        [5, 1, 2],
        [2, 4, 2],
        [4, 2, 3],
        [1, 0, 3],
        [0, 1, 4],
      ]
      for (const [id, col, row] of starters) addUnit(b, modifiers, id, col, row, 0)
    } else {
      if (level.goal === 2) addUnit(b, modifiers, 2, 2, 2, 0, true)
      // An advance party previews all lanes in preparation.
      const preview = new Set<number>()
      this.schedule = this.schedule
        .map(s => {
          if (preview.has(s.row) || (b.world && monsterFor(s.id).boss)) return s
          preview.add(s.row)
          return { ...s, at: 0, x: 7.7 + random() * 1.3 }
        })
        .sort((a, b) => a.at - b.at)
    }
    this.spawnDue(b)
  }

  progress(b: Battle) {
    return b.breakTime
      ? 1
      : Math.min(0.98, (b.cursor / this.schedule.length) * 0.6 + 0.4 * (1 - b.enemies.length / this.schedule.length))
  }

  upcoming(b: Battle) {
    return this.schedule.slice(b.cursor, b.cursor + 3)
  }

  pursuing(b: Battle) {
    return pursuitMultiplier(b.level) > 1 && (b.active || b.paused) && !b.breakTime && b.cursor >= this.schedule.length
  }

  private spawnDue(b: Battle) {
    while (b.cursor < this.schedule.length && this.schedule[b.cursor].at <= b.waveTime) {
      const s = this.schedule[b.cursor++],
        enemy = b.spawn(s.id, s.row, s.x)
      if (monsterFor(s.id).boss) b.notify('首领现身 · ' + (s.guardian ?? enemy.encounter?.definition.name ?? monsterFor(s.id).name))
      else if (s.guardian) b.notify('精英头目现身 · ' + s.guardian)
    }
  }

  advance(b: Battle) {
    if (b.breakTime > 0) {
      if (b.breakTime <= STEP + 1e-9) b.nextWave()
      else b.breakTime -= STEP
    } else {
      b.waveTime += STEP
      this.spawnDue(b)
    }
  }

  checkOutcome(b: Battle) {
    const g = b.level.goal
    if (b.world?.status(b) === 'failed') {
      b.phase = 'lost'
      b.reason = '挑战失败 · ' + b.world.progress(b)
    } else if (
      b.hp <= 0 ||
      (g === 1 && b.hp < 3) ||
      (g === 2 && !b.units.some(u => u.tree)) ||
      (g === 4 && b.escaped)
    ) {
      b.phase = 'lost'
      b.reason ||=
        b.hp <= 0 ? '树心的光熄灭了' : g === 1 ? '树心剩余不足 3 颗' : g === 2 ? '古树倒下了' : '有敌军突破了战线'
    } else if (b.breakTime <= 0 && b.cursor >= this.schedule.length && !b.enemies.length) {
      b.build.endWave()
      if (b.world) b.world.clearedWaves = b.wave + 1
      if (b.wave + 1 >= b.total) {
        if (b.world?.status(b, true) === 'failed') {
          b.phase = 'lost'
          b.reason = '未达成目标 · ' + b.world.progress(b)
        } else b.phase = 'won'
      } else {
        b.festival?.onWaveClear(b)
        // Wave indices start at zero. Draft after the opener and every other clear.
        if (b.wave % 2 === 0) {
          b.phase = 'draft'
          b.draftRemaining = DRAFT_SECONDS
          b.build.offer(b)
        } else {
          b.breakTime = BREAK_SECONDS
        }
      }
    } else return
    // Clear the previous wave's warnings even when no draft stops the simulation.
    b.disaster.reset()
  }

  nextWave(b: Battle) {
    if (!b.active || b.breakTime <= 0 || b.enemies.length || b.wave + 1 >= b.total) return
    b.wave++
    b.breakTime = 0
    b.waveTime = 0
    b.cursor = 0
    b.world?.nextWave(b.wave)
    b.energy += b.bonuses.waveDew ?? 0
    b.terrain.nextWave(b.wave)
    startWave(b)
    b.fields.active.length = 0
    this.schedule = b.level.waves[b.wave] ?? waveFor(b.level, b.wave)
    const resistance = repeatResistance(b.level, b.wave)
    const tip =
      resistance && (b.wave === 1 || b.wave === Math.floor(b.total / 2))
        ? ' · 同印减伤 ' + Math.round(resistance * 100) + '%，换元素或穿透破防'
        : ''
    b.notify(
      '第 ' +
        (b.wave + 1) +
        ' 波来袭' +
        (b.world?.stage.map.kind === 'dynamic' && b.world.stage.map.phases.some(p => p.fromWave === b.wave)
          ? ' · 路线已改变'
          : !b.world && isCampaign(b.level.mode) && b.level.index >= 3
            ? ' · ' + campaignPattern(b.level, b.wave).name
            : '') +
        tip
    )
    this.spawnDue(b)
  }
}

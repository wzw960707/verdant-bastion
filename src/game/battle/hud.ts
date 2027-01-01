import type { Battle } from './engine'

export type HudSection = 'top' | 'field' | 'hand' | 'tools' | 'begin' | 'energy'

// A complete snapshot is useful to consumers of the whole HUD. React controls
// subscribe to just their section so income and unrelated damage don't make
// unrelated controls render. Only include values at their displayed precision.
export function hudSignature(b: Battle, section?: HudSection) {
  const state: unknown[] = []
  if (!section || section === 'top') state.push(b.hp, b.wave, b.warningRemaining)
  if (!section || section === 'hand') {
    state.push(b.build.total)
    for (const id of b.profile.team) {
      const cost = b.cost(id)
      state.push(cost, b.energy >= cost, b.attackPercent(id))
    }
  }
  if (!section || section === 'tools') {
    state.push(Math.ceil(b.starCD), Math.ceil(b.festival?.cooldown ?? 0), b.eventPhase)
  }
  if (!section || section === 'begin') state.push(b.phase, Math.ceil(b.breakTime), b.kills)
  if (!section || section === 'energy') state.push(Math.floor(b.energy), b.rate.toFixed(1), b.supplyStatus)
  if (!section || section === 'field') {
    const { warning, impact } = b.disaster
    const { last } = b.fields
    const leader = b.boss, encounter = leader?.encounter
    // A warning can start mid-second. Follow its own clock instead of
    // subscribing to both it and the wave's whole-second boundaries.
    const second = encounter?.warning ? b.bossWarningRemaining : warning ? b.warningRemaining : Math.floor(b.waveTime)
    state.push(
      b.phase, b.wave, second, b.pursuing, b.build.total, b.combatRefund,
      b.messageTime > 0 ? b.message : null, b.supplyStatus, b.world?.progress(b),
      b.eventText, b.festival?.masteryHint(b.wave), Math.ceil(b.festival?.cooldown ?? 0),
      warning?.at, impact?.hits,
      last && last.until > b.time ? last.id : null,
      leader?.uid, leader?.focus, encounter?.phase, encounter?.warning?.partId,
      encounter?.parts.map(part => Math.ceil(part.hp / part.max * 100))
    )
    for (const u of b.units) state.push(u.uid, u.battleLevel, u.evolution?.id)
  }
  if (!section) {
    state.push(b.units.map(u => Math.ceil(u.hp)), b.enemies.map(e => Math.ceil(e.hp)))
  }
  return JSON.stringify(state)
}

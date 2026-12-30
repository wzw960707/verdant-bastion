import { type BossEncounter, enemyTypes, type BossEvent, type BossPartId, type BossField } from '../bosses'
import { mobId, monsterFor } from '../content'
import { type Unit, type Enemy, alive } from './model'
import type { Battle } from './engine'
import type { BattleModifiers } from './modifiers'

export function focusPart(b: Battle, partId?: BossPartId) {
  const e = b.boss,
    boss = e?.encounter
  if (!e || !boss || !b.playable) return false
  const part = boss.parts.find(p => p.id === partId)
  if (partId && !part?.hp) return false
  e.focus = e.focus === partId ? undefined : partId
  b.notify(e.focus ? '集火 · ' + part!.name : '集火首领本体')
  return true
}

export function applyBossEvents(
  b: Battle,
  modifiers: BattleModifiers,
  e: Enemy,
  boss: BossEncounter,
  events: BossEvent[]
) {
  if (!boss.burrowing) e.hidden = false
  e.hp = boss.hp
  e.shield = boss.shield
  const el = monsterFor(e.id).el
  for (const event of events) {
    switch (event.type) {
      case 'revive':
        b.fx('gain', e.x, e.y, el, '涅槃')
        break
      case 'hazard':
        for (const { col, row } of event.hazard.cells) b.fx('boom', col + .5, row, el)
        break
      case 'phase':
        e.stage = event.phase - 1
        e.attack *= 1.2
        e.speed *= 1.12
        b.fx('warning', e.x, e.y, el)
        b.fx('gain', e.x, e.y, el, '阶段 ' + event.phase)
        b.notify(boss.definition.name + ' · 阶段 ' + event.phase)
        break
      case 'warning':
        b.notify(event.warning.skill.name + ' · ' + event.warning.skill.hint)
        break
      case 'cast':
        if (boss.burrowing && event.warning.partId === boss.parts[0].id) e.hidden = true
        e.action = 0.35
        for (const { col, row } of event.warning.cells) b.fx('boom', col + 0.5, row, el)
        modifiers.invalidateNetwork()
        break
      case 'interrupt':
        b.fx('gain', e.x, e.y, el, '打断')
        break
      case 'break': {
        const part = boss.parts.find(p => p.id === event.partId)!
        if (e.focus === event.partId) e.focus = undefined
        modifiers.invalidateNetwork()
        b.notify(part.name + '破坏 · 首领易伤 +' + Math.round((boss.vulnerability - 1) * 100) + '%')
        b.fx('boom', e.x, e.y, el)
        break
      }
      case 'defeat':
        modifiers.invalidateNetwork()
        b.fx('gain', e.x, e.y, el, '首领击破')
        b.fx('wave', e.x, e.y, el)
    }
  }
}

export function tickBoss(b: Battle, modifiers: BattleModifiers, e: Enemy, boss: BossEncounter, dt: number) {
  const field: BossField = {
    get escorts() {
      return b.enemies.filter(a => !a.encounter && alive(a))
    },
    get starCD() { return b.starCD },
    set starCD(value) { b.starCD = value },
    advance(distance, escort) {
      const actor = escort ? b.enemies.find(a => a.uid === escort.uid) : e
      if (!actor || !b.world || (distance > 0 && actor.root > 0)) return
      // Follow turns and bridges. A blink can cross a blocker, never the tree.
      const amount = distance > 0 ? Math.min(distance, Math.max(0, actor.x - 1.5)) : distance
      if (!amount) return
      b.world.move(actor, amount)
      b.fx('tunnel', actor.x, actor.y, monsterFor(actor.id).el)
    },
    get units() {
      return b.units
    },
    get energy() {
      return b.energy
    },
    set energy(n) {
      b.energy = n
    },
    get population() {
      return b.enemies.length
    },
    get livingSummons() {
      return b.enemies.filter(a => a.summoner === e.uid && alive(a)).length
    },
    summon(type, row) {
      const id = mobId(enemyTypes[type].families[0], monsterFor(e.id).el)
      b.spawn(id, row, 9.4, true, boss.tactic?.transport ? e : undefined).summoner = e.uid
    },
    damageUnit(u, value) {
      return b.damageUnit(u as Unit, value, e, false)
    },
  }
  boss.shield = e.shield
  const events = boss.tick(dt, field)
  applyBossEvents(b, modifiers, e, boss, events)
}

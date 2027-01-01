import { describe, expect, test } from 'vitest'
import { Battle } from '../src/game/battle'
import { campaign, makeLevel, makeWorldLevel } from '../src/game/levels'
import { fresh } from '../src/game/profile'

describe('battle HUD snapshots', () => {
  test('pursuit and individual battle levels invalidate the readout independently of time, HP and cost', () => {
    const wave = [{ row: 4, id: 0, at: 0 }, { row: 4, id: 0, at: 5 }]
    const b = new Battle({ ...campaign[16], waves: [wave] }, fresh())
    expect(b.deploy(0, 0, 0)).toBe('')
    b.start()
    b.messageTime = 0
    const snapshot = () => [b.hudSignature(), b.hudSignature('field')]
    const initial = snapshot()
    expect(b.pursuing).toBe(false)
    b.cursor = wave.length
    expect(b.pursuing).toBe(true)
    const pursuing = snapshot()
    const guard = b.at(0, 0)!
    // Isolate the level change. A real purchase also spends dew and heals.
    guard.battleLevel++
    const upgraded = snapshot()
    for (const i of [0, 1]) {
      expect(pursuing[i]).not.toBe(initial[i])
      expect(upgraded[i]).not.toBe(pursuing[i])
    }
  })

  test('39 publications over three seconds do not put income or unrelated damage on the field clock', () => {
    const b = new Battle(campaign[0], fresh())
    b.start()
    const balance = b.hudSignature('energy')
    let previous = b.hudSignature('field')
    const changes: number[] = []
    b.subscribe(() => {
      const next = b.hudSignature('field')
      if (next !== previous) changes.push(b.waveTime)
      previous = next
    })
    for (let i = 1; i <= 39; i++) {
      b.waveTime = i / 13
      b.energy += b.rate / 13
      b.units[0].hp--
      b.enemies[0].hp--
      b.publish()
    }
    expect(changes).toEqual([1, 2, 3])
    expect(b.hudSignature('energy')).not.toBe(balance)
  })

  test('a fractional warning start keeps its own countdown and a missed impact expires', () => {
    const b = new Battle(campaign[0], fresh())
    b.disaster.warning = { at: 6.5, cells: [] }
    b.waveTime = 3.5
    expect(b.warningRemaining).toBe(3)
    b.waveTime = 4.49
    expect(b.warningRemaining).toBe(3)
    const before = b.hudSignature('field')
    b.waveTime = 4.5
    expect(b.warningRemaining).toBe(2)
    expect(b.hudSignature('field')).not.toBe(before)
    b.disaster.impact = { ...b.disaster.warning, hits: 0 }
    b.disaster.warning = undefined
    const impact = b.hudSignature('field')
    expect(b.warningRemaining).toBe(0)
    b.disaster.reset()
    expect(b.hudSignature('field')).not.toBe(impact)
  })

  test('boss focus, phase and part percentages change without a body HP change', () => {
    const b = new Battle(makeWorldLevel('rush'), fresh())
    const leader = b.boss!, boss = leader.encounter!, part = boss.parts[0]
    const before = b.hudSignature('field')
    leader.focus = part.id
    const focused = b.hudSignature('field')
    expect(focused).not.toBe(before)
    boss.phase = 2
    const second = b.hudSignature('field')
    expect(second).not.toBe(focused)
    part.hp /= 2
    expect(b.hudSignature('field')).not.toBe(second)
  })

  test('cooldowns, affordability, festival status and reaction expiry use displayed values', () => {
    const b = new Battle(makeLevel('event', 0), fresh())
    b.energy = b.cost(0) - 0.1
    const poor = b.hudSignature('hand')
    b.energy = b.cost(0)
    expect(b.hudSignature('hand')).not.toBe(poor)
    b.starCD = 1.8
    const tools = b.hudSignature('tools')
    b.starCD = 1.1
    expect(b.hudSignature('tools')).toBe(tools)
    b.starCD = 1
    expect(b.hudSignature('tools')).not.toBe(tools)
    const field = b.hudSignature('field')
    b.festival!.cooldown = 5
    const cooldown = b.hudSignature('field')
    expect(cooldown).not.toBe(field)
    b.fields.last = { id: 'life', until: 0.5 }
    expect(b.hudSignature('field')).not.toBe(cooldown)
    b.time = 0.5
    expect(b.hudSignature('field')).toBe(cooldown)
  })
})

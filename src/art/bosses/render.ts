import type { BossEncounter } from '../../game/bosses'
import { brush } from '../festival/brush'
import type { Ink } from '../paint'
import { ivory, dark } from './primitives'
import { illustrations } from './bodies'
import { drawPart } from './parts'

function windupProgress(boss: BossEncounter) {
  const w = boss.warning
  return w ? Math.min(1, Math.max(0, 1 - (w.endsAt - boss.time) / w.skill.windup)) : 0
}

/** Draw in the same 160 × 160 space used by bossPartAt. The caller positions
 * and scales the sprite. Turning effects off preserves all combat cues. */
export function drawBoss(c: Ink, boss: BossEncounter, rich = true) {
  if (boss.hp <= 0) return
  c.save()
  const stage = boss.phase - 1
  const charge = windupProgress(boss)
  const beat = rich ? boss.time * (3 + stage * .5) : 0
  const hit = boss.hitUntil > boss.time
  const pose = hit ? -.5 : charge + .15 * Math.sin(beat)
  const p = brush(c, pose, Math.sin(beat * 1.6), false, hit, stage)
  const color = boss.definition.color
  if (rich && stage) p.glow(80, 80, 78, color + (stage === 2 ? 'b0' : '70'))
  illustrations[boss.id](p)
  if (boss.shield > 0) {
    p.pair(80, () => {
      p.path('M3 14L59 38L71 84L49 124L3 149L43 117L59 82L53 45Z',
        p.shade(14, 149, '#c9fffc99', '#5ae6ffc9', '#4289ff70'), '#d6ffff', 2)
      p.line('M61 54L67 82L58 99', ivory, 2.5)
    })
  }
  if (hit) p.pair(80, () => p.line('M49 26L60 14M59 32L71 28', ivory, 3))
  for (const part of boss.parts) drawPart(c, p, boss, part, charge, rich)
  c.restore()
}

// BoardView projects cell centres in both orientations. Only the projection
// and cell size are needed, so previews can also supply their own viewport.
interface BossBoardView {
  readonly cw: number
  readonly ch: number
  point(x: number, row: number): { x: number; y: number }
}

/** Paint the locked cells under the actors, including cells vacated mid-cast. */
export function drawBossWarning(c: Ink, boss: BossEncounter, view: BossBoardView) {
  if ((!boss.warning && !boss.hazard) || boss.hp <= 0) return
  c.save()
  const p = brush(c, 0, 0)
  const charge = windupProgress(boss)
  const unit = Math.min(view.cw, view.ch)
  const w = view.cw - unit * .09, h = view.ch - unit * .09
  const inset = unit * .07
  // Keep the delayed blast visible even during the next windup. A shrinking
  // amber ring remains readable when both locks occupy the same tile.
  if (boss.hazard) {
    const remaining = (boss.hazard.endsAt - boss.time) / boss.hazard.delay
    for (const { col, row } of boss.hazard.cells) {
      const { x, y } = view.point(col + .5, row)
      p.dot(x, y, unit * .4, '#ff951555', '#ffc156', unit * .04)
      p.dot(x, y, unit * (.1 + .28 * remaining), '', '#fff7b5', unit * .03)
    }
  }
  for (const { col, row } of boss.warning?.cells ?? []) {
    const { x, y } = view.point(col + .5, row)
    p.move(x, y, 0, () => {
      p.box(-w / 2, -h / 2, w, h, inset, '#e7253d44', '#721634', unit * .055)
      p.box(-w / 2, -h / 2, w, h, inset, '', '#ffb478', unit * .025)
      p.box(-w / 2 + inset, h / 2 - inset * 1.6, w - 2 * inset, inset, inset / 2, dark)
      if (charge > 0) p.box(-w / 2 + inset, h / 2 - inset * 1.6,
        (w - 2 * inset) * charge, inset, inset / 2, '#ffef8a')
      p.move(0, -inset / 2, 0, () => {
        p.path('M0 -16L17 13H-17Z', '#ffe98c', '#6b162f', 2.5)
        p.line('M0 -6V2', dark, 3.5)
        p.dot(0, 7, 1.9, dark)
      }, unit / 100)
    })
  }
  c.restore()
}

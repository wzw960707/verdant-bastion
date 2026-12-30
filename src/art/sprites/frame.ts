import type { EvolutionId } from '../../game/evolution'
import type { appearanceFor } from '../../game/skins'
import { drawEnemy } from '../enemies'
import { drawGuard } from '../guards'
import { canvas } from '../paint'
import { dressGuard, recolorGuard } from '../skins'

type Frame = {
  id: number
  enemy: boolean
  frame: number
  flash: boolean
  form?: EvolutionId
  phase: number
  festival: boolean
  skin: ReturnType<typeof appearanceFor>
}

// 0–3 idle, 4–5 strike and follow-through, 6 blink, 7–10 evolution,
// 11 the short wind-up on festival actors.
const poses = [0, 0, 0, 0, 1, 0.5, 0, 1.3, 0.65, -0.55, 0.75, -0.38]
const wings = [0, 1, 0, -1, 1, 0, 0, -2, 2, -2, 2, -1]

export function renderFrame({ id, enemy, frame, flash, form, phase, festival, skin }: Frame) {
  const size = festival ? (frame === 0 && !flash ? 448 : 256) : frame === 0 ? 352 : 224
  const pic = canvas(size),
    ctx = pic.getContext('2d')!
  ctx.scale(size / 160, size / 160)
  const pose = festival && frame === 2 ? -0.09 : (poses[frame] ?? 0)
  const wing = wings[frame] ?? 0
  if (enemy) drawEnemy(ctx, id, pose, wing, phase, flash)
  else drawGuard(ctx, id, pose, wing, frame === 6, form, frame === 7 || frame === 8, flash)
  if (skin && 'motif' in skin) dressGuard(ctx, skin, pose, wing)
  if (flash) {
    ctx.globalCompositeOperation = 'source-atop'
    // Preserve the dark contours and phase marks during sustained damage.
    ctx.fillStyle = festival ? '#fff5ce59' : '#fffbedad'
    ctx.fillRect(0, 0, 160, 160)
  }
  if (skin && 'hue' in skin && skin.hue) recolorGuard(ctx, skin.hue)
  return pic
}

import type { EvolutionId } from '../../game/evolution'
import type { appearanceFor } from '../../game/skins'
import { canvas, type Ink } from '../paint'
import { dressGuard, recolorGuard } from '../skins'

export type Frame = {
  id: number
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

export type DrawActor = (ctx: Ink, actor: Frame, pose: number, wing: number) => void

export function renderFrame(actor: Frame, draw: DrawActor) {
  const { frame, flash, festival, skin } = actor
  const size = festival ? (frame === 0 && !flash ? 448 : 256) : frame === 0 ? 352 : 224
  const pic = canvas(size),
    ctx = pic.getContext('2d')!
  ctx.scale(size / 160, size / 160)
  const pose = festival && frame === 2 ? -0.09 : (poses[frame] ?? 0)
  const wing = wings[frame] ?? 0
  draw(ctx, actor, pose, wing)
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

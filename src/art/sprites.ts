import { guards } from '../game/content'
import type { EvolutionId } from '../game/evolution'
import { drawEnemy } from './enemies'
import { drawFestivalGuard } from './festival/evolution'
import { cachedSprite, guardActor } from './sprites/atlas'
import type { DrawActor } from './sprites/frame'

const enemyActor: DrawActor = (ctx, { id, phase, flash }, pose, wing) =>
  drawEnemy(ctx, id, pose, wing, phase, flash)
const festivalActor: DrawActor = (ctx, { id, frame, flash, form }, pose, wing) =>
  drawFestivalGuard(ctx, id, pose, wing, frame === 6, flash, form, frame === 7 || frame === 8)

export function sprite(
  id: number,
  enemy = false,
  frame = 0,
  flash = false,
  form?: EvolutionId,
  stage = 0,
  skinId?: string | null
) {
  const draw = enemy ? enemyActor : guards[id]?.event ? festivalActor : guardActor
  return cachedSprite(draw, id, enemy, frame, flash, form, stage, skinId)
}

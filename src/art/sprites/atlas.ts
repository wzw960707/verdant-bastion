import { guards, monsterFor } from '../../game/content'
import type { EvolutionId } from '../../game/evolution'
import { appearanceFor } from '../../game/skins'
import { drawGuard } from '../guards'
import { renderFrame, type DrawActor } from './frame'

const atlas = new Map<string, HTMLCanvasElement>()
const maxFrames = 180

// The home party only needs ordinary guards for most saves. All renderers
// share the same cache, including portraits reused on entering battle.
export const guardActor: DrawActor = (ctx, { id, frame, form, flash }, pose, wing) =>
  drawGuard(ctx, id, pose, wing, frame === 6, form, frame === 7 || frame === 8, flash)

export function cachedSprite(
  draw: DrawActor,
  id: number,
  enemy = false,
  frame = 0,
  flash = false,
  form?: EvolutionId,
  stage = 0,
  skinId?: string | null
) {
  const monster = enemy ? monsterFor(id) : undefined
  const festival = enemy ? monster?.event : guards[id]?.event
  const phase = festival && monster?.boss ? stage : 0
  const skin = enemy ? undefined : appearanceFor(id, skinId)
  const key = [id, +enemy, frame, +flash, form, phase, skin?.id].join('-')
  const prev = atlas.get(key)
  if (prev) return prev
  const pic = renderFrame({ id, frame, flash, form, phase, festival: !!festival, skin }, draw)
  if (atlas.size >= maxFrames) atlas.delete(atlas.keys().next().value!)
  atlas.set(key, pic)
  return pic
}

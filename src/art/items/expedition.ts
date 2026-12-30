import type { WorldId } from '../../game/worlds'
import { flame, gold, ice, jade, lime, outline, painter, tau, violet, type Ink } from '../paint'
import { drawLandmark, landmarks, type Landmark } from './landmarks'

// Familiar items can also mark a site. Keep their individual silhouettes large
// enough to identify on a phone, with the regional crest around the outside.
const symbols = [
  'bag', 'boat', 'bog', 'bolt', 'chest', 'coin', 'crown', 'crystal', 'dew',
  'elementSeal', 'fire', 'firefly', 'flag', 'frost', 'gate', 'grain', 'heart',
  'iceCoal', 'iceScroll', 'iceStamp', 'lantern', 'leaf', 'mask', 'meteor', 'moon',
  'potion', 'rock', 'ruins', 'seed', 'shield', 'skull', 'star', 'sun', 'swords',
  'ticket', 'tower', 'wind',
] as const
type Symbol = typeof symbols[number]
export type WorldMotif = Symbol | Landmark
export type WorldIcon = `${WorldId}/${WorldMotif}`

const palettes = {
  forest: lime, canyon: flame, isles: ice, wastes: violet, ruins: gold, frontier: jade,
} satisfies Record<WorldId, string[]>

export const expeditionIcons = (Object.keys(palettes) as WorldId[]).flatMap(world =>
  [...symbols, ...landmarks].map(motif => `${world}/${motif}` as const))

export function isExpeditionIcon(key: string): key is WorldIcon {
  return key.includes('/')
}

export function drawExpeditionIcon(c: Ink, key: WorldIcon, item: (c: Ink, name: Symbol) => void) {
  const [world, motif] = key.split('/') as [WorldId, WorldMotif]
  const { dot, path, line, oval, box, move, leaf, shade, grad, star } = painter(c)
  const pal = palettes[world]
  const rim = shade(-46, 46, ...pal)
  const enamel = grad(-9, -18, 63, pal[2], '#172941', '#13142c')
  switch (world) {
    case 'forest':
      dot(0, 0, 43, enamel, rim, 5)
      for (const side of [-1, 1]) move(0, 0, 0, () => {
        leaf(-22, 34, 42, -.65, lime)
        leaf(-36, 12, 36, -.3, jade)
        leaf(-38, -17, 36, .54, lime)
      }, side, 1)
      break
    case 'canyon':
      path('M-44 -14L-30 -38L-18 -27L-1 -49L15 -33L35 -41L47 -6L35 27L0 49L-35 27Z', rim, outline)
      path('M-37 -11L0 -35L36 -15L34 18L0 40L-32 21Z', enamel, '#ffbd66', 3)
      break
    case 'isles':
      for (let i = 0; i < 6; i++) move(0, 0, i * tau / 6, () => {
        path('M-20 -27L-11 -37L0 -51L12 -37L20 -27Z', ice[1], outline, 2)
        line('M-11 -36L0 -49L-2 -34', '#fff', 3)
      })
      path('M0 -40L35 -20V20L0 40L-35 20V-20Z', enamel, rim, 4)
      break
    case 'wastes':
      dot(0, 0, 41, enamel, rim, 5)
      for (const angle of [0, Math.PI]) move(0, 0, angle, () => {
        path('M-47 -14L-22 -43L-23 -30L9 -49L-4 -34L-32 -14L-29 -26Z', rim, outline, 2)
        line('M-42 -18L-23 -38', '#fffbbe', 3)
      })
      break
    case 'ruins':
      for (let i = 0; i < 10; i++) move(0, 0, i * tau / 10, () => box(-8, -49, 16, 19, 3, rim, outline, 3))
      dot(0, 0, 40, enamel, outline, 9)
      dot(0, 0, 40, '', rim, 6)
      break
    case 'frontier':
      dot(0, 0, 39, enamel, '#c589ff', 4)
      oval(0, 0, 51, 28, '', rim, 4, -.65)
      star(33, -32, 13)
      star(-34, 27, 9)
      break
  }
  move(0, 0, 0, () => {
    if (isSymbol(motif)) item(c, motif)
    else drawLandmark(c, motif)
  }, .79)
}

const symbolSet = new Set<string>(symbols)
function isSymbol(motif: WorldMotif): motif is Symbol {
  return symbolSet.has(motif)
}

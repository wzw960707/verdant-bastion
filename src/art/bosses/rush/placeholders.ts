import { rushExpansion } from '../../../game/rushExpansion'
import { type Illustration, ink, brass, midnight } from '../../festival/brush'
import { dark, ivory, lens, radial, rim } from '../primitives'

type Expansion = typeof rushExpansion
export type ExpansionId = keyof Expansion
export type ExpansionPart<Id extends ExpansionId> = Expansion[Id]['phases'][number]['part']['id']

// An art file can implement one boss or a whole group. For example,
// RushArt<'inkCrane' | 'kiln'> requires those two bodies and their six organs.
// Spread the finished maps after the placeholders in bodies.ts and parts.ts.
export interface RushArt<Id extends ExpansionId> {
  bodies: Record<Id, Illustration>
  organs: Record<ExpansionPart<Id>, Illustration>
}

// Temporary crest with sockets at the exact hit-test coordinates. Only the
// body is animated here. drawPart handles charging, hit flash and breakage.
function crest({ color, el, phases }: Expansion[ExpansionId]): Illustration {
  const palette = [ivory, color, midnight[1], dark]
  return p => {
    const { dot, move, path, shade, line, stage, wing } = p
    move(80, 80, 0, () => {
      radial(p, 5 + el, () => {
        path('M-16 -40L0 -69L16 -40Z', shade(-69, -40, ...palette), ink, 3)
        line('M0 -60V-48', ivory, 2)
      }, wing * .04)
      dot(0, 0, 51, shade(-51, 51, ...midnight), ink, 4)
      dot(0, 0, 42, '', color, 3 + stage * 2)
      radial(p, 4 + stage, () => dot(0, -32, 3, ivory), wing * .2)
      lens(p, 22 + stage * 2, palette)
      p.oval(0, 0, 5, 15, dark)
      dot(-4, -6, 3, ivory)
    })
    for (const { part: { x, y, radius } } of phases) {
      p.band(`M80 80L${x} ${y}`, 7, color)
      dot(x, y, radius + 4, shade(y - radius, y + radius, ...brass), ink, 2)
    }
  }
}

// As with expedition1–5, bodies use 160 × 160 coordinates and each organ
// draws around its own origin at radius 14. Only intact organs are called.
function socket(color: string, index: number): Illustration {
  return p => {
    rim(p, 6 + index * 2)
    lens(p, 9, [ivory, color, dark])
    for (let i = 0; i <= index; i++) {
      const x = (i - index / 2) * 4
      p.line(`M${x} -4V4`, ink, 2)
    }
  }
}

const bodies = {} as RushArt<ExpansionId>['bodies']
const organs = {} as RushArt<ExpansionId>['organs']
for (const id of Object.keys(rushExpansion) as ExpansionId[]) {
  const def = rushExpansion[id]
  bodies[id] = crest(def)
  def.phases.forEach(({ part }, index) => { organs[part.id] = socket(def.color, index) })
}
export const placeholders = { bodies, organs }

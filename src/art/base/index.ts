import { createElement as h, memo, useId, type ReactNode } from 'react'
import type { BuildingId } from '../../game/base'
import { materials, type Materials } from './palette'
import { landscape, foreground } from './landscape'
import { hall, training, lab } from './citadel'
import { workshop, warehouse, museum } from './commerce'
import { expedition, garden } from './harbor'

export { palettes } from './palette'

const buildings = {
  hall, training, lab, workshop, warehouse, museum, expedition, garden,
} satisfies Record<BuildingId, (paint: Materials) => ReactNode>

// One self-contained SVG for each card and the selected building. Independent
// paint servers keep simultaneous previews and multiple panels safe.
export const BuildingArt = memo(function BuildingArt({ id, level }: { id: BuildingId; level: number }) {
  const m = materials(id, level, useId())
  return h('svg', {
    className: 'sb-art', viewBox: '-150 0 300 216', preserveAspectRatio: 'xMidYMid meet',
    'aria-hidden': true, 'data-building': id, 'data-level': level,
    strokeWidth: 1.6, strokeLinejoin: 'round', strokeLinecap: 'round',
  }, m.defs, landscape(m), h('g', { className: 'sb-structure' }, buildings[id](m)), foreground(m))
})

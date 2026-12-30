import { createElement as h, memo, useId, type ReactNode } from 'react'
import type { BuildingId } from '../../game/base'
import { materials, type Materials } from './palette'
import { landscape, foreground } from './landscape'
import { hall, training, lab } from './citadel'
import { workshop, warehouse, museum } from './commerce'
import { expedition, garden } from './harbor'
import { activity, upgradeLight } from './effects'

export { palettes } from './palette'
export { BuildingCrest } from './crests'
export { BaseIcon, type BaseBonusKey } from './icons'

const buildings = {
  hall, training, lab, workshop, warehouse, museum, expedition, garden,
} satisfies Record<BuildingId, (paint: Materials) => ReactNode>

// One self-contained SVG for each card and the selected building. Independent
// paint servers keep simultaneous previews and multiple panels safe.
export const BuildingArt = memo(function BuildingArt({ id, level, upgrading }: {
  id: BuildingId; level: number; upgrading?: boolean
}) {
  const m = materials(id, level, useId())
  return h('svg', {
    className: 'sb-art', viewBox: '-132 -3 264 214', preserveAspectRatio: 'xMidYMid meet',
    'aria-hidden': true, 'data-building': id, 'data-level': level,
    strokeWidth: 1.6, strokeLinejoin: 'round', strokeLinecap: 'round',
  }, m.defs, landscape(m),
    h('g', { className: 'sb-structure' }, buildings[id](m),
      h('g', { className: 'sb-activity' }, activity(m))),
    foreground(m),
    upgrading && h('g', { key: level, className: 'sb-upgrade' }, upgradeLight(m)))
})

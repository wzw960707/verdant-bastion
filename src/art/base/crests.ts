import { createElement as h, memo, useId } from 'react'
import type { BuildingId } from '../../game/base'
import { at, box, cream, dot, fill, ink, line, mirrored, oval, palettes, path, repeat, rotate } from './palette'

// The crest is also used at card size. Keep the silhouettes bold enough to
// read without the bevels, and tie each one to a feature of its building.
const gold = '#ffcd62'
const glint = '#fffde1'
const motifs = {
  hall: (tint: string) => at(0, 0, 1,
    mirrored(path('M0 10Q-13 8-14-5Q-3-5 0 10Z', tint),
      line('M-10-2L0 9', '#298876', 1.6)),
    path('M0-15L7-6 0 4-7-6Z', gold),
    fill('M0-14V2L-5-6Z', glint), fill('M0 2L0-6H5Z', '#f28c37')),
  training: () => mirrored(
    rotate(42,
      path('M-3 6V-12L0-17 3-12V6Z', '#9ce4f6'),
      fill('M0-15V5H-2V-11Z', glint),
      box(-2, 6, 4, 9, '#e96837', 1, ink),
      box(-7, 5, 14, 4, gold, 1, ink), dot(0, 15, 2.5, gold, ink))),
  lab: (tint: string) => at(0, -1, 1,
    rotate(-32, oval(0, 0, 15, 6, 'none', gold, 2.2), dot(14, -2, 2.6, glint, ink, 1)),
    path('M0-13L7-2 0 11-7-2Z', tint),
    fill('M0-11V8L-5-2Z', glint), fill('M0 8V-2H5Z', '#409cf6'),
    line('M-10 9L-4 8 5 4', gold, 2)),
  workshop: () => at(0, -3, 1, rotate(38,
    box(-3, -6, 6, 22, '#cc6432', 2, ink),
    line('M-1 1V13', gold, 2),
    path('M-13-10L-10-13H10L13-10V-2L10 1H-10L-13-2Z', '#9cd3dc'),
    fill('M-11-9L-9-12H9L11-9Z', glint), box(-4, -14, 8, 16, gold, 1, ink),
    line('M-2-11V-1', cream, 2))),
  warehouse: () => at(0, 0, 1,
    line('M0-8V12', gold, 2.6),
    path('M0-4Q-8-9 0-16Q8-9 0-4Z', glint),
    mirrored(repeat(2, i => at(0, i * 8, 1,
      path('M0 2Q-10 2-11-8Q-1-7 0 2Z', i ? gold : '#ffe989', ink, 1.6),
      line('M-9-6L-4-3', glint, 1.4))))),
  museum: (tint: string) => at(0, -1, 1,
    path('M-15-8L0-5 15-8V9Q6 7 0 12Q-6 7-15 9Z', gold),
    mirrored(path('M0-6Q-4-11-12-11V5Q-5 5 0 9Z', glint, ink, 1.6),
      line('M-9-6L-4-4M-9-2L-4 0', '#b78555', 1.6)),
    fill('M0-8L4-5V5L2 3 0 4Z', tint)),
  expedition: (tint: string) => at(0, -1, 1,
    dot(0, 0, 11, ink, gold, 2.5),
    rotate(27, repeat(4, i => rotate(i * 90,
      path(i % 2 ? 'M-4 0L0-11 4 0Z' : 'M-5 0L0-16 5 0Z', i % 2 ? tint : glint, ink, 1),
      fill('M0 0V-12L4 0Z', i % 2 ? '#4199c9' : gold)))),
    dot(0, 0, 3, gold, ink)),
  garden: (tint: string) => at(0, -1, 1,
    mirrored(path('M0 9Q-13 9-15-1Q-6-3 0 9Z', '#87eca0'),
      path('M0 9Q-12 2-11-9Q-1-8 0 9Z', '#ff749b')),
    path('M0 8Q-10-1 0-14Q10-1 0 8Z', tint),
    fill('M0-11Q-6-1 0 5Z', glint), dot(0, 7, 3.5, gold, ink)),
} satisfies Record<BuildingId, (tint: string) => React.ReactNode>

const rim = 'M0-22Q9-17 20-17L19-2Q18 14 0 23Q-18 14-19-2L-20-17Q-9-17 0-22Z'
const face = 'M0-17Q8-13 16-13L15-2Q14 10 0 18Q-14 10-15-2L-16-13Q-8-13 0-17Z'

export const BuildingCrest = memo(function BuildingCrest({ id }: { id: BuildingId }) {
  const [tint, , mid, dark] = palettes[id]
  const prefix = useId()
  const enamel = prefix + '-enamel'
  const metal = prefix + '-metal'
  return h('svg', {
    className: 'sb-crest', viewBox: '-23 -24 46 50', 'data-crest': id,
    'aria-hidden': true, strokeLinejoin: 'round', strokeLinecap: 'round',
  },
    h('defs', null,
      h('linearGradient', { id: metal, x2: .3, y2: 1 },
        h('stop', { stopColor: '#fffec3' }), h('stop', { offset: .3, stopColor: '#ffc45a' }),
        h('stop', { offset: .56, stopColor: '#ac582d' }), h('stop', { offset: .75, stopColor: '#ffe69b' }),
        h('stop', { offset: 1, stopColor: '#ba692c' })),
      h('linearGradient', { id: enamel, x2: .55, y2: .95 },
        h('stop', { stopColor: mid }), h('stop', { offset: .58, stopColor: dark }),
        h('stop', { offset: 1, stopColor: '#111e31' }))),
    path(rim, 'url(#' + metal + ')', '#172536', 2.6),
    path(face, 'url(#' + enamel + ')', '#5b382c', 1.5),
    fill('M-15-12Q-7-13 0-16L10-13Q-2-10-13 1Z', tint + '4d'),
    line('M-18-10L-18-15Q-8-16 0-20L7-17', glint, 1.7),
    line('M-12 5Q-9 11 0 16Q9 11 12 5', tint, 1.1),
    motifs[id](tint))
})

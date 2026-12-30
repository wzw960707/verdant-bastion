import { createElement as h } from 'react'
import { at, cream, dot, fill, line, motion, oval, repeat, rotate, type Materials } from './palette'

// Coordinates are local to the original artwork. Keep the placement on the
// outer group so a CSS transform never replaces the translation or rotation.
export function activity(m: Materials) {
  const { id, p, spark, tint } = m
  switch (id) {
    case 'hall': {
      const dew = (x: number, y: number, size: number) => at(x, y, size,
        dot(0, 0, 14, p('halo')),
        fill('M0-9Q10 3 0 6Q-10 3 0-9Z', '#a5ffdf'), dot(-1.6, 0, 1.6, 'white'))
      return h('g', null,
        motion('sb-dew', dew(-70, 138, 1), dew(42, 101, .7), spark(82, 145, .73)),
        motion('sb-dew sb-late', dew(79, 107, .91), dew(-44, 87, .66), spark(-87, 148, .8)),
        at(0, 105, 1, motion('sb-resonance', dot(0, 0, 19, 'none', tint, 2.7), spark(0, -19, .7))))
    }
    case 'training':
      return at(56, 132, 1,
        motion('sb-impact', dot(0, 0, 27, p('lamp')), spark(0, 0, 1.7),
          repeat(6, i => rotate(i * 60 + 12, fill('M0-35L2-16H-2Z', cream)))))
    case 'lab':
      return at(0, 88, 1, rotate(-21,
        h('g', { transform: 'scale(1 .22)' },
          motion('sb-orbit',
            dot(0, 0, 81, 'none', '#adffff7a', 3),
            repeat(2, i => rotate(i * 180,
              fill('M0-81A81 81 0 0 1 81 0L76 0Q75-71 0-81Z', tint),
              dot(80, 0, 11, p('halo')), dot(80, 0, 5, '#f8ffff')))))))
    case 'workshop':
      return at(-24, 149, 1,
        motion('sb-embers', spark(-8, -6, .67), dot(7, 5, 2.6, '#ffce4e'),
          line('M-16 1l-2-5M15-10l2-4', '#fff4a9', 2.4)),
        motion('sb-embers sb-late', dot(-3, 0, 2, 'white'), spark(12, -8, .6),
          line('M-12-13l-1-4M3-4v-7', '#ff9944', 3)))
    case 'warehouse':
      return motion('sb-chaff', repeat(6, i => at(-82 + i * 24, 87 - (i * 19) % 56, 1,
        rotate(28 + i * 55, oval(0, 0, 2.6, 6, p('gold'), '#fff3a2', 1)))))
    case 'museum':
      return at(0, 87, 1,
        motion('sb-page', fill('M0 10Q8 1 23 4V-19Q10-22 0-11Z', '#fffce0'),
          line('M6-9Q11-14 18-14M6-3Q11-8 18-8', m.mid, 1.6)),
        motion('sb-script', spark(-12, -19, .8), spark(13, -32, .61), spark(4, -12, .48)))
    case 'expedition':
      return motion('sb-wind',
        line('M-124 88h41q14 0 10-8t-9 0M-104 98h24M76 29h40M97 38h37', '#e9ffff', 2.7))
    case 'garden': {
      const petal = (x: number, y: number, angle: number) => at(x, y, 1,
        rotate(angle, fill('M0 6Q-10-3-3-6L0-4 3-6Q8 0 0 6Z', p('berry'))))
      return h('g', null,
        motion('sb-petals', petal(-55, 70, 18), petal(28, 55, 83), petal(73, 92, -30)),
        motion('sb-petals sb-late', petal(-77, 94, 60), petal(6, 52, -28), petal(55, 67, 130)))
    }
  }
}

// The short construction flash uses the same viewBox as the site. Its rings
// and sparks expand around the building, leaving the caption and actions clear.
export function upgradeLight({ p, tint, spark }: Materials) {
  return at(0, 112, 1,
    motion('sb-flash', dot(0, 0, 94, p('sun')), spark(0, 0, 4.3)),
    motion('sb-wave', dot(0, 0, 86, 'none', tint, 3.6), dot(0, 0, 81, 'none', cream, 1.5),
      repeat(10, i => rotate(i * 36, spark(0, -86, i % 2 ? .87 : 1.45)))))
}

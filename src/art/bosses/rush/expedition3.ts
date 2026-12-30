import type { BossPartId } from '../../../game/bosses'
import { type Brush, type Illustration, ink, brass, midnight, snow, sea, porcelain, lacquer } from '../../festival/brush'
import { flame, jade, lime, violet, ice } from '../../paint'
import { ivory, dark, rose, bark, rust, iron, basalt, abyss, cobalt, blossom, lens, stud, plate, radial, arc, fire } from '../primitives'

// 33. The antlers branch above the ears. Buds open along the tines,
// then the trailing vines take root on either side of the cloven feet.
function stag(p: Brush) {
  const { pair, move, path, shade, grad, line, band, oval, leaf, wing, pose, stage } = p
  pair(80, () => {
    if (stage === 2) {
      band('M8 97Q44 84 58 106C77 139 38 150 42 125Q44 114 53 120', 5, shade(95, 137, ...lime))
      leaf(55, 105, 26, .57, jade, ink)
      blossom(p, 56, 122, 10)
    }
    path('M11 52Q24 34 19 14Q27 18 28 32Q43 28 51 9L50 31L65 20Q62 40 39 43L28 60Z',
      shade(10, 59, ...brass), ink, 3.1)
    line('M21 49L27 39L42 35L46 27M49 35L59 29', ivory, 2.2)
    leaf(36, 35, 25, -.31, lime, ink)
    leaf(54, 35, 20, 1.46, sea, ink)
    if (stage) {
      blossom(p, 50, 19, 12)
      blossom(p, 24, 26, 8, porcelain)
    }
    move(25, 60, .075 * wing, () => {
      path('M-6 2Q10 -12 40 -8Q32 18 4 12Z', shade(-8, 13, ...bark), ink, 3)
      path('M3 4Q18 -5 31 -4Q21 9 3 9Z', shade(-5, 10, ...rose), ink, 1.7)
      stud(p, 25, 11, 4.5)
    })
    path('M17 82Q49 77 44 110L43 136H23L25 117L10 109Z', shade(83, 135, ...bark), ink, 3)
    oval(32, 99, 6, 3.5, ivory, '', 0, .45)
    plate(p, 'M25 123L43 126L50 142H35L31 138L30 144H19Z', 124, 144, midnight, 2.6)
    line('M26 128L42 130M31 138L32 133', '#ffce6e', 2)
  })
  path('M52 77Q80 61 108 77L113 111L99 121L101 132L80 144L59 132L61 121L47 111Z',
    grad(72, 99, 51, ...porcelain), ink, 3.3)
  pair(80, () => {
    leaf(8, 106, 41, 1.12, sea, ink)
    leaf(14, 101, 37, .52, lime, ink)
    band('M2 111Q24 108 31 88', 3, '#ffce56')
    blossom(p, 23, 100, 9)
    line('M5 131L12 122', '#ac5350', 2.5)
  })
  move(80, 66 + 2.5 * pose, wing * .038, () => {
    path('M0 -34Q37 -32 34 1L21 18L10 28H-10L-21 18L-34 1Q-37 -32 0 -34Z',
      grad(-10, -22, 58, ...bark), ink, 3.4)
    pair(0, () => {
      path('M4 12Q13 -16 30 -9L28 5L9 23Z', shade(-10, 21, ...porcelain), ink, 2.2)
      p.eye(16, 1, '#117461', .98)
      line('M8 -8L19 -14L25 -13', ink, 2.6)
      oval(23, 10, 5, 2, '#fd9980', '', 0, -.36)
      p.dot(11, -19, 2.6, ivory)
    })
    oval(0, 17, 14, 10, shade(7, 26, ...porcelain), ink, 2)
    oval(0, 12, 8, 5, grad(-3, 9, 9, ...midnight), ink, 1.9)
    line('M0 16V20L-4 22M0 20L4 22', ink, 1.8)
    p.gem(0, -17, 8, jade)
  })
}

// 34. A soot-black mortar sits in a saddle of overlapping volcanic scutes.
// The head thrusts forward independently of the magazine and belly armour.
function tortoise(p: Brush) {
  const { move, path, shade, grad, line, oval, wing, pose, stage } = p
  for (const x of [35, 119]) move(x, 123, .04 * wing, () => {
    path('M-18 -18H19L25 12L19 20H-25L-24 4Z', shade(-15, 18, ...rust), ink, 3.4)
    line('M-17 1L-9 6L0 0L10 6L17 0', '#ffcd56', 2.7)
    for (const dx of [-14, 0, 14]) move(dx, 15, -.22, () => {
      path('M-7 8Q-9 -5 0 -8Q7 -6 7 4Z', shade(-7, 7, ...porcelain), ink, 2.1)
    })
  })
  if (stage) {
    fire(p, 57, 56, 1.1, -.29)
    fire(p, 129, 78, 1.02, .27)
  }
  if (stage === 2) {
    fire(p, 119, 42, .85, .42)
    fire(p, 31, 62, .98, -.41)
    fire(p, 133, 128, 1, .2)
  }
  move(93, 50, .75, () => {
    plate(p, 'M-17 21L-13 -27H13L18 21Z', -27, 19, iron)
    for (const y of [-23, -8]) p.box(-18, y, 36, 9, 3, shade(y, y + 9, ...rust), ink, 2.6)
    oval(0, -23, 18, 9, shade(-32, -14, ...iron), ink, 2.4)
    oval(0, -23, 12, 5, dark, '#ff9b2f', 2)
  })
  path('M19 91Q20 40 72 33Q131 30 146 88L142 108L82 125L25 108Z',
    grad(70, 45, 84, ...flame), ink, 3.7)
  for (const [x, y, a] of [[49, 57, -.51], [80, 52, -.1], [113, 59, .51], [98, 84, -.12], [130, 88, .28]]) {
    move(x, y, a, () => {
      plate(p, 'M-18 -6L-8 -18L8 -16L20 -4L16 12L-1 18L-17 10Z', -18, 17, basalt, 2.7)
      path('M-10 0L2 -22L10 2L0 7Z', shade(-19, 7, ...rust), ink, 2)
      line('M0 -10V3L6 1', '#ffda74', 2)
    })
  }
  plate(p, 'M20 99Q80 116 144 91L150 105L126 114L111 132L81 140L45 125Z', 94, 138, brass, 3.2)
  line('M61 117L83 124L114 114L124 105M107 118L104 128', ink, 2.4)
  move(50 - pose * 4, 84 + wing, -.045 * pose, () => {
    path('M-36 1L-30 -25L-10 -35L17 -32L33 -16L35 12L18 27H-19L-35 19Z',
      grad(-19, -24, 60, ...rust), ink, 3.4)
    plate(p, 'M-36 -7L-32 -24L-12 -41L12 -39L33 -26L39 -11L18 -17L6 -7L-10 -14Z', -40, -8, basalt)
    line('M-25 -23L-12 -27L-6 -20L5 -32L19 -25', '#ff992d', 3)
    p.glare(-21, -5, -1, .82, '#ffcd25')
    p.glare(14, -4, 1, 1, '#ffad1e')
    path('M-33 7L-9 0L15 10L29 5L17 23L-6 29L-26 21Z', shade(1, 28, ...brass), ink, 2.8)
    line('M-29 13L-11 20L13 16L21 12M-17 9L-15 11M-5 8L-7 11', ink, 2.6)
    path('M6 19L12 7L17 17Z', ivory, ink, 1.8)
  })
}

// 35. Long feelers hang behind the bell. Shorter ribbons fold back over
// them, with luminous stars suspended from the free ends.
function jelly(p: Brush) {
  const { move, pair, path, shade, grad, oval, line, band, dot, stage, wing, pose } = p
  pair(80, () => {
    move(18, 84, wing * .075, () => {
      band('M0 0C-32 33 14 34 -5 59', 7, shade(2, 60, ...violet))
      line('M0 0C-32 33 14 34 -5 59', '#ffe1ff', 2)
      p.star(-5, 59, 8, '#ffef85')
    })
    if (stage) {
      band('M49 75Q79 99 58 126', 5, shade(77, 127, ...jade))
      dot(58, 127, 7, grad(56, 124, 10, ...ice), ink, 2.1)
      p.star(58, 127, 6)
    }
    move(34, 78, .06 * wing + pose * .06, () => {
      path('M-12 0C-29 24 11 32 -10 52Q-14 61 2 69Q-4 55 7 49C31 24 -5 23 16 0Z',
        shade(2, 65, ...sea, '#bd84ff'), ink, 3)
      line('M-5 10Q-6 19 5 27T1 48', ivory, 2.5)
      dot(6, 41, 3, '#ffdc75')
    })
    if (stage === 2) {
      band('M26 42Q45 34 49 17', 3, '#df91ff')
      p.spark(49, 17, 7, '#ffacff')
      arc(p, 'M43 85L69 97L55 109L68 115', '#86ffff', 3.5)
    }
  })
  oval(80, 79, 61, 25, shade(57, 103, ...abyss), ink, 3.1)
  move(80, 62, wing * .018, () => {
    const bell = 'M-66 9C-62 -72 59 -80 66 6Q70 29 48 21Q38 38 19 23Q-1 43 -19 22Q-39 38 -49 22Q-68 29 -66 9Z'
    path(bell, grad(-16, -29, 80, '#eeffff', '#70fcf9', '#3993de', '#6843c7', '#d890fc'), ink, 3.5)
    p.clip(bell, () => {
      pair(0, () => {
        line('M5 -52Q41 -23 34 22M13 -51Q58 -27 54 25', '#b4ffff80', 3)
        for (const [x, y, r] of [[25, -23, 6], [37, -9, 4], [45, -17, 3], [49, 5, 6]]) {
          dot(x, y, r, '#f3fff8a1')
        }
        p.star(38, -5, 8)
      })
      p.wash('M-68 9Q-46 2 -31 10Q-4 19 19 8Q43 -2 68 12V40H-70Z', '#9d71ef88')
    })
    line('M-51 -17Q-37 -38 -15 -39M-7 -41H1', '#ffffffdb', 4.5)
    move(-4, 6 + pose * 3, 0, () => {
      pair(0, () => {
        p.eye(13, 0, '#4356b8', .92)
        oval(18, 10, 5, 2.2, '#ff9abb')
      })
      path('M-5 6Q0 8 5 6Q1 17 -5 6Z', '#ff80b3', ink, 1.8)
    })
  })
  for (const x of [58, 80, 102]) p.star(x, 91 + (x === 80 ? 5 : 0), 5, '#fff592')
}

// 36. The floating card precesses inside a fixed brass housing. The
// red and blue ends of the needle reverse polarity in the final phase.
function compass(p: Brush) {
  const { move, dot, shade, grad, line, path, oval, pair, pose, wing, stage } = p
  move(80, 80, 0, () => {
    if (stage) radial(p, 4, () => {
      plate(p, 'M-21 -43L-18 -67L0 -57L18 -67L21 -43Z', -67, -43, rust)
      stud(p, 0, -55, 5, sea)
    }, Math.PI / 4)
    if (stage === 2) radial(p, 4, () => {
      arc(p, 'M-9 -60L-22 -68L-29 -57L-44 -56', '#5be8ff', 3.8)
    })
    dot(0, 0, 60, shade(-60, 62, ...brass), ink, 3.5)
    dot(0, 0, 53, shade(-51, 53, ...rust), ink, 2.2)
    dot(0, 0, 48, grad(-9, -12, 66, ...sea, dark), ink, 3)
    move(0, 0, .12 * wing - .35 * pose, () => {
      radial(p, 32, i => line(i % 4 ? 'M0 -45V-41' : 'M0 -46V-36', ivory, i % 4 ? 1.6 : 3))
      radial(p, 8, i => {
        path('M-8 -11L0 -34L8 -11Z', shade(-33, -10, ...(i % 2 ? brass : snow)), ink, 1.9)
        p.wash('M0 -32L6 -12L0 -11Z', '#59418c8c')
      })
    })
    radial(p, 4, i => {
      const colors = i % 2 ? brass : i ? cobalt : lacquer
      plate(p, 'M-13 -51L0 -74L13 -51L0 -45Z', -73, -46, colors, 2.7)
      line('M0 -66V-51L-7 -53', ivory, 2.1)
      stud(p, 21, -52, 3.3, iron)
    })
    move(0, 0, .49, () => {
      radial(p, 2, i => {
        const colors = i === Number(stage === 2) ? lacquer : ice
        plate(p, 'M-10 0L0 -43L10 0Z', -42, 0, colors, 2.5)
        line('M0 -33L-4 -15', ivory, 1.9)
      })
    })
    dot(0, 0, 20, shade(-21, 19, ...brass), ink, 3)
    dot(0, 0, 15.5, dark, '#ab542d', 1.8)
    move(0, 1 + pose * 2, -.13 * wing, () => {
      path('M-15 0Q0 -20 15 0Q0 20 -15 0Z', shade(-10, 9, ...porcelain), ink, 2)
      dot(0, 0, 8, grad(-2, -4, 11, ...(stage === 2 ? ice : flame)), ink, 1.7)
      oval(0, 0, 2.6, 6, dark)
      dot(-3, -4, 2, ivory)
    })
    pair(0, () => line('M23 51L34 44M48 33L52 23', ivory, 2.2))
  })
}

// 37. Four articulated pairs of legs surround the silk-covered abdomen.
// The last pair braces the head above a hanging drop of venom.
function spider(p: Brush) {
  const { pair, move, path, shade, grad, line, oval, dot, stage, pose, wing } = p
  pair(80, () => {
    if (stage) {
      path('M0 25L53 16Q38 50 61 69L63 121L28 136L0 122Z', '#b5b4ff48', '#c3bfff', 2)
      line('M4 68L50 21M26 80L62 74M8 86L53 122M28 38Q31 58 52 48M26 97Q39 87 48 109', '#e8f3ff', 1.9)
    }
    for (const [i, x, y, a, length] of [
      [0, 44, 18, .73, 42], [1, 59, 46, .25, 45], [2, 62, 89, .15, 44], [3, 43, 116, .28, 34],
    ]) {
      p.band('M16 ' + (60 + 14 * i) + 'L' + x + ' ' + y, 10, shade(y, y + 26, ...abyss))
      move(x, y, -a + .06 * wing * (i % 2 ? 1 : -1), () => {
        path('M-8 6L-3 -6L7 -4Q13 19 0 44L-5 26Z', shade(-4, 43, ...midnight), ink, 3)
        line('M2 6L5 17L1 30', '#c383f0', 2.3)
        path('M-7 15L7 11L6 18L-5 23Z', shade(12, 21, ...rose), ink, 1.9)
      }, 1, length / 44)
      stud(p, x, y, 7, stage === 2 ? jade : violet)
    }
  })
  oval(80, 53, 38, 43, grad(67, 29, 61, ...abyss), ink, 3.3)
  pair(80, () => {
    path('M0 14L20 26L31 23L25 44L9 58L19 68L0 77Z', shade(16, 75, ...rose), ink, 2.4)
    line('M6 24L19 33L23 30M27 53L15 62', '#ffd6be', 2.1)
    if (stage === 2) {
      path('M26 75L30 46L50 30L46 57L36 73Z', shade(31, 75, ...violet), ink, 2.7)
      p.gem(39, 51, 7, rose)
    }
    path('M6 105Q34 90 29 115Q28 129 8 135Q17 128 12 117Z', shade(100, 135, ...snow), ink, 2.9)
    line('M23 114L18 126', '#63c450', 2.4)
  })
  move(80, 88 + pose * 3, .037 * wing, () => {
    path('M-37 -11L-27 -27L-14 -20L0 -28L14 -20L27 -27L37 -11L34 8L21 23L0 28L-21 23L-34 8Z',
      grad(-12, -16, 49, ...midnight), ink, 3.4)
    pair(0, () => {
      p.glare(14, 1, 1, 1.11, '#fa296b')
      for (const [x, y] of [[10, -11], [24, -16], [28, 10]]) {
        dot(x, y, 4.3, grad(x - 1, y - 2, 6, ...rose), ink, 1.7)
        dot(x - 1, y - 2, 1.4, ivory)
      }
      line('M3 15L15 11L8 19', '#de83ff', 2.2)
    })
    p.gem(0, -15, 6, violet)
  })
  path('M90 127Q102 143 91 144Q80 144 90 127Z', shade(127, 145, ...lime), ink, 1.9)
}

// 38. A hinged, iron-bound coffer. The velvet tongue curls out over
// the lip of the lower chest as the lid pulls away from its lock.
function mimic(p: Brush) {
  const { move, pair, path, shade, line, oval, box, stage, wing, pose } = p
  pair(80, () => {
    if (stage) {
      for (const [x, y, a] of [[56, 23, .7], [67, 44, -.25], [28, 16, -.6]]) {
        move(x, y + wing * 3, a, () => {
          oval(0, 0, 9, 6, shade(-6, 6, ...brass), ink, 2.4)
          line('M-4 1H4M0 -2V3', '#a44e21', 1.7)
        })
      }
    }
    if (stage === 2) {
      path('M30 73L43 29L70 13L60 39L72 44L44 74Z', shade(14, 72, ...abyss), ink, 3)
      line('M42 61L60 27L55 48L65 46', '#f498ff', 2)
    }
    plate(p, 'M19 120L48 114L60 145H31Z', 115, 145, rust)
  })
  path('M19 48H141V120H18Z', shade(50, 119, '#251631', '#541534', '#b41f4d'), ink, 3)
  oval(80, 103, 45, 19, shade(86, 122, ...rose), ink, 2.3)
  pair(80, () => {
    for (const x of [12, 38, 53]) move(x, 110, -x * .002, () => {
      path('M-9 -1L1 -20L9 1Z', shade(-19, 0, ...porcelain), ink, 2)
    })
  })
  plate(p, 'M14 98H146L138 137H22Z', 99, 138, bark, 3.5)
  line('M21 116H136M26 126H132', '#57213b', 2.6)
  box(11, 98, 138, 12, 3, shade(98, 110, ...brass), ink, 2.8)
  pair(80, () => {
    plate(p, 'M37 102H64L58 136H35Z', 103, 136, brass, 2.5)
    stud(p, 48, 124, 4, rust)
  })
  move(66, 95, wing * .085, () => {
    path('M-15 0Q-1 -19 16 -8C39 3 8 32 42 28Q19 61 -10 39Q-21 32 -15 0Z',
      shade(-10, 49, ...rose), ink, 3)
    line('M3 0Q-7 24 10 30M-8 4Q-12 17 -9 24', '#ffc3b4', 2.6)
  })
  move(80, 57 - pose * 7, wing * .033, () => {
    pair(0, () => {
      for (const x of [10, 27, 48]) move(x, 9, -.18, () => {
        path('M-10 -1L9 -2L2 23L-6 12Z', shade(-1, 22, ...porcelain), ink, 2.3)
      })
    })
    plate(p, 'M-63 1Q-66 -36 -37 -38H37Q66 -36 63 1Z', -39, 1, bark, 3.6)
    line('M-56 -19H56M-53 -10H53', '#65253e', 2.7)
    pair(0, () => {
      plate(p, 'M32 -39Q53 -41 58 -28L64 -1H44Z', -39, 0, brass, 2.5)
      stud(p, 48, -23, 4.5, rust)
      p.glare(23, -14, 1, 1.25, stage === 2 ? '#e373ff' : '#ff5a17')
    })
    box(-68, -4, 136, 15, 4, shade(-4, 11, ...brass), ink, 3)
    for (const x of [-57, -35, 35, 57]) stud(p, x, 3, 3.4, iron)
  })
}

export const bodies = { stag, tortoise, jelly, compass, spider, mimic }

export const organs = {
  antler(p) {
    p.path('M6 14L-5 5L-14 1L-14 -6L-5 -1L-8 -14L-2 -11L1 -4L7 -12L12 -10L4 2L12 9Z',
      p.shade(-13, 14, ...brass), ink, 2)
    p.line('M6 9L-2 1L-4 -7M0 2L7 -6', ivory, 1.9)
    blossom(p, -8, -7, 7.6)
  },
  garland(p) {
    p.dot(0, 0, 11, dark, ink, 7)
    p.dot(0, 0, 11, '', p.shade(-11, 11, ...lime), 4.6)
    p.pair(0, () => {
      p.leaf(10, 6, 10, .44, jade, ink)
      blossom(p, 9, -6, 6.2)
    })
    stud(p, 0, 9, 3.7, rust)
    p.path('M-8 6L-5 2Q-5 -10 0 -9Q6 -9 5 2L8 6Z', p.shade(-8, 6, ...brass), ink, 1.8)
    p.line('M-3 3H3', ivory, 1.5)
  },
  lotusHoof(p) {
    p.pair(0, () => {
      p.path('M0 13Q-1 1 15 -3Q16 10 0 13Z', p.shade(-4, 13, ...rose), ink, 1.8)
      p.path('M1 3L2 -14Q12 -12 10 0Z', p.shade(-14, 3, ...midnight), ink, 2)
      p.line('M5 -9L6 -3M6 8L11 3', ivory, 1.6)
    })
    p.gem(0, 7, 5, jade)
  },
  bombard(p) {
    p.path('M-12 2L2 -11L14 2L2 13L-10 10Z', p.shade(-10, 12, ...iron), ink, 2.1)
    p.oval(6, -6, 10.8, 7.3, p.shade(-14, 2, ...rust), ink, 2.1, .75)
    p.oval(6, -6, 7, 4.4, dark, '#ffb337', 1.5, .75)
    p.line('M-7 0L3 10', '#ffde6b', 2.6)
    stud(p, -8, 7, 6, brass)
  },
  plastron(p) {
    plate(p, 'M0 -14L14 -9L12 5L0 15L-12 5L-14 -9Z', -13, 15, iron, 2.3)
    p.path('M-8 -6L0 -10L8 -6L6 2L0 9L-6 2Z', p.shade(-10, 9, ...basalt), ink, 1.6)
    p.line('M-5 -5L0 -1L5 -5M0 -1V5', '#ff9933', 2.2)
    p.pair(0, () => stud(p, 10, -6, 2.1))
  },
  powder(p) {
    p.box(-13, -9, 26, 22, 3, p.shade(-9, 13, ...lacquer), ink, 2.1)
    p.band('M-9 -7V10M9 -7V10', 2.8, '#f4ac59')
    p.box(-14, -12, 28, 6, 2, p.shade(-12, -6, ...bark), ink, 1.8)
    fire(p, 0, 9, .43)
  },
  nerve(p) {
    lens(p, 14, abyss)
    radial(p, 5, () => {
      p.line('M0 -2L-3 -6L0 -11M-3 -6L-6 -8', '#88ffff', 1.8)
      p.dot(0, -11, 3, p.shade(-14, -8, ...jade), ink, 1.2)
    }, p.wing * .12)
    p.dot(0, 0, 5, p.grad(-2, -2, 7, ...rose), ivory, 1.4)
    p.star(0, 0, 4)
  },
  filament(p) {
    p.band('M-5 -12C-23 2 13 17 8 -1Q5 -10 -5 1Q-10 9 1 13', 3.5, p.shade(-12, 13, ...jade))
    p.line('M-5 -12Q-1 -4 10 -8', '#ffffac', 2)
    p.star(8, -7, 10, '#ffb23e')
    p.star(8, -7, 6)
    stud(p, 1, 12, 3.2, violet)
  },
  lightSac(p) {
    p.path('M-5 9Q-20 -7 -5 -14Q9 -18 13 -4Q15 7 4 10L6 14H-6Z',
      p.grad(-5, -7, 22, ...ice, '#732bb5'), ink, 2)
    p.oval(-5, -8, 4, 2, ivory, '', 0, -.63)
    p.star(2, -1, 9, '#fff272')
    p.star(2, -1, 5)
    p.band('M-4 10H4', 2.2, '#ffc94c')
  },
  needle(p) {
    lens(p, 12.5, midnight)
    p.move(0, 0, .49, () => {
      radial(p, 2, i => {
        p.path('M-6 0L0 -17L6 0Z', p.shade(-16, 0, ...(i ? ice : lacquer)), ink, 1.8)
        p.wash('M0 -14L4 -1H0Z', '#ffffffad')
      })
      stud(p, 0, 0, 4)
    })
  },
  azimuth(p) {
    plate(p, 'M-15 4Q-10 -16 14 -11L9 3Q1 1 -3 12Z', -12, 12, brass, 2)
    p.line('M-11 3L-6 5M-8 -3L-4 0M-2 -7L1 -1M5 -9L6 -5M11 -8L10 -4', dark, 2)
    p.path('M9 13L2 3L14 7Z', p.shade(3, 13, ...lacquer), ink, 1.8)
  },
  gimbal(p) {
    p.dot(0, 0, 13, dark, ink, 5.3)
    p.dot(0, 0, 13, '', p.shade(-13, 13, ...iron), 3.1)
    p.oval(0, 0, 6, 14, '', '#ffe673', 2.8, .64)
    p.oval(0, 0, 6, 14, '', '#65ecfc', 2.5, -.92)
    lens(p, 6, rust)
  },
  spinneret(p) {
    p.path('M-12 -8L0 -15L12 -8L14 4L6 13H-6L-14 4Z', p.shade(-14, 12, ...abyss), ink, 2)
    radial(p, 3, () => {
      p.dot(0, -7, 4.8, dark, '#fb8bff', 1.8)
      p.line('M0 -7Q-6 -4 0 0L3 11', snow[0], 1.7)
    })
    p.star(0, 1, 5)
  },
  venomFang(p) {
    p.path('M-12 -7Q2 -22 11 -9Q18 4 0 12Q6 2 -5 -2L-12 1Z',
      p.shade(-13, 12, ...snow), ink, 2)
    p.path('M-13 -9L-1 -14L7 -11L-4 -5L-9 0Z', p.shade(-13, -1, ...abyss), ink, 1.7)
    p.line('M8 -6Q12 0 6 5', '#62c84c', 2.2)
    p.path('M-6 2Q3 13 -6 14Q-14 14 -6 2Z', p.shade(3, 14, ...lime), ink, 1.6)
  },
  eggCluster(p) {
    lens(p, 14, abyss)
    for (const [x, y] of [[-5, -7], [6, -6], [-8, 4], [7, 5], [0, 3]]) {
      p.oval(x, y, 6, 7, p.grad(x - 3, y - 4, 11, ...violet), ink, 1.6, x * .045)
      p.dot(x - 2, y - 3, 1.9, ivory)
    }
    p.line('M-12 8L0 12L13 1M-8 12L11 7', '#ffeaff', 1.7)
  },
  padlock(p) {
    p.band('M-8 1V-6C-8 -16 8 -16 8 -6V1', 4, p.shade(-13, 0, ...iron))
    plate(p, 'M-13 -4H13V8L0 15L-13 8Z', -4, 15, brass, 2.2)
    p.dot(0, 2, 4, dark)
    p.path('M-1 2L-3 10H3L1 2Z', dark, ink, 1)
    p.pair(0, () => stud(p, 9, 2, 2, rust))
  },
  coinStack(p) {
    for (const [x, y] of [[-3, 9], [-3, 4], [3, 0], [3, -5]]) {
      p.oval(x, y, 11, 5, p.shade(y - 5, y + 5, ...brass), ink, 1.8)
      p.line('M' + (x - 7) + ' ' + y + 'l5 2', ivory, 1.7)
    }
    p.dot(-5, -6, 8.5, p.shade(-14, 3, ...brass), ink, 1.9)
    p.path('M-5 -11L0 -6L-5 -1L-10 -6Z', '#8c4031', ivory, 1.3)
  },
  chestTooth(p) {
    p.path('M-12 -7L9 -11Q13 4 -7 15Q-3 1 -12 -7Z', p.shade(-9, 15, ...porcelain), ink, 2.1)
    p.line('M4 -6L0 1L4 0L-2 8', '#ba7a64', 1.8)
    plate(p, 'M-14 -11L10 -15L13 -7L0 -3L-12 -4Z', -15, -4, brass, 1.9)
    stud(p, 0, -9, 3.5, rose)
  },
} satisfies Partial<Record<BossPartId, Illustration>>

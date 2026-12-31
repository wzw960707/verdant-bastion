import type { rushExpansion } from '../../../game/rushExpansion'
import { type Brush, type Illustration, ink, brass, midnight, snow, porcelain } from '../../festival/brush'
import { flame, ice, lime } from '../../paint'
import { ivory, dark, cobalt, rose, lens, stud, plate, radial, arc, blossom, crystal, basalt, fire, iron } from '../primitives'

// 91–100 · 星舟尽头. The moving extremities hinge around the fixed targets.
// The same narrow gold inlay and white-hot stars run through the whole fleet.
const corona = ['#fffbb2', '#ffb132', '#ff4937', '#a4205d']
const plasma = ['#f6ffff', '#64faff', '#3287ff', '#513396']

// 91. A diving hound. The solar disc clears its ears on the second pass,
// then the wake forks above the tail and curls beneath the leading paw.
function comet(p: Brush) {
  const { path, wash, line, shade, move, dot, wing, pose, stage } = p
  if (stage) move(51, 51, wing * .07, () => {
    if (stage === 2) radial(p, 12, () => {
      path('M-6 -33L0 -46L6 -33Z', shade(-46, -33, ...brass), ink, 1.9)
    })
    dot(0, 0, 37, p.grad(-10, -19, 57, ivory, '#ffdb5c', '#ff7031', '#db3150'), ink, 2.9)
    dot(0, 0, 31, '', ivory, 1.9)
  })
  if (stage === 2) {
    path('M97 78Q96 41 80 26Q98 30 104 41Q100 25 117 8Q112 31 133 39L140 75Z',
      shade(10, 70, ...plasma), ink, 2.8)
    path('M12 144Q45 148 74 121L62 138Q83 136 104 118Q88 152 53 151L59 145Q34 155 12 144Z',
      shade(126, 151, ...corona), ink, 2.4)
    line('M35 147L58 140M76 143L87 136', ivory, 2)
  }
  // The crest of the flame swings around the ion knot.
  p.pivot(118, 44, .07 * wing - .06 * pose, () => {
    path('M103 87C131 71 84 48 122 24L118 35Q138 26 141 10Q152 33 139 48L151 40Q152 76 122 92Z',
      p.sweep(114, 20, 130, 88, ...corona), ink, 3.2)
    wash('M111 81Q129 64 113 44Q137 40 142 23L132 57L145 51Q140 72 111 81Z', shade(30, 81, ivory, '#ffd950', '#ff7930'))
    line('M123 72Q136 61 131 52', ivory, 2.5)
  })
  for (const [x, y, r] of [[94, 15, 5], [145, 87, 4], [99, 36, 3]]) p.star(x, y + wing * 3, r, '#ffe064')
  path('M63 81L87 97L67 123L47 133L39 122L58 105Z', shade(81, 130, ...midnight), ink, 2.8)
  path('M97 93L120 72L132 80L129 97L150 108L147 123L131 119L106 105Z', shade(72, 119, ...midnight), ink, 3)
  line('M135 106L142 111L140 116', '#ff9e49', 2.6)
  path('M53 52Q84 68 106 64C134 57 143 84 122 107L89 107L71 117L47 99Z',
    p.grad(96, 61, 56, ...midnight), ink, 3.4)
  wash('M68 92Q84 104 106 86L110 105L89 105L71 115L61 98Z', shade(87, 115, ...porcelain))
  move(112, 96, -.07 * wing + .09 * pose, () => {
    path('M-12 -7L4 -17Q22 -9 5 10L14 25L26 25Q35 30 32 38L7 38L-12 15Q-18 5 -12 -7Z',
      shade(-15, 39, ...midnight), ink, 3)
    plate(p, 'M-7 18L9 13L18 26L3 31Z', 13, 31, flame, 2.3)
    line('M17 32L21 38M24 31L28 37', ivory, 1.9)
    line('M-10 3L2 -8L1 1', '#ffad41', 2.3)
  })
  move(69, 98, .05 * wing + .08 * pose, () => {
    path('M-13 -9Q9 -16 10 4L-6 21L-32 31L-39 42L-58 42Q-61 29 -43 23L-19 10Z',
      shade(-10, 41, ...midnight), ink, 3.1)
    path('M-40 22L-19 11L-12 27L-35 34Z', shade(11, 34, ...brass), ink, 2.6)
    line('M-31 21L-28 28M-23 17L-20 23', '#a53b48', 2)
    line('M-50 34L-52 41M-43 34L-45 40', ivory, 2)
  })
  plate(p, 'M63 58L99 68L96 91L74 109L55 101L71 83Z', 59, 106, brass)
  line('M88 72L82 90L66 102', '#8c2852', 4)
  path('M41 37L57 21L61 36L93 18L83 42L109 32L95 54L112 59L89 72L98 82L72 84L59 109L46 95Z',
    p.sweep(60, 28, 83, 87, ...corona), ink, 3.2)
  wash('M65 48L86 27L77 51L99 41L86 58L101 60L76 71L81 75L55 90Z', shade(31, 88, ivory, '#ffdf60', '#ff6a31'))
  path('M28 49L35 39L31 20L51 35L79 23L71 49L80 53L66 63L77 66L57 85L40 88L16 76L11 60L24 57Z',
    shade(23, 84, ...midnight), ink, 3.4)
  path('M55 43L73 30L64 49Z', shade(30, 49, ...corona), ink, 2)
  path('M11 61L28 55L44 65L65 59L51 75L28 78L16 71Z', shade(55, 78, ...porcelain), ink, 2.3)
  path('M20 73L55 68L43 91L27 85Z', dark, ink, 2)
  path('M24 81L46 85L57 78L46 94L29 91Z', shade(81, 94, ...porcelain), ink, 2.2)
  path('M9 61Q11 56 23 58L19 68L13 69Z', dark, ink, 2)
  line('M12 61L17 60', ivory, 1.8)
  p.glare(41, 49 - 1.8 * pose, 1, .92, '#42faff')
  line('M29 45L35 47L50 39M52 58L60 54', '#ffcd56', 2.3)
  path('M25 73L33 73L29 81Z', ivory, ink, 1.5)
}

const silk = ['#fffaff', '#c4edff', '#8f9bfa', '#554398']
const twilight = ['#edc4ff', '#ab78ee', '#5444ad', '#251d5b']

// 92. The larva loops back around its own spindle. The outer silk threads
// become the veins of two newly emerged wings, behind the breathing rings.
function nebula(p: Brush) {
  const { move, path, line, band, shade, grad, oval, dot, wing, pose, stage } = p
  if (stage) {
    move(70, 79, -.06 * wing, () => {
      oval(9, 0, 69, 47, '', ink, 5, -.64)
      oval(9, 0, 69, 47, '', '#b6faff', 2.4, -.64)
      oval(9, 0, 73, 51, '', '#b7d8ff', 1.5, -.64)
    })
    for (const [x, y, r] of [[13, 78, 5], [145, 118, 6], [74, 144, 5], [128, 22, 5]]) {
      p.star(x, y + wing * 3, r, '#fff1a9')
    }
  }
  if (stage === 2) {
    move(73, 69, .05 * wing - .04 * pose, () => {
      path('M-2 1C-22 -1 -64 -12 -63 -51Q-45 -62 -15 -33Q-21 -55 1 -62Q19 -43 4 -4Z',
        p.sweep(-54, -51, -3, -2, ...silk, '#ac6fee'), ink, 2.8)
      line('M-4 -5L-15 -32M-7 -5Q-43 -21 -57 -46M-31 -20L-30 -41M-3 -8L1 -52', '#6861ac', 2)
      oval(-44, -36, 7, 12, shade(-48, -26, ...twilight), ink, 1.7, -.72)
      p.star(-44, -36, 7)
      line('M-58 -49Q-49 -51 -39 -46M-10 -41L-4 -52', ivory, 2.1)
    })
    move(114, 88, -.07 * wing, () => {
      path('M0 4Q5 -42 34 -52Q43 -14 5 8Z', shade(-49, 5, ...silk), ink, 2.8)
      line('M3 0L29 -40M18 -21L29 -23', twilight[2], 1.9)
    })
  }
  // Spun cocoon, lit through its translucent crossing fibres.
  move(105, 60, .39 + wing * .03, () => {
    oval(0, 0, 32, 45, grad(-11, -23, 65, ...silk, '#433296'), ink, 3.3)
    p.clip('M0 -45A32 45 0 1 1 0 45A32 45 0 1 1 0 -45Z', () => {
      for (let i = -2; i <= 2; i++) move(0, i * 15, 0, () => {
        line('M-33 -16Q-2 7 33 12', '#493fa57a', 5)
        line('M-33 -17Q-2 6 33 11M-33 11Q0 7 33 -18', '#edffffd9', 2)
      })
    })
    line('M-22 -22Q-16 -38 -3 -39', ivory, 3.3)
  })
  // Each segment tucks under the one in front of it.
  for (const [x, y, r, a] of [[127, 91, 19, .58], [115, 111, 21, .88], [93, 120, 22, .24], [70, 117, 23, -.2], [52, 102, 21, -.5]]) {
    move(x, y, a + .04 * wing, () => {
      oval(0, 0, r, r + 3, grad(-8, -11, r * 1.6, ...silk), ink, 2.7)
      path('M-16 -4Q-11 23 14 13Q2 26 -10 17Q-18 10 -16 -4Z', '#51358789', '')
      line('M-11 -9Q-6 -17 3 -16', ivory, 2.4)
      dot(9, 1, 5, shade(-4, 7, ...twilight), ink, 1.6)
      dot(9, 0, 2.6, '#77fdff')
    })
  }
  for (const x of [47, 64, 83]) {
    oval(x, x === 47 ? 128 : 138, 7, 10, shade(123, 148, ...twilight), ink, 2.2, .37)
  }
  for (const [x, y, a] of [[32, 52, -.55], [57, 47, .37]]) move(x, y, a + .11 * wing, () => {
    band('M0 4Q-5 -10 0 -22', 3, '#a096fc')
    oval(0, -23, 6, 10, shade(-33, -12, ...rose), ink, 2.2)
    p.star(-1, -25, 4)
  })
  path('M17 91Q3 78 16 61L13 48L30 50Q49 31 70 48L82 43L81 59Q97 75 77 96L60 106L30 103Z',
    grad(34, 47, 64, ...silk), ink, 3.3)
  path('M19 69Q23 54 43 61Q73 50 76 74Q80 94 46 95Q10 94 19 69Z', shade(57, 95, ...twilight.slice(1), dark), ink, 2.6)
  p.pair(46, () => {
    oval(16, 75 - pose * 2, 7, 11, shade(64, 85, ivory, '#83ffff', '#4aa2ff'), dark, 2, .21)
    oval(15, 77 - pose * 2, 2.6, 6, dark)
    dot(18, 70 - pose * 2, 2.5, ivory)
    line('M21 86L25 84', '#ff9ebe', 2.3)
  })
  p.gem(45, 53, 7, rose, ink)
  line('M40 85Q45 90 50 85', '#b5eeff', 1.9)
  band('M33 101Q6 115 20 137C30 150 44 126 26 126Q17 127 24 134', 3.3, '#e2fbff', '#3b3672')
}

// 93. The forefeet hold the ground while the throat inflates. Compound eyes
// sit on raised lobes, with radio fins and then a standing wave behind them.
function pulsar(p: Brush) {
  const { pair, move, path, wash, line, shade, grad, oval, dot, wing, pose, stage } = p
  pair(80, () => {
    if (stage) {
      move(31, 47, .09 * wing, () => {
        path('M-13 -1L-9 -34L3 -20L19 -38L17 -16L34 -24L19 6Z',
          shade(-36, 0, ...twilight), ink, 2.8)
        line('M0 -6L13 -27M12 -4L24 -16', '#f7b3ff', 2.1)
      })
      line('M58 32Q71 44 62 59M65 25Q81 46 69 66', ink, 5)
      line('M58 32Q71 44 62 59M65 25Q81 46 69 66', '#77faff', 2.5)
    }
    if (stage === 2) {
      path('M3 79L4 28L13 10L21 38L36 23L51 67L70 80L53 114L27 135Z',
        shade(12, 133, '#ffe9b0', '#fd69c2', '#8943df', '#372561'), ink, 2.8)
      arc(p, 'M9 31L12 19L20 44L34 34L46 64L71 70', '#f66fc4', 3)
    }
    move(48, 95, .045 * wing, () => {
      oval(0, 0, 24, 35, grad(1, -18, 53, ...twilight), ink, 3.3, .27)
      path('M-16 -18Q5 -43 20 -18Q8 -25 2 -8L-5 10Z', shade(-29, 6, ...plasma), ink, 2.2)
      dot(12, -9, 4.6, '#ff98b5', ink, 1.8)
      dot(14, 1, 2.6, '#ffc672')
      line('M13 15L-6 29', '#ae80fb', 2.7)
    })
  })
  oval(80, 97, 51, 41, shade(55, 137, ...twilight), ink, 3.3)
  pair(80, () => {
    path('M28 77Q49 79 48 109L58 126L37 129Q21 99 28 77Z', shade(78, 126, ...twilight), ink, 2.8)
    path('M32 112L48 107L68 129L49 139L26 142Z', shade(106, 142, ...plasma), ink, 2.6)
    for (const [x, y] of [[25, 141], [48, 144], [66, 134]]) {
      p.band(`M42 118L${x} ${y}`, 6, '#9472f7')
      dot(x, y, 7.6, grad(x - 2, y - 3, 11, ...rose), ink, 2.2)
      dot(x - 2, y - 3, 2.2, ivory)
    }
  })
  const breath = 1 + wing * .035 + pose * .067 + stage * .055
  move(80, 102, 0, () => {
    oval(0, 0, 32, 33, grad(-9, -12, 47, ivory, '#fda6da', '#c24fe0', '#6948c5'), ink, 3)
    oval(0, 0, 26, 28, '', '#ffe9fe', 1.8)
    pair(0, () => {
      line('M18 -13Q28 0 17 14M9 22L16 18', '#5e3286', 2)
      line('M20 -3L27 -3M20 4L26 4', '#ffffbb', 2.4)
    })
  }, breath)
  path('M25 65Q32 41 48 36L80 42L112 36Q132 41 135 65Q131 90 80 88Q28 91 25 65Z',
    grad(65, 38, 72, ...twilight), ink, 3.2)
  path('M25 65Q45 76 80 69Q115 76 135 65Q122 92 80 86Q38 92 25 65Z', shade(66, 87, ...silk), ink, 2.4)
  pair(80, () => {
    dot(31, 43, 24, grad(25, 30, 38, ...twilight), ink, 3.2)
    dot(31, 43, 18, shade(25, 61, ...plasma), ink, 2.7)
    dot(31, 43, 13, grad(28, 37, 20, ...rose), dark, 2)
    oval(31, 43, 10, 4 + 1.3 * pose, dark)
    dot(26, 37, 4, ivory)
    dot(37, 48, 1.9, ivory)
    line('M10 33Q17 18 31 19', '#ffe3fb', 2.7)
    oval(6, 61, 2.1, 3.4, dark, '', 0, -.42)
    wash('M12 76Q27 79 43 72Q36 83 12 76Z', '#9674ba')
  })
  p.star(80, 49, 9, '#89fbff', wing * .14)
  line('M33 66Q57 79 80 71Q103 79 127 66', dark, 3.2)
  if (stage === 2) {
    arc(p, 'M12 111L21 100L28 107L32 98M128 98L132 107L139 100L148 111', '#50f5ff', 3)
    p.star(80, 142, 8 + wing, '#ffbcfa')
  }
}

const malachite = ['#ecffbc', '#58ebb1', '#118e82', '#104166']

// 94. A hanging conservatory. The growing plant is behind the curved glass,
// but the runners break out of the hull and bloom above the spray nozzles.
function greenhouse(p: Brush) {
  const { pair, move, path, line, shade, grad, oval, band, wing, stage, pose } = p
  pair(80, () => {
    if (stage) {
      move(42, 78, .04 * wing, () => {
        p.leaf(0, 0, 46, .47 + pose * .05, lime, ink)
        p.leaf(-2, 7, 36, .94, malachite, ink)
        band('M-3 2Q-14 -30 7 -42Q22 -53 20 -32Q16 -24 10 -32', 4, '#77dc65')
        if (stage === 2) blossom(p, 13, -41, 15, rose)
      })
      path('M31 112Q69 108 68 137Q51 125 38 136Z', shade(110, 136, ...malachite), ink, 2.6)
      line('M42 120Q54 119 63 129', '#edffa2', 2.1)
    }
    if (stage === 2) {
      for (const [x, y] of [[66, 99], [53, 107], [70, 116]]) {
        move(x, y + wing * 4, .14, () => {
          path('M0 -8Q9 5 0 6Q-9 5 0 -8Z', shade(-7, 6, ...ice), ink, 1.6)
          p.dot(-1, 1, 1.7, ivory)
        })
      }
    }
    move(25, 127, -.09 * wing, () => {
      path('M-8 1L-7 17L6 9L8 -2Z', shade(0, 17, ...plasma), ink, 2.2)
      plate(p, 'M-11 -9L11 -12L9 5H-9Z', -12, 5, brass, 2.4)
    })
  })
  plate(p, 'M51 118L80 111L109 118L92 140L80 151L68 140Z', 115, 150, malachite)
  p.gem(80, 140, 6, brass, ink)
  const dome = 'M28 89Q28 34 80 20Q132 34 132 89Q85 112 28 89Z'
  path(dome, grad(64, 43, 75, '#ffffde', '#afffe5', '#4dcdcc', '#19748c', '#143154'), ink, 3.5)
  p.clip(dome, () => {
    pair(80, () => {
      line('M2 22Q37 45 30 96M16 30Q53 58 46 97', '#197a8b', 3)
      line('M0 32Q22 31 46 46M1 55Q32 49 54 63', '#fffed290', 2)
      for (const [x, y, r] of [[33, 61, 3], [23, 46, 4], [26, 71, 2]]) p.star(x, y + wing * 2, r)
      p.leaf(2, 99, 44, .92 + wing * .06, malachite, ink)
      p.leaf(13, 93, 33, .39 - wing * .05, lime, ink)
      p.leaf(19, 103, 31, 1.12, lime, ink)
    })
    band('M80 99Q70 83 80 66', 5, '#67da4c')
    move(80, 69, .08 * wing, () => {
      if (stage) {
        radial(p, 7, () => {
          path('M0 0Q-16 -14 0 -24Q16 -14 0 0Z', shade(-24, -2, ...rose), ink, 1.9)
          line('M0 -10V-17', '#ffcf77', 1.6)
        }, pose * .15)
      } else {
        path('M0 14Q-28 -3 -5 -20L0 -12L6 -19Q26 -2 0 14Z', shade(-18, 14, ...rose), ink, 2.5)
        line('M-10 -8L1 5L10 -7', ivory, 2)
      }
      p.dot(0, 0, 10, grad(-3, -3, 14, ...brass), ink, 2.4)
      p.star(0, 0, 8, ivory, -.18 * wing)
    }, stage === 2 ? 1.14 : 1)
    p.wash('M28 68L54 27L76 21L32 90ZM39 90L82 22L88 23L46 89Z', '#ffffff48')
  })
  pair(80, () => {
    band('M10 25Q41 49 38 89', 4, shade(25, 91, ...brass))
    line('M25 40Q35 49 36 62', ivory, 1.8)
  })
  plate(p, 'M55 32Q66 21 73 20L80 9L87 20Q98 23 105 32L92 38H66Z', 10, 37, brass, 2.6)
  plate(p, 'M19 85Q80 103 141 85L123 120Q80 146 37 120Z', 86, 134, malachite, 3.4)
  line('M34 105Q80 129 126 105M43 118Q80 136 117 118', '#ffd66b', 2.8)
  plate(p, 'M15 79Q80 96 145 79L137 96Q80 110 23 96Z', 80, 102, brass, 2.9)
  pair(80, () => {
    oval(43, 84, 17, 14, shade(69, 97, ...malachite), ink, 2.5)
    line('M35 80L43 76L51 80M35 88L43 84L51 88', ivory, 2)
    stud(p, 21, 96, 3.7, malachite)
    stud(p, 26, 110, 11, brass)
    p.dot(26, 110, 7.2, grad(23, 108, 10, ...malachite), ink, 1.9)
    p.star(26, 110, 5)
  })
  plate(p, 'M67 94L80 89L93 94L89 116L80 125L71 116Z', 90, 125, brass, 2.4)
  p.gem(80, 105, 8, lime, ink)
}

const packIce = ['#fffffa', '#afffff', '#43cdf8', '#4964c4']

// 95. Three-quarter view looking down the keel, with the stern high at
// the right. The main sail fills with aurora and the ice under the bow splits.
function glacier(p: Brush) {
  const { path, wash, line, shade, sweep, move, oval, band, wing, pose, stage } = p
  if (stage) {
    move(64, 78, -.025 * wing, () => {
      path('M0 3Q-40 -4 -49 -30Q-31 -30 -8 -60L-11 -33L8 -47Z',
        sweep(-47, -39, -3, 4, ...packIce), ink, 2.8)
      line('M-44 -29L-12 -22L-13 -47M-12 -22L-1 -7', '#fffdec', 2)
    })
    crystal(p, 122, 89, .59 + wing * .04, 50, packIce)
    crystal(p, 123, 93, .98, 32, silk)
  }
  if (stage === 2) {
    for (const [x, y, a, h] of [[57, 118, 3.54, 35], [85, 112, 3.12, 41], [105, 106, 2.95, 33], [121, 93, 2.74, 38]]) {
      crystal(p, x, y, a, h, packIce)
    }
    path('M11 126Q36 139 61 123L109 109Q141 103 150 80Q157 119 116 124L126 113Q89 143 46 140L53 135Q28 142 11 126Z',
      shade(89, 136, ...plasma), ink, 2.7)
    line('M26 132L42 131M77 133Q96 128 111 119M134 111L144 101', ivory, 2)
  }
  // A recessed turbine and two vanes keep the stasis ring on the far rail.
  path('M98 60L118 22L128 31L140 26L136 54L123 83L104 76Z', shade(24, 83, ...cobalt), ink, 3)
  line('M121 32L130 44L125 67', '#6efaee', 2.6)
  oval(118, 47, 18, 20, shade(27, 67, ...brass), ink, 2.8, .38)
  oval(118, 47, 15, 17, dark, ink, 2, .38)
  band('M66 90L81 12', 4.5, '#edcf98')
  p.gem(81, 16, 6.5, packIce, ink)
  path('M82 20L99 40L107 64L75 79Z', sweep(76, 25, 99, 68, ...packIce), ink, 2.6)
  line('M84 33L91 56L80 67', ivory, 1.8)
  p.pivot(74, 74, .035 * wing - .046 * pose, () => {
    path('M78 16Q49 48 26 55Q39 81 77 80L69 58Z', sweep(36, 35, 71, 76, ...packIce), ink, 3.2)
    wash('M76 22L47 57L65 76L67 57Z', '#f6feff8c')
    path('M27 55L47 57L77 19L69 58L76 79L47 57Z', '', '#3765ae', 1.7)
    line('M39 55L52 47M49 64L63 72', ivory, 2.4)
    if (stage) {
      line('M38 57L53 54L68 38M46 63L62 65', '#fff290', 2.5)
      p.star(55, 53, 8, ivory, wing * .12)
    }
  })
  plate(p, 'M15 91L35 77L123 61L144 68L125 95L96 117L45 132L19 117Z', 63, 131, cobalt, 3.4)
  path('M22 93L55 99L134 74L125 89L88 109L49 119Z', sweep(28, 91, 121, 106, ...midnight), ink, 2.4)
  for (let i = 0; i < 6; i++) move(55 + 12 * i, 108 - i * 4.7, -.38, () => {
    p.box(-4, -5, 8, 10, 2, shade(-5, 5, ...brass), ink, 1.8)
    line('M-2 -3H2', ivory, 1.5)
  })
  plate(p, 'M17 86L54 90L142 63L137 76L53 102L19 97Z', 67, 99, snow, 2.7)
  line('M62 94L127 74', '#437abe', 2)
  path('M12 72L45 87L53 112L34 131L27 117L8 123L16 99Z', sweep(14, 82, 44, 126, ...packIce), ink, 3.1)
  wash('M15 79L28 91L24 109L12 119L18 99Z', '#ffffffba')
  line('M16 80L31 99L44 90M35 121L43 112', ivory, 2.1)
  move(79, 78, -.27, () => {
    plate(p, 'M-21 -8L-12 -20H12L21 -7L17 15L0 21L-18 15Z', -20, 21, brass, 2.4)
    oval(0, 0, 17, 18, dark, ink, 2)
  })
  for (const [x, y] of [[34, 69], [55, 123], [106, 65], [129, 92]]) p.star(x, y + wing * 1.7, 5, '#dfffff')
}

const gamma = ['#fff2e0', '#ff95ea', '#c642da', '#5d2da2']
const space = ['#655fa9', '#35316d', '#241b4c', '#11122c']

// 96. The accretion disc passes behind the polar jets, then in front of
// the lower lid. The aperture and the two nozzles have a common axis.
function quasar(p: Brush) {
  const { move, path, wash, line, grad, shade, oval, wing, stage, pose } = p
  move(79, 76, .07, () => {
    if (stage) {
      p.pair(0, () => {
        move(25, 0, .065 * wing, () => {
          path('M-3 21Q31 9 43 -39L23 -25L27 -53L7 -34L2 -46L-8 -6Z', shade(-52, 15, ...gamma), ink, 3)
          line('M6 -17L20 -39L17 -14L35 -28', ivory, 2)
          path('M-9 10L43 4L33 26L23 20L29 45L2 36L-15 14Z', shade(3, 44, ...twilight), ink, 2.8)
          line('M7 24L20 35L16 15', '#fe9afa', 2.4)
        })
      })
    }
    if (stage === 2) {
      radial(p, 8, i => {
        if (i % 2) {
          path('M-11 -40L-6 -59L0 -78L7 -58L12 -38Z', shade(-76, -38, ...brass), ink, 2.7)
          line('M0 -70V-50', ivory, 2.2)
        }
      })
    }
    oval(0, 1, 72, 24, '', dark, 12, -.27)
    oval(0, 1, 72, 24, '', p.sweep(-67, 0, 64, 5, ...gamma, ...plasma), 7.5, -.27)
    oval(0, 1, 72, 24, '', '#fff9da', 1.9, -.27)
    for (const side of [-1, 1]) move(0, -2, 0, () => {
      path('M-20 -26L-5 -39L-16 -60L-4 -56L1 -67L7 -54L20 -60L6 -38L21 -27Z',
        shade(-67, -26, ...plasma), ink, 2.7)
      wash('M-5 -27L0 -60L6 -27Z', ivory)
      if (stage === 2) {
        arc(p, 'M-22 -34L-35 -50L-25 -49L-28 -62M22 -34L36 -51L24 -48L29 -62', '#f998ff', 2.7)
      }
    }, 1 + stage * .19 + .07 * pose, side)
  })
  path('M25 73L41 54L32 33L57 44L66 23L83 38L103 18L125 25L117 44L138 36L126 59L138 74L109 108L82 123L46 110Z',
    grad(63, 53, 78, ...space), ink, 3.4)
  for (const [x, y, r] of [[54, 48, 4], [94, 43, 5], [109, 92, 5], [61, 100, 4], [122, 52, 3]]) {
    p.star(x, y + wing * 1.5, r, '#ffe995')
  }
  const eye = 'M22 72Q79 14 137 72Q82 132 22 72Z'
  path(eye, shade(44, 104, ...silk), ink, 3.4)
  p.clip(eye, () => {
    p.dot(79, 72, 30 + pose * 2, grad(72, 61, 42, ...gamma, '#3b277c'), ink, 2.7)
    move(79, 72, wing * .17, () => {
      radial(p, 16, i => line(i % 2 ? 'M0 -27V-23' : 'M0 -27L2 -19', '#ffdf8a', 1.7))
      oval(0, 0, 18, 24, dark, '#ffde7a', 1.9)
    })
    wash('M21 74Q79 17 140 74Q79 36 21 81Z', '#31195d76')
    oval(59, 55, 10, 4.5, '#fffefa', '', 0, -.5)
    p.dot(103, 82, 3.5, ivory)
  })
  plate(p, 'M23 72L14 49L37 56Q77 20 121 55L145 48L136 71Q83 19 23 72Z', 36, 71, brass, 2.6)
  line('M40 58Q79 28 117 56', '#fffcd4', 1.8)
  path('M10 90Q37 135 145 69Q114 109 47 117Q17 119 10 90Z',
    p.sweep(28, 103, 134, 82, ...gamma, '#61fafa'), ink, 2.8)
  line('M18 102Q48 132 135 80', ivory, 2.1)
  p.star(61, 111, 7 + wing)
  p.star(122, 91, 5)
  if (stage === 2) {
    for (const x of [36, 122]) move(x, 124 + wing * 3, x === 36 ? .42 : -.42, () => {
      path('M-17 0Q-2 -22 17 0Q1 18 -17 0Z', shade(-10, 9, ...brass), ink, 2.5)
      lens(p, 7, gamma)
      oval(0, 0, 2.3, 5, dark)
    })
  }
}

const magma = ['#fff57c', '#ff9823', '#f53624', '#ac1240', '#61153d']

// 97. A slab of slag with the light coming from *under* its fractured crust.
function slag(p: Brush, x: number, y: number, angle: number, size: number) {
  p.move(x, y, angle, () => {
    p.path('M-10 -2L-4 -9L7 -7L10 3L3 9L-7 6Z', p.shade(-9, 9, ...basalt), ink, 2.3)
    p.wash('M-10 -2L0 2L3 9L-7 6Z', '#ed4726')
    p.line('M-7 -2L-3 -6L4 -5', '#ffcb89', 1.8)
  }, size)
}

// The little sun swells inside an incomplete shell. The iron belt is drawn
// in two passes so the closest fragments cross the lower face of the star.
function redDwarf(p: Brush) {
  const { move, path, line, shade, grad, dot, oval, wing, pose, stage } = p
  move(79, 81, -.04 * wing, () => {
    if (stage) radial(p, 9, i => {
      move(0, -41, (i % 2 ? .18 : -.08) + .09 * wing, () => {
        path('M-18 0Q-26 -15 -10 -25L-11 -14L2 -32Q0 -16 16 -15L22 -22L16 4Z',
          shade(-31, 4, ...magma), ink, 2.6)
        p.wash('M-11 2L-4 -16L0 -10L6 -15L12 -1Z', '#ffe260')
      }, stage === 2 ? 1 : .74)
    }, .23)
    if (stage === 2) {
      radial(p, 6, () => {
        arc(p, 'M-20 -48C-32 -74 16 -84 10 -53', '#ff6732', 6)
        line('M-14 -60Q-14 -68 -5 -68', ivory, 1.9)
      }, -.32)
    }
  })
  oval(80, 86, 73, 20, '', ink, 7, .31)
  oval(80, 86, 73, 20, '', '#ffae5e', 2, .31)
  for (const [x, y, r] of [[15, 54, .69], [27, 44, .48], [143, 85, .8], [136, 65, .42]]) {
    slag(p, x, y + wing * 2, x * .14 + .17 * wing, r)
  }
  p.band('M76 52C63 1 128 -2 119 40Q116 54 103 55', 10, shade(10, 50, ...magma))
  line('M76 49C65 4 126 4 116 40', '#fffba1', 3)
  const radius = 53 + pose * 2
  dot(79, 82, radius, grad(64, 60, 72, ...magma), ink, 3.6)
  dot(79, 82, radius - 4, '', '#ffb737', 2.4)
  path('M32 69L35 49L53 36L76 27L70 44L80 52L72 65L52 57Z', shade(29, 70, ...basalt), ink, 2.8)
  path('M80 31L101 34L124 54L132 76L113 66L106 56L90 60L85 49L92 45Z', shade(29, 75, ...basalt), ink, 2.8)
  path('M33 80L44 89L55 90L69 103L86 98L104 101L128 78L121 111L99 133L65 136L40 115Z',
    shade(80, 136, ...basalt), ink, 3.2)
  line('M65 38L62 47L68 52M99 43L108 47L113 56M68 127L74 120L68 112L86 116', '#ff8948', 2.5)
  p.pair(79, () => {
    path('M3 71L22 64L40 60L31 82L15 85Z', dark, ink, 2.3)
    path('M9 73L34 66L27 79L17 80Z', shade(67, 80, ivory, '#ffef53', '#ff8026'), ink, 1.6)
    oval(21, 74, 2.5, 5 + pose, dark)
    line('M7 68L27 59L38 62', '#ffdb4b', 2.2)
  })
  move(79, 98, 0, () => {
    path('M-27 -8L-12 -4L-5 -9L3 -4L14 -9L24 -5L31 -12L24 2L9 12L-10 11L-21 3Z',
      shade(-10, 11, '#a71930', '#ff801c', '#fff377'), ink, 2.9)
    line('M-18 -1L-9 5L-3 1L4 6L13 1L16 3L22 -2', ivory, 2.5)
  }, 1, 1 + .25 * pose + .14 * stage)
  if (stage) {
    arc(p, 'M78 31L74 45L83 51L77 63L79 70M121 57L112 51L102 52L98 47', '#ff8527', 3.1)
    if (stage === 2) {
      fire(p, 56, 47, .93, -.26)
      fire(p, 130, 87, .74, .48)
      p.spark(80, 55, 10 + wing, '#ff7e24')
    }
  }
  line('M10 62Q17 121 145 117', ink, 6)
  line('M10 62Q17 121 145 117', '#ffae6c', 2.3)
  for (const [x, y, r] of [[17, 81, .69], [26, 95, 1.02], [43, 103, .64], [59, 110, .83], [76, 114, .48], [97, 116, .77], [133, 116, .94], [146, 108, .46]]) {
    slag(p, x, y + 1.4 * wing, y * .21 + .15 * wing, r)
  }
}

const vellum = ['#ffffff', '#fff9d9', '#edcfaa', '#bd8891']

// 98. The circular reading room rests on a stack of giant folios. Pages
// unfold on either side of the clock tower; the two quills write in mid-air.
function archive(p: Brush) {
  const { move, pair, path, shade, line, box, oval, band, wing, pose, stage } = p
  pair(80, side => {
    if (stage) {
      move(23, 99, -.055 * wing, () => {
        path('M0 1L5 -53Q34 -57 47 -72L42 -18L21 -2Z', shade(-69, -2, ...cobalt), ink, 2.8)
        path('M4 -3L6 -55Q23 -69 41 -70L38 -23Q18 -23 4 -3Z', shade(-70, -10, ...vellum), ink, 2.2)
        path('M5 -5L8 -56Q13 -71 33 -76L31 -28Q17 -22 5 -5Z', shade(-74, -5, ...snow), ink, 2)
        line('M16 -55L27 -64M15 -48L25 -56M14 -41L25 -49M16 -36L21 -39', cobalt[2], 1.8)
      })
    }
    if (stage === 2) {
      move(47, 88 + 3 * wing * side, .06 + .05 * wing, () => {
        path('M-5 13L-3 -27Q-2 -58 17 -72L20 -41L15 -35L19 -35L12 -13Z',
          shade(-71, 13, ...packIce), ink, 2.7)
        line('M-6 17L14 -57M0 -11L10 -17M5 -29L13 -34', ivory, 2)
        p.star(-6, 14, 7, '#ffe982')
      })
    }
    // Smaller side stacks and their scroll cradles.
    box(30, 66, 21, 53, 5, p.sweep(30, 0, 52, 0, ...silk), ink, 2.6)
    plate(p, 'M25 75L42 43L56 75Z', 43, 75, cobalt, 2.4)
    line('M42 51L43 70', '#fff295', 2.1)
    stud(p, 42, 49, 4, brass)
    for (const y of [73, 109]) box(27, y, 28, 8, 3, shade(y, y + 8, ...brass), ink, 2)
    oval(38, 94, 11, 15, shade(79, 109, ...space), ink, 2.1)
    line('M33 92L38 84L43 92M33 97L38 90L43 97M38 100V104', '#87faff', 1.9)
  })
  for (const [x, y, a, pal] of [[80, 136, -.04, cobalt], [77, 120, .055, space], [80, 105, -.035, twilight]] as const) {
    move(x, y, a, () => {
      box(-60, -10, 120, 20, 5, shade(-10, 10, ...pal), ink, 2.7)
      box(-51, -6, 102, 12, 2, shade(-6, 6, ...vellum), ink, 1.6)
      line('M-45 0H-14M-38 3H-25M11 0H43', '#b5786e', 1.5)
      for (const u of [-54, 48]) box(u, -9, 7, 18, 1.8, shade(-9, 9, ...brass), ink, 1.5)
    })
  }
  plate(p, 'M49 104L55 47L80 26L105 47L111 104L80 113Z', 38, 110, iron)
  path('M58 99L62 56H98L103 99L80 107Z', shade(56, 106, ...space), ink, 2.4)
  for (const y of [68, 83]) {
    for (let i = 0; i < 7; i++) {
      const x = 64 + i * 4.6
      const pal = [silk, rose, brass, packIce][(i + y) % 4]
      box(x, y + i % 3, 4.5, 12 - i % 3, 1, shade(y, y + 12, ...pal), ink, 1.1)
      line(`M${x + 1} ${y + 8}h2`, ivory, 1)
    }
    line(`M61 ${y + 13}h38`, brass[1], 2.2)
  }
  plate(p, 'M40 54L59 39L80 10L101 39L120 54L105 64H55Z', 11, 62, cobalt)
  pair(80, () => {
    line('M0 17L15 46L31 53M4 25L8 47', '#c9fbff', 2)
    band('M24 59L29 103L8 109', 4.4, shade(59, 110, ...brass))
  })
  plate(p, 'M40 52Q80 62 120 52L114 63Q80 71 46 63Z', 53, 66, brass, 2.4)
  p.dot(80, 43, 20, shade(23, 63, ...brass), ink, 2.7)
  p.dot(80, 43, 16, dark, ink, 1.8)
  p.gem(80, 15, 5.8, packIce, ink)
  // A flying book sits open on the lectern; the clasp hangs to its right.
  move(72, 114, .04 * wing, () => {
    pair(0, () => {
      path('M0 -8Q11 -19 25 -16L23 8Q14 7 0 14Z', shade(-16, 13, ...vellum), ink, 2)
      line('M5 -6L17 -10M6 -1L19 -5M5 4L13 2', cobalt[2], 1.7)
    })
    line('M0 -6V10', '#915585', 2.3)
  }, 1, 1 + .12 * pose)
  for (let i = 0; i < 6; i++) oval(128 - i * 5.5, 101 + i * 3.5, 5, 3.6, shade(98 + 3 * i, 107 + 3 * i, ...brass), ink, 1.5, i % 2 ? -.7 : .5)
  path('M61 124L73 127L71 148L65 143L58 149Z', shade(125, 147, ...rose), ink, 2)
  line('M63 134L70 135', '#fff29d', 1.8)
}

const tide = ['#f1fff9', '#4dfff8', '#00b5d9', '#2251aa', '#262264']

// 99. A second, much smaller sea is visible through the arch. The broken
// reflection leads from its moon down the steps to the foreground breakers.
function starGate(p: Brush) {
  const { pair, move, path, shade, grad, line, wash, oval, dot, stage, wing, pose } = p
  if (stage) pair(80, side => {
    move(39, 90, .045 * wing * side, () => {
      path('M-13 19Q-4 -24 16 -42Q11 -34 14 -29Q28 -35 21 -62Q45 -42 22 -9L31 -14L18 24Z',
        shade(-60, 16, ...tide), ink, 2.9)
      wash('M-2 6Q28 -20 26 -42Q35 -21 8 2L15 -1L-5 17Z', '#83ffff')
      line('M23 -54Q37 -34 17 -17', ivory, 2.3)
    })
    if (stage === 2) {
      path('M20 65L41 11L46 36L62 22L56 50L35 82Z', shade(12, 72, ...brass), ink, 3)
      line('M30 58L40 28L42 48L54 35', ivory, 2.1)
      for (const [x, y, r] of [[67, 25, 4.1], [52, 13, 3.1], [71, 87, 3.3]]) {
        dot(x, y + wing * 3, r, grad(x - 1, y - 2, r * 2, ...tide), ink, 1.6)
      }
    }
  })
  oval(80, 132, 63, 16, shade(116, 148, ...tide), ink, 3.1)
  oval(80, 133, 53, 10, '', '#92ffff', 2)
  const arch = 'M29 125V75Q29 34 80 13Q131 34 131 75V125Z'
  path(arch, p.sweep(31, 30, 126, 122, ...brass), ink, 3.4)
  path('M35 126V77Q35 39 80 21Q125 39 125 77V126Z', shade(19, 120, ...cobalt), ink, 2.6)
  const portal = 'M50 124V78Q50 51 80 37Q110 51 110 78V124Z'
  path(portal, grad(78, 99, 61, '#40f9f9', '#326dca', '#1a2065', '#131026'), ink, 3)
  p.clip(portal, () => {
    for (const [x, y, r] of [[57, 81, 3], [62, 67, 3.5], [92, 56, 3], [100, 81, 4.5], [84, 85, 2.5]]) {
      p.star(x, y + 2 * wing, r, '#d8ffff')
    }
    move(78, 69 - 3 * stage + 2 * wing, -.15, () => {
      p.glow(0, 0, 26, '#80faff9f')
      path('M4 -13C-9 -9 -5 12 11 6A13 13 0 1 1 4 -13Z', shade(-13, 12, ...vellum), '#765686', 1.5)
      p.star(6, -4, 5 + pose, '#ffe386')
    })
    wash('M49 77L64 90L71 85L78 96L93 82L100 88L112 71V98H49Z', shade(77, 97, '#111841', '#355ba9'))
    wash('M48 95H112V126H48Z', shade(94, 123, ...tide))
    line('M52 95H107M72 100H85M68 105H90M76 110H84', ivory, 2.1)
    if (stage === 2) {
      path('M40 96Q63 89 53 71Q69 75 67 85L72 81Q75 94 53 103ZM120 78Q103 84 95 69Q89 88 110 98Z',
        shade(71, 103, ...tide), ink, 2)
      line('M55 97L64 90M97 79L104 86', ivory, 1.9)
    }
  })
  pair(80, () => {
    line('M5 28Q38 46 38 72V114', '#68ffff', 3)
    line('M2 36Q29 51 30 75V110', '#ffea89', 2.4)
    for (const [x, y] of [[28, 46], [36, 60], [38, 79], [38, 97]]) stud(p, x, y, 4, brass)
    plate(p, 'M27 84L42 74L51 82L46 121L30 127Z', 75, 123, cobalt, 2.6)
    line('M32 90L42 82L38 113', '#4ef3fa', 2.3)
  })
  plate(p, 'M58 37L80 10L102 37L93 49L80 40L67 49Z', 11, 47, brass, 2.7)
  p.gem(77, 29, 7.3, tide, ink)
  for (let i = 0; i < 3; i++) move(80, 115 + i * 9, 0, () => {
    const w = 23 + i * 6
    p.box(-w, -4, 2 * w, 10, 2, shade(-4, 6, ...snow, ...cobalt), ink, 2.2)
    line('M-14 -1H8', ivory, 1.7)
  })
  pair(80, () => {
    move(42, 116, .032 * wing, () => {
      path('M-26 12C-4 10 -17 -17 -34 -13Q-31 -30 -12 -22Q3 -18 4 3Q20 -5 10 -22Q28 -17 27 2Q23 22 -10 26Q-25 25 -33 18Z',
        shade(-24, 25, ...tide), ink, 3)
      wash('M-31 -14Q-25 -25 -14 -19L-8 -14L-12 -10Q-21 -18 -31 -14ZM12 -18Q25 -10 22 2L17 -2L14 2L10 -2Q18 -7 12 -18Z', ivory)
      line('M-23 17Q7 17 -4 -6M-5 19Q11 16 15 9', '#adffff', 2.5)
    })
  })
  if (stage === 2) {
    path('M17 139Q47 151 75 139L63 147Q99 139 143 137Q117 151 83 153L91 147Q40 160 17 139Z',
      shade(137, 154, ...tide), ink, 2.4)
    line('M46 149L58 146M103 146L121 143', ivory, 2)
  }
}

const husk = ['#fcffa1', '#93df48', '#188665', '#183452']

// 100. The two halves of a germinating seed shelter a tiny night sky.
// The roots cross the near rim of the orbit, while the crown grows behind it.
function worldSeed(p: Brush) {
  const { pair, move, path, line, dot, oval, grad, shade, band, wing, pose, stage } = p
  if (stage) {
    move(80, 80, wing * .04, () => {
      if (stage === 2) radial(p, 16, i => {
        if (i % 2) {
          path('M-6 -58L0 -76L6 -58Z', shade(-75, -58, ...brass), ink, 2)
        } else p.star(0, -69, 6, '#fff498')
      })
      dot(0, 0, 63, grad(0, 5, 63, ...space, '#428bad'), ink, 3)
      dot(0, 0, 59, '', '#ffe78a', 2)
    })
    pair(80, () => {
      band('M19 78C63 72 34 44 59 36', 6, shade(36, 78, ...husk))
      p.leaf(46, 57, 30, .95 + wing * .07, lime, ink)
      p.leaf(48, 43, 30, .24 + wing * .08, malachite, ink)
      if (stage === 2) blossom(p, 57, 37, 11, brass)
    })
  }
  oval(80, 87, 73, 25, '', ink, 7, -.28)
  oval(80, 87, 73, 25, '', '#ffda63', 2.6, -.28)
  pair(80, side => {
    move(0, 47, wing * .045 * side, () => {
      path('M0 2Q10 -35 43 -35Q42 -7 14 0Z', shade(-35, 1, ...lime), ink, 3)
      line('M5 -2L36 -29M15 -11L28 -12M24 -20L24 -27', ivory, 2)
    })
    move(21, 104, .055 * wing * side, () => {
      path('M-9 2Q29 -13 46 11Q26 4 35 21L46 31Q22 31 16 12Q7 21 19 36Q-7 31 -9 2Z',
        shade(-1, 37, ...malachite), ink, 3)
      line('M-1 4Q19 -1 29 19M10 8Q3 13 9 24', '#c2ff91', 2.4)
    })
  })
  path('M80 31C129 56 150 107 91 133Q80 143 69 133C10 107 31 56 80 31Z',
    grad(72, 76, 55, '#9eebff', '#3978bd', '#31306d', dark), ink, 3.6)
  for (const [x, y, r] of [[67, 62, 4], [96, 66, 3], [55, 91, 5], [77, 114, 4]]) {
    p.star(x, y + 2 * wing, r, ivory)
  }
  move(79, 85, -.45, () => {
    const r = 19 + 2 * pose
    dot(0, 0, r, grad(-6, -7, 24, ...tide), dark, 2.3)
    path('M-15 -6Q-9 -19 4 -14L2 -8L8 -6L5 1L-3 0L-8 7L-12 2Z', shade(-15, 7, ...lime), ink, 1.6)
    oval(0, 0, 29, 8, '', '#fdf5a7', 2)
  })
  pair(80, () => {
    plate(p, 'M0 137Q44 118 35 80L27 57L44 66L43 49Q72 75 53 106Q44 125 0 137Z', 50, 137, husk)
    line('M10 132Q56 111 48 67M46 95L39 83M44 101L54 91', '#e4ff76', 2.5)
    path('M0 125L21 111L20 125Q36 128 28 148L17 137L0 151Z', shade(113, 148, ...husk), ink, 2.6)
    line('M0 130L17 128L24 139', '#c4ff89', 2)
  })
  band('M10 104Q20 140 130 81Q152 68 149 64', 3.4, '#ffde65')
  stud(p, 22, 115, 6, plasma)
  stud(p, 136, 77, 5, brass)
  p.gem(80, 132, 9, brass, ink)
}

export const bodies = {
  comet, nebula, pulsar, greenhouse, glacier, quasar, redDwarf, archive, starGate, worldSeed,
} satisfies Partial<Record<keyof typeof rushExpansion, Illustration>>

type PartId = (typeof rushExpansion)[keyof typeof bodies]['phases'][number]['part']['id']

export const organs = {
  // 91 · A glazed canine, a gyroscopic clasp and an ion plume.
  cometCore(p) {
    p.path('M-12 -7Q-8 -17 9 -12L13 -4L5 2L-10 -1Z', p.shade(-13, 1, ...corona), ink, 2)
    p.path('M-8 -4L8 -6Q13 6 -6 14L-3 5Z', p.shade(-5, 14, ivory, '#ffeb93', '#ff7136'), ink, 2)
    p.line('M4 -2Q5 3 -1 9', ivory, 2)
    p.line('M-8 -7L6 -9', dark, 2.2)
    p.star(-3, -8, 5 + p.pose)
  },
  orbitCollar(p) {
    p.move(0, 0, -.57 + p.wing * .12, () => {
      p.oval(0, 0, 14, 8, dark, ink, 2)
      p.oval(0, 0, 13, 7, '', p.shade(-8, 7, ...brass), 3)
      lens(p, 10, plasma)
      p.path('M-14 0Q0 9 14 0L13 5Q0 15 -13 5Z', p.shade(0, 10, ...brass), ink, 1.7)
      stud(p, 9, 5, 3.8, rose)
      p.star(-4, -3, 4)
    })
  },
  plasmaTail(p) {
    p.path('M-9 11C-19 1 -6 -5 -7 -13L-2 -8L9 -14L8 -4L14 -7Q13 7 1 13Z',
      p.sweep(5, -13, -3, 12, ...plasma), ink, 2)
    p.wash('M-7 8L-4 -5L0 -2L6 -10L4 0L10 -3L1 9Z', '#beffff')
    p.dot(-3, 5, 8, p.grad(-5, 2, 11, ...corona), ink, 1.7)
    p.star(-3, 4, 6 + p.wing)
  },
  // 92 · Spun shell, tapered spinneret and a breathing rosette.
  nebulaCocoon(p) {
    p.move(0, 0, .46, () => {
      p.oval(0, 0, 11, 14, p.grad(-4, -6, 19, ...twilight), ink, 2)
      p.line('M-7 -10Q-1 -4 10 -3M-10 3Q-3 9 7 10M-7 9L9 -6M-10 2L5 -12', '#bcefff', 1.7)
      p.dot(0, 0, 6, p.shade(-6, 6, ...plasma), ink, 1.5)
      p.star(0, 0, 6 + p.wing)
    })
  },
  threadCone(p) {
    p.path('M-13 11L-6 -8L6 -13L13 -5L9 5Z', p.sweep(-6, -9, 6, 7, ...silk), ink, 2)
    p.oval(5, -5, 7, 10, p.shade(-13, 3, ...cobalt), ink, 1.8, -.81)
    p.line('M-7 -5L4 6M-10 1L-3 8M1 -9L8 -2', ivory, 1.8)
    p.oval(-9, 8, 5, 3.5, dark, ink, 1.4, .75)
    p.line('M-9 8Q-8 15 1 12L6 10', '#beffff', 2.3)
  },
  nebulaSpiracle(p) {
    p.dot(0, 0, 13.5, p.shade(-13, 13, ...silk), ink, 2)
    radial(p, 5, () => {
      p.path('M-2 2Q-14 -6 -3 -12L1 -9Q-5 -6 -2 2Z', p.shade(-12, 0, ...twilight), ink, 1.25)
    }, p.wing * .24)
    p.dot(0, 0, 6 + p.pose, dark, '#74fcff', 1.8)
    p.oval(0, 0, 2.5 + p.pose, 4, p.shade(-4, 4, ...rose))
  },
  // 93 · Resonant membrane, webbed pads and a honeycomb radio eye.
  vocalSac(p) {
    lens(p, 14, rose)
    p.dot(0, 0, 11, p.grad(-3, -4, 16, ...twilight), ink, 1.6)
    p.line('M-11 1H-6L-3 -6L1 7L5 -3L7 1H11', dark, 4)
    p.line('M-11 1H-6L-3 -6L1 7L5 -3L7 1H11', '#affffa', 2.1)
    p.line('M-5 9Q0 12 6 8', ivory, 1.3)
  },
  pulseToe(p) {
    p.path('M-12 -3L0 -11L12 -3L7 10L0 13L-7 9Z', p.shade(-11, 12, ...plasma), ink, 2)
    for (const [x, y] of [[-10, -3], [0, -9], [10, -3]]) p.move(x, y, 0, () => lens(p, 5, rose))
    p.oval(0, 5, 7, 6, p.shade(0, 11, ...twilight), ink, 1.7)
    p.line('M-4 5Q0 0 4 5M-1 7H1', '#a7ffff', 1.7)
  },
  radioEye(p) {
    p.dot(0, 0, 14, p.shade(-14, 14, ...plasma), ink, 2)
    radial(p, 6, () => {
      p.path('M-5 -9L0 -13L5 -9L4 -4H-4Z', p.shade(-12, -3, ...rose), ink, 1.4)
      p.dot(0, -9, 1.4, ivory)
    }, p.wing * .08)
    p.dot(0, 0, 7, dark, ink, 1.6)
    p.oval(0, 0, 6, 2.4 + p.pose, '#91fbff')
    p.dot(-2, -3, 2.2, ivory)
  },
  // 94 · Stacked seed capsules, a Fresnel dome and a perforated rose.
  seedVault(p) {
    p.box(-12, -12, 24, 25, 6, p.shade(-12, 13, ...brass), ink, 2)
    p.box(-9, -9, 18, 18, 4, p.shade(-9, 9, dark, malachite[2]), ink, 1.6)
    for (const [x, y, a] of [[-4, -3, -.55], [4, -3, .55], [0, 4, .35]]) {
      p.oval(x, y, 3.4, 5, p.shade(y - 5, y + 5, ...lime), ink, 1.3, a)
      p.dot(x - 1, y - 1, 1.3, ivory)
    }
    p.line('M-6 11H6', '#80513b', 1.6)
  },
  sunGlass(p) {
    p.path('M-14 6Q-13 -13 0 -14Q13 -13 14 6L10 10H-10Z', p.grad(-4, -6, 19, ...malachite), ink, 2)
    p.line('M-9 6Q-8 -10 0 -12Q9 -9 9 6M-13 1Q0 -3 13 1', '#fffab5', 1.6)
    p.dot(0, -1, 7, p.shade(-8, 6, ...brass), ink, 1.6)
    p.star(0, -2, 6 + p.wing)
    plate(p, 'M-13 6H13L9 13H-9Z', 6, 13, brass, 1.7)
  },
  sprinkler(p) {
    p.move(0, 0, .4, () => {
      p.box(-5, -14, 10, 11, 3, p.sweep(-5, 0, 5, 0, ...brass), ink, 1.8)
      p.path('M-12 1L-6 -8H6L12 1Z', p.shade(-8, 1, ...malachite), ink, 1.8)
      p.oval(0, 1, 13, 6, p.shade(-4, 7, ...brass), ink, 1.9)
      for (const x of [-8, 0, 8]) {
        p.dot(x, 1, 2.1, dark)
        p.oval(x, x ? 10 : 12, 2.3, 3.4, p.shade(6, 15, ...ice), ink, 1.2)
      }
    })
  },
  // 95 · A sleeper behind double glazing, a cutwater and a split flywheel.
  cryoPod(p) {
    p.box(-11, -14, 22, 28, 8, p.sweep(-11, 0, 11, 0, ...snow), ink, 2)
    p.box(-8, -10, 16, 20, 6, p.shade(-10, 10, ...plasma), ink, 1.6)
    p.oval(0, 6, 5, 4.5, dark)
    p.dot(0, -2, 5, p.shade(-7, 3, ...midnight), ink, 1.5)
    p.line('M-3 -2H3', '#97ffff', 1.7)
    p.wash('M-7 3L1 -9L6 -7L-5 8Z', '#e4ffff88')
    p.line('M-4 12H4', '#3b5291', 1.6)
  },
  prowBlade(p) {
    plate(p, 'M-14 12L-10 -6L-3 -3L4 -13L13 -9L9 4Z', -13, 12, packIce, 2)
    p.wash('M-11 9L-2 0L5 -11L5 -2Z', '#fffef2')
    p.line('M-11 9L6 -2L10 -7M5 -2L8 3', cobalt[2], 1.6)
    p.star(-5, 0, 5)
  },
  stasisRing(p) {
    p.dot(0, 0, 14, p.shade(-14, 14, ...cobalt), ink, 2)
    p.dot(0, 0, 10, dark, ink, 1.4)
    radial(p, 3, () => {
      p.path('M-8 -10Q-3 -15 6 -12L4 -8Q-1 -10 -5 -6Z', p.shade(-13, -6, ...packIce), ink, 1.4)
      p.line('M-1 -7L2 -3', '#61f3ff', 1.4)
    }, p.wing * .4 + p.pose * .4)
    p.gem(0, 0, 4.6, ice, ink)
  },
  // 96 · A narrow binary pupil, a sheared disc and a gamma flare.
  jetLens(p) {
    p.oval(0, 0, 11.5, 14, p.shade(-14, 14, ...gamma), ink, 2)
    p.oval(0, 0, 7, 12, dark, ink, 1.4)
    p.line('M0 -12V12', '#98fdff', 2.3)
    for (const side of [-1, 1]) {
      p.oval(0, side * 5, 5.2, 3, p.shade(-7, 7, ...plasma), ivory, 1.3, -.38)
    }
    p.star(0, 0, 5 + p.pose * 2)
  },
  accretion(p) {
    p.move(0, 0, -.48 + .12 * p.wing, () => {
      p.oval(0, 0, 14, 9, p.shade(-9, 9, ...gamma), ink, 2)
      p.dot(0, 0, 9.6, dark, '#ffe083', 2)
      p.path('M-15 -1Q-6 7 15 -2Q11 9 0 8Q-11 9 -15 -1Z', p.shade(-1, 7, ...plasma), ink, 1.5)
      p.line('M-11 3Q-3 6 11 2', ivory, 1.6)
      p.star(8, 2, 4.7)
    })
  },
  quasarFlare(p) {
    p.path('M-9 12L-14 -6L-6 -2L-4 -13L2 -6L11 -13L9 -1L14 -4L8 10Z',
      p.shade(-14, 11, ...gamma), ink, 2)
    p.line('M-8 2L-5 6L6 -5L6 3', ivory, 1.8)
    p.gem(0, 5, 6, brass, ink)
    p.star(1, 1, 5 + p.wing)
  },
  // 97 · Exposed strata, interlocking meteorites and a prominence.
  starMantle(p) {
    p.path('M-14 -3L-7 -12L6 -13L14 -3L10 9L0 14L-12 7Z', p.shade(-13, 14, ...basalt), ink, 2)
    p.path('M-11 0L-2 -10L9 -6L11 2L2 11L-7 7Z', p.grad(-3, -1, 14, ...magma), ink, 1.6)
    p.line('M-9 1L-3 3L2 -5L8 -2M-4 8L4 3L7 4', ivory, 1.6)
    p.star(-3, -2, 4 + p.wing)
  },
  basaltBelt(p) {
    p.oval(0, 0, 14, 8, dark, ink, 2, .57)
    p.oval(0, 0, 14, 8, '', '#ff9352', 2.5, .57)
    slag(p, 7, 7, .43, .7)
    slag(p, -7, -6, -.21, .76)
    slag(p, -1, 1, p.wing * .1, .84)
    p.line('M-5 2L-1 -1L3 4', '#ffe085', 1.6)
  },
  solarLoop(p) {
    p.path('M-12 9Q-17 -10 0 -13Q17 -10 11 11L4 6Q8 -5 0 -6Q-8 -5 -4 6Z',
      p.shade(-12, 10, ...magma), ink, 2)
    p.line('M-10 2C-11 -14 10 -13 9 2', ivory, 2.2)
    p.path('M-9 10L-4 1L0 5L4 -1L9 9L1 14Z', p.shade(0, 14, ...flame), ink, 1.7)
    p.star(1, 7, 5 + p.wing)
  },
  // 98 · A mechanical index, a frozen scroll and the library seal.
  indexWheel(p) {
    p.dot(0, 0, 14, p.shade(-14, 14, ...brass), ink, 2)
    p.dot(0, 0, 10, p.shade(-10, 10, ...cobalt), ink, 1.6)
    radial(p, 8, i => p.line(i % 2 ? 'M0 -12V-10' : 'M0 -13V-8', dark, 1.6))
    p.move(0, 0, .47 + p.wing * .28 + p.pose * .84, () => {
      p.path('M0 -12L4 0L0 9L-4 0Z', p.shade(-12, 9, ...snow), ink, 1.5)
      stud(p, 0, 0, 3.1)
    })
  },
  iceScroll(p) {
    p.move(0, 0, .18, () => {
      p.box(-10, -11, 20, 22, 3, p.sweep(-10, 0, 10, 0, ...snow), ink, 1.8)
      for (const y of [-11, 11]) p.box(-12, y - 2.5, 24, 5, 2.5, p.shade(y - 3, y + 3, ...brass), ink, 1.6)
      radial(p, 6, () => p.line('M0 0V-7M-2 -5L0 -3L2 -5', cobalt[2], 1.5))
      p.dot(0, 0, 2, ivory)
    })
  },
  libraryLock(p) {
    p.band('M-7 0V-6C-7 -15 7 -15 7 -6V0', 4, p.sweep(-7, 0, 7, 0, ...iron))
    plate(p, 'M-12 -3L0 -6L12 -3L10 9L0 14L-10 9Z', -5, 14, brass, 2)
    p.dot(0, 3, 6, p.shade(-3, 9, ...cobalt), ink, 1.4)
    p.dot(0, 2, 2.5, dark)
    p.line('M0 2V7', dark, 2.3)
    p.line('M-9 0V4M9 0V4', ivory, 1.5)
  },
  // 99 · Tidal rails, a forked key and a light-trapping whirlpool.
  gateOrbit(p) {
    p.move(0, 0, .28, () => {
      p.oval(0, 0, 11, 14, p.shade(-14, 14, ...brass), ink, 2)
      p.oval(0, 0, 8, 11, dark, ink, 1.7)
      p.oval(0, 0, 5, 9, '', '#66faff', 1.8)
      p.line('M-12 6L12 -6', ink, 5)
      p.line('M-12 6L12 -6', '#77faff', 2)
      stud(p, 0, 0, 3.8, tide)
    })
  },
  tideKey(p) {
    p.move(0, 0, .55, () => {
      p.path('M-2 -3H3V6H8V11H3V14H-3Z', p.sweep(-4, 2, 7, 2, ...brass), ink, 1.9)
      p.dot(0, -6, 8, p.shade(-14, 2, ...brass), ink, 2)
      p.dot(0, -6, 4.6, dark, ink, 1.3)
      p.star(0, -6, 5, '#75ffff')
      p.line('M0 2V9', ivory, 1.3)
    })
  },
  eventHorizon(p) {
    p.dot(0, 0, 14, p.grad(-4, -5, 19, ...tide), ink, 2)
    radial(p, 3, () => {
      p.path('M-12 0Q-7 -16 9 -8Q-1 -10 -3 1Z', p.shade(-10, 1, ...tide), ink, 1.25)
      p.line('M-9 -3Q-5 -9 1 -9', ivory, 1.4)
    }, p.wing * .45 + p.pose * .44)
    p.dot(0, 0, 6.5 + p.pose, dark, '#fcf8c3', 1.7)
    p.star(5, 3, 4)
  },
  // 100 · The new shoot, a branching root tip and the luminous embryo.
  originSprout(p) {
    p.path('M-11 1Q0 -4 11 1Q10 11 0 14Q-10 11 -11 1Z', p.shade(0, 14, ...brass), ink, 2)
    p.pair(0, () => {
      p.path('M0 4Q-4 -10 13 -13Q15 1 0 4Z', p.shade(-12, 3, ...lime), ink, 2)
      p.line('M1 1L9 -8', ivory, 1.5)
    })
    stud(p, 0, 6, 3.6, malachite)
  },
  skyRoot(p) {
    p.path('M-6 -12L5 -14L4 -6L13 -3L14 6L8 2L4 3L1 14L-4 9L-3 1L-12 9L-13 0L-6 -5Z',
      p.shade(-14, 14, ...husk), ink, 2)
    p.line('M-1 -10L0 6M-9 2L0 -3L9 0', ivory, 1.8)
    p.gem(0, -6, 5, brass, ink)
  },
  worldHeart(p) {
    p.dot(0, 0, 14, p.shade(-14, 14, ...brass), ink, 2)
    lens(p, 11, malachite)
    p.path('M0 9C-18 -4 -5 -12 0 -5C6 -12 17 -4 0 9Z', p.shade(-8, 9, ...lime), ink, 1.7)
    p.star(0, -1, 5 + p.pose, ivory)
  },
} satisfies Record<PartId, Illustration>

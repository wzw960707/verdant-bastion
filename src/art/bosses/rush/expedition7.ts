import type { rushExpansion } from '../../../game/rushExpansion'
import { type Brush, type Illustration, ink, brass, midnight, snow, sea, porcelain, lacquer } from '../../festival/brush'
import { flame, jade, lime, violet, ice, wood } from '../../paint'
import { ivory, dark, basalt, iron, cobalt, rust, abyss, rose, lens, stud, plate, radial, arc, fire, crystal } from '../primitives'

const trench = ['#9afffb', '#258bb3', '#364594', '#1b1844']
const reef = ['#fff49a', '#ff8558', '#f62b51', '#871344']
const frond = ['#ecff9c', '#5cde76', '#089571', '#06404c']
const nacre = ['#fffdeb', '#ffbedf', '#a07ad4', '#425294']
const copper = ['#fff4ad', '#f5984b', '#a93c32', '#56273d']

// A transparent centre keeps bubbles distinct from pearls and the solid
// bioluminescent spots on the fish.
function bubble(p: Brush, x: number, y: number, r: number) {
  p.dot(x, y, r, p.grad(x - r * .2, y - r * .35, r * 1.35, '#e7ffff75', '#449cef46', '#78fffaee'), '#26548c', 1.5)
  p.oval(x - r * .3, y - r * .42, r * .42, r * .23, '#ffffff', '', 0, -.52)
}

// 61. The light hangs from a recurved spine. The lower teeth rise with
// the jaw, leaving the latch of the bone cage in the middle of the maw.
function angler(p: Brush) {
  const { path, line, wash, shade, grad, band, dot, move, pose, wing, stage } = p
  if (stage) {
    move(112, 69, wing * .07, () => {
      path('M-24 -15L-8 -51L-1 -34L19 -55L16 -30L35 -37L26 -4Z', shade(-52, -5, ...sea, ...cobalt), ink, 2.8)
      line('M-5 -16L-6 -35M4 -12L14 -42M15 -8L28 -29', '#a0fffa', 2.4)
    })
    path('M30 103Q8 113 9 138L24 127L25 148L54 128Z', shade(105, 146, ...trench), ink, 3)
    line('M32 113L17 128M37 119L30 136', sea[1], 2.4)
  }
  if (stage === 2) {
    band('M35 78C2 65 11 39 29 48Q41 54 31 61', 5, shade(40, 83, ...sea))
    band('M99 119Q140 158 143 128Q145 119 135 121', 6, shade(118, 147, ...sea))
    for (const [x, y, r] of [[18, 29, 6], [34, 19, 4], [126, 145, 4]]) bubble(p, x, y + 3 * wing, r)
    p.spark(30, 60, 7, '#66ffee')
  }
  move(111, 88, .12 * wing + .1 * pose, () => {
    path('M-4 0L34 -30L30 -5L41 3L28 9L32 32L-6 21Z', shade(-30, 28, ...trench), ink, 3)
    line('M4 8L27 -16M7 9L30 4M9 13L25 23', '#73fbff', 2.5)
  })
  band('M102 54C109 -6 36 6 52 29L67 33', 7, shade(11, 51, ...trench))
  line('M52 24C45 10 89 6 96 28', '#affffc', 2.4)
  p.glow(68, 33, 23 + 3 * wing, '#36faffb0')
  const hide = 'M17 87Q22 73 37 67C39 33 105 30 127 55Q150 79 123 113Q85 159 35 123Z'
  path(hide, grad(62, 47, 84, ...trench), ink, 3.6)
  p.clip(hide, () => {
    wash('M64 39Q102 64 94 112L142 87V36Z', '#15174c66')
    for (const x of [104, 114, 124]) line(`M${x} 54q-11 17 2 37`, '#141937', 4.4)
    line('M47 56Q60 39 91 45M112 89L121 94', '#9dfff9', 2.6)
  })
  path('M18 82L40 77Q82 66 115 89Q109 131 59 131Q28 129 18 82Z', grad(64, 103, 51, dark, dark, '#8c204d', '#f86b85'), ink, 3)
  move(67, 115 + 4 * pose, .03 * wing, () => {
    path('M-46 -21Q-4 22 49 -16L54 -11Q44 21 1 23Q-41 22 -46 -21Z', shade(-21, 23, ...trench), ink, 3.1)
    path('M-39 -12L-38 -27L-28 -5L-24 -17L-18 0L-7 -12L-6 3L16 0L24 -15L25 -2L39 -24L36 -7Q1 14 -39 -12Z', shade(-26, 4, ...snow), ink, 1.9)
    line('M-30 3Q-5 22 33 7', '#53f8fd', 2.7)
  })
  path('M19 82L32 79L34 103ZM36 78L48 75L47 93ZM52 75L65 74L60 89ZM78 76L91 79L84 92ZM95 80L110 86L96 105Z',
    shade(74, 101, ...snow), ink, 2)
  band('M15 85Q58 58 113 86', 5, shade(71, 87, ...sea))
  dot(56, 60, 16, shade(44, 76, ...midnight), ink, 2.7)
  dot(54, 60, 11.5, grad(51, 58, 16, ivory, '#ffdf51', '#ff5025'), ink, 2)
  p.oval(51 - pose * 2, 61, 4, 9, dark)
  dot(48, 56, 3.5, ivory)
  path('M38 48Q59 47 86 37Q77 54 57 55Z', shade(38, 55, ...trench), ink, 2.2)
  for (const [x, y, r] of [[80, 58, 3.6], [89, 63, 2.6], [98, 70, 2], [111, 112, 4], [120, 104, 2.7]]) {
    dot(x, y, r + .5 * wing, '#74fff6', ink, 1.5)
  }
  path('M110 65L122 43Q147 57 139 80L123 92Z', shade(45, 90, ...trench), ink, 2.7)
  line('M118 77L126 85L135 77', sea[1], 2)
}

// 62. Two interleaved rows of hollow needles grow from the five ridges
// of the test. The live row conducts a zigzag between the tips.
function urchin(p: Brush) {
  const { move, path, line, dot, shade, grad, oval, pair, stage, wing, pose } = p
  move(80, 78, 0, () => {
    if (stage) radial(p, 10, () => {
      path('M-9 -33L-5 -58L0 -72L6 -54L8 -33Z', shade(-71, -33, ...violet, abyss[3]), ink, 2.6)
      line('M0 -63L2 -48', ivory, 2)
    }, .31 + .05 * wing)
    if (stage === 2) radial(p, 5, () => {
      arc(p, 'M0 -67L17 -56L23 -66L36 -48L42 -52L46 -32L63 -21', '#ff71ed', 3.4)
    }, .035 * wing)
    radial(p, 10, i => {
      move(0, -32, wing * .085 + (i % 2 ? .12 : -.12) * pose, () => {
        path('M-11 0L-6 -17L1 -40L7 -19L10 0Z', shade(-40, 0, '#ffcaef', '#b866f9', '#532081', dark), ink, 2.8)
        p.wash('M1 -34L0 -13L-5 -16Z', '#fff6ff')
        line('M-5 -12L1 -9L6 -13', '#ff95df', 2.2)
      })
    })
    dot(0, 0, 49, grad(-17, -24, 76, ...abyss), ink, 3.4)
    radial(p, 5, () => {
      path('M-20 -15Q-23 -39 0 -51Q22 -43 21 -12L0 3Z', shade(-49, -11, ...abyss), ink, 2.4)
      for (const x of [-10, 10]) {
        dot(x, -36, 4.3, shade(-39, -31, ...rose), ink, 1.7)
        dot(x - 1, -37, 1.6, ivory)
      }
      line('M0 -46V-34', violet[1], 2.5)
      path('M-9 -23L0 -38L8 -23Z', shade(-37, -23, ...violet), ink, 2)
    }, .12 * wing)
  })
  pair(78, () => move(23, 111, -.23 * wing, () => {
    p.band('M0 0Q-6 15 9 24', 7, shade(0, 21, ...violet))
    oval(9, 25, 10, 6, shade(20, 31, ...rose), ink, 2.3, .28)
    oval(10, 26, 5, 2.7, abyss[3], '', 0, .28)
  }))
  p.band('M77 103Q67 124 80 136', 13, shade(105, 139, ...violet))
  oval(79, 137, 14, 7, shade(131, 144, ...rose), ink, 2.5)
  line('M71 138Q79 135 87 138', dark, 2.5)
  move(87, 78, 0, () => {
    dot(0, 0, 28, shade(-28, 27, ...rose), ink, 3)
    radial(p, 12, () => line('M0 -26L3 -21', '#ffddb5', 2.1), .11 * wing)
    dot(0, 0, 20, grad(0, 0, 20, '#ffdc51', dark, abyss[3]), ink, 2.4)
    pair(0, () => {
      path('M0 -15L-8 -25Q19 -22 27 -33L23 -16L10 -8Z', shade(-31, -8, ...violet), ink, 2.4)
      line('M6 -19L18 -23', ivory, 2)
    })
  })
  if (stage === 2) {
    for (const [x, y] of [[54, 69], [65, 102], [116, 88]]) p.glare(x, y, x > 80 ? 1 : -1, .58, '#ffce26')
  }
}

// 63. A crown between living antlers. The fluted limestone sleeves
// repeat the shapes of the polyps growing out of the ermine collar.
function coral(p: Brush) {
  const { pair, move, path, line, dot, shade, grad, band, oval, stage, wing, pose } = p
  pair(80, side => {
    move(39, 71, .042 * wing, () => {
      const branches = 'M-5 8Q-4 -10 10 -25L7 -49M11 -27Q21 -27 20 -42M-1 -10Q-23 -20 -16 -40M9 -16Q24 -10 30 -21'
      band(branches, 8, shade(-51, 7, ...reef))
      line('M-5 3Q-1 -12 10 -24L8 -44M12 -26Q18 -28 19 -36', '#ffd198', 2)
      for (const [x, y, r] of [[7, -48, 6], [20, -42, 5], [-16, -40, 6], [30, -21, 5]]) {
        dot(x, y, r, grad(x - 2, y - 3, r * 1.6, ...reef), ink, 1.8)
        dot(x - 1, y - 2, 1.6, ivory)
      }
      if (stage) for (const [x, y] of [[7, -48], [20, -42]]) {
        move(x, y, .24 * wing * side, () => {
          radial(p, 5, () => oval(0, -6, 4.4, 7, shade(-13, 0, ...rose), ink, 1.5))
          stud(p, 0, 0, 4.5)
        })
      }
    })
    if (stage === 2) {
      path('M33 134Q72 117 66 82L58 93Q62 80 68 65Q76 70 73 104L75 99Q75 132 42 142Z', shade(67, 140, ...reef), ink, 2.7)
      line('M52 128Q68 116 69 98', '#ffe794', 2.8)
    }
  })
  path('M43 59L80 71L117 59L125 98Q126 122 143 143L100 138L80 150L59 138L17 143Q41 107 43 59Z',
    shade(61, 145, ...lacquer, midnight[3]), ink, 3.3)
  pair(80, () => {
    path('M0 72L27 69L16 106L27 141L0 148Z', shade(72, 142, ...midnight), ink, 2.5)
    line('M8 83L12 108L6 136M26 119L34 132L49 133', brass[1], 2.8)
    if (stage) plate(p, 'M13 130L34 115L30 136L16 146Z', 115, 146, reef, 2.2)
    path('M0 72Q30 68 32 45L54 62L43 71L57 85L27 93Z', shade(47, 91, ...porcelain), ink, 2.9)
    line('M21 74L34 59M29 79L45 81', '#b06870', 2)
    stud(p, 40, 64, 4.6, brass)
    move(36, 88, -.12 * pose, () => {
      path('M-10 31L-14 3L-7 -7L7 -4L17 -9L21 -1L15 28L3 37Z', shade(-6, 37, ...porcelain), ink, 2.8)
      oval(3, -2, 17, 6, shade(-8, 4, ...reef), ink, 2.3, -.14)
      line('M-8 7L-4 26M12 7L10 23M-6 30L6 34', '#ac525c', 2.4)
      if (stage === 2) fire(p, 8, 0, .88, .41)
    })
  })
  path('M53 39L80 25L107 39L101 59L80 74L59 59Z', grad(71, 38, 34, ...lacquer, dark), ink, 3)
  pair(80, () => p.glare(13, 52 - 2 * pose, 1, .8, '#ffc428'))
  plate(p, 'M58 41L52 17L69 27L80 8L91 27L108 17L102 41L80 46Z', 8, 45, brass, 2.8)
  p.gem(80, 30, 8.4, lacquer)
  line('M60 36L71 38M89 38L100 36', ivory, 2.3)
  path('M58 68L80 59L102 68L95 88L80 101L65 88Z', shade(60, 98, ...brass), ink, 2.8)
  for (const y of [106, 119, 132]) stud(p, 80, y, 3.3)
}

// 64. The striped shell is a single coiling ribbon, with the septa
// tucked under its inner lip. The siphon bends below the free tentacles.
function nautilus(p: Brush) {
  const { path, line, shade, grad, move, band, oval, stage, pose, wing } = p
  if (stage) {
    for (const [x, y, a, length] of [[64, 51, -.44, 46], [84, 55, -.1, 49], [103, 54, .23, 49], [114, 52, .64, 52], [118, 77, .94, 43], [121, 90, 2.04, 36], [117, 99, 2.53, 40]]) {
      crystal(p, x, y, a, length)
    }
    if (stage === 2) {
      path('M12 133Q31 146 53 133C78 114 124 141 146 101Q151 127 125 137L135 139Q111 157 76 144Q32 162 12 133Z',
        shade(105, 152, ...ice, cobalt[2]), ink, 2.8)
      line('M35 143Q54 146 69 136M95 141Q118 140 135 122', ivory, 2.5)
      for (const [x, y] of [[17, 50], [36, 20], [134, 117]]) p.spark(x, y + 3 * wing, 6, '#80f8ff')
    }
  }
  const shell = 'M48 74C44 18 99 4 130 30C169 63 147 122 103 127Q69 134 47 106Z'
  path(shell, grad(86, 45, 81, ...snow, cobalt[2]), ink, 3.7)
  p.clip(shell, () => {
    move(100, 65, 0, () => {
      radial(p, 11, i => {
        path('M-5 -17Q12 -39 -1 -62L17 -59Q27 -34 -5 -17Z',
          shade(-50, -20, ...(i % 3 === 0 ? copper : cobalt)), ink, 1.9)
        line('M7 -43L6 -37', ivory, 2.6)
      }, .23)
    })
    line(shell, shade(18, 120, '#ffffffbb', '#87f7ff46', '#1516519c'), 11)
    line(shell, ink, 6)
  })
  const spiral = 'M58 101C91 139 146 97 130 57C119 28 80 32 78 60C76 86 107 94 115 70Q119 56 100 52'
  band(spiral, 10, shade(39, 112, ...snow))
  line(spiral, '#ffffffb5', 2)
  line('M86 24Q110 19 125 35M141 71Q143 88 131 100', ivory, 3.3)
  if (stage) {
    crystal(p, 122, 111, 1.98, 31)
    crystal(p, 115, 117, 2.54, 29, snow)
    line('M71 34L81 29L84 33L99 24L111 31L115 27L127 37', '#bcffff', 3)
  }
  move(51, 90, .07 * wing, () => {
    path('M-6 -15C-55 -12 -48 43 -18 32C-38 28 -36 6 -15 7C-28 50 13 68 25 39C1 53 -10 21 6 9C3 39 39 56 49 28Q32 43 21 -5Z',
      shade(-10, 49, ...snow, ...cobalt), ink, 2.8)
    line('M-14 -6Q-39 -1 -32 20M-11 16Q-11 35 1 40M15 10Q18 29 32 32', '#36a8dd', 2.7)
  })
  path('M22 76Q19 47 51 43L73 56L82 89Q63 111 30 94Z', grad(36, 58, 47, ...porcelain), ink, 3)
  oval(39, 74, 16, 15, shade(59, 91, ...cobalt), ink, 2.6)
  p.glare(37, 74 - pose * 2, 1, 1, '#38f7fa')
  path('M13 61Q18 26 54 24L80 34L70 39L82 54L72 69Q50 53 13 61Z', shade(25, 66, ...ice, cobalt[2]), ink, 3)
  line('M22 52L30 40M59 41L69 55M65 36L71 42', ivory, 2.2)
  move(57, 88, -.12 * pose, () => {
    band('M8 -2Q10 17 -24 16', 13, shade(-4, 21, ...cobalt))
    oval(-25, 16, 7, 11, dark, ink, 2.3, .35)
    line('M-25 10L-28 18', sea[1], 2)
  })
}

// 65. Long ribbons overlap at the waist and split into rootlets on
// the rock. The tips sway independently of the gas bladders.
function kelp(p: Brush) {
  const { pair, move, path, line, shade, band, dot, stage, wing, pose } = p
  pair(80, side => {
    if (stage) {
      move(26, 126, .045 * wing * side, () => {
        path('M-10 -6C49 -17 7 -71 40 -87Q33 -65 46 -50L34 -55C54 -31 42 -2 3 4Z',
          shade(-83, 3, ...lime), ink, 2.7)
        line('M3 -4Q40 -17 30 -53', '#ffffa6', 2.3)
      })
    }
    if (stage === 2) {
      const tendril = 'M32 91C65 68 34 34 54 26Q68 19 67 37Q64 48 56 39'
      band(tendril, 6, shade(24, 83, ...frond))
      line(tendril, '#ddff85', 1.6)
      path('M51 52L66 46L52 62L44 52L34 42Z', shade(42, 62, ...lime), ink, 2)
      p.spark(61, 15 + 2 * side * wing, 5, '#acff75')
    }
    move(8, 91, .08 * wing * side, () => {
      path('M-8 -7C-6 -41 16 -40 11 -62L21 -53L27 -80L38 -60L43 -67Q46 -47 27 -32L38 -33L29 -16L9 2Z',
        shade(-80, 1, ...(side > 0 ? lime : frond)), ink, 3)
      line('M3 -11Q3 -28 25 -42L28 -63M21 -40L20 -49M16 -34L30 -39', '#dbff87', 2.3)
    })
    band('M25 105C65 91 32 55 57 61Q70 65 61 75', 9, shade(61, 107, ...frond))
    for (const [x, y, r] of [[46, 69, 11], [52, 83, 7], [56, 94, 4]]) {
      dot(x, y, r, p.grad(x - 3, y - 4, r * 1.55, ...brass, frond[3]), ink, 2)
      dot(x - 3, y - 4, r * .27, ivory)
    }
  })
  path('M12 143L26 127L45 130L60 112L102 117L128 124L146 143L108 149L58 144Z', shade(114, 147, ...basalt), ink, 3)
  p.wash('M19 140L28 131L43 134L34 141ZM114 127L128 128L139 140L119 136Z', '#94c1af')
  pair(80, side => {
    band('M12 96Q-4 117 25 122Q38 124 41 138M18 119Q6 127 23 141', 7, shade(100, 141, ...frond))
    move(25, 103, .16 * wing * side + .1 * pose, () => {
      path('M-3 4Q25 12 42 -12L35 -9L41 -27Q29 -13 23 -16L15 -25L16 -11L-6 -17Z', shade(-22, 8, ...lime), ink, 2.5)
      line('M4 -5L22 -4L32 -11', '#076450', 2)
    })
  })
  path('M49 63L64 47Q87 43 109 58L116 82L97 119L78 136L56 103Z', shade(52, 126, ...frond, dark), ink, 3.2)
  path('M51 67L79 75L110 61L103 85L85 99L66 93Z', dark, ink, 2.2)
  pair(80, () => {
    p.glare(14, 78 + pose * 2, 1, .85, '#d8ff3c')
    path('M33 77Q29 100 1 102L20 111L6 122Q0 108 -21 104Q8 96 33 77Z', shade(83, 119, ...frond), ink, 2)
    line('M25 92L4 102', '#c7ff75', 2)
  })
  move(80, 68, -.12 * wing, () => {
    path('M0 6C-40 -8 14 -35 -12 -59Q16 -52 9 -31L18 -39Q20 -15 0 6Z', shade(-55, 6, ...frond), ink, 2.8)
    line('M-1 -4Q-5 -13 3 -30', '#cfff83', 2.4)
    p.gem(0, -6, 7, brass)
  })
}

// 66. Heavy hide, frost-coated whiskers and an oxblood towing harness.
// The free flipper heaves up while the shackle stays on the ice.
function walrus(p: Brush) {
  const { pair, move, path, shade, grad, band, line, oval, dot, stage, wing, pose } = p
  const hide = ['#e4f1ff', '#94adce', '#53618b', '#322849']
  if (stage) pair(80, () => {
    crystal(p, 39, 106, .18, 74, snow)
    crystal(p, 47, 89, .44, 54)
    if (stage === 2) {
      crystal(p, 26, 50, .21, 39)
      crystal(p, 12, 49, .12, 42, snow)
      p.spark(58, 31 + 3 * wing, 7, '#77eaff')
    }
  })
  path('M9 130L31 116L73 123L108 115L144 122L151 139L120 148L87 144L49 150L13 142Z',
    shade(117, 149, ...ice, cobalt[2]), ink, 3)
  path('M9 130L30 113L73 120L114 111L144 122L116 133L83 130L50 139Z', shade(114, 137, ...snow), ink, 2.1)
  line('M54 140L59 148M116 136L113 144M95 133L98 139', ivory, 2)
  oval(83, 90, 59, 45, grad(66, 58, 75, ...hide), ink, 3.8)
  oval(76, 102, 42, 30, shade(78, 132, ...snow), ink, 2.3)
  line('M53 110Q80 122 101 108M62 120Q77 128 93 119', '#5d6b9f', 2.6)
  move(42, 91, .12 * wing + .2 * pose, () => {
    path('M7 3Q0 42 -27 35L-23 29L-31 24L-24 20L-30 15Q-25 -5 -5 -12Z', shade(-11, 34, ...hide), ink, 3.2)
    line('M-18 27L-7 14M-22 17L-12 8', '#c1ebff', 2.1)
  })
  path('M108 86Q140 74 147 110L139 112L146 122Q112 145 102 113Z', shade(83, 127, ...hide), ink, 3.3)
  band('M34 79Q52 109 87 102Q118 98 123 77M108 95L125 117L138 131', 10, shade(78, 131, ...wood))
  line('M82 99L94 97M109 91L118 82M113 98L128 119', brass[1], 2)
  stud(p, 105, 95, 5)
  path('M31 66C26 40 47 17 75 20Q122 17 124 62L112 83Q82 99 40 80Z', grad(62, 38, 60, ...hide), ink, 3.5)
  line('M60 32Q73 25 88 31M66 37Q74 34 81 36', '#63769e', 2.4)
  pair(76, () => {
    p.glare(22, 49 - pose * 2, 1, .98, '#56efff')
    path('M8 44L29 29L27 34L42 32L34 43L21 42L13 50Z', shade(29, 50, ...snow), ink, 2.4)
    path('M12 71L33 69Q42 100 25 128Q25 103 12 90Z', shade(70, 125, ...porcelain, ...snow), ink, 3)
    line('M30 83Q34 96 28 114', ivory, 3)
    oval(16, 69, 23, 17, grad(10, 63, 32, ...porcelain), ink, 2.7, .21)
    for (const [x, y] of [[13, 71], [21, 66], [26, 73], [18, 78]]) dot(x, y, 1.7, '#704357')
    move(28, 68, .09 * wing, () => {
      const whiskers = 'M0 0L23 -4M2 5L25 8M-4 9L18 18'
      line(whiskers, ink, 4.4)
      line(whiskers, ivory, 2.2)
    })
  })
  path('M65 60Q75 54 87 60L83 66L76 70L68 66Z', shade(57, 70, ...midnight), ink, 2.4)
  oval(72, 60, 4, 1.5, '#c3ebff')
  if (stage === 2) pair(80, () => {
    path('M31 132L65 116L60 127L73 126L58 143Z', shade(115, 145, ...ice), ink, 2)
    line('M45 131L62 124', ivory, 2.1)
  })
}

// 67. Verdigris on a riveted diving bell. The elbow is articulated,
// but the oxygen coupling, glass port and grapnel axle stay put.
function diver(p: Brush) {
  const { path, band, line, box, shade, move, dot, pair, stage, wing, pose } = p
  if (stage) {
    for (const [x, y, r] of [[20, 33, 8], [32, 17, 5], [111, 15, 6], [139, 25, 4]]) bubble(p, x, y + 3 * wing, r)
    plate(p, 'M15 91L11 54L25 45L40 57L48 99Z', 47, 97, sea)
    line('M22 57L26 77M30 58L34 66', '#c2fff1', 2.3)
  }
  if (stage === 2) {
    fire(p, 27, 60, 1.02)
    fire(p, 130, 60, 1.1, .04)
    fire(p, 116, 50, .98)
  }
  band('M93 49C114 4 147 24 132 53Q113 76 134 100', 12, shade(26, 94, ...midnight))
  line('M103 35L110 42M112 27L119 36M125 24L128 34M138 35L129 38M135 47L126 44', '#78bcbc', 3)
  box(113, 55, 29, 63, 13, p.sweep(112, 0, 142, 0, ...sea), ink, 3.1)
  for (const y of [65, 89]) box(110, y, 35, 9, 4, shade(y, y + 9, ...copper), ink, 2.3)
  pair(78, () => {
    box(9, 106, 26, 34, 8, p.sweep(9, 0, 36, 0, ...iron), ink, 2.8)
    plate(p, 'M6 142L9 126L34 125Q48 124 47 145H8Z', 125, 145, copper, 2.9)
    line('M12 139H42M16 130L29 130', dark, 2.3)
  })
  plate(p, 'M38 80H110L120 107L100 126L57 123L36 105Z', 82, 126, sea)
  band('M58 81L93 119M91 85L60 118', 7, '#82413b')
  stud(p, 75, 106, 9, brass)
  band('M43 87L25 97L40 118', 17, shade(82, 115, ...iron))
  dot(30, 93, 16, shade(78, 108, ...rust), ink, 3.1)
  stud(p, 28, 92, 7, sea)
  move(42, 118, -.12 * wing - .22 * pose, () => {
    pair(0, () => {
      path('M2 -4L14 -9L23 7L18 24L12 12L4 8Z', shade(-8, 24, ...iron), ink, 2.7)
      line('M13 -3L18 6', ivory, 2.2)
    })
    stud(p, 0, 0, 12, copper)
  })
  box(51, 12, 37, 15, 5, shade(12, 28, ...brass), ink, 2.8)
  for (const x of [57, 67, 77]) line(`M${x} 17v7`, copper[3], 3.1)
  pair(71, () => box(34, 41, 17, 27, 5, shade(41, 68, ...sea), ink, 2.7))
  dot(71, 54, 39, p.grad(56, 28, 60, ...copper), ink, 3.5)
  move(70, 54, 0, () => {
    dot(0, 0, 32, shade(-32, 32, ...brass), ink, 3)
    radial(p, 10, () => stud(p, 0, -28, 2.9, iron))
    dot(0, 0, 23, p.grad(-9, -14, 38, '#74fff3', '#1c667a', dark, '#cf5530'), ink, 3)
    line('M-18 -8L-9 -17M11 15L17 9', '#fff9e0', 2.7)
    pair(0, () => p.glare(10, 2, 1, .78, '#ff932c'))
  })
  plate(p, 'M32 74Q65 92 108 74L114 86Q72 107 29 86Z', 76, 96, copper, 2.7)
  for (const x of [44, 69, 96]) stud(p, x, x === 69 ? 90 : 85, 3.3, iron)
  move(118, 109 - pose * 4, -.2 + wing * .04, () => {
    box(-23, -14, 46, 36, 5, shade(-14, 22, ...wood), ink, 3)
    path('M-23 1V-10Q0 -27 23 -10V1Z', shade(-18, 2, ...lacquer), ink, 2.8)
    line('M-16 -12V19M16 -12V19M-21 1H21', brass[1], 3.4)
    p.gem(0, 2, 8, jade)
    p.mitt(17, 14, 10, rust)
  })
}

// 68. A dorsal view with swept pectoral fins and a recurved whip.
// Thin luminous lines fork along the rays of each moving membrane.
function ray(p: Brush) {
  const { pair, move, path, line, shade, band, dot, stage, wing, pose } = p
  band('M80 90C72 170 139 151 120 116L136 104', 9, shade(91, 145, ...cobalt))
  line('M81 102Q78 154 111 140', '#83ffff', 2.6)
  path('M110 129L107 111L119 116L142 97L137 116L143 119L124 129Z', shade(98, 128, ...ice, cobalt[3]), ink, 2.6)
  if (stage === 2) {
    arc(p, 'M17 111L38 124L33 111L70 137L57 136L70 152', '#58e9ff')
    arc(p, 'M126 137L144 124L137 116L151 92', '#63faff', 3.4)
  }
  pair(80, () => {
    if (stage) {
      path('M8 60Q23 24 59 11L48 39L57 35L42 65L39 93L56 117L23 105Z',
        shade(14, 115, ...ice, ...cobalt), ink, 3)
      line('M23 53L48 25M27 89L44 108', '#defbff', 2.6)
      if (stage === 2) arc(p, 'M6 30L25 10L23 26L50 20L43 38L67 23', '#70acff', 3.6)
    }
    move(13, 60, -.1 * wing - .07 * pose, () => {
      const fin = 'M-4 -9Q16 -27 59 -24L52 -11L59 -15C59 15 31 30 4 49L-5 33Z'
      path(fin, p.sweep(38, -22, 13, 42, ...trench), ink, 3.2)
      p.clip(fin, () => {
        path('M-4 13Q24 2 53 -32L68 -25L54 9Q34 6 0 42Z', shade(-24, 35, ...cobalt), ink, 2.1)
        line('M8 30L24 3L25 13L47 -15M25 13L37 11L47 2', '#77faff', 3)
        line('M15 -8L29 -16L45 -18M15 37L34 24', '#647bff', 2.2)
      })
      for (const [x, y, r] of [[43, 3, 4], [36, 13, 2.8], [29, 21, 1.9]]) dot(x, y, r, '#c8edff', ink, 1.6)
    })
    move(14, 46, .14 * pose + .05 * wing, () => {
      path('M-11 5Q3 -27 14 -33L13 -13L23 0L15 13Z', shade(-32, 12, ...cobalt), ink, 2.7)
      line('M9 -19L7 -9L13 -2', sea[1], 2.4)
    })
  })
  path('M80 29Q117 28 113 64L103 94L80 123L57 94L47 64Q43 28 80 29Z', p.grad(69, 39, 78, ...cobalt), ink, 3.3)
  path('M51 56L80 68L109 56Q104 98 80 114Q56 99 51 56Z', shade(59, 109, ...snow, ...ice), ink, 2.5)
  pair(80, () => {
    p.glare(16, 51 + 2 * pose, 1, 1, '#67fbff')
    line('M25 65L16 69M24 72L17 75M23 79L16 81', cobalt[3], 2.2)
  })
  path('M80 33L74 43H79L77 56L87 41H81L85 33Z', ivory, ink, 1.6)
  dot(80, 87, 18, shade(69, 106, ...trench), ink, 2.4)
}

// 69. The valves are offset in depth. Long ribs meet behind the pearl
// bed, with the soft scalloped mantle draped over the forward lip.
function oyster(p: Brush) {
  const { pair, move, path, line, shade, grad, oval, dot, wing, pose, stage } = p
  if (stage) pair(80, () => {
    for (const [x, y, a, h] of [[16, 53, .28, 45], [36, 55, .5, 40], [45, 76, .84, 34], [46, 94, 1.34, 28]]) {
      crystal(p, x, y, a, h, jade)
    }
    if (stage === 2) {
      p.band('M38 132Q82 112 61 76Q47 60 63 45', 5, shade(43, 121, ...sea))
      for (const [x, y, r] of [[66, 91, 7], [62, 78, 5], [59, 65, 4], [63, 45, 8]]) {
        dot(x, y, r, grad(x - 2, y - 3, r * 1.6, ...nacre), ink, 2)
      }
      p.spark(63, 33 + wing * 3, 7, '#94ffe3')
    }
  })
  move(80, 103, 0, () => {
    for (const i of [-3, 3, -2, 2, -1, 1, 0]) {
      move(0, 0, i * (.306 + .009 * wing), () => {
        path('M-6 -1Q-18 -42 -16 -68C-16 -91 15 -91 16 -69Q18 -43 6 -1Z',
          p.sweep(-16, -57, 16, -65, ...sea, ...jade), ink, 2.9)
        path('M0 -7Q-13 -35 -10 -62Q0 -87 10 -62Q12 -37 0 -7Z',
          shade(-71, -13, ...nacre, sea[1]), ink, 1.8)
        line('M-10 -72Q-3 -82 8 -75M-4 -59L-2 -34', ivory, 2.3)
        dot(0, -66, 2.6, ivory)
      }, 1 - .024 * Math.abs(i))
    }
  }, 1, 1 - .067 * pose)
  oval(80, 100, 60, 30, shade(69, 131, ...sea), ink, 3.4)
  oval(80, 99, 54, 24, grad(80, 90, 52, '#2c2358', '#5e2a76', '#fa8ebc', ivory), ink, 2.4)
  pair(80, () => {
    plate(p, 'M25 83L35 58L49 51L58 66L43 87Z', 53, 86, brass, 2.4)
    line('M35 79L50 65', sea[3], 3)
    for (const [x, y, r] of [[23, 90, 9], [37, 96, 6], [46, 100, 4]]) {
      dot(x, y, r, grad(x - 2, y - 4, r * 1.55, ...nacre), ink, 1.8)
      dot(x - 2, y - 3, r * .3, ivory)
    }
  })
  p.glow(79, 91, 38 + wing * 3, '#63ffbfb3')
  dot(79, 91, 20, grad(75, 81, 29, ...jade), ink, 2.3)
  p.star(67, 78, 7 + wing * 2)
  move(80, 112 - pose * 3, 0, () => {
    path('M-62 -14Q-2 16 62 -14Q54 35 0 34Q-54 35 -62 -14Z', shade(-6, 34, ...sea), ink, 3.2)
    pair(0, () => {
      line('M12 27L18 11M27 24L37 6M42 16L51 -3', '#96ffe1', 2.5)
    })
    path('M-63 -18Q-45 -10 -32 -12L-15 -6Q0 2 16 -7L31 -12Q49 -9 63 -18Q64 1 45 3Q40 18 19 11Q0 28 -19 11Q-41 18 -45 3Q-64 1 -63 -18Z',
      shade(-13, 18, ...nacre), ink, 2.6)
    line('M-53 -8L-41 -2L-32 -5L-16 4L0 2L17 4L33 -5L44 -2L54 -9', ivory, 2.6)
    p.gem(0, 11, 10, jade)
  })
}

// 70. Four pairs of arms, from the distant raised tips to the two
// foreshortened coils. A flooded citadel is embedded in the mantle.
function kraken(p: Brush) {
  const { pair, move, path, line, shade, grad, band, oval, dot, wing, pose, stage } = p
  if (stage === 2) pair(80, () => {
    path('M22 83C75 68 34 23 57 16Q73 7 71 31L65 25Q65 59 74 61Q62 91 39 97Z',
      shade(15, 94, ...abyss), ink, 2.7)
    line('M57 26Q53 43 63 59', '#9980ff', 2.8)
    dot(41, 17 + 4 * wing, 5, abyss[1], ink, 2)
  })
  pair(80, side => {
    move(28, 86, .084 * wing * side + .08 * pose, () => {
      path('M-6 12C58 5 47 -63 16 -49Q0 -41 14 -27Q13 -43 24 -37C43 -20 14 -9 -5 -14Z',
        shade(-48, 9, ...cobalt), ink, 3)
      line('M8 1Q40 -11 34 -31', '#ab99ff', 3.2)
      for (const [x, y, r] of [[12, 2, 5], [22, -6, 4], [29, -15, 3]]) stud(p, x, y, r, rose)
    })
    band('M11 104Q53 149 67 110Q73 89 57 96', 12, shade(91, 126, ...abyss))
    line('M32 118Q56 134 65 111', '#f59bd4', 3)
    if (stage) {
      path('M2 133Q31 149 64 120L59 131L74 126Q69 149 35 150L16 146L1 151Z', shade(123, 151, ...ice, cobalt[2]), ink, 2.7)
      line('M30 143Q50 144 61 136', ivory, 2.5)
    }
  })
  path('M34 66Q26 21 76 21C129 13 139 63 119 90L123 111Q84 139 37 110L44 95Z', grad(62, 39, 82, ...cobalt), ink, 3.6)
  pair(80, () => {
    plate(p, 'M7 39L11 19H19V25H26V18H34V31L29 49Z', 19, 49, iron, 2.6)
    line('M16 31V37M25 33V39', '#52ffed', 2.7)
    for (const [x, y, r] of [[35, 52, 4], [30, 61, 2.5], [39, 62, 2]]) {
      dot(x, y, r, '#afa5fe', ink, 1.6)
    }
  })
  plate(p, 'M62 34L65 11H73V17H81V9H90V16H98V35L85 42Z', 9, 42, midnight, 2.5)
  path('M72 34V26Q80 16 88 26V35Z', shade(22, 36, ...sea), ink, 2)
  line('M78 23V35M72 29H88', dark, 1.8)
  pair(80, side => {
    path('M1 74Q22 69 42 61Q38 103 5 96Z', shade(61, 95, ...abyss), ink, 2.6)
    p.glare(20, 78 - pose * 2, 1, 1.22, '#ffba34')
    move(31, 101, .045 * wing * side, () => {
      path('M-20 4Q-11 -24 14 -26C55 -32 40 21 16 6Q32 6 28 -6C20 -17 11 13 -10 22Z', shade(-27, 19, ...cobalt), ink, 3)
      line('M-5 6Q12 -17 18 -12', '#fe9ed9', 4.4)
      for (const [x, y] of [[-2, 5], [7, -4], [17, -10]]) dot(x, y, 3.4, rose[1], ink, 1.7)
    })
    move(9, 103, .11 * wing * side - .06 * pose, () => {
      path('M-9 -4Q7 -10 20 11Q31 36 42 26Q50 17 39 17C54 3 64 38 39 41Q14 45 3 24L-6 18Z',
        shade(-5, 41, ...cobalt), ink, 3)
      line('M2 10Q18 39 41 34', '#f59acf', 4)
      for (const [x, y] of [[7, 14], [15, 25], [26, 32]]) oval(x, y, 4.5, 3.2, rose[1], ink, 1.8, .6)
    })
  })
  path('M68 91L80 85L93 91L84 112L79 119L75 105Z', shade(87, 117, ...brass), ink, 2.5)
  line('M80 91L82 104', ivory, 2)
  band('M106 119L136 76', 6, shade(76, 120, ...wood))
  path('M93 108L111 116L138 111L128 126L103 128Z', shade(108, 127, ...wood), ink, 2.5)
  line('M102 117L117 122L127 119', brass[1], 2)
}

// 71. The envelope is stitched in gores. Rigging carries the keel,
// with a propeller turning behind the brass engine hub.
function airship(p: Brush) {
  const { move, path, shade, line, band, dot, wing, pose, stage } = p
  if (stage) {
    path('M23 58L18 15L47 26L55 50ZM93 38L119 8L125 40Z', shade(11, 53, ...lacquer), ink, 2.8)
    line('M24 24L41 31M108 28L116 18', '#ffdf80', 2.6)
    for (const [x, y] of [[26, 117], [111, 134]]) {
      move(x, y + wing * 3, .33 + pose * .16, () => {
        path('M-8 -16L0 -12L9 -16L5 -6Q19 6 0 16Q-17 8 -6 -6Z', shade(-15, 15, ...midnight), ink, 2.6)
        line('M-8 0L7 0M-8 6L6 6', '#ff8d37', 2.6)
      })
    }
  }
  if (stage === 2) {
    fire(p, 91, 107, 1.09, 2.93)
    fire(p, 46, 115, .85, 3.12)
    fire(p, 119, 61, .89, 1.17)
    p.spark(136, 119 + wing * 4, 8, '#ff9634')
  }
  path('M99 42L148 21L141 48L151 56L128 69L110 64Z', shade(24, 70, ...lacquer), ink, 3)
  line('M124 39L141 31M126 55L139 50', brass[1], 3)
  band('M24 65L50 119M49 60L68 119M106 68L79 119M120 63L101 111', 3, '#ffd578')
  const bag = 'M12 58C12 11 86 3 119 38L139 54L111 78Q85 98 37 82Q12 74 12 58Z'
  path(bag, p.grad(55, 25, 75, ...lacquer), ink, 3.5)
  p.clip(bag, () => {
    path('M10 57Q48 -1 133 52Q63 30 12 63Z', shade(26, 60, ...porcelain), ink, 2)
    path('M9 61Q48 83 134 55Q74 106 9 61Z', shade(64, 85, ...porcelain), ink, 2)
    for (const d of ['M48 16Q7 54 46 89', 'M65 13Q35 56 68 93', 'M100 19Q117 52 93 88']) {
      band(d, 4, shade(19, 83, ...brass))
    }
    line('M28 36Q45 16 77 21M31 51L45 46', '#fff8cb', 3.3)
    line(bag, shade(16, 87, '#ffffff57', '#bf415200', '#281430a6'), 14)
    line(bag, ink, 6)
  })
  plate(p, 'M7 60L20 45L26 64L22 75Z', 47, 74, brass)
  band('M25 61Q60 62 134 55', 4, '#eda541')
  for (const x of [52, 99, 116]) stud(p, x, x === 52 ? 60 : 57, 4.6, iron)
  path('M30 103L94 104L110 93L108 117L89 134L53 134L37 119Z', shade(99, 133, ...wood), ink, 3)
  plate(p, 'M28 100L97 101L113 91L108 106L85 115H35Z', 97, 115, brass, 2.8)
  for (const x of [44, 68, 89]) {
    dot(x, 114, 7, shade(109, 121, ...sea), ink, 2.5)
    line(`M${x - 3} 113l3 -3`, ivory, 1.7)
  }
  line('M48 124L58 129H85L98 119', '#ffb547', 2.6)
  band('M104 92L128 81L120 62', 9, shade(65, 102, ...copper))
  move(128, 81, wing * .67 + 2 * pose, () => {
    radial(p, 3, () => {
      plate(p, 'M-4 -4L-7 -18Q-6 -30 7 -22L4 -7Z', -24, -5, iron, 2.3)
      line('M-3 -18L4 -16', lacquer[2], 3)
    })
  })
  stud(p, 128, 81, 10)
}

// 72. A silk loom in a lacquered frame. Alternating warp threads pass
// in front of the weft, which feeds a continuous roll of cloud brocade.
function loom(p: Brush) {
  const { pair, box, move, path, line, shade, band, stage, wing, pose } = p
  pair(80, side => {
    if (stage) move(41, 39, .04 * side * wing, () => {
      path('M-8 6Q14 -5 25 -21L24 21C11 44 39 47 24 79L17 66L7 80Q18 62 6 44L-3 23Z',
        shade(-21, 80, ...snow, ...sea), ink, 2.7)
      line('M10 7Q26 3 22 22L14 37L20 52M5 12L15 9', '#4876af', 2.2)
      line('M16 3L21 -10M18 43L23 52', ivory, 2.3)
    })
    if (stage === 2) {
      crystal(p, 32, 43, .36, 38, snow)
      crystal(p, 44, 52, .63, 43)
      arc(p, 'M44 128L66 118L60 111L73 95L63 73', '#56f4ff', 3)
    }
    plate(p, 'M24 142L30 126L34 28H50L54 120L67 134V143Z', 29, 143, midnight, 3.2)
    line('M42 33V121L52 136', '#bb7861', 3.2)
    for (const y of [49, 77, 118]) box(32, y, 22, 8, 3, shade(y, y + 8, ...brass), ink, 2.1)
    stud(p, 42, 134, 4, sea)
    p.gem(42, 25, 10, jade)
  })
  box(47, 42, 66, 75, 5, shade(42, 116, ...midnight), ink, 3)
  for (let i = 0; i < 13; i++) {
    const x = 50 + i * 5
    line(`M${x} 43l${i % 2 ? 2 : -2} 39L${x} 109`, i % 2 ? '#87dfea' : '#fff3b9', 2)
  }
  band('M22 36H138', 8, shade(30, 41, ...wood))
  box(45, 24, 69, 27, 11, shade(24, 51, ...sea, cobalt[2]), ink, 2.5)
  for (let i = 49; i <= 103; i += 6) line(`M${i} 29l6 18`, '#e3ffff', 1.8)
  pair(80, () => {
    box(28, 20, 11, 35, 4, p.sweep(28, 0, 39, 0, ...brass), ink, 2.4)
    stud(p, 57, 36, 7, sea)
  })
  move(80, 69 + 6 * pose + wing * 2, 0, () => {
    box(-43, -9, 86, 18, 3, shade(-9, 9, ...copper), ink, 2.6)
    for (let x = -33; x <= 33; x += 6) box(x - 1.6, -6, 3.2, 12, 1, dark, ivory, 1.1)
    pair(0, () => stud(p, 42, 0, 6.4, jade))
  })
  band('M25 111H134', 13, shade(105, 118, ...wood))
  move(80, 107, -.07 * wing, () => {
    const silk = 'M-26 -4H26C40 17 8 22 35 40L-20 42C-47 21 -12 20 -26 -4Z'
    path(silk, shade(-2, 44, cobalt[3], sea[2], snow[1], sea[2], cobalt[2]), ink, 2.8)
    p.clip(silk, () => {
      for (const x of [-21, 19]) line(`M${x} -3c14 21 -18 26 9 46`, brass[1], 3)
      line('M-30 34L29 32M-35 11L39 10', ivory, 2.1)
      line('M-16 20L-4 13L9 19L-4 28ZM-4 14V28M9 19L22 19M-26 20H-16', cobalt[2], 2.7)
      p.star(-4, 20, 6)
    })
  })
  plate(p, 'M23 91L42 83H109L128 96L108 104H37Z', 84, 105, brass, 3)
  box(44, 90, 64, 8, 4, dark, ink, 1.6)
  move(69 + 12 * pose, 94, 0, () => {
    path('M-20 0Q0 -16 20 0Q0 15 -20 0Z', shade(-8, 8, ...cobalt), ink, 2)
    line('M-10 0H10', ivory, 2.3)
  })
  stud(p, 119, 113, 14, iron)
}

const voltaic = ['#ffffd5', '#ebff60', '#84cc31', '#156563']

// 73. A commutator inside a pair of horseshoe magnets. The windings
// bridge the field shoes and the terminals sit on porcelain petticoats.
function dynamo(p: Brush) {
  const { pair, move, box, oval, path, line, shade, dot, wing, pose, stage } = p
  if (stage) {
    arc(p, 'M37 20L62 9L57 22L83 12L77 26L98 11L96 21L123 20', '#dbfa34', 4.7)
    pair(80, () => {
      plate(p, 'M36 97L53 73L59 53L70 62L64 96L47 108Z', 53, 108, iron)
      line('M57 92L63 68', voltaic[1], 3.2)
      if (stage === 2) {
        arc(p, 'M44 22L70 39L57 44L73 65L61 63L70 88L58 86L72 123L54 113L64 143', '#eaff27', 4)
        p.spark(55, 65 + wing * 5, 8, '#faff59')
      }
    })
  }
  plate(p, 'M16 145L26 121H134L144 145Z', 121, 145, iron, 3.3)
  box(45, 132, 70, 14, 3, shade(132, 146, ...midnight), ink, 2.4)
  for (let x = 54; x < 112; x += 9) line(`M${x} 137l-3 5`, voltaic[1], 2.8)
  pair(80, () => {
    p.band('M21 69L42 55V21', 11, shade(21, 67, ...iron))
    for (const y of [29, 39, 49]) {
      path(`M30 ${y}l5 -6h14l5 6q-10 7 -24 0Z`, shade(y - 6, y + 4, ...snow), ink, 2.3)
    }
    stud(p, 42, 18, 8.6, brass)
    plate(p, 'M22 50H54L62 70L51 86L62 121L53 136H17L11 126L26 102Z', 50, 135, midnight, 3)
    move(44, 106, -.36, () => {
      box(-14, -24, 28, 52, 6, p.sweep(-14, 0, 14, 0, ...iron), ink, 2.7)
      for (let y = -17; y <= 18; y += 7) oval(0, y, 19, 6.8, shade(y - 7, y + 6, ...copper), ink, 1.9)
      line('M-11 -17L-11 16', '#fff7acb3', 2.6)
    })
    stud(p, 50, 66, 5, voltaic)
  })
  move(80, 77, 0, () => {
    dot(0, 0, 46, shade(-46, 46, ...iron), ink, 3.3)
    dot(0, 0, 39, dark, ink, 2.1)
    radial(p, 8, () => {
      plate(p, 'M-12 -37H12L7 -26H-7Z', -37, -26, voltaic, 1.8)
      line('M-4 -41H4', dark, 2)
    }, wing * .23 + pose * .43)
    pair(0, () => {
      plate(p, 'M31 -38L41 -31Q58 -2 39 31L29 37L20 25Q42 2 22 -24Z', -38, 36, voltaic, 2.8)
      line('M30 -22Q44 -1 31 20', '#1c5867', 2.6)
      stud(p, 38, 0, 4.6, copper)
    })
    p.glow(0, 0, 31 + pose * 7, '#ccff2ab3')
    dot(0, 0, 23, shade(-23, 24, ...copper), ink, 2.8)
    radial(p, 6, () => line('M-4 -19L4 -19', ivory, 1.8), wing * .6 + pose * .8)
    dot(0, 0, 16, dark, ink, 2)
    if (stage === 2) pair(0, () => arc(p, 'M2 37L13 26L4 27L15 14', '#faff39', 2.6))
  })
}

// 74. The near saw runs over a stack of freshly cut logs. The hooked
// timber jaws open about a common pin above the feed rollers.
function sawmill(p: Brush) {
  const { move, path, line, shade, dot, box, band, pair, stage, wing, pose } = p
  const enamel = ['#fff6a1', '#cedf56', '#668634', '#334336']
  if (stage) {
    for (const [x, y, a] of [[20, 66, .2], [49, 60, -.24]]) move(x, y, a, () => {
      box(-9, -42, 18, 46, 6, p.sweep(-9, 0, 9, 0, ...wood), ink, 2.7)
      line('M-3 -34V-9M4 -31V-19', '#ffb655', 2.4)
      p.oval(0, -41, 10, 6, brass[0], ink, 2.5)
      p.oval(0, -41, 5, 2.4, '', wood[2], 1.7)
      if (stage === 2) p.leaf(4, -25, 20, .95, lime, ink)
    })
  }
  if (stage === 2) {
    for (const [x, y, a] of [[17, 47, -.8], [58, 15, .55], [94, 13, 1.7], [145, 79, .6], [16, 138, -2.3]]) {
      move(x, y + wing * 3, a, () => plate(p, 'M-3 6L-5 -4L3 -10L5 5Z', -9, 6, wood, 1.8))
    }
    arc(p, 'M9 110L13 129L20 123L27 141L39 136L51 149', '#eeff56', 3)
  }
  box(33, 103, 110, 42, 19, shade(103, 145, ...midnight), ink, 3.4)
  for (const x of [56, 83, 111, 127]) move(x, 124, wing * .33, () => {
    dot(0, 0, 15, shade(-15, 15, ...iron), ink, 2.2)
    radial(p, 6, () => line('M0 -12V-8', dark, 3))
    stud(p, 0, 0, 5, wood)
  })
  plate(p, 'M46 74L66 60L119 62L142 81L147 111L102 108L74 118L35 106Z', 61, 116, enamel, 3.3)
  path('M93 94H141L144 108L88 110Z', dark, ink, 2.1)
  for (const x of [99, 115, 131]) line(`M${x} 97l-6 9`, '#ffcb47', 6)
  // The lower arc of the clamp sits behind the cut end of the log.
  band('M78 85L91 48L106 40', 17, shade(41, 85, ...iron))
  move(107, 43, .25 * pose + .07 * wing, () => {
    path('M-3 2L18 20L32 10L24 32L4 33L-14 13Z', shade(4, 33, ...iron), ink, 3)
    line('M6 17L14 25L22 23', ivory, 2.2)
  })
  move(119, 50, -.27, () => {
    box(-8, -15, 35, 30, 8, shade(-15, 15, ...wood), ink, 3)
    line('M0 -9H21M5 7H23', '#fca44a', 2)
    dot(-3, 0, 16, shade(-15, 16, ...porcelain), ink, 2.7)
    dot(-3, 0, 10, '', wood[2], 2.2)
    line('M-3 0L-2 -4Q6 1 -4 6M3 -6L8 -12', wood[2], 2.1)
  })
  move(106, 43, -.2 * pose, () => {
    plate(p, 'M-13 4L-5 -20L20 -28L31 -12L18 -16L15 -8L8 -11L5 3Z', -28, 5, iron, 2.8)
    line('M-4 -12L0 -17L15 -21', ivory, 2)
  })
  plate(p, 'M35 75L46 45L83 39L100 61L91 87L51 90Z', 41, 89, enamel)
  path('M43 61L72 65L94 56L89 74L73 83L45 77Z', shade(60, 80, ...midnight), ink, 2.6)
  pair(71, () => p.glare(12, 69, 1, .72, '#ff7631'))
  for (const x of [51, 64, 77]) line(`M${x} 56l5 -7`, '#384638', 3)
  move(45, 99, wing * .6 + pose * 1.5, () => {
    radial(p, 12, () => {
      path('M-10 -26L-3 -37L12 -36L5 -31L9 -24Z', shade(-37, -25, ...iron), ink, 2.3)
      line('M-4 -33H3', ivory, 1.8)
    })
    dot(0, 0, 29, p.sweep(-24, -19, 18, 20, ...iron, snow[1]), ink, 2.7)
    dot(0, 0, 22, '', midnight[3], 2.2)
    radial(p, 6, () => line('M-5 -24L2 -24', ivory, 2.6))
    dot(0, 0, 18, shade(-17, 18, ...rust), ink, 2.5)
  })
}

// 75. The dial stays level above an open, swinging pendulum. The
// belfries extend first, followed by a pair of frozen clockwork wings.
function belltower(p: Brush) {
  const { pair, move, path, shade, line, dot, box, band, stage, wing, pose } = p
  pair(80, () => {
    if (stage === 2) {
      move(23, 88, -.07 * wing - pose * .1, () => {
        path('M0 -13L13 -53L44 -65L38 -41L43 -45L36 -17L29 -24L22 6Z', shade(-64, 5, ...ice, ...cobalt), ink, 2.8)
        line('M9 -17L24 -44L37 -55M17 -11L31 -31', ivory, 2.3)
      })
      p.spark(56, 17 + 3 * wing, 6, '#69e7ff')
    }
    if (stage) {
      plate(p, 'M35 133L39 67H60L64 135Z', 69, 134, cobalt)
      path('M32 70L50 35L67 70Z', shade(39, 69, ...snow), ink, 2.7)
      line('M41 63L49 58L57 64', '#4966ae', 2.1)
      stud(p, 50, 38, 4, brass)
      box(41, 74, 18, 29, 9, shade(74, 103, dark, cobalt[3]), ink, 2)
      move(50, 77, .16 * wing, () => {
        dot(0, 17, 3.3, brass[1], ink, 1.6)
        plate(p, 'M-8 15Q-5 11 -5 6A5 5 0 0 1 5 6Q5 11 8 15Z', 1, 15, brass, 1.8)
        line('M-4 12H4', ivory, 1.5)
      })
    }
    plate(p, 'M25 145L26 61L44 58L51 128L62 145Z', 60, 145, cobalt, 3.2)
    line('M34 86V122M42 81L45 121', '#a9dafa', 2.3)
    box(24, 118, 28, 10, 2, shade(118, 128, ...brass), ink, 2.3)
    box(22, 133, 37, 9, 3, shade(133, 142, ...iron), ink, 2)
  })
  plate(p, 'M16 148L26 135H134L144 148Z', 135, 148, midnight)
  line('M24 143H136', '#c3f9ff', 2.4)
  path('M52 141V76H108V141L97 137V98Q80 72 63 98V137Z', shade(79, 139, ...brass), ink, 2.9)
  path('M63 136V97Q80 68 97 97V136Z', shade(92, 136, dark, cobalt[3], sea[3]), ink, 2)
  move(80, 77, .23 * wing + .13 * pose, () => {
    band('M0 0V44', 4.6, brass[1])
    dot(0, 44, 12, shade(32, 56, ...brass), ink, 2.7)
    p.gem(0, 44, 7, ice)
  })
  move(43, 105, -.29 * wing, () => {
    radial(p, 8, () => box(-4, -21, 8, 11, 1, shade(-21, -10, ...brass), ink, 2))
    dot(0, 0, 16, shade(-17, 16, ...copper), ink, 2)
  })
  band('M109 68V122', 5, shade(71, 118, ...brass))
  for (const y of [89, 96, 103, 110]) line(`M105 ${y}l8 -3`, ivory, 1.9)
  plate(p, 'M95 118L111 103L127 117L119 137H101Z', 106, 137, iron)
  path('M29 50L49 29L80 7L108 24L132 50L106 58H52Z', shade(10, 57, ...cobalt), ink, 3.2)
  path('M27 50L48 25L80 7L113 24L133 50L114 42L111 56L102 34L80 24L55 38L47 53L45 43Z',
    shade(9, 52, ...snow), ink, 2.5)
  move(80, 53, 0, () => {
    dot(0, 0, 36, shade(-36, 36, ...brass), ink, 3.1)
    dot(0, 0, 31, p.grad(-9, -12, 47, ...snow), ink, 2.3)
    radial(p, 12, i => line(i % 3 ? 'M0 -27V-23' : 'M0 -28V-19', cobalt[3], i % 3 ? 2.2 : 3.6))
    dot(0, 0, 17, '', cobalt[2], 1.6)
    move(0, 0, -.11 * wing - .54 * pose, () => {
      path('M-4 2L-2 -20L1 -26L4 -20L3 2Z', midnight[3], ink, 1.4)
      line('M0 0L17 12', '#763f51', 4)
    })
    stud(p, 0, 0, 6)
    line('M-27 -15Q-18 -31 0 -31', '#ffffffcf', 3.3)
  })
  pair(80, () => {
    path('M25 73L32 64L43 65L39 85L35 77L31 91Z', shade(64, 88, ...ice), ink, 2.3)
    line('M31 72L32 80', ivory, 1.9)
  })
}

export const bodies = {
  angler, urchin, coral, nautilus, kelp,
  walrus, diver, ray, oyster, kraken,
  airship, loom, dynamo, sawmill, clocktower: belltower,
} satisfies Partial<Record<keyof typeof rushExpansion, Illustration>>

type PartId = (typeof rushExpansion)[keyof typeof bodies]['phases'][number]['part']['id']

export const organs = {
  // 61 · The bulb, cage and gill are attached to the stalk, jaw and flank.
  lureBulb(p) {
    p.path('M-11 -5Q-9 -14 -4 -14L0 -10L6 -14L11 -6L0 2Z', p.shade(-14, 2, ...trench), ink, 2)
    p.dot(0, 2, 12, p.grad(-3, -2, 16, ivory, '#baffea', '#3ff8fc', '#1562c5'), ink, 2)
    p.star(0, 2, 7 + p.wing, ivory)
    p.oval(-6, -4, 3.5, 1.8, '#fff', '', 0, -.62)
  },
  fangCage(p) {
    p.oval(0, 0, 14, 13, p.shade(-13, 13, ...reef), ink, 2)
    p.oval(0, 0, 12, 10, dark)
    p.pair(0, () => {
      p.path('M2 -11L11 -8L6 6ZM1 10L6 0L10 8Z', p.shade(-11, 10, ...porcelain), ink, 1.4)
    })
    p.path('M-3 -11H3L0 1Z', ivory, ink, 1.2)
  },
  abyssGill(p) {
    p.path('M-10 -8Q0 -18 9 -10Q19 2 6 13L-6 10L-13 0Z', p.shade(-13, 13, ...sea, trench[2]), ink, 2)
    for (let i = -1; i <= 1; i++) p.move(i * 6, 0, -.23, () => {
      p.path('M-2 -9Q6 0 -2 9Q0 0 -2 -9Z', trench[3], ink, 1)
      p.line('M-3 -5L-2 1', ivory, 1.3)
    })
  },

  // 62 · A live spine, a hollow foot and a needle-ringed pupil.
  shockSpine(p) {
    p.move(0, 0, -.68, () => {
      p.oval(0, 5, 11, 8, p.shade(-3, 13, ...abyss), ink, 2)
      p.path('M-7 4L0 -15L7 5L0 10Z', p.sweep(-7, 0, 7, 0, ...violet), ink, 1.8)
      p.line('M0 -9L-3 0H2L-1 6', '#fff485', 2)
    })
  },
  tubeFoot(p) {
    p.path('M-9 -10Q-4 -15 8 -12L4 0L11 7L-8 10Q-13 4 -9 -10Z', p.shade(-12, 10, ...violet), ink, 2)
    p.line('M-7 -8L4 -6M-7 -4L3 -2', abyss[2], 1.8)
    p.oval(1, 7, 12, 7, p.shade(0, 14, ...nacre), ink, 2, -.19)
    p.oval(1, 7, 7, 3.4, dark, abyss[2], 1.5, -.19)
    p.line('M-4 4L2 3', ivory, 1.6)
  },
  urchinEye(p) {
    radial(p, 10, () => p.path('M-4 -8L0 -15L4 -8Z', p.shade(-15, -8, ...violet), ink, 1.6))
    lens(p, 10, flame)
    p.oval(0, 0, 3.2, 8 + p.wing, dark)
    p.dot(-3, -4, 2.3, ivory)
  },

  // 63 · The buds and cup repeat the coral branches and fluted cuffs.
  coralBud(p) {
    p.band('M0 10L-1 -9M-1 4L-9 -3M0 1L9 -4', 4, reef[2])
    for (const [x, y] of [[-9, -3], [0, -9], [9, -4]]) {
      p.dot(x, y, 5, p.grad(x - 2, y - 3, 7, ...reef), ink, 1.7)
      p.dot(x - 1.4, y - 1.5, 1.6, ivory)
    }
    p.path('M-7 5L0 9L7 4L5 12L-2 14Z', p.shade(4, 14, ...porcelain), ink, 1.7)
  },
  calyx(p) {
    p.path('M-13 -7L13 -7Q10 7 5 12L-4 14Q-10 9 -13 -7Z', p.shade(-8, 14, ...porcelain), ink, 2)
    p.line('M-6 -3L-3 9M0 -2V11M6 -3L3 8', '#ad5450', 1.7)
    p.oval(0, -7, 13, 6.5, p.shade(-14, 0, ...porcelain), ink, 1.9)
    p.oval(0, -7, 9, 3.8, p.shade(-3, -11, ...reef), ink, 1.3)
    p.dot(-3, -7, 1.5, ivory)
  },
  reefHeart(p) {
    p.path('M0 14C-28 -5 -8 -20 0 -9C9 -21 27 -4 0 14Z', p.grad(-5, -8, 22, ...reef), ink, 2.3)
    p.line('M-9 0L-5 0L-2 -5L1 5L4 -1H9', ivory, 2)
    p.oval(-7, -8, 3, 1.6, '#fff', '', 0, -.4)
  },

  // 64 · A flooded chamber, the striped siphon and an ice-crusted hood.
  chamber(p) {
    lens(p, 14, snow)
    p.path('M-11 -1Q-6 -5 0 -1T11 -1A11 11 0 0 1 -11 -1Z', p.shade(-3, 12, ...sea), ink, 1.6)
    p.line('M0 0L-5 10M4 1L6 8', ivory, 1.6)
    bubble(p, 3, -6, 4)
  },
  siphuncle(p) {
    p.move(0, 0, -.38, () => {
      p.path('M-9 -9L9 -11L12 8L-9 10Z', p.shade(-11, 10, ...cobalt), ink, 2)
      p.line('M0 -8L1 7M6 -9L7 6', ivory, 2.1)
      p.oval(-7, 1, 7, 11, p.shade(-10, 12, ...snow), ink, 2)
      p.oval(-7, 1, 3.8, 7.2, dark, ink, 1.3)
      p.line('M-8 -3L-9 1', sea[1], 1.6)
    })
  },
  nautilusHood(p) {
    plate(p, 'M-14 8Q-14 -11 1 -13L13 -6L8 -3L14 9L1 5Z', -13, 9, cobalt, 2)
    p.path('M-9 7L-5 12L-2 6L2 14L6 7Z', p.shade(5, 14, ...ice), ink, 1.5)
    p.line('M-9 2L-3 -6L3 0L7 -4M-4 -6L-1 -10', ivory, 2)
  },

  // 65 · Root fingers wrap around the rock, with a gold float above.
  holdfast(p) {
    plate(p, 'M-14 6L-9 -5L1 -8L11 -4L14 8L6 13L-8 12Z', -8, 13, basalt, 2)
    p.path('M-4 -13H5L4 -5L11 1L10 9L5 2L2 1L0 12L-4 3L-10 8L-9 -1L-3 -6Z',
      p.shade(-13, 11, ...frond), ink, 1.8)
    p.line('M0 -10V-2L-6 2M0 -2L6 1', '#edff96', 1.7)
  },
  bladder(p) {
    p.path('M-11 -5L-4 -14L1 -9L10 -13L10 1L0 6Z', p.shade(-13, 5, ...frond), ink, 2)
    p.oval(-1, 2, 11, 12, p.grad(-5, -4, 17, '#ffffcc', '#ffec64', '#f99829', '#9d462b'), ink, 2, .3)
    p.oval(-6, -3, 3.5, 2, ivory, '', 0, -.83)
    p.line('M0 10Q6 9 7 2', '#ffe890', 1.8)
  },
  kelpBlade(p) {
    p.path('M-12 11L-10 -3L-6 0L-3 -10L0 -6L12 -13L11 0L7 -2L7 6L2 4L0 11Z',
      p.sweep(-7, -6, 7, 7, ...lime), ink, 2)
    p.line('M-11 13L7 -7M-5 6L1 6M0 0V-5', ivory, 1.8)
  },

  // 66 · A capped tusk, a fan of bristles and the harness buckle.
  walrusTusk(p) {
    p.path('M-10 -8L9 -10Q13 5 -4 15Q-1 5 -10 -8Z', p.sweep(-7, 1, 9, 0, ...porcelain), ink, 2.1)
    p.line('M4 -4Q6 2 0 10', '#bcffff', 2.4)
    plate(p, 'M-12 -11L7 -14L11 -6L-8 -2Z', -13, -2, brass, 1.8)
    stud(p, -2, -8, 3, cobalt)
  },
  saltBristle(p) {
    p.oval(-3, -1, 10, 11, p.shade(-12, 10, ...porcelain), ink, 2)
    for (const y of [-6, 0, 6]) {
      p.path(`M-6 ${y - 2}L13 ${y * 1.8}L-5 ${y + 3}Z`, p.shade(y - 2, y + 4, ...snow), ink, 1.5)
      p.dot(-7, y, 1.8, dark)
    }
    p.star(8, -8, 4 + p.wing, '#b9faff')
  },
  haulHarness(p) {
    p.move(0, 0, -.63, () => {
      p.box(-7, -14, 14, 28, 2, p.sweep(-7, 0, 7, 0, ...wood), ink, 1.9)
      p.box(-11, -9, 22, 18, 4, p.shade(-9, 9, ...brass), ink, 2)
      p.box(-6, -5, 12, 10, 2, wood[2], ink, 1.5)
      p.line('M-9 0H2', brass[0], 2.8)
      p.dot(3, 0, 1.7, dark)
    })
  },

  // 67 · Corrugated hose, helmet grille and articulated pincer.
  airHose(p) {
    p.band('M-10 8C1 10 -6 -7 8 -8', 9, p.shade(-12, 12, ...sea))
    p.line('M-10 3L-8 13M-7 0L1 6M-4 -6L4 -1M1 -10L7 -4', ink, 2)
    p.oval(8, -7, 6, 8, p.shade(-14, 1, ...copper), ink, 1.9, -.45)
    p.oval(9, -7, 3, 5, dark, '', 0, -.45)
    bubble(p, -8, -8, 4)
  },
  diveHelmet(p) {
    p.dot(0, 0, 14, p.shade(-14, 14, ...brass), ink, 2)
    lens(p, 10.5, [ivory, '#ff9330', '#aa3340', dark])
    p.line('M-4 -10V10M4 -10V10M-10 0H10', ink, 3.4)
    p.line('M-4 -10V10M4 -10V10M-10 0H10', brass[1], 1.5)
    radial(p, 4, () => p.dot(0, -12, 1.4, ink), Math.PI / 4)
  },
  salvageClaw(p) {
    p.pair(0, () => p.move(0, -5, -.13 * p.pose, () => {
      plate(p, 'M0 -4L7 -6L14 5L11 14L4 18L7 9L2 6Z', -6, 18, iron, 1.8)
      p.line('M6 -2L10 5', ivory, 1.6)
    }))
    stud(p, 0, -6, 7, copper)
    p.line('M-3 -4L3 -8', ink, 1.9)
  },

  // 68 · Concentric electric plates and a hooked tail barb.
  rayDisc(p) {
    p.dot(0, 0, 14, p.shade(-14, 14, ...cobalt), ink, 2)
    p.dot(0, 0, 10.5, trench[3], sea[1], 1.5)
    radial(p, 8, () => p.line('M0 -13V-10', ivory, 1.4), p.wing * .21)
    p.path('M0 -10H7L2 -2H8L-5 11L-2 2H-8Z', p.shade(-10, 10, ivory, '#6affff'), ink, 1.5)
  },
  wingTip(p) {
    p.path('M-14 -9Q-1 -11 13 -3L5 1L11 6L-4 13Z', p.shade(-10, 12, ...ice, cobalt[2]), ink, 2)
    p.line('M-9 -5L2 -1M-9 -5L-2 8M-9 -5L4 5', cobalt[3], 1.7)
    p.line('M-8 -7L4 -3', ivory, 1.6)
    p.dot(-7, -4, 3.5, sea[1], ink, 1.5)
  },
  barbedTail(p) {
    p.path('M-12 12L-7 0L-13 -3L-1 -6L-3 -10L13 -13L9 4L6 0L0 11L-3 6Z',
      p.sweep(-7, -6, 7, 6, ...cobalt), ink, 2)
    p.line('M-8 9L1 -1L-3 -2L9 -9', '#9bffff', 2)
    p.line('M2 -9L8 -10', ivory, 1.6)
  },

  // 69 · The pearl is polished, while the mantle has a folded satin edge.
  pearl(p) {
    lens(p, 14, jade)
    p.line('M-9 6Q0 15 9 5', '#c3fff2', 1.9)
    p.star(-4, -5, 5 + p.wing)
    p.dot(5, -4, 1.8, ivory)
  },
  shellHinge(p) {
    p.move(0, 0, .59, () => {
      p.pair(0, () => {
        plate(p, 'M1 -9L9 -11L14 -4L10 8L1 11Z', -11, 11, brass, 1.8)
        stud(p, 8, -2, 3, sea)
      })
      for (const y of [-12, -4, 4]) {
        p.box(-4, y, 8, 9, 2, p.sweep(-4, 0, 4, 0, ...iron), ink, 1.6)
      }
    })
  },
  mantleSkirt(p) {
    p.path('M-12 -8Q0 -15 12 -8L14 5Q13 12 7 9Q0 18 -7 9Q-15 11 -14 4Z',
      p.shade(-11, 13, ...nacre), ink, 2)
    p.pair(0, () => {
      p.line('M3 -6L7 7M7 -5L11 5', '#82489e', 1.7)
      p.line('M1 -5L3 6', ivory, 1.6)
    })
    stud(p, 0, -6, 5, jade)
  },

  // 70 · A suction cup, a suspended droplet and a torn sail.
  sucker(p) {
    p.oval(0, 0, 14, 12, p.shade(-12, 12, ...rose), ink, 2, -.44)
    p.oval(0, 0, 9, 7, p.shade(7, -7, ...abyss), ink, 1.8, -.44)
    p.oval(0, 0, 5, 3, dark, '', 0, -.44)
    p.line('M-10 0Q-7 -8 2 -9', ivory, 2.3)
    p.line('M3 9L8 6', rose[1], 2)
  },
  inkSac(p) {
    p.path('M-3 -14Q-2 -11 -8 -6C-23 15 10 21 12 5Q13 -3 4 -13Z',
      p.grad(-5, -4, 17, ...abyss), ink, 2.1)
    p.line('M-5 -11H5M-5 -8H5', brass[1], 1.8)
    p.oval(-5, 0, 2, 4, porcelain[0], '', 0, .52)
    p.path('M-1 9Q7 5 4 -2Q10 7 3 10Z', '#a87bfa', '')
  },
  shipwreck(p) {
    p.move(0, 0, .54, () => {
      p.path('M-8 -9H8L13 5L6 2L5 8L-6 4L-11 8Z', p.shade(-9, 8, ...porcelain), ink, 1.8)
      p.line('M-7 -5H8M-7 -2H9', lacquer[2], 1.7)
      p.band('M0 -12V13M-10 -9H10', 2.1, wood[1])
      stud(p, 0, -8, 3.2)
    })
  },

  // 71 · A flame valve, a windowed cabin and the roots of the three blades.
  gasBag(p) {
    p.oval(0, 0, 14, 12, p.shade(-12, 12, ...lacquer), ink, 2)
    p.pair(0, () => p.line('M5 -11Q12 0 5 11', brass[1], 2.1))
    p.path('M-2 8Q-10 6 -6 -3L-3 0Q1 -3 0 -10Q12 3 3 8Z', p.shade(-10, 8, ivory, ...flame), ink, 1.6)
    p.star(0, 4, 3.5 + p.pose)
  },
  gondola(p) {
    p.path('M-10 0L-8 -11H8L10 0Z', p.shade(-11, 0, ...sea), ink, 2)
    p.line('M0 -10V0', ink, 2)
    plate(p, 'M-14 -1H14L9 10L1 13L-9 10Z', -1, 12, wood, 2)
    p.line('M-10 3H10M-7 7H7', brass[1], 1.6)
    stud(p, 0, 5, 4)
  },
  propeller(p) {
    radial(p, 3, () => {
      plate(p, 'M-2 1Q-12 -13 1 -14Q5 -14 3 -5L2 0Z', -14, 0, iron, 1.8)
      p.line('M-5 -10L2 -11', lacquer[2], 2.3)
    }, p.wing * .67 + 2 * p.pose)
    stud(p, 0, 0, 6, copper)
  },

  // 72 · The shuttle carries a spool. The heddle eyes lift alternate threads.
  shuttle(p) {
    p.move(0, 0, -.22, () => {
      p.path('M-15 0Q0 -19 15 0Q0 19 -15 0Z', p.shade(-10, 10, ...brass), ink, 2)
      p.box(-8, -4, 16, 8, 4, p.shade(-4, 4, ...sea), ink, 1.6)
      p.line('M-4 -3L-2 3M0 -3L2 3M4 -3L6 2', ivory, 1.4)
      p.line('M0 4Q0 13 10 9', snow[1], 1.7)
    })
  },
  warpBeam(p) {
    p.box(-11, -10, 22, 20, 5, p.shade(-10, 10, ...sea, cobalt[2]), ink, 2)
    for (const x of [-7, -3, 1, 5]) p.line(`M${x} -8l4 16`, ivory, 1.6)
    p.pair(0, () => {
      p.box(8, -12, 5, 24, 2, p.shade(-12, 12, ...wood), ink, 1.7)
      p.line('M10 -7V2', brass[1], 1.5)
    })
  },
  heddle(p) {
    p.box(-12, -12, 24, 24, 3, p.shade(-12, 12, ...copper), ink, 2)
    p.box(-9, -8, 18, 16, 1, dark, ink, 1.4)
    for (const x of [-6, 0, 6]) {
      const y = (x ? 1 : -1) * (2 + p.wing)
      p.line(`M${x} -9V9`, snow[1], 1.7)
      p.oval(x, y, 2.1, 3.3, sea[3], brass[0], 1.3)
    }
  },

  // 73 · The rotor follows the commutator, between ceramic and copper.
  rotor(p) {
    radial(p, 6, () => {
      p.path('M-3 -3L-6 -11L-3 -14H3L5 -10L2 -3Z', p.shade(-14, -3, ...voltaic), ink, 1.6)
      p.line('M-2 -10H2', dark, 1.5)
    }, p.wing * .6 + p.pose * .8)
    stud(p, 0, 0, 6.6, copper)
    p.dot(0, 0, 2.7, voltaic[1], ink, 1.3)
  },
  insulator(p) {
    p.box(-5, -14, 10, 28, 3, p.sweep(-5, 0, 5, 0, ...iron), ink, 2)
    for (const y of [-7, 0, 7]) p.move(0, y, 0, () => {
      p.path('M-12 3L-6 -4H6L12 3Q0 7 -12 3Z', p.shade(-4, 6, ...snow), ink, 1.7)
      p.line('M-6 0H4', ivory, 1.6)
    })
  },
  dynamoCoil(p) {
    p.move(0, 0, -.36, () => {
      p.box(-7, -13, 14, 26, 3, p.sweep(-7, 0, 7, 0, ...iron), ink, 2)
      for (const y of [-8, -3, 2, 7]) {
        p.oval(0, y, 12, 4.2, p.shade(y - 4, y + 4, ...copper), ink, 1.5, -.08)
        p.line(`M-7 ${y}l3 -1`, ivory, 1.4)
      }
      p.line('M9 -7L4 0H9L3 8', voltaic[1], 2.3)
    })
  },

  // 74 · The tooth ring, knurled roller and two opposed hook jaws.
  sawDisc(p) {
    p.move(0, 0, p.wing * .6 + p.pose * 1.5, () => {
      radial(p, 8, () => {
        p.path('M-6 -8L0 -15L6 -14L3 -8Z', p.shade(-15, -8, ...iron), ink, 1.5)
      })
      p.dot(0, 0, 10.5, p.sweep(-8, -8, 8, 8, ...iron), ink, 1.6)
      radial(p, 3, () => p.dot(0, -7, 1.7, dark))
      stud(p, 0, 0, 5, rust)
    })
  },
  feedRoller(p) {
    p.box(-11, -11, 22, 22, 6, p.shade(-11, 11, ...wood), ink, 2)
    for (const y of [-6, 0, 6]) {
      p.line(`M-9 ${y - 2}l8 4l10 -4`, ink, 4.8)
      p.line(`M-9 ${y - 2}l8 4l10 -4`, brass[1], 2.5)
    }
    p.pair(0, () => p.box(9, -10, 5, 20, 2, p.shade(-10, 10, ...iron), ink, 1.6))
  },
  timberClamp(p) {
    p.dot(1, 1, 10, p.shade(-9, 11, ...wood), ink, 2)
    p.dot(1, 1, 5, '', brass[0], 1.5)
    p.pair(0, () => p.move(0, -6, -.19 * p.pose, () => {
      plate(p, 'M0 -4L9 -6L14 3L11 14L3 18L7 8L4 9L7 2L0 3Z', -6, 17, iron, 1.8)
    }))
    stud(p, 0, -7, 5, brass)
  },

  // 75 · An enamel hand, the pallet fork and a chain-suspended weight.
  clockHand(p) {
    p.dot(0, 0, 14, p.shade(-14, 14, ...snow), ink, 2)
    radial(p, 4, () => p.line('M0 -12V-9', cobalt[3], 1.8))
    p.move(0, 0, -.11 * p.wing - .54 * p.pose, () => {
      p.path('M0 -14L4 -7L2 -2L1 5L-2 4L-3 -7Z', p.shade(-14, 4, ...cobalt), ink, 1.7)
      p.line('M0 0L10 7', lacquer[2], 3.2)
    })
    stud(p, 0, 0, 4)
  },
  escapement(p) {
    p.move(0, 0, -.29 * p.wing, () => {
      radial(p, 8, () => p.box(-2.4, -14, 5, 7, 1, p.shade(-14, -7, ...brass), ink, 1.4))
      p.dot(0, 0, 10, p.shade(-10, 10, ...brass), ink, 1.8)
      p.dot(0, 0, 6.5, midnight[3], ink, 1.4)
    })
    plate(p, 'M-10 -7L-6 -8L0 -2L6 -8L10 -7L3 2L2 12H-2L-3 2Z', -8, 12, iron, 1.6)
    stud(p, 0, 0, 3.7, cobalt)
  },
  counterweight(p) {
    p.oval(0, -9, 5, 6, dark, ink, 3)
    p.oval(0, -9, 5, 6, '', brass[1], 2)
    plate(p, 'M-8 -7H8L13 6L8 13H-8L-13 6Z', -7, 13, cobalt, 2.1)
    p.line('M-8 -4H8M-9 8H9', brass[1], 2.3)
    p.gem(0, 2, 6, ice, ink)
  },
} satisfies Record<PartId, Illustration>

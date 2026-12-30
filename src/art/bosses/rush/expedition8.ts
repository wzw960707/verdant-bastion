import type { rushExpansion } from '../../../game/rushExpansion'
import { type Brush, type Illustration, ink, brass, midnight, snow, sea, porcelain, lacquer } from '../../festival/brush'
import { flame, jade, lime, violet, ice, wood } from '../../paint'
import { ivory, dark, bark, basalt, iron, cobalt, rust, abyss, rose, lens, stud, plate, radial, arc, fire, crystal, blossom } from '../primitives'

// 76. Hinged femurs frame the valve. Keep the shin fittings fixed while
// the membranes fan open and the two feelers sweep past the steam vents.
function locust(p: Brush) {
  const { move, pair, path, line, shade, grad, band, oval, dot, wing, stage, pose } = p
  pair(80, side => {
    if (stage) move(16, 69, -.12 * wing - .12 * pose, () => {
      path('M0 4C7 -21 29 -50 51 -48Q56 -15 15 12Z', shade(-47, 9, ...snow, ...sea), ink, 2.8)
      line('M7 1L29 -22L47 -42M29 -22L22 -29M29 -22L42 -21M19 -11L32 -9', '#39708c', 2)
      line('M30 -36Q41 -45 47 -44', ivory, 2.4)
    })
    if (stage === 2) {
      for (const [x, y, r] of [[26, 34, 8], [34, 26, 10], [25, 15, 6]]) {
        dot(x, y + side * wing * 3, r, grad(x - 2, y - 5, r * 2, ...snow), '#3b5666', 1.7)
      }
      arc(p, 'M45 109L56 114L53 119L69 123', '#b8ff48', 3)
    }
    band('M13 93L54 50L41 116L52 138L64 140', 7, shade(50, 140, ...iron))
    plate(p, 'M8 86L34 51L55 39L60 53L40 87L17 102Z', 42, 100, lime)
    line('M26 77L42 56M36 79L47 64', '#145453', 2.6)
    stud(p, 54, 52, 8, brass)
    plate(p, 'M38 72L55 68L50 87L61 82L52 101L36 108Z', 70, 107, brass, 2.5)
    plate(p, 'M36 126L48 123L57 133L69 134L74 144H45Z', 123, 144, midnight, 2.6)
    line('M49 140H66', '#aeff50', 2)
    if (side > 0) for (const y of [107, 114, 121]) oval(42, y, 9, 4, shade(y - 4, y + 4, ...rust), ink, 1.9)
  })
  for (let i = 0; i < 4; i++) move(80, 128 - i * 15, 0, () => {
    path('M-21 -9H21L16 6L0 15L-16 6Z', shade(-9, 14, ...(i % 2 ? lime : midnight)), ink, 2.8)
    line('M-11 1L0 7L11 1', '#f0ff85', 2.2)
  }, .67 + .13 * i)
  pair(80, () => {
    move(19, 91, .16 * wing - .28 * pose, () => {
      band('M0 0L16 12L8 30', 5, '#719945')
      path('M12 15Q23 35 2 41L6 33L-2 34L5 17Z', shade(16, 41, ...lime), ink, 2.6)
      stud(p, 14, 14, 5)
    })
    move(13, 49, wing * .13, () => {
      band('M0 0Q-1 -29 -25 -36', 3.6, '#d58b34')
      stud(p, -25, -36, 5, lime)
    })
  })
  plate(p, 'M46 67L52 42Q74 27 103 39L115 65L104 96L79 111L53 95Z', 37, 108, lime, 3.6)
  pair(80, () => {
    move(24, 71 - 2 * pose, .42 + wing * .045, () => {
      oval(0, 0, 14, 21, shade(-19, 21, ...brass), ink, 3)
      oval(0, 0, 10, 17, grad(-3, -6, 23, ...lacquer), ink, 2)
      oval(-2, 3, 3, 9, dark)
      oval(-4, -7, 4, 5, ivory)
      for (const y of [-5, 1, 7]) dot(6, y, 1.5, '#ffcf79')
    })
  })
  path('M66 57L81 66L93 57L88 86L80 92L71 84Z', shade(58, 91, ...lime), ink, 2.4)
  line('M74 72L80 78L86 72M68 88L64 92M93 88L97 92', dark, 2.3)
}

const indigo = ['#c1daff', '#647bea', '#3c3295', '#251950']

// 77. The platen drops between brass guides. A fresh proof curls back
// over the rollers, with liquid ink pooling under the near edge.
function printer(p: Brush) {
  const { move, pair, path, line, shade, band, box, oval, dot, stage, wing, pose } = p
  if (stage) pair(80, () => move(42, 47, -.13 * wing, () => {
    path('M-24 0L-4 -34L31 -21L16 24Z', shade(-33, 23, ...porcelain), ink, 2.8)
    line('M-3 -26L21 -17M-7 -19L12 -12M-8 -12L7 -6', indigo[2], 2)
    path('M22 -25L31 -21L18 -15Z', ivory, ink, 1.6)
  }))
  if (stage === 2) {
    path('M10 106Q29 113 15 87Q6 66 17 62L28 75L39 118Q18 124 10 106ZM129 67L146 49Q153 63 139 81L129 111Z',
      shade(55, 121, ...indigo), ink, 2.7)
    for (const [x, y] of [[12, 44], [146, 33], [18, 130], [139, 128]]) {
      oval(x, y + 4 * wing, 4.5, 7, shade(y - 5, y + 6, ...indigo), ink, 1.7, x < 80 ? -.5 : .5)
      dot(x - 1, y - 2 + 4 * wing, 1.6, ivory)
    }
  }
  plate(p, 'M21 144L31 115L111 104L139 126L144 144Z', 111, 144, midnight, 3.3)
  box(38, 36, 84, 88, 4, shade(36, 124, ...wood), ink, 3)
  pair(80, () => {
    box(36, 42, 13, 85, 5, p.sweep(36, 0, 49, 0, ...iron), ink, 2.7)
    for (const y of [50, 105, 121]) box(33, y, 19, 8, 2, shade(y, y + 9, ...brass), ink, 2)
    stud(p, 49, 136, 4.4)
  })
  band('M81 50V21', 14, '#65829c')
  for (const y of [20, 27, 34]) line('M73 ' + y + 'l16 -4', dark, 2.4)
  move(80, 20, wing * .08 + pose * .13, () => {
    band('M-36 0H36', 5, '#f9a856')
    for (const x of [-36, 36]) stud(p, x, 0, 8, lacquer)
  })
  plate(p, 'M23 32H137L130 53L102 48H58L30 54Z', 32, 54, indigo)
  line('M31 38H129', '#d2faff', 2.1)
  pair(80, () => stud(p, 44, 44, 4.4))
  move(80, 73 + 6 * pose, 0, () => {
    box(-35, -22, 70, 46, 7, shade(-22, 23, ...midnight), ink, 3)
    pair(0, () => {
      p.glare(20, 9, 1, .74, '#75fbff')
      line('M21 -11H28M21 -5H28M22 1H26', '#b5cfff', 1.9)
    })
    box(-39, 19, 78, 9, 3, shade(19, 28, ...brass), ink, 2.4)
  })
  box(31, 105, 98, 22, 10, shade(105, 127, ...indigo), ink, 3)
  path('M57 106H111Q93 120 104 132Q112 147 98 150H42Q59 144 53 134Q45 119 57 106Z',
    shade(106, 149, '#93739b', ivory, '#fbd49f', ivory), ink, 2.7)
  line('M69 122H93M65 129H79M65 136H79', '#383277', 2.4)
  box(83, 127, 12, 13, 1, lacquer[2], ink, 1.3)
  line('M86 131H92L88 136', ivory, 1.5)
  path('M55 108H110L103 116Q101 124 95 118Q85 109 77 119Q72 126 68 118L57 117Z', shade(108, 122, ...indigo), ink, 1.9)
}

// 78. Cast iron on a tracked chassis. Only the hot inner barrel recoils,
// leaving the sight bracket, breech and ammunition cradle on the carriage.
function cannon(p: Brush) {
  const { pair, move, path, line, shade, grad, oval, box, wing, stage, pose } = p
  if (stage) pair(80, () => {
    plate(p, 'M30 98L37 63H47V51H58V65H69L70 105Z', 52, 105, basalt)
    line('M41 75H62M51 76V85M44 88H66', '#da7053', 2.3)
    if (stage === 2) {
      fire(p, 53, 55, .93, .16)
      fire(p, 60, 100, .6, .33)
    }
  })
  box(16, 109, 128, 36, 16, shade(110, 144, ...midnight), ink, 3.4)
  for (const x of [34, 64, 94, 125]) move(x, 127, wing * .12, () => {
    p.dot(0, 0, 14, shade(-14, 14, ...iron), ink, 2.7)
    radial(p, 6, () => line('M0 -11V-6', dark, 2.6))
    stud(p, 0, 0, 5, rust)
  })
  plate(p, 'M14 118L25 89L63 79L119 74L141 97L148 120L103 115L90 126L74 115Z', 79, 124, lacquer, 3.4)
  path('M76 104L113 91L132 94L138 110L108 106L90 118Z', shade(91, 116, ...basalt), ink, 2.3)
  line('M94 108L106 99L126 101', '#ffb949', 3)
  stud(p, 26, 108, 4.8)
  stud(p, 134, 100, 4.3)
  plate(p, 'M43 91L55 34L99 26L129 48L132 83L109 99Z', 28, 97, rust, 3.2)
  path('M62 37L73 19L108 17L116 37L91 44Z', shade(19, 43, ...lacquer), ink, 2.8)
  line('M77 26L99 24M107 31L99 33', '#ffec92', 2.4)
  plate(p, 'M84 44L114 40L132 59L128 80L110 92L82 79Z', 42, 91, iron)
  for (const [x, y] of [[110, 46], [111, 85], [128, 63]]) stud(p, x, y, 3.5)
  move(62 + pose * 7, 67 + pose * 2, -.13, () => {
    path('M-26 -23L18 -20C44 -14 43 23 16 23L-26 24Z', shade(-23, 23, ...midnight), ink, 3.6)
    plate(p, 'M-5 -24H8Q24 -6 10 24H-6Q11 2 -5 -24Z', -24, 24, brass, 2.4)
    line('M15 -13L23 -11M20 11L23 10', '#fe7256', 3)
    oval(-24, 0, 24, 27, shade(-26, 27, ...lacquer), ink, 3.6)
    oval(-25, 0, 19, 22, shade(-22, 22, ...iron), ink, 2.3)
    oval(-26, 0, 15, 17, grad(-22, 2, 18, ...flame, dark, dark), ink, 2.4)
    p.spark(-22, 1, 5 + 5 * pose + wing, '#ff9d36')
    line('M-41 -11L-36 -17M-39 16L-35 19', ivory, 2)
  })
  path('M58 86L97 77L101 95L86 110L64 103Z', shade(79, 107, ...lacquer), ink, 2.8)
  p.glare(82, 93, 1, 1.09, '#ffda2a')
  line('M67 102L71 100M78 106L83 102', ivory, 2)
}

// 79. A banked courier in profile. The far wing rises behind the cap.
// The near wing and the ends of the scarf trail over the courier bag.
function glider(p: Brush) {
  const { move, path, line, band, shade, grad, oval, wing, pose, stage } = p
  if (stage) {
    for (const [x, y, r] of [[20, 119, 1], [48, 136, .76], [134, 23, .79]]) {
      move(x, y + 3 * wing, -.32 + .13 * wing, () => {
        p.box(-13, -9, 26, 18, 2, shade(-9, 9, ...snow), ink, 2.5)
        line('M-12 -7L0 3L12 -7M-12 8L-4 0M12 8L4 0', cobalt[2], 1.8)
        stud(p, 0, 2, 3.5, lacquer)
      }, r)
    }
  }
  if (stage === 2) {
    arc(p, 'M75 141Q145 129 149 95L132 105L144 92', '#67eaff', 4)
    for (const [x, y] of [[23, 35], [97, 18], [109, 117], [128, 136]]) p.spark(x, y, 6 + wing, '#8efcff')
  }
  move(75, 76, wing * .14, () => {
    path('M-4 2Q-49 -14 -38 -63L-23 -50L-21 -61L-6 -45L4 -50L12 -28Z', shade(-60, 1, ...ice), ink, 3)
    line('M-34 -50L-19 -15M-23 -48L-12 -27M-15 -47L-8 -36', ivory, 2.4)
  })
  band('M94 96L137 77', 6, shade(78, 96, ...brass))
  path('M75 91L136 65L123 87L148 84L127 102L135 106L97 114Z', shade(71, 114, ...cobalt), ink, 3)
  line('M107 101L122 98M116 88L128 83', ivory, 2.2)
  move(76, 78, .12 * wing, () => {
    path('M0 4Q29 -2 53 -29L70 -26L60 -15L69 -11Q26 7 1 14Z', shade(-30, 15, ...lacquer), ink, 2.6)
    line('M39 -13L52 -22L59 -21', ivory, 2.2)
  })
  path('M39 78Q54 60 84 75L117 98Q97 134 60 121Q35 113 39 78Z', grad(57, 84, 49, ...snow), ink, 3.2)
  band('M45 89L61 104L87 78', 6, shade(82, 108, ...wood))
  move(77, 94, -.22 + wing * .09, () => {
    path('M-10 20L6 15L12 24L20 27L15 33L8 31L2 35L-7 28Z', shade(17, 34, ...brass), ink, 2.4)
  })
  move(52 - 3 * pose, 68, -.1 * pose, () => {
    path('M-24 -15Q-8 -33 21 -16L32 -2L20 15L3 24Q-34 21 -24 -15Z', grad(-14, -9, 39, ...snow), ink, 3)
    path('M-23 3L-41 13L-20 16L-13 9Z', shade(3, 17, ...brass), ink, 2.4)
    line('M-37 12L-24 11', ink, 1.6)
    oval(-5, -3, 15, 14, shade(-17, 11, ...brass), ink, 2.6, -.3)
    oval(-5, -3, 11.5, 10, shade(-13, 8, ...cobalt), ink, 2)
    p.eye(-8, -3, '#5cf7ff', .78, -1)
    line('M4 -5L8 -2M-13 -10L-8 -12', ivory, 2)
    oval(0, 11, 5, 2.4, '#f89499', '', 0, -.29)
  })
  plate(p, 'M18 53L26 46Q37 23 69 31L89 45L78 62L51 49Z', 32, 60, cobalt)
  line('M29 46Q44 37 62 41', '#ffe591', 2.4)
  band('M37 87Q55 96 85 75', 8, shade(74, 93, ...lacquer))
  move(81, 88, .13 * wing - .13 * pose, () => {
    path('M0 0L17 -28L48 -53L45 -31L60 -38L51 -15L58 -16L37 4L46 5L25 16Q6 21 0 0Z', shade(-50, 18, ...snow), ink, 3)
    path('M6 1L21 -24L41 -42L29 -20L44 -27L28 -7L40 -11L21 6Z', shade(-43, 7, ...ice), ink, 1.9)
    line('M16 -1L28 -16M32 5L47 -7', ivory, 2.2)
    stud(p, 10, 4, 6)
  })
}

// 80. The governor wears the foundry as a suit of armour. Pistons lift
// the free hammer over the grounded anvil as the chimneys fire in pairs.
function foundry(p: Brush) {
  const { move, pair, path, line, shade, band, box, dot, wing, pose, stage } = p
  pair(80, () => {
    if (stage) {
      fire(p, 36, 42, .83, .17)
      if (stage === 2) fire(p, 21, 34, .64, .1)
    }
    plate(p, 'M16 62L14 32H29L31 43L45 37L51 64Z', 32, 63, iron)
    line('M18 37H26M34 48L44 44', '#ffca53', 3)
    plate(p, 'M5 112L32 93L41 117L32 132L40 142L35 147H7Z', 97, 147, midnight)
    plate(p, 'M5 130L30 125L41 141L34 147H4Z', 125, 147, brass, 2.6)
    line('M10 138L28 134L32 139', ivory, 2.2)
  })
  if (stage === 2) {
    arc(p, 'M12 89L22 77L8 71L25 60L19 50L39 43', '#ffee39')
    arc(p, 'M123 104L144 126L141 110L151 112L136 87', '#ffe139')
  }
  band('M54 66L23 88L39 118M106 78L132 86L120 47', 16, shade(61, 119, ...iron))
  move(31, 83, -.45, () => {
    box(-19, -20, 38, 40, 9, shade(-20, 20, ...brass), ink, 3.1)
    path('M-19 -12H19V0L0 8L-19 0Z', shade(-12, 8, ...midnight), ink, 2.5)
    line('M-13 -6L0 0L12 -6', '#f99c2c', 3)
    stud(p, 0, 12, 5, rust)
  })
  plate(p, 'M13 110L45 102L59 113L52 133L27 137L13 128Z', 104, 136, iron, 3.2)
  plate(p, 'M39 57L72 47L111 54L122 74L106 111L78 128L46 108L36 82Z', 49, 123, brass, 3.6)
  pair(80, () => {
    plate(p, 'M0 105L33 83L28 106L0 124Z', 84, 121, rust, 2.4)
    line('M7 109L24 98', '#fff13e', 3)
    stud(p, 31, 72, 4.6, iron)
  })
  dot(80, 82, 24, shade(59, 106, ...midnight), ink, 3)
  move(80, 82, -.17 * wing, () => radial(p, 8, () => {
    path('M-5 -17L-3 -22H3L5 -17L0 -15Z', '#ffaf2f', ink, 1.4)
  }))
  move(78, 43 + 3 * pose, wing * .04, () => {
    plate(p, 'M-25 -9L-14 -23H15L25 -9L18 15L0 23L-19 15Z', -23, 23, iron)
    path('M-21 -7L0 -4L22 -8L13 9L0 14L-15 8Z', dark, ink, 2)
    pair(0, () => {
      p.glare(10, 1, 1, .63, '#ffd83a')
      line('M5 12L4 17M10 11L9 14', dark, 2)
    })
    plate(p, 'M-25 -24L-9 -16L0 -32L10 -16L23 -24L17 -9L0 -4L-18 -9Z', -30, -4, brass, 2.5)
    p.gem(0, -15, 6, lacquer)
  })
  plate(p, 'M105 43L134 33L151 57L144 88L123 99L108 84Z', 34, 95, brass, 3.3)
  move(128, 74 - 5 * pose, -.27, () => {
    box(-13, -12, 26, 28, 4, shade(-12, 16, ...iron), ink, 2.6)
    for (const y of [-5, 1, 7]) box(-10, y, 20, 3.5, 1.5, dark)
    box(-17, 13, 34, 10, 3, shade(13, 23, ...rust), ink, 2.5)
  })
}

// 81. Staggered rows of overlapping scales curve over the humped back.
// The uncovered cheek and digging claws stay soft against the hard plates.
const ochre = ['#ffe5a3', '#ef9653', '#b44330', '#64213c']

function pangolin(p: Brush) {
  const { move, path, line, shade, grad, oval, wing, pose, stage } = p
  if (stage) {
    for (const [x, y, a, h] of [[50, 52, -.6, 35], [73, 45, -.16, 32], [109, 46, .45, 32], [129, 66, .86, 26]]) {
      crystal(p, x, y, a, h, flame)
    }
  }
  if (stage === 2) {
    fire(p, 130, 85, .76, .59)
    fire(p, 34, 72, 1.08, -.38)
    arc(p, 'M17 125Q6 149 95 148L130 144', '#fc9936', 3)
  }
  for (const [x, y] of [[48, 118], [96, 121]]) move(x, y, 0, () => {
    path('M-8 -18L15 -17L12 14L3 21H-21Q-26 13 -12 6Z', shade(-12, 20, ...bark), ink, 2.8)
    for (const x of [-18, -9, 0]) move(x, 17, -.06, () => {
      path('M-8 5L-3 -5Q4 -8 5 4Z', shade(-5, 4, ...porcelain), ink, 1.7)
    })
  })
  const hide = 'M42 53Q80 7 122 47Q143 73 135 107Q133 129 146 137Q118 145 98 113Q56 134 31 93Z'
  path(hide, grad(85, 43, 91, ...ochre), ink, 3.6)
  function scale(x: number, y: number, a: number, s: number) {
    move(x, y, a, () => {
      path('M-15 -11L4 -17Q22 -12 19 1L15 21L-4 13L-17 1Z', shade(-15, 21, ...ochre), ink, 2.5)
      p.wash('M-11 -6L1 -9L14 16L0 7Z', '#ffde824f')
      line('M-10 -9L2 -13L9 -11M-7 -3L9 11', '#ffd483', 2)
    }, s)
  }
  p.clip(hide, () => {
    for (let i = 3; i >= 0; i--) {
      scale(66 + i * 24, 91 + (i - 1) ** 2 * 7, -.25 + i * .08, .95)
      scale(54 + i * 24, 68 + (i - 1) ** 2 * 3, -.35, .96)
    }
    for (let i = 2; i >= 0; i--) scale(64 + i * 26, 42 + (i - 1) ** 2 * 5, -.42, 1.06)
  })
  line(hide, ink, 3.2)
  move(80, 101, .12 * wing + .22 * pose, () => {
    path('M-8 -8Q11 -14 19 1L15 19L-4 26L-20 18L-8 8Z', shade(-9, 25, ...rust), ink, 2.7)
    for (const x of [-15, -5, 5]) move(x, 18, .2, () => {
      path('M0 -4Q-8 0 -9 14Q3 9 6 1Z', shade(-3, 14, ...porcelain), ink, 2)
    })
  })
  move(54 - 2 * pose, 68 + wing * 2, -.06 * pose, () => {
    path('M-30 -4Q-25 -23 4 -24Q26 -24 30 2L21 19L2 29L-23 29L-37 19Z', grad(-17, -6, 42, ...porcelain), ink, 3.2)
    oval(19, -6, 10, 12, shade(-18, 7, ...rust), ink, 2.3, .36)
    line('M15 -5Q22 -15 22 -5L17 0', '#7d2136', 2)
    scale(-8, -19, -.97, .94)
    scale(10, -23, -.82, .78)
    p.glare(5, 3, 1, .86, '#ff871c')
    line('M-1 21Q6 22 10 16M12 10L18 8', '#833043', 2.2)
    oval(-25, 7, 3, 2, '#da8861')
  })
}

// 82. The wing roots lift, the outer primaries spread, then dust streams
// through the gaps. The near talon hangs from an open chain.
function vulture(p: Brush) {
  const { move, pair, path, shade, line, oval, band, wing, pose, stage } = p
  pair(80, () => {
    if (stage === 2) {
      arc(p, 'M43 107Q79 114 65 68L67 85L56 80', '#ffbf47', 3.4)
      for (const [x, y] of [[51, 130], [60, 122], [66, 137]]) stud(p, x, y + 3 * wing, 2.8)
    }
    move(17, 75, wing * .07 - pose * .09, () => {
      if (stage) {
        path('M5 -4Q32 -31 45 -61L46 -28L55 -36Q57 -5 33 8Z', shade(-58, 6, ...brass), ink, 2.8)
        line('M24 -11L40 -35M39 -7L49 -21', ivory, 2.2)
      }
      path('M-7 4Q21 -30 49 -38L44 -15L54 -23L49 -4L56 -9L47 11L49 19L15 37L4 26Z',
        shade(-36, 34, ...midnight), ink, 3.2)
      for (const [x, y, a] of [[24, 8, .48], [32, 5, .21], [37, -4, -.17]]) {
        move(x, y, a, () => {
          path('M-10 0L7 -6L10 24L5 19L7 37L-5 29L-11 17Z', shade(-4, 36, ...bark), ink, 2.4)
          line('M0 1L1 23L-5 18', '#efac70', 1.9)
        })
      }
      path('M0 -2L29 -23L41 -19L38 -11L49 -12L40 4L29 2L28 12L14 9L5 21Z', shade(-21, 21, ...rust), ink, 2.5)
      line('M12 -3L29 -16L33 -15M24 -2L32 -5', ivory, 2)
    })
    band('M12 93L18 110L27 121', 6, shade(95, 121, ...brass))
    oval(22, 113, 8, 5, shade(109, 118, ...iron), ink, 2, -.4)
  })
  move(80, 98, -.17 * wing, () => {
    path('M-19 0L19 0L24 41L11 36L3 50L-5 41L-20 46Z', shade(0, 47, ...midnight), ink, 2.9)
    line('M0 15L2 40M-9 26L-11 37M11 22L14 32', '#ffbb69', 2)
  })
  path('M54 68L104 62Q116 85 99 106L87 102L81 118L69 105L61 110Q45 87 54 68Z', shade(64, 115, ...bark), ink, 2.9)
  line('M64 89L79 100L95 88M72 103L79 109', '#edac7f', 2.4)
  for (const x of [98, 107, 116]) move(x, 121, (x - 107) * .035 + wing * .06, () => {
    path('M-6 4Q-6 -5 2 -5Q9 0 1 14L0 7Z', shade(-5, 13, ...brass), ink, 2.1)
  })
  path('M43 62L59 65L48 52L76 59L111 49L105 64L118 67L102 77L109 88L91 86L80 97L66 85L52 91L54 78L40 77Z',
    shade(52, 94, ...porcelain), ink, 3)
  line('M51 70L63 73L62 81M104 69L94 74L97 80M72 80L80 88L87 79', '#a16357', 2)
  move(76 - 3 * pose, 56 + 3 * wing, -.08 * pose, () => {
    path('M-24 5Q-29 -17 -9 -26Q20 -33 25 -9L27 9L17 4L20 14Q4 27 -12 16Z', shade(-25, 19, ...rust), ink, 3)
    path('M-17 -1Q-33 1 -32 23Q-26 16 -16 17L0 7Z', shade(-1, 22, ...brass), ink, 2.4)
    line('M-26 8L-23 6M-7 -12L7 -15M15 6L19 4', ink, 2.2)
    p.glare(2, -2, 1, .89, '#ffe855')
    oval(17, 10, 4, 6, '', '#ffe36d', 2.5)
  })
}

// 83. A bottle-shaped trunk with a natural window into its reservoir.
// The waterline rocks between the roots while new leaves and flowers emerge.
const canopy = ['#ebff8c', '#8dcc5e', '#308259', '#154854']

function baobab(p: Brush) {
  const { pair, move, path, line, band, shade, grad, oval, leaf, stage, pose, wing } = p
  pair(80, () => {
    if (stage) {
      band('M17 78Q46 87 54 66L54 48M52 69L66 61', 6, '#874637')
      leaf(53, 63, 23, 1.05, lime, ink)
      leaf(48, 73, 25, 2.1, jade, ink)
      if (stage === 2) {
        blossom(p, 54, 62, 12)
        band('M39 119Q61 110 68 126Q74 140 61 138L60 132', 5, '#71bd52')
        leaf(61, 120, 20, .3, lime, ink)
      }
    }
    band('M0 67L13 48L11 24M12 44L33 40L49 23M28 41L42 55', 12, shade(22, 64, ...wood))
    line('M3 68L17 49L15 39M20 43L32 43', '#ffc87b', 2)
    for (const [x, y, r] of [[43, 35, .96], [25, 22, .89]]) move(x, y, .045 * wing, () => {
      path('M-26 5Q-31 -9 -15 -8Q-8 -20 5 -11Q18 -17 21 -6Q36 -3 28 8L13 12L-16 12Z',
        grad(-9, -10, 30, ...canopy), ink, 2.9)
      line('M-19 2L-11 -1L-7 2L0 -4M8 1L14 -3L19 0', '#e6ff97', 2.3)
    }, r)
  })
  path('M64 54L54 29L72 35L81 20L91 34L107 29L97 56Q103 78 119 98L118 118L144 144L107 136L99 145L80 141L54 147L48 138L15 144L43 114Q40 94 57 74Z',
    grad(64, 65, 85, ...wood), ink, 3.5)
  pair(80, () => {
    line('M8 39L14 61L12 72L26 91L25 112L33 124L43 130M9 106L11 129L19 138', '#5a2b35', 2.6)
    line('M20 77L30 94L30 108M38 124L49 134', '#ffc475', 2.1)
    move(16, 64 + 2 * pose, 0, () => {
      p.glare(0, 0, 1, .85, '#a6fa52')
      line('M-9 -7L11 -14L15 -10', dark, 2.6)
    })
  })
  const hollow = 'M79 71Q99 84 99 103Q96 122 80 128Q59 121 59 104Q60 83 79 71Z'
  path(hollow, shade(72, 129, ...bark), ink, 3)
  p.clip(hollow, () => {
    move(80, 101 + 2 * wing - 4 * pose, .1 * wing, () => {
      path('M-26 0Q-11 -9 0 0T25 -1V33H-26Z', shade(-2, 28, ...sea), '#baffff', 2)
      for (const [x, y] of [[-8, 11], [9, 8], [1, 18]]) oval(x, y, 3.3, 2.7, '#a6ffeb', '#117999', 1.1)
    })
  })
  for (const [x, y, a] of [[49, 133, -.34], [108, 128, .58], [120, 135, 1.38], [37, 52, -.5]]) leaf(x, y, 23, a, lime, ink)
  move(78, 28, wing * .06, () => {
    path('M-29 4Q-35 -8 -19 -10Q-13 -25 3 -18Q17 -24 21 -10Q36 -9 32 3Q17 12 -1 9L-15 13Z',
      shade(-19, 12, ...canopy), ink, 2.9)
    line('M-17 -5Q-12 -14 -5 -8L1 -12M8 -4L16 -6L20 -2', '#f6ff9e', 2.4)
    if (stage === 2) blossom(p, 4, -5, 9, porcelain)
  })
}

// 84. The forelegs brace a snowball against the ground. The rear legs
// and the exposed, translucent hindwing flex behind the jade carapace.
const glacierGlass = ['#ffffff', '#88fff6', '#22b7cc', '#314f91']

function scarabKing(p: Brush) {
  const { move, path, line, band, shade, grad, oval, wing, pose, stage } = p
  if (stage) move(102, 59, wing * .09, () => {
    path('M-10 6Q-30 -52 24 -47L18 -33L32 -36Q36 -4 1 8Z', shade(-46, 7, ...snow), ink, 2.7)
    line('M-4 2L0 -21L18 -42M0 -21L-9 -32M1 -17L25 -27', '#4386a6', 1.9)
  })
  if (stage === 2) {
    for (const [x, y, a, h] of [[20, 129, -.26, 42], [23, 129, .03, 30], [84, 47, -.31, 36], [140, 79, .32, 34]]) {
      crystal(p, x, y, a, h, glacierGlass)
    }
    p.spark(27, 52 + 3 * wing, 8, '#56faff')
  }
  for (const [x, y, a] of [[117, 92, -.38], [95, 103, .18], [66, 89, .88]]) {
    move(x, y, a + wing * .055, () => {
      band('M0 0L14 13L10 33L2 39', 6, shade(0, 38, ...midnight))
      plate(p, 'M6 9L16 6L22 12L17 27L14 24L10 32L5 23Z', 7, 32, sea, 2.2)
      line('M15 14L11 23', ivory, 1.8)
      stud(p, 12, 10, 4)
    })
  }
  oval(96, 78, 46, 39, shade(42, 116, ...midnight), ink, 3.4, -.35)
  line('M90 110Q90 95 79 86M106 107L99 86M119 100L114 79', '#7e96cd', 3)
  const shell = 'M60 58Q76 17 116 30Q145 40 144 77L132 90L101 92L76 81Z'
  path(shell, grad(100, 43, 54, ...glacierGlass), ink, 3.5)
  p.clip(shell, () => {
    path('M67 52Q108 71 140 38L154 67Q135 90 80 83Z', shade(53, 86, ...sea), ink, 2.4)
    line('M105 29Q134 48 136 82M97 30Q80 36 77 45', ivory, 2.6)
    p.wash('M82 32L95 28L127 90L116 92ZM102 27L113 28L137 78Z', '#ffffff54')
  })
  for (const x of [94, 107, 121, 133]) stud(p, x, 82 - ((x - 106) ** 2) * .011, 3.6)
  plate(p, 'M38 70L30 32L44 49L66 36L60 66Z', 32, 69, cobalt)
  move(62, 71 + 2 * pose, -.1 * pose, () => {
    path('M-28 1L-15 -16L-2 -25Q27 -23 28 2L18 18L-7 24L-26 17Z', grad(-10, -13, 45, ...sea), ink, 3)
    path('M-28 1L-12 -11L7 -5L23 -13L19 4L1 13L-21 13Z', shade(-12, 12, ...midnight), ink, 2.4)
    p.glare(4, 1, 1, .88, '#7bfff9')
    line('M-22 6L-15 4M-18 16L-13 18M11 -15L15 -17', ivory, 2)
    p.gem(-11, -4, 5.5, brass)
  })
  path('M13 133Q25 122 44 124L69 127L87 142Q57 150 39 144L9 145Z', shade(125, 148, ...snow), ink, 2.6)
  line('M15 139L32 136M52 140L73 139', '#57a7d7', 2)
  move(79, 95, .19 * pose, () => {
    path('M-2 -8Q19 -6 10 14L-1 33L-5 27L-14 34L-13 24L-20 27L-18 15L-6 11Z',
      shade(-6, 34, ...sea), ink, 2.8)
    line('M3 3L1 13L-8 21', ivory, 2.1)
    stud(p, 1, -2, 6)
  })
}

// 85. The veil sits inside the far ear. The tails emerge behind the
// haunches, with two extra plumes rising around the face as the mirage grows.
function mirageFox(p: Brush) {
  const { move, pair, path, line, shade, grad, oval, wing, pose, stage } = p
  pair(80, side => {
    move(16, 119, -.08 + wing * .09 * side, () => {
      path('M-5 4C6 -25 44 -23 49 -66Q68 -33 49 -18L57 -20Q52 8 15 15L4 14Z',
        shade(-63, 13, ...snow, ...cobalt), ink, 3)
      path('M7 2Q46 -7 48 -42L41 -32L41 -40Q29 -25 21 -25Q16 -8 7 2Z', shade(-39, 4, ...ice), ink, 1.8)
      line('M42 -16L33 -8M11 8Q32 7 45 -5', ivory, 2.3)
    })
    if (stage) {
      move(15, 121, -.06 * wing, () => {
        path('M0 -6Q24 -13 40 6L54 2Q44 19 29 18L34 23Q3 28 -6 10Z', shade(-6, 24, ...sea), ink, 2.8)
        line('M8 5Q24 11 40 10', ivory, 2.1)
      })
      if (stage === 2) {
        path('M43 96Q60 83 55 63Q47 35 66 24Q59 43 70 55Q80 70 62 89Z',
          shade(24, 95, ...violet, ...cobalt), ink, 2.9)
        p.spark(65, 62 + 4 * wing, 7, '#8ef7ff')
      }
    }
  })
  path('M55 81Q31 106 46 134L70 139L98 136Q121 130 105 90Z', shade(87, 138, ...cobalt), ink, 3)
  pair(80, () => {
    path('M7 103L25 94L22 128Q37 138 24 144H6Q0 140 5 129Z', shade(98, 144, ...snow), ink, 2.7)
    line('M14 137V143M20 138L21 143M8 124L19 122', '#5073a1', 1.9)
    move(22, 61, .04 * wing + .05 * pose, () => {
      path('M-13 1C-9 -21 6 -42 31 -50Q40 -17 19 9Z', shade(-47, 6, ...snow), ink, 3.2)
      path('M-5 -1L6 -16L4 -21L12 -20Q16 -31 26 -40Q31 -20 17 -3Z', shade(-37, 0, ...violet), ink, 2)
      line('M20 -28L15 -16L18 -17L16 -10', ivory, 2)
    })
  })
  path('M53 81L107 82L100 99L109 104L92 108L95 114L80 128L64 115L67 109L51 103L59 98Z', shade(87, 127, ...snow), ink, 2.8)
  p.band('M55 95Q78 111 105 95', 4.5, '#ffb442')
  p.gem(80, 109, 7, jade)
  move(80, 72 + pose * 3, wing * .042, () => {
    path('M-39 -8Q-28 -33 0 -35Q27 -34 38 -8L47 3L39 4L43 13L28 20L15 21L2 30L-15 23L-34 19L-43 11L-37 6L-46 1Z',
      grad(-7, -19, 48, ...snow), ink, 3.2)
    pair(0, () => {
      path('M6 4L17 -11L38 -14L28 0L36 1L21 10Z', shade(-13, 9, ...cobalt), ink, 1.8)
      p.glare(18, -1, 1, .94, '#67fff0')
      line('M24 12L34 9M10 -14L19 -19', '#6eb1eb', 2.6)
      line('M0 16Q4 22 11 16', ink, 1.9)
    })
    path('M-6 11Q0 7 6 11L0 17Z', dark, ink, 1.7)
    oval(-1, 11, 2.4, 1, ivory)
  })
}

// 86. The heavy flank sits on four separate stone greaves. Moss overhangs
// the plates, so it catches the light even along the shadowed belly.
const shale = ['#d3dfc4', '#899c8b', '#475d63', '#253149']

function rhino(p: Brush) {
  const { move, path, line, shade, grad, oval, wing, stage, pose, leaf } = p
  if (stage) {
    for (const [x, y, a, h] of [[81, 47, -.52, 35], [90, 47, -.19, 39], [121, 56, .58, 44], [135, 72, .66, 25]]) {
      crystal(p, x, y, a, h, canopy)
    }
  }
  if (stage === 2) {
    p.band('M117 66Q154 72 146 101Q138 119 133 98', 5, '#8fb745')
    leaf(146, 86, 23, -.1, lime, ink)
    blossom(p, 142, 102, 10, porcelain)
    for (const x of [73, 108, 132]) blossom(p, x, x === 132 ? 34 : 22, 9)
  }
  move(128, 76, -.12 * wing, () => {
    p.band('M0 0Q16 6 17 31', 4.5, '#6c7567')
    path('M16 22Q25 30 20 44L14 40L11 32Z', shade(23, 44, ...canopy), ink, 2.2)
  })
  function leg(x: number, y: number, a: number) {
    move(x, y, a, () => {
      plate(p, 'M-14 -24H10L17 -9L12 10L15 18L-16 19L-18 9L-13 3Z', -22, 19, shale, 2.8)
      line('M-13 3L0 6L14 2M-6 -14L-8 -6L-4 -4', ink, 2.1)
      for (const x of [-12, -2, 7]) move(x, 14, 0, () => {
        path('M-6 5L-4 -3L2 -5L6 -1L5 5Z', shade(-5, 5, ...porcelain), ink, 1.9)
      })
    })
  }
  leg(52, 115, .15)
  leg(122, 119, -.14)
  path('M42 63L72 39L111 37Q144 47 141 86L130 116L91 126L53 117Z', grad(86, 53, 76, ...shale), ink, 3.6)
  leg(106, 125, -.06)
  leg(70, 126, .08 * wing - .11 * pose)
  plate(p, 'M72 48L111 32L134 52L142 85L120 104L100 99L90 77Z', 35, 103, shale)
  line('M115 65L124 78L115 95M124 78L137 79M125 87L130 86', '#a2b197', 2.8)
  plate(p, 'M49 50L79 32L103 46L106 79L92 102L61 98Z', 33, 101, shale, 3.2)
  path('M43 56Q48 35 67 37Q73 24 87 32L111 29Q136 27 134 52L144 68L131 67L126 79L119 64L104 70L94 59L81 65L73 54L57 62Z',
    shade(29, 77, ...canopy), ink, 2.8)
  line('M55 47L65 44L69 48L78 41M117 51L124 47L132 53', '#d8ff7a', 2.4)
  leaf(87, 49, 23, -.53 + .11 * wing, lime, ink)
  move(49 - 3 * pose, 89 + wing * 2, -.07 * pose, () => {
    path('M11 -21Q7 -43 33 -50L32 -32L18 -14Z', shade(-49, -14, ...shale), ink, 2.6)
    line('M18 -26L27 -40', '#a3cd80', 2.7)
    path('M-27 -3L-16 -21L4 -35L28 -25L32 4L17 23L-1 31L-27 29L-37 17L-36 5Z', grad(-16, -14, 51, ...shale), ink, 3.2)
    path('M-37 3L-16 -7L-3 4L-1 18L-17 25L-34 21Z', shade(-4, 25, ...shale), ink, 2.6)
    oval(-26, 10, 4, 6, dark, '', 0, .46)
    p.glare(8, -4, 1, .89, '#baff36')
    line('M-28 19L-17 21L-7 16M2 -13L19 -20M11 10L22 5L17 14', dark, 2.5)
    path('M-13 -30L-1 -52L6 -28Z', shade(-50, -28, ...porcelain), ink, 2.3)
  })
}

// 87. One brass eyecup holds the removable dial. Folded wings overlap
// the breast chart, with the last row of feathers opening like a fan.
function relicOwl(p: Brush) {
  const { pair, move, path, line, shade, grad, oval, dot, wing, stage, pose } = p
  if (stage) move(80, 80, .07 * wing, () => {
    dot(0, 0, 63, '', ink, 7)
    dot(0, 0, 63, '', '#edb254', 3)
    radial(p, 16, i => {
      if (i % 2) p.star(0, -63, 6, '#ffea9d')
      else p.gem(0, -64, 5.5, ice)
    })
  })
  pair(80, side => {
    if (stage === 2) {
      for (let i = 0; i < 3; i++) move(38, 90, -.9 + i * .38 + .08 * wing, () => {
        path('M-8 3L2 -9L10 17L6 14L7 35L-3 42L-11 23Z', shade(-5, 40, ...violet, ...abyss), ink, 2.6)
        line('M-3 8L0 33', '#83eaff', 2)
        p.star(0, 23, 5.6)
      })
    }
    move(18, 123, .14 * side * wing, () => {
      path('M-12 0L9 -10L22 13L18 23L4 17L-8 25Z', shade(-8, 25, ...midnight), ink, 2.6)
      for (const x of [-6, 2, 10]) oval(x, 13, 4.6, 7.2, shade(6, 21, ...brass), ink, 2)
    })
  })
  oval(80, 88, 45, 49, grad(70, 65, 70, ...abyss), ink, 3.6)
  path('M46 81L81 63L112 85L100 122L80 134L56 118Z', shade(71, 128, ...snow, ...violet), ink, 2.7)
  pair(80, () => {
    for (const y of [95, 106, 117]) move(10, y, 0, () => {
      line('M-8 -2L0 4L7 -2', '#7151b6', 2.4)
    })
    move(34, 75, -.11 * wing - .22 * pose, () => {
      path('M-8 -3Q34 1 24 46L18 40L12 57L1 45L-6 48L-11 26Z', shade(-1, 55, ...abyss), ink, 3)
      path('M-7 4Q15 6 20 28L10 23L9 31L0 24L-7 29Z', shade(5, 31, ...violet), ink, 2.2)
      line('M2 32L7 41M14 32L16 37', '#f9c05f', 2.1)
      p.star(4, 16, 5)
    })
  })
  path('M28 15L62 30L80 25L98 30L131 13L122 49L129 67L116 65L117 78L80 98L44 80L46 72L31 74L37 52Z',
    shade(18, 93, ...abyss), ink, 3.3)
  pair(80, side => {
    path('M0 42Q18 13 40 42Q56 69 22 80L16 76L0 89Z', shade(31, 86, ...snow), ink, 2.6)
    dot(20, 53, 18, shade(35, 72, ...brass), ink, 2.7)
    dot(20, 53, 14, grad(18, 46, 21, ...abyss), ink, 2.2)
    if (side > 0) {
      p.eye(19, 54 + pose, '#ffcd5b', 1.17)
      p.star(26, 48, 4.8)
    }
    line('M5 45L20 33L32 33M15 78L26 74', '#523371', 2.3)
  })
  plate(p, 'M71 70L80 63L89 70L80 85Z', 64, 84, brass, 2.4)
  p.gem(80, 34, 7.5, violet)
  p.star(80, 34, 5 + wing)
}

// 88. The crest and the upper wing are pinned to their targets. The long
// primary feathers open away from them, trailing embers on the downstroke.
function ibis(p: Brush) {
  const { move, path, shade, line, band, wing, pose, stage } = p
  for (const x of [64, 86]) {
    band(`M${x + 6} 104l-6 19 5 17 -18 3m18 -3 6 5`, 4, '#e95d51')
  }
  if (stage) for (const [x, y, a] of [[25, 133, -.24], [134, 135, .23]]) {
    fire(p, x, y, .85, a)
    if (stage === 2) fire(p, x, y - 62, .73, a)
  }
  move(93, 87, -.08 * wing - .12 * pose, () => {
    for (let i = 0; i < 5; i++) move(0, 0, .37 + i * .31, () => {
      const d = 'M0 5Q-22 -23 2 -70Q18 -28 11 -11Z'
      path(d, shade(-66, 0, ...(i % 2 ? rose : lacquer)), ink, 2.6)
      line('M-1 -9L2 -53M1 -24L9 -35', ivory, 1.9)
    }, 1 - .055 * i)
  })
  path('M53 52Q35 94 54 111Q83 137 144 116L115 90Q99 73 73 83L79 51Z',
    shade(58, 128, ...porcelain), ink, 3.4)
  band('M57 67Q43 95 65 107', 5, '#ff865f')
  path('M38 65Q34 44 53 31Q74 17 90 34Q103 43 123 19Q121 40 104 57L79 65L70 81L54 77Z',
    shade(22, 78, ...rose), ink, 3.1)
  path('M38 57Q56 56 71 44L80 53L58 71L42 70Z', shade(43, 71, ...midnight), ink, 2)
  p.glare(57, 57, 1, .8, '#ffcc42')
  path('M47 63Q11 65 13 104Q23 79 53 76Z', shade(65, 97, ...brass), ink, 2.8)
  move(84, 89, .12 * wing + .2 * pose, () => {
    path('M-9 10Q-9 -12 14 -14L55 2L48 8L60 20L37 20L39 27Q2 31 -9 10Z',
      shade(-14, 25, ...lacquer), ink, 3)
    line('M-3 5Q-1 16 15 20M31 1L44 7M31 13L46 16', '#ffd17a', 2.6)
  })
}

// 89. A low muzzle, high hackles and a sloping spotted back.
function hyena(p: Brush) {
  const { move, path, shade, line, oval, dot, stage, wing, pose } = p
  const fur = ['#fff3ac', '#cda24f', '#895441', '#42304a']
  move(119, 87, -.16 * wing, () => {
    path('M-3 -4Q21 -18 18 -51L27 -41L30 -42Q39 -3 10 12Z', shade(-45, 8, ...midnight), ink, 3)
    line('M12 1Q24 -12 23 -25', sea[1], 3)
  })
  if (stage) for (const [x, y] of [[24, 118], [132, 124], [85, 32]]) {
    oval(x, y, 14, 11, p.grad(x - 3, y - 4, 15, ...sea), ink, 2)
    if (stage === 2) {
      dot(x - 8, y - 15 + 3 * wing, 6, sea[1], ink, 2)
      dot(x + 8, y - 21 - 3 * wing, 4, jade[0], ink, 1.7)
    }
  }
  for (const [x, y] of [[68, 105], [121, 105], [49, 110], [109, 110]]) move(x, y, 0, () => {
    path('M-9 -17L-11 15L-18 24L-15 32H9L8 -14Z', shade(-9, 28, ...fur), ink, 3)
    p.mitt(-7, 27, 13, midnight)
  })
  path('M39 62L54 28L61 35L77 15L80 28L99 18L104 35L121 30L128 54L143 63L124 83Z',
    shade(20, 82, ...sea, ...midnight), ink, 3.2)
  path('M33 69Q61 32 114 60Q149 72 135 109L126 119Q92 101 72 122Q18 124 33 69Z',
    shade(50, 121, ...fur), ink, 3.4)
  for (const [x, y, r] of [[92, 73, 6], [111, 80, 4], [105, 98, 7], [124, 92, 5], [92, 106, 4]]) {
    oval(x, y, r, r * .8, midnight[2], ink, 1.5)
  }
  p.band('M51 101Q78 101 83 61', 8, shade(62, 98, ...lacquer))
  move(52, 59, .09 * pose - .03 * wing, () => {
    p.pair(0, () => {
      oval(18, -23, 14, 17, shade(-38, -6, ...fur), ink, 2.8, .48)
      oval(18, -23, 8, 10, dark)
    })
    path('M-29 5Q-29 -21 -7 -26L24 -19L34 -1L24 1L31 12L4 27L-23 20Z',
      shade(-23, 25, ...fur), ink, 3.1)
    path('M-36 3L-14 -1L8 15L-13 28L-36 19Z', shade(2, 27, ...midnight), ink, 2.6)
    line('M-32 10L-22 16L-17 12L-11 16L1 12', ivory, 2.6)
    p.glare(10, -5, 1, .93, '#6eff97')
    oval(-32, 4, 8, 6, dark, ink, 2)
  })
}

// 90. A seated guardian. The sun rises above the striped stone headdress
// while the stepped sandstone plinth remains level with the riddle tablet.
function sphinx(p: Brush) {
  const { move, pair, path, line, shade, box, wing, pose, stage } = p
  if (stage) move(83, 55, 0, () => {
    radial(p, 14, () => {
      path('M-8 -28L0 -49L8 -28Z', shade(-49, -28, ...brass), ink, 2)
    }, wing * .08)
  })
  pair(80, () => {
    move(23, 98, wing * .04 - pose * .06, () => {
      for (let i = 0; i < 5; i++) move(0, 0, .24 + i * .14, () => {
        plate(p, 'M-9 3Q-15 -28 2 -79L10 -59L9 0Z', -74, 0, i % 2 ? cobalt : brass, 2.6)
        line('M0 -12L2 -56', ivory, 1.9)
      }, 1 - i * .073)
    })
    if (stage === 2) arc(p, 'M58 81L69 95L57 93L68 115', '#ffb51c', 4)
  })
  plate(p, 'M16 127L31 119H128L144 128L149 145H11Z', 118, 146, brass, 3)
  box(18, 134, 124, 7, 2, cobalt[3], ink, 1.5)
  p.oval(80, 103, 49, 32, shade(76, 135, ...brass), ink, 3)
  pair(80, () => {
    plate(p, 'M13 71L41 74L52 117L22 125Z', 72, 121, brass)
    p.mitt(42, 123, 20, porcelain)
    path('M3 19L38 34L30 65L43 102L11 97Z', shade(22, 103, ...cobalt), ink, 3)
    line('M24 41L19 61L29 99M15 49L12 64L19 95', brass[1], 4)
  })
  plate(p, 'M49 55Q49 25 80 23Q111 25 111 55L104 78L89 89H71L56 78Z', 22, 87, brass, 3.3)
  line('M51 47Q76 37 109 47', cobalt[3], 5)
  pair(80, () => {
    p.glare(14, 59 - pose * 3, 1, .89, '#69faff')
    line('M4 53L23 47M13 67L19 70', cobalt[3], 2.6)
  })
  plate(p, 'M72 79H88L85 104L75 100Z', 80, 101, cobalt, 2.5)
  line('M75 85L85 87M75 92L85 94', brass[1], 2.6)
  p.gem(80, 71, 5, brass)
}

export const bodies = {
  locust, printer, cannon, glider, foundry,
  pangolin, vulture, baobab, scarabKing, mirageFox,
  rhino, relicOwl, ibis, hyena, sphinx,
} satisfies Partial<Record<keyof typeof rushExpansion, Illustration>>

type PartId = (typeof rushExpansion)[keyof typeof bodies]['phases'][number]['part']['id']

export const organs = {
  jumpSpring(p) {
    p.move(0, 0, .21, () => {
      p.box(-4, -12, 8, 24, 2, p.sweep(-4, 0, 4, 0, ...iron), ink, 2)
      for (const y of [-12, 12]) p.box(-10, y - 2.6, 20, 5.2, 2, p.shade(y - 3, y + 3, ...lime), ink, 1.7)
      for (let i = -1; i <= 1; i++) p.move(0, i * (6 - p.pose), -.23, () => {
        p.box(-11, -2.4, 22, 5, 2.3, p.shade(-2, 3, ...brass), ink, 1.5)
        p.line('M-7 -1H-3', ivory, 1.4)
      })
    })
  },
  swarmValve(p) {
    p.dot(0, 0, 13, p.shade(-13, 13, ...iron), ink, 2)
    p.dot(0, 0, 9, dark, ink, 1.5)
    radial(p, 3, () => {
      p.path('M-2 0L-4 -9L-7 -11L-4 -14H4L7 -11L3 -8L2 0Z', p.shade(-14, 0, ...lacquer), ink, 1.5)
      p.line('M-3 -12H3', ivory, 1.4)
    }, p.wing * .18 + p.pose * .7)
    stud(p, 0, 0, 4.6)
  },
  mandible(p) {
    p.oval(0, 0, 13, 11, dark, ink, 2)
    p.pair(0, () => p.move(9, -7, -.23 * p.pose + .07 * p.wing, () => {
      p.path('M-7 -4L2 -6Q12 5 -6 21L-4 11L-9 12L-4 5Z', p.shade(-6, 19, ...porcelain), ink, 2)
      p.line('M2 -1L1 6L-2 11', ivory, 1.6)
      stud(p, 0, -4, 3.4, lime)
    }))
  },
  typeCase(p) {
    p.box(-14, -13, 28, 27, 3, p.shade(-13, 14, ...brass), ink, 2)
    for (const x of [-6, 6]) for (const y of [-6, 6]) {
      p.box(x - 5.5, y - 5, 11, 11, 1, p.shade(y - 5, y + 6, ...iron), ink, 1.5)
    }
    p.line('M-9 -8H-3M-6 -9V-3M-9 -5H-3M4 -9V-3H9V-9H4M-9 4H-3L-8 9H-3M3 5H9M6 3V9L3 8M9 9L8 7', indigo[3], 1.6)
    p.star(10, -10, 4)
  },
  inkRoller(p) {
    p.move(0, 0, -.28, () => {
      p.band('M-14 0H14', 4, '#fee192')
      p.box(-11, -9, 22, 18, 5, p.shade(-9, 9, ...indigo), ink, 2)
      p.oval(-9, 0, 4, 9, p.shade(-9, 9, ...iron), ink, 1.6)
      p.dot(-10, 0, 2.6, dark)
      p.path('M-5 3Q-1 5 4 3L9 6L8 12Q5 16 3 10L1 8Q-4 12 -5 7Z', indigo[2], ink, 1.6)
      p.line('M-2 -5H6M5 8V10', ivory, 1.8)
    })
  },
  paperFeed(p) {
    p.path('M-10 -13H9L14 10L9 14L6 10L3 14L-1 10L-5 13L-11 1Z', p.shade(-13, 14, ...porcelain), ink, 2)
    p.line('M-6 -9H5M-5 -5H2M3 7H10', indigo[2], 1.7)
    p.move(-4, 3, p.wing * .19 - p.pose, () => {
      radial(p, 8, () => p.box(-2, -11, 4, 6, 1, brass[1], ink, 1.5))
      lens(p, 8.6, brass)
      p.line('M-5 0H5M0 -5V5', ink, 2.2)
    })
  },
  breech(p) {
    plate(p, 'M-14 -6L-7 -13H9L14 -7L12 9L5 14H-9L-14 7Z', -13, 14, iron, 2)
    p.box(-10, -9, 19, 19, 3, dark, ink, 1.6)
    for (const y of [-5, 0, 5]) p.box(-8, y - 1.7, 15, 3.4, 1, p.shade(y - 2, y + 2, ...flame))
    p.move(-6, 5, .5 * p.pose, () => {
      plate(p, 'M-5 -2L5 -11L16 -15L18 -10L9 -6L2 4Z', -14, 4, brass, 1.8)
      stud(p, 0, 0, 4.2, midnight)
      stud(p, 15, -13, 4, lacquer)
    })
  },
  rangefinder(p) {
    p.box(-9, -5, 18, 16, 3, p.shade(-5, 11, ...iron), ink, 2)
    for (const x of [-7, 7]) p.move(x, -3, 0, () => {
      p.dot(0, 0, 8, p.shade(-8, 8, ...brass), ink, 1.8)
      lens(p, 6, x < 0 ? ice : sea)
      p.line('M-4 1H4M0 -3V5', dark, 1.3)
    })
    p.line('M-4 8H4', '#ceff75', 2)
  },
  shellRack(p) {
    for (const x of [-9, 0, 9]) p.move(x, x === 0 ? -2 : 1, x * .014, () => {
      p.path('M-4 9V-4Q-3 -10 0 -13Q4 -9 4 -4V9Z', p.shade(-11, 9, ...brass), ink, 1.7)
      p.path('M-4 -4Q-3 -10 0 -13Q4 -9 4 -4Z', p.shade(-13, -3, ...lacquer), ink, 1.3)
      p.line('M-1 -2V5', ivory, 1.4)
    })
    p.box(-14, 5, 28, 8, 2, p.shade(5, 13, ...midnight), ink, 1.9)
    for (const x of [-9, 0, 9]) stud(p, x, 9, 2.4)
  },
  mailBag(p) {
    p.move(0, 0, -.16, () => {
      p.box(-12, -9, 24, 22, 4, p.shade(-9, 13, ...wood), ink, 2)
      p.path('M-9 -5L-8 -14L10 -12L9 -3Z', p.shade(-14, -4, ...snow), ink, 1.6)
      p.line('M-7 -12L0 -7L8 -11', cobalt[2], 1.5)
      p.path('M-13 -7H13L11 1L6 2L4 9L1 3L-7 4L-10 8L-12 0Z', p.shade(-7, 9, ...ice), ink, 1.8)
      p.gem(0, 1, 5, brass)
    })
  },
  rudder(p) {
    p.move(0, 0, p.wing * .17, () => {
      plate(p, 'M-10 9L4 -12L13 -14L8 6L-2 12Z', -14, 12, ice, 2)
      p.path('M-13 4L-3 -1L15 5L9 11L-6 7Z', p.shade(-1, 11, ...cobalt), ink, 1.8)
      p.line('M0 -1L8 -10M6 4L11 6', ivory, 1.7)
      stud(p, -7, 5, 4, brass)
    })
  },
  iceStamp(p) {
    p.dot(0, 0, 14, p.shade(-14, 14, ...lacquer), ink, 2)
    p.dot(0, 0, 10.7, p.shade(-11, 11, ...cobalt), '#ffde89', 1.6)
    radial(p, 6, () => p.line('M0 0V-9M-2 -7L0 -5L2 -7', ivory, 1.5), p.wing * .12)
    p.gem(0, 0, 4.2, ice)
  },
  commandGear(p) {
    p.move(0, 0, .28 * p.wing + .6 * p.pose, () => {
      radial(p, 8, () => {
        p.path('M-4 -8L-3 -14H3L4 -8Z', p.shade(-14, -8, ...brass), ink, 1.6)
      })
      lens(p, 11.4, brass)
      p.dot(0, 0, 8.2, dark, ink, 1.4)
    })
    p.path('M1 -9L-6 1H-1L-3 9L6 -2H2Z', p.shade(-9, 9, ivory, '#ffd825', '#f84313'), '#d95515', 1.2)
  },
  sparkAnvil(p) {
    plate(p, 'M-15 -8H13V-2L6 1L5 6L12 9V13H-11L-10 9L-5 6V1Q-13 -1 -15 -8Z', -8, 13, iron, 2)
    p.line('M-10 -5H10M-5 10H5', ivory, 1.7)
    p.box(-4, -1, 8, 7, 1, p.shade(-1, 6, ...brass), ink, 1.4)
    p.spark(1, -9, 6 + p.pose, '#ffaf1c')
    p.line('M-8 -10L-11 -13M7 -10L10 -13', '#fff588', 2)
  },
  pressArm(p) {
    p.move(0, 0, -.39, () => {
      p.box(-7, -10, 14, 20, 2, p.sweep(-7, 0, 7, 0, ...iron), ink, 2)
      p.box(-10, -12, 20, 12, 3, p.shade(-12, 1, ...brass), ink, 2)
      p.line('M-6 -10L-2 -3M0 -10L4 -3M6 -10L8 -6', dark, 2.7)
      p.move(0, 9 + 2 * p.pose, 0, () => {
        p.box(-12, -4, 24, 8, 2, p.shade(-4, 4, ...midnight), ink, 1.9)
        p.line('M-9 1H9', '#ffda52', 1.8)
      })
    })
  },
  scaleBelt(p) {
    for (const [x, y, a] of [[-5, 2, .4], [6, 2, -.4], [0, -5, 0]]) p.move(x, y, a, () => {
      plate(p, 'M-8 -5L0 -10L8 -5L7 4L0 12L-7 4Z', -9, 11, ochre, 1.8)
      p.line('M-4 -4L0 -6L4 -4M0 -2V6', '#ffe795', 1.6)
    })
    p.star(-3, -8, 4)
  },
  sandSnout(p) {
    p.path('M-13 0L-4 -9Q7 -15 14 -3L8 9L-4 12L-12 9Z', p.shade(-12, 12, ...porcelain), ink, 2)
    p.oval(-5, 1, 10, 8, p.shade(-7, 10, ...rust), ink, 1.9, -.36)
    for (const x of [-10, -3]) p.oval(x, x === -10 ? 3 : 0, 2, 3.6, dark, '', 0, -.4)
    p.line('M-10 -2L-5 -5M5 -6L9 -5', ivory, 1.6)
    p.spark(-12, 7, 3 + p.pose, '#ff7a18')
  },
  scaleTail(p) {
    p.path('M-8 -14Q-18 1 -5 11L15 14L9 7L12 2L7 1L8 -9Z', p.shade(-14, 13, ...rust), ink, 2)
    p.path('M-13 -5L-6 -14L7 -9L13 -1L5 -3L4 7L-5 1L-9 6Z', p.shade(-14, 7, ...flame), ink, 1.8)
    p.line('M-8 -7L-4 -10L3 -7M0 8L8 11', ivory, 1.8)
  },
  baldCrest(p) {
    p.path('M-13 -1L-14 -10L-7 -6L-2 -15L3 -8L12 -12L11 2L6 12L-5 13Z', p.shade(-14, 13, ...porcelain), ink, 2)
    p.line('M-7 -6L-4 0L-6 3M9 -8L5 -4', '#986251', 1.6)
    p.pair(0, () => {
      p.oval(5, 2, 3.2, 4, dark, '', 0, .58)
      p.line('M3 9V12', ink, 1.5)
    })
    p.wash('M0 4L2 8H-2Z', ink)
  },
  quillBlade(p) {
    p.move(0, 0, .22 + p.wing * .18, () => {
      plate(p, 'M-8 11Q-13 -4 0 -10L11 -15L9 -6L4 -1L10 -2L5 5L-1 8Z', -14, 10, iron, 1.9)
      p.line('M-11 14L5 -7', ink, 4)
      p.line('M-11 14L5 -7', '#ffdc73', 2.1)
      p.line('M-6 -1L-2 -6L5 -10', ivory, 1.6)
    })
  },
  talon(p) {
    p.oval(2, -9, 5, 7, '', ink, 5.2, .4)
    p.oval(2, -9, 5, 7, '', '#ccdff3', 2.4, .4)
    for (const x of [-9, -1, 7]) p.move(x, 0, x * .04, () => {
      p.path('M-4 0Q-3 -8 4 -4Q9 2 0 14L-1 7L-5 5Z', p.shade(-5, 13, ...brass), ink, 1.8)
      p.wash('M-2 6L4 5L0 13Z', dark)
    })
    stud(p, 0, -5, 4.6, iron)
  },
  waterTrunk(p) {
    p.path('M-6 -13H7Q6 -8 11 -3Q17 11 3 14H-4Q-17 9 -10 -4Z', p.shade(-13, 14, ...wood), ink, 2)
    p.path('M0 -9Q-17 7 0 11Q16 7 0 -9Z', p.grad(-2, 1, 12, ...jade), ink, 1.9)
    p.line('M-4 3L-1 -2M3 6L5 4M-5 -10H5', ivory, 1.8)
    p.dot(1, 4 + p.wing, 2.1, '#147ab5')
  },
  fruitPod(p) {
    p.band('M2 -14L-1 -7', 3.2, '#b07943')
    p.leaf(0, -7, 13, 1.33, lime, ink)
    p.oval(0, 2, 11, 12, p.shade(-10, 14, ...canopy), ink, 2)
    p.path('M-4 -9Q-10 3 0 14Q10 3 2 -10Z', p.shade(-10, 13, ...brass), ink, 1.6)
    for (const y of [-4, 2, 8]) p.oval(0, y, 2.3, 2.9, p.shade(y - 3, y + 3, ...rust), ink, 1.2)
  },
  buttress(p) {
    p.path('M-14 10L-8 1L-7 -10L8 -14L7 -2L15 10L5 7L2 14L-5 9Z', p.shade(-14, 14, ...wood), ink, 2)
    p.line('M-3 -7L-5 1L-10 7M2 -9L1 2L3 8M6 -1L10 6', '#ffce81', 1.8)
    p.leaf(-4, 0, 14, -.68, lime, ink)
    p.leaf(-3, 0, 13, .66, jade, ink)
  },
  snowBall(p) {
    p.dot(0, 0, 14, p.grad(-6, -8, 22, ...snow, '#457fbb'), ink, 2.2)
    p.path('M-13 -3Q-10 -13 -1 -13Q10 -14 13 -4L5 -6L1 0L-5 -4L-8 1Z', '#fff', '#7dcdee', 1.5)
    p.move(2, 3, p.wing * .22 + p.pose, () => {
      radial(p, 6, () => p.line('M0 0L0 -7M-2 -6L0 -4L2 -6', '#397cb6', 1.6))
      p.dot(0, 0, 2.2, ivory)
    })
    p.star(-6, -6, 5)
  },
  elytra(p) {
    p.path('M-10 -10Q5 -18 12 -6Q17 5 5 14L-10 8L-14 -1Z', p.sweep(-8, -11, 6, 13, ...glacierGlass), ink, 2.1)
    p.line('M-11 -6Q3 -6 5 13M-4 -4L-8 5M3 1L12 -1', cobalt[2], 1.7)
    p.wash('M-8 -8L-1 -11L11 -2L7 4Z', '#ffffff86')
    p.star(3, -6, 5)
    stud(p, -4, 5, 2.8)
  },
  hornFork(p) {
    plate(p, 'M-1 14L-4 4Q-13 3 -14 -12L-7 -5L-3 -4L-2 -14L3 -7L4 -3L13 -11L10 0L4 6L7 12Z', -13, 13, glacierGlass, 2)
    p.line('M-9 -4L-6 0L0 2L7 -2M0 3L3 10', ivory, 1.7)
    p.gem(0, 2, 4.6, brass)
  },
  mirageGem(p) {
    p.pair(0, () => {
      plate(p, 'M0 9L11 -10L14 -4L10 6L0 14Z', -10, 14, brass, 1.8)
      p.line('M8 6L11 -2', ivory, 1.6)
    })
    p.gem(0, -1, 10, violet, ink)
    p.star(0, -3, 4.5 + p.pose * 2)
  },
  veilEar(p) {
    p.path('M-6 -14Q11 -7 12 11L-1 14Q-15 4 -6 -14Z', p.shade(-14, 13, ...snow), ink, 2.1)
    p.path('M-4 -7L3 1L6 10L-3 6Z', p.shade(-6, 10, ...rose), ink, 1.6)
    p.line('M-10 -1Q-6 8 6 1M-10 4Q-5 13 9 6', '#ffe873', 2)
    stud(p, 7, 6, 3.5)
    p.gem(-5, 10, 4.1, sea)
  },
  mistTail(p) {
    p.move(0, 0, p.wing * .12, () => {
      p.path('M-14 8Q-13 -2 -3 -4Q6 -6 6 -15Q17 -8 12 1L16 -2Q15 10 4 12L-7 10L-11 14Z',
        p.shade(-13, 13, ...snow, ...ice), ink, 2)
      p.path('M-12 9L-5 0L-3 4L4 -2L2 4L9 1Q7 9 0 9Z', p.shade(-2, 9, ...violet), ink, 1.5)
      p.star(7, -5, 4)
    })
  },
  ramHorn(p) {
    p.move(0, 0, -.14 * p.pose, () => {
      p.path('M-14 -14Q-1 -1 12 -2L14 7L6 13L-5 12Q-14 5 -14 -14Z', p.shade(-13, 13, ...porcelain), ink, 2.1)
      p.path('M-6 11L3 4L9 -3L15 3L10 12L2 14Z', p.shade(-3, 14, ...shale), ink, 1.8)
      p.line('M-9 -5Q-7 2 -4 4M1 10L9 3', ivory, 1.8)
    })
  },
  mossBack(p) {
    plate(p, 'M-13 -2L-5 -11L9 -8L14 3L7 13L-7 12Z', -10, 13, shale, 2)
    p.line('M-8 4L0 7L7 1M0 7V11', ink, 1.6)
    p.path('M-14 0Q-12 -10 -5 -9Q1 -18 7 -10Q16 -9 13 2L10 6L6 2L2 5L-4 1L-11 5Z',
      p.shade(-12, 6, ...canopy), ink, 1.9)
    p.line('M-9 -3L-5 -6L-1 -4L4 -8', '#d9ff85', 1.8)
    blossom(p, 7, -6, 5.3)
  },
  stoneAnkle(p) {
    p.oval(0, -4, 13, 8, p.shade(-12, 4, ...shale), ink, 2)
    for (const x of [-9, 0, 9]) p.move(x, -Math.abs(x) * .22, x * -.025, () => {
      plate(p, 'M-5 -6L-2 -9L5 -7L4 9L-4 7Z', -9, 9, shale, 1.6)
      p.line('M-2 -5L2 -3', ivory, 1.5)
    })
    p.oval(0, 8, 6, 6, '', ink, 5)
    p.oval(0, 8, 6, 6, '', '#fac75c', 2.4)
    stud(p, 0, 1, 3.4)
  },
  owlDial(p) {
    p.dot(0, 0, 14, p.shade(-14, 14, ...brass), ink, 2)
    p.dot(0, 0, 10.7, p.shade(-11, 11, ...abyss), ink, 1.5)
    radial(p, 12, i => p.line(i % 3 ? 'M0 -12V-10' : 'M0 -13V-8', ivory, 1.4))
    p.move(0, 0, p.wing * .32 + p.pose, () => {
      p.path('M-2 2L-1 -10L2 -5L2 0L8 4L5 5Z', brass[1], ink, 1.2)
    })
    p.star(0, 0, 5.7)
  },
  earTuft(p) {
    p.move(0, 0, p.wing * .13, () => {
      p.path('M-11 10L-13 -5L-7 -1L-7 -13L0 -6L11 -15L10 -5L15 -9L10 5L2 11Z', p.shade(-14, 11, ...violet), ink, 2)
      p.line('M-6 6L7 -7M0 1L-3 -5M1 0L7 0', ivory, 1.6)
      p.band('M-9 6L3 11', 2.4, '#ffbd48')
      p.gem(-4, 8, 4.8, ice)
    })
  },
  owlChart(p) {
    p.path('M-12 -8L-3 -14L10 -11L14 2L7 13L-8 11L-15 1Z', p.shade(-14, 13, ...midnight), ink, 2)
    p.oval(0, 0, 12, 7, '', '#c18bfa', 1.4, -.55)
    p.line('M-9 -3L-3 3L3 -6L8 1L2 7', '#ffdb91', 1.6)
    for (const [x, y] of [[-9, -3], [-3, 3], [3, -6], [8, 1], [2, 7]]) p.star(x, y, 3.5)
  },
  redPlume(p) {
    p.pair(0, () => {
      p.path('M0 13Q-1 -5 12 -10Q15 7 0 13Z', p.shade(-10, 12, ...rose), ink, 1.8)
      p.line('M0 11L9 -4', ivory, 1.5)
    })
    p.leaf(0, 10, 25, -.22, lacquer, ink)
    stud(p, 0, 10, 4.5)
  },
  curvedBill(p) {
    plate(p, 'M7 -12L15 -3Q-4 -2 -11 14Q-15 -4 7 -12Z', -12, 12, lacquer, 2)
    p.line('M-9 5Q-4 -3 11 -5', '#ffcf60', 2)
    stud(p, 7, -7, 4)
  },
  emberPinion(p) {
    for (let i = 0; i < 3; i++) p.move(-8, 7, .3 + i * .54, () => {
      p.path('M-4 1Q-7 -10 2 -20Q8 -8 4 1Z', p.shade(-20, 0, ...(i === 1 ? brass : lacquer)), ink, 1.8)
      p.line('M0 -2V-11', ivory, 1.6)
    })
    p.gem(-6, 7, 5, rose)
  },
  packWhistle(p) {
    p.move(0, 0, .55, () => {
      p.path('M-5 -9L-9 -12Q-1 -16 8 -12L6 -6L5 12L-6 12Z', p.shade(-12, 12, ...porcelain), ink, 2)
      for (const y of [-5, 1, 7]) p.dot(0, y, 2, dark)
      p.line('M-6 -8H6', sea[2], 3)
    })
  },
  swampJaw(p) {
    p.oval(0, 1, 14, 12, p.shade(-12, 12, ...sea), ink, 2)
    p.path('M-12 -5L12 -7L10 5L-11 6Z', dark, ink, 2)
    p.path('M-12 -6L-7 5L-3 -6ZM5 -6L9 3L13 -7ZM-5 7L0 -2L4 6Z', ivory, ink, 1.3)
    p.dot(6, 9, 3, lime[1], ink, 1.3)
  },
  bristle(p) {
    p.path('M-7 12L-14 -6L-6 -2L-8 -14L3 -6L9 -13L10 1L15 2L7 11Z', p.shade(-13, 12, ...lime, ...midnight), ink, 2)
    p.line('M-4 7L-8 -1M2 8L0 -4M6 6L9 -3', jade[0], 1.7)
    stud(p, 0, 9, 4, sea)
  },
  riddleTablet(p) {
    plate(p, 'M-12 12V-6Q0 -21 12 -6V12Z', -13, 12, brass, 2)
    p.path('M-9 -2Q-1 -10 9 -2Q2 5 -9 -2Z', ivory, ink, 1.6)
    p.dot(0, -2, 3.3, cobalt[2], ink, 1.4)
    p.line('M-8 6H1L4 3M5 7H8', dark, 1.9)
  },
  solarWing(p) {
    for (let i = 0; i < 3; i++) p.move(7, 9, -.3 - i * .44, () => {
      plate(p, 'M-4 2L-6 -15L0 -22L4 -6V1Z', -21, 1, i === 1 ? cobalt : brass, 1.7)
    })
    p.gem(7, 8, 5.4, sea)
  },
  sunDisk(p) {
    radial(p, 8, () => plate(p, 'M-4 -7L0 -15L4 -7Z', -15, -6, brass, 1.4), p.wing * .18)
    lens(p, 10, flame)
    p.star(0, 0, 7 + p.pose * 2)
  },
} satisfies Record<PartId, Illustration>

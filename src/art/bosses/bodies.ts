import type { BossId } from '../../game/bosses'
import { type Brush, type Illustration, ink, brass, porcelain, midnight, snow, sea } from '../festival/brush'
import { flame, ice, jade, violet, lime, wood } from '../paint'
import { basalt, cobalt, abyss, iron, rust, bark, rose, ivory, dark, radial, fire, crystal } from './primitives'
import * as strongholds from './strongholds'

function lava(p: Brush) {
  const { pair, path, line, shade, grad, move, oval, wash, glare, dot, wing, pose, stage } = p
  const rock = shade(45, 137, ...basalt)
  pair(80, () => {
    if (stage) fire(p, 27, 49, .9, .2)
    if (stage === 2) fire(p, 49, 77, 1.04, .48)
    // Broken basalt shelves, cooled on top with fresh magma below.
    for (let i = 0; i < 3; i++) move(20 + i * 12, 62 + i * 8, .28 + i * .22, () => {
      path('M-14 4L-9 -18L-4 -25L10 -25L15 -17L16 2Z', shade(-24, 2, ...basalt), ink, 2.7)
      path('M-10 -18L-4 -25L10 -25L15 -17L0 -12Z', '#ec6c36', ink, 1.9)
      line('M-5 -19L5 -21L10 -18M0 -12L-3 -4', '#ffdc5e', 2)
    })
    move(28, 131, -.08 + wing * .04, () => {
      path('M-19 -18L13 -23L23 -8L26 7L18 14H-16L-21 4Z', shade(-17, 15, ...basalt), ink, 3.3)
      line('M-15 -5L-7 -2L-10 6L0 9L5 5L15 6', '#ff6231', 3)
      for (const x of [-10, 1, 12]) move(x, 8, .12, () => {
        path('M-6 4Q-6 -7 1 -8Q6 -5 8 5L-1 7Z', shade(-6, 7, ...porcelain), ink, 2)
      })
    })
  })
  path('M35 80Q37 41 79 44Q132 41 128 93L105 131L79 140L47 129Z', rock, ink, 4)
  pair(80, () => {
    path('M1 131L23 123L34 94L10 88L0 94Z', shade(93, 133, ...flame), ink, 2.6)
    line('M16 113L29 105M15 120L25 118', ink, 4)
    path('M30 86L27 66L43 48L59 55L68 76L61 99L39 105Z', rock, ink, 3.5)
    line('M30 68L46 71L54 89L65 79M46 71L45 56', '#ff512b', 4)
    line('M32 68L46 71L52 83', '#ffe774', 1.5)
    path('M30 95L47 84L65 89L73 108L67 124L59 131L39 130L27 116Z', shade(87, 135, ...basalt), ink, 3.6)
    wash('M33 98L47 87L63 91L53 100L39 106Z', '#ffb4775a')
    line('M30 110L42 115L54 111L67 118M47 113L45 126M60 115L56 126', '#fa5326', 3)
    line('M55 95L61 93L67 101', '#ffbe77', 2)
  })
  fire(p, 80, 45, .92 + pose * .06)
  move(80, 61 + 2 * pose, 0, () => {
    pair(0, () => {
      path('M19 -13C34 -10 49 -24 48 -44Q70 -14 46 3L25 11Z', shade(-42, 6, ...porcelain), ink, 3.4)
      line('M32 -10Q41 -6 40 5M39 -16Q47 -13 49 -4', '#915452', 2)
      line('M49 -36Q56 -17 43 -9', ivory, 2.1)
    })
    path('M-36 4L-30 -20L-14 -30H13L30 -20L35 5L23 27L0 35L-25 25Z', shade(-24, 30, ...basalt), ink, 3.6)
    pair(0, () => {
      path('M0 -28L15 -31L28 -20L16 -14L12 -5L0 1Z', shade(-31, 2, ...basalt), ink, 2.3)
      line('M1 -22L9 -17L6 -10L14 -5M16 -14L25 -19', '#ff7028', 2.6)
      glare(18, 0, 1, 1.06, '#ff5719')
      path('M17 13L32 5Q34 23 16 30Z', shade(7, 29, ...porcelain), ink, 2.2)
    })
    oval(0, 20, 20, 10, dark, ink, 2.2)
    path('M-17 23L-12 18L-8 25L-3 20L2 26L6 19L11 24L16 20', '#ffac33', '#f56c37', 1.3)
    path('M-20 9L-10 3H10L20 10L12 18H-12Z', grad(-4, 5, 20, ...basalt), ink, 2.7)
    for (const x of [-8, 8]) dot(x, 11, 3, dark)
  })
}

function storm(p: Brush) {
  const { pair, path, wash, shade, line, oval, move, pose, wing, stage, glare, spark } = p
  // Tornado spirals behind the bird, tapering to a lightning tail.
  path('M49 85Q32 109 66 119L52 122L82 132L70 150L105 128L92 124Q131 109 111 86Z',
    shade(85, 150, ...cobalt), ink, 3)
  line('M48 101Q80 124 122 101M60 122Q77 130 99 120M78 142L90 134', '#a1fffb', 2.8)
  pair(80, () => {
    if (stage) {
      const bolt = 'M8 65L32 15L31 40L53 25L40 59'
      line(bolt, ink, 6)
      line(bolt, '#ffe97b', 3.2)
    }
    // Fan of overlapping vanes. Only the flight feathers move; the carpal
    // joints carrying the two weak points stay registered to the hit test.
    move(37, 65, .055 * wing - pose * .08, () => {
      for (let i = 4; i >= 0; i--) move(-6, 11, .43 + i * .48, () => {
        const s = 1 - i * .08
        move(0, 0, 0, () => {
          path('M-12 6Q-18 -13 -2 -34L6 -51L10 -33L14 -37Q20 -2 1 8Z',
            shade(-49, 10, ...(i % 2 ? ice : cobalt)), ink, 3)
          wash('M-7 0L7 -43L4 -19L10 -24L0 -4Z', '#f6ffff9b')
          line('M-5 3Q7 -16 8 -29', '#293880', 1.5)
        }, s)
      })
    })
    path('M13 81Q18 56 38 44L53 45L63 62L50 85L30 103L35 85L20 93Z',
      shade(42, 100, ...cobalt), ink, 3.2)
    line('M25 76L34 66L30 81L49 70L39 92', '#bdeaff', 2.6)
    if (stage === 2) {
      line('M48 92L65 99L45 108L55 112L35 132', ink, 5)
      line('M48 92L65 99L45 108L55 112L35 132', '#fff692', 2.5)
      spark(61, 98, 6, '#7cfaff')
    }
  })
  oval(80, 82, 33, 36, shade(50, 114, ...cobalt), ink, 3)
  pair(80, () => {
    path('M1 89L12 69L36 74L30 81L39 80L22 99Z', shade(70, 96, ...snow), ink, 2)
    move(27, 110 + pose * 3, .15, () => {
      for (const x of [-8, 0, 8]) move(x, 0, x * .032, () => {
        path('M-6 -3Q-4 -11 3 -6Q9 4 2 12Q1 4 -6 4Z', shade(-7, 10, ...brass), ink, 2)
      })
    })
  })
  move(80, 54 + wing * 1.5, 0, () => {
    pair(0, () => {
      path('M2 -12L14 -34L17 -18L30 -27L25 -9L36 -12L28 7L34 11L23 17L27 26L5 22Z',
        shade(-34, 23, ...cobalt), ink, 2.7)
      line('M10 -8L20 -12L16 -4L28 -8', '#9bffff', 2)
    })
    path('M-27 0L-24 -15L0 -26L23 -15L27 0L17 19L0 27L-17 19Z', shade(-23, 23, ...snow), ink, 2.8)
    path('M-12 -16L-3 -42L2 -31L12 -44L8 -20L16 -23L0 3Z', shade(-40, -1, ...brass), ink, 2.8)
    pair(0, () => {
      glare(14, 3, 1, .85, '#23d9ff')
      line('M5 0L24 -9L30 -8', ink, 3.1)
      line('M11 14L20 10', '#3679b9', 1.7)
    })
    path('M-10 10L0 4L10 10L0 28Z', shade(5, 26, ...brass), ink, 2.4)
    wash('M0 7L7 11L0 22Z', '#9c4133')
  })
}

function frost(p: Brush) {
  const { pair, path, shade, line, oval, move, gem, band, pose, wing, stage, dot, eye } = p
  pair(80, () => {
    // Layers of translucent tulle between the ice spires.
    if (stage) crystal(p, 29, 88, .43, 53)
    if (stage === 2) crystal(p, 38, 102, .65, 51, cobalt)
    path('M0 61Q31 45 42 96L60 133L36 130L31 140L0 129Z', shade(67, 138, ...cobalt), ink, 2.9)
    path('M21 63C53 54 34 102 58 110Q52 129 24 115L9 81Z', shade(60, 124, ...snow), ink, 2.3)
    line('M29 70Q43 78 40 94T49 115', '#72cfff', 2)
    crystal(p, 35, 119, .88, 37)
    crystal(p, 34, 130, 1.11, 28, cobalt)
  })
  path('M61 78L99 78L100 100Q109 123 127 137Q81 158 34 137Q55 113 61 78Z',
    shade(76, 148, ...cobalt), ink, 3.4)
  pair(80, () => {
    path('M2 98Q11 125 31 131L24 140L13 136L5 144Z', shade(97, 143, ...ice), ink, 2)
    line('M8 107L17 125L23 130M13 114L22 116', ivory, 1.6)
    path('M11 83Q28 72 35 86L45 80L52 97L29 109L15 97Z', shade(79, 109, ...cobalt), ink, 2.8)
    oval(44, 89, 8, 10, shade(81, 100, ...snow), ink, 2)
    p.mitt(49, 88, 7, porcelain, -.3)
    path('M1 79L14 62L35 73L26 75L31 82L12 82L4 94Z', shade(66, 94, ...snow), ink, 2.4)
  })
  path('M70 95L80 87L90 95L81 136Z', shade(90, 136, ...snow), ink, 2)
  gem(80, 95, 7, violet)
  band('M27 68L36 130', 4.8, shade(68, 130, ...brass))
  line('M26 68L35 127', ivory, 1.4)
  gem(36, 131, 4, ice)
  move(80, 56 + wing, -.04 * pose, () => {
    oval(0, -3, 33, 28, shade(-28, 25, ...snow), ink, 3)
    path('M-25 -13Q-31 19 0 24Q31 19 25 -13Q0 -27 -25 -13Z', shade(-7, 25, ...porcelain), ink, 2.4)
    pair(0, () => {
      eye(11, 3, '#1175ab', .82)
      line('M5 -5L16 -9M15 -1L18 -4', '#503459', 1.7)
      oval(16, 11, 4, 2.3, '#fa779c6e')
      dot(15, 10, 1, ivory)
      path('M0 -16Q5 -6 18 -6C31 2 9 11 28 23L26 16Q45 -10 24 -22L6 -29Z',
        shade(-27, 24, ...snow), ink, 2.4)
      line('M5 -17Q29 -16 25 2L23 10', '#70caee', 1.8)
      gem(28, 19, 4.3, ice)
      crystal(p, 16, -19, .53, 27, cobalt)
    })
    line('M-4 15Q0 13 4 15', '#9c364f', 1.7)
    path('M-21 -18L-25 -34L-11 -28L-7 -42L0 -35L7 -42L11 -28L25 -34L21 -18L0 -9Z',
      shade(-42, -10, ...brass), ink, 2.3)
    line('M-20 -22L0 -12L20 -22', ivory, 1.8)
  })
}

function devourer(p: Brush) {
  const { pair, path, shade, grad, line, dot, oval, move, band, wing, stage, pose, spark } = p
  pair(80, () => {
    // Hooked feelers curl in opposite directions around the mantle.
    const feeler = 'M23 95C75 101 83 26 44 37C33 40 38 57 48 51'
    band(feeler, 10, shade(35, 100, ...abyss))
    line('M44 39C78 29 67 90 28 91', '#ce74f2', 2.3)
    if (stage) crystal(p, 26, 48, .48, 39, violet)
    if (stage === 2) {
      crystal(p, 51, 59, .35, 30, rose)
      spark(56, 27, 6, '#ff79cd')
    }
    move(0, 0, wing * .022, () => {
      path('M17 90C69 61 86 113 57 125Q38 131 47 111Q48 121 56 114C67 98 42 93 36 115Z',
        shade(87, 126, ...abyss), ink, 3)
      line('M33 99C51 78 77 106 56 119', '#f093de', 2.4)
      for (let i = 0; i < 4; i++) dot(43 + i * 5, 91 + i * i * .9, 2.1, '#7a3ea9', ink, 1.1)
    })
    path('M6 97C69 91 50 155 22 143C4 135 30 115 33 131Q18 122 25 136Q49 141 26 116Z',
      shade(98, 145, ...abyss), ink, 3)
    line('M26 106Q59 140 30 140', '#ca71d7', 2)
    for (let i = 0; i < 3; i++) oval(39 + i * 2.2, 112 + i * 6, 2.5, 3.1, '#ff89bd', ink, 1.2)
  })
  path('M45 51Q42 26 55 16L66 27L80 10L94 27L105 16Q118 26 115 51C161 101 112 138 80 127C48 138 -1 101 45 51Z',
    grad(66, 41, 95, ...abyss), ink, 3.7)
  pair(80, () => {
    path('M10 36L24 24L21 38L37 48L25 63L10 56Z', shade(29, 58, ...midnight), ink, 2.1)
    for (let i = 0; i < 2; i++) move(22 + i * 11, 52 + i * 10, -.33, () => {
      oval(0, 0, 8, 5.7, shade(-6, 6, ...rose), ink, 2.1)
      oval(-1, 0, 2.2, 4.5, ink)
      dot(3, -2, 1.5, '#fff')
    }, 1 - i * .25)
    line('M8 25L1 16M29 69L40 66L42 74', '#ea9dff', 1.7)
  })
  move(80, 94, pose * .07, () => {
    oval(0, 0, 36, 34, grad(1, 1, 34, dark, '#3f174e', '#ad327d', ink), ink, 3)
    radial(p, 14, i => {
      const tall = i % 2 === 0
      path(tall ? 'M-5 -31L1 -34L6 -30L-3 -17Z' : 'M-5 -30L0 -33L5 -31L2 -21Z',
        shade(-33, -18, ...porcelain), ink, 1.6)
    })
  })
  // A second hooked tentacle carries the siphon organ.
  path('M112 95Q155 101 138 63L130 55Q131 84 118 76Z', shade(59, 95, ...abyss), ink, 3)
  line('M126 87Q139 86 136 71', '#dc98ff', 2)
  for (let i = 0; i < 3; i++) dot(133, 71 + i * 7, 2.8, '#f283cf', ink, 1.2)
}

function machine(p: Brush) {
  const { pair, path, line, shade, grad, oval, dot, move, band, stage, pose, wing, glow } = p
  const metal = shade(25, 128, ...iron)
  function joint(x: number, y: number, r: number) {
    dot(x, y, r, grad(x - 2, y - 3, r * 1.4, ...iron), ink, 2.6)
    dot(x, y, r * .55, '#28314e', ink, 1.1)
    dot(x, y, r * .29, '#94fff5')
  }
  pair(80, () => {
    // Four hydraulic legs with independent hip, piston and claw plates.
    for (let i = 0; i < 2; i++) move(17 + i * 11, 99 - i * 13, i ? -.14 : .25, () => {
      band('M0 0L13 12L22 33', 9, shade(0, 32, ...iron))
      joint(12, 14, 8)
      move(19, 28, wing * .06, () => {
        path('M-10 -5L5 -11L15 0L20 17L9 13L-5 14L-11 2Z', shade(-10, 15, ...rust), ink, 2.9)
        path('M3 2L12 2L19 17L9 13Z', shade(2, 17, ...iron), ink, 2)
        line('M-6 -3L4 -7M-3 3L2 1', '#fcdb81', 1.8)
      })
    })
    band('M19 72C83 56 59 17 36 24L22 32', 7, '#394264')
    line('M19 70C83 54 59 15 36 22L22 30', '#77fffb', 2)
    move(42, 51, .28, () => {
      if (stage === 2) fire(p, 0, -17, .72)
      path('M-11 12V-24L-8 -29H8L11 -23V12Z', shade(-28, 13, ...iron), ink, 2.8)
      for (const y of [-19, -11, -3]) oval(0, y, 7, 2.7, '#232638', ink, 1.3)
    })
    if (stage) {
      band('M52 64L67 41', 4, '#88b0ca')
      joint(67, 41, 5.6)
    }
  })
  path('M34 68L43 37L60 21H100L117 37L126 68L117 103L99 119H61L43 103Z', metal, ink, 3.7)
  pair(80, () => {
    path('M8 29L19 22L37 38L43 64L24 72L14 49Z', shade(29, 69, ...rust), ink, 2.7)
    path('M10 79L35 68L46 86L31 113L15 115Z', shade(74, 112, ...midnight), ink, 2.4)
    joint(28, 41, 5)
    line('M22 55L29 61L38 57M13 107L27 105L33 95', '#ffdd83', 2.1)
  })
  path('M57 38L65 19H95L103 38L93 51H67Z', shade(19, 52, ...iron), ink, 3)
  path('M60 34L71 28H89L100 34L92 44H68Z', dark, ink, 2.4)
  glow(80, 37, 23, '#f8365588')
  for (const x of [69, 75, 81, 87]) move(x, 36 + pose, -.2, () => {
    path('M-1 -3H3V4H-1Z', '#ff4e54', '#ffb377', .8)
  })
  path('M55 84L80 97L105 84L99 109L80 117L61 109Z', shade(85, 116, ...rust), ink, 2.9)
  for (const x of [69, 76, 83, 90]) move(x, 100, .1, () => line('M0 0L-2 7', ink, 3.7))
  pair(80, () => {
    joint(44, 70, 14)
    path('M31 86L35 68L56 64L68 80L64 100L51 113L32 109Z', shade(67, 114, ...iron), ink, 3.2)
    line('M39 72L53 69L61 78', ivory, 2.1)
    for (const x of [39, 46, 53]) move(x, 105, -.35, () => line('M0 -4L0 3', ink, 3.2))
  })
}

function tree(p: Brush) {
  const { pair, path, wash, line, move, band, shade, grad, oval, dot, leaf, glare, wing, stage, pose } = p
  function foliage(x: number, y: number, s: number) {
    move(x, y, .05 * wing, () => {
      path('M-26 9Q-34 -5 -20 -11Q-18 -24 -6 -20Q2 -32 12 -20Q27 -22 24 -7Q36 4 23 13Q15 25 1 19Q-9 25 -14 16Q-23 21 -26 9Z',
        grad(-8, -17, 42, '#f3f390', '#78bd54', '#217464', '#19484c'), ink, 2.9)
      for (let i = 0; i < 5; i++) leaf(-15 + 7 * i, i % 2 ? -6 : 5, 13 + i % 2 * 4, (i - 2) * .63, lime)
      line('M-19 11Q-13 9 -11 12M5 8Q11 6 19 2', '#adf28d', 1.6)
      if (stage) for (const a of [-12, 7]) move(a, a * .4, a, () => {
        radial(p, 5, () => oval(0, -3, 2.6, 3.3, '#fff5c6', '#7a5033', .95))
        dot(0, 0, 2.4, '#ff983c')
      })
    }, s)
  }
  pair(80, () => {
    band('M9 66Q39 51 46 39L58 28', 9, shade(25, 71, ...bark))
    foliage(43, 50, .88)
  })
  foliage(79, 35, 1.1)
  pair(80, () => {
    // Curved antlers are also living branches.
    path('M12 61Q37 50 31 18L39 32L52 23L48 37L65 34L52 46L42 45L31 67Z',
      shade(21, 66, ...wood), ink, 2.8)
    line('M27 56Q38 49 39 38L47 32M40 41L50 42', '#ffe29d', 1.8)
    leaf(47, 36, 19, .9)
    if (stage === 2) {
      leaf(35, 42, 26, -.55, ['#fff2a1', '#ff9c36', '#c14629'])
      leaf(49, 66, 24, .64, ['#fff3ae', '#ffb23d', '#b54b33'])
    }
    path('M9 70Q31 76 43 68L63 62L67 77L54 101L30 112L24 100Z', shade(63, 111, ...bark), ink, 3.4)
    line('M32 92Q54 88 55 69M36 98L49 90L60 90', '#f8ab5b', 2)
    path('M27 111L39 87L61 89L71 105L64 124L46 130L29 122Z', shade(87, 130, ...bark), ink, 3)
    for (let i = 0; i < 3; i++) move(39 + i * 10, 119, .24 - i * .21, () => {
      path('M-5 -8L6 -6Q3 11 9 14L-2 12L-8 3Z', shade(-6, 13, ...wood), ink, 1.9)
    })
    leaf(57, 93, 25, .53)
  })
  path('M49 59L78 43L110 59L106 91Q108 124 130 138L102 132L94 144L79 135L68 145L51 135L28 140Q56 120 49 59Z',
    shade(44, 145, ...bark), ink, 3.4)
  pair(80, () => {
    path('M17 77C38 92 13 122 38 136L21 134L9 121Z', shade(80, 134, ...wood), ink, 2.1)
    line('M18 93Q28 106 17 116L28 129M4 120L13 132L12 139', '#ffd680', 1.9)
    wash('M4 94L7 71L13 64L14 87L10 102Z', '#482431')
  })
  move(80, 69 + pose * 2, 0, () => {
    path('M-36 -14L-15 -25L0 -21L17 -26L36 -13L32 9L20 23L8 20L0 31L-11 20L-21 24L-32 9Z',
      shade(-21, 31, ...bark), ink, 3.1)
    pair(0, () => {
      glare(17, 4, 1, .97, '#a5fc31')
      path('M1 -6L20 -13L34 -14L24 -7L5 0Z', shade(-16, 0, ...wood), ink, 1.8)
      line('M3 -14L9 -19L19 -20M14 16L24 12L27 6', '#ffce79', 1.8)
      leaf(4, -12, 23, .75)
    })
    path('M-7 9L0 1L7 9L0 15Z', '#c87938', ink, 2)
    line('M-9 19L0 17L10 19', ink, 2.6)
  })
}

function traveler(p: Brush) {
  const { path, line, shade, move, pair, dot, oval, glow, band, wash, wing, stage, pose } = p
  move(80, 68, -.13 + wing * .04, () => {
    dot(0, 0, 56, '#20305890', ink, 8)
    dot(0, 0, 56, '', shade(-60, 60, ...brass), 5.3)
    dot(0, 0, 46, '', '#79fbd9', 1.5)
    radial(p, 36, i => line(i % 3 ? 'M0 -53V-50' : 'M0 -53V-45', i % 3 ? ivory : '#ffe389', i % 3 ? 1.1 : 2.4))
    if (stage) radial(p, 8, () => {
      path('M-4 -55L0 -64L4 -55L0 -51Z', '#6fffd6', ink, 1.8)
    })
  })
  pair(80, () => {
    move(22, 85, -.14 * wing, () => {
      path('M0 -19C45 -8 30 33 48 36L34 39L38 50Q24 51 14 22L-15 3Z',
        shade(-16, 45, ...sea), ink, 3)
      line('M3 -9Q25 -6 25 20L33 37', '#fff9b2', 2)
    })
    if (stage === 2) crystal(p, 53, 87, .4, 26, sea)
  })
  path('M51 74L93 61Q104 101 125 130Q108 145 83 133L63 147Q41 144 29 134Q51 118 51 74Z',
    shade(68, 147, ...midnight), ink, 3.4)
  path('M71 77L92 77L111 132L89 125L71 142L51 136Z', shade(77, 139, ...sea), ink, 2.8)
  line('M44 117Q48 132 63 133M104 112L116 128L109 129M64 137L84 119L92 121', '#fcd78d', 2.2)
  pair(80, () => {
    path('M5 74L32 69L53 89L41 105L22 93L16 111L4 107Z', shade(69, 110, ...midnight), ink, 2.7)
    path('M0 91L14 81L25 85L6 98L0 115Z', shade(83, 115, ...brass), ink, 2)
    p.mitt(42, 90, 8, iron)
  })
  band('M116 49L128 120', 4, '#ca7836')
  line('M115 51L126 117', '#fff6ae', 1.5)
  line('M84 84Q103 91 99 120', ink, 4.2)
  line('M84 84Q103 91 99 120', '#ffc570', 2)
  move(71, 57 + pose * 2, -.08, () => {
    path('M-33 -5Q-22 -39 10 -39L29 -42L23 -27Q40 -13 33 16L9 32L-22 26L-36 13Z',
      shade(-35, 27, ...midnight), ink, 3.2)
    wash('M-25 -13Q-7 -32 14 -30L7 -22L23 -14L4 -17L-8 -13Z', '#b1aae174')
    path('M-28 8Q-24 -11 -5 -13Q20 -10 26 9L17 22L-5 27L-25 19Z', dark, ink, 2.2)
    line('M-32 6Q-26 -13 -5 -17Q19 -13 30 7', '#fed389', 3.3)
    pair(-3, () => {
      glow(11, 5, 12, '#21ffc488')
      oval(11, 5, 3.7, p.hit ? 1 : 7.3, '#91fff0', '', 0, .18)
      dot(10, 2, 1.5, ivory)
    })
    path('M-31 17Q-5 28 30 13L24 26L-3 36L-30 26Z', shade(14, 36, ...sea), ink, 2.7)
    line('M-24 23Q-4 30 18 21', ivory, 1.8)
    p.gem(-5, -16, 6, sea)
  })
}

function chaos(p: Brush) {
  const { pair, path, shade, line, move, dot, grad, oval, wing, stage, pose, glare, spark, wash } = p
  // Opposite solar and lunar blades interleave in front of the nebula.
  move(80, 78, wing * .07, () => {
    dot(0, 0, 51, grad(-9, 6, 61, '#ffcacc', '#a43497', '#472277', dark), ink, 3.4)
    radial(p, 12, i => {
      line('M0 -45L2 -57L6 -61', i % 2 ? '#fe77c6' : '#9ae8ff', 1.8)
      dot(6, -61, 2.3, ivory, ink, 1)
    })
    if (stage) radial(p, 6, i => crystal(p, 0, -42, .36, 28, i % 2 ? rose : cobalt))
  })
  pair(80, side => {
    const pal = side > 0 ? cobalt : rose
    const edge = side > 0 ? '#56fff7' : '#ffba52'
    path('M12 55Q54 53 66 19Q83 54 49 76L65 68L56 92L33 105L7 90Z',
      shade(25, 104, ...pal), ink, 3.5)
    path('M43 61L62 42L59 58L37 75L27 71Z', shade(39, 76, ...midnight), ink, 2)
    line('M67 31Q66 54 46 66L53 67L34 81', edge, 2)
    move(27, 87, .05 * wing, () => {
      path('M-3 2L29 -11L45 -25L42 3L30 18L44 14Q35 46 -10 55L5 31L-8 22Z',
        shade(-17, 56, ...midnight), ink, 3.2)
      path('M12 11L34 -4L23 18L31 15L4 42L11 26L4 24Z', shade(-4, 44, ...pal), ink, 2.1)
      line('M36 -11L16 5L8 4M14 30L30 19', edge, 1.8)
      if (stage === 2) spark(33, 20, 8, edge)
    })
    path('M3 54L17 16L22 34L42 15L37 44L21 65Z', shade(15, 66, ...pal), ink, 2.8)
    line('M11 47L18 30L21 42L35 29', ivory, 1.9)
  })
  move(80, 67 + pose * 2, 0, () => {
    path('M0 -55L15 -22L29 -9L22 12L0 31L-23 12L-29 -9L-15 -22Z',
      shade(-50, 24, ...midnight), ink, 3.5)
    wash('M0 -50L3 -19L21 -4L14 11L0 23Z', '#912968')
    pair(0, side => {
      glare(14, 0, 1, .96, side > 0 ? '#58eaff' : '#ff4863')
      path('M1 13L21 6L9 24L3 19Z', shade(6, 24, ...porcelain), ink, 1.9)
      line('M5 -11L13 -13L6 -25', '#ffe18e', 1.7)
    })
    p.gem(0, -19, 6, rose)
  })
  oval(80, 105, 23, 28, grad(77, 101, 28, '#ff739d', '#55246c', dark), ink, 2.8)
  pair(80, () => {
    path('M4 125L22 109L16 134L0 149Z', shade(109, 148, ...violet), ink, 2.4)
    line('M9 129L5 139', ivory, 1.6)
  })
}

// Each rush mask is drawn from its centreline outwards. The face moves during
// windup while the silhouette and the three targetable sockets stay aligned.
function mask(palette: string[], outline: string, inlay: string, eyeY: number): Illustration {
  return p => {
    const { shade, move, pair, path, line, clip, wash, stage, pose, wing } = p
    const trim = stage === 2 ? flame : stage === 1 ? brass : palette
    const enamel = shade(16, 144, ...palette)
    const metal = shade(20, 136, ...midnight)
    pair(80, () => {
      wash(outline, enamel)
      clip(outline, () => {
        line(outline, '#ffffff80', 11)
        path(inlay, metal, ink, 3)
        line(inlay, trim[1], 1.5)
        if (stage) line(outline, trim[1], 10)
        wash('M0 18L58 30L0 66ZM0 96L72 71L65 151H0Z', '#22194230')
      })
      line(outline, ink, 3.6)
    })
    move(80, eyeY + 3 * pose + wing, 0, () => {
      path('M-33 -18L0 -6L33 -18L28 6L0 23L-28 6Z', shade(-18, 20, ...midnight), ink, 3)
      pair(0, () => {
        p.glare(15, 0, 1, .94, trim[1])
        line('M3 13L19 9L9 17', trim[0], 1.8)
      })
      p.gem(0, 17, 6 + stage, trim)
    })
  }
}

export const illustrations: Record<BossId, Illustration> = {
  lava, storm, frost, void: devourer, machine, tree, time: traveler, chaos,
  ...strongholds,
  hive: mask(brass, 'M0 12L12 30L28 19L24 48C61 -3 94 49 57 78Q84 110 32 108L28 128L0 149',
    'M0 49L23 41L33 64L65 42L48 76L31 87L0 92M0 103L34 95L31 110L0 118M0 127L26 120L0 148', 73),
  forge: mask(rust, 'M0 23H52L73 37L57 63L36 73L31 105L60 121V143H0',
    'M0 40H67L48 60L0 66M0 101L28 89L30 108L52 127H0', 79),
  penguin: mask(cobalt, 'M0 15Q40 14 43 65Q72 75 70 118L45 105L48 132L62 145L0 142',
    'M0 23Q39 28 40 67L66 101L39 87L31 63L0 42M0 139L27 133Q51 90 0 74', 55),
  kite: mask(brass, 'M0 8L73 55L43 88L68 127L41 114L34 140L24 106L0 152',
    'M0 14L64 55L0 86L36 94L0 142M37 85L56 115L34 104Z', 66),
  drill: mask(bark, 'M0 27L20 35Q53 4 56 50L44 66L66 84L73 130L51 119L32 137L0 144',
    'M0 35L40 53L60 90L46 122L0 145M34 88L57 90L67 118L47 105Z', 73),
  portal: mask(abyss, 'M0 10L29 26L53 20L67 56L55 73L57 122L71 146H0',
    'M0 38Q43 38 43 83V127H0M51 32L60 55L52 65L42 48Z', 78),
  orchid: mask(rose, 'M0 9Q32 12 29 42Q81 9 66 68L49 85Q85 137 26 120L0 149',
    'M0 45L14 21L23 57L60 39L39 78L60 104L24 99L0 142', 65),
  phoenix: mask(flame, 'M0 9L24 43L59 13L55 39L74 31L61 74L70 99L38 93L53 137L17 121L0 151',
    'M0 47L48 31L35 61L66 45L51 78L28 89L43 121L0 98', 74),
  beacon: mask(brass, 'M0 8L42 31L66 23L61 55L40 48L36 69L49 113L66 126V145H0',
    'M0 18L32 29L26 60H0M0 80L36 65L42 86L0 107M0 128L47 110L61 133H0', 86),
  drummer: mask(rust, 'M0 14L29 34Q67 17 56 66L72 92L64 136L40 127L23 145H0',
    'M0 27L49 53L63 114L42 101Q34 143 0 137M0 82Q37 80 28 114L0 128', 58),
  chess: mask(midnight, 'M0 8H9V20H22V32H10V42L51 24L42 68L37 89L55 111L65 140H0',
    'M0 54L43 37L33 78L21 86L40 113H0M0 122H50L56 134H0', 75),
  bat: mask(rose, 'M0 40L28 12L33 49Q50 23 73 24L65 65L73 105Q44 85 34 132L15 119L0 148',
    'M0 50L26 25L29 67L65 35L43 81L63 91L37 108L0 140', 73),
  stag: mask(lime, 'M0 36L16 43L29 12L34 34L55 13L50 38L72 27L58 56L38 60L64 74L43 91L52 143L22 134L0 145',
    'M0 51L21 52L42 28L37 50L62 39L31 75L46 119L0 136', 76),
  tortoise: mask(flame, 'M0 26L27 17L45 48Q67 54 73 99L54 109L64 137H27L0 128',
    'M0 35L31 43L45 62L68 94L42 103L23 127L0 112M35 57L26 90L6 99L0 46', 75),
  jelly: mask(sea, 'M0 11Q62 11 69 79L47 93Q69 110 40 146L28 106L15 141L0 119',
    'M0 26Q49 20 60 76L36 91L44 121L24 90L0 104M0 31L16 47L0 60', 72),
  compass: mask(brass, 'M0 7L19 26L50 20L55 52L74 78L55 103L51 139L19 132L0 153',
    'M0 25Q54 27 54 80Q52 129 0 134M0 45L43 80L0 112', 79),
  spider: mask(violet, 'M0 18L31 45L65 14L69 58L57 45L38 69L71 74L74 121L55 91L39 99L57 148L19 125L0 141',
    'M0 24L29 50L59 28L32 78L62 82L41 93L18 114L0 129', 78),
  mimic: mask(brass, 'M0 20H34Q64 20 64 55L69 74L54 84L67 101L59 139L0 145',
    'M0 30H35L53 54V66H0M0 70L62 77L49 97L58 117L0 127M0 92L17 80L27 104L36 86L42 100L0 120', 47),
  totem: mask(lime, 'M0 12L35 23L33 47L73 38L66 82L44 104L30 102V123L47 145H0',
    'M0 24L25 32L17 74L67 48L55 82L29 97L24 123H0M0 132H33L39 141H0', 78),
  bull: mask(rust, 'M0 35L24 43Q52 44 64 9Q82 48 43 67L69 84L50 97L52 141L15 137L0 122',
    'M0 44L30 55L41 80L53 83L34 96L41 133L0 113M35 52L60 29L45 57Z', 68),
  narwhal: mask(cobalt, 'M0 8L15 43L40 39L69 20L58 61Q81 99 43 114L62 143L27 135L0 146',
    'M0 15L11 49L36 52L54 42L46 68L63 90Q57 114 0 126', 79),
  eel: mask(lime, 'M0 43C9 -8 74 16 57 58L71 46L61 92L39 99Q32 134 65 135Q22 151 0 121',
    'M0 65C11 1 70 26 43 62L59 61L37 89Q11 117 41 139L0 113', 59),
  train: mask(iron, 'M0 17H54L43 39L48 68L63 80V121L73 145H0',
    'M0 28H39L35 52H0M0 59H41V95H0M0 104L48 99L63 137L45 117L0 131', 56),
  oracle: mask(violet, 'M0 9L22 33L48 25L45 59L68 83L50 108L62 138L24 127L0 151',
    'M0 24L35 44L38 69L57 85L39 85L50 121L0 93M0 102L27 120L0 140', 73),
  snail: mask(sea, 'M0 31L26 49Q56 3 64 35Q68 48 46 63Q72 86 45 116L71 138L0 144',
    'M0 43L30 60L55 27L39 72Q60 126 0 122M0 94L29 76Q41 113 0 107', 57),
  lantern: mask(jade, 'M0 10L38 24L32 43Q69 54 60 99L37 119L43 139L14 133L0 150',
    'M0 22L31 30L20 41L37 56L42 94L26 111L0 120M0 51L19 64L16 99L0 107', 62),
  pirate: mask(bark, 'M0 13L36 33L73 24L58 64L40 65L47 90L69 102L59 137L0 144',
    'M0 19L35 42L63 34L52 57H0M0 95L31 71L39 94L57 110L0 135', 77),
  harp: mask(rose, 'M0 38L33 12Q72 14 53 64Q39 90 67 118L39 139L0 147',
    'M0 48L36 25L47 48Q28 96 54 113L0 130M11 42V120M24 34V114M35 34V105', 96),
  pyramid: mask(brass, 'M0 8L35 60H47V80L60 99V115H71V144H0',
    'M0 22L24 59L0 71M0 86L40 66V84L0 103M0 119L54 97V114L0 135', 89),
  eclipse: mask(abyss, 'M0 8L16 37L45 15L46 52L74 44L57 79L72 105L45 107L49 139L16 124L0 151',
    'M0 26L37 43L48 72L65 99L38 95L40 123L0 108M0 46Q42 51 32 86L0 105', 73),
}

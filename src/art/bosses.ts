import type { BossEncounter, BossId, BossPart, BossPartId } from '../game/bosses'
import { brush, type Brush, ink, brass, porcelain, midnight, snow, sea } from './festival/brush'
import { flame, ice, violet, lime, wood, tau, type Ink } from './paint'

const basalt = ['#a98589', '#634254', '#382638', '#1d1928']
const cobalt = ['#c1edff', '#5ca1e6', '#42429b', '#262353']
const abyss = ['#ba86ef', '#6845af', '#392466', '#161531']
const iron = ['#f9ffff', '#a5bbca', '#586783', '#323249']
const rust = ['#fff0af', '#ee9857', '#ae4236', '#532440']
const bark = ['#ffdb89', '#b56a40', '#653644', '#392537']
const rose = ['#fff6cc', '#ff80a9', '#ca215e', '#631651']
const ivory = '#fffadd'
const dark = '#17142e'

type Art = (p: Brush) => void

function radial(p: Brush, n: number, draw: (i: number) => void, offset = 0) {
  for (let i = 0; i < n; i++) p.move(0, 0, offset + i * tau / n, () => draw(i))
}

function fire(p: Brush, x: number, y: number, size: number, angle = 0) {
  const { move, path, wash, shade, glow, wing } = p
  move(x, y, angle + wing * .06, () => {
    glow(0, -14, 22, '#ff56199e')
    path('M-3 1C-19 -4 -8 -18 -10 -26Q-4 -22 -5 -16C4 -22 -4 -27 3 -39Q2 -29 10 -22L9 -14L14 -19Q18 -2 5 1Z',
      shade(-37, 0, '#fff5a8', '#ffae23', '#fa3b15', '#97143c'), '#a22b2c', 1.6)
    wash('M-2 -1Q-9 -4 -5 -15L-1 -11Q4 -15 3 -25Q16 -8 4 -2Z', shade(-22, -2, '#fffcd7', '#ffdb42'))
  }, size)
}

function crystal(p: Brush, x: number, y: number, angle: number, length: number, colors = ice) {
  p.move(x, y, angle, () => {
    p.path('M0 2L-8 -7L-6 -25L1 -40L8 -19L7 -6Z', p.shade(-38, 1, ...colors), ink, 1.8)
    p.wash('M1 -40L1 -18L-6 -25ZM1 -18L7 -6L0 2Z', '#ffffffb5')
    p.wash('M1 -40L8 -19L1 -18L0 2Z', '#34278951')
    p.line('M-5 -23L1 -18L7 -19M1 -18L0 -2', '#fffdeacc', 1.3)
  }, length / 40)
}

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

const illustrations: Record<BossId, Art> = {
  lava, storm, frost, void: devourer, machine, tree, time: traveler, chaos,
}

// Details below are in a local frame of radius 14. No part is baked into
// its parent sprite, so its intact, charging and ruined states are separable.
function lens(p: Brush, r: number, colors: string[]) {
  p.dot(0, 0, r, p.grad(-r * .28, -r * .4, r * 1.4, ...colors), ink, 1.8)
  p.oval(-r * .3, -r * .53, r * .4, r * .16, '#ffffffcc', '', 0, -.42)
}

function rim(p: Brush, n: number, colors = brass) {
  const { dot, shade, line } = p
  dot(0, 0, 14, shade(-14, 14, ...colors), ink, 2)
  dot(0, 0, 10.4, dark, ink, 1.5)
  radial(p, n, () => line('M0 -13V-11', ink, 1.4))
}

function snowflake(p: Brush, count: number) {
  radial(p, count, () => {
    p.path('M-1 -3L-2 -8L-5 -10L-2 -10L0 -15L2 -10L5 -10L2 -8L1 -3Z',
      p.shade(-14, -3, ...ice), '#313969', 1.2)
    p.line('M0 -5V-11', ivory, 1.2)
  })
  lens(p, 5, cobalt)
}

function spiral(p: Brush, colors: string[], n: number) {
  radial(p, n, () => {
    p.path('M0 1Q-9 -6 1 -14Q-3 -7 6 -5Z', p.shade(-14, 0, ...colors), ink, 1.2)
    p.line('M-2 -8Q-3 -6 0 -4', ivory, 1)
  }, p.wing * .17)
}

const organs: Record<BossPartId, Art> = {
  gauntlet(p) {
    p.path('M-14 4L-10 -10L1 -14L12 -8L14 6L5 14L-7 12Z', p.shade(-13, 14, ...flame), ink, 2.3)
    p.path('M-9 3L-6 -7L1 -9L8 -5L9 6L3 8L-6 7Z', p.shade(-9, 9, ...basalt), ink, 1.5)
    p.line('M-11 -5L-2 1L4 -11M-2 1L2 5L0 12M3 6L12 4', '#ffda48', 2.2)
  },
  vent(p) {
    p.path('M-14 7L-10 -7L3 -10L12 -4L15 9L3 14L-7 12Z', p.shade(-6, 13, ...basalt), ink, 2)
    p.oval(0, -3, 12, 6.1, '#a81b31', ink, 2, .1)
    p.line('M-10 -2L-6 2L-5 8L-1 3L6 4L8 9L9 1', '#ff952f', 2.6)
    fire(p, 0, 1, .48, -.08)
  },
  furnace(p) {
    rim(p, 6, rust)
    fire(p, 0, 8, .5)
    p.line('M-8 -6L-5 9M8 -6L5 9', '#c47855', 2.2)
  },
  quill(p) {
    p.path('M-12 9Q-16 -10 -1 -14Q16 -11 12 4L3 13Z', p.shade(-13, 13, ...cobalt), ink, 2)
    p.path('M0 -14L-10 2H-2L-6 15L11 -4H3L8 -14Z', p.shade(-11, 12, ...brass), ink, 1.7)
    p.line('M2 -11L-4 -1H2', ivory, 1.5)
  },
  turbine(p) {
    rim(p, 8, iron)
    spiral(p, ice, 5)
    lens(p, 4.6, brass)
  },
  cyclone(p) {
    p.oval(0, 0, 14, 12, dark, '#4f4684', 2)
    spiral(p, cobalt, 3)
    p.line('M-14 2Q-13 -9 2 -9Q13 -7 13 -2M-10 4Q-2 12 11 4', '#89ffff', 1.9)
    lens(p, 5.4, ice)
  },
  scepter(p) {
    p.dot(0, 0, 10, '#318ed8', ink, 2)
    snowflake(p, 6)
  },
  diadem(p) {
    p.path('M-12 7L-11 -8L-5 -3L0 -14L6 -4L11 -8L12 7L0 13Z', p.shade(-14, 14, ...brass), ink, 2)
    p.gem(0, 0, 8, ice)
  },
  mirror(p) {
    p.oval(0, 0, 12.6, 15, p.shade(-14, 15, ...brass), ink, 2.1)
    p.oval(0, 0, 9.2, 12, p.sweep(-6, -8, 6, 8, '#cffafa', '#5596df', '#f1fffe', '#8bc8ee'), ink, 1.3)
    p.line('M-7 1L3 -8M-4 4L6 -5', '#ffffffdb', 1.9)
    p.star(3, 4, 6)
  },
  maw(p) {
    p.dot(0, 0, 14, p.grad(0, 0, 15, dark, '#642378', '#fa6694'), ink, 1.8)
    radial(p, 7, () => {
      p.path('M-5 -12L0 -14L4 -12L-2 -6Z', p.shade(-14, -6, ...porcelain), ink, 1.2)
    }, .21)
    p.line('M-7 -1Q0 -8 5 0Q1 7 -3 3', '#ed64d7', 1.6)
  },
  tendril(p) {
    lens(p, 13, abyss)
    p.path('M-10 0C-10 -12 9 -14 10 -1Q6 13 -4 8Q-11 5 -6 -3Q-3 -7 3 -3L1 1Q-4 -1 -2 3Q7 7 6 -2Q1 -12 -10 0Z',
      p.shade(-9, 8, ...rose), ink, 1.3)
    for (const x of [-5, 0, 5]) p.dot(x, -9 + Math.abs(x) * .4, 1.1, ivory)
  },
  pupil(p) {
    p.path('M-15 1Q0 -22 15 1Q1 21 -15 1Z', p.shade(-10, 10, ...porcelain), ink, 2.1)
    lens(p, 9, rose)
    p.path('M0 -8L4 1L0 8L-3 0Z', ink, '')
    p.dot(3, -3, 2.2, ivory)
  },
  hatch(p) {
    p.path('M-14 -7L0 -15L14 -7V8L0 15L-14 8Z', p.shade(-15, 14, ...iron), ink, 2.1)
    // Recessed hexagonal launch tubes surround the amber pilot light.
    radial(p, 6, () => {
      p.path('M0 -13L4 -11V-6L0 -4L-4 -6V-11Z', dark, '#8d5039', 1.2)
      p.line('M-2 -8L0 -7L2 -8', '#ff9b47', 1.6)
    })
    lens(p, 4.5, brass)
  },
  laser(p) {
    rim(p, 8, rust)
    radial(p, 4, () => {
      p.path('M-4 -13L3 -13L5 -8L0 -6L-5 -9Z', p.shade(-13, -6, ...iron), ink, 1.3)
    }, .32)
    p.glow(0, 0, 13, '#ff297ea8')
    lens(p, 6.8, rose)
    p.line('M-4 1H4', ivory, 2)
  },
  reactor(p) {
    rim(p, 12, iron)
    p.dot(0, 0, 9, p.grad(0, 0, 10, '#fffacf', '#4deee3', '#174f83'))
    radial(p, 3, () => {
      p.path('M-5 -13L4 -13L8 -6L3 -7L0 -4L-4 -7Z', p.shade(-13, -4, ...brass), ink, 1.4)
      p.line('M-2 -10H2', ivory, 1.3)
    }, p.wing * .3)
    p.star(0, 0, 5)
  },
  seed(p) {
    p.oval(0, 2, 8, 11, p.shade(-9, 13, ...brass), ink, 2)
    p.pair(0, () => {
      p.path('M0 13C-2 3 12 3 10 -12Q22 8 0 13Z', p.shade(-11, 13, ...lime), ink, 1.8)
      p.line('M3 9Q9 6 11 -2', '#faff97', 1.5)
    })
    p.line('M0 -8Q-2 -13 -8 -13M0 -8Q3 -13 8 -12', ink, 2.3)
    p.oval(-2, -3, 2, 3.5, ivory, '', 0, .47)
  },
  knot(p) {
    p.dot(0, 0, 13, p.grad(-4, -4, 17, ...bark), ink, 2.3)
    p.line('M-10 5C-15 -11 5 -12 8 -3Q12 11 -1 10Q-10 9 -6 0Q-2 -6 2 -2Q6 3 0 4', '#ffbd66', 2.1)
    radial(p, 3, () => {
      p.path('M-7 -9L-3 -15L-1 -11L4 -13L2 -8L-2 -6Z', p.shade(-15, -6, ...lime), ink, 1.4)
    }, .56)
  },
  sap(p) {
    p.path('M0 -15C4 -10 14 -3 12 5Q11 14 0 15Q-13 14 -12 3Q-12 -4 0 -15Z',
      p.grad(-3, -3, 18, '#fffacf', '#ffc340', '#e76322', '#8a2543'), ink, 2)
    p.leaf(-1, 9, 14, .64, lime)
    p.line('M-8 2Q-8 -2 -3 -6', ivory, 2.2)
    p.star(6, -2, 4)
  },
  hourglass(p) {
    p.path('M-10 -11H10Q10 -4 3 0Q10 4 10 11H-10Q-10 4 -3 0Q-10 -4 -10 -11Z',
      p.sweep(-10, 0, 10, 0, ...sea), ink, 2)
    p.wash('M-7 -7H7L0 -1ZM-8 10L0 5L8 10Z', '#ffce58')
    p.line('M0 -3V6', '#fff899', 1.7)
    p.line('M-6 -6L-4 -4M-6 6L-4 4', ivory, 1.5)
    for (const y of [-12, 12]) p.box(-12, y - 2.3, 24, 4.6, 2, p.shade(y - 2, y + 2, ...brass), ink, 1.6)
  },
  dial(p) {
    rim(p, 12)
    p.dot(0, 0, 9.8, p.shade(-10, 10, ...snow))
    radial(p, 4, () => p.line('M0 -9V-7', ink, 1.8))
    p.line('M-5 -3L0 0', ink, 2.4)
    p.move(0, 0, .55 + p.wing * .75, () => p.line('M0 1V-8', '#ab3337', 1.8))
    p.dot(0, 0, 2.2, '#ffd659', ink, 1.1)
  },
  pendulum(p) {
    p.path('M0 -15L11 0L0 15L-11 0Z', p.shade(-15, 15, ...brass), ink, 2.3)
    p.gem(0, 0, 7, sea)
    p.line('M-10 8Q-15 2 -12 -6M10 8Q15 2 12 -6', '#94ffef', 1.7)
  },
  sun(p) {
    radial(p, 8, () => {
      p.path('M-4 -7L0 -16L4 -7Z', p.shade(-16, -7, ...brass), ink, 1.4)
    }, p.wing * .1)
    lens(p, 9.5, flame)
    p.star(1, 1, 6)
  },
  moon(p) {
    p.dot(0, 0, 14, p.grad(-4, -3, 19, ...midnight), ink, 2)
    p.path('M6 -12C-12 -1 1 11 12 3C8 17 -11 13 -12 1Q-12 -12 6 -12Z',
      p.shade(-12, 12, ...snow), ink, 1.7)
    p.star(5, -4, 6, '#80ffff')
    p.dot(9, 0, 1.3, ivory)
  },
  singularity(p) {
    p.dot(0, 0, 14, p.grad(0, 0, 14, dark, '#a444aa', dark), ink, 2)
    radial(p, 2, i => {
      p.path('M-14 3Q-11 -18 10 -11Q-6 -11 -5 1Z', p.shade(-12, 3, ...(i ? rose : ice)), ink, 1.3)
    }, p.wing * .27)
    p.dot(0, 0, 6, '#0f0924', '#ffd3ef', 1.6)
    p.line('M-15 7Q-1 6 15 -7', ivory, 1.6)
  },
}

// The circle is drawn in the part's own coordinate system. Its centre never
// follows the idle animation, so a telegraph is always a reliable aim point.
function drawPart(c: Ink, p: Brush, boss: BossEncounter, part: BossPart, charge: number, rich: boolean) {
  const { move, dot, line, glow, path, shade, spark } = p
  const charging = boss.warning?.partId === part.id
  const hit = part.hitUntil > boss.time
  const color = boss.definition.color
  move(part.x, part.y, 0, () => {
    if (!part.hp) {
      // A split, empty socket stays legible without colour or particles.
      path('M-14 -3L-9 -12L-2 -10L5 -14L14 -5L11 5L5 13L-4 10L-12 7Z',
        shade(-13, 13, ...basalt), ink, 2.1)
      path('M-9 -4L-3 -8L7 -6L9 3L2 9L-6 5Z', dark, ink, 1.2)
      line('M-11 -8L1 -2L-3 2L10 8M-7 11L-3 2M1 -2L7 -12', '#bfa1a3', 1.7)
      if (hit && rich) radial(p, 5, () => spark(0, -16, 3.8, '#ffb965'))
      return
    }
    if (rich && charging) glow(0, 0, 24 + charge * 4, color + 'cc')
    organs[part.id](p)
    if (part.hp < part.max) {
      // Health drains clockwise. The warning chevrons lie outside this ring.
      const arc = new Path2D()
      arc.arc(0, 0, 16, -tau / 4, tau * (part.hp / part.max - .25))
      dot(0, 0, 16, '', dark, 4)
      c.strokeStyle = part.hp * 3 < part.max ? '#ff744b' : '#b7ff82'
      c.lineWidth = 2.5
      c.stroke(arc)
    }
    if (charging) {
      const offset = -24 + 4 * charge
      radial(p, 4, () => move(0, offset, 0, () => {
        path('M-5 -3H5L0 3Z', '#fff9a2', '#751b34', 1.9)
      }), Math.PI / 4)
      dot(0, 0, 17.5, '', '#ff5548', 1.6)
    }
    if (hit) {
      dot(0, 0, 14, '#fff5c785', ivory, 2)
      if (rich) spark(-7, -6, 10, color)
    }
  }, part.radius / 14)
}

function windupProgress(boss: BossEncounter) {
  const w = boss.warning
  return w ? Math.min(1, Math.max(0, 1 - (w.endsAt - boss.time) / w.skill.windup)) : 0
}

/** Draw in the same 160 × 160 space used by bossPartAt. The caller positions
 * and scales the sprite. Turning effects off preserves all combat cues. */
export function drawBoss(c: Ink, boss: BossEncounter, rich = true) {
  if (boss.hp <= 0) return
  c.save()
  const stage = boss.phase - 1
  const charge = windupProgress(boss)
  const beat = rich ? boss.time * (3 + stage * .5) : 0
  const hit = boss.hitUntil > boss.time
  const pose = hit ? -.5 : charge + .15 * Math.sin(beat)
  const p = brush(c, pose, Math.sin(beat * 1.6), false, hit, stage)
  const color = boss.definition.color
  if (rich && stage) p.glow(80, 80, 78, color + (stage === 2 ? 'b0' : '70'))
  illustrations[boss.id](p)
  if (boss.shield > 0) {
    p.pair(80, () => {
      p.path('M3 14L59 38L71 84L49 124L3 149L43 117L59 82L53 45Z',
        p.shade(14, 149, '#c9fffc99', '#5ae6ffc9', '#4289ff70'), '#d6ffff', 2)
      p.line('M61 54L67 82L58 99', ivory, 2.5)
    })
  }
  if (hit) p.pair(80, () => p.line('M49 26L60 14M59 32L71 28', ivory, 3))
  for (const part of boss.parts) drawPart(c, p, boss, part, charge, rich)
  c.restore()
}

// BoardView projects cell centres in both orientations. Only the projection
// and cell size are needed, so previews can also supply their own viewport.
interface BossBoardView {
  readonly cw: number
  readonly ch: number
  point(x: number, row: number): { x: number; y: number }
}

/** Paint the locked cells under the actors, including cells vacated mid-cast. */
export function drawBossWarning(c: Ink, boss: BossEncounter, view: BossBoardView) {
  if (!boss.warning || boss.hp <= 0) return
  c.save()
  const p = brush(c, 0, 0)
  const charge = windupProgress(boss)
  const unit = Math.min(view.cw, view.ch)
  const w = view.cw - unit * .09, h = view.ch - unit * .09
  const inset = unit * .07
  for (const { col, row } of boss.warning.cells) {
    const { x, y } = view.point(col + .5, row)
    p.move(x, y, 0, () => {
      p.box(-w / 2, -h / 2, w, h, inset, '#e7253d44', '#721634', unit * .055)
      p.box(-w / 2, -h / 2, w, h, inset, '', '#ffb478', unit * .025)
      p.box(-w / 2 + inset, h / 2 - inset * 1.6, w - 2 * inset, inset, inset / 2, dark)
      if (charge > 0) p.box(-w / 2 + inset, h / 2 - inset * 1.6,
        (w - 2 * inset) * charge, inset, inset / 2, '#ffef8a')
      p.move(0, -inset / 2, 0, () => {
        p.path('M0 -16L17 13H-17Z', '#ffe98c', '#6b162f', 2.5)
        p.line('M0 -6V2', dark, 3.5)
        p.dot(0, 7, 1.9, dark)
      }, unit / 100)
    })
  }
  c.restore()
}

import type { BossPartId } from '../../../game/bosses'
import { type Brush, type Illustration, ink, brass, midnight, porcelain, snow, lacquer, sea } from '../../festival/brush'
import { flame, lime, ice, violet, jade } from '../../paint'
import { ivory, dark, abyss, rust, iron, bark, rose, fire, radial, arc, plate, stud, lens, blossom } from '../primitives'

// 27. Broad veined sepals, a ruffled lip and a second whorl of petals.
function orchid(p: Brush) {
  const { pair, move, path, shade, grad, line, oval, dot, leaf, wing, pose, stage } = p
  function petal(x: number, y: number, a: number, s: number, colors: string[]) {
    move(x, y, a + wing * .046, () => {
      path('M0 4C-7 -9 -36 -16 -24 -42Q-22 -61 -5 -55L0 -64L6 -56Q32 -60 25 -34Q28 -15 0 4Z',
        grad(-8, -49, 49, ...colors), ink, 2.9)
      p.wash('M0 1Q6 -31 1 -54Q30 -31 0 1Z', '#61166342')
      line('M0 -4Q5 -30 0 -49M2 -21L-12 -33L-13 -42M2 -28L15 -41', '#ffe4bcbe', 2)
      for (const x of [-9, 10]) dot(x, -21, 2.5, '#fff5bf')
    }, s)
  }
  pair(80, () => {
    p.band('M5 94Q42 88 52 117Q59 143 28 138L19 126', 7, shade(94, 140, ...jade))
    line('M22 98Q44 99 49 118T31 134', '#baff9a', 1.8)
    leaf(13, 121, 53, 1.23, lime, ink)
    leaf(7, 142, 54, .84, sea, ink)
    if (stage) petal(36, 76, 2.53, .58, violet)
    petal(15, 72, .68, 1.03, rose)
    if (stage === 2) {
      petal(24, 58, .32, .76, violet)
      blossom(p, 53, 115, 14, brass)
    }
  })
  petal(80, 71, 0, .99, rose)
  petal(80, 91, Math.PI, .91, rose)
  move(80, 59 + 2 * pose, -.045 * wing, () => {
    oval(0, 1, 27, 26, shade(-23, 24, ...porcelain), ink, 3)
    pair(0, () => {
      p.eye(11, 3, '#9d2878', .94)
      line('M5 -5L18 -9M15 0L21 -5', ink, 2.3)
      oval(17, 11, 5, 2.4, '#f48499')
      path('M0 -17C9 0 33 -11 23 21Q43 11 29 -15Q16 -32 0 -24Z',
        shade(-24, 22, ...rose), ink, 2.6)
      line('M7 -18Q28 -16 28 3', '#ffe2c8', 1.9)
    })
    p.gem(0, -16, 7, jade)
  })
  pair(80, () => {
    path('M0 95Q33 100 27 72Q57 90 26 107Q8 102 0 121Z', shade(73, 119, ...rose), ink, 2.7)
    line('M14 104Q32 98 32 89', ivory, 2.1)
    if (stage) blossom(p, 19, 117, 9, violet)
  })
}

// 28. Long tail eyes turn to fire, then a second row of gold-tipped
// flight feathers appears above the red coverts.
function phoenix(p: Brush) {
  const { pair, move, path, shade, line, wing, pose, stage } = p
  pair(80, () => {
    if (stage) {
      fire(p, 49, 119, .98, .46)
      fire(p, 31, 137, 1.13, .4)
    }
    move(17, 86, .05 * wing, () => {
      path('M-14 -2Q26 -29 42 8Q45 30 26 54L19 36L10 44L-14 26Z',
        shade(-10, 52, ...lacquer), ink, 3)
      path('M-4 6Q23 -14 34 11L26 34L20 23L9 34Z', shade(-2, 33, ...brass), ink, 2.1)
      p.gem(21, 9, 9, rose)
    })
    if (stage === 2) {
      fire(p, 22, 50, 1, .33)
      fire(p, 52, 69, .9, .38)
    }
    move(17, 76, .055 * wing - pose * .045, () => {
      for (let i = 3; i >= 0; i--) move(0, i * 2, .53 + i * .32, () => {
        const colors = stage === 2 && i % 2 === 0 ? brass : flame
        path('M-9 11Q-17 -12 -5 -36L6 -68Q17 -40 10 -23L16 -28Q12 0 -9 11Z',
          shade(-66, 10, ...colors), ink, 3)
        p.wash('M-5 -1L6 -58L5 -24L10 -30Z', '#fff799b5')
        line('M-6 3L4 -29', '#ce3026', 1.8)
      }, 1 - i * .09)
      path('M-2 -16Q21 -15 32 -28L26 -10L40 -14L24 5L14 4L0 16Z', shade(-26, 14, ...lacquer), ink, 2.6)
      line('M3 -5L22 -16L18 -4L29 -7', '#ffdb53', 2.6)
    })
  })
  path('M55 68Q80 46 105 68Q117 101 80 149Q44 104 55 68Z', shade(68, 146, ...flame), ink, 3.4)
  pair(80, () => {
    path('M0 77L17 67L30 86L18 81L21 96L11 91L0 110Z', shade(70, 109, ...brass), ink, 2.2)
    line('M5 83L11 88L16 80', ivory, 1.8)
  })
  move(80, 61 + pose * 2, -.03 * wing, () => {
    path('M-23 13L-33 -17L-13 -9L0 -45L14 -9L33 -17L23 14L0 28Z', shade(-39, 24, ...lacquer), ink, 3)
    pair(0, () => {
      path('M2 -2L20 -20L18 -10L35 -17L18 9L4 11Z', shade(-18, 11, ...brass), ink, 2)
      p.glare(13, 2, 1, .92, '#2beacb')
    })
    path('M-9 9L0 3L9 9L0 26Z', shade(3, 26, ...brass), ink, 2.2)
    p.wash('M0 6L7 10L0 22Z', '#aa4035')
  })
}

// 29. The keeper's lantern throws light past the flags. Breakers rise
// on the rocks and the copper roof sprouts two lightning conductors.
function beacon(p: Brush) {
  const { pair, move, box, path, shade, line, oval, stage, wing, pose } = p
  pair(80, () => {
    move(15, 42, .12 * wing, () => {
      p.wash('M0 -6L52 -21V19L0 6Z', p.sweep(0, 0, 53, 0, '#fffab0fc', '#fff27022'))
      if (stage) line('M2 0H49', '#fff2a4', 4)
    })
    if (stage === 2) {
      p.band('M28 56L47 31V14', 4, '#feb547')
      p.spark(47, 17, 8, '#fff647')
    }
    p.band('M31 89L44 32', 4, '#ebb055')
    path('M42 34L67 37L58 46L65 55L39 53Z', shade(34, 54, ...lacquer), ink, 2.4)
    line('M46 40L56 46L44 48', ivory, 2)
    path('M8 139L25 103L50 97L67 113L72 139Z', shade(99, 140, ...midnight), ink, 3.1)
    if (stage) {
      path('M32 124Q67 112 55 80Q85 96 65 130L43 142Z', shade(80, 142, ...ice), ink, 2.9)
      line('M57 119Q70 109 64 96', ivory, 2.8)
    }
  })
  path('M59 55H101L120 138H40Z', p.sweep(43, 0, 116, 0, ...snow), ink, 3.5)
  path('M54 77L105 64L110 85L49 101ZM46 117L114 98L118 117L42 136Z',
    p.sweep(46, 0, 114, 0, ...lacquer), ink, 2.5)
  box(65, 106, 30, 35, 13, shade(106, 141, ...midnight), ink, 3)
  for (const x of [74, 80, 86]) line('M' + x + ' 114v21', '#ffdd7a', 2.6)
  box(53, 24, 54, 36, 5, p.sweep(53, 0, 107, 0, ...brass, ivory), ink, 3)
  for (const x of [59, 101]) box(x - 2, 25, 4, 34, 1, dark)
  plate(p, 'M45 29L80 8L115 29L109 33H51Z', 8, 33, rust)
  stud(p, 80, 10, 4.7)
  plate(p, 'M42 55H118L107 69H53Z', 55, 69, iron)
  pair(80, () => {
    stud(p, 21, 61)
    p.glare(14, 86 + pose * 2, 1, 1, '#ffcc2b')
    move(36, 130, wing * .05, () => {
      path('M-37 -3Q-16 7 1 -6Q12 -18 27 -10L21 -5L33 -6Q18 21 -37 14Z', shade(-11, 16, ...sea), ink, 2.9)
      line('M-28 5Q-4 12 8 -1L18 -6', ivory, 2.4)
    })
  })
  oval(114, 111, 13, 10, shade(100, 121, ...brass), ink, 2)
  oval(115, 110, 8, 6, dark)
}

// 30. A barrel drum sits in front of the ape's chest. The arms swing
// from the elbows while the striking ends stay on their combat sockets.
function drummer(p: Brush) {
  const { move, pair, oval, dot, path, shade, grad, line, band, stage, wing, pose } = p
  pair(80, () => {
    if (stage) arc(p, 'M21 49L41 15L39 34L62 23L52 56', '#ffc63d', 5)
    oval(39, 86, 30, 31, grad(28, 67, 49, ...bark), ink, 3.3)
    p.boot(35, 134, rust, wing * .07)
    path('M19 73L41 56L60 60L69 79L55 75L58 88L33 94Z', shade(58, 91, ...lacquer), ink, 2.9)
    line('M27 73L43 63L55 66', '#ffd45d', 2.5)
    if (stage === 2) {
      fire(p, 48, 129, 1.19, .19)
      arc(p, 'M35 83L60 95L47 100L67 122', '#ffe237', 4)
    }
    oval(32, 47, 14, 15, shade(31, 62, ...rust), ink, 3)
    oval(33, 47, 8, 9, '#ffb280', ink, 1.9)
  })
  move(80, 48 + 2 * pose, .03 * wing, () => {
    path('M-28 21L-39 8L-33 -8L-24 -19L-28 -32L-7 -25L1 -39L11 -28L27 -34L24 -19L36 -6L36 15L20 29L-16 31Z',
      shade(-31, 30, ...bark), ink, 3.2)
    path('M0 -8Q32 -29 27 6L16 20H-16L-27 6Q-32 -29 0 -8Z', shade(-11, 21, ...porcelain), ink, 2.4)
    pair(0, () => {
      p.glare(13, 1, 1, .94, '#ff4b21')
      line('M4 -2L19 -10L27 -9', ink, 3.1)
    })
    oval(0, 17, 21, 12, shade(4, 29, ...rust), ink, 2.5)
    for (const x of [-5, 5]) dot(x, 11, 2.5, dark)
    line('M-12 22L-4 18H4L12 22', ink, 2.6)
    p.gem(0, -16, 7, brass)
  })
  move(80, 104, wing * .03, () => {
    dot(0, 4, 38, shade(-34, 42, ...lacquer), ink, 3.2)
    dot(0, 0, 34, grad(-13, -17, 53, ...brass), ink, 2.6)
    radial(p, 12, () => stud(p, 0, -30, 2.8, iron))
    dot(0, 0, 25, shade(-25, 25, ...porcelain), ink, 2.4)
    radial(p, 3, () => p.wash('M-9 -16Q-1 -29 17 -11Q-3 -21 -5 -9Z', '#b43034'))
  })
  pair(80, side => {
    band(side < 0 ? 'M48 52L51 116' : 'M48 69L51 116', 6, '#efac52')
    p.mitt(50, 97 + pose * 3, 13, rust, -.25)
  })
}

// 31. The king's mantle is a folded chessboard. Rooks rise on the
// flanks, then the obsidian crown separates into floating blades.
function chess(p: Brush) {
  const { pair, path, shade, move, line, box, oval, stage, wing, pose } = p
  pair(80, side => {
    const colors = side > 0 ? snow : midnight
    if (stage) {
      plate(p, 'M43 98L44 52L36 42V25H45V33H52V25H60V33H66V25H72V44L64 53L67 102Z', 25, 102, colors)
      line('M43 45H65M50 61V73', '#fccd60', 3.5)
    }
    move(17, 66, wing * .026, () => {
      path('M-10 9L26 -18L34 9L51 64L26 75L-8 59Z', shade(-11, 72, ...colors), ink, 3)
      for (let i = 0; i < 3; i++) move(i * 7 + 5, i * 18 + 7, -.35, () => {
        for (let j = 0; j < 3; j++) {
          box(j * 9, 0, 9, 12, 0, (i + j) % 2 ? '#ffeccf' : '#302441', ink, 1.2)
        }
      })
    })
    if (stage === 2) {
      plate(p, 'M13 45L30 9L32 26L45 16L34 51Z', 10, 51, violet, 2.5)
      line('M23 36L28 22', ivory, 2.2)
      p.spark(39, 22, 7, '#cebaff')
    }
  })
  plate(p, 'M57 70H102Q92 106 121 128H39Q68 108 57 70Z', 71, 128, midnight, 3.3)
  path('M80 82L97 93L80 120L63 93Z', shade(83, 120, ...brass), ink, 2.5)
  p.gem(80, 97, 10, violet)
  plate(p, 'M27 124H133L143 144H17Z', 124, 144, midnight, 3.3)
  line('M25 138H135', '#ffcd71', 3.2)
  oval(80, 127, 45, 7, shade(119, 134, ...brass), ink, 2.5)
  move(80, 62 + 2 * pose, 0, () => {
    plate(p, 'M-24 -3L-37 -30L-17 -22L0 -40L16 -22L37 -30L25 -2L29 14L0 28L-28 14Z', -40, 27, midnight)
    path('M-24 -8L0 -2L24 -8L20 11L0 21L-20 11Z', dark, ink, 2.5)
    pair(0, () => {
      p.glare(12, 3, 1, .84, stage === 2 ? '#de7dff' : '#ffc032')
      line('M3 17L18 12M3 -9L21 -14L28 -21', '#ffd580', 2.5)
    })
  })
}

// 32. Ribbed, scalloped wings flank a white ruff and a velvet cloak.
function bat(p: Brush) {
  const { pair, move, path, shade, grad, line, dot, oval, wing, stage, pose } = p
  if (stage) {
    dot(80, 60, 52, grad(64, 45, 67, '#ffb894', '#e33859', '#5f173c'), ink, 3)
    dot(91, 63, 43, shade(23, 103, ...abyss), '#fa6077', 1.6)
  }
  pair(80, () => {
    move(42, 57, .067 * wing, () => {
      path('M-30 23Q-13 -36 26 -35L19 -14L28 9L20 6L29 44Q4 27 -3 61Q-11 48 -28 59Z',
        shade(-34, 57, ...midnight), ink, 3.3)
      path('M-27 30L-5 -3L20 -27L12 -8L18 0L13 1L22 32Q3 21 -6 49L-13 39Z',
        grad(1, -6, 47, ...rose), ink, 2.1)
      line('M-25 34L-3 3L15 -20M-3 3L17 28M-3 3L-5 42', ink, 3)
      line('M-18 19L-4 0L11 -14', '#ffbd97', 1.9)
    })
    if (stage === 2) {
      path('M28 108Q54 84 70 114Q45 106 45 144L26 126L15 139Z', shade(99, 144, ...rose), ink, 3)
      line('M36 113L52 108L42 128', '#ffcf88', 2.2)
    }
  })
  path('M57 70L104 73L119 128L97 123L80 149L63 123L40 128Z', shade(70, 148, ...abyss), ink, 3.2)
  pair(80, () => {
    path('M1 107L34 76L31 103L20 98L18 119L4 128Z', shade(80, 126, ...lacquer), ink, 2.4)
    line('M6 115L28 91M2 136L10 124', '#ffc080', 2)
    path('M1 77L28 68L22 81L34 85L7 102Z', shade(67, 102, ...snow), ink, 2)
  })
  move(80, 60 + pose * 2, wing * .035, () => {
    pair(0, () => {
      path('M7 -13L26 -45Q39 -24 26 -1Z', shade(-42, -1, ...midnight), ink, 2.9)
      path('M15 -16L25 -35L27 -14Z', shade(-35, -14, ...rose), ink, 1.7)
    })
    oval(0, 0, 28, 26, grad(-9, -17, 40, ...abyss), ink, 3)
    path('M0 -4Q34 -32 22 9L0 26L-22 9Q-34 -32 0 -4Z', shade(-13, 25, ...porcelain), ink, 2.2)
    pair(0, () => {
      p.glare(12, 0, 1, .86, '#ff235d')
      path('M4 10L13 9L8 22Z', shade(9, 22, ...snow), ink, 1.6)
    })
    oval(0, 7, 6, 4, dark)
    p.gem(0, -15, 6, rose)
  })
}

export const bodies = { orchid, phoenix, beacon, drummer, chess, bat }

export const organs = {
  lipPetal(p) {
    p.path('M0 -8Q12 -19 14 -6L11 6L0 15L-11 6L-14 -6Q-12 -19 0 -8Z', p.shade(-11, 14, ...rose), ink, 2.2)
    p.oval(0, 0, 10, 6.5, dark, ink, 1.7)
    p.pair(0, () => p.path('M3 -5L9 -4L5 3Z', ivory, ink, 1.1))
    p.line('M-6 5Q0 1 6 5', '#ff7885', 2)
  },
  nectar(p) {
    blossom(p, 0, 0, 14, rose)
    p.path('M0 -12Q15 6 0 9Q-14 6 0 -12Z', p.shade(-10, 9, ...brass), ink, 1.8)
    p.oval(-2, 0, 1.6, 3.4, ivory, '', 0, .35)
  },
  dreamRoot(p) {
    lens(p, 13, abyss)
    p.band('M-4 -10Q10 -7 0 1Q-8 9 2 13', 3, '#83efbf')
    p.line('M1 -6L-7 -1L-9 5M0 1L8 5L9 9', '#99ffce', 2)
    blossom(p, 6, -7, 6.5)
  },
  emberEgg(p) {
    p.path('M-1 -15C9 -13 18 8 5 13Q-8 18 -12 5Q-13 -8 -1 -15Z',
      p.grad(-3, -6, 20, ...brass), ink, 2.3)
    p.path('M-11 0L-6 4L-1 -6L2 2L7 -1L10 6Q0 18 -9 8Z', p.shade(-6, 12, ...flame), ink, 1.5)
    p.star(-4, -7, 5)
  },
  crest(p) {
    p.pair(0, () => {
      p.path('M0 12L1 -2L14 -10Q14 4 0 12Z', p.shade(-10, 12, ...lacquer), ink, 1.9)
      p.line('M4 5L11 -5', '#ffde78', 1.7)
    })
    p.path('M0 13Q-12 0 2 -16Q10 -4 0 13Z', p.shade(-15, 13, ...brass), ink, 1.8)
    p.gem(0, 5, 5, rose)
  },
  tailFan(p) {
    for (let i = -2; i <= 2; i++) p.move(0, 9, i * .47, () => {
      p.path('M0 0Q-8 -15 0 -22Q8 -15 0 0Z', p.shade(-22, 0, ...(i % 2 ? brass : flame)), ink, 1.5)
      p.oval(0, -15, 1.8, 3.2, ivory)
    }, 1 - Math.abs(i) * .13)
    p.gem(0, 7, 6, rose)
  },
  fresnel(p) {
    lens(p, 14, iron)
    for (const r of [11, 7, 4]) p.dot(0, 0, r, p.grad(0, 0, r, ivory, '#ffec67', '#ff962c'), '#904b29', 1.4)
    p.star(0, 0, 10)
    p.line('M-9 -6L-5 -10', ivory, 1.8)
  },
  signalFlag(p) {
    p.band('M-10 -12V13', 2.8, '#ffe175')
    p.path('M-9 -10Q0 -14 12 -9L12 6L-9 4Z', p.shade(-10, 6, ...lacquer), ink, 1.9)
    p.wash('M-7 -9L10 1V5L-7 -5Z', ivory)
    stud(p, -10, -12, 3.2)
  },
  fogHorn(p) {
    p.path('M-13 4L0 -3L5 -13L14 7L2 6L-10 13Z', p.shade(-13, 12, ...brass), ink, 2.1)
    p.oval(8, -3, 5, 11, dark, '#ffcd62', 2.2, -.41)
    p.line('M-10 5L1 -1M-5 3L-2 8', ivory, 2)
    p.oval(8, -3, 2, 4, '#ff8a32', '', 0, -.41)
  },
  warDrum(p) {
    p.dot(0, 0, 14, p.shade(-14, 14, ...lacquer), ink, 2)
    radial(p, 8, () => p.dot(0, -11.7, 1.4, ivory))
    p.dot(0, 0, 9.7, p.shade(-10, 10, ...porcelain), ink, 1.8)
    radial(p, 3, () => p.wash('M3 -7Q-4 -4 0 0Q-10 -2 -5 -7Q-1 -10 3 -7Z', '#a92b31'))
  },
  drumstick(p) {
    p.band('M-9 12L5 -6', 4.2, '#ffbf6c')
    p.move(3, -4, .66, () => {
      p.box(-8, -9, 16, 18, 6, p.shade(-9, 9, ...lacquer), ink, 2.2)
      p.line('M-6 -4H6M-6 4H6', '#fff0aa', 2)
      p.star(0, 0, 4)
    })
  },
  gong(p) {
    lens(p, 14, rust)
    p.dot(0, 0, 10, p.grad(3, 5, 16, ...brass), '#7c3429', 1.8)
    stud(p, 0, 0, 6)
    p.line('M-7 -6Q-4 -10 2 -9M5 8L9 4', ivory, 1.6)
  },
  blackPawn(p) {
    p.dot(0, 0, 14, p.shade(-14, 14, ...snow), ink, 2.2)
    plate(p, 'M-7 -2H7L4 1L9 10H-9L-4 1Z', -2, 10, midnight, 1.8)
    p.dot(0, -6, 6.5, p.grad(-3, -9, 10, ...midnight), ink, 1.7)
    p.line('M-4 -1H4M-7 8H7', '#ffd268', 1.7)
    p.dot(-2, -8, 1.6, ivory)
  },
  knightHelm(p) {
    lens(p, 14, abyss)
    plate(p, 'M-9 10L-2 0L-8 3L-13 -2L-5 -9L-5 -14L5 -10L11 -2L9 10Z', -13, 9, snow, 1.9)
    p.line('M1 -7L6 -2L5 4M-8 8H8', '#8562b4', 1.7)
    p.dot(-4, -4, 1.9, dark)
  },
  kingCross(p) {
    plate(p, 'M-5 -14H5V-7H13V2H5V14H-5V2H-13V-7H-5Z', -14, 14, brass, 2.2)
    p.line('M-9 -4H9M-1 -10V10', ivory, 1.9)
    p.gem(0, -2, 5.2, violet)
  },
  bloodGoblet(p) {
    p.band('M0 1V11M-7 12H7', 3, '#ffbe54')
    p.path('M-12 -10H12Q11 4 0 5Q-11 4 -12 -10Z', p.shade(-10, 5, ...brass), ink, 2)
    p.oval(0, -9, 12, 4, p.shade(-13, -5, ...lacquer), ink, 1.7)
    p.gem(0, 0, 4, rose)
    p.line('M-6 -10L0 -11', ivory, 1.6)
  },
  batWing(p) {
    p.path('M-13 9L-7 -7L3 -14L14 -6L12 10Q5 2 0 13Q-5 2 -13 9Z', p.shade(-13, 12, ...rose), ink, 2.1)
    p.line('M-11 5L1 -9L10 -6M1 -9L0 9M1 -9L10 5', ivory, 2)
    stud(p, 1, -9, 3)
  },
  bloodDrop(p) {
    p.dot(0, -9, 5, dark, '#ffe387', 2.5)
    p.path('M0 -10Q18 4 7 12Q-1 17 -9 10Q-15 2 0 -10Z', p.grad(-4, 0, 15, ...rose), ink, 2)
    p.wash('M0 -7L8 5L0 12Z', '#850e46')
    p.line('M-6 2L-2 -4M-3 11L4 10', ivory, 1.8)
  },
} satisfies Partial<Record<BossPartId, Illustration>>

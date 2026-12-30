import type { BossPartId } from '../../../game/bosses'
import { type Brush, type Illustration, ink, brass, midnight, snow, sea, lacquer, porcelain } from '../../festival/brush'
import { flame, jade, lime, violet, ice } from '../../paint'
import { ivory, dark, bark, iron, cobalt, rust, abyss, rose, lens, stud, plate, radial, arc, fire, crystal, blossom } from '../primitives'

const stone = ['#e1f3bf', '#93b595', '#446969', '#2a3b52']

// 39. The three sandstone blocks can separate along the glowing seams.
// Feather-shaped tablets fan out from the sides of the middle carving.
function totem(p: Brush) {
  const { pair, move, path, shade, line, band, leaf, stage, pose, wing } = p
  pair(80, () => {
    if (stage) {
      band('M44 66C70 71 72 114 49 120Q35 125 39 108L48 104', 5, shade(66, 120, ...lime))
      leaf(58, 115, 22, 2.85, sea, ink)
      leaf(61, 103, 20, .59, lime, ink)
    }
    if (stage === 2) {
      plate(p, 'M35 45L52 15L71 12L58 40Z', 12, 44, stone)
      line('M45 37L61 21', '#98ffb4', 3.2)
    }
    move(28, 74, .055 * wing - .11 * pose, () => {
      for (const [x, y, a] of [[-2, 5, .28], [4, -5, .05], [10, -10, -.3]]) {
        move(x, y, a, () => {
          plate(p, 'M-8 3L4 -7L30 -18L32 5L20 19L-3 13Z', -16, 18, stone, 2.6)
          line('M1 4L22 -6L20 3L9 7', '#deff9d', 2.3)
        })
      }
    })
    plate(p, 'M12 114L29 99L40 121L56 127L62 144H16Z', 104, 144, stone)
    line('M27 119L34 132L47 136M37 126L37 132', ink, 2.1)
    leaf(37, 132, 22, .95, lime, ink)
  })
  plate(p, 'M44 108H116L124 128L121 145H39L36 128Z', 108, 144, stone, 3.6)
  line('M44 133H116M48 139H111', '#254357', 2.3)
  p.box(54, 54, 52, 68, 7, shade(54, 122, ...midnight), ink, 3)
  for (const y of [67, 111]) p.box(51, y, 58, 8, 3, shade(y, y + 8, ...jade), ink, 2)
  move(80, 87 - 3 * pose, 0, () => {
    plate(p, 'M-34 -18L0 -10L34 -18L36 1L27 20L0 26L-27 20L-36 1Z', -18, 25, stone)
    pair(0, () => {
      path('M4 -7L32 -13L28 4L11 9Z', dark, ink, 2)
      p.glare(17, -4, 1, .85, stage ? '#74ff8a' : '#ffc526')
      line('M29 9L22 10L21 15L14 15', '#f9f096', 2.5)
    })
    plate(p, 'M-10 3L0 -8L10 3L0 23Z', -8, 23, brass, 2.4)
  })
  plate(p, 'M46 26L80 16L114 26L110 62L80 70L50 62Z', 18, 69, stone, 3.4)
  pair(80, () => {
    line('M13 55L24 52V40L18 42V46', '#273b49', 3)
    leaf(8, 26, 26, .98, lime, ink)
  })
  path('M41 34L47 19L67 16L77 10L90 16L110 15L119 34Q109 44 101 34L96 47L90 34L64 31L57 42L55 34Z',
    shade(12, 43, ...lime), ink, 2.8)
  blossom(p, 101, 22, 8, stage === 2 ? rose : porcelain)
}

// 40. A low charging stance, crescent horns and heavy, split iron shoes.
// Two jets of steam rise from the nostrils as the mane catches fire.
function bull(p: Brush) {
  const { pair, move, path, shade, line, grad, oval, stage, wing, pose } = p
  pair(80, () => {
    if (stage) {
      fire(p, 39, 105, 1.22, .42)
      fire(p, 21, 53, 1.04, .14)
    }
    if (stage === 2) {
      fire(p, 45, 127, 1.21, .27)
      arc(p, 'M28 72L60 52L50 73L67 67L57 97', '#ff7123', 4)
    }
    oval(30, 91, 30, 32, grad(23, 69, 46, ...bark), ink, 3.6)
    path('M27 79L56 75L64 90L58 116L49 132H24L22 105Z', shade(78, 132, ...rust), ink, 3.3)
    plate(p, 'M21 99L53 90L62 106L21 117Z', 90, 118, iron)
    for (const x of [29, 49]) stud(p, x, 109 - x * .14, 4)
    plate(p, 'M24 115H52L61 138L56 145H36L32 140L30 145H15L16 130Z', 115, 145, midnight, 3.4)
    line('M23 126L51 121M32 140L36 129', '#f89e44', 3)
    path('M19 56L43 44L64 59Q46 81 28 72Z', shade(47, 75, ...rust), ink, 2.6)
    line('M37 61L54 60L46 65', '#ffb38d', 2.6)
    path('M18 39Q54 53 61 11Q86 51 47 61L22 57Z', shade(12, 62, ...porcelain), ink, 3.4)
    line('M61 23Q65 42 50 49M50 36L59 53M40 39L45 57', '#b96d45', 2.6)
    plate(p, 'M24 35L42 37L47 58L28 65Z', 37, 65, brass, 2.5)
    stud(p, 34, 48, 4, rust)
  })
  move(80, 64 + pose * 5, wing * .027, () => {
    path('M-40 -6L-32 -24L-22 -27L-27 -42L-7 -36L5 -49L17 -34L32 -40L30 -21L41 -4L34 17L23 30L15 45L0 38L-9 47L-28 28Z',
      grad(-14, -29, 73, ...lacquer), ink, 3.6)
    path('M-32 -10L-16 -21L0 -14L15 -22L32 -11L29 11L13 26H-13L-29 11Z', shade(-18, 28, ...bark), ink, 2.3)
    pair(0, () => {
      p.glare(17, -2, 1, 1.06, '#ff4c1e')
      line('M5 -5L23 -14L31 -12', ink, 4.3)
      line('M11 -30L7 -19M17 -28L16 -22', '#ffb14f', 2.7)
    })
    oval(0, 16, 28, 15, grad(-8, 9, 37, '#ffe1ac', '#e4876c', '#944055'), ink, 3)
    pair(0, () => {
      oval(11, 15, 6.5, 4.4, dark, ink, 1.7, -.5)
      if (stage === 2) {
        path('M14 18Q32 12 50 24L42 25L53 32Q34 27 25 30Z', '#fff5c4cf', '#ff9d42', 1.9)
      }
    })
  })
}

// 41. A side view keeps the long spiral tusk clear of the upturned tail.
// The pectoral fin sweeps down over the white countershaded belly.
function narwhal(p: Brush) {
  const { move, path, shade, grad, oval, line, dot, stage, pose, wing } = p
  if (stage) {
    crystal(p, 51, 123, -.72, 54)
    crystal(p, 116, 116, .66, 46, cobalt)
    crystal(p, 85, 64, .43, 47)
  }
  if (stage === 2) {
    p.band('M75 57Q72 18 38 17M76 56Q84 11 107 17', 5.5, shade(11, 62, ...ice))
    for (const [x, y] of [[32, 23], [57, 14], [88, 13], [113, 22]]) {
      dot(x, y + wing * 3, 5, grad(x - 2, y - 3, 9, ...ice), ink, 1.9)
    }
  }
  move(128, 68, wing * .095, () => {
    path('M-6 17Q-1 0 -12 -4L-27 -21Q-12 -27 3 -12Q12 -33 25 -33L22 -9L10 3L5 20Z',
      shade(-30, 18, ...cobalt), ink, 3)
    line('M-19 -18L0 -5L7 -3L19 -22', '#9cfcff', 3)
  })
  const back = 'M13 91Q17 46 60 45Q86 42 106 73Q119 93 127 66L141 74C149 126 83 147 41 130Q9 119 13 91Z'
  path(back, grad(42, 65, 91, ...cobalt), ink, 3.6)
  p.clip(back, () => {
    for (const [x, y, s] of [[74, 59, 4], [86, 66, 5], [97, 80, 4], [107, 88, 2.8], [129, 92, 3.6]]) {
      oval(x, y, s, s * .72, '#95fbff', '', 0, .5)
    }
    path('M8 93Q24 106 47 98Q79 89 100 104Q121 110 143 92L123 133L60 147L11 126Z',
      shade(99, 137, ...snow), ink, 2.6)
    line('M31 109L38 121M44 109L53 125M61 105L70 126', '#7ea6db', 2.1)
  })
  path('M36 77L9 18L59 56Z', shade(20, 75, ...ice, '#5554ab'), ink, 3.1)
  line('M17 29L46 65M20 40L29 37M26 51L39 46M32 62L48 52M38 72L54 60', ivory, 2.3)
  move(56, 82 + pose * 2, 0, () => {
    p.eye(0, 0, '#174382', 1.31, -1)
    line('M-10 -10L7 -16L14 -14', ink, 3)
    oval(9, 10, 7, 3.1, '#fe92a3')
    line('M-38 15Q-22 27 -12 13', ink, 3)
    dot(-30, 1, 2.7, '#373155')
  })
  move(79, 101, -.06 * wing - .11 * pose, () => {
    path('M-6 9Q3 -13 17 -3Q35 9 38 37Q9 40 -6 9Z', shade(-4, 38, ...cobalt), ink, 3.1)
    line('M0 12Q14 30 31 31M14 8L25 19', '#92f8ff', 2.5)
  })
  path('M13 123Q41 144 71 132Q100 143 142 121L132 138L112 145L68 149L34 143Z', shade(122, 149, ...ice), ink, 2.9)
  line('M30 136Q55 144 71 138M106 141L128 134', ivory, 2.3)
}

// 42. Two eels chase each other around a common electrode. Each tail
// crosses behind the opposite head, with its fin on the outer curve.
function eel(p: Brush) {
  const { move, path, grad, shade, line, oval, stage, wing, pose } = p
  const current = [lime, ice]
  move(80, 80, 0, () => {
    radial(p, 2, i => {
      const colors = current[i]
      if (stage) {
        arc(p, 'M-32 8L-64 -6L-59 -29L-70 -44L-48 -43L-38 -63L-15 -60L1 -71L19 -53',
          i ? '#56eaff' : '#ffde36', 4.4)
      }
      if (stage === 2) {
        arc(p, 'M-62 14L-70 -2L-47 2L-31 -21L-29 -7L0 3L13 -30', '#e393ff', 4.8)
        p.spark(-60, -12, 7, colors[1])
      }
      path('M23 -44Q-9 -73 -46 -44C-87 -11 -48 39 -2 31Q22 29 33 48L47 23Q8 3 -15 11Q-48 3 -25 -16Q-12 -24 13 -13Z',
        grad(-37, -37, 76, ...colors, dark), ink, 3.5)
      path('M-28 -49L-25 -67L-4 -51L7 -62L10 -36L-13 -43Z', shade(-65, -39, ...colors), ink, 2.8)
      line('M-18 -55L-12 -46L0 -48', ivory, 2)
      line('M-47 -12C-55 10 -27 27 -2 21L17 24', ink, 7)
      line('M-47 -12C-55 10 -27 27 -2 21L17 24', colors[0], 2.2)
      for (const [x, y] of [[-47, -18], [-39, 10], [-27, 18], [-11, 21]]) stud(p, x, y, 3.5, i ? sea : brass)
      p.band('M-33 -23L-14 -5L0 3', 4, colors[1])
    })
  })
  for (const [i, x, y] of [[0, 106, 43], [1, 54, 117]]) {
    const colors = current[i]
    move(x, y + wing * (i ? 2 : -2), pose * (i ? .09 : -.09), () => {
      path('M-31 -12L-17 -28L12 -24Q39 -22 39 2Q36 24 8 24L-17 19L-31 9L-22 1Z',
        grad(-6, -17, 52, ...colors), ink, 3.4)
      path('M-10 3Q11 11 37 3Q29 28 4 22Z', shade(5, 22, ...midnight), ink, 2)
      for (const dx of [3, 14, 25]) move(dx, 7, -.14, () => {
        path('M-4 -1H4L0 8Z', ivory, ink, 1.4)
      })
      p.glare(4, -7, -1, 1, i ? '#72fbff' : '#ff7422')
      line('M-22 -11L-16 -6L-20 3M-14 -15L-9 -9L-11 -4', ink, 2.6)
      oval(29, -4, 2.8, 1.8, ink)
      line('M8 -19L20 -16L25 -13', ivory, 2.6)
    }, i ? -1 : 1, 1)
  }
}

// 43. A three-quarter locomotive. A moving piston ties the drive wheels
// together behind the projecting firebox, buffer beam and slatted pilot.
function train(p: Brush) {
  const { move, box, oval, path, shade, line, stage, wing, pose } = p
  for (const x of [21, 90]) move(x, 143, 0, () => {
    plate(p, 'M-12 5L25 -28H51L10 5Z', -28, 5, iron, 2.6)
  })
  if (stage) {
    for (const [x, y, r] of [[38, 35, 13], [51, 24, 15], [75, 21, 12], [97, 17, 9]]) {
      oval(x, y + wing * 2, r * 1.18, r, p.grad(x - 4, y - 5, r * 1.4, ...jade), ink, 2.4)
    }
  }
  if (stage === 2) {
    path('M127 94Q155 88 143 62Q160 75 147 102L152 99L145 124L115 133Z', shade(62, 128, ...sea), ink, 2.6)
    arc(p, 'M32 67L10 43L14 66L7 80L17 88L9 104L32 120', '#58f6dd', 4)
  }
  plate(p, 'M74 36L132 31L138 103L95 120L68 94Z', 33, 117, midnight)
  plate(p, 'M66 26L129 19L145 31L139 40L74 47Z', 20, 45, iron, 3.2)
  for (const x of [92, 115]) {
    box(x, 51, 17, 27, 4, shade(51, 79, ...jade), ink, 2.5)
    line('M' + (x + 4) + ' 67l7 -10', ivory, 2)
  }
  for (const [x, y, r] of [[124, 103, 17], [93, 113, 21]]) move(x, y, wing * .55, () => {
    p.dot(0, 0, 18, shade(-18, 18, ...iron), ink, 3)
    p.dot(0, 0, 13, dark, ink, 1.5)
    radial(p, 6, () => line('M0 0V-12', '#ea9359', 3))
    stud(p, 0, 0, 6, rust)
  }, r / 18)
  move(110 + wing * 4, 110 + pose * 3, -.3, () => {
    box(-21, -4, 42, 8, 3, shade(-4, 4, ...iron), ink, 2.4)
    for (const x of [-16, 16]) stud(p, x, 0, 3.6)
  })
  plate(p, 'M22 25H55L49 41L54 63H27L31 41Z', 26, 63, midnight)
  box(20, 22, 38, 11, 3, shade(22, 33, ...rust), ink, 2.6)
  oval(39, 24, 18, 5, dark, '#eaa563', 2.1)
  plate(p, 'M48 49L90 42Q120 54 105 95L71 110H43Z', 43, 110, iron)
  oval(62, 79, 43, 35, shade(45, 113, ...midnight), ink, 3.6)
  oval(62, 79, 36, 29, shade(49, 106, ...rust), ink, 2.6)
  oval(62, 79, 30, 23, dark, ink, 2.5)
  move(62, 76 - 2 * pose, 0, () => {
    p.pair(0, () => p.glare(21, -4, 1, .73, '#4fffe4'))
    line('M-14 18L-7 14L0 18L7 14L14 18', '#85ffda', 2.4)
  })
  plate(p, 'M23 112L94 110L114 144H8Z', 111, 144, rust, 3.4)
  for (let i = -3; i <= 3; i++) move(60 + i * 12, 130, -.17 * i, () => {
    p.band('M0 -10V9', 3.8, '#78e1de')
  })
  box(11, 101, 101, 16, 5, shade(101, 118, ...iron), ink, 2.6)
  for (const x of [23, 97]) {
    stud(p, x, 107, 10.7)
    p.dot(x, 107, 6.5, p.grad(x - 2, 104, 8, ivory, '#fbff9b', '#ff9939'), ink, 1.8)
    if (stage) p.spark(x, 107, 8, '#ffec83')
  }
}

// 44. An embroidered hood frames the seer's veil. The star chart opens
// behind the raised sleeves and a crescent rises from each shoulder.
function oracle(p: Brush) {
  const { pair, move, path, shade, line, oval, stage, wing, pose } = p
  if (stage) move(80, 75, wing * .09, () => {
    p.dot(0, 0, 64, '#332169b0', '#ffc968', 2.7)
    radial(p, 12, i => {
      line('M0 -59L26 -43L30 -52', '#dbc0ff', 1.8)
      stud(p, 0, -61, i % 3 ? 3 : 6, i % 3 ? brass : violet)
    })
  })
  pair(80, side => {
    if (stage === 2) {
      path('M28 77Q68 67 62 20Q36 44 43 28Q13 34 28 77Z', shade(19, 74, ...brass), ink, 3)
      path('M29 64L48 46L57 37Q52 59 29 64Z', shade(37, 63, ...violet), ink, 2)
    }
    move(25, 77, .06 * wing, () => {
      path('M-23 9Q-5 -20 11 -8L31 6Q23 22 42 53L16 46L11 64L-8 45Z',
        shade(-9, 62, ...abyss), ink, 3.3)
      path('M0 24L21 15L27 36L15 30L9 45Z', shade(17, 44, ...violet), ink, 2.1)
      line('M6 29L15 23L21 26M27 41L33 47', '#ffe279', 2.3)
      p.star(10, 48, 6)
    })
    const y = side < 0 ? 78 : 94
    oval(40, y, 22, 23, shade(y - 23, y + 21, ...midnight), ink, 3.1)
    p.mitt(40, y + 12, 12, porcelain)
  })
  path('M59 74H101L116 126L93 122L80 151L67 122L44 126Z', shade(74, 148, ...abyss), ink, 3.5)
  pair(80, () => {
    path('M0 91L28 75L22 97L10 107L0 135Z', shade(78, 133, ...brass), ink, 2.4)
    line('M27 106L31 117L22 114L16 121', '#ffdf89', 2)
  })
  p.gem(80, 107, 11, sea)
  move(80, 62 + 2 * pose, wing * .027, () => {
    path('M0 -54L13 -39L33 -32L42 1L30 24L0 36L-30 24L-42 1L-33 -32L-13 -39Z',
      p.grad(-13, -31, 62, ...abyss), ink, 3.5)
    path('M-31 7Q-21 -28 0 -18Q21 -28 31 7L20 20L0 30L-20 20Z', dark, ink, 2.6)
    pair(0, () => {
      line('M5 -31L15 -24L26 -26L34 -4M27 13L21 21', '#ffdc73', 2.8)
      p.glare(13, 5, 1, .88, stage === 2 ? '#61ffe0' : '#e795ff')
      p.star(25, -17, 6)
    })
    path('M-23 12L0 18L23 12L12 28L0 34L-12 28Z', shade(13, 33, ...violet), ink, 2.1)
    line('M-12 20L0 25L12 20', ivory, 1.9)
  })
}

export const bodies = { totem, bull, narwhal, eel, train, oracle }

export const organs = {
  mossMask(p) {
    plate(p, 'M-14 -9L0 -13L14 -9L11 8L0 15L-11 8Z', -12, 14, stone, 2)
    p.path('M-14 -5L-10 -13L3 -11L10 -15L14 -7L6 -8L3 -5L-3 -8Z', p.shade(-13, -4, ...lime), ink, 1.7)
    p.pair(0, () => {
      p.path('M2 -2L10 -4L8 2L3 3Z', dark, ink, 1.4)
      p.dot(6, 0, 1.6, '#92ff87')
    })
    p.line('M-5 7H5M0 7V10', dark, 2.4)
  },
  stoneWing(p) {
    plate(p, 'M-14 -5L15 -13L12 -3L8 -1L9 4L4 5L2 11L-12 13Z', -13, 12, stone, 2)
    p.line('M-10 4L1 -4L9 -6M-5 9L3 3M1 -4L-3 -5', '#c4ff9d', 2.3)
    stud(p, -8, 3, 4.2)
  },
  idolBase(p) {
    p.box(-10, -13, 20, 21, 2, p.shade(-13, 7, ...stone), ink, 2)
    p.line('M-5 -9V2H5V-6H0V-2', dark, 2.4)
    plate(p, 'M-11 4H11L15 13H-15Z', 4, 13, stone, 2)
    p.line('M-8 9H8', '#cfff86', 2)
    p.leaf(6, -6, 11, .8, lime, ink)
  },
  hoof(p) {
    plate(p, 'M-9 -11H9L15 9L4 13L0 6L-3 13L-15 9Z', -10, 13, iron, 2.3)
    p.path('M-12 -10L9 -14L13 -6L-12 -2Z', p.shade(-13, -1, ...rust), ink, 1.9)
    p.pair(0, () => {
      p.line('M5 0L8 7', '#ffcf61', 2.3)
      stud(p, 7, -8, 2.3, brass)
    })
  },
  horn(p) {
    p.path('M-14 0Q1 2 10 -15Q18 9 -6 13Z', p.shade(-14, 13, ...porcelain), ink, 2.2)
    p.line('M3 -2L3 4L9 0M-2 3L0 9', '#c45022', 2)
    plate(p, 'M-13 -3L-6 -4L0 12L-7 14Z', -4, 13, rust, 1.8)
    fire(p, -5, 0, .37)
  },
  noseRing(p) {
    p.oval(0, 1, 11, 11, '', ink, 8)
    p.oval(0, 1, 11, 11, '', p.shade(-10, 12, ...brass), 4.7)
    p.pair(0, () => {
      stud(p, 6, -9, 4, rust)
      p.line('M10 -3L11 2', ivory, 1.7)
    })
    p.gem(0, 11, 3.6, flame)
  },
  tusk(p) {
    p.oval(6, 7, 9, 7, p.shade(1, 14, ...cobalt), ink, 2, -.72)
    p.path('M-14 -15L13 2L10 9L2 13Z', p.shade(-14, 11, ...snow), ink, 2)
    p.line('M-6 -2L-1 -6M-3 4L5 -2M1 9L10 1', '#4089d0', 2.4)
    p.line('M-8 -9L6 5', ivory, 1.8)
  },
  frostFlipper(p) {
    p.path('M-14 -6Q-10 -15 1 -12L14 -4L10 0L15 4L11 12L-2 10L-10 4Z', p.shade(-12, 13, ...ice), ink, 2.2)
    p.wash('M-9 -8L7 -5L12 3L-2 0Z', '#ecffffb4')
    p.line('M-8 -4L7 7M-4 -8L8 -3M-8 1L-1 6', ivory, 1.9)
    crystal(p, -5, 1, -.48, 14)
  },
  flukes(p) {
    p.pair(0, () => {
      p.path('M0 -3Q4 -14 15 -11L13 0L8 6L0 9Z', p.shade(-11, 9, ...cobalt), ink, 2)
      p.line('M2 3L10 -6L9 -1', '#8bfaff', 2)
    })
    p.path('M-6 13L0 0L6 13Z', p.shade(0, 13, ...snow), ink, 1.8)
    p.star(0, 5, 5)
  },
  electrode(p) {
    lens(p, 14, midnight)
    for (const i of [-1, 1]) p.move(0, 0, 0, () => {
      p.box(5, -10, 7, 20, 3, p.shade(-10, 10, ...(i < 0 ? lime : ice)), ink, 1.8)
      p.line('M6 -5H11M6 6H11', dark, 1.7)
    }, i, 1)
    arc(p, 'M2 -11L-4 -1H4L-2 11', '#ffba19', 2.8)
  },
  positiveFin(p) {
    p.path('M-13 8L-12 -11L-4 -7L2 -15L6 -7L15 -9L11 6L0 13Z', p.shade(-14, 13, ...lime), ink, 2.1)
    p.line('M-8 -5L-4 7M2 -9V5M10 -4L5 7', '#10704e', 1.6)
    p.dot(0, 2, 8.5, p.shade(-6, 10, ...lacquer), ink, 1.7)
    p.line('M-5 2H5M0 -3V7', ivory, 2.7)
  },
  negativeFin(p) {
    p.path('M-13 -6L-2 -13L13 -8L12 1L8 0L6 12L0 7L-7 15L-8 6L-14 9Z',
      p.shade(-12, 14, ...ice), ink, 2)
    p.line('M-9 3L0 -6L3 6M2 -5L9 -3', ivory, 2)
    p.box(-10, -8, 20, 13, 6, p.shade(-8, 5, ...cobalt), ink, 1.9)
    p.line('M-6 -1H6', ivory, 2.8)
  },
  coupler(p) {
    p.box(-13, -12, 26, 10, 3, p.shade(-12, -2, ...rust), ink, 2)
    for (const x of [-9, 9]) stud(p, x, -7, 2.5)
    plate(p, 'M-5 -9H5V-1H13V8L7 14H-6L-12 8V2H-5Z', -9, 14, iron, 2.2)
    p.path('M-5 3H6L4 8H-4Z', dark, ink, 1.4)
    p.line('M-1 -6V0', ivory, 1.9)
  },
  whistle(p) {
    p.move(0, 0, -.34, () => {
      plate(p, 'M-8 -9L-4 -14H4L8 -9V10H-8Z', -14, 10, brass, 2)
      p.box(-6, -6, 12, 5, 1, dark, ink, 1.4)
      p.box(-11, 7, 22, 6, 2, p.shade(7, 13, ...rust), ink, 1.9)
      p.line('M-3 1V5M10 -5L14 -7M10 -1L14 1', ivory, 1.9)
    })
  },
  boiler(p) {
    lens(p, 14, iron)
    p.dot(0, 0, 10.6, p.grad(0, 4, 15, ivory, ...jade, dark), ink, 2)
    for (const x of [-6, 0, 6]) p.move(x, 0, 0, () => {
      p.line('M0 -9V9', dark, 2.5)
      p.line('M1 -6V1', '#9fc4cf', 1)
    })
    p.pair(0, () => stud(p, 12, 0, 2.8, rust))
  },
  astrolabe(p) {
    lens(p, 14, brass)
    p.dot(0, 0, 11, p.shade(-11, 11, ...abyss), ink, 1.6)
    p.oval(0, 0, 14, 5.5, '', '#a5faff', 1.7, -.63 + p.wing * .18)
    p.line('M-5 -5L2 -8L5 -2L4 7L-3 3Z', '#ffdc70', 1.4)
    p.star(-4, -4, 5)
    stud(p, 5, 6, 3.2)
  },
  scroll(p) {
    p.move(0, 0, .39, () => {
      p.path('M-10 -10H10Q5 0 10 10H-10Q-5 0 -10 -10Z', p.shade(-10, 11, ...porcelain), ink, 2)
      for (const y of [-10, 10]) p.box(-12, y - 2.5, 24, 5, 2, p.shade(y - 2, y + 3, ...brass), ink, 1.7)
      p.line('M-4 -4H4M-4 0H1M-4 4H3', '#63396f', 1.8)
      p.gem(6, 4, 4.6, violet)
    })
  },
  thirdEye(p) {
    p.path('M-15 0L0 -13L15 0L0 13Z', p.shade(-13, 13, ...brass), ink, 2.2)
    p.path('M-13 0Q0 -16 13 0Q0 16 -13 0Z', ivory, ink, 1.8)
    lens(p, 7.2, violet)
    p.oval(0, 0, 2.2, 5.6, dark)
    p.star(-3, -2, 4)
  },
} satisfies Partial<Record<BossPartId, Illustration>>

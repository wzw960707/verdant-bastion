import { type Brush, ink, brass, lacquer, midnight, porcelain, sea, snow } from '../festival/brush'
import { flame, ice, jade, lime, violet } from '../paint'
import { abyss, basalt, cobalt, crystal, dark, fire, iron, ivory, radial, rose, rust } from './primitives'

// The coils, head jewels and other targetable details are painted by drawPart.
// Pivot the extremities around their sockets so the targets stay under the reticle.
export function magnet(p: Brush) {
  const { pair, path, line, shade, move, dot, band, box, oval, wing, pose, stage } = p
  pair(80, side => {
    const pole = side < 0 ? lacquer : cobalt
    band('M17 86L48 74L61 99', 13, shade(72, 104, ...iron))
    dot(47, 77, 11, shade(65, 89, ...pole), ink, 3)
    move(57, 110 + wing * 3, -.14 - .09 * pose, () => {
      box(-16, -17, 32, 39, 8, shade(-17, 22, ...iron), ink, 3)
      for (const x of [-10, 0, 10]) box(x - 4, -4, 9, 23, 4, shade(-4, 18, ...pole), ink, 2)
      line('M-11 -10H10', ink, 3)
    })
    if (stage) {
      const arc = 'M49 26L32 10L34 25L11 19L22 42'
      line(arc, ink, 5)
      line(arc, '#ffe96c', 2.8)
    }
    // The two rails join under the eye in a large horseshoe.
    path('M1 135Q58 132 58 74V29H28V75Q26 103 -1 102Z', shade(26, 133, ...pole), ink, 3.5)
    box(25, 22, 36, 35, 6, shade(22, 57, ...iron), ink, 3)
    line('M31 30H54M50 64L49 79Q47 100 34 110', ivory, 2.7)
    for (const y of [62, 70]) line('M29 ' + y + 'H56', ink, 2.4)
    if (stage === 2) crystal(p, 19, 122, 2.6, 31, pole)
  })
  move(80, 74 + wing * 2, pose * .09, () => {
    dot(0, 0, 30, shade(-30, 30, ...iron), ink, 3.3)
    dot(0, 0, 24, dark, ink, 2)
    radial(p, 8, () => dot(0, -27, 1.5, ink))
    oval(0, 0, 20, 14, shade(-12, 13, ...brass), ink, 2)
    oval(0, 1, 7, p.hit ? 1 : 12, dark)
    dot(-4, -5, 3.5, ivory)
    line('M-23 -13L0 -7L23 -13', ink, 4)
  })
}

export function dragon(p: Brush) {
  const { pair, path, shade, line, move, band, dot, oval, leaf, glare, wing, pose, stage } = p
  // A coiled river dragon with a pale, ridged underside and a forked tail.
  path('M54 64C7 128 59 158 120 137Q156 128 145 91L132 103L125 90L114 117Q61 125 96 75Z',
    shade(69, 146, ...jade), ink, 3.5)
  path('M59 72C26 130 83 148 117 131Q70 129 85 79Z', shade(75, 137, ...porcelain), ink, 2.5)
  line('M48 105L76 107M52 116L81 117M60 125L86 125M116 130Q135 121 138 108', '#a76542', 2)
  pair(80, () => {
    path('M16 49Q27 36 27 12L35 28L55 16L45 35L55 32L32 50L26 63Z', shade(13, 61, ...brass), ink, 2.8)
    move(28, 65, .1 * wing, () => {
      for (let i = 0; i < 3; i++) leaf(0, i * 6, 43 - i * 3, .86 + i * .52, i === 1 ? lime : sea, ink)
    })
    if (stage) crystal(p, 44, 58, .67, 34, ice)
    if (stage === 2) crystal(p, 22, 43, .19, 31, jade)
    band('M10 77C43 68 28 108 57 93Q78 78 58 72Q45 76 53 82', 4, '#ffdc76')
    line('M12 77C43 68 28 108 57 93', '#fff4bf', 1.3)
  })
  move(80, 58 + pose * 2, .045 * wing, () => {
    path('M-38 -15L-19 -26L0 -21L19 -26L38 -15L32 11L15 27L0 40L-18 28L-32 11Z',
      shade(-25, 33, ...jade), ink, 3.3)
    pair(0, () => {
      glare(17, -1, 1, 1.03, '#ffc52c')
      path('M3 -4Q11 -25 37 -24L29 -18L37 -17L9 0Z', shade(-22, 0, ...lime), ink, 2)
      path('M14 13L30 6L21 25L14 21Z', shade(7, 26, ...porcelain), ink, 2)
      line('M4 -8L12 -19L25 -21', ivory, 1.6)
    })
    oval(0, 21, 16, 11, '#731d44', ink, 2.2)
    oval(0, 14, 19, 10, shade(4, 25, ...sea), ink, 2.6)
    for (const x of [-8, 8]) dot(x, 12, 2.7, ink)
    line('M-7 28Q0 25 7 28', '#ff8598', 2.3)
  })
}

export function mantis(p: Brush) {
  const { pair, path, wash, shade, grad, line, move, oval, band, wing, stage, pose } = p
  pair(80, side => {
    move(9, 77, wing * .08, () => {
      path('M0 5Q48 -39 53 -27Q60 17 15 50Z', shade(-29, 47, ...jade), ink, 3)
      line('M5 4L47 -21L27 8L18 10M36 -8L39 8L22 28', ivory, 1.8)
    })
    band('M10 107L36 100L48 135L60 138', 7, shade(104, 140, ...lime))
    if (stage) p.leaf(35, 55, 33, .26, lime, ink)
    if (stage === 2) crystal(p, 24, 103, 2.74, 40, jade)
    // One arm rests higher, exposing different edges of the two scythes.
    const y = side < 0 ? 81 : 67
    band('M10 86L37 122L51 ' + y, 11, shade(68, 122, ...lime))
    move(51, y, pose * .17, () => {
      path('M-8 11Q-31 -16 1 -53L2 -31L11 -35L6 -22L15 -26L10 -8L14 2Z',
        shade(-47, 8, ...lime), ink, 3)
      path('M-8 8Q-32 -27 1 -53Q-11 -28 -3 -13L-2 5Z', shade(-51, 7, ...porcelain), ink, 2.1)
      line('M-10 -10L-11 -20L-7 -32', ivory, 1.6)
    })
  })
  path('M61 64L100 64L105 104Q107 131 80 149Q49 126 56 101Z', shade(67, 148, ...jade), ink, 3.1)
  for (const y of [120, 107, 94, 81]) move(80, y, 0, () => {
    path('M-19 -9L0 -4L19 -9L18 2L0 16L-18 2Z', shade(-8, 15, ...lime), ink, 2.3)
    line('M-13 -3L-2 2L9 -2', ivory, 1.8)
  })
  move(80, 54 + 2 * pose, 0, () => {
    pair(0, () => band('M9 -12Q14 -47 34 -44', 2.5, '#f0fe74'))
    path('M-36 -12Q0 -38 36 -12L32 10L0 31L-32 10Z', shade(-27, 30, ...lime), ink, 3.3)
    pair(0, () => {
      oval(23, 0, 13, 17, grad(18, -7, 22, ...rose), ink, 2.8, .49)
      oval(22, 2, 4, 10, ink, '', 0, .4)
      oval(19, -6, 3.4, 4, ivory)
      path('M0 15L14 12L9 25L2 30L5 22Z', shade(13, 30, ...porcelain), ink, 1.9)
      wash('M11 -13L22 -19L13 -20Z', ivory)
    })
  })
}

export function crab(p: Brush) {
  const { pair, path, shade, line, move, dot, band, stage, wing, pose } = p
  pair(80, () => {
    // Three articulated walking legs behind each pincer.
    for (let i = 0; i < 3; i++) move(17 + 11 * i, 120 - 11 * i, wing * .045, () => {
      path('M-6 -11L24 -10L35 3L30 23L21 10L-4 6Z', shade(-10, 22, ...cobalt), ink, 2.8)
      line('M5 -5H21L27 2', '#9bfaff', 2)
      dot(22, 0, 5, shade(-5, 5, ...ice), ink, 1.9)
    })
    for (let i = 0; i < 3; i++) crystal(p, 4 + i * 11, 57, .08 + i * .33, 44 - i * 6, i === 1 ? cobalt : ice)
    if (stage) crystal(p, 37, 54, .44, 43, rose)
    if (stage === 2) crystal(p, 36, 115, 2.56, 34, ice)
    band('M26 96Q58 113 52 69', 15, shade(70, 104, ...cobalt))
    move(50, 70, -.08 * wing + .19 * pose, () => {
      path('M-13 10Q-20 -5 -4 -17L-1 -36Q26 -29 21 -3Q18 15 0 20Z',
        shade(-34, 20, ...ice), ink, 3)
      path('M-6 -7L-20 -12Q-30 -33 -12 -41L-13 -30L-6 -26L-10 -19Z',
        shade(-38, -6, ...cobalt), ink, 2.6)
      line('M3 -27Q20 -14 13 2M-11 7L4 12', ivory, 2.5)
    })
  })
  path('M36 96L46 64L80 43L114 64L124 96L103 125L80 133L57 125Z',
    shade(46, 130, ...cobalt), ink, 3.6)
  pair(80, () => {
    path('M3 68L24 52L40 66L36 91L27 103L1 91Z', shade(54, 100, ...ice), ink, 2.8)
    path('M0 102L31 96L24 118L0 126Z', shade(96, 128, ...snow), ink, 2.3)
    line('M3 110L21 107M4 117L18 114', '#4884ab', 1.8)
    p.glare(19, 80, 1, 1.16, '#ff455e')
    for (const x of [6, 14]) dot(x, 95, 2.2, ivory)
  })
  p.oval(80, 100, 14, 7, dark, ink, 2.2)
  line('M70 99L75 103L80 98L85 103L90 99', '#fff5c2', 2)
}

export function whale(p: Brush) {
  const { pair, path, line, shade, grad, dot, move, oval, wing, pose, stage } = p
  // The tail flukes crest above the water on the far side of the whale.
  move(125, 47, .16 * wing, () => {
    path('M-11 38Q8 20 -4 -2Q-31 1 -35 -30Q-8 -25 -1 -14Q9 -37 21 -38Q28 -8 10 -3Q30 24 5 53Z',
      shade(-34, 43, ...cobalt), ink, 3.2)
    line('M-26 -22Q-6 -5 -1 -8Q13 -10 17 -28M6 5Q15 23 -3 35', '#94ffff', 2.4)
  })
  pair(73, () => {
    path('M1 42Q0 2 22 12Q39 20 24 31Q22 21 16 26L4 46Z', shade(8, 44, ...ice), ink, 2.1)
    if (stage) {
      dot(36, 25, 6, shade(18, 30, ...ice), ink, 1.8)
      dot(28, 12, 3.5, '#bbfaff', ink, 1.6)
    }
    if (stage === 2) p.spark(52, 41, 9, '#67dfff')
  })
  path('M13 86C18 43 56 33 91 42Q124 48 133 77L145 70Q148 116 109 133Q55 153 24 120Z',
    grad(59, 50, 93, ...cobalt), ink, 3.6)
  path('M14 95Q66 112 135 78Q139 124 97 138Q21 150 14 95Z', shade(90, 139, ...snow), ink, 3.1)
  for (let i = 0; i < 6; i++) move(31 + 15 * i, 101 - i * i * .52, .18 * i - .52, () => {
    line('M0 0Q-5 15 0 31', '#5a91b7', 2)
  })
  pair(80, () => {
    move(48, 110, -.09 * wing + .24 * pose, () => {
      path('M-19 -5Q-17 -20 -4 -16Q10 -8 24 15L9 13L15 25Q-13 23 -19 -5Z',
        shade(-15, 22, ...cobalt), ink, 3.1)
      line('M-11 -6Q-3 7 13 10M-9 2L6 15', '#8df5ff', 2.1)
    })
  })
  line('M29 63Q40 50 55 51M116 65L126 74', '#bcfaff', 3)
  for (const x of [29, 91]) {
    oval(x, 78, 9, 10, dark, ink, 2.3)
    dot(x - 2, 74, 3.3, ivory)
    oval(x, 84, 4, 2, '#67eefc')
    oval(x + 3, 91, 8, 2.5, '#f7b7cc')
  }
  p.star(59, 76 + 2 * pose, 10, '#fff3a3')
  line('M47 65L59 56L71 65', '#74fbee', 2.3)
}

export function anchor(p: Brush) {
  const { pair, path, band, box, line, dot, move, shade, grad, stage, wing, pose } = p
  pair(80, () => {
    band('M21 89Q65 65 56 113L47 132', 14, shade(75, 133, ...iron))
    p.boot(24, 134, rust, .04 * wing)
    if (stage) {
      dot(53, 49, 7, shade(41, 56, ...sea), ink, 2)
      dot(62, 34, 4, '#86fcfb', ink, 1.6)
    }
    if (stage === 2) {
      path('M36 81L39 48L50 64L67 55L62 87Z', shade(45, 87, ...rust), ink, 2.5)
      line('M41 71L44 59L48 72L59 65', ivory, 1.9)
    }
  })
  // A brass diving bell with a crooked periscope and riveted glass.
  band('M71 52V26H98', 11, shade(23, 49, ...brass))
  box(90, 17, 18, 28, 4, shade(17, 43, ...rust), ink, 3)
  box(40, 48, 80, 78, 21, shade(42, 128, ...rust), ink, 3.4)
  dot(78, 74, 44, grad(59, 51, 60, ...brass), ink, 3.4)
  move(78, 74, 0, () => {
    radial(p, 12, () => dot(0, -39, 2.2, ivory, ink, 1.5))
    dot(0, 0, 33, grad(-12, -16, 54, ...sea, dark), ink, 3.4)
    p.oval(0, 4, 26, 22, '#102342')
    pair(0, () => {
      p.oval(11, 3 + pose * 2, 5, p.hit ? 1 : 9, '#ffe16d')
      dot(10, 1, 2, ivory)
    })
    line('M-25 -12Q-19 -26 -4 -26M15 19L23 12', '#ffffffbf', 3.3)
  })
  band('M31 67L33 128', 6, '#89b8c9')
  p.oval(31, 61, 8, 9, '', ink, 6)
  p.oval(31, 61, 8, 9, '', '#b9f5ff', 2)
  path('M12 106L23 113L18 115L32 122L44 113L40 111L54 105Q54 127 33 135Q12 126 12 106Z',
    shade(105, 135, ...iron), ink, 2.6)
  box(118, 75, 25, 49, 9, shade(75, 123, ...rust), ink, 3)
  for (const y of [105, 113]) line('M122 ' + y + 'h16', ink, 3)
}

export function wolf(p: Brush) {
  const { pair, path, shade, line, oval, dot, move, glare, stage, wing, pose } = p
  dot(80, 62, 53, shade(8, 113, ...snow), ink, 2.8)
  dot(80, 62, 46, shade(16, 102, ...midnight), ink, 2.2)
  pair(80, () => {
    move(29, 98, .06 * wing, () => {
      path('M-16 7Q2 -18 22 -14L19 -2L37 -10L31 11L44 9L33 36L15 32L0 46Z',
        shade(-12, 42, ...cobalt), ink, 3.2)
      path('M0 -5L18 16L32 9L26 22L12 25L-4 42Z', shade(-5, 42, ...snow), ink, 2.1)
    })
    if (stage) crystal(p, 53, 99, .34, 45, violet)
    if (stage === 2) crystal(p, 32, 112, .95, 47, ice)
    path('M12 62Q23 19 58 10L53 28L60 26L50 75Z', shade(12, 77, ...snow), ink, 3.2)
    path('M22 58L48 24L45 49L39 60Z', shade(22, 57, ...abyss), ink, 2.1)
    line('M44 33L35 50', '#dfa0ff', 2.1)
  })
  path('M35 79L80 68L125 79L114 116L102 112L107 131L80 149L54 130L58 112L44 118Z',
    shade(74, 149, ...snow), ink, 3)
  pair(80, () => {
    path('M1 92L13 92L31 106L24 104L26 121L0 131Z', shade(90, 127, ...cobalt), ink, 2)
    line('M13 112L19 115L16 107', ivory, 2.1)
  })
  move(80, 68 + pose * 2, 0, () => {
    path('M-44 -8L-27 -29L-8 -23L3 -37L11 -27L24 -34L45 -10L56 9L44 9L50 23L32 22L0 43L-32 22L-51 23L-44 9L-56 9Z',
      shade(-36, 40, ...snow), ink, 3.2)
    pair(0, () => {
      path('M0 3L15 -20L40 -17L34 -5L47 0L32 4L15 19Z', shade(-22, 16, ...midnight), ink, 2)
      glare(21, -2, 1, 1, '#80ffef')
      line('M28 11L37 7M7 -9L14 -23', '#6198d9', 2)
      path('M10 20L24 13L19 31Z', shade(13, 31, ...porcelain), ink, 1.9)
    })
    oval(0, 22, 18, 11, dark, ink, 2.5)
    path('M-11 5Q0 1 11 5L7 12L0 16L-7 12Z', shade(3, 16, ...midnight), ink, 2)
    p.gem(0, -15, 7, ice)
  })
}

export function spore(p: Brush) {
  const { pair, move, line, path, shade, grad, oval, dot, stage, pose, wing } = p
  pair(80, () => {
    if (stage) {
      dot(51, 26, 6, shade(20, 32, ...lime), ink, 2)
      dot(40, 15, 3, '#daff7e', ink, 1.6)
    }
    if (stage === 2) {
      p.leaf(42, 101, 32, 1.04, lime, ink)
      p.leaf(36, 97, 31, .34, sea, ink)
    }
    move(48, 114, .25 + .07 * wing, () => {
      path('M-9 -9L7 -10Q6 12 19 19Q-4 36 -24 19Z', shade(-8, 28, ...porcelain), ink, 2.7)
      path('M-21 -4Q-15 -28 4 -26Q21 -23 23 -4Q2 9 -21 -4Z', shade(-26, 4, ...rose), ink, 2.8)
      oval(4, -18, 6, 3.8, ivory)
      dot(14, -11, 2.6, ivory)
    })
  })
  path('M49 69L111 69Q105 111 126 129L104 132L100 145L77 139L60 147L53 132L32 131Q55 114 49 69Z',
    shade(71, 145, ...porcelain), ink, 3.3)
  pair(80, () => {
    p.eye(14, 101 + pose * 2, '#9928bb', .9)
    oval(20, 111, 6, 3, '#ff8c9c')
    p.leaf(2, 136, 25, .91, lime, ink)
    line('M5 85L19 88', '#713359', 2.7)
  })
  line('M74 113Q80 119 86 113', ink, 2.6)
  // Overhanging parasol with luminous gills.
  path('M11 67C12 48 37 46 40 28Q78 -7 117 30Q121 45 145 56L150 70Q127 95 80 87Q30 95 11 67Z',
    grad(66, 14, 79, '#ffe6b4', '#ed7bc5', '#a544bd', '#502579'), ink, 3.4)
  path('M13 69Q77 45 148 68Q117 88 79 82Q35 86 13 69Z', shade(57, 86, ...abyss), ink, 2.7)
  pair(80, () => {
    for (let x = 4; x < 61; x += 10) move(x, 64 + x * .1, x * .018, () => line('M0 0V14', '#faa9ff', 2.7))
    oval(40, 48, 9, 5, ivory, ink, 1.5, .47)
    dot(52, 56, 3, '#ebfc83')
  })
  oval(92, 33, 11, 8, shade(25, 42, ...lime), ink, 1.8, .25)
  dot(77, 48, 4, ivory)
}

export function tank(p: Brush) {
  const { pair, path, box, move, line, dot, shade, oval, pose, stage, wing } = p
  pair(80, () => {
    move(46, 56, .28, () => {
      if (stage) fire(p, 0, -17, .77)
      box(-11, -21, 22, 47, 4, shade(-21, 26, ...basalt), ink, 3)
      for (const y of [-15, -7, 1]) line('M-6 ' + y + 'h12', '#ffa040', 2.8)
    })
    if (stage === 2) fire(p, 57, 91, .84, .15)
    box(18, 77, 53, 65, 15, shade(78, 139, ...basalt), ink, 3.4)
    for (let i = 0; i < 5; i++) move(46, 85 + 12 * i + wing * 2, 0, () => {
      box(-23, -5, 46, 10, 3, shade(-4, 5, ...iron), ink, 2.2)
      line('M-16 0H-6M10 0H16', ink, 2)
    })
  })
  path('M16 94L28 55L52 37H109L136 56L144 94L118 115L80 129L42 115Z',
    shade(36, 126, ...rust), ink, 3.4)
  path('M42 59L51 24H86L112 43L111 65Z', shade(25, 69, ...lacquer), ink, 3)
  for (const x of [54, 62, 70]) move(x, 37, .27, () => line('M0 -6V6', ink, 4))
  p.band('M83 53L103 42', 27, shade(28, 64, ...iron))
  dot(103, 42, 20, shade(24, 62, ...iron), ink, 3)
  oval(80, 112, 43, 17, dark, ink, 3)
  pair(80, () => {
    path('M2 65L43 52L57 72L38 90L0 96Z', shade(53, 95, ...basalt), ink, 2.6)
    p.glare(22, 75 + pose, 1, 1.14, '#ff681f')
    path('M3 89L38 82L55 97L42 131L0 138Z', shade(86, 135, ...lacquer), ink, 3)
    path('M16 105L48 96L57 84L59 110L12 124Z', shade(88, 123, ...iron), ink, 2.6)
    dot(27, 111, 3, ivory, ink, 1.6)
    line('M6 129L30 124M6 70L37 60', '#ffbc52', 2.2)
  })
}

export function moth(p: Brush) {
  const { pair, move, path, line, shade, grad, oval, dot, stage, wing, pose } = p
  pair(80, () => {
    // Scalloped hindwings trail long ribbons, the forewings have a pointed tip.
    move(39, 94, -.045 * wing, () => {
      path('M-36 -8Q-1 -29 23 -14Q47 10 15 25L22 53L4 38L1 20Q-25 32 -36 -8Z',
        shade(-19, 51, ...cobalt), ink, 3.2)
      path('M-25 -4Q10 -17 24 -1Q27 21 8 21L-4 12L-18 15Z', shade(-14, 22, ...violet), ink, 2.2)
      oval(4, 2, 11, 9, shade(-7, 10, ...midnight), ink, 2)
      p.star(4, 2, 7, '#79fbff')
      line('M9 27L16 43', ivory, 2.3)
    })
    move(45, 54, .055 * wing, () => {
      path('M-36 23C-31 -4 -19 -30 26 -42L23 -20L29 -14Q29 1 22 5L26 12Q17 41 -36 23Z',
        grad(-3, 0, 43, '#fff6ff', '#a98df9', '#5541a2', '#271753'), ink, 3.3)
      path('M-30 21Q-13 -14 17 -29L11 -10L20 -12L10 3L16 9Q8 27 -30 21Z',
        shade(-25, 22, ...ice), ink, 2.3)
      line('M-23 18L11 -19M-17 12L10 8M-6 1L-6 -10', '#6643b0', 2)
      for (const x of [7, 15, 20]) dot(x, 21 - (x - 7) * .7, 2.7, ivory)
    })
    if (stage) p.spark(54, 35, 9, '#f8adff')
    if (stage === 2) p.spark(42, 121, 10, '#62ffff')
    p.band('M7 57Q6 26 25 22', 3, '#d776ff')
    p.gem(25, 22, 5, violet)
  })
  oval(80, 98, 16, 42, shade(57, 139, ...abyss), ink, 3.2)
  pair(80, () => {
    path('M0 83L26 72L22 89L7 98L1 116Z', shade(74, 115, ...snow), ink, 2.4)
    line('M7 91L18 83', '#7e64df', 2.5)
  })
  move(80, 61 + pose * 2, 0, () => {
    oval(0, 0, 23, 22, shade(-19, 22, ...snow), ink, 3)
    pair(0, () => {
      p.eye(10, 1, '#5247d7', .94)
      line('M6 -7L17 -11', ink, 2.4)
    })
    p.gem(0, -14, 6, violet)
    line('M-4 13Q0 10 4 13', ink, 1.9)
  })
}

export function scorpion(p: Brush) {
  const { pair, move, path, shade, dot, line, oval, grad, pose, wing, stage } = p
  // Overlapping tail segments arc back over the head to the hanging sting.
  for (const [x, y, angle] of [[100, 75, .72], [119, 59, .43], [121, 38, -.3], [107, 24, -1], [86, 21, -1.75]]) {
    move(x, y, angle, () => {
      oval(0, 0, 14, 17, shade(-14, 17, ...midnight), ink, 2.7)
      path('M-14 0L0 4L14 0L11 9L0 13L-11 9Z', shade(0, 13, ...brass), ink, 1.9)
      line('M-5 -8L3 -11', '#d6aeff', 2.1)
    })
  }
  pair(80, () => {
    for (let i = 0; i < 3; i++) move(22 + i * 9, 123 - i * 12, -.1 + .08 * wing, () => {
      path('M-7 -7L13 -11L30 2L31 20L22 12L13 5L-5 8Z', shade(-9, 18, ...brass), ink, 2.6)
      line('M9 -4L17 -1L21 5', ink, 1.9)
    })
    if (stage) crystal(p, 32, 91, .74, 45, violet)
    if (stage === 2) {
      const bolt = 'M55 74L69 46L56 50L62 32'
      line(bolt, ink, 6)
      line(bolt, '#fff155', 3)
    }
    move(48, 88, pose * .13, () => {
      path('M-16 15Q-30 -7 -12 -23L2 -32L-1 -10L8 -13L17 -5L12 11L2 21Z',
        shade(-31, 18, ...brass), ink, 3)
      path('M4 -5L6 -19L16 -36Q30 -19 24 -6L14 8Z', shade(-35, 5, ...flame), ink, 2.6)
      line('M15 -29L18 -12L12 -6M-13 3L-8 10L3 13', ivory, 2.1)
    })
  })
  oval(80, 104, 32, 41, grad(68, 77, 63, ...abyss), ink, 3.2)
  for (const y of [126, 114, 102]) move(80, y, 0, () => {
    path('M-26 -8L0 -1L26 -8L22 5L0 14L-22 5Z', shade(-9, 11, ...brass), ink, 2.2)
  })
  path('M43 77L59 54L80 60L101 54L117 77L102 99L80 110L58 99Z',
    shade(52, 109, ...midnight), ink, 3.2)
  pair(80, () => {
    path('M2 79L10 61L30 49L23 68Z', shade(51, 77, ...brass), ink, 2)
    p.glare(17, 77, 1, 1.04, '#ffb835')
    dot(7, 90, 3, '#fc4391', ink, 1.5)
    path('M10 95L24 89L17 105Z', shade(90, 104, ...porcelain), ink, 2)
  })
}

export function serpent(p: Brush) {
  const { pair, path, shade, line, dot, move, glare, stage, pose, wing } = p
  pair(80, () => {
    // Facets of the cobra's hood reflect different ends of the spectrum.
    path('M1 34L29 18L55 30L72 62L63 94L39 111L10 102Z', shade(19, 109, ...abyss), ink, 3.4)
    path('M12 47L29 26L56 40L65 63L47 87L30 96Z', shade(28, 96, ...rose), ink, 2.5)
    path('M39 38L60 57L51 75L31 80L24 54Z', p.sweep(28, 38, 46, 78, ...ice, ...violet), ink, 2)
    line('M13 51L33 66L57 39M33 66L30 93M51 74L65 62M12 99L44 98L57 91', ivory, 2.3)
    if (stage) crystal(p, 57, 88, .45, 34, rose)
    if (stage === 2) crystal(p, 36, 45, .46, 36, ice)
  })
  move(80, 128, wing * .035, () => {
    path('M-54 6Q-66 -14 -39 -24Q3 -31 39 -13Q53 -7 62 -30Q78 1 52 12Q10 29 -54 6Z',
      shade(-27, 16, ...violet), ink, 3.2)
    line('M-38 -18L-29 -8L-13 -17L1 -5L15 -13L33 -1L51 -6M-18 10Q28 17 49 6', '#ffe5a8', 2.5)
  })
  path('M58 60H99Q88 92 116 113Q124 127 104 132L73 126Q41 114 58 60Z',
    shade(62, 132, ...rose), ink, 3.1)
  for (const y of [99, 108, 117]) move(78 + (y - 99) * .65, y, .17, () => {
    line('M-18 -5Q-2 9 17 -4', '#ffdd85', 3.2)
  })
  move(80, 55 + 1.8 * pose, 0, () => {
    path('M-31 -10L-18 -28L0 -23L18 -28L31 -10L26 8L13 24H-13L-26 8Z',
      shade(-22, 26, ...violet), ink, 3.2)
    pair(0, () => {
      glare(15, -1, 1, .93, '#affe45')
      dot(5, 11, 1.8, ink)
      path('M9 18L21 11L16 28Z', shade(12, 29, ...porcelain), ink, 2)
    })
    path('M-22 -19L-25 -36L-9 -28L0 -47L9 -28L25 -36L22 -19L0 -9Z',
      shade(-42, -9, ...brass), ink, 2.4)
    p.gem(0, -26, 8, rose)
  })
}

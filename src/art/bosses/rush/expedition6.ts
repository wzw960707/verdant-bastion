import type { rushExpansion } from '../../../game/rushExpansion'
import { type Brush, type Illustration, ink, brass, midnight, snow, sea, porcelain, lacquer } from '../../festival/brush'
import { jade, ice, wood, lime, flame } from '../../paint'
import { ivory, dark, iron, rose, cobalt, lens, plate, stud, radial, fire, crystal, blossom, arc } from '../primitives'

// 51. Folded paper flight feathers open around a long S-shaped neck.
// The red crown and last brush stroke echo the cinnabar seal on the foot.
function inkCrane(p: Brush) {
  const { path, line, shade, move, band, stage, wing, pose } = p
  if (stage) {
    p.dot(78, 71, 60, p.grad(62, 53, 80, '#fff5d5', '#ffae79', '#ba3253'), ink, 3)
    if (stage === 2) {
      for (const [x, y] of [[27, 38], [17, 99], [133, 117], [108, 135]]) {
        blossom(p, x, y + 3 * wing, 10)
      }
    }
  }
  for (const x of [66, 92]) {
    band(`M${x} 97l-5 23 10 19 -16 5m16 -5 9 5`, 4, '#cf5a3d')
  }
  move(65, 80, -.06 * wing, () => {
    path('M2 9Q-39 6 -54 -37L-38 -33L-40 -54Q-4 -39 15 6Z', shade(-47, 8, ...snow, ...midnight), ink, 3)
    line('M-46 -30L-19 -13L-31 -37', ivory, 2)
  })
  path('M49 68Q39 94 68 111Q85 121 112 112L142 131L136 109L152 110Q135 84 97 74Z',
    shade(68, 124, ...snow, ...midnight), ink, 3)
  move(82, 87, -.05 * wing - .08 * pose, () => {
    for (let i = 0; i < 5; i++) move(0, 0, .35 + i * .27, () => {
      path('M-13 2Q-18 -34 3 -76L12 -36L9 4Z', shade(-69, 3, ...midnight.slice().reverse(), ...snow), ink, 2.7)
      line('M1 -8L2 -54M-8 -35L2 -28L9 -36', '#84eee4', 1.9)
    }, 1 - i * .043)
  })
  band('M83 95C38 97 65 72 76 60Q95 30 54 43', 20, shade(34, 97, ...snow))
  path('M34 55Q33 33 57 30L86 20L70 39L86 36L65 52L56 65Z', shade(30, 65, ...porcelain), ink, 3)
  p.oval(48, 34, 11, 7, shade(26, 41, ...lacquer), ink, 2.2)
  p.glare(53, 46, 1, .81, '#4eeedd')
  path('M34 51L8 73L43 62Z', shade(52, 71, ...midnight), ink, 2.5)
  line('M50 72Q42 88 65 99L75 98', dark, 3)
  p.wash('M10 127Q32 113 58 123Q106 150 150 118Q133 147 77 139L41 129L54 136Z', ink)
}

// 52. A celadon kiln with dragon handles and a firebox set into the belly.
function kiln(p: Brush) {
  const { pair, path, shade, line, box, oval, stage, pose, wing } = p
  pair(80, () => {
    if (stage) fire(p, 47, 62, .97 + wing * .1, .3)
    if (stage === 2) fire(p, 53, 125, 1, .12)
    plate(p, 'M23 114L46 108L55 140L34 146L22 133Z', 108, 144, brass)
    p.band('M28 65C72 22 83 102 37 100', 13, shade(52, 100, ...sea))
    line('M51 56Q69 58 62 79', ivory, 2.4)
  })
  box(51, 19, 54, 46, 8, p.sweep(51, 0, 105, 0, ...sea), ink, 3)
  for (const y of [18, 38]) box(44, y, 67, 10, 5, shade(y, y + 10, ...brass), ink, 2.7)
  path('M53 43H106Q143 69 125 119Q112 143 73 139Q31 137 28 97Q22 64 53 43Z',
    p.grad(61, 65, 78, ...porcelain, ...sea), ink, 3.4)
  plate(p, 'M30 64Q77 43 128 63L125 76Q81 58 34 76Z', 51, 79, sea)
  pair(80, () => {
    line('M31 118L37 107L29 96L39 86L44 89', cobalt[2], 2.8)
    p.glare(20, 75 - 2 * pose, 1, .82, '#ff6c25')
    stud(p, 33, 60, 4)
  })
  oval(81, 105, 24, 23, shade(83, 128, ...brass), ink, 3)
  oval(81, 105, 19, 18, dark, ink, 2)
  fire(p, 81, 122, .97 + pose * .21)
  line('M52 124Q81 139 109 124', ivory, 3.2)
}

// 53. Steel-banded bamboo, a woven pack and an iron gauntlet.
function panda(p: Brush) {
  const { pair, move, oval, shade, line, path, wing, pose, stage } = p
  for (const [x, y, a] of [[101, 88, .08], [114, 86, .33], [124, 104, .24]]) {
    move(x, y, a + .035 * wing, () => {
      p.box(-7, -73, 14, 80, 5, p.sweep(-7, 0, 7, 0, ...lime), ink, 2.8)
      for (const v of [-65, -41, -17]) p.box(-9, v, 18, 5, 2, brass[1], ink, 1.7)
    })
  }
  if (stage) {
    p.leaf(39, 69, 54, -.5, lime, ink)
    p.leaf(109, 64, 42, .93, jade, ink)
    if (stage === 2) pair(80, () => {
      p.leaf(45, 127, 41, .73, lime, ink)
      p.leaf(37, 134, 35, 1.49, jade, ink)
    })
  }
  plate(p, 'M91 65L145 53L138 111L98 116Z', 57, 113, wood)
  line('M114 63L110 103M130 61L124 106M108 83L141 76M106 99L139 93', '#ffcf68', 3)
  oval(78, 98, 50, 45, shade(57, 142, ...midnight), ink, 3)
  oval(75, 110, 29, 28, shade(79, 137, ...porcelain), ink, 3)
  pair(74, () => {
    oval(35, 129, 20, 16, shade(112, 145, ...midnight), ink, 3)
    oval(32, 33, 17, 18, shade(17, 52, ...midnight), ink, 3)
    oval(32, 34, 9, 10, '#d08479', ink, 2)
  })
  oval(72, 62, 47, 38, p.grad(64, 48, 58, ...porcelain), ink, 3.4)
  pair(72, () => {
    oval(21, 59, 14, 17, dark, ink, 2, .54)
    p.glare(19, 58 - 3 * pose, 1, .88, '#b7f966')
    p.mitt(43, 102, 21, midnight)
    plate(p, 'M21 89L47 79L57 93L48 101L26 109Z', 79, 109, iron, 2.5)
    stud(p, 39, 95, 5)
  })
  oval(72, 76, 8, 5, dark)
  line('M61 81Q65 89 72 81Q79 89 83 81', ink, 2.3)
  path('M28 37Q67 16 112 35L117 48Q71 31 26 50Z', shade(24, 51, ...lime), ink, 2.5)
  p.gem(72, 35, 9, jade)
}

// 54. The rabbit swings a pestle into a frost-filled mortar.
function moonHare(p: Brush) {
  const { pair, oval, shade, band, move, line, stage, pose, wing } = p
  p.dot(82, 80, 58, p.grad(65, 60, 77, ...snow, ...cobalt), ink, 3.2)
  p.dot(82, 80, 51, '', ivory, 2.5)
  pair(77, () => {
    if (stage) crystal(p, 44, 122, .46, 49, ice)
    if (stage === 2) crystal(p, 34, 139, 1.1, 40, snow)
    move(16, 59, .33 + wing * .05, () => {
      oval(0, -23, 13, 31, shade(-54, 6, ...snow), ink, 3)
      oval(0, -24, 6, 21, shade(-45, 0, ...rose), ink, 1.9)
    })
    oval(26, 135, 22, 10, shade(124, 145, ...snow), ink, 2.6)
  })
  oval(77, 107, 39, 34, shade(76, 141, ...snow), ink, 3)
  band('M109 92L137 43', 9, shade(43, 91, ...wood))
  move(121, 74, .15 * pose, () => {
    plate(p, 'M-12 -5L-5 -17L13 -7L4 8Z', -17, 8, brass)
    p.mitt(-13, 22, 13, snow)
  })
  oval(73, 72, 40, 31, p.grad(60, 57, 55, ...snow), ink, 3.1)
  pair(72, () => {
    p.eye(17, 70 - pose * 2, '#476edc', .91)
    line('M22 81L30 78M22 85L32 84', '#a35883', 1.8)
  })
  p.dot(72, 79, 3.4, rose[2], ink, 1.6)
  p.gem(73, 54, 6, brass)
  plate(p, 'M27 103L105 103L96 131L102 142H31L37 132Z', 102, 142, jade)
  oval(66, 103, 40, 10, shade(92, 114, ...ice), ink, 2.7)
  line('M34 123Q65 135 97 123', brass[1], 4)
  p.mitt(40, 98 - pose * 5, 12, snow)
}

// 55. A leaping carp in a broken circle of rapids.
function thunderKoi(p: Brush) {
  const { path, shade, line, oval, move, wing, pose, stage } = p
  path('M12 121Q40 119 46 86L59 112Q119 113 132 68L132 91L149 79Q153 144 84 143Q35 149 12 121Z',
    shade(80, 144, ...sea, ...cobalt), ink, 3.2)
  line('M27 125Q59 143 94 132M123 119L135 106', ivory, 3)
  if (stage) {
    arc(p, 'M15 84L26 50L32 61L53 22L53 40L83 13', '#ffdb33')
    if (stage === 2) arc(p, 'M87 135L105 122L101 137L141 112L132 119L151 90', '#ffe560')
  }
  move(109, 71, -.12 * wing - .13 * pose, () => {
    path('M-12 11Q0 -40 36 -54L29 -18L12 -4L35 -6L40 23L4 17Z',
      shade(-51, 22, ...lacquer), ink, 3)
    line('M0 1L28 -39M12 6L29 10', brass[1], 2.8)
  })
  path('M29 68Q39 20 84 29Q112 35 124 70Q136 103 91 118Q45 126 26 95Z',
    p.grad(64, 55, 76, ...brass), ink, 3.6)
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const x = 83 + i * 12, y = 62 + j * 14 + i % 2 * 6
    oval(x, y, 9, 10, shade(y - 9, y + 10, ...(j === 1 ? lacquer : brass)), ink, 2)
  }
  path('M29 65Q50 38 69 54L83 68L74 101L50 115Q21 106 29 65Z', shade(49, 116, ...porcelain), ink, 3)
  oval(50, 68, 16, 14, dark, ink, 2)
  p.glare(50, 68, 1, 1, '#ffbf18')
  p.band('M21 96Q22 86 36 88Q19 109 59 115', 5, '#f17441')
  move(75, 94, .22 * wing, () => {
    path('M-7 -8Q25 -16 29 11L20 8L18 16L6 12Z', shade(-8, 16, ...lacquer), ink, 2.6)
    line('M0 -4L18 6', ivory, 2)
  })
}

// 56. A marionette on crossed lacquered rods. The suspended lantern
// counterbalances the opera mask and the long sleeves swing on strings.
function shadowPuppet(p: Brush) {
  const { pair, move, line, shade, oval, path, stage, wing, pose } = p
  pair(80, () => {
    if (stage) {
      path('M11 53L40 36L59 43L47 84L68 108L35 135L12 117Z', shade(36, 132, ...midnight), ink, 3)
      line('M42 46L35 64L47 88L55 108L40 123', brass[1], 2.7)
      if (stage === 2) fire(p, 50, 103, 1.1, .11)
    }
    line('M49 19L38 95M29 34L15 70M20 18L6 61', '#643147', 4)
    line('M49 19L38 95M29 34L15 70M20 18L6 61', ivory, 1.6)
    p.band('M-49 19L47 37', 7, shade(17, 36, ...wood))
    stud(p, 49, 19, 6)
  })
  path('M64 69L88 73L107 97L100 114L129 139L96 137L75 149L23 137L48 116Z',
    shade(71, 145, ...lacquer), ink, 3.4)
  line('M56 121L93 123M43 133L72 136L85 131L110 133', '#ffe68b', 3)
  p.band('M59 83Q34 86 23 111M94 80L120 94', 13, shade(80, 111, ...porcelain))
  p.mitt(24, 109 + 4 * wing, 12, brass)
  move(73, 71, .11 * pose, () => {
    oval(0, 0, 30, 32, shade(-31, 29, ...porcelain), ink, 3)
    path('M-31 -6L-42 -29L-14 -22L-4 -33L12 -21L37 -27L27 0L5 -8L-9 -1Z',
      shade(-34, -1, ...midnight), ink, 3)
    p.gem(-5, -19, 10, rose)
    p.glare(13, 2, 1, .86)
    line('M7 13Q16 20 21 9M12 13L16 21', lacquer[2], 2.4)
  })
  oval(122, 94, 20, 25, shade(71, 119, ...lacquer), ink, 3)
  for (const y of [69, 114]) p.box(109, y, 26, 7, 3, brass[1], ink, 2)
  p.band('M122 122L127 135', 5, '#db3248')
  p.gem(75, 111, 9, brass)
}

// 57. Steam curls behind the lid, leaving the handle visible on the far side.
function teaSpirit(p: Brush) {
  const { path, shade, oval, pair, band, line, wing, stage, pose } = p
  if (stage) {
    pair(78, () => {
      p.leaf(34, 83, 52, .47 + wing * .08, lime, ink)
      if (stage === 2) {
        p.leaf(31, 113, 44, 1.2, jade, ink)
        blossom(p, 48, 49, 13, porcelain)
      }
    })
  }
  band('M97 59Q152 31 145 80Q141 111 104 97', 13, shade(50, 98, ...jade))
  band('M62 114Q29 109 25 76L14 69', 20, shade(58, 115, ...jade))
  oval(20, 71, 12, 6, dark, ink, 2.5, -.14)
  for (const x of [59, 87]) p.move(x, 40, .1 * wing, () => {
    band('M0 0Q-16 -10 -3 -18Q8 -25 0 -31', 4, '#d9ffed', '#4c858f')
  })
  oval(79, 134, 54, 14, shade(122, 150, ...brass), ink, 3)
  path('M42 60L112 60C123 76 149 118 98 134L55 134Q5 114 42 60Z', p.grad(62, 80, 64, ...jade), ink, 3.5)
  oval(77, 59, 46, 12, shade(49, 72, ...brass), ink, 2.7)
  path('M35 55Q79 13 118 55Q76 71 35 55Z', shade(35, 62, ...sea), ink, 2.6)
  pair(77, () => {
    p.glare(18, 86 - 4 * pose, 1, 1.05, '#fce548')
    line('M8 104Q21 118 30 105Q36 98 28 97', ivory, 2.8)
  })
  p.leaf(76, 106, 21, 1.11, lime, ink)
  p.leaf(76, 108, 19, -1.1, lime, ink)
  blossom(p, 76, 111, 8)
  p.leaf(106, 111, 21, .6, lime, ink)
  p.leaf(106, 112, 23, -.5, lime, ink)
}

// 58. Scalloped paper fringe and twin spiral eyes over a snapping jaw.
function paperLion(p: Brush) {
  const { pair, move, oval, dot, path, line, shade, stage, wing, pose } = p
  if (stage) pair(76, () => {
    fire(p, 43, 59, 1.16, .19)
    if (stage === 2) arc(p, 'M48 50L68 62L61 70L70 86L59 107', '#ffcd48')
  })
  path('M29 70L23 102L13 126L40 120L36 143L70 136L88 149L114 126L140 135L124 89Z',
    shade(71, 148, ...lacquer), ink, 3.3)
  pair(73, () => {
    p.mitt(35, 128, 19, brass)
    oval(38, 48, 22, 20, shade(29, 69, ...lacquer), ink, 3)
    p.gem(43, 46, 10, brass)
  })
  oval(73, 69, 58, 46, shade(23, 117, ...brass), ink, 3.4)
  pair(73, () => {
    for (const [x, y] of [[10, 26], [28, 33], [47, 52], [51, 74], [43, 93]]) {
      dot(x, y, 12, shade(y - 12, y + 12, ...porcelain), ink, 2.4)
    }
    move(27, 62, .08 * wing, () => {
      dot(0, 0, 22, shade(-22, 22, ...lacquer), ink, 2.8)
      dot(0, 0, 16, ivory, ink, 2.5)
      dot(-2, 1, 12, dark, ink, 2)
      line('M3 5Q-6 8 -8 0Q-8 -6 -1 -6Q5 -5 1 0', '#71f5fc', 2.3)
      dot(-6, -6, 3.7, ivory)
    })
    path('M4 58Q7 30 49 42L38 35L54 34Q45 17 21 26Z', shade(24, 56, ...porcelain), ink, 2.3)
  })
  oval(73, 91 + 3 * pose, 34, 15 + 4 * pose, dark, ink, 3)
  for (const x of [53, 64, 75, 86]) p.box(x, 83, 11, 11, 3, ivory, ink, 1.7)
  oval(73, 79, 18, 9, shade(69, 89, ...lacquer), ink, 2.6)
  p.band('M100 92Q142 79 126 132', 3, '#ffd463')
  p.mitt(130, 130, 12, lacquer)
}

// 59. Graduated bronze bells hang from a carved crossbeam.
function chimes(p: Brush) {
  const { pair, box, move, path, line, shade, stage, wing, pose } = p
  pair(80, () => {
    if (stage) crystal(p, 46, 59, .24, 48, snow)
    if (stage === 2) crystal(p, 48, 128, .45, 45, ice)
    box(45, 35, 14, 103, 6, p.sweep(45, 0, 59, 0, ...wood), ink, 3)
    plate(p, 'M27 129H59L68 143H16Z', 129, 144, brass)
    line('M33 126L49 111M52 80V59', brass[1], 3)
  })
  plate(p, 'M11 23L33 31H127L149 23L142 45L99 50H61L18 45Z', 26, 50, sea)
  line('M20 34L35 40H125L141 34', brass[1], 3)
  for (const [x, s] of [[41, .74], [119, .74], [81, 1.03]]) {
    move(x, 46, x === 81 ? 0 : .085 * wing + pose * .06, () => {
      p.band('M0 0V26', 7, '#eaa442')
      p.dot(0, 69, 10, shade(60, 79, ...brass), ink, 2)
      path('M-19 33Q0 -1 19 33L22 56L30 69Q0 80 -30 69L-22 56Z', shade(17, 74, ...sea), ink, 3.5)
      line('M-24 65Q0 71 24 65M-19 55Q0 61 19 55M-14 32H14', '#ffdf79', 3.5)
      pair(0, () => p.glare(11, 43, 1, .64, '#a7faff'))
    }, s)
  }
  p.band('M141 127L122 74', 7, shade(75, 127, ...wood))
  stud(p, 140, 126, 6, brass)
}

// 60. The river magistrate carries brush and ledger above the tide.
function riverJudge(p: Brush) {
  const { pair, path, line, shade, box, move, stage, pose, wing } = p
  pair(81, () => {
    if (stage) {
      path('M25 128Q60 103 52 66Q76 77 68 98L72 96Q75 122 40 138Z', shade(66, 138, ...sea), ink, 3)
      line('M55 79Q70 93 51 112', ivory, 3)
    }
    if (stage === 2) p.gem(50, 59 + 4 * wing, 10, sea)
  })
  path('M58 63L102 63L134 91L123 118L134 143L82 134L24 144L47 99Z', shade(63, 142, ...midnight), ink, 3.6)
  pair(80, () => {
    plate(p, 'M0 106L18 66L33 77L13 107L30 131L14 127Z', 66, 134, sea)
    line('M4 103L23 76', brass[1], 2.7)
  })
  p.oval(80, 63, 34, 30, shade(33, 94, ...porcelain), ink, 3)
  pair(80, () => {
    p.glare(15, 58 - pose * 3, 1, .89, '#48ffe6')
    path('M2 68Q15 70 28 63Q30 76 9 82L2 78Z', shade(64, 82, ...midnight), ink, 2)
  })
  path('M70 78H91L86 104L76 114Z', shade(78, 112, ...midnight), ink, 2.7)
  box(51, 12, 60, 33, 8, shade(12, 45, ...midnight), ink, 3)
  p.band('M19 31L49 40H112L142 31', 10, shade(29, 45, ...brass))
  pair(80, () => stud(p, 60, 30, 8, sea))
  p.band('M19 121L49 29', 6, shade(30, 121, ...wood))
  p.mitt(28, 94 + pose * 4, 13, porcelain)
  move(110, 106, -.2, () => {
    box(-24, -22, 44, 44, 4, shade(-22, 22, ...lacquer), ink, 3)
    line('M-16 -17V17M10 -17V17', brass[1], 2)
  })
  p.mitt(131, 112, 12, porcelain)
  line('M11 143Q37 125 62 139T141 136', '#49dcd9', 5)
}

export const bodies = {
  inkCrane, kiln, panda, moonHare, thunderKoi,
  shadowPuppet, teaSpirit, paperLion, chimes, riverJudge,
} satisfies Partial<Record<keyof typeof rushExpansion, Illustration>>

type PartId = (typeof rushExpansion)[keyof typeof bodies]['phases'][number]['part']['id']

export const organs = {
  inkBeak(p) {
    plate(p, 'M-15 10L5 -12L14 -3L9 2Z', -11, 11, midnight, 2)
    p.line('M-11 8L9 -4', '#86efe5', 2)
    p.dot(-10, 12, 3, dark)
    stud(p, 6, -6, 3.5, lacquer)
  },
  riceWing(p) {
    for (let i = 0; i < 3; i++) p.move(-7, 9, .2 + i * .5, () => {
      plate(p, 'M-4 0L-4 -16L2 -23L5 -9L2 0Z', -22, 0, snow, 1.8)
      p.line('M0 0V-14', dark, 1.4)
    })
    p.gem(-6, 7, 5, lacquer)
  },
  craneSeal(p) {
    p.box(-13, -13, 26, 26, 4, p.shade(-13, 13, ...lacquer), ink, 2)
    p.box(-10, -10, 20, 20, 2, '', ivory, 1.6)
    p.line('M-6 -5H6V1H-6V6H5M0 -7V8', ivory, 2.3)
  },
  kilnDoor(p) {
    plate(p, 'M-14 12V-1Q0 -23 14 -1V12Z', -12, 12, iron, 2)
    p.path('M-11 9V-1Q0 -17 11 -1V9Z', p.shade(-9, 9, ...flame), ink, 1.6)
    p.line('M-5 -6V9M0 -8V9M5 -6V9', dark, 2.3)
    p.line('M-10 -4L-3 0M10 -4L3 0', ivory, 1.8)
  },
  glazePipe(p) {
    p.band('M-9 9Q4 10 5 -6', 10, p.shade(-8, 11, ...sea))
    p.oval(5, -7, 10, 6, dark, brass[1], 3)
    p.path('M3 -7Q12 -10 13 0L11 11Q4 14 6 3Z', p.shade(-8, 11, ...jade), ink, 1.5)
  },
  kilnCap(p) {
    p.box(-10, -7, 20, 20, 3, p.shade(-7, 13, ...porcelain), ink, 2)
    plate(p, 'M-15 -3L-9 -11H9L15 -3Z', -11, -3, sea, 2)
    p.line('M5 -9L-1 0L3 3L-4 12M3 3L9 1', cobalt[3], 2)
  },
  bambooRack(p) {
    for (const x of [-8, 0, 8]) p.box(x - 4, -14 + Math.abs(x) / 2, 8, 24, 3, p.sweep(x - 4, 0, x + 4, 0, ...lime), ink, 1.8)
    for (const y of [-6, 6]) p.box(-14, y, 28, 6, 2, p.shade(y, y + 6, ...iron), ink, 1.6)
    stud(p, 0, 3, 4)
  },
  bambooCup(p) {
    p.path('M-11 -9L11 -9L8 12H-8Z', p.sweep(-10, 0, 10, 0, ...lime), ink, 2)
    p.oval(0, -9, 12, 5, dark, ink, 2)
    p.oval(0, -8, 9, 3, brass[1])
    p.line('M-9 6H9', ivory, 2.3)
    p.leaf(0, 8, 16, .63, jade, ink)
  },
  pawCuff(p) {
    p.oval(0, 0, 14, 12, p.shade(-13, 11, ...iron), ink, 2)
    for (const x of [-8, 0, 8]) p.oval(x, -5 + Math.abs(x) / 4, 3, 4, dark)
    p.oval(0, 5, 6.5, 4.4, dark, ink, 1.4)
  },
  frostMortar(p) {
    plate(p, 'M-14 -5H14L7 9L11 13H-11L-7 9Z', -6, 13, jade, 2)
    p.oval(0, -6, 14, 6, p.shade(-11, -2, ...ice), ink, 2)
    p.star(0, -6, 8)
    p.line('M-8 6H8', ivory, 2)
  },
  jadePestle(p) {
    p.move(0, 0, .6, () => {
      p.band('M0 -13V13', 5, brass[1])
      p.box(-12, -11, 24, 12, 5, p.shade(-11, 1, ...jade), ink, 2)
      p.line('M-6 -10V0M6 -10V0', ivory, 2.3)
    })
  },
  moonRibbon(p) {
    p.pair(0, () => {
      p.path('M0 2Q14 -21 14 -4Q15 9 4 5L12 14L2 10Z', p.shade(-11, 13, ...rose), ink, 2)
      p.line('M3 0L10 -4', ivory, 1.6)
    })
    p.gem(0, 0, 6, ice)
  },
  carpWhisker(p) {
    p.band('M11 11C11 -8 -12 7 -9 -7Q-7 -15 2 -9', 4, '#ffc444')
    stud(p, 9, 8, 5, lacquer)
    p.star(2, -9, 6 + p.wing)
  },
  koiScale(p) {
    plate(p, 'M-13 -6Q0 -19 13 -6L10 5L0 14L-10 5Z', -12, 14, brass, 2)
    p.line('M-10 -1L0 8L10 -1', lacquer[2], 2.4)
    p.gem(0, -3, 6, jade)
  },
  thunderRoe(p) {
    radial(p, 3, () => stud(p, 0, -7, 8, flame))
    p.path('M2 -11L-7 2H-2L-4 11L7 -3H1Z', ivory, ink, 1.5)
  },
  silkRod(p) {
    p.line('M-11 -4V12M11 -4V12', dark, 2.5)
    p.pair(0, () => {
      p.band('M-11 -6L11 4', 3.3, '#d88339')
      stud(p, 11, -6, 4)
    })
    stud(p, 0, -1, 5.2, lacquer)
  },
  screenLamp(p) {
    p.oval(0, 0, 13, 12, p.grad(-2, -2, 16, ...flame), ink, 2)
    p.oval(0, 0, 7, 12, '', lacquer[3], 1.9)
    for (const y of [-13, 9]) p.box(-9, y, 18, 5, 1.5, brass[1], ink, 1.5)
    p.star(0, 0, 7 + 2 * p.pose)
  },
  paintedMask(p) {
    p.path('M-13 -12L0 -8L13 -12L10 5L0 14L-10 5Z', p.shade(-11, 14, ...porcelain), ink, 2)
    p.pair(0, () => {
      p.path('M0 -6L11 -10L6 4L0 1Z', lacquer[2], ink, 1.6)
      p.line('M2 -2L8 -5', ivory, 1.8)
    })
    p.line('M-3 6H3', ink, 2)
  },
  teaLid(p) {
    p.oval(0, 5, 14, 7, p.shade(-3, 12, ...jade), ink, 2)
    plate(p, 'M-13 3Q0 -17 13 3Z', -8, 4, porcelain, 2)
    stud(p, 0, -8, 5, sea)
    p.line('M-10 6Q0 11 10 6', ivory, 1.7)
  },
  teaSnout(p) {
    p.path('M13 2Q0 4 -4 -11L-14 -5Q-9 14 10 13Z', p.shade(-12, 14, ...jade), ink, 2)
    p.oval(-7, -8, 8, 4, dark, brass[1], 2, -.35)
    p.line('M-8 -1Q-3 9 8 9', ivory, 2)
  },
  teaBasket(p) {
    p.leaf(1, 3, 18, -.71, lime, ink)
    p.leaf(0, 3, 19, .56, jade, ink)
    plate(p, 'M-14 -1H14L9 13H-9Z', -1, 14, wood, 2)
    p.line('M-10 5H10M-6 0L-4 11M6 0L4 11', brass[1], 2)
  },
  lionBrow(p) {
    p.dot(0, 0, 14, p.shade(-14, 14, ...lacquer), ink, 2)
    radial(p, 8, () => p.dot(0, -11, 2.3, brass[1], ink, 1.1))
    lens(p, 8, sea)
    p.star(2, 2, 4)
  },
  jawBell(p) {
    stud(p, 0, -10, 5, lacquer)
    p.oval(0, 2, 13, 11, p.shade(-10, 13, ...brass), ink, 2)
    p.line('M-11 2H11M0 5V13', dark, 2)
    p.dot(0, 5, 3, dark)
  },
  silkBall(p) {
    lens(p, 14, lacquer)
    radial(p, 5, () => p.line('M0 -13Q-6 -8 0 0', brass[1], 2.5), p.wing * .25)
    blossom(p, 0, 0, 8, snow)
  },
  bassBell(p) {
    stud(p, 0, 9, 5.5, sea)
    plate(p, 'M-13 9L-9 -6Q0 -20 9 -6L13 9Z', -13, 11, brass, 2)
    p.line('M-10 4H10M-7 -5L0 0L7 -5', sea[3], 2)
  },
  bellBeam(p) {
    p.box(-14, -9, 28, 18, 3, p.shade(-9, 9, ...wood), ink, 2)
    for (const x of [-8, 8]) p.box(x - 3, -12, 6, 24, 2, p.shade(-12, 12, ...brass), ink, 1.6)
    p.gem(0, 0, 7, ice)
  },
  malachiteMace(p) {
    p.band('M-6 -6L10 11', 5, '#92502c')
    p.oval(-3, -3, 13, 9, p.shade(-14, 5, ...sea), ink, 2, -.69)
    p.line('M-10 -6L1 5M-4 -11L7 0', ivory, 1.8)
  },
  verdictBrush(p) {
    p.band('M9 -11L-3 3', 5, '#f6b54d')
    p.path('M1 6Q-2 13 -14 14L-10 2L-6 -2Z', p.shade(-2, 13, ...lacquer), ink, 2)
    p.line('M-6 -3L2 5', midnight[2], 4)
  },
  ferryBook(p) {
    p.pair(0, () => {
      p.path('M0 -8L13 -12V9L0 12Z', p.shade(-11, 12, ...porcelain), ink, 2)
      p.line('M4 -4L10 -6M4 0L10 -2M4 4L9 3', lacquer[3], 1.5)
    })
    p.line('M0 -8V11', sea[2], 3)
  },
  tideSeal(p) {
    p.box(-13, -1, 26, 14, 3, p.shade(-1, 13, ...brass), ink, 2)
    plate(p, 'M-9 0L-5 -11L1 -13L9 -8L6 0Z', -13, 1, jade, 2)
    p.line('M-9 6Q-4 2 0 6T10 6', cobalt[3], 2)
  },
} satisfies Record<PartId, Illustration>

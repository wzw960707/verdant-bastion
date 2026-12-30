import type { BossPartId } from '../../../game/bosses'
import { type Brush, type Illustration, ink, brass, midnight, snow, porcelain, sea, lacquer } from '../../festival/brush'
import { flame, ice, violet, jade } from '../../paint'
import { ivory, dark, rust, iron, cobalt, abyss, bark, rose, fire, crystal, radial, arc, plate, stud, lens } from '../primitives'

// 21. The translucent forewings pivot at the wax cells. A second pair
// unfolds below them before the queen grows a pair of venom lances.
function hive(p: Brush) {
  const { move, pair, path, shade, grad, line, oval, wing, pose, stage } = p
  pair(80, () => {
    if (stage) move(22, 85, -.08 * wing, () => {
      path('M0 2Q35 -16 48 19Q53 42 23 35Q8 29 0 2Z', shade(0, 37, ...sea), ink, 3)
      line('M3 4L41 27M26 17L34 12M22 15L21 26', '#e4fffc', 2)
    })
    move(42, 52, .09 * wing - .09 * pose, () => {
      path('M-21 28C-25 8 -12 -27 12 -32C40 -38 33 8 13 20L-9 31Z',
        grad(8, -21, 49, '#ffffdd', '#a4ffff', '#789add', '#464182'), ink, 3.4)
      line('M-16 24L3 3L10 -16L21 -26M10 -16L1 -21M4 1L20 -1L26 -8M20 -1L18 8', '#4575a9', 2)
      line('M-6 -14Q14 -37 21 -22M21 4L14 14', ivory, 2.8)
    })
    p.band('M13 92L40 110L50 130', 7, shade(93, 130, ...midnight))
    p.boot(46, 132, brass, -.16)
  })
  path('M80 151L68 128H92Z', shade(126, 150, ...iron), ink, 2.5)
  oval(80, 106, 33, 36, grad(65, 89, 53, ...brass), ink, 3.5)
  p.clip('M80 70A33 36 0 1 1 79.99 70Z', () => {
    for (const y of [94, 117]) move(80, y, 0, () => {
      path('M-36 -10Q-3 8 36 -10V2Q-1 22 -36 2Z', shade(-8, 12, ...midnight), ink, 2)
    })
  })
  pair(80, () => {
    if (stage === 2) {
      path('M38 89L69 67L63 85L48 96Z', shade(67, 94, ...brass), ink, 2.7)
      line('M46 86L63 75', ivory, 2)
      p.gem(58, 91, 5, rose)
    }
    oval(38, 85, 14, 11, shade(74, 97, ...midnight), ink, 2.8, -.64)
    p.mitt(44, 87, 10, brass, .36)
    p.band('M18 44Q21 20 34 15', 3, '#bc6d42')
    stud(p, 34, 15, 5)
  })
  move(80, 59 + pose * 2, wing * .035, () => {
    oval(0, 0, 35, 32, grad(-11, -21, 53, ...midnight), ink, 3.4)
    path('M0 -9Q28 -30 30 1Q28 23 0 25Q-29 23 -30 1Q-27 -30 0 -9Z',
      shade(-13, 24, ...brass), ink, 2.3)
    pair(0, () => {
      p.eye(14, 2, '#7a3172', 1.09)
      line('M5 -5L19 -11L24 -10', ink, 2.8)
      oval(19, 12, 5, 2, '#ec585b')
      path('M0 15L10 12L5 22Z', shade(12, 21, ...porcelain), ink, 1.8)
    })
    plate(p, 'M-20 -19L-22 -40L-9 -33L0 -49L9 -33L22 -40L20 -19L0 -12Z', -48, -12, brass, 2.7)
    p.gem(0, -28, 8, stage === 2 ? rose : jade)
  })
}

// 22. Squared iron heel at left, drawn-out horn at right. A stream of
// molten metal runs from the crucible through the grooves in the die.
function forge(p: Brush) {
  const { pair, path, shade, line, move, box, stage, pose, wing } = p
  pair(80, () => {
    move(46, 60, .23, () => {
      if (stage) fire(p, 0, -19, .79 + wing * .06)
      box(-10, -25, 20, 36, 3, shade(-25, 10, ...rust), ink, 2.8)
      for (const y of [-20, -10]) box(-12, y, 24, 6, 2, shade(y, y + 6, ...iron), ink, 1.9)
    })
    if (stage === 2) fire(p, 53, 118, .93, .12)
    p.band('M25 79L45 86L48 110', 16, shade(76, 110, ...iron))
    for (const y of [84, 93, 102]) p.oval(46, y, 13, 5.4, shade(y - 6, y + 5, ...rust), ink, 2.1)
  })
  plate(p, 'M33 54H125L106 81L101 103Q102 119 138 124L142 144H17L22 125Q58 118 56 101L52 83Z', 56, 144, iron, 3.6)
  path('M33 128L61 113H99L126 128V139H33Z', shade(115, 139, ...midnight), ink, 2.8)
  for (const x of [49, 62, 75, 88, 101]) move(x, 130, .4, () => {
    p.band('M0 -5V5', 4, stage ? '#ff8734' : '#bb4a38')
  })
  plate(p, 'M12 39H111L151 37Q145 65 110 70H36L12 61Z', 38, 71, iron, 3.5)
  line('M18 46H119L142 43M17 54L40 60H73', ivory, 2.1)
  for (const x of [29, 43, 57]) stud(p, x, 53)
  fire(p, 82, 42, .8)
  if (stage === 2) {
    pair(80, () => {
      arc(p, 'M5 45L21 53L16 66L26 77L18 106L30 117', '#ff5d14', 5)
      p.spark(26, 115, 7, '#ff992c')
    })
  }
  move(79, 87 + 2 * pose, 0, () => {
    plate(p, 'M-34 -27L1 -19L34 -27L29 5L19 25L0 32L-22 23L-30 6Z', -25, 30, rust)
    path('M-27 -14L0 -7L28 -14L23 3L0 14L-22 3Z', dark, ink, 2)
    pair(0, () => {
      p.glare(13, -3, 1, .9, stage ? '#ffcf29' : '#ff5825')
      line('M4 15L15 11L11 20', '#ffda77', 2.4)
    })
    p.gem(0, 20, 6, flame)
  })
  p.band('M107 113L126 63', 6, '#df8535')
  p.mitt(114, 101, 10, iron)
}

// 23. Countershaded belly, orange ear patches and a pair of silver runners.
function penguin(p: Brush) {
  const { pair, move, path, shade, grad, line, oval, wing, pose, stage } = p
  pair(80, () => {
    if (stage) {
      path('M25 98Q27 50 55 29L50 54L67 44L49 103Z', shade(29, 100, ...jade), ink, 2.8)
      line('M34 86L49 49L45 69L60 55', ivory, 2)
    }
    if (stage === 2) {
      crystal(p, 42, 136, .56, 47)
      crystal(p, 41, 133, .11, 42, violet)
    }
    move(29, 128, -.07, () => {
      path('M-13 6H26Q36 6 34 -2Q43 14 23 15H-14Z', shade(4, 15, ...snow), ink, 2.5)
      path('M-18 2L-10 -15L6 -13L27 2L17 7H-12Z', shade(-14, 7, ...brass), ink, 2.6)
      line('M6 -6L12 1M14 -3L19 1', '#ba5426', 2)
    })
    move(27, 72, -.21 * pose + .09 * wing, () => {
      path('M-12 5Q2 -26 25 1Q40 21 35 44Q18 43 -12 5Z', shade(-8, 45, ...cobalt), ink, 3.2)
      path('M5 16L11 2Q20 21 32 30L34 41Z', shade(8, 41, ...snow), ink, 1.9)
    })
  })
  path('M47 54Q47 17 80 18Q115 17 114 57C133 102 124 136 81 138C35 137 27 102 47 54Z',
    grad(61, 33, 97, ...cobalt, dark), ink, 3.6)
  oval(80, 101, 32, 32, grad(72, 89, 49, ...snow), ink, 2.3)
  pair(80, () => {
    path('M1 74L29 63L35 80L15 84L22 105L2 92Z', shade(64, 105, ...(stage ? jade : violet)), ink, 2.5)
    line('M11 78L27 72M12 87L17 98', ivory, 2)
    p.gem(33, 58, 9, flame)
    if (stage === 2) crystal(p, 16, 37, .46, 29)
  })
  move(80, 53 + pose * 2, wing * .04, () => {
    path('M0 -6C-24 -40 -46 14 -12 18L0 22L12 18C46 14 24 -40 0 -6Z', shade(-14, 24, ...snow), ink, 2.6)
    pair(0, () => {
      p.eye(14, -1, '#1a77ab', .92)
      line('M4 -8L22 -13', ink, 2.9)
      oval(20, 8, 5, 2.5, '#fe9c87')
    })
    path('M-12 8L0 2L12 8L0 17Z', shade(2, 17, ...brass), ink, 2)
    line('M-10 8L0 10L10 8', '#9d4538', 1.6)
  })
  p.star(80, 108, 12, '#78b5dc')
  p.star(80, 108, 7, ivory)
}

// 24. A painted swallow kite with a split tail and a visible bamboo frame.
function kite(p: Brush) {
  const { pair, move, path, shade, line, wash, wing, pose, stage } = p
  pair(80, () => {
    move(21, 79, .065 * wing, () => {
      path('M-16 7Q15 5 26 32Q28 44 42 56L24 52L17 64Q8 48 9 34L-10 31Z',
        shade(8, 61, ...lacquer), ink, 3)
      line('M-5 18Q16 19 18 33L23 45L26 39L33 50', '#ffdb51', 3)
    })
    if (stage) arc(p, 'M17 37L46 12L42 34L66 22L54 58', '#ffc114', 5)
    if (stage === 2) {
      arc(p, 'M38 81L69 86L56 98L69 113L49 111L52 129', '#45dcff', 4.5)
      p.spark(56, 98, 7, '#84ffff')
    }
    move(0, 51, .025 * wing, () => {
      path('M0 -40L26 -20L70 0L52 26L23 38L32 45L0 95Z',
        shade(-40, 91, ...brass), ink, 3.6)
      path('M1 -32L24 -14L60 2L33 19L0 31Z', shade(-32, 32, ...lacquer), ink, 2.4)
      path('M2 39L22 47L0 81Z', shade(40, 81, ...sea), ink, 2.2)
      wash('M2 -29L56 2L2 4Z', '#fff3996e')
      line('M3 -2L18 -9L37 1L26 6L22 2L30 1M40 17L49 14', ivory, 2.5)
      p.band('M0 30L67 1', 3, '#e6ad49')
    })
    line('M47 67L1 104', '#ffe5a1', 2)
  })
  p.band('M80 13V141', 3.2, '#ffc241')
  move(80, 61 + pose * 2, 0, () => {
    path('M-29 -19L0 -9L29 -19L23 1L0 24L-23 1Z', shade(-17, 24, ...sea), ink, 3)
    pair(0, () => {
      p.glare(13, -3, 1, .9, stage ? '#5eefff' : '#ffc729')
      line('M10 8L19 4', ivory, 2)
    })
    path('M-7 6L0 1L7 6L0 20Z', shade(1, 20, ...brass), ink, 2.2)
  })
  p.gem(80, 31, 7, cobalt)
}

// 25. The unbroken eye peers through one fixed monocle. The other lens
// is a target. The bit's spiral runs down past the breakable drive head.
function drill(p: Brush) {
  const { pair, move, path, shade, grad, line, oval, dot, wing, pose, stage } = p
  pair(80, () => {
    if (stage) crystal(p, 38, 106, .57, 56, rust)
    if (stage === 2) {
      crystal(p, 43, 83, .32, 53, brass)
      p.spark(54, 43, 8, '#ffb932')
    }
    p.boot(34, 135, bark, -.05 * wing)
    oval(29, 45, 15, 17, shade(28, 62, ...bark), ink, 3)
    oval(31, 45, 9, 11, shade(33, 56, ...rose), ink, 2)
  })
  oval(80, 99, 46, 44, grad(66, 79, 69, ...bark), ink, 3.5)
  path('M39 63Q36 20 79 22Q123 18 121 65L107 85L81 92L48 83Z', shade(21, 92, ...bark), ink, 3.4)
  plate(p, 'M43 41Q46 10 80 10Q114 10 117 41L124 48H36Z', 10, 48, brass)
  plate(p, 'M71 11H89L95 39H65Z', 10, 39, rust, 2.1)
  stud(p, 80, 25, 10, iron)
  p.dot(80, 25, 6, grad(78, 23, 9, ivory, '#fffd75', '#f78429'), ink, 1.8)
  if (stage) p.spark(80, 25, 11, '#fff173')
  p.band('M43 50H117', 7, '#402d47')
  dot(100, 49, 14, shade(35, 63, ...rust), ink, 2.6)
  dot(100, 49, 10, grad(96, 44, 14, ...sea), ink, 1.9)
  p.eye(100, 50, '#20789e', .79)
  line('M91 49L99 41M101 58L109 49', '#ffffffc4', 2.1)
  move(80, 70 + pose * 2, 0, () => {
    oval(0, 3, 24, 13, shade(-9, 18, ...porcelain), ink, 2.7)
    pair(0, () => {
      p.box(0, 5, 7, 11, 2, ivory, ink, 1.7)
      line('M14 2L30 -2M15 6L29 9', '#fcd794', 1.9)
    })
    oval(0, -2, 12, 8, grad(-4, -6, 16, ...rose), ink, 2.6)
  })
  pair(80, () => {
    move(43, 102, .05 * wing, () => {
      oval(0, -5, 21, 21, shade(-26, 16, ...rust), ink, 3.3)
      for (const x of [-11, 0, 11]) move(x, 5, -.18 + x * .024, () => {
        path('M-7 -6Q2 -12 7 -5L6 6L-2 23L-7 6Z', shade(-8, 21, ...iron), ink, 2.3)
        line('M-3 -2L-3 8', ivory, 2)
      })
    })
  })
  plate(p, 'M53 99L80 86L107 99L80 149Z', 89, 149, iron)
  line('M60 111L104 102M66 122L97 115M72 133L90 128', ink, 3)
  line('M63 114L100 106M70 125L93 120M75 136L87 132', ivory, 1.8)
}

// 26. The gate opens in steps, revealing a creature reaching through it.
function portal(p: Brush) {
  const { pair, path, shade, line, grad, move, dot, oval, stage, wing, pose } = p
  path('M23 137V69Q29 20 80 12Q132 19 137 69V137Z', shade(12, 137, ...abyss), ink, 3.8)
  path('M39 130V70Q40 34 80 26Q121 34 121 70V130Z', grad(80, 76, 53, '#fc93f9', '#6236ae', dark), ink, 3)
  move(80, 82, .13 * wing, () => {
    radial(p, 5, () => {
      line('M-3 -11Q17 -20 9 -36', '#bdbaff', 2.7)
      dot(9, -36, 2.2, ivory)
    })
  })
  pair(80, () => {
    if (stage) crystal(p, 50, 60, .34, 46, violet)
    if (stage === 2) crystal(p, 55, 98, .41, 39, jade)
    plate(p, 'M34 120V61L18 41L33 30L53 49L59 62V126Z', 30, 125, midnight)
    path('M30 45L47 55L64 51L58 68L44 72L31 60Z', shade(46, 70, ...brass), ink, 2.3)
    line('M51 74V106L45 113L40 100V81', '#bc88ff', 2.5)
    p.gem(46, 85, 7, sea)
    move(0, 0, 0, () => {
      path('M0 44L33 64V119H0Z', shade(44, 120, ...abyss), ink, 2.6)
      line('M6 57V107L23 99L25 68Z', '#c88cf9', 2)
    }, 1 - stage * .35, 1)
  })
  move(80, 76 + pose * 3, wing * .06, () => {
    path('M-30 0Q0 -35 30 0Q0 35 -30 0Z', shade(-15, 16, ...porcelain), ink, 3)
    dot(0, 0, 15, grad(-5, -6, 21, ...(stage === 2 ? jade : rose)), ink, 2.4)
    oval(0, 0, 4 + pose, 13, ink)
    dot(-5, -5, 3.5, ivory)
    line('M-31 -7L-20 -5M31 -7L20 -5', ink, 3)
  })
  plate(p, 'M25 111L80 115L135 111L150 145H10Z', 112, 146, midnight, 3.6)
  line('M25 120L80 124L135 120M21 136H139', '#be9eff', 2.6)
  if (stage === 2) pair(80, () => {
    for (const x of [14, 23, 32]) move(x, 108, x * .012, () => {
      path('M-6 0Q-7 -17 2 -17L6 -6L-1 10Z', shade(-17, 9, ...sea), ink, 2.3)
    })
  })
}

export const bodies = { hive, forge, penguin, kite, drill, portal }

export const organs = {
  royalCell(p) {
    plate(p, 'M0 -15L13 -8V8L0 15L-13 8V-8Z', -15, 15, brass, 2)
    p.path('M0 -10L9 -5V5L0 10L-9 5V-5Z', p.shade(-10, 10, ...bark), ink, 1.7)
    p.path('M-7 -4L-3 0L0 -6L3 0L7 -4L5 4H-5Z', p.shade(-6, 5, ...brass), '#a45b26', 1.2)
    p.line('M-4 6H4', ivory, 1.6)
  },
  waxComb(p) {
    p.oval(0, 0, 15, 11, p.shade(-11, 11, ...ice), ink, 2.1, .68)
    for (const [x, y] of [[-6, -5], [5, -4], [0, 5]]) p.move(x, y, 0, () => {
      p.path('M0 -6L5 -3V3L0 6L-5 3V-3Z', p.shade(-6, 6, ...brass), ink, 1.6)
      p.line('M-3 0V-2L0 -4L3 -2', ivory, 1.4)
    })
  },
  beeNeedle(p) {
    lens(p, 12, midnight)
    p.path('M-13 6L-8 -6L-5 -3L13 -12L5 5L2 1L-6 13Z', p.shade(-11, 12, ...brass), ink, 1.9)
    p.line('M-6 6L9 -8M-7 1L-2 6', ivory, 1.8)
    p.path('M10 2Q18 12 10 12Q3 12 10 2Z', p.shade(2, 12, ...jade), ink, 1.3)
  },
  bellows(p) {
    p.path('M-9 -12L14 0L-9 13L-13 5L-9 0L-13 -5Z', p.shade(-11, 11, ...lacquer), ink, 2)
    p.line('M-9 -5L5 0L-9 5M-8 0H0', '#ffaf39', 1.8)
    p.band('M-12 -11L7 -3H13V3H7L-12 11', 3, '#ffce73')
    stud(p, 6, 0, 3.4, iron)
  },
  crucible(p) {
    p.path('M-13 -6H13L9 9L0 14L-10 9Z', p.shade(-6, 14, ...iron), ink, 2)
    p.oval(0, -6, 14, 6, p.shade(-11, 0, ...flame), ink, 2)
    p.path('M-9 -5L-6 6L-3 -1L2 0L5 10L8 -6Z', p.shade(-6, 9, ...brass), '#bd4220', 1.4)
    p.line('M-9 -6L-5 -8H6', ivory, 2)
  },
  mallet(p) {
    lens(p, 13, rust)
    p.move(0, 0, .68, () => {
      p.band('M0 -2V14', 4, '#ffc359')
      plate(p, 'M-13 -10L-9 -12H10L13 -10V0L9 3H-10L-13 0Z', -12, 3, iron, 2)
      p.line('M-8 -10V1M8 -10V1', ink, 2)
      stud(p, 0, -5, 4)
    })
  },
  iceSkate(p) {
    p.path('M-10 -12H2L4 -5L13 -1V5H-11Z', p.shade(-12, 5, ...sea), ink, 2)
    p.line('M-4 -9H1M-3 -5H4M-6 6V10M6 6V10', ivory, 2)
    p.band('M-12 10H9L14 7', 2.8, '#baf7ff')
  },
  bowTie(p) {
    p.pair(0, () => {
      p.path('M1 -4L13 -12L15 1L12 11L0 5Z', p.shade(-11, 11, ...jade), ink, 2.1)
      p.line('M5 0L11 -4M6 1L10 4', '#265c8c', 1.7)
    })
    p.gem(0, 0, 6.6, violet)
  },
  iceCrown(p) {
    p.path('M-11 8L-15 -9L-6 -4L0 -15L6 -4L15 -9L11 8L0 13Z',
      p.shade(-13, 12, ...ice, '#5348b4'), ink, 2.1)
    p.wash('M-12 -5L-6 6L-4 -2L0 -11L0 8L9 1L12 -6L5 -2L0 -11Z', '#ffffffb8')
    p.band('M-11 6L0 10L11 6', 2.7, '#ffd054')
    p.gem(0, 3, 5, rose)
  },
  spool(p) {
    p.move(0, 0, -.52, () => {
      p.box(-9, -10, 18, 20, 3, p.shade(-9, 9, ...lacquer), ink, 2)
      for (const y of [-5, 0, 5]) p.move(0, y, 0, () => p.line('M-8 2L8 -2', '#fff192', 2.4))
      for (const y of [-10, 10]) p.box(-11, y - 2.5, 22, 5, 2, p.shade(y - 3, y + 3, ...brass), ink, 1.6)
    })
    p.line('M3 -5Q17 -2 12 9', ivory, 2)
  },
  sail(p) {
    p.path('M-13 7L-2 -15Q13 -10 14 9L2 6Z', p.shade(-13, 9, ...snow), ink, 2)
    p.wash('M-2 -14L1 5L-12 6Z', '#dc4443')
    p.band('M-2 -12L2 11M-11 12H13', 2.4, '#ffb23c')
    p.line('M4 -6L8 1', '#dd4635', 2.4)
  },
  streamer(p) {
    lens(p, 12, cobalt)
    p.path('M-14 -6L8 -14L6 -3L14 -7L10 10L6 6L1 14L3 2L-8 7L-4 -4L-12 1Z',
      p.shade(-12, 11, ...lacquer), ink, 1.9)
    p.line('M-10 -4L2 -9L-2 2L9 -2L7 4', '#ffec75', 2.2)
  },
  auger(p) {
    p.oval(0, -6, 14, 7, p.shade(-13, 1, ...rust), ink, 2)
    plate(p, 'M-12 -7Q0 -13 12 -7L0 15Z', -10, 14, iron, 2)
    p.line('M-9 -1L10 -5M-6 5L7 1M-3 10L3 8', ink, 2)
    p.line('M-8 1L8 -2M-4 7L5 4', ivory, 1.5)
  },
  goggles(p) {
    lens(p, 15, rust)
    p.dot(0, 0, 11, p.sweep(-8, -9, 9, 7, ...sea, dark), ink, 2)
    p.oval(1, 1, 4, 7, dark)
    p.line('M-8 1L1 -8M-6 6L7 -6', '#e5ffffc4', 2.1)
    p.dot(-3, -4, 2, ivory)
  },
  shovel(p) {
    p.oval(0, -4, 13, 9, p.shade(-13, 4, ...rust), ink, 2)
    for (const x of [-8, 0, 8]) p.move(x, 1, -x * .028, () => {
      plate(p, 'M-4 -6H4L5 4L0 13L-4 5Z', -6, 13, iron, 1.7)
      p.line('M-1 -3V5', ivory, 1.4)
    })
  },
  keystone(p) {
    plate(p, 'M-15 -9L0 -15L15 -9L8 12L0 15L-8 12Z', -14, 14, brass, 2)
    p.path('M-10 -7L0 -10L10 -7L5 9H-5Z', p.shade(-10, 9, ...abyss), ink, 1.7)
    p.line('M-6 -4L0 -7L6 -4L0 1V7', '#affbff', 2.3)
  },
  doorKnocker(p) {
    p.oval(0, 3, 11, 10, dark, ink, 7)
    p.oval(0, 3, 11, 10, '', p.shade(-7, 14, ...brass), 3.8)
    p.path('M-11 -13L0 -9L11 -13L7 -3L0 3L-7 -3Z', p.shade(-12, 3, ...brass), ink, 1.9)
    p.gem(0, -5, 4.5, rose)
    p.line('M-7 9L-3 12', ivory, 1.8)
  },
  threshold(p) {
    p.path('M-14 -2L-9 -11H10L14 -2V10H-14Z', p.shade(-11, 10, ...iron), ink, 2.3)
    p.path('M-12 -2H12V7H-12Z', p.shade(-2, 7, ...abyss), ink, 1.4)
    arc(p, 'M4 -12L-2 -3L2 0L-4 12', '#44e9ff', 3)
  },
} satisfies Partial<Record<BossPartId, Illustration>>

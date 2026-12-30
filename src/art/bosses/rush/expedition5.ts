import type { BossPartId } from '../../../game/bosses'
import { type Brush, type Illustration, ink, brass, midnight, porcelain, lacquer, sea, snow } from '../../festival/brush'
import { flame, ice, jade, lime, violet, wood } from '../../paint'
import { ivory, dark, rust, iron, cobalt, abyss, rose, lens, stud, plate, radial, arc, fire, crystal, blossom } from '../primitives'

// 45. The shell rolls around its crystal hub as the head retracts.
// The near eye stays at the tip of its stalk, above the moving cheek.
function snail(p: Brush) {
  const { move, path, line, band, shade, grad, oval, dot, leaf, wing, pose, stage } = p
  path('M9 138Q10 128 46 128L119 123Q154 125 151 136Q135 141 124 141Q119 151 96 145L56 148Q32 142 9 138Z',
    shade(126, 148, ...(stage === 2 ? lime : sea)), ink, 2.6)
  if (stage === 2) {
    for (const [x, y, r] of [[21, 30, 6], [38, 19, 4], [141, 107, 7], [150, 92, 4]]) {
      dot(x, y - wing * 3, r, grad(x - 2, y - 3, r * 1.4, ...lime), ink, 1.7)
      dot(x - 1, y - 2 - wing * 3, r * .34, ivory)
    }
    line('M17 135Q37 145 49 141M96 141Q116 147 121 136L141 135', ivory, 2.4)
  }
  if (stage) {
    for (const [x, y, a, h] of [[67, 54, -.78, 34], [115, 47, .58, 38], [129, 64, .92, 26]]) {
      crystal(p, x, y, a, h, jade)
    }
    band('M65 66C33 46 51 15 73 27Q84 41 69 42', 4.5, '#73d641')
    leaf(51, 33, 22, -.52, lime, ink)
    blossom(p, 58, 30, 10)
  }
  move(97, 73, .042 * wing + .13 * pose, () => {
    dot(0, 0, 48, grad(-14, -27, 81, ...sea), ink, 3.6)
    radial(p, 12, i => {
      path('M-11 -37L-4 -46L10 -45L14 -36L3 -29Z', shade(-45, -28, ...(i % 3 ? sea : jade)), ink, 1.9)
      p.wash('M-9 -37L-4 -44L7 -44L-2 -38L2 -31Z', '#fffff69e')
    })
    dot(0, 0, 35, grad(-10, -16, 54, ...sea, dark), ink, 2.8)
    const spiral = 'M-36 7C-35 46 29 47 29 1C29 -32 -21 -32 -21 -1Q-20 16 -4 16L3 10'
    band(spiral, 7, shade(-26, 33, ...brass))
    line(spiral, '#fff8babd', 2)
    line('M-29 -10Q-26 -23 -12 -27M13 26Q19 24 22 16', ivory, 2.6)
    p.star(21, -20, 8)
  })
  plate(p, 'M72 23L86 29L96 8L107 29L122 21L113 42Q96 36 79 42Z', 10, 41, brass, 2.6)
  p.gem(96, 28, 8, rose)
  band('M132 55C155 86 121 125 92 110Q83 101 94 96', 4, '#76d846')
  leaf(136, 88, 21, .57, lime, ink)
  leaf(123, 103, 23, 1.37, lime, ink)
  blossom(p, 135, 89, 9, porcelain)
  move(31, 99, -.085 * wing + .14 * pose, () => {
    band('M0 0L-9 -28', 8, '#75d4ac')
    oval(-10, -34, 11, 12, shade(-46, -22, ...porcelain), ink, 2.7)
    p.eye(-12, -34, '#087b84', .86, -1)
  })
  band('M43 99Q35 84 35 61', 12, shade(61, 96, ...sea))
  line('M32 74L35 86', ivory, 2.3)
  path('M22 107Q28 79 52 94Q77 120 107 113L146 110Q152 117 139 126Q122 139 80 136Q33 140 19 124Z',
    shade(93, 137, ...sea), ink, 3.4)
  path('M18 115Q40 126 59 117Q78 129 102 124Q126 129 144 120Q136 139 79 137Q35 142 18 128Z',
    shade(119, 141, ...porcelain), ink, 2.4)
  for (const x of [81, 94, 107, 120]) oval(x, 119, 4.5, 2.5, '#e6ff92', ink, 1.2, -.16)
  move(36 + 5 * pose, 106 + 2 * wing, .05 * pose, () => {
    path('M-22 6Q-27 -10 -10 -17Q9 -24 22 -4L27 9Q12 21 -7 16Q-19 15 -22 6Z',
      grad(-7, -11, 37, ...sea), ink, 3)
    oval(8, 1, 6, 3, '#ff908e', '', 0, -.3)
    line('M-20 4Q-11 13 -2 4M-17 -3L-14 -4', ink, 2.6)
    path('M-12 8L-5 6L-7 13Z', ivory, ink, 1.5)
  })
}

const ghost = ['#ffffcc', '#91ff9f', '#0adba8', '#156d90']

// 46. Paper ribs diffuse the light from the wick. The metal cap, bail
// and foot stay level while the cords and spirit flames sway independently.
function lantern(p: Brush) {
  const { pair, move, path, line, band, shade, grad, oval, wing, pose, stage } = p
  band('M58 35C48 3 112 3 102 35', 5.5, shade(10, 35, ...brass))
  pair(80, side => {
    if (stage) move(58, 93 + side * wing * 4, -.17 * pose, () => {
      path('M-10 17Q-18 5 -6 -8Q6 -17 4 -32Q18 -27 10 -9L16 -13Q18 8 6 12Q-4 16 2 27Z',
        shade(-26, 21, ...ghost), ink, 2.8)
      oval(0, 0, 8, 9, ivory)
      line('M-5 -1L-3 2M4 -2L3 1', ink, 2.5)
    })
    if (stage === 2) {
      path('M23 46C46 21 52 49 65 12Q75 37 50 50L64 47Q55 65 31 62Z',
        shade(14, 63, ...ghost), ink, 2.8)
      line('M40 44Q55 42 61 32', ivory, 2.5)
      p.spark(57, 130 + wing * 4, 7, '#73ff99')
    }
    move(22, 110, .17 * side * wing + .15 * pose, () => {
      band('M0 0Q-1 19 20 23', 3, '#ef5351')
      plate(p, 'M12 24Q18 20 16 15L22 13L29 21L29 28L31 30L13 34Z', 14, 34, brass, 2.1)
      oval(22, 32, 9, 3, dark, ink, 1.6, -.21)
      stud(p, 23, 33, 3.6)
    })
  })
  const paper = 'M46 40H114Q139 72 111 108L81 117L49 108Q21 76 46 40Z'
  path(paper, grad(75, 74, 58, ...ghost), ink, 3.8)
  p.clip(paper, () => {
    for (const y of [51, 65, 79, 93]) move(80, y, 0, () => {
      line('M-48 -6Q-1 7 48 -6', '#18435d70', 2.1)
    })
    pair(80, () => {
      line('M21 38Q34 76 20 109M32 40Q52 72 30 109', '#165273', 3.6)
      line('M19 42Q31 76 18 104', '#fff9babd', 2.3)
    })
  })
  move(80, 62 + pose * 3, .045 * wing, () => {
    pair(0, () => {
      path('M3 0Q16 0 25 -10Q27 9 11 10Z', dark, ink, 2.1)
      oval(15, 3, 2.5, 4.6, stage === 2 ? '#ff684d' : ivory, '', 0, .35)
      line('M4 -5L15 -9M24 15L29 11', ink, 2.6)
    })
  })
  oval(80, 87, 21, 16, grad(80, 90, 20, '#0a947f', dark), ink, 2.7)
  plate(p, 'M39 98Q80 110 121 98L113 115L80 122L47 115Z', 98, 121, midnight)
  line('M46 106Q80 116 114 106', '#ffc557', 3.3)
  for (const x of [56, 80, 104]) stud(p, x, x === 80 ? 115 : 110, 4)
  move(79, 118, wing * .18, () => {
    path('M-5 0L-11 30L-3 27L0 35L4 27L11 30L5 0Z', shade(0, 33, ...lacquer), ink, 2.3)
    line('M-4 21L-6 27M0 22V29M4 21L6 26', '#ffcb76', 1.6)
  })
  plate(p, 'M24 35Q46 39 62 24H98Q114 39 136 35L120 50Q80 45 40 50Z', 24, 50, midnight, 3.3)
  line('M32 40Q46 42 67 29M128 40Q114 42 93 29M40 46Q80 40 120 46', '#ffcb5b', 2.6)
  p.box(63, 21, 34, 10, 4, shade(21, 31, ...brass), ink, 2.3)
  p.gem(80, 37, 8.4, jade)
  pair(80, () => {
    band('M41 43L38 64', 2.8, '#f95451')
    stud(p, 42, 43, 4.5)
  })
  move(42, 61, wing * .12, () => {
    band('M0 2V17', 3, '#ff4036')
    for (const y of [2, 17]) {
      p.dot(0, y, 8, shade(y - 8, y + 8, ...brass), ink, 2)
      p.box(-3, y - 3, 6, 6, 1, dark)
    }
  })
}

// 47. The captain leans over the gunwale. Rigging, a torn sail and the
// high cuff frame the three targets on the hat, arm and near gun port.
function pirate(p: Brush) {
  const { move, pair, path, line, band, shade, grad, oval, wing, pose, stage } = p
  if (stage) {
    band('M30 113L16 20M8 34L68 14', 5, shade(15, 108, ...wood))
    move(19, 31, .055 * wing, () => {
      const sail = 'M0 0L47 -14L38 64L17 75L19 62L9 67L5 59L-11 66Q7 33 0 0Z'
      path(sail, shade(0, 68, ...porcelain), ink, 2.9)
      p.clip(sail, () => {
        p.wash('M-3 5L46 -9V3L-3 17ZM-3 28L41 15V29L-6 42ZM-6 53L41 41V52L-10 66Z', '#c52845')
      })
    })
    line('M16 18L8 86L38 109', ink, 2)
  }
  if (stage === 2) {
    fire(p, 125, 87, 1.06, .31)
    fire(p, 28, 109, .98, -.16)
  }
  path('M34 114Q37 83 62 80H105Q122 88 119 119Z', shade(81, 118, ...lacquer), ink, 3.5)
  pair(80, () => {
    plate(p, 'M5 113L19 80L34 89L25 95L30 101Z', 83, 110, brass, 2.4)
    line('M10 108L20 92', '#922739', 2.4)
  })
  path('M102 105L108 88L132 96Q137 120 111 120Z', shade(89, 117, ...lacquer), ink, 2.7)
  plate(p, 'M107 98L131 107L127 119L102 108Z', 98, 118, brass, 2.5)
  stud(p, 115, 108, 3.5, rust)
  move(80, 70 + 4 * pose, .055 * wing, () => {
    pair(0, () => {
      oval(33, 1, 9, 11, shade(-10, 12, ...rust), ink, 2.5)
      oval(36, 11, 5, 7, '', ink, 5)
      oval(36, 11, 5, 7, '', '#ffc648', 2.6)
    })
    path('M-33 -20H33L34 3L40 12L31 13L34 23L20 21L16 30L9 27L1 37L-12 27L-22 30L-22 21L-35 21L-31 13L-39 10L-33 0Z',
      grad(-7, -6, 40, ...rust), ink, 3.1)
    path('M-31 -16H31L24 10L8 21L-13 17L-28 6Z', shade(-14, 19, ...porcelain), ink, 2.4)
    p.glare(-14, -2, -1, .9, '#ffa823')
    band('M-5 -15L29 9', 3, dark)
    path('M3 -8L27 -12L25 1Q21 14 7 6Z', shade(-10, 8, ...midnight), ink, 2.7)
    line('M12 -5L19 1M19 -6L12 2', '#ffc261', 1.8)
    path('M-18 12L19 9Q9 30 -18 12Z', ivory, ink, 2.2)
    line('M5 11L4 18M11 10V15M-5 24L1 29L8 22', '#723044', 1.9)
    path('M-9 6Q0 0 8 5L0 11Z', dark, ink, 1.8)
  })
  move(106, 42, .08 * wing - .08 * pose, () => {
    path('M0 3Q-2 -23 19 -31L17 -24Q24 -31 40 -30L33 -18L26 -16L32 -15Q24 1 0 3Z',
      shade(-31, 2, ...lacquer), ink, 2.6)
    line('M1 2Q10 -13 30 -23', '#ffcd89', 2.2)
  })
  path('M48 43H110L115 63Q77 54 43 65Z', shade(44, 65, ...lacquer), ink, 2.6)
  plate(p, 'M19 34Q43 46 54 30Q80 -9 106 30Q117 46 141 34L121 61Q80 48 39 61Z', 16, 60, midnight, 3.5)
  line('M26 41Q46 48 59 33Q80 1 101 33Q114 48 134 41M40 55Q80 44 120 55', '#ffcf68', 3)
  pair(80, () => stud(p, 39, 49, 3.4))
  const hull = 'M16 96Q78 112 145 98L132 129L98 146L41 137Z'
  path(hull, shade(102, 145, ...wood), ink, 3.4)
  p.clip(hull, () => {
    line('M18 112Q74 129 140 114M32 126Q74 139 131 127M70 120V132M108 118V108', '#562436', 2.3)
    for (const x of [77, 109]) {
      oval(x, 121, 11, 10, shade(111, 131, ...brass), ink, 2.4)
      oval(x, 121, 7, 6, dark, ink, 1.8)
      if (stage === 2) p.spark(x, 121, 8 + 2 * pose, '#ff762d')
    }
  })
  band('M17 96Q78 112 143 99', 5, '#edab54')
  for (const x of [22, 62, 96, 137]) stud(p, x, x < 40 ? 98 : x > 120 ? 100 : 104, 3, iron)
  move(80, 137 + wing * 2, 0, () => {
    path('M-72 -16Q-59 -4 -48 -5L-54 -11Q-32 -9 -17 1Q1 -7 20 -3Q51 1 71 -20Q68 1 53 6L57 9Q21 15 -4 10Q-57 14 -72 -16Z',
      shade(-16, 12, ...ice), ink, 2.9)
    line('M-57 -2L-39 5L-23 6M-10 6Q5 -1 19 4M39 5Q51 4 60 -4', ivory, 2.5)
  })
}

const silk = ['#ff546a', '#ff9936', '#ffe669', '#90fb64', '#4cfce9', '#77acff', '#ef94ff']

// 48. A swan-neck harp. The string lengths follow the curve of the neck
// and the slope of the soundboard. Only their free spans bend when plucked.
function harp(p: Brush) {
  const { move, path, shade, line, band, oval, wing, stage, pose } = p
  if (stage) {
    for (const [x, y, a] of [[17, 54, -.29], [141, 34, .21], [23, 133, .2]]) {
      move(x, y + 3 * wing, a, () => {
        band('M0 1V-16Q2 -12 9 -11', 3, '#ffc851')
        oval(-4, 1, 7, 5, shade(-5, 6, ...rose), ink, 2, -.45)
        p.star(8, 0, 4)
      })
    }
  }
  if (stage === 2) {
    arc(p, 'M13 71Q37 22 89 11L82 21L113 13', '#ff71d6', 3.8)
    arc(p, 'M27 145Q82 155 140 98L139 111L151 94', '#66faff', 3.8)
    p.spark(56, 24, 7, '#f994ff')
  }
  for (const [x, y, a] of [[41, 97, -.54], [121, 97, .34]]) {
    move(x, y, a + wing * .07 - pose * .12, () => {
      for (let i = 0; i < 3; i++) move(0, 0, (i - 1) * .33, () => {
        path('M-7 6Q-20 -8 -4 -33L4 -47L8 -28L4 -22L10 -23Q16 -3 4 8Z',
          shade(-42, 7, ...(i === 1 ? snow : rose)), ink, 2.7)
        line('M0 0L3 -33M1 -10L-4 -17', ivory, 2)
      }, 1 - .14 * Math.abs(i - 1))
    })
  }
  path('M37 29Q79 65 119 24L124 132L86 138L45 95Z', shade(34, 131, ...abyss), ink, 3)
  p.wash('M47 45L83 57L112 40L103 97L89 121Z', p.sweep(54, 51, 90, 108, '#efaaff66', '#8249ff00'))
  for (let i = 0; i < silk.length; i++) {
    const x = 61 + 7 * i
    const y = 43 - (i - 2) ** 2 * .72
    const end = 100 + 5 * i
    const bend = (wing * (i % 2 ? 2 : -2) + 4 * pose)
    move(x, 0, 0, () => {
      const d = 'M0 ' + y + 'Q' + bend + ' 79 0 ' + end
      line(d, dark, 4.3)
      line(d, silk[i], 2.4)
      line('M0 ' + y + 'v15', ivory, 1)
    })
  }
  plate(p, 'M104 30L128 25Q114 75 134 130H104Q119 80 104 30Z', 30, 129, brass)
  path('M114 47L120 46Q115 86 126 122H115Q121 92 114 47Z', shade(46, 122, ...rose), ink, 1.9)
  for (const y of [56, 113]) p.box(y === 56 ? 106 : 110, y, 22, 8, 4, shade(y, y + 8, ...brass), ink, 2.2)
  plate(p, 'M27 31Q38 18 60 26Q84 37 102 19Q124 3 133 29Q134 45 115 51L103 41Q77 60 45 43Z',
    14, 53, rose, 3.2)
  line('M48 32Q81 48 105 25Q118 13 125 26', '#ffe58d', 3)
  for (let i = 0; i < silk.length; i++) stud(p, 61 + 7 * i, 43 - (i - 2) ** 2 * .72, 3)
  // The bird's folded wing forms the resonator around the rosette.
  path('M50 28C18 62 69 72 78 101Q86 121 117 126L98 142Q26 132 32 91Q35 77 25 58Q9 29 30 19Z',
    shade(24, 141, ...rose), ink, 3.5)
  path('M35 43C20 71 75 85 68 107Q60 135 38 115C23 101 49 95 28 68Z', shade(43, 117, ...porcelain), ink, 2.1)
  line('M36 62Q44 73 56 79M71 118Q79 129 95 130M38 79L45 85', '#ffe183', 2.6)
  move(34, 30, -.1 * pose + .05 * wing, () => {
    path('M-12 11Q-25 -8 -4 -16L11 -22L8 -16L20 -16L13 -5Q24 9 6 15Z', shade(-18, 13, ...porcelain), ink, 2.8)
    path('M-12 1L-24 10L-6 8Z', shade(0, 10, ...brass), ink, 2.1)
    p.glare(0, -2, -1, .66, '#ff4d9f')
    p.gem(12, 6, 5.3, violet)
  })
  plate(p, 'M64 121Q103 135 125 118L144 139L136 146H63L51 140Z', 121, 146, brass, 3.2)
  line('M63 138H131L126 132M74 132L81 134', '#913052', 2.4)
  p.gem(98, 136, 8, rose)
}

const sandstone = ['#ffface', '#ffda74', '#d47e38', '#8e4233']

// 49. The gilded capstone lifts above a lapis frieze. Sand streams out
// of the central doorway, across the receding steps and around both plinths.
function pyramid(p: Brush) {
  const { move, pair, path, shade, line, oval, wing, stage, pose } = p
  pair(80, () => {
    if (stage) move(57, 84 - 4 * wing, 0, () => {
      plate(p, 'M-10 37L-7 -34L0 -50L7 -34L10 37Z', -47, 32, sandstone)
      path('M0 -50L7 -34L0 -30L-7 -34Z', shade(-48, -30, ...brass), ink, 1.8)
      line('M0 -30V23', '#855036', 2)
      p.gem(0, -17, 6.2, sea)
    })
    if (stage === 2) {
      arc(p, 'M22 66C78 39 76 22 45 31Q32 36 39 44L48 42', '#ffac33', 4)
      for (const [x, y, r] of [[42, 17, 3], [54, 22, 2.4], [69, 32, 3.6], [72, 47, 2]]) {
        stud(p, x, y + wing * 3, r)
      }
    }
  })
  plate(p, 'M14 117L80 27L146 117L151 142H9Z', 32, 142, sandstone, 3.6)
  for (let i = 0; i < 3; i++) {
    const x = 41 - i * 13, y = 80 + i * 18
    p.box(x, y, 160 - 2 * x, 20, 3, shade(y, y + 20, ...sandstone), ink, 2.6)
    p.box(x - 3, y - 2, 166 - 2 * x, 7, 2, shade(y - 2, y + 5, ...(i === 1 ? cobalt : brass)), ink, 2.1)
    pair(80, () => move(70 - x, y + 5, 0, () => {
      line('M0 0V11M6 1V5', '#8f452d', 2)
    }))
  }
  oval(80, 138, 72, 10, shade(129, 149, ...sandstone), ink, 3)
  plate(p, 'M56 136L64 87H96L104 136Z', 88, 136, cobalt, 2.8)
  path('M66 124L69 94H91L94 124Z', shade(94, 124, dark, '#862d48'), ink, 2.5)
  for (let i = 0; i < 4; i++) {
    const y = 117 + i * 7
    p.box(62 - i * 3, y, 36 + i * 6, 7, 1.4, shade(y, y + 7, ...brass), ink, 1.9)
  }
  move(80, 101, 0, () => {
    path('M-7 -2H7Q6 19 13 26L11 31Q14 40 28 43L1 51L-28 44Q-9 38 -10 29L-14 26Q-6 14 -7 -2Z',
      shade(0, 48, ...sandstone, '#ffdb60'), '#813c39', 2)
    move(0, wing * 3, 0, () => line('M-3 7L-4 19M3 14L5 24M-6 29L-11 38M6 31L10 36', ivory, 2))
    oval(0, 0, 9, 5.4, shade(-4, 5, ...brass), ink, 1.7)
  })
  pair(80, () => {
    // Stepped falcon feathers on either side of the eye.
    plate(p, 'M15 58L46 70L72 58L65 79L55 81L49 90L34 91L15 78Z', 59, 91, brass)
    path('M18 65L46 77L65 68L61 76L51 78L47 85L37 86L18 76Z', shade(69, 86, ...sea), ink, 1.9)
    line('M26 70L26 81M35 74L35 85M45 78L44 85M56 73L55 79', ink, 1.9)
    line('M39 67L45 68L60 62', ivory, 2)
  })
  plate(p, 'M43 68L80 28L117 68L80 95Z', 33, 93, cobalt, 3.2)
  path('M51 65L80 36L109 65L80 88Z', shade(38, 85, ...brass), ink, 2.2)
  path('M49 56L80 50L111 56L101 65L94 66L87 80L74 75L59 64Z', dark, ink, 2)
  line('M99 65Q93 79 86 74M64 65L61 73', ink, 3)
  move(80, 34 - pose * 4 - stage * 2 + 1.5 * wing, 0, () => {
    plate(p, 'M0 -19L30 10L0 16L-30 10Z', -18, 15, brass, 3)
    p.wash('M0 -16L26 9L0 14Z', '#8d41238a')
    line('M-19 8L0 4L19 8M-7 -6L-14 1', ivory, 1.9)
    p.gem(0, 3, 7, sea)
  })
}

const trinity = [jade, flame, violet]

// 50. A crowned eclipse. The occulting disc slides across the luminous
// limb, but the planets on the near arc and the diadem remain in register.
function eclipse(p: Brush) {
  const { move, pair, line, path, dot, shade, grad, star, wing, pose, stage } = p
  const element = trinity[stage]
  move(80, 80, wing * .08 + pose * .12, () => {
    radial(p, 12, i => {
      const long = i % 2 === 0
      path(long ? 'M-14 -43L-7 -61L0 -74L5 -59L16 -46L4 -37Z' : 'M-12 -44L1 -65L12 -42L0 -37Z',
        shade(-70, -40, ...(long ? element : rose)), ink, 2.8)
      if (long) line('M0 -65L-2 -52L4 -49', ivory, 2.1)
    })
    if (stage === 2) radial(p, 6, () => {
      arc(p, 'M-13 -60L-5 -68L-2 -61L10 -70L18 -57', '#90beff', 3.4)
    }, .26)
  })
  pair(80, side => {
    const colors = side < 0 ? rose : cobalt
    path('M13 71C34 69 61 56 64 23Q80 48 58 78L72 70L59 99L44 110L56 124L32 120L20 145L4 121Z',
      shade(27, 144, ...abyss), ink, 3.1)
    path('M29 80L55 60L66 41L57 69L44 81L59 78L44 98L24 103Z', shade(45, 102, ...colors), ink, 2.2)
    line('M60 59L50 74L39 79M56 88L47 99', ivory, 1.9)
    if (stage) {
      path('M38 110L71 103L55 119L63 126L38 129L29 144L17 120Z', shade(105, 142, ...colors), ink, 2.9)
      star(43, 119, 7, ivory, .28)
    }
  })
  p.band('M43 98C-12 57 27 31 94 59Q147 78 149 110', 4.5, '#ea89fa')
  plate(p, 'M41 97L80 112L119 97L103 131L80 152L57 131Z', 99, 150, midnight, 3.3)
  pair(80, () => {
    line('M4 141L10 129L5 113L26 120', element[1], 2.8)
    star(14, 132, 5)
  })
  move(80, 78, 0, () => {
    dot(0, 0, 48, grad(0, 0, 49, dark, ...element, ivory), ink, 3.4)
    dot(0, 0, 44, '', ivory, 2)
    move(-4 + 6 * pose, wing * 2, 0, () => {
      dot(0, 0, 40, grad(-12, -22, 68, '#8146a7', '#322254', '#100f2a', '#522567'), ink, 2.5)
      pair(0, () => {
        line('M33 -8L28 2L32 11L25 21M13 26L4 32', '#ac7adb', 1.8)
        p.glare(15, 0, 1, .97, element[1])
        line('M6 11L16 14L23 10', element[0], 2.2)
      })
      path('M-10 19L0 16L11 18L0 26Z', shade(16, 26, ...rose), ink, 1.8)
      star(0, -9, 9 + pose * 2, element[1])
      star(0, -9, 6)
    })
    p.spark(33, -29, 8 + wing, element[1])
  })
  pair(80, () => {
    plate(p, 'M0 25L19 35L34 13L35 33L49 25L36 53L16 54L0 65Z', 14, 63, brass, 2.9)
    path('M5 36L22 43L30 30L30 43L40 38L34 48L14 49L5 57Z', shade(32, 58, ...abyss), ink, 1.7)
    stud(p, 26, 45, 4, element)
  })
  path('M16 75Q23 91 42 94C72 107 138 142 149 104C159 152 52 125 16 75Z',
    p.sweep(27, 89, 141, 123, ...rose, ...violet, ...ice), ink, 2.8)
  line('M52 102Q114 139 143 119', ivory, 2.5)
  for (const [x, y, r] of [[55, 110, 4], [73, 117, 6], [125, 125, 5]]) star(x, y, r, ivory, wing * .24)
}

export const bodies = { snail, lantern, pirate, harp, pyramid, eclipse }

export const organs = {
  helix(p) {
    p.dot(0, 0, 14, p.shade(-14, 14, ...jade), ink, 2)
    radial(p, 6, () => {
      p.path('M-7 -11L0 -14L7 -11L3 -7H-4Z', p.shade(-14, -7, ...ice), ink, 1.3)
      p.wash('M-6 -11L0 -13L-3 -8Z', ivory)
    }, p.wing * .17)
    p.dot(0, 0, 8.7, dark, ink, 1.2)
    p.line('M-9 -3C-6 -13 10 -10 7 2C4 11 -8 7 -5 0Q-3 -5 2 -2L2 1', '#ffdf72', 2.8)
    p.star(2, 1, 4.3)
  },
  eyeStalk(p) {
    p.box(-6, 5, 12, 10, 3, p.shade(5, 15, ...sea), ink, 1.8)
    p.oval(0, -1, 13, 13.7, p.shade(-14, 12, ...brass), ink, 2)
    p.dot(0, -1, 10.3, p.shade(-11, 9, ...porcelain), ink, 1.5)
    p.move(-2 + p.wing * 1.6, -1 + p.pose, 0, () => {
      lens(p, 7.7, sea)
      p.oval(-1, 0, 3.6, 5.4, dark)
      p.dot(-3, -3, 2.6, ivory)
    })
    p.line('M-10 -11Q-1 -15 9 -8', ink, 2.6)
  },
  slime(p) {
    p.path('M-14 0Q-13 -12 0 -12Q14 -12 14 1Q13 9 8 6L8 10Q4 17 1 10L0 6Q-5 3 -5 11Q-10 17 -12 9Z',
      p.grad(-3, -7, 20, ...lime), ink, 2.1)
    p.line('M-8 -5Q-5 -9 -1 -8M5 8V10', ivory, 1.9)
    p.dot(-5, 1, 3.2, '#44785d', ink, 1.3)
    p.gem(5, -2, 5.5, jade)
  },
  wick(p) {
    plate(p, 'M-13 5Q0 10 13 5L8 13H-8Z', 5, 13, brass, 2)
    p.move(0, 6, p.wing * .11, () => {
      p.path('M-3 1Q-15 -1 -9 -15L-6 -9Q0 -11 0 -22Q8 -18 7 -12L11 -15Q15 -2 4 1Z',
        p.shade(-20, 1, ...ghost), ink, 2)
      p.wash('M-3 0Q-6 -6 1 -12L2 -7L6 -9Q6 -2 2 0Z', ivory)
    })
    p.line('M0 8V3', dark, 2.4)
  },
  runePaper(p) {
    p.move(0, 0, .21 + p.wing * .12, () => {
      p.path('M-10 -14H9L11 13L5 11L0 15L-5 11L-9 13Z', p.shade(-14, 14, ivory, '#ffdb79', '#fd9647'), ink, 2)
      p.line('M-6 -7H6M0 -10V-3L-5 1H5L1 4L4 8M-4 5L-5 8M6 -3L8 1', '#ae1936', 2)
      p.box(-10, -14, 19, 4, 1.5, '#c1283b', ink, 1.3)
      stud(p, 0, -12, 2.6)
    })
  },
  tassel(p) {
    p.move(0, -8, p.wing * .18, () => {
      p.path('M-5 5H5L12 19L7 18L4 23L0 19L-5 23L-6 18L-12 20Z', p.shade(5, 23, ...ghost), ink, 1.9)
      p.line('M-3 9L-7 16M0 10V17M3 10L6 16', '#116682', 1.6)
      p.pair(0, () => {
        p.band('M0 0Q11 -8 11 0Q10 7 1 3', 2.8, '#f84146')
      })
      p.gem(0, 0, 6.2, brass)
      p.box(-7, 5, 14, 5, 2, p.shade(5, 10, ...brass), ink, 1.4)
    })
  },
  hook(p) {
    p.move(0, 0, .16 + .1 * p.wing, () => {
      plate(p, 'M-9 10Q-8 1 2 -2C11 -6 3 -15 -3 -10L0 -7L-12 -4Q-12 -16 2 -15C19 -14 17 3 6 5Q0 6 0 12Z',
        -15, 11, iron, 2.1)
      p.line('M8 -9Q13 -3 4 1', ivory, 1.7)
      p.box(-12, 7, 16, 7, 2, p.shade(7, 14, ...brass), ink, 1.9)
      stud(p, -4, 10, 2.3, rust)
    })
  },
  skull(p) {
    p.pair(0, () => {
      p.band('M-11 10L11 -6', 3, '#ffcd69')
      for (const y of [-7, 11]) stud(p, 12, y, 3.3, porcelain)
    })
    p.path('M-7 4Q-13 1 -11 -7Q-9 -14 0 -14Q13 -13 11 -3Q11 2 7 4L6 11H-6Z',
      p.shade(-13, 11, ...porcelain), ink, 2)
    p.pair(0, () => {
      p.oval(5, -3, 3.4, 4.2, dark, '', 0, .4)
      p.line('M2 7V11', ink, 1.5)
    })
    p.wash('M0 0L3 5H-3Z', ink)
  },
  broadside(p) {
    p.path('M-10 -10L3 -14Q16 -14 14 4L8 11L-6 13Z', p.shade(-13, 11, ...iron), ink, 2.2)
    p.move(-2, 1, 0, () => {
      p.dot(0, 0, 12, p.shade(-12, 12, ...brass), ink, 2.1)
      p.dot(0, 0, 8.4, p.grad(2, -2, 9, '#ffcc57', '#a12a34', dark), ink, 1.7)
      p.line('M-7 -7L-3 -9M-9 -3L-10 0', ivory, 1.7)
      p.star(2, -1, 3 + p.pose * 3)
    })
  },
  tuningPin(p) {
    p.dot(0, 0, 13, p.shade(-13, 13, ...brass), ink, 2.1)
    p.dot(0, 0, 9.5, dark, ink, 1.5)
    p.line('M-7 4Q-12 -5 -2 -8Q7 -9 8 0Q8 7 -1 8L-12 12', '#ff88bf', 2)
    p.move(0, 0, .6 + .37 * p.pose + .09 * p.wing, () => {
      plate(p, 'M-5 -14H5L7 -10L3 -4V4L7 10L5 14H-5L-7 10L-3 4V-4L-7 -10Z', -14, 14, brass, 1.8)
      p.line('M-3 -10H3M-3 10H3', ivory, 1.8)
      p.gem(0, 0, 5.8, rose)
    })
  },
  soundHole(p) {
    p.dot(0, 0, 14, p.shade(-14, 14, ...wood), ink, 2.2)
    radial(p, 8, () => {
      p.path('M-4 -10L0 -14L4 -10L0 -6Z', p.shade(-13, -6, ...brass), ink, 1.2)
    })
    p.dot(0, 0, 8, p.grad(0, 3, 9, dark, '#190e2b', '#922859'), ink, 1.6)
    p.line('M-6 -2Q-2 -9 4 -5M-4 5L-2 6', '#ffa5d6', 1.6)
  },
  strings(p) {
    p.path('M-10 -13H10L15 0L10 13H-10L-15 0Z', p.shade(-13, 13, ...midnight), ink, 2)
    for (let i = 0; i < silk.length; i++) p.move((i - 3) * 3.5, 0, 0, () => {
      const bend = (i % 2 ? 1 : -1) * (p.wing + 2 * p.pose)
      p.line('M0 -11Q' + bend + ' 0 0 11', silk[i], 2.3)
    })
    for (const y of [-11, 11]) p.box(-13, y - 2, 26, 4, 1.8, p.shade(y - 2, y + 2, ...brass), ink, 1.4)
    p.star(-3, -1, 6)
    p.star(7, 4, 3.6)
  },
  sandEye(p) {
    plate(p, 'M-15 -1L-2 -13L11 -9L15 -1L6 11L0 14L-9 8Z', -13, 13, sandstone, 2)
    p.path('M-14 0Q-2 -15 14 -2Q3 13 -14 0Z', ivory, ink, 2.3)
    p.move(1.4 * p.wing, -1, 0, () => {
      lens(p, 6.7, sea)
      p.oval(0, 0, 2.3, 5.2, dark)
      p.dot(-1.8, -2.4, 1.8, ivory)
    })
    p.line('M-9 3L-6 9M-1 7L3 10Q9 13 11 5L8 6', dark, 2)
  },
  scarab(p) {
    p.pair(0, () => {
      p.band('M4 -5L9 -8L11 -13M6 0L13 -2M5 6L11 7L13 12', 2.1, '#ffcf4c')
      p.path('M0 -7Q10 -8 9 4Q8 12 0 14Z', p.shade(-7, 13, ...sea), ink, 1.8)
      p.line('M5 -1L5 6', ivory, 1.5)
    })
    p.oval(0, -6, 8, 5, p.shade(-11, -1, ...cobalt), ink, 1.8)
    stud(p, 0, -10, 4.8)
    p.line('M0 0V11', '#ffe877', 1.6)
  },
  sundial(p) {
    p.oval(0, 4, 14, 10, p.shade(-6, 14, ...rust), ink, 2.1)
    p.oval(0, 1, 14, 10, p.shade(-9, 11, ...brass), ink, 1.8)
    p.move(0, 1, 0, () => {
      radial(p, 12, i => p.line(i % 3 ? 'M0 -12V-10' : 'M0 -12V-8', '#6b3345', 1.7))
      p.move(0, 0, p.wing * .35 + p.pose, () => p.wash('M-6 5L4 2L10 8L1 8Z', '#563050ae'))
    }, 1, .7)
    plate(p, 'M-6 4L1 -14L4 2Z', -14, 4, cobalt, 1.7)
    p.line('M-3 1L0 -6', ivory, 1.4)
  },
  corona(p) {
    plate(p, 'M-14 -8L-6 -2L0 -14L6 -2L14 -8L11 8L0 14L-11 8Z', -14, 14, brass, 2)
    p.path('M-11 0L0 -6L11 0L9 6L0 10L-9 6Z', dark, ink, 1.2)
    trinity.forEach((colors, i) => {
      const x = (i - 1) * 8, y = i === 1 ? 0 : 3
      p.gem(x, y, p.stage === i ? 6.7 : 4.4, colors)
      if (p.stage === i) p.star(x, y - 1, 4.7)
    })
  },
  redGiant(p) {
    p.path('M-12 0L-5 -12L-4 -7L5 -15L5 -10L15 -14L10 -2L14 -4L8 8Z',
      p.sweep(10, -11, 0, 5, ...flame), ink, 2)
    p.move(-2, 3, p.wing * .18, () => {
      lens(p, 11.5, ['#fffbd0', '#ff993c', '#ed233c', '#881549'])
      p.line('M-10 2Q2 6 9 -5M-6 7L-1 8L6 5', '#9b153f', 1.8)
      p.line('M-7 1L1 0L7 -4', '#ffdf65', 1.5)
      p.star(-4, -4, 5)
    })
  },
  darkStar(p) {
    p.move(0, 0, -.4 + p.wing * .14, () => {
      p.dot(0, 0, 13, p.grad(0, 0, 14, dark, '#7a26ed', '#ff86d7'), ink, 2)
      p.oval(0, 0, 16, 5, '', ink, 4.5)
      p.oval(0, 0, 16, 5, '', '#86eaff', 2.2)
      p.dot(0, 0, 8.7, '#0f0b21', '#f8ccff', 1.7)
      p.line('M-15 2Q0 8 15 2', '#f9dbff', 2.1)
      p.star(6, -6, 5.5)
    })
  },
} satisfies Partial<Record<BossPartId, Illustration>>

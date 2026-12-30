import { ink, type Brush } from '../../festival/brush'
import { lime, tau } from '../../paint'
import { bronze, bubble, flake, gold, ice, iris, jade, red, wheat } from './motifs'

export function iceCocoa(p: Brush) {
  const { path, oval, line, move, box, shade, grad, band, spark } = p
  oval(26, 11, 15, 17, '', ink, 13)
  oval(26, 11, 15, 17, '', shade(-6, 26, ...ice), 7)
  line('M34 -2Q42 4 41 10', 'white', 2.6)
  path('M-38 -11H23L20 24Q17 40 -8 40Q-32 39 -35 25Z', grad(-23, -9, 58, ...ice), ink, 3.6)
  line('M-32 0L-29 20M-25 28Q-8 38 10 28', '#c2feff', 3.2)
  flake(p, -6, 16, 15)
  oval(-7, -11, 31, 12, '#eeffff', ink, 3.2)
  oval(-7, -10, 27, 8, shade(-18, -2, '#441834', '#a44724', '#582033'), '#9b4324', 1.8)
  band('M9 -13L17 -36C21 -47 37 -41 32 -31', 7.2, '#fffde5')
  line('M8 -22L15 -18M11 -31L18 -27M17 -40L23 -35M30 -40L27 -34', '#f62850', 4)
  for (const [x, y, a] of [[-23, -14, -.22], [-10, -17, .24], [0, -11, .32]]) move(x, y, a, () => {
    box(-6, -6, 13, 12, 4, shade(-6, 6, '#fff', '#fff1d2', '#f1a988'), '#873345', 1.5)
    oval(0, -4, 5, 2.6, '#fffefa')
  })
  line('M-21 -27C-30 -36 -15 -37 -21 -45M-5 -28C-13 -37 3 -37 -2 -46', shade(-45, -28, '#e3ffff66', '#ffffff'), 4)
  spark(21, 17, 6, '#e9ffff')
}

export function iceStamp(p: Brush) {
  const { move, path, box, clip, line, shade, spark } = p
  move(0, 0, -.18, () => {
    // Single cut contour, including the perforations on all four sides.
    const rim = 'M-35 -39' + 'h2q3 7 6 0h2'.repeat(7) + 'v2q-7 2.875 0 5.75v2'.repeat(8)
      + 'h-2q-3 -7 -6 0h-2'.repeat(7) + 'v-2q7 -2.875 0 -5.75v-2'.repeat(8) + 'Z'
    path(rim, shade(-39, 39, '#fff', '#e7ffff', '#a4dbff'), '#1d2554', 2.6)
    box(-27, -31, 54, 62, 2, shade(-30, 31, '#4a3fa7', '#237ffe', '#33eddc'), '#4981ce', 2.2)
    clip('M-26 -30H26V30H-26Z', () => {
      path('M-29 25L-18 7L-9 20L8 2L20 22L28 15V33H-29Z', shade(8, 30, '#eaffff', '#59afff'), '')
      path('M-30 20Q-12 17 1 24Q13 19 27 18V33H-30Z', '#edffff', '')
    })
    flake(p, 0, -6, 22)
    line('M11 18Q16 14 21 17T31 17M11 24Q16 20 21 23T31 23', '#434996', 2.2)
  })
  spark(-28, -17, 7, '#cfffff')
}

export function iceCoal(p: Brush) {
  const { path, line, grad, shade, glow, spark } = p
  glow(0, 2, 49, '#ff702995')
  path('M-27 7Q-39 -17 -18 -35L-19 -19Q-1 -30 0 -47Q18 -38 18 -14L27 -27Q40 3 19 17Z',
    shade(-47, 10, '#ff2541', '#ff6b07', '#ffe31b'), ink, 3)
  path('M-18 4L-12 -16L-7 -10L3 -31L12 -9L17 -14L19 6Z', shade(-29, 5, '#ffbd05', '#fffac0'), '')
  path('M-42 20L-33 -6L-14 -11L1 -20L24 -14L40 1L43 24L18 39L-21 36Z',
    grad(-7, -3, 47, '#fff392', '#ff8714', '#d83109'), ink, 3.6)
  path('M-40 19L-32 -4L-17 -8L-10 3L-18 16L-13 31L-23 33ZM-13 -9L2 -18L23 -12L28 -5L11 -3L5 8L-5 4ZM-13 17L-6 7L7 12L15 1L23 15L14 35L-7 34ZM20 35L28 16L20 0L31 -4L38 3L41 22Z',
    shade(-13, 33, '#7678b7', '#302741', '#1b152e'), '#761b36', 1.7)
  path('M-33 -1L-18 -6L-13 2L-26 9ZM-9 -9L2 -16L19 -12L5 -6ZM-10 17L-5 10L6 14L15 6L11 19Z', '#b6d6ff66', '')
  line('M-9 2L-4 6L6 10L13 0M27 13L21 27', '#fff284', 2.3)
  spark(-26, -23, 6, '#ffcc28')
}

export function poolJuice(p: Brush) {
  const { path, band, line, oval, move, box, shade, leaf, dot, spark } = p
  path('M-32 -19H30L21 36Q0 48 -22 36Z', shade(-20, 42, '#f5ffff', '#3ae8ed', '#0996dc'), ink, 3.3)
  path('M-27 -12Q-10 -17 1 -11T25 -12L17 32Q0 40 -18 32Z',
    shade(-13, 36, '#fff87d', '#ffb51d', '#ff5640', '#f41868'), '#fff4cc', 2)
  oval(-1, -19, 31, 8, '#ffcf51', ink, 2.6)
  oval(-1, -19, 29, 6, '#ff9419', '#f7fff8', 2.6)
  band('M7 -15L18 -42L34 -45', 5.5, '#ff478c')
  line('M10 -28L15 -25M15 -38L19 -36M26 -45L27 -41', '#fffcfe', 3.1)
  for (const [x, y, a] of [[-8, -16, .2], [11, -10, -.24], [-8, 2, -.3]]) move(x, y, a, () => {
    box(-7, -7, 14, 14, 3, shade(-7, 7, '#ffffffdb', '#8affffac', '#21beff73'), '#fcffdf', 1.8)
  })
  leaf(-23, -25, 22, -.12, lime)
  move(-26, -22, .2, () => {
    dot(0, 0, 17, '#ffc310', '#5d3139', 2.6)
    dot(0, 0, 13, '#ff9e09', '#fffab4', 3.4)
    for (let i = 0; i < 6; i++) move(0, 0, i * tau / 6, () => line('M0 0V12', '#fffcc4', 1.8))
  })
  line('M-23 -2L-19 16M-18 21L-17 26M12 30L15 29', 'white', 3)
  for (const [x, y] of [[-2, 22], [6, 11], [12, 17]]) dot(x, y, 2, '#ffe897')
  spark(25, 10, 7, '#a2ffff')
}

export function poolFloat(p: Brush) {
  const { move, path, oval, line, shade, spark, dot } = p
  move(0, 0, -.25, () => {
    path('M-43 -27H43V-10Q29 0 43 10V27H-43V10Q-29 0 -43 -10Z', shade(-27, 27, '#fffca9', '#ffd422', '#ff8216'), ink, 3.4)
    line('M-37 -17H37M-37 18H37', '#fff6af', 2.3)
    for (let i = -2; i <= 2; i++) dot(31, i * 9, 2, '#ba432b')
    move(-4, 0, 0, () => {
      oval(0, 3, 33, 30, '#a30a5c', ink, 3.6)
      oval(0, -2, 33, 30, shade(-33, 28, '#ffceee', '#ff61a3', '#f11760'), ink, 2.6)
      for (let i = 0; i < 4; i++) move(0, -2, i * tau / 4 + .35, () => {
        path('M-10 -28Q0 -34 10 -28L6 -11H-6Z', shade(-29, -11, '#fff', '#befffb', '#77bdfa'), '')
      })
      oval(0, 1, 16, 13, shade(-12, 15, '#741451', '#ed2978', '#22b7f8', '#6afee4'), ink, 2.6)
      line('M-26 -9Q-24 -18 -15 -21M13 22L20 18', 'white', 3.4)
    })
  })
  spark(-27, -14, 8, '#fcffb8')
}

export function poolWatergun(p: Brush) {
  const { move, box, path, line, oval, shade, grad, dot, spark } = p
  // Reservoir and detached threaded nozzle, separate from the assembled skill.
  move(-10, -7, -.61, () => {
    box(-31, -20, 52, 40, 17, shade(-20, 21, ...ice), ink, 3.4)
    path('M-27 -2Q-15 -12 -5 -3T18 -3V8Q17 17 6 17H-16Q-29 16 -27 -2Z', shade(-6, 17, ...jade), '#baffff', 1.8)
    line('M-22 -11Q-17 -17 -7 -15M-1 -15H4', 'white', 3.2)
    for (const x of [14, 22]) box(x, -15, 10, 30, 4, shade(-15, 15, ...gold), ink, 2.6)
    oval(31, 0, 6, 13, '#173878', '#fff38b', 2)
    dot(-13, 8, 3.5, '#fffba8')
  })
  move(18, 20, -.61, () => {
    box(-24, -13, 34, 26, 6, shade(-13, 13, '#ffe8fd', '#ff47a1', '#b91369'), ink, 3.2)
    for (const x of [-15, -6]) line(`M${x} -10V11`, '#ffec8b', 3.6)
    box(3, -16, 14, 32, 4, shade(-16, 16, ...gold), ink, 2.7)
    oval(17, 0, 10, 16, shade(-16, 15, ...gold), ink, 2.6)
    oval(17, 0, 6, 10, grad(18, 5, 14, '#61ffff', '#1187e9', '#153065'), ink, 2)
  })
  bubble(p, 31, -20, 7)
  spark(-30, -13, 7, '#deffff')
}

export function fireflyBottle(p: Brush) {
  const { path, line, move, box, oval, grad, shade, glow, dot, leaf, spark } = p
  glow(0, 0, 50, '#b3fd4d62')
  path('M-16 -28H16V-20Q36 -12 34 13L31 31Q27 44 0 43Q-28 44 -31 31L-34 13Q-36 -12 -16 -20Z',
    grad(-9, 2, 43, '#298993', '#10477c', '#212056', '#399eac'), ink, 3.5)
  line('M-14 -23Q0 -19 14 -23M-26 30Q0 44 26 30', '#72ffff', 2.2)
  box(-15, -42, 30, 15, 5, shade(-42, -28, '#ffd979', '#c05c2f', '#622947'), ink, 2.6)
  oval(0, -41, 14, 4, '#ffc45c', bronze, 1.9)
  box(-21, -32, 42, 10, 5, shade(-33, -22, ...jade), ink, 2.6)
  line('M-19 -27Q0 -20 21 -29', '#ffcd3a', 3.3)
  leaf(16, -25, 22, 1.08, lime)
  for (const [x, y, scale, angle] of [[-6, 4, 1, -.36], [15, 17, .63, .52], [-11, 25, .46, .3]]) {
    move(x, y, angle, () => {
      glow(0, 4, 20, '#d1ff48e0')
      oval(-7, -4, 4.5, 9, '#ccfff1', '#58dcbc', 1.7, -.9)
      oval(7, -4, 4.5, 9, '#ccfff1', '#58dcbc', 1.7, .9)
      dot(0, -5, 4.4, '#1c2153')
      oval(0, 4, 6.5, 8, grad(-2, 2, 11, '#ffffff', '#fffe74', '#beff00'), '#558727', 1.6)
    }, scale)
  }
  line('M-27 13Q-30 -4 -18 -11M-25 20L-24 24M23 -7L27 0', '#d8fffe', 3)
  spark(14, -8, 6, '#edff76')
  spark(-30, -23, 7, '#bdff5a')
}

export function fireflyCompass(p: Brush) {
  const { dot, oval, move, path, line, shade, grad, gem, spark } = p
  oval(0, -36, 10, 10, '', ink, 8)
  oval(0, -36, 10, 10, '', '#ffdc58', 4)
  move(0, 4, -.18, () => {
    dot(0, 3, 40, shade(-40, 42, '#ffb843', '#933848', '#6b1943'), ink, 3.6)
    dot(0, -1, 40, shade(-41, 40, ...gold), ink, 2.6)
    dot(0, -1, 33, grad(-7, -6, 43, '#4874bf', '#343085', '#161336'), '#602542', 2.3)
    for (let i = 0; i < 16; i++) move(0, -1, i * tau / 16, () => {
      line(i % 4 ? 'M0 -28V-30' : 'M0 -23V-31', i % 4 ? '#c1caff' : '#ffde5e', i % 4 ? 1.8 : 3.5)
    })
    move(0, -1, .76, () => {
      path('M0 -31L7 -7L23 0L7 7L0 31L-7 7L-23 0L-7 -7Z', shade(-26, 29, '#fff77b', '#ffffcb', '#77f9ff', '#7291ff'), ink, 2.3)
      path('M0 -31V0L7 -7ZM23 0H0L7 7Z', '#ff9c0b', '')
      path('M0 31V0L-7 7ZM-23 0H0L-7 -7Z', '#5364da', '')
    })
    gem(0, -1, 7.5, jade)
    line('M-35 -12Q-29 -31 -10 -36M19 30L29 21', '#fffec4', 2.8)
  })
  spark(-26, -23, 8, '#ffff9b')
  spark(31, 20, 6, '#b4fff1')
}

export function fireflyCrane(p: Brush) {
  const { path, line, shade, sweep, band, glow, spark, dot } = p
  glow(0, 0, 49, '#9765ff99')
  band('M4 13Q12 39 -15 39', 2.5, '#ffbf50')
  path('M-2 8L15 -43L23 -6L43 13L5 22Z', shade(-43, 21, ...iris), ink, 3)
  path('M15 -40L11 7L22 -6Z', '#ffeaff', '')
  path('M-16 3L-30 -27L-44 -18L-34 -35L-26 -35L3 -3L45 -22L20 13L0 25Z',
    sweep(-25, -24, 10, 23, '#ffffff', '#ffdaff', '#cabdff', '#7262dc'), ink, 3.4)
  path('M-26 -31L-16 -2L-1 8ZM2 20L42 -19L18 12Z', '#7754bc', '')
  path('M-17 5L-43 -8L-1 28L16 8L0 -8Z', shade(-9, 28, '#ffffff', '#9ffcf3', '#7c9aff'), ink, 2.4)
  path('M-39 -5L-9 12L-1 25L-16 14Z', '#578bd7', '')
  line('M-14 5L-1 -5L-7 16M1 7L12 9', '#ffffff', 2.3)
  dot(-31, -30, 2.2, '#34214b')
  path('M-14 32L-6 42L-26 48L-36 39Z', shade(32, 48, ...gold), ink, 2)
  spark(32, -30, 8, '#eaff65')
  spark(29, 25, 5, '#cbff9c')
}

export function harvestBasket(p: Brush) {
  const { path, line, band, leaf, oval, grad, shade, clip, spark } = p
  band('M-32 7C-33 -57 33 -57 32 7', 8, shade(-41, 6, ...gold))
  line('M-31 -12Q-25 -36 -7 -38', '#fff3a1', 2)
  oval(0, 1, 41, 15, '#652332', ink, 3.3)
  for (const [x, y, pal] of [[0, -12, gold], [-22, -4, red], [22, -4, lime]] as const) {
    oval(x, y, 15, 16, grad(x - 5, y - 10, 29, ...pal), bronze, 2.3)
    line(`M${x} ${y - 12}l-3 -9`, '#532635', 3.5)
    leaf(x, y - 15, 16, 1.07, jade)
    oval(x - 6, y - 7, 4, 2, '#fffdd7', '', 0, -.6)
  }
  const bowl = 'M-41 1Q0 16 41 1L32 32Q0 48 -32 32Z'
  path(bowl, shade(2, 40, '#ffbb3b', '#e6851f', '#943129'), ink, 3.6)
  clip(bowl, () => {
    for (const x of [-30, -15, 0, 15, 30]) {
      line(`M${x} 7L${x * .8} 40`, '#793125', 8)
      line(`M${x - 1} 7L${x * .8 - 1} 40`, '#ffc356', 4.6)
    }
    for (const y of [13, 24]) {
      band(`M-40 ${y}q40 16 80 0`, 4.8, '#ffaf37', '#934026')
    }
  })
  band('M-41 1Q0 16 41 1', 7, shade(-3, 11, ...gold), '#582531')
  line('M-39 0Q-18 6 9 6', '#fff1a8', 2)
  spark(31, -16, 7, '#fff889')
}

export function harvestBiscuit(p: Brush) {
  const { oval, path, grad, shade, line, dot, move, spark } = p
  for (const [x, y] of [[4, 12], [-3, -3]]) move(x, y, -.1, () => {
    oval(0, 5, 39, 25, shade(-8, 30, '#ffe392', '#df6b19', '#8d2720'), ink, 3.2)
    oval(0, -3, 39, 25, grad(-10, -14, 50, '#fff59a', '#ffc33b', '#ec6b09'), bronze, 2.8)
    for (let i = 0; i < 16; i++) oval(32 * Math.cos(tau * i / 16), 18 * Math.sin(tau * i / 16) - 3, 2.2, 1.6, '#ad4214')
  })
  path('M-27 -6Q-33 -13 -16 -16Q-8 -24 6 -18Q24 -19 24 -9Q35 -4 21 4C14 9 24 28 13 28C4 28 16 9 4 8Q-7 8 -11 4C-18 10 -12 19 -21 18Q-27 17 -23 5Q-41 2 -27 -6Z',
    shade(-20, 26, '#fff247', '#ff9300', '#ffcd17', '#f66a00'), '#cd4411', 1.8)
  line('M-25 -9L-17 -12M-20 12V7M10 4Q16 5 15 16', '#fff9b8', 2.3)
  move(6, -16, -.39, () => {
    path('M0 -17L16 -9V9L0 17L-16 9V-9Z', shade(-17, 17, ...gold), bronze, 2.4)
    path('M0 -10L10 -5V5L0 10L-10 5V-5Z', shade(-10, 10, '#b63909', '#ff9512', '#fff650'), '#fff7a3', 2.4)
  })
  dot(-25, -30, 3.3, '#ffcf2e', bronze, 1.6)
  spark(-13, -14, 8, '#ffffaa')
}

export function harvestStraw(p: Brush) {
  const { move, path, shade, line, band, box, dot, spark } = p
  move(0, 1, .09, () => {
    for (const s of [-1, 1]) {
      wheat(p, s * 6, 15, s * .6, 1)
      band(`M${s * 5} 13L${s * 17} 39`, 4, '#ffe776', bronze)
    }
    wheat(p, 0, 17, 0, 1.08)
    box(-13, 12, 26, 12, 4, shade(12, 24, ...red), ink, 2.4)
    line('M-10 15L10 21M-10 21L10 15', '#ffd037', 2)
    path('M-8 18L0 13L11 18L9 44L-11 44Z', shade(14, 44, '#fffdb4', '#ffb534'), ink, 2.3)
    dot(0, 19, 2.6, bronze)
    path('M-5 31L0 25L5 31L0 39Z', '#dc3816', bronze, 1.6)
    spark(-19, -25, 6, '#fff692')
  })
}

// A standalone relic still uses a full pot of honey.
export function harvestHoney(p: Brush) {
  const { path, grad, line, box, shade, oval, spark } = p
  path('M-25 -22H25C43 -6 41 31 23 37Q0 45 -23 37Q-50 15 -25 -22Z',
    grad(-13, -11, 59, '#fff68e', '#ffae0e', '#ed5413', '#922237'), ink, 3.6)
  box(-27, -39, 54, 19, 7, shade(-39, -19, ...gold), ink, 2.8)
  oval(0, -36, 25, 6, '#ffe592', bronze, 2)
  path('M-30 -26H30L34 -12Q23 -1 16 -10Q5 -3 0 -9Q-11 2 -20 -8Q-26 -4 -34 -9Z',
    shade(-25, -5, ...red), ink, 2.5)
  line('M-30 -21Q0 -14 30 -21', '#ffec7a', 3.4)
  path('M0 -4L15 5V22L0 31L-15 22V5Z', '#fff599', bronze, 2.8)
  path('M0 1Q-15 22 0 23Q15 22 0 1Z', shade(1, 23, ...gold), bronze, 1.9)
  line('M-29 0Q-32 12 -27 20', '#fff9a0', 3.4)
  spark(26, 9, 8, '#fff577')
}

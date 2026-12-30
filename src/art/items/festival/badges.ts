import { ink, type Brush } from '../../festival/brush'
import { lime } from '../../paint'
import { bronze, flake, gold, ice, iris, jade, jewel, red } from './motifs'
import { springLion } from './traditions'

// Shared minted rim and two ribbon tails. The portrait breaks the upper rim,
// leaving a distinct outline even when the badge is displayed without text.
function medal(p: Brush, enamel: string[], portrait: () => void) {
  const { path, grad, pair, line, shade, dot, spark } = p
  pair(0, () => {
    path('M5 14L27 6L39 42L24 38L17 48Z', shade(12, 46, ...enamel), ink, 3)
    line('M12 20L20 41M27 21L33 37', '#ffdf68', 2.5)
  })
  dot(0, -4, 40, shade(-44, 38, ...gold), ink, 3.8)
  dot(0, -4, 33, grad(-3, -17, 49, enamel[1], enamel[3], '#201435'), bronze, 2.6)
  line('M-36 -9Q-34 -32 -10 -39M31 15Q21 31 3 32', '#fff9b6', 2.5)
  portrait()
  path('M-29 20L0 28L29 20L22 31L0 39L-22 31Z', shade(21, 38, ...gold), bronze, 2.4)
  jewel(p, 0, 32, 8, enamel)
  spark(-32, -21, 7, '#ffffb2')
}

export function springBadge(p: Brush) {
  medal(p, red, () => p.move(0, -7, 0, () => springLion(p), .84))
}

export function dragonBadge(p: Brush) {
  const { path, shade, line, pair, dot, oval, grad } = p
  medal(p, jade, () => {
    pair(0, () => {
      path('M10 -20Q8 -34 30 -46L26 -30L39 -37Q35 -20 18 -14Z', shade(-45, -14, ...gold), ink, 3)
      path('M6 -16L40 -19L28 -4L39 -2L13 14Z', shade(-19, 16, ...jade), ink, 3)
    })
    path('M0 -40L26 -13Q31 14 0 23Q-31 14 -26 -13Z', grad(-7, -20, 41, ...jade), ink, 3.2)
    pair(0, () => {
      path('M4 -12L22 -20Q18 1 6 -3Z', '#ffe361', ink, 3)
      dot(12, -10, 3.6, ink)
      line('M5 11Q38 1 37 13', '#ffda43', 3.2)
    })
    oval(0, 9, 17, 10, shade(-2, 18, ...jade), ink, 2.5)
    for (const x of [-7,7]) dot(x, 7, 3.4, '#0e3551')
    jewel(p, 0, -24, 7, red)
  })
}

export function moonBadge(p: Brush) {
  const { pair, oval, shade, grad, line, dot, path } = p
  medal(p, iris, () => {
    pair(0, () => {
      oval(15, -26, 10, 23, shade(-48, -4, '#fff', '#e4c8ff', '#bd79fc'), ink, 3.2, .44)
      oval(15, -26, 4.8, 16, '#ff8da9', '', 0, .44)
    })
    oval(0, 0, 27, 23, grad(-8, -14, 38, '#fff', '#fff2db', '#be89f2'), ink, 3.2)
    pair(0, () => {
      oval(12, 1, 4, 6.5, '#37215b')
      dot(11, -1, 2, 'white')
      oval(17, 9, 5, 2.7, '#ff8488')
    })
    path('M0 -21A9 9 0 1 0 8 -11Q-3 -11 0 -21Z', '#ffcc32', bronze, 1.6)
    line('M-5 10Q-2 13 0 8Q3 13 5 10', '#813868', 2.2)
  })
}

export function halloweenBadge(p: Brush) {
  const { path, line, pair, shade, oval, grad } = p
  medal(p, ['#ffe476','#ff8910','#ef3908','#ab1240'], () => {
    for (const x of [-15,15,0]) {
      oval(x, 0, 15, 23, grad(x-4,-10,34,'#ffed5a','#ff8409','#cc133a'), '#4b0f36', 2.7)
    }
    pair(0, () => {
      path('M5 0L23 -7L18 5L10 6Z', '#fffa73', ink, 3.3)
    })
    path('M-19 9L-7 12L-4 8L4 13L19 8Q1 29 -19 9Z', '#fff888', ink, 2.6)
    path('M-30 -10L-22 -34L-11 -26L0 -46L12 -26L24 -34L30 -10Q0 -20 -30 -10Z', shade(-44,-9,...iris), ink, 3)
    line('M-26 -13Q0 -20 26 -13', '#ffdd62', 3.4)
    jewel(p, 0, -23, 7.6)
  })
}

export function iceBadge(p: Brush) {
  const { path, shade, pair, grad, line } = p
  medal(p, ice, () => {
    path('M-24 -7L-38 -34L-15 -26L0 -48L13 -27L37 -34L24 -7Z', shade(-48, -6, ...ice), ink, 3)
    path('M0 -45L-13 -17L0 -23L11 -13ZM-34 -30L-23 -13L-18 -18ZM33 -29L21 -14L18 -19Z', '#eefeff', '')
    path('M-28 -13L0 -22L28 -13L29 7L17 20L0 26L-18 20L-29 7Z', grad(-9, -18, 45, ...ice), ink, 3)
    pair(0, () => {
      path('M3 0L23 -8L20 5L7 6Z', '#1b2a63', ink, 2.4)
      line('M9 2L16 0', '#8affff', 3.3)
      path('M8 17L17 9L16 19Z', '#e7ffff', '#183875', 1.8)
    })
    flake(p, 0, -20, 15)
  })
}

export function poolBadge(p: Brush) {
  const { path, pair, line, shade, grad } = p
  medal(p, jade, () => {
    path('M-16 -22Q-13 -43 10 -47L7 -31Q27 -25 31 -6L43 7L25 6L12 17H-12L-25 6L-43 7L-31 -6Z',
      grad(-6, -30, 55, ...ice), ink, 3.3)
    path('M-23 9Q0 -14 23 9Q0 41 -23 9Z', '#edffff', ink, 2.7)
    path('M-15 9H15L7 17L3 13L-3 18L-7 13L-10 16Z', '#9d2050', ink, 2)
    pair(0, () => {
      path('M1 -14L29 -17L25 -3Q16 7 6 -1Z', shade(-16, 3, '#4b4887', '#15132f', '#117ccb'), '#ffe04a', 3)
      line('M11 -6L17 -12', '#bffffd', 2.7)
    })
  })
}

export function fireflyBadge(p: Brush) {
  const { pair, shade, path, line, grad, star } = p
  medal(p, iris, () => {
    pair(0, () => {
      path('M0 4Q11 -31 42 -33Q39 -6 23 -2Q39 4 31 17Q13 23 0 4Z',
        shade(-32, 17, '#ffffb8','#56ffe3','#5287ff','#ab50fb'), ink, 3.3)
      line('M11 -3L33 -24M14 3L25 10', 'white', 2.9)
    })
    path('M0 -46L9 -15L29 -6L9 1L0 26L-9 1L-29 -6L-9 -15Z',
      grad(-4,-14,39,'#ffffef','#fff03e','#ff8410'), ink, 3.1)
    path('M0 -40V-6L9 -15ZM0 -6V20L-8 1Z', '#f48413', '')
    star(0,-7,12,'white')
  })
}

export function harvestBadge(p: Brush) {
  const { pair, path, shade, grad, line, leaf } = p
  medal(p, lime, () => {
    pair(0, () => {
      leaf(14, 12, 44, .66, lime)
      path('M21 -14L40 -20L29 -1L38 -3L23 10Z', shade(-20, 9, ...gold), bronze, 2.3)
    })
    path('M-24 -15L0 -29L24 -15L19 12L0 25L-19 12Z', grad(-6,-15,44,...red), ink, 3.2)
    pair(0, () => {
      path('M4 -5L19 -9L12 5L5 6Z', '#fffdb4', ink, 2.7)
      line('M7 13L14 8', '#ffc540', 2.3)
    })
    path('M-25 -12L-34 -36L-12 -26L0 -47L12 -26L34 -36L25 -12Q0 -20 -25 -12Z', shade(-45,-11,...gold), ink, 3)
    line('M-26 -29L-11 -21L0 -39L10 -24', '#fffdd5', 2.4)
    jewel(p, 0, -21, 9)
  })
}

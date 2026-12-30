import { ink, type Brush } from '../../festival/brush'
import { lime, tau } from '../../paint'
import { blossom, bronze, bubble, flake, gold, ice, iris, jade, red, tassel, wheat } from './motifs'

// The compact balance display is only 17px across. Keep the central symbols
// broad and use the silhouette, rather than text, to identify each currency.
export function springCurrency(p: Brush) {
  const { move, line, path, grad, shade, box, dot, spark } = p
  move(0, -2, -.17, () => {
    dot(0, 5, 41, shade(4, 46, '#ff9a16', '#b73413', '#ffac18'), ink, 3.8)
    dot(0, 0, 41, shade(-41, 41, ...gold), bronze, 2.5)
    dot(0, 0, 32, grad(-7, -12, 49, '#ff8016', '#ea2517', '#a20735', '#640f31'), '#fff28e', 3)
    for (let i = 0; i < 4; i++) move(0, 0, i * tau / 4, () => {
      path('M0 -31L7 -24L0 -16L-7 -24Z', shade(-31, -16, ...gold), bronze, 1.3)
      line('M14 -23L21 -18L23 -13', '#ffdf52', 3.6)
    })
    box(-13, -13, 26, 26, 4, '#5b1036', shade(-14, 13, ...gold), 7)
    line('M-10 9V-10H9M-36 -4Q-34 -25 -14 -33M14 34L27 26', '#fffeae', 2)
  })
  spark(-26, -28, 9, '#fff191')
}

export function dragonCurrency(p: Brush) {
  const { move, band, path, line, shade, grad, dot, leaf, spark } = p
  move(-2, 0, -.27, () => {
    tassel(p, 0, 29, 0, 1.05)
    band('M-5 -27Q-13 -47 0 -47Q13 -47 5 -27', 4, '#ff625b')
    path('M0 -36L29 -16L34 12L0 37L-34 12L-29 -16Z', shade(-36, 37, ...gold), ink, 3.7)
    path('M0 -29L24 -12L27 10L0 30L-27 10L-24 -12Z', grad(-11, -14, 46, ...jade), '#074a5d', 2.4)
    path('M0 -12L21 10L0 25L-21 10Z', shade(-12, 26, '#faffb6', '#3dd59e', '#0a746f'), '#044a5d', 2.5)
    leaf(-2, 17, 24, -.81, lime)
    line('M0 -10L0 23M-17 4L0 15L17 4', '#fff498', 3)
    dot(0, -16, 6, shade(-21, -10, ...red), '#ffeda1', 2)
    line('M-29 11L-25 -12L-7 -26', '#fffdc7', 2.4)
  })
  spark(29, -13, 7, '#a0ffcf')
}

export function moonCurrency(p: Brush) {
  const { path, line, oval, grad, shade, glow, spark } = p
  glow(0, -1, 51, '#ffeb59ae')
  path('M3 -47C-3 -30 -37 -9 -37 11A37 34 0 0 0 37 10Q37 -13 3 -47Z',
    grad(-11, -6, 54, '#fffbec', '#ffe063', '#ff9309', '#ab2d38'), ink, 3.6)
  path('M3 -35C-1 -21 -30 -6 -30 10A30 28 0 0 0 30 10Q30 -8 3 -35Z',
    shade(-34, 38, '#fff9c3', '#bc69f4', '#7434c0', '#ffa84d'), '#fff9af', 2.5)
  blossom(p, 2, 8, 20, 4)
  oval(-17, -6, 4, 10, '#fffef3', '', 0, .61)
  line('M-22 5L-22 9M9 31Q19 29 24 20', '#ffe9ff', 3.1)
  spark(26, -16, 8, '#fffa96')
}

export function halloweenCurrency(p: Brush) {
  const { move, path, line, shade, sweep, gem, spark } = p
  move(0, 0, -.19, () => {
    path('M-44 -33Q-18 -31 0 -13L-6 0L2 8L-7 31L-19 19Q-39 18 -44 -33Z',
      shade(-32, 31, ...iris), ink, 3.6)
    path('M6 -10Q31 -11 46 -24L40 7L26 20L12 18L1 36L9 6L2 -1Z',
      sweep(5, -11, 35, 21, '#ffda53', '#ff7921', '#bb1753'), ink, 3.6)
    path('M-34 -16L-10 0Q-29 12 -34 -16ZM13 2L36 -7Q29 15 13 2Z', '#230f43', '#fff089', 3.2)
    line('M-38 -24L-24 -20L-13 -13M15 -6L32 -11M9 6L1 32', '#fffa94', 2.8)
    gem(-17, 12, 5, jade)
  })
  path('M-8 -35L7 -41L11 -24L0 -18Z', shade(-40, -18, ...iris), ink, 2.2)
  spark(29, -27, 7, '#ffb74b')
}

export function iceCurrency(p: Brush) {
  const { move, box, shade, path, line, dot, spark } = p
  move(0, -2, -.19, () => {
    box(-38, -35, 74, 70, 5, shade(-34, 31, '#edffff', '#34cafa', '#4140ac'), ink, 3.3)
    line('M-33 -25H28V20', '#3367e0', 3)
  })
  move(2, 2, .18, () => {
    box(-37, -34, 74, 68, 5, shade(-34, 34, '#ffffff', '#a2fcff', '#5096e7'), ink, 3.4)
    box(-30, -26, 60, 52, 3, shade(-26, 27, '#72efff', '#1589ff', '#4341b9'), '#efffff', 2)
    path('M-29 -23L0 4L29 -23V23H-29Z', '#273dc680', '')
    line('M-28 -21L0 4L28 -21', '#54f8ff', 2)
    for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) dot(12 * i, s * 31, 2.6, '#304d8a')
    flake(p, -2, 0, 24)
    dot(23, 18, 12, shade(5, 31, ...red), '#ffec9f', 2)
    line('M17 18L21 22L29 14', 'white', 3.5)
  })
  spark(-28, -30, 7, '#dcffff')
}

export function poolCurrency(p: Brush) {
  const { dot, grad, path, line, shade, spark } = p
  dot(-3, 3, 40, grad(-15, -9, 57, '#ddfffd', '#24e8ff', '#1379e1', '#643bc9', '#ff85df'), ink, 3.7)
  dot(-3, 3, 37, '', shade(-35, 42, '#ffffff', '#57ffe0', '#ffaeed'), 2.6)
  path('M-35 10C-13 20 -16 -20 8 -17Q22 -16 26 0Q15 -9 8 1Q4 10 24 13Q-6 43 -35 10Z',
    shade(-17, 27, '#fcffff', '#86ffff', '#188ffa', '#3851d8'), '#1365ae', 2.8)
  line('M-30 13Q-17 16 -8 -1Q6 -23 19 -7M-15 18Q-4 15 -2 9', '#fff', 3.7)
  line('M-32 -10Q-27 -22 -16 -25M8 34Q21 30 25 22', '#fff4fe', 3.2)
  bubble(p, 30, -29, 13)
  bubble(p, 40, 0, 6)
  spark(-24, -25, 8, '#ffffc3')
}

export function fireflyCurrency(p: Brush) {
  const { move, path, line, shade, grad, gem, spark, glow } = p
  glow(0, 0, 50, '#ae60ffaf')
  for (const [x, y, r, a] of [[-24, 11, 17, -.49], [20, -4, 21, .56], [13, 22, 14, .97]]) {
    move(x, y, a, () => gem(0, 0, r, ['#ecdbff', '#aa70ff', '#5a29d5']))
  }
  move(-7, -7, -.19, () => {
    path('M0 -36L10 -11L33 0L10 10L0 40L-11 11L-33 0L-11 -10Z',
      grad(-6, -8, 43, '#ffffff', '#f2ff62', '#1ef9b3', '#039ab7'), ink, 3.2)
    path('M0 0V-34L10 -11ZM0 0H32L10 10ZM0 0V38L-11 11ZM0 0H-32L-11 -10Z',
      shade(-33, 36, '#e3ff4b', '#1eeab3', '#2773eb'), '')
    line('M0 -31V0L-25 0M0 0L8 9', '#ffffd0', 2.4)
    spark(0, 0, 11, '#fffca5')
  })
  spark(16, -37, 7, '#bbff82')
  gem(-13, 36, 6, ice)
}

export function harvestCurrency(p: Brush) {
  const { move, path, line, shade, spark, leaf, band } = p
  move(-7, 15, .55, () => {
    band('M0 33V-18', 6, '#ffc727', bronze)
    leaf(0, 24, 55, -.78, lime)
    path('M0 22Q6 -14 38 -23Q34 14 0 22Z', shade(-20, 21, ...gold), bronze, 2.6)
    line('M4 18L31 -14', '#fffbb0', 2.5)
    wheat(p, 0, -1, 0, 1.1)
  })
  spark(-16, -23, 8, '#fff680')
}

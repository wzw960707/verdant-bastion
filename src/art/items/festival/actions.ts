import { ink, type Brush } from '../../festival/brush'
import { lime, tau } from '../../paint'
import { blossom, bronze, bubble, firecracker, flake, gold, ice, iris, jade, jewel, red, wheat } from './motifs'

// Keep the gesture on the outside of each silhouette. The same art is used
// in a large poster and on the small, unframed targeting markers.
export function springIgnite(p: Brush) {
  const { move, line, path, shade, grad, glow, band, spark, dot } = p
  glow(0, -1, 50, '#ff641ca1')
  path('M-29 9L-47 -9L-28 -10L-39 -30L-18 -23L-10 -46L1 -30L24 -47L21 -25L44 -33L34 -12L49 0L28 11L37 33L4 19L-27 39Z',
    grad(0, -7, 45, '#fffddd', '#ffe957', '#ff7c09', '#ed2024'), '#851432', 2.7)
  path('M-32 -16L-12 -13L-14 -29L-4 -22L7 -39L12 -18L30 -25L22 -10L39 -4L11 12L-23 7Z',
    shade(-31, 13, '#fffdd1', '#ffda1d', '#ff8206'), '')
  band('M-17 -15Q-17 -35 2 -26Q24 -30 20 -13', 3.1, '#ffa523')
  firecracker(p, -22, 7, .44, 1.08)
  firecracker(p, 23, 6, -.45, 1.1)
  firecracker(p, 0, 11, -.12, 1.43)
  band('M-4 -19Q-8 -32 4 -29', 3.6, '#ffde6c', '#761331')
  glow(5, -29, 21, '#ffef00fe')
  move(5, -29, .15, () => {
    for (let i = 0; i < 6; i++) move(0, 0, i * tau / 6, () => {
      path('M-4 -3L0 -18L4 -3Z', '#fffad1', '')
    })
    dot(0, 0, 7, '#fff')
  })
  line('M-33 -32L-37 -37M31 -34L35 -40M40 12L46 16', '#ffce3c', 4)
  spark(-28, 5, 8, '#ffff8c')
  spark(19, 32, 7, '#ffec96')
}

export function dragonLaunch(p: Brush) {
  const { path, line, shade, grad, sweep, dot, spark, oval, move } = p
  // The hull, tail and forward-facing prow form an S above the white water.
  path('M-16 8C-28 1 -22 -14 -40 -18L-35 -4L-48 -7Q-46 11 -26 23Z',
    shade(-18, 23, ...jade), ink, 3.6)
  path('M-42 5Q-14 15 22 -2L33 18Q13 40 -26 30Q-38 23 -42 5Z',
    shade(3, 31, '#fe713a', '#f01033', '#7c1339'), ink, 3.6)
  line('M-38 9Q-18 17 17 4M-30 22Q-10 31 11 18', '#ffda47', 4)
  for (const x of [-19,-8,3]) move(x, 17 - x*.13, -.85, () => {
    oval(0, 0, 3.4, 9, shade(-8, 8, ...gold), bronze, 1.7)
  })
  path('M16 22Q23 9 7 5L-11 6L-5 -1L-25 -6L-12 -12L-30 -24L-5 -23L-11 -38L14 -24Z',
    sweep(-16, -27, 10, 1, '#ffdf35', '#ff7620', '#e71b16', '#9b113d'), ink, 3.1)
  path('M5 -18Q-19 -25 -24 -43L-8 -35L-7 -46L2 -32L14 -30L17 -17Z', shade(-44, -15, ...gold), ink, 3.1)
  line('M-18 -38Q-9 -30 0 -29', '#fff9c8', 2.5)
  path('M7 24Q20 16 12 5C-15 -7 -6 -29 12 -31Q25 -34 32 -16L44 -13Q53 -1 38 5L27 6Q33 21 19 27Z',
    grad(9, -18, 47, ...jade), ink, 3.6)
  path('M29 -8Q43 -16 46 -8L43 1L32 2L23 8L12 5Q23 3 29 -8Z',
    shade(-11, 9, ...gold), bronze, 2.2)
  path('M14 1Q21 6 38 2L35 10L29 8L26 14Z', '#6f0b39', ink, 2)
  path('M23 4L29 4L26 11Z', '#fffbd5', '')
  dot(39, -6, 2.9, ink)
  oval(16, -14, 9, 10, '#fff5a4', '#132441', 2.4)
  oval(19, -14, 5.2, 7.7, ink)
  dot(17, -17, 2.5, 'white')
  path('M0 -28Q16 -31 26 -19L13 -21L6 -19Z', shade(-30, -18, ...gold), bronze, 2.2)
  line('M1 -15Q0 -6 9 -3M12 10L20 13L14 17', '#baffc5', 2.4)
  path('M-47 20Q-37 22 -33 18Q-20 36 5 28C23 23 26 13 46 14Q29 22 26 35L36 33Q1 54 -31 36Z',
    shade(15, 45, '#ffffff', '#63ffef', '#00bce8', '#2153ae'), ink, 3.3)
  line('M-34 24Q-17 44 11 30Q26 18 37 18M-5 39L10 35', '#e9fffb', 3.3)
  spark(-28, -11, 7, '#afffff')
}

export function moonSummon(p: Brush) {
  const { move, path, line, dot, oval, shade, grad, spark, star, glow } = p
  glow(0, 0, 51, '#ffc85289')
  dot(0, 0, 42, grad(4, -5, 48, '#ca67f1', '#633ccd', '#241967'), ink, 3.6)
  dot(0, 0, 40, '', shade(-40, 40, '#ffefd1', '#ae9aff', '#4835bb'), 2.5)
  star(24, -17, 11, '#ffef76', .15)
  star(9, -29, 5, 'white')
  dot(32, -6, 1.6, '#fff')
  // The ivory rabbit peeks out between the pointed ends of the crescent.
  move(4, 6, -.18, () => {
    for (const [x,y,a] of [[-9,-24,-.25],[5,-20,.22]]) move(x,y,a,() => {
      oval(0, 0, 7.5, 20, shade(-20, 15, '#fff', '#fff4fa', '#ad87f8'), ink, 2.8)
      oval(0, 0, 3.6, 14, shade(-14, 14, '#f55ca4', '#ffc8ca'))
    })
    path('M-22 4Q-21 -15 -2 -14Q13 -16 17 -5Q26 3 19 11Q17 18 0 18Q-23 20 -22 4Z',
      grad(-7, -9, 32, '#fff', '#fff6ef', '#eabff9', '#9160c9'), ink, 3)
    for (const x of [-7, 11]) {
      oval(x, 1, 2.8, 4.3, '#311c52')
      dot(x-1, -.5, 1.2, 'white')
      oval(x + (x < 0 ? -5 : 4), 6, 4, 2.2, '#ff9aa8')
    }
    line('M0 5Q2 8 4 5', '#8a365e', 1.7)
  })
  path('M-12 -44C-41 -5 -2 38 42 3C37 44 -11 59 -36 25Q-51 3 -39 -24Q-32 -39 -12 -44Z',
    shade(-44, 45, '#fffed4', '#ffcc19', '#fff575', '#ffad0b', '#a6360d'), ink, 3.6)
  path('M-17 -37C-42 7 -2 36 37 11C23 36 -7 45 -30 21Q-52 -9 -17 -37Z',
    grad(-21, 1, 55, '#fffede', '#ffed7a', '#ffbc17', '#ff7e0e'), '#ffe583', 1.6)
  line('M-38 -7Q-36 -23 -23 -32M-33 14Q-20 38 4 35M12 33L20 30', '#fffec0', 3.2)
  blossom(p, 26, 23, 12, 4)
  blossom(p, 13, 34, 7, 4)
  spark(-35, -14, 8, '#fffaa0')
  spark(29, -29, 7, '#e9daff')
}

export function halloweenCoat(p: Brush) {
  const { move, path, shade, oval, line, grad, glow, pair, spark, dot } = p
  // Candy twists frame a lit pumpkin. The bent hat leaves room for the eyes.
  pair(0, () => {
    path('M22 2L48 -2L43 10L49 19L40 24L42 36L19 27Z', shade(-2, 36, ...iris), ink, 3.1)
    path('M25 13L44 4L38 13L45 18L26 20L39 29L24 24Z', '#ff8dd9', '')
    line('M31 12L39 8M29 21L37 24', '#ffdda6', 2.3)
  })
  for (const i of [-1, 1, 0]) {
    const x = 18 * i
    oval(x, 14, 19, i ? 25 : 29, grad(x - 5, 0, 42, '#ffe022', '#ff8b04', '#ec370a', '#8c1047'), '#341033', 3.5)
  }
  glow(0, 18, 27, '#ffcb148e')
  pair(0, () => {
    path('M6 10L26 2L22 16L12 17Z', shade(2, 18, '#ffad05', '#fffb86', '#fffee0'), '#3e0f39', 4)
    line('M30 7L31 11', '#ffed8a', 2.4)
  })
  path('M-23 21L-11 25L-8 21L-1 25L6 21L10 25L24 19Q14 33 6 34L4 30H-3L-4 35Q-16 33 -23 21Z',
    '#fff986', '#400f3e', 3)
  move(-4, -10, -.2, () => {
    path('M-31 -1C-15 -26 -8 -43 23 -32L34 -17L18 -21L25 1Z', shade(-34, 2, ...iris), ink, 3.5)
    path('M-17 -10Q-3 -34 21 -29L7 -25L12 -20Q0 -22 -17 -10Z', '#e6a8ffac', '')
    path('M-24 -11Q0 -15 21 -9L25 0H-29Z', shade(-12, 2, ...red), ink, 2)
    path('M-41 3Q-32 -5 -7 -5Q20 -7 43 5C30 11 -25 10 -41 3Z', shade(-5, 10, '#de92ff', '#7e3cd6', '#331663'), ink, 3.2)
    line('M-32 2Q-21 -2 -12 -2M12 -1L23 1', '#fff3f7', 2.3)
    dot(2, -6, 9, shade(-15, 4, ...gold), ink, 2)
    dot(4, -8, 6.2, '#511975')
    spark(26, -23, 6, '#ffc439')
  })
  spark(-34, 12, 7, '#ff8ef7')
}

export function iceGlide(p: Brush) {
  const { move, path, line, shade, sweep, grad, spark } = p
  // Three swept vanes carry the shield forward. Alternate transparent and
  // opaque planes so the facets remain distinct against the blue poster.
  path('M-10 -15L-49 -26L-41 -7L-21 1L-46 -2L-37 13L-13 19L-40 21L-26 33L-4 32Z',
    shade(-26, 32, '#fff', '#55e9ff', '#3189fd', '#4149c7'), '#151e56', 3.4)
  path('M-46 -23L-14 -13L-20 -6ZM-42 1L-15 7L-16 12ZM-36 23L-12 22L-13 27Z', '#e8ffff', '')
  move(6, -2, .23, () => {
    path('M0 -44L37 -25L33 12Q30 28 0 49Q-30 28 -33 12L-37 -25Z',
      sweep(-28, -29, 21, 32, '#ffffff', '#53ecff', '#1d55d0', '#b4feff', '#6068e1'), ink, 3.8)
    path('M0 -40V-30L-26 -18L-33 -23ZM0 43V32L26 9L30 13Z', '#e5ffff', '')
    path('M0 -34L29 -19L25 10L0 36L-25 10L-29 -19Z', grad(-5, -8, 46, '#142798', '#275ce0', '#05d6f8', '#a9ffff'), '#193b8b', 2.8)
    path('M0 -33V0L-27 -18ZM0 0L28 -18L24 9ZM0 0V35L-24 9Z',
      shade(-33, 34, '#58ffff', '#1799ee', '#2329a3'), '')
    line('M-31 -25L0 -40L21 -29M-31 -17L-28 9L-16 22M27 10L18 20', '#eaffff', 3.1)
    flake(p, 0, -2, 26)
    path('M0 -10L7 -3L0 7L-7 -3Z', shade(-10, 6, ...ice), 'white', 2.2)
    line('M0 -9V5L-5 -3Z', '#ffffff99', 1.4)
  })
  spark(-12, -32, 9, '#a9ffff')
  spark(34, 20, 7, '#a9ffff')
  spark(-34, 37, 6, '#a9ffff')
}

export function poolJet(p: Brush) {
  const { path, line, box, shade, sweep, grad, oval, move, dot, spark } = p
  path('M20 -25C23 -37 29 -45 43 -45Q38 -41 38 -35L49 -36Q34 -17 19 -17Z',
    shade(-44, -17, '#e8ffff', '#2bffff', '#138ee8'), '#123365', 3)
  line('M27 -25L35 -33M36 -26L43 -31', 'white', 2.5)
  move(-4, -1, -.5, () => {
    // Trigger guard behind the grip and a translucent tank above the barrel.
    oval(1, 12, 13, 13, '', ink, 8)
    oval(1, 12, 13, 13, '', '#ffbd21', 3.6)
    line('M-1 9L1 17', '#ff566f', 4)
    path('M-26 4L-8 8L-13 37Q-15 43 -33 36L-30 27L-25 23L-28 19Z',
      sweep(-32, 15, -9, 19, '#ff9aca', '#ff2366', '#af134a'), ink, 3.6)
    line('M-25 12L-13 16M-25 21L-15 24M-28 29L-16 33', '#ffbd57', 3)
    box(-27, -31, 47, 23, 11, shade(-31, -8, '#e3ffff', '#3af9ff', '#008cff', '#3352b9'), ink, 3.2)
    path('M-23 -19Q-15 -25 -6 -19T16 -21L12 -13H-18Z', '#47ffb4', '')
    line('M-20 -24Q-17 -28 -8 -27M-2 -27H2', 'white', 3)
    box(-39, -14, 65, 29, 11, shade(-14, 14, '#fffecd', '#ffc82b', '#ff8715', '#c0521c'), ink, 3.6)
    box(-40, -9, 12, 19, 5, shade(-9, 9, ...red), ink, 2.6)
    box(-26, -8, 47, 16, 6, shade(-8, 8, '#acffff', '#0cdde3', '#1358c1'), '#124586', 2.4)
    for (const x of [-18,-9,0]) line(`M${x} -3l-3 6`, '#ffffde', 3.2)
    box(15, -13, 20, 26, 5, shade(-13, 13, '#fff2db', '#ff4b83', '#ae134e'), ink, 3.2)
    box(11, -16, 10, 32, 4, shade(-16, 16, ...gold), ink, 2.6)
    oval(35, 0, 8, 13, shade(-14, 14, ...gold), ink, 2.6)
    oval(36, 0, 4.4, 9, grad(35, 5, 12, '#ecffff', '#18f7fa', '#11439c'), '#451648', 1.6)
    dot(34, -5, 1.6, 'white')
  })
  bubble(p, 29, 19, 9)
  bubble(p, -37, -22, 8)
  spark(8, -36, 7, '#ceffff')
}

export function fireflyLink(p: Brush) {
  const { path, line, grad, sweep, dot, oval, spark, move, band, glow, star, pair } = p
  // Constellation nodes sit behind the firefly rather than across its face.
  path('M-38 -15L29 -35L24 35Z', grad(1, 0, 44, '#674cef', '#38247b', '#211247'), ink, 7.2)
  line('M-38 -15L29 -35L24 35Z', '#c5aaff', 3.6)
  glow(-6, 8, 44, '#7474ff86')
  move(-3, 0, .51, () => {
    pair(0, () => {
      band('M5 -19Q4 -34 12 -38', 2.4, '#bdaaff')
      dot(12, -38, 4.6, '#fff78a', ink, 2.3)
      path('M7 -6C20 -37 43 -29 39 -10Q34 6 11 6Q30 5 32 18Q21 31 7 12Z',
        sweep(12, -23, 26, 19, '#fff', '#9cffff', '#62d0ff', '#7742ed'), ink, 3.3)
      path('M12 1Q22 -19 37 -18Q24 -14 12 1ZM13 9Q24 8 28 18Z', '#fff', '')
      line('M15 0Q29 -5 34 -12', '#1d8bc9', 2.2)
    })
    oval(0, 15, 17, 23, grad(0, 21, 27, '#ffffae', '#d7ff27', '#26d47b', '#1e3258'), ink, 3.5)
    glow(0, 20, 25, '#c9ff02a6')
    oval(0, 20, 13, 14, grad(-4, 16, 19, '#fff', '#fffdb7', '#d7ff37', '#80ef0d'))
    line('M-13 1Q0 11 13 1', '#25134d', 4.5)
    oval(0, -12, 17, 15, grad(-7, -21, 27, '#9664ff', '#392b81', '#171438'), ink, 3.2)
    pair(0, () => {
      oval(6, -12, 3.4, 6, '#afffef')
      dot(6, -14, 2.6, 'white')
    })
    star(-3, 18, 9, '#fff')
  })
  for (const [x,y] of [[-38,-15],[29,-35],[24,35]]) move(x,y,.15,()=>{
    path('M0 -12L4 -4L11 0L4 4L0 12L-4 4L-11 0L-4 -4Z',
      grad(-2, -4, 15, '#fff', '#ffff6b', '#ff9d0c'), '#50267a', 2.4)
    spark(0, 0, 7, '#fcff77')
  })
}

export function harvestReap(p: Brush) {
  const { path, move, box, shade, sweep, line, spark, leaf } = p
  leaf(0, 21, 55, -.93, lime)
  wheat(p, 2, 18, -.48, .95)
  wheat(p, -2, 19, .05, 1.08)
  leaf(5, 21, 44, .56, lime)
  move(0, 0, .82, () => {
    box(-8, -2, 16, 59, 6, sweep(-8, 0, 8, 0, '#923635', '#ffb94c', '#a73819', '#5c1830'), ink, 3.4)
    for (const y of [17,25,33,41]) line(`M-6 ${y}l12 -4`, '#ffb033', 3.6)
    box(-11, 46, 22, 10, 4, shade(46, 56, ...gold), ink, 2.8)
  })
  // A bright cutting edge, cool steel spine and warm reflected grain.
  path('M-9 2Q36 0 28 -35C61 -11 42 30 3 29L-16 15Z',
    sweep(11, -18, 34, 28, '#fff', '#b9f5ff', '#5187c6', '#e8ffff', '#ffcb57'), ink, 3.5)
  path('M-6 5Q35 3 31 -28C47 5 21 16 -4 14Z', '#fffff0', '')
  path('M32 -26Q52 11 5 19L4 25Q53 22 39 -16Z', '#2677b8', '')
  line('M5 26Q33 25 41 4', '#fffcb8', 2.8)
  path('M-15 13Q-42 6 -46 23L-32 21L-30 31L-12 18L-1 39L4 30L16 34L3 13Z',
    shade(11, 38, ...red), ink, 2.8)
  line('M-35 16L-24 15M-7 20L3 28', '#ffde5f', 2.6)
  jewel(p, -8, 12, 13)
  spark(39, -7, 6, '#ffffa7')
  spark(-27, -24, 7, '#fff183')
}

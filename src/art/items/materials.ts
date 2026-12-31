import { painter, stops, tau, type Ink } from '../paint'

// Keep the cuts broad enough to read in a 14px reward row. Both stones
// have the same ink outline and catch the light from the upper left.
const edge = '#201936'

export function prismStones(c: Ink) {
  const { path, line, shade, glow, star } = painter(c)
  const cut = 'M-46 -12L-28 -35L-12 -39H14L29 -34L46 -12L0 43Z'
  const spectrum = stops(c.createLinearGradient(-39, 0, 39, 0),
    ['#25dfff', '#4effc6', '#fff69a', '#ff957a', '#ff50bc'])
  path(cut, spectrum, edge, 6)

  // Crown, table and the narrow band of reflected light at the girdle.
  path('M-46 -12L-28 -35L-20 -10Z', shade(-35, -10, '#cfffff', '#16a9ff'), '')
  path('M-28 -35L-12 -39H14L29 -34L16 -29H-14Z', '#fffbd8', '')
  path('M-28 -35L-14 -29L-20 -10ZM-14 -29L0 -10L16 -29Z', '#ffffff79', '')
  path('M-14 -29L-20 -10L0 -9Z', shade(-29, -9, '#00bfbd', '#83ffe1'), '')
  path('M16 -29L29 -34L21 -10Z', '#ff5c72', '')
  path('M29 -34L46 -12L21 -10Z', shade(-34, -10, '#ffdef4', '#fb64eb'), '')
  path('M-46 -12L0 -8L46 -12L0 43Z', shade(-12, 42, '#5747ff', '#bd45ff', '#5134cc'), '')
  path('M-46 -12L-20 -10L0 43Z', shade(-11, 40, '#1645c2', '#00c6ff', '#6944e8'), '')
  path('M-46 -12L-20 -10L-27 9Z', '#42fbef', '')
  path('M-20 -10L0 -8V43Z', shade(-10, 39, '#c6ffff', '#44ccff', '#8652ff'), '')
  path('M0 -8L21 -10L0 43Z', shade(-10, 41, '#ffb9f3', '#ff3796', '#8148ff'), '')
  path('M21 -10L46 -12L0 43Z', shade(-11, 34, '#751ab9', '#f540dc', '#5220c3'), '')
  path('M21 -10L46 -12L27 10Z', '#ff95de', '')
  path('M-27 9L-9 19L0 43ZM27 10L11 14L0 43Z', '#3520a854', '')
  path('M-9 19L0 27L11 14L0 43Z', '#fff7ff60', '')
  line('M-28 -35L-14 -29H16L29 -34M-20 -10L-14 -29M21 -10L16 -29M-20 -10L0 42L21 -10', '#fffefaae', 1.7)
  line('M-45 -12L0 -9L45 -12', '#fffde6', 2.7)
  line(cut, shade(-38, 41, '#fffde0', '#ccffff', '#c085ff'), 2.4)
  glow(-23, -23, 18, '#ffffffaf')
  star(-23, -23, 16, '#ffffff')
  star(29, 7, 8, '#fffbe1')
}

export function elementCore(c: Ink) {
  const { path, line, move, shade, grad, glow, star } = painter(c)
  const shell = 'M0 -47L41 -23.5V23.5L0 47L-41 23.5V-23.5Z'
  const crystal = 'M0 -37L32 -18.5V18.5L0 37L-32 18.5V-18.5Z'
  const gold = shade(-47, 47, '#fffcd6', '#ffc74b', '#d16b22', '#ffdb66', '#b85422')
  path(shell, gold, edge, 6)
  // Polished outer bevel and recessed inner edge of the gold setting.
  for (let i = 0; i < 6; i++) move(0, 0, i * tau / 6, () => {
    path('M0 -47L41 -23.5L33 -19L0 -42Z', i < 3 ? '#a13c2180' : '#fffabbac', '')
    path('M0 -42L36.5 -21L32 -18.5L0 -37Z', i < 3 ? '#ffe395' : '#aa501c', '')
    line('M0 -46V-39', '#8d471f', 1.8)
  })
  line(shell, '#ffe698', 2)
  line('M-40 -23L0 -46L14 -38M39 24L19 35', '#fffed3', 2.3)
  path(crystal, grad(0, 0, 42, '#20ffeb', '#00647f', '#11336a', '#182064'), '#213052', 4.5)
  path('M0 -37L-32 -18.5L-18 -10L0 -23Z', '#a4fff0', '')
  path('M0 -37L32 -18.5L18 -10L0 -23Z', '#1adedd', '')
  path('M32 -18.5V18.5L18 10V-10Z', shade(-18, 19, '#0576ae', '#12e9dd'), '')
  path('M32 18.5L0 37L0 23L18 10Z', '#5dfff1', '')
  path('M0 37L-32 18.5L-18 10L0 23Z', '#0b92ca', '')
  path('M-32 -18.5L-18 -10V10L-32 18.5Z', shade(-19, 18, '#33fff0', '#0786be'), '')
  line(crystal, '#b6fff2', 1.8)
  line('M-18 10V-10L0 -23L18 -10V10L0 23Z', '#052c6966', 2)
  // A luminous four-point nucleus suspended inside the six-sided cut.
  glow(0, 0, 23, '#40ffe6b8')
  path('M0 -26L7 -7L23 0L7 7L0 26L-7 7L-23 0L-7 -7Z', '#ffffdb', '#86fff8', 2)
  path('M0 0L7 7L0 26ZM0 0L-7 -7L-22 0Z', '#83f8ff', '')
  star(0, 0, 19, '#fff')
  star(-26, -21, 11, '#fff')
}

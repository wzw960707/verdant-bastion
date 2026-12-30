import { ink, type Brush } from '../../festival/brush'
import { tau } from '../../paint'

// Short, bright reflections between longer warm and cool half-tones.
export const gold = ['#fffed3', '#ffdc52', '#f4850c', '#ffdf61', '#ab3424']
export const red = ['#ffbd68', '#ff4c27', '#e60a35', '#780d42']
export const jade = ['#edffbf', '#4dffc4', '#00b496', '#035577', '#152760']
export const ice = ['#ffffff', '#91ffff', '#21baff', '#2754d5', '#37277b']
export const iris = ['#ffe6ff', '#d18aff', '#8646f1', '#352371']
export const bronze = '#7a2927'

// Reflections run across a rolled gold surface, not along its long axis.
export function gilt(p: Brush, halfWidth: number) {
  return p.sweep(-halfWidth, 0, halfWidth, 0, '#a7370f', '#ffb023', '#fffcb1',
    '#ffda39', '#fa9314', '#ac421b', '#ffbf33')
}

export function jewel(p: Brush, x: number, y: number, radius: number, palette = jade) {
  const { move, dot, grad, oval, line, shade } = p
  move(x, y, 0, () => {
    dot(0, 0, 11, shade(-11, 12, ...gold), bronze, 2.1)
    dot(0, 0, 8.2, grad(-3, -5, 14, ...palette), ink, 1.6)
    line('M-2 6Q4 7 6 1', palette[1], 1.8)
    oval(-3, -4, 3.4, 1.9, '#fff', '', 0, -.53)
    dot(1, -5, 1, '#fff')
  }, radius / 11)
}

export function blossom(p: Brush, x: number, y: number, size: number, petals = 5) {
  const { move, path, dot, shade, line } = p
  move(x, y, .25, () => {
    for (let n = 0; n < petals; n++) move(0, 0, tau * n / petals, () => {
      path('M0 0C-10 -5 -4 -13 0 -10C4 -13 10 -5 0 0Z', shade(-10, -1, '#ffffde', '#ffdf3b', '#ff6b0b'), '#b84c25', 1)
      line('M-3 -7L-2 -8', '#fffddd', 1.4)
    })
    dot(0, 0, 3.2, '#f65c18', '#ffef87', 1)
    dot(-1, -1, 1.2, 'white')
  }, size / 10)
}

export function tassel(p: Brush, x: number, y: number, angle = 0, size = 1) {
  const { move, line, box, path, sweep } = p
  move(x, y, angle, () => {
    path('M-4 0H4L8 16L3 15L0 19L-8 16Z', sweep(-8, 0, 7, 0, '#a10a32', '#ff6e23', '#fc1331', '#8b0e45'), ink, 2.4)
    line('M-2 5L-4 14M2 6L3 12', '#ffb551', 1.7)
    box(-6, -3, 12, 7, 3, gilt(p, 6), bronze, 1.7)
    line('M-4 -2H1', '#ffffaf', 1.4)
  }, size)
}

export function firecracker(p: Brush, x: number, y: number, angle: number, size: number) {
  const { move, path, shade, sweep, line, oval, star } = p
  move(x, y, angle, () => {
    path('M-13 -21H13V20C13 28 -13 28 -13 20Z',
      sweep(-13, 0, 13, 0, '#a70e37', '#ff6132', '#ff3021', '#df071f', '#870839', '#f42e3e'), ink, 3.2)
    for (const y of [-16, 15]) move(0, y, 0, () => {
      path('M-12 -3Q0 2 12 -3V4Q0 10 -12 4Z', gilt(p, 12), bronze, 1.4)
      line('M-10 -2Q-4 1 2 0', '#fffecb', 1.6)
      line('M-10 6Q0 10 10 6', '#6a082c86', 1.4)
    })
    oval(0, -21, 13, 5, '#ffdc54', ink, 2.4)
    oval(0, -21, 8, 2.6, shade(-24, -18, '#520b36', '#d5320e'))
    path('M0 -9L9 1L0 12L-9 1Z', shade(-8, 11, ...gold), bronze, 1.5)
    star(0, 1, 6, '#fffde3')
    line('M-9 -9V-5M-9 7V11', '#ffd888', 2.2)
    line('M-6 -1V7', '#ffed8577', 1.4)
  }, size)
}

export function flake(p: Brush, x: number, y: number, size: number) {
  const { move, line, dot, grad, path, shade } = p
  move(x, y, 0, () => {
    const branch = 'M0 -24L3 -18L2 -14L8 -18L7 -13L2 -9L2 -4H-2V-9L-7 -13L-8 -18L-2 -14L-3 -18Z'
    for (let i = 0; i < 6; i++) move(0, 0, i * tau / 6, () => {
      path(branch, shade(-23, -5, '#fff', '#e1ffff', '#80edff'), '#16499f', 1.7)
      line('M0 -20V-6', '#fff', 1.8)
    })
    dot(0, 0, 5.4, grad(-2, -2, 10, ...ice), '#ffffff', 2.4)
  }, size / 24)
}

export function bubble(p: Brush, x: number, y: number, size: number) {
  const { move, dot, grad, line, oval, shade } = p
  move(x, y, 0, () => {
    dot(0, 0, 10, grad(-2, -3, 14, '#a5ffff70', '#24caffac', '#3b54db', '#ffaaf4'),
      shade(-10, 10, '#ffffff', '#87fffa', '#ffa6ed'), 1.4)
    oval(-4, -5, 3.8, 2, '#ffffff', '', 0, -.6)
    line('M1 8Q6 7 7 4', '#ffe0ff', 1.5)
    dot(-7, 0, 1.3, 'white')
  }, size / 10)
}

export function wheat(p: Brush, x: number, y: number, angle: number, size: number) {
  const { move, band, oval, shade, line, path } = p
  move(x, y, angle, () => {
    band('M0 16V-44', 4, '#ffb326', bronze)
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) move(0, i * 12 - 37, 0, () => {
      line('M10 -5L13 -15', '#ffdf64', 1.9)
      path('M0 9Q-3 -4 12 -11Q17 5 0 9Z', shade(-10, 9, '#fffcad', '#ffc21e', '#e5560d'), '#962e1e', 2)
      line('M9 -5L5 -1', '#fffbbb', 2.4)
    }, s, 1)
    oval(0, -50, 6, 10, shade(-61, -40, '#ffffbf', '#ffca22', '#fc680d'), bronze, 2)
    line('M-2 -54L-3 -50', '#fffed2', 2.4)
  }, size)
}

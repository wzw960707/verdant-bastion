import { ink, type Brush } from '../../festival/brush'
import { tau } from '../../paint'

// The light bands double back at the edge for reflections in polished metal.
export const gold = ['#fffed0', '#ffdc4b', '#f18413', '#ffdc59', '#b44324']
export const red = ['#ffbc62', '#ff4434', '#de1037', '#810e40']
export const jade = ['#dbffbd', '#3dffbe', '#06b59f', '#075180']
export const ice = ['#ffffff', '#85faff', '#269bff', '#3441a6']
export const iris = ['#ffe6ff', '#cf8aff', '#8750f6', '#382473']
export const bronze = '#822d26'

export function blossom(p: Brush, x: number, y: number, size: number, petals = 5) {
  const { move, oval, dot, shade } = p
  move(x, y, .25, () => {
    for (let n = 0; n < petals; n++) move(0, 0, tau * n / petals, () => {
      oval(0, -5, 4, 5.5, shade(-10, 0, '#ffffdb', '#ffe34d', '#ff8f19'), '#b84c25', 1)
    })
    dot(0, 0, 3.3, '#ff8123', '#ffed7b', 1)
    dot(-1, -1, 1.3, 'white')
  }, size / 10)
}

export function tassel(p: Brush, x: number, y: number, angle = 0, size = 1) {
  const { move, line, box, path, sweep, shade } = p
  move(x, y, angle, () => {
    path('M-4 0H4L8 16L3 15L0 19L-8 16Z', sweep(-7, 0, 7, 0, ...red), ink, 2.4)
    line('M-2 5L-4 14M2 6L3 12', '#ffac50', 1.7)
    box(-6, -3, 12, 7, 3, shade(-3, 5, ...gold), bronze, 1.7)
  }, size)
}

export function firecracker(p: Brush, x: number, y: number, angle: number, size: number) {
  const { move, path, shade, sweep, line, oval, box, star } = p
  move(x, y, angle, () => {
    box(-13, -21, 26, 46, 6, sweep(-13, 0, 13, 0, '#b10d35', '#ff8a3f', '#ff2624', '#b70831', '#720c46'), ink, 3.5)
    for (const y of [-17, 15]) move(0, y, 0, () => {
      path('M-12 -3Q0 2 12 -3V4Q0 9 -12 4Z', sweep(-12, 0, 12, 0, ...gold), bronze, 1.6)
      line('M-10 -2Q-4 1 3 0', '#fffbc3', 2)
    })
    oval(0, -21, 13, 5, '#ffdd62', ink, 2.6)
    oval(0, -21, 8, 2.4, '#8f213d')
    path('M0 -9L9 1L0 12L-9 1Z', shade(-8, 11, ...gold), bronze, 1.4)
    star(0, 0, 6, '#fffce2')
    line('M-9 -10V-6M-9 8V11', '#ffdea4', 2.2)
  }, size)
}

export function flake(p: Brush, x: number, y: number, size: number) {
  const { move, line, dot, grad } = p
  move(x, y, 0, () => {
    for (const [stroke, w] of [['#2455ac', 6.5], ['#f2ffff', 3.8]] as const) {
      for (let i = 0; i < 6; i++) move(0, 0, i * tau / 6, () => {
        line('M0 0V-22M-6 -17L0 -11L6 -17', stroke, w)
      })
    }
    dot(0, 0, 5, grad(-2, -2, 9, ...ice), '#ffffff', 2)
  }, size / 24)
}

export function bubble(p: Brush, x: number, y: number, size: number) {
  const { move, dot, grad, line, oval } = p
  move(x, y, 0, () => {
    dot(0, 0, 10, grad(-2, -3, 14, '#a5ffff70', '#24caffac', '#3b54db', '#ffaaf4'), '#9dffff', 1.4)
    oval(-4, -5, 3.8, 2, '#ffffff', '', 0, -.6)
    line('M1 8Q6 7 7 4', '#ffe0ff', 1.5)
  }, size / 10)
}

export function wheat(p: Brush, x: number, y: number, angle: number, size: number) {
  const { move, band, oval, shade, line } = p
  move(x, y, angle, () => {
    band('M0 16V-44', 4, '#ffb326', bronze)
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) move(0, i * 12 - 37, 0, () => {
      line('M10 -5L13 -15', '#ffed84', 1.8)
      oval(6, 0, 5.8, 11, shade(-9, 8, '#fffbb0', '#ffcc22', '#f2720c'), '#a13923', 2, .65)
      line('M9 -5L6 -2', '#fffabb', 2.3)
    }, s, 1)
    oval(0, -50, 6, 10, shade(-61, -40, '#ffffbf', '#ffca22', '#fc680d'), bronze, 2)
  }, size)
}

import { type Brush, ink } from '../festival/brush'
import { ice, tau } from '../paint'

export const basalt = ['#a98589', '#634254', '#382638', '#1d1928']
export const cobalt = ['#c1edff', '#5ca1e6', '#42429b', '#262353']
export const abyss = ['#ba86ef', '#6845af', '#392466', '#161531']
export const iron = ['#f9ffff', '#a5bbca', '#586783', '#323249']
export const rust = ['#fff0af', '#ee9857', '#ae4236', '#532440']
export const bark = ['#ffdb89', '#b56a40', '#653644', '#392537']
export const rose = ['#fff6cc', '#ff80a9', '#ca215e', '#631651']
export const ivory = '#fffadd'
export const dark = '#17142e'

export function radial(p: Brush, n: number, draw: (i: number) => void, offset = 0) {
  for (let i = 0; i < n; i++) p.move(0, 0, offset + i * tau / n, () => draw(i))
}

export function fire(p: Brush, x: number, y: number, size: number, angle = 0) {
  const { move, path, wash, shade, glow, wing } = p
  move(x, y, angle + wing * .06, () => {
    glow(0, -14, 22, '#ff56199e')
    path('M-3 1C-19 -4 -8 -18 -10 -26Q-4 -22 -5 -16C4 -22 -4 -27 3 -39Q2 -29 10 -22L9 -14L14 -19Q18 -2 5 1Z',
      shade(-37, 0, '#fff5a8', '#ffae23', '#fa3b15', '#97143c'), '#a22b2c', 1.6)
    wash('M-2 -1Q-9 -4 -5 -15L-1 -11Q4 -15 3 -25Q16 -8 4 -2Z', shade(-22, -2, '#fffcd7', '#ffdb42'))
  }, size)
}

export function crystal(p: Brush, x: number, y: number, angle: number, length: number, colors = ice) {
  p.move(x, y, angle, () => {
    p.path('M0 2L-8 -7L-6 -25L1 -40L8 -19L7 -6Z', p.shade(-38, 1, ...colors), ink, 1.8)
    p.wash('M1 -40L1 -18L-6 -25ZM1 -18L7 -6L0 2Z', '#ffffffb5')
    p.wash('M1 -40L8 -19L1 -18L0 2Z', '#34278951')
    p.line('M-5 -23L1 -18L7 -19M1 -18L0 -2', '#fffdeacc', 1.3)
  }, length / 40)
}

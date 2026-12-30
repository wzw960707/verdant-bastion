import type { BossEncounter, BossPart, BossPartId } from '../../game/bosses'
import { type Brush, type Illustration, ink, brass, lacquer, porcelain, midnight, snow, sea } from '../festival/brush'
import { flame, ice, jade, lime, tau, violet, type Ink } from '../paint'
import { basalt, cobalt, abyss, iron, rust, bark, rose, ivory, dark, radial, fire, crystal } from './primitives'

// Details below are in a local frame of radius 14. No part is baked into
// its parent sprite, so its intact, charging and ruined states are separable.
function lens(p: Brush, r: number, colors: string[]) {
  p.dot(0, 0, r, p.grad(-r * .28, -r * .4, r * 1.4, ...colors), ink, 1.8)
  p.oval(-r * .3, -r * .53, r * .4, r * .16, '#ffffffcc', '', 0, -.42)
}

function rim(p: Brush, n: number, colors = brass) {
  const { dot, shade, line } = p
  dot(0, 0, 14, shade(-14, 14, ...colors), ink, 2)
  dot(0, 0, 10.4, dark, ink, 1.5)
  radial(p, n, () => line('M0 -13V-11', ink, 1.4))
}

function snowflake(p: Brush, count: number) {
  radial(p, count, () => {
    p.path('M-1 -3L-2 -8L-5 -10L-2 -10L0 -15L2 -10L5 -10L2 -8L1 -3Z',
      p.shade(-14, -3, ...ice), '#313969', 1.2)
    p.line('M0 -5V-11', ivory, 1.2)
  })
  lens(p, 5, cobalt)
}

function spiral(p: Brush, colors: string[], n: number) {
  radial(p, n, () => {
    p.path('M0 1Q-9 -6 1 -14Q-3 -7 6 -5Z', p.shade(-14, 0, ...colors), ink, 1.2)
    p.line('M-2 -8Q-3 -6 0 -4', ivory, 1)
  }, p.wing * .17)
}

function coil(p: Brush, north: boolean) {
  p.box(-11, -13, 22, 26, 5, p.shade(-13, 13, ...iron), ink, 2)
  for (const y of [-7, 0, 7]) {
    p.box(-13, y - 3.5, 26, 7, 3, p.shade(y - 3, y + 3, ...rust), ink, 1.5)
  }
  lens(p, 9, north ? lacquer : cobalt)
  p.line(north ? 'M-4 4V-4L4 4V-4' : 'M4 -4H-2Q-7 0 0 0Q7 0 2 4H-4', ivory, 2.2)
}

const motifs = {
  gauntlet(p) {
    p.path('M-14 4L-10 -10L1 -14L12 -8L14 6L5 14L-7 12Z', p.shade(-13, 14, ...flame), ink, 2.3)
    p.path('M-9 3L-6 -7L1 -9L8 -5L9 6L3 8L-6 7Z', p.shade(-9, 9, ...basalt), ink, 1.5)
    p.line('M-11 -5L-2 1L4 -11M-2 1L2 5L0 12M3 6L12 4', '#ffda48', 2.2)
  },
  vent(p) {
    p.path('M-14 7L-10 -7L3 -10L12 -4L15 9L3 14L-7 12Z', p.shade(-6, 13, ...basalt), ink, 2)
    p.oval(0, -3, 12, 6.1, '#a81b31', ink, 2, .1)
    p.line('M-10 -2L-6 2L-5 8L-1 3L6 4L8 9L9 1', '#ff952f', 2.6)
    fire(p, 0, 1, .48, -.08)
  },
  furnace(p) {
    rim(p, 6, rust)
    fire(p, 0, 8, .5)
    p.line('M-8 -6L-5 9M8 -6L5 9', '#c47855', 2.2)
  },
  quill(p) {
    p.path('M-12 9Q-16 -10 -1 -14Q16 -11 12 4L3 13Z', p.shade(-13, 13, ...cobalt), ink, 2)
    p.path('M0 -14L-10 2H-2L-6 15L11 -4H3L8 -14Z', p.shade(-11, 12, ...brass), ink, 1.7)
    p.line('M2 -11L-4 -1H2', ivory, 1.5)
  },
  turbine(p) {
    rim(p, 8, iron)
    spiral(p, ice, 5)
    lens(p, 4.6, brass)
  },
  cyclone(p) {
    p.oval(0, 0, 14, 12, dark, '#4f4684', 2)
    spiral(p, cobalt, 3)
    p.line('M-14 2Q-13 -9 2 -9Q13 -7 13 -2M-10 4Q-2 12 11 4', '#89ffff', 1.9)
    lens(p, 5.4, ice)
  },
  scepter(p) {
    p.dot(0, 0, 10, '#318ed8', ink, 2)
    snowflake(p, 6)
  },
  diadem(p) {
    p.path('M-12 7L-11 -8L-5 -3L0 -14L6 -4L11 -8L12 7L0 13Z', p.shade(-14, 14, ...brass), ink, 2)
    p.gem(0, 0, 8, ice)
  },
  mirror(p) {
    p.oval(0, 0, 12.6, 15, p.shade(-14, 15, ...brass), ink, 2.1)
    p.oval(0, 0, 9.2, 12, p.sweep(-6, -8, 6, 8, '#cffafa', '#5596df', '#f1fffe', '#8bc8ee'), ink, 1.3)
    p.line('M-7 1L3 -8M-4 4L6 -5', '#ffffffdb', 1.9)
    p.star(3, 4, 6)
  },
  maw(p) {
    p.dot(0, 0, 14, p.grad(0, 0, 15, dark, '#642378', '#fa6694'), ink, 1.8)
    radial(p, 7, () => {
      p.path('M-5 -12L0 -14L4 -12L-2 -6Z', p.shade(-14, -6, ...porcelain), ink, 1.2)
    }, .21)
    p.line('M-7 -1Q0 -8 5 0Q1 7 -3 3', '#ed64d7', 1.6)
  },
  tendril(p) {
    lens(p, 13, abyss)
    p.path('M-10 0C-10 -12 9 -14 10 -1Q6 13 -4 8Q-11 5 -6 -3Q-3 -7 3 -3L1 1Q-4 -1 -2 3Q7 7 6 -2Q1 -12 -10 0Z',
      p.shade(-9, 8, ...rose), ink, 1.3)
    for (const x of [-5, 0, 5]) p.dot(x, -9 + Math.abs(x) * .4, 1.1, ivory)
  },
  pupil(p) {
    p.path('M-15 1Q0 -22 15 1Q1 21 -15 1Z', p.shade(-10, 10, ...porcelain), ink, 2.1)
    lens(p, 9, rose)
    p.path('M0 -8L4 1L0 8L-3 0Z', ink, '')
    p.dot(3, -3, 2.2, ivory)
  },
  hatch(p) {
    p.path('M-14 -7L0 -15L14 -7V8L0 15L-14 8Z', p.shade(-15, 14, ...iron), ink, 2.1)
    // Recessed hexagonal launch tubes surround the amber pilot light.
    radial(p, 6, () => {
      p.path('M0 -13L4 -11V-6L0 -4L-4 -6V-11Z', dark, '#8d5039', 1.2)
      p.line('M-2 -8L0 -7L2 -8', '#ff9b47', 1.6)
    })
    lens(p, 4.5, brass)
  },
  laser(p) {
    rim(p, 8, rust)
    radial(p, 4, () => {
      p.path('M-4 -13L3 -13L5 -8L0 -6L-5 -9Z', p.shade(-13, -6, ...iron), ink, 1.3)
    }, .32)
    p.glow(0, 0, 13, '#ff297ea8')
    lens(p, 6.8, rose)
    p.line('M-4 1H4', ivory, 2)
  },
  reactor(p) {
    rim(p, 12, iron)
    p.dot(0, 0, 9, p.grad(0, 0, 10, '#fffacf', '#4deee3', '#174f83'))
    radial(p, 3, () => {
      p.path('M-5 -13L4 -13L8 -6L3 -7L0 -4L-4 -7Z', p.shade(-13, -4, ...brass), ink, 1.4)
      p.line('M-2 -10H2', ivory, 1.3)
    }, p.wing * .3)
    p.star(0, 0, 5)
  },
  seed(p) {
    p.oval(0, 2, 8, 11, p.shade(-9, 13, ...brass), ink, 2)
    p.pair(0, () => {
      p.path('M0 13C-2 3 12 3 10 -12Q22 8 0 13Z', p.shade(-11, 13, ...lime), ink, 1.8)
      p.line('M3 9Q9 6 11 -2', '#faff97', 1.5)
    })
    p.line('M0 -8Q-2 -13 -8 -13M0 -8Q3 -13 8 -12', ink, 2.3)
    p.oval(-2, -3, 2, 3.5, ivory, '', 0, .47)
  },
  knot(p) {
    p.dot(0, 0, 13, p.grad(-4, -4, 17, ...bark), ink, 2.3)
    p.line('M-10 5C-15 -11 5 -12 8 -3Q12 11 -1 10Q-10 9 -6 0Q-2 -6 2 -2Q6 3 0 4', '#ffbd66', 2.1)
    radial(p, 3, () => {
      p.path('M-7 -9L-3 -15L-1 -11L4 -13L2 -8L-2 -6Z', p.shade(-15, -6, ...lime), ink, 1.4)
    }, .56)
  },
  sap(p) {
    p.path('M0 -15C4 -10 14 -3 12 5Q11 14 0 15Q-13 14 -12 3Q-12 -4 0 -15Z',
      p.grad(-3, -3, 18, '#fffacf', '#ffc340', '#e76322', '#8a2543'), ink, 2)
    p.leaf(-1, 9, 14, .64, lime)
    p.line('M-8 2Q-8 -2 -3 -6', ivory, 2.2)
    p.star(6, -2, 4)
  },
  hourglass(p) {
    p.path('M-10 -11H10Q10 -4 3 0Q10 4 10 11H-10Q-10 4 -3 0Q-10 -4 -10 -11Z',
      p.sweep(-10, 0, 10, 0, ...sea), ink, 2)
    p.wash('M-7 -7H7L0 -1ZM-8 10L0 5L8 10Z', '#ffce58')
    p.line('M0 -3V6', '#fff899', 1.7)
    p.line('M-6 -6L-4 -4M-6 6L-4 4', ivory, 1.5)
    for (const y of [-12, 12]) p.box(-12, y - 2.3, 24, 4.6, 2, p.shade(y - 2, y + 2, ...brass), ink, 1.6)
  },
  dial(p) {
    rim(p, 12)
    p.dot(0, 0, 9.8, p.shade(-10, 10, ...snow))
    radial(p, 4, () => p.line('M0 -9V-7', ink, 1.8))
    p.line('M-5 -3L0 0', ink, 2.4)
    p.move(0, 0, .55 + p.wing * .75, () => p.line('M0 1V-8', '#ab3337', 1.8))
    p.dot(0, 0, 2.2, '#ffd659', ink, 1.1)
  },
  pendulum(p) {
    p.path('M0 -15L11 0L0 15L-11 0Z', p.shade(-15, 15, ...brass), ink, 2.3)
    p.gem(0, 0, 7, sea)
    p.line('M-10 8Q-15 2 -12 -6M10 8Q15 2 12 -6', '#94ffef', 1.7)
  },
  sun(p) {
    radial(p, 8, () => {
      p.path('M-4 -7L0 -16L4 -7Z', p.shade(-16, -7, ...brass), ink, 1.4)
    }, p.wing * .1)
    lens(p, 9.5, flame)
    p.star(1, 1, 6)
  },
  moon(p) {
    p.dot(0, 0, 14, p.grad(-4, -3, 19, ...midnight), ink, 2)
    p.path('M6 -12C-12 -1 1 11 12 3C8 17 -11 13 -12 1Q-12 -12 6 -12Z',
      p.shade(-12, 12, ...snow), ink, 1.7)
    p.star(5, -4, 6, '#80ffff')
    p.dot(9, 0, 1.3, ivory)
  },
  singularity(p) {
    p.dot(0, 0, 14, p.grad(0, 0, 14, dark, '#a444aa', dark), ink, 2)
    radial(p, 2, i => {
      p.path('M-14 3Q-11 -18 10 -11Q-6 -11 -5 1Z', p.shade(-12, 3, ...(i ? rose : ice)), ink, 1.3)
    }, p.wing * .27)
    p.dot(0, 0, 6, '#0f0924', '#ffd3ef', 1.6)
    p.line('M-15 7Q-1 6 15 -7', ivory, 1.6)
  },
  northPole(p) {
    coil(p, true)
  },
  southPole(p) {
    coil(p, false)
  },
  lodestone(p) {
    p.path('M-13 -6L-4 -14L10 -11L14 4L5 14L-9 10Z', p.shade(-13, 13, ...iron), ink, 2)
    p.pair(0, side => {
      p.path('M0 -9L9 -5L7 7L0 11Z', p.shade(-9, 11, ...(side < 0 ? lacquer : cobalt)), ink, 1.5)
    })
    p.line('M2 -9L-4 1H3L-2 9', ivory, 2)
  },
  rainPearl(p) {
    lens(p, 13, jade)
    p.path('M0 -10Q13 4 0 8Q-12 5 0 -10Z', p.shade(-9, 8, ...ice), ink, 1.6)
    p.star(-2, 3, 4)
    p.line('M-10 5Q0 15 10 5', ivory, 1.5)
  },
  whisker(p) {
    p.oval(0, 0, 14, 11, p.shade(-10, 11, ...sea), ink, 2, -.5)
    p.band('M-10 8Q4 16 10 1C17 -17 -11 -15 -7 -2Q-5 5 2 0', 3, '#ffda62')
    p.dot(2, 0, 3.4, ivory, ink, 1.4)
  },
  riverScale(p) {
    p.path('M-13 -6Q0 -20 13 -6Q12 7 0 15Q-12 8 -13 -6Z', p.shade(-12, 14, ...jade), ink, 2)
    p.line('M-10 -4L0 3L10 -4M-7 4L0 9L7 4', '#fff7a6', 2)
    p.star(0, -5, 5)
  },
  sickle(p) {
    p.dot(0, 0, 12, p.shade(-12, 12, ...lime), ink, 2)
    p.path('M-9 12Q-20 -10 10 -12Q-6 -4 2 10Z', p.shade(-12, 12, ...porcelain), ink, 1.9)
    p.line('M-9 5Q-11 -3 2 -9', ivory, 1.7)
    p.dot(-4, 9, 3, '#ffc545', ink, 1.4)
  },
  saw(p) {
    radial(p, 7, () => {
      p.path('M-6 -6L3 -15L5 -5Z', p.shade(-14, -5, ...lime), ink, 1.5)
    }, p.wing * .2)
    lens(p, 8, abyss)
    p.gem(0, 0, 4, lime)
  },
  compoundEye(p) {
    p.dot(0, 0, 14, dark, ink, 1.8)
    radial(p, 6, () => p.dot(0, -8.5, 4.3, p.grad(-1, -10, 6, ...rose), ink, 1.2))
    lens(p, 5.6, lime)
    p.oval(0, 0, 1.8, 4, ink)
  },
  crusher(p) {
    p.path('M-13 -7L-6 -14L-4 -2L2 1L6 -12Q19 -3 10 9L0 14Q-15 11 -13 -7Z',
      p.shade(-13, 14, ...ice), ink, 2)
    p.line('M-9 -7L-8 1L-2 6M7 -4L5 3', ivory, 2)
    p.dot(0, 9, 3, '#ffc86d', ink, 1.4)
  },
  carapace(p) {
    p.path('M-14 5L-11 -7L0 -14L11 -7L14 5L7 12H-7Z', p.shade(-14, 12, ...cobalt), ink, 2)
    p.path('M-11 -6L0 -2L11 -6L8 4L0 9L-8 4Z', p.shade(-6, 9, ...ice), ink, 1.6)
    p.line('M0 -11V6M-7 -2L0 2L7 -2', ivory, 1.7)
  },
  brine(p) {
    lens(p, 13, cobalt)
    p.line('M-11 0Q-6 -4 0 0T11 0', '#78ffff', 2)
    for (const [x, y, r] of [[-5, 5, 3], [3, 7, 2], [5, -5, 3.4]]) {
      p.dot(x, y, r, '#9bfaff', ivory, 1.3)
    }
  },
  blowhole(p) {
    p.oval(0, 5, 14, 8, p.shade(-3, 13, ...snow), ink, 2)
    p.oval(0, 4, 10, 5, dark)
    p.pair(0, () => {
      p.path('M0 5Q-3 -17 10 -12L14 -6L8 -9L3 5Z', p.shade(-12, 5, ...ice), ink, 1.5)
      p.dot(10, -2, 2, '#73ffff', ink, 1.2)
    })
  },
  echoFin(p) {
    p.path('M-13 4Q-13 -9 10 -12L8 0L14 -2Q11 10 -4 13Z', p.shade(-12, 13, ...cobalt), ink, 2)
    p.line('M-8 2L7 -9M-5 6L4 0', '#91ffff', 2)
    p.line('M3 8Q8 7 9 3M5 13Q13 12 14 5', ivory, 1.9)
  },
  baleen(p) {
    p.oval(0, 0, 14, 12, dark, ink, 2)
    for (const x of [-8, -4, 0, 4, 8]) {
      p.move(x, -7, x * .04, () => p.line('M0 0V16', ivory, 2.5))
    }
    p.path('M-14 -3Q0 -24 14 -3Q1 -8 -14 -3Z', p.shade(-13, -3, ...cobalt), ink, 1.8)
  },
  fluke(p) {
    lens(p, 13, sea)
    p.band('M0 -8V10M-7 -4H7M-11 2Q-1 18 11 2', 2.5, '#ffdb73')
    p.dot(0, -10, 4, dark, '#ffdb73', 2)
    p.pair(0, () => p.path('M6 3L14 -2L13 7Z', '#ffdb73', ink, 1.3))
  },
  periscope(p) {
    rim(p, 6, brass)
    lens(p, 9, sea)
    p.line('M-8 0H-4M4 0H8M0 -8V-4M0 4V8', ink, 1.7)
    p.dot(0, 0, 2.7, '#ff703f', ink, 1)
  },
  harpoon(p) {
    p.dot(0, 0, 12, p.shade(-12, 12, ...rust), ink, 2)
    p.band('M-8 10L4 -4', 3.5, '#ffca57')
    p.path('M-9 -4L10 -11L7 8L3 0L-3 1L-1 -4Z', p.shade(-11, 6, ...iron), ink, 1.7)
    p.line('M1 -3L8 -9', ivory, 1.8)
  },
  fang(p) {
    p.oval(0, 0, 14, 11, p.shade(-10, 11, ...midnight), ink, 2)
    p.pair(0, () => {
      p.path('M2 -7L12 -10Q14 6 4 13Q7 4 2 -7Z', p.shade(-9, 13, ...snow), ink, 1.6)
      p.line('M6 -5L8 2', ivory, 1.6)
    })
  },
  nightEar(p) {
    p.dot(0, -6, 8, dark, '#ffcc61', 2.6)
    p.path('M0 -7L11 2L0 15L-11 2Z', p.shade(-7, 14, ...brass), ink, 1.8)
    p.gem(0, 2, 7, violet)
  },
  howl(p) {
    lens(p, 13, midnight)
    p.pair(0, () => p.line('M5 -8Q14 0 5 8M3 -4Q7 0 3 4', '#92faff', 1.8))
    p.path('M-3 -9L0 -13L3 -9L1 7L4 10L0 14L-4 10L-1 7Z', p.shade(-12, 13, ...snow), ink, 1.3)
  },
  toadstool(p) {
    p.path('M-4 0H5L8 12Q0 16 -8 12Z', p.shade(0, 14, ...porcelain), ink, 2)
    p.path('M-14 1Q-12 -13 0 -14Q13 -12 14 1Q0 9 -14 1Z', p.shade(-14, 4, ...violet), ink, 2)
    p.oval(-4, -6, 4, 2.8, ivory, '', 0, -.5)
    p.dot(7, -3, 2.8, '#ebff7e')
  },
  mycelium(p) {
    lens(p, 13, abyss)
    p.line('M0 -9Q5 -3 0 0L-3 9M0 0L-8 -3L-9 -8M0 0L8 4L11 0M-2 5L-9 6M8 4L6 9', ivory, 2)
    for (const [x, y] of [[0, -9], [-9, -7], [9, 3], [-4, 9]]) p.dot(x, y, 2.6, '#bdff68', ink, 1.2)
  },
  gills(p) {
    p.oval(0, 0, 14, 11, p.shade(-11, 11, ...abyss), ink, 2)
    for (let i = -2; i <= 2; i++) {
      p.move(0, -6, i * .56, () => p.line('M0 1V14', '#ffb6f8', 2))
    }
    p.path('M-14 0Q0 -25 14 0Q0 -6 -14 0Z', p.shade(-13, 0, ...rose), ink, 1.7)
  },
  mortar(p) {
    rim(p, 8, iron)
    p.dot(0, 0, 8, p.grad(0, 0, 8, '#ffef71', '#fa5023', dark))
    fire(p, 0, 6, .44)
  },
  tread(p) {
    p.box(-11, -13, 22, 26, 6, dark, ink, 2)
    for (const y of [-8, 0, 8]) {
      p.move(0, y, 0, () => {
        p.path('M-11 -3L0 -1L11 -3V2L0 5L-11 2Z', p.shade(-3, 4, ...iron), ink, 1.4)
        for (const x of [-8, 8]) p.dot(x, 0, 1.5, '#ff943f', ink, 1)
      })
    }
  },
  ram(p) {
    p.path('M-14 -7L0 -13L14 -7L12 8L0 14L-12 8Z', p.shade(-13, 14, ...lacquer), ink, 2)
    p.path('M-12 2L0 -14L12 2L0 10Z', p.shade(-14, 10, ...iron), ink, 1.8)
    p.wash('M0 -12L10 2L0 8Z', '#39234085')
    p.line('M-8 1L0 -9V6', ivory, 1.7)
  },
  dust(p) {
    p.oval(0, 1, 11, 13, p.shade(-12, 14, ...violet), ink, 2)
    p.path('M-9 -13L0 -10L9 -13L5 -5H-5Z', p.shade(-13, -5, ...snow), ink, 1.6)
    p.star(-3, 1, 6)
    p.star(4, 6, 4, '#99ffff')
    p.dot(-6, 8, 1.7, ivory)
  },
  ocellus(p) {
    p.oval(0, 0, 14, 12, p.shade(-12, 12, ...violet), ink, 2, -.6)
    p.oval(0, 0, 10, 8, dark, '#73ffff', 1.7, -.6)
    p.star(0, 0, 7, '#ffabea', p.wing * .2)
    p.dot(-4, -3, 2.2, ivory)
  },
  cocoon(p) {
    p.oval(0, 0, 10.5, 14, p.shade(-14, 14, ...snow), ink, 2)
    p.line('M-8 -8L9 5M-10 -2L6 10M-7 9L10 -2M-9 3L7 -9', '#7965b8', 1.8)
    p.line('M-6 -9L9 2M-8 6L8 -6', ivory, 1.5)
  },
  sting(p) {
    p.path('M-12 -10L-2 -14Q20 -8 6 14Q4 0 -8 -1Z', p.shade(-14, 14, ...brass), ink, 2)
    p.line('M-2 -10Q9 -6 8 3', ivory, 1.8)
    p.path('M-6 1Q3 12 -6 13Q-15 12 -6 1Z', p.shade(1, 13, ...violet), ink, 1.5)
  },
  sandPincer(p) {
    p.path('M-12 6Q-16 -7 -3 -14L-5 -4L0 1L7 -3L11 -11Q20 5 3 14Z', p.shade(-13, 14, ...brass), ink, 2)
    p.path('M-4 2L5 -8L3 2L10 0L4 8Z', p.shade(-8, 8, ...flame), ink, 1.4)
    p.line('M-9 2L-7 6L0 10', ivory, 1.7)
  },
  voltaic(p) {
    p.dot(0, 1, 12, p.shade(-11, 13, ...midnight), ink, 2)
    p.pair(0, () => crystal(p, 2, 9, .59, 20, violet))
    crystal(p, 0, 11, 0, 26, brass)
    p.line('M2 -9L-4 0H3L-2 8', ivory, 2)
  },
  shard(p) {
    p.path('M-13 2L-5 -12L9 -12L14 3L3 14L-8 10Z', p.sweep(-9, -7, 8, 8, ...ice, ...violet), ink, 2)
    p.wash('M-5 -11L1 2L9 -11ZM1 2L3 13L-8 9Z', '#ffffffe0')
    p.line('M-12 2H1L9 -11M1 2L12 3M1 2L-7 9', ivory, 1.6)
    p.star(-5, -4, 5)
  },
  fork(p) {
    p.oval(0, -4, 13, 8, dark, ink, 2)
    p.path('M-4 -8H4L3 3L9 13L0 8L-9 13L-3 3Z', p.shade(-8, 13, ...rose), ink, 1.7)
    p.line('M0 -6V4', '#ffc1cf', 1.8)
  },
  prism(p) {
    const facets = [rose, ice, violet]
    p.dot(0, 0, 14, dark, ink, 2)
    radial(p, 6, i => {
      p.path('M0 -2L-6 -10L0 -14L6 -10Z', p.shade(-14, -2, ...facets[i % facets.length]), ink, 1.3)
      p.line('M0 -12V-6', ivory, 1.2)
    }, p.wing * .15)
    lens(p, 5, rose)
  },
} satisfies Partial<Record<BossPartId, Illustration>>

// Rush parts reuse the same visual motifs, with their own hit circles and state.
const organs: Record<BossPartId, Illustration> = {
  ...motifs,
  royalCell: motifs.hatch, waxComb: motifs.compoundEye, beeNeedle: motifs.sting,
  bellows: motifs.vent, crucible: motifs.furnace, mallet: motifs.gauntlet,
  iceSkate: motifs.sickle, bowTie: motifs.prism, iceCrown: motifs.diadem,
  spool: motifs.turbine, sail: motifs.quill, streamer: motifs.whisker,
  auger: motifs.saw, goggles: motifs.periscope, shovel: motifs.crusher,
  keystone: motifs.lodestone, doorKnocker: motifs.maw, threshold: motifs.ram,
  lipPetal: motifs.maw, nectar: motifs.sap, dreamRoot: motifs.tendril,
  emberEgg: motifs.sun, crest: motifs.quill, tailFan: motifs.dust,
  fresnel: motifs.periscope, signalFlag: motifs.echoFin, fogHorn: motifs.blowhole,
  warDrum: motifs.reactor, drumstick: motifs.pendulum, gong: motifs.dial,
  blackPawn: motifs.pendulum, knightHelm: motifs.carapace, kingCross: motifs.diadem,
  bloodGoblet: motifs.maw, batWing: motifs.nightEar, bloodDrop: motifs.pupil,
  antler: motifs.whisker, garland: motifs.seed, lotusHoof: motifs.knot,
  bombard: motifs.mortar, plastron: motifs.carapace, powder: motifs.furnace,
  nerve: motifs.rainPearl, filament: motifs.tendril, lightSac: motifs.brine,
  needle: motifs.pendulum, azimuth: motifs.dial, gimbal: motifs.turbine,
  spinneret: motifs.mycelium, venomFang: motifs.fang, eggCluster: motifs.cocoon,
  padlock: motifs.hatch, coinStack: motifs.dial, chestTooth: motifs.fang,
  mossMask: motifs.knot, stoneWing: motifs.riverScale, idolBase: motifs.ram,
  hoof: motifs.gauntlet, horn: motifs.fang, noseRing: motifs.periscope,
  tusk: motifs.harpoon, frostFlipper: motifs.echoFin, flukes: motifs.fluke,
  electrode: motifs.voltaic, positiveFin: motifs.northPole, negativeFin: motifs.southPole,
  coupler: motifs.ram, whistle: motifs.blowhole, boiler: motifs.furnace,
  astrolabe: motifs.dial, scroll: motifs.hourglass, thirdEye: motifs.pupil,
  helix: motifs.cyclone, eyeStalk: motifs.ocellus, slime: motifs.sap,
  wick: motifs.furnace, runePaper: motifs.shard, tassel: motifs.gills,
  hook: motifs.sickle, skull: motifs.maw, broadside: motifs.mortar,
  tuningPin: motifs.pendulum, soundHole: motifs.howl, strings: motifs.baleen,
  sandEye: motifs.pupil, scarab: motifs.carapace, sundial: motifs.dial,
  corona: motifs.diadem, redGiant: motifs.sun, darkStar: motifs.singularity,
}

// The circle is drawn in the part's own coordinate system. Its centre never
// follows the idle animation, so a telegraph is always a reliable aim point.
export function drawPart(c: Ink, p: Brush, boss: BossEncounter, part: BossPart, charge: number, rich: boolean) {
  const { move, dot, line, glow, path, shade, spark } = p
  const charging = boss.warning?.partId === part.id
  const hit = part.hitUntil > boss.time
  const color = boss.definition.color
  move(part.x, part.y, 0, () => {
    if (!part.hp) {
      // A split, empty socket stays legible without colour or particles.
      path('M-14 -3L-9 -12L-2 -10L5 -14L14 -5L11 5L5 13L-4 10L-12 7Z',
        shade(-13, 13, ...basalt), ink, 2.1)
      path('M-9 -4L-3 -8L7 -6L9 3L2 9L-6 5Z', dark, ink, 1.2)
      line('M-11 -8L1 -2L-3 2L10 8M-7 11L-3 2M1 -2L7 -12', '#bfa1a3', 1.7)
      if (hit && rich) radial(p, 5, () => spark(0, -16, 3.8, '#ffb965'))
      return
    }
    if (rich && charging) glow(0, 0, 24 + charge * 4, color + 'cc')
    organs[part.id](p)
    if (part.hp < part.max) {
      // Health drains clockwise. The warning chevrons lie outside this ring.
      const arc = new Path2D()
      arc.arc(0, 0, 16, -tau / 4, tau * (part.hp / part.max - .25))
      dot(0, 0, 16, '', dark, 4)
      c.strokeStyle = part.hp * 3 < part.max ? '#ff744b' : '#b7ff82'
      c.lineWidth = 2.5
      c.stroke(arc)
    }
    if (charging) {
      const offset = -24 + 4 * charge
      radial(p, 4, () => move(0, offset, 0, () => {
        path('M-5 -3H5L0 3Z', '#fff9a2', '#751b34', 1.9)
      }), Math.PI / 4)
      dot(0, 0, 17.5, '', '#ff5548', 1.6)
    }
    if (hit) {
      dot(0, 0, 14, '#fff5c785', ivory, 2)
      if (rich) spark(-7, -6, 10, color)
    }
  }, part.radius / 14)
}

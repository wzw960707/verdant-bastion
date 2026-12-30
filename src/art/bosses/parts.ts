import type { BossEncounter, BossPart, BossPartId } from '../../game/bosses'
import { type Brush, type Illustration, ink, brass, porcelain, midnight, snow, sea } from '../festival/brush'
import { flame, ice, lime, tau, type Ink } from '../paint'
import { basalt, cobalt, abyss, iron, rust, bark, rose, ivory, dark, radial, fire } from './primitives'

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

const organs: Record<BossPartId, Illustration> = {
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

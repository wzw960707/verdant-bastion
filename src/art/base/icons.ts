import { createElement as h, type ReactNode } from 'react'
import type { Building, BuildingId } from '../../game/base'
import { at, box, dot, fill, ink, line, mirrored, path, rotate, shade } from './palette'

// Derive the union from the buildings. A new per-level effect needs its own
// artwork, even when the corresponding building starts out at level zero.
export type BaseBonusKey = { [B in Building as B['id']]: keyof B['perLevel'] }[BuildingId]

const ice = '#b4fbff', snow = '#fffdeb', gold = '#ffd366', amber = '#ed9033'
const shine = fill('M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8Z', snow)
const star = path('M0-14L4-5 14-4 7 3 9 13 0 8-9 13-7 3-14-4-4-5Z', gold, shade)

function dew(x: number, y: number, s: number) {
  return at(x, y, s,
    path('M0-15C-2-10-12-3-12 4A12 11 0 0 0 12 4C12-3 2-10 0-15Z', '#36d6ed', '#173652'),
    fill('M-10 7Q2 11 9-3Q14 6 5 12Q-5 16-10 7', '#2582d5'),
    line('M-7 4Q-8 1-3-5', snow, 3), line('M5 9L8 6', ice, 2))
}

const heart = at(0, 0, 1,
  path('M0 14Q-15 4-15-5C-15-14-5-16 0-9C5-16 15-14 15-5Q15 4 0 14Z', '#ff6576', shade),
  fill('M-12 0Q-1 8 13-6Q14 2 0 12Z', '#cf335b'),
  line('M-11-5Q-11-10-6-9', snow, 2.7), line('M4 7L8 3', '#ffc3b3', 2))
const cross = path('M-3-9H3V-3H9V3H3V9H-3V3H-9V-3H-3Z', snow, '#216751', 1.7)
const coin = at(0, 0, 1,
  dot(0, 1, 14, '#c26323', shade, 2), dot(0, -1, 13, gold, '#ffc54d', 1.3),
  dot(0, -1, 9.8, amber, '#ad5425', 1.5),
  path('M-6 5Q-8-6 6-8Q8 4-6 5Z', '#fff598', '#b95c24', 1),
  line('M-5 4L1-2', '#ec952b', 1.8), line('M-11-5Q-8-13 1-13', snow, 2),
  at(10, 5, .55, shine))
const sprout = at(0, 0, 1,
  path('M0 5Q-13 5-15-8Q-1-9 0 5Z', '#80d95c', ink),
  path('M-1 2Q-2-12 14-14Q15 2-1 2Z', '#b8f879', ink),
  fill('M0 1L12-10Q11 0 0 1', '#39b76b'),
  line('M-1 13Q-3 2 7-6M-1 4L-9-3', '#e2ffac', 2.4))

// Facets are drawn as solid areas so the small glyphs stay crisp even in
// scaled game frames. The same nodes are safe to share between SVGs.
const bonuses = {
  startDew: at(0, 0, 1, dew(-2, 0, .94), at(9, -7, .85, shine)),
  attack: at(0, 0, 1, rotate(43,
    path('M-5 6V-11L0-19 5-11V6Z', '#83d9f3'),
    fill('M0-16L-4-10V5H0Z', snow), line('M0-9V4', '#4d87b0', 1.5),
    box(-2.8, 7, 5.6, 11, '#d96a3d', 1, ink),
    path('M-11 2L0 5 11 2 9 8H-9Z', gold, shade, 1.6),
    dot(0, 6, 3, '#ff5b3b', shade, 1.4), dot(0, 17, 3.3, gold, ink))),
  health: heart,
  dewRate: at(0, 0, 1,
    line('M10-8A13 13 0 1 0 13 3', '#82f7c3', 3.1),
    fill('M14-14L14-3 4-6Z', '#ddffa9'), dew(0, 0, .6)),
  sourceDew: at(0, 0, 1,
    path('M-6-12H6V-5Q13-1 13 5Q13 15 0 15Q-13 15-13 5Q-13-1-6-5Z', '#4377bd', ice, 1.8),
    fill('M-10 3Q-5-2 0 2T10 2Q14 13 0 13Q-13 13-10 3Z', '#42e6ec'),
    box(-8, -15, 16, 5, gold, 2, shade, 1.5), line('M-8 5L-6 8', snow, 2.6), dot(4, 6, 2, snow)),
  forgeDiscount: at(0, 0, 1,
    path('M-14 3L2-13H14V-1L-2 15Z', gold, shade),
    fill('M-12 3L2-11H12L-7 8Z', '#fff2a7'), dot(8, -7, 2.6, shade),
    path('M-8 2L-2-4 4 2-2 9Z', '#bc62df', '#964746', 1.5), fill('M-6 2L-2-2V4Z', snow)),
  evolutionDiscount: at(0, 0, 1,
    path('M0-15L14-3V5L0-3-14 5V-3Z', '#67eeac', ink),
    fill('M0-13V-5L-12 2V-3Z', '#e4ffa4'),
    path('M0 1L13 8V15L0 9-13 15V8Z', '#31bfba', ink),
    fill('M0 3V7L-12 13V9Z', '#adffe1')),
  coins: coin,
  growth: at(0, 0, 1, sprout, at(9, 8, .79,
    dot(0, 0, 9, '#29626b', gold, 2.6), line('M0-5V0L4 2', snow, 2.5))),
  xp: at(0, 0, 1,
    path('M-10-1H10L12 15 0 10-12 15Z', '#a47cff', shade),
    at(0, -3, .94, star, fill('M0-12V1L-11-3-3-4Z', snow), fill('M0 1L7 10 0 6-7 10Z', amber))),
  tokens: at(0, 0, 1, rotate(-24,
    path('M-14-10H14V-4Q8 0 14 4V10H-14V4Q-8 0-14-4Z', '#e978b1', shade),
    line('M-11-7H11M-11 7H11', '#ffe2c1', 2),
    at(0, 0, .52, star))),
  waveDew: at(0, 0, 1, dew(0, -4, .75),
    line('M-14 7Q-8 2-1 7T14 6', ice, 3.4), line('M-12 12Q-7 8-1 12T12 11', '#40bdff', 3)),
  victoryCoins: at(0, 0, 1,
    mirrored(path('M1 13Q-13 15-15-4L-9-1-10-9Q-3-7 1 13Z', gold, shade, 1.6)),
    at(0, -4, .79, coin)),
  healing: at(0, 0, 1, dot(0, 0, 14, '#38cd91', ink, 2),
    fill('M-12 1Q1 9 12-6Q17 11 0 13Q-10 13-12 1', '#15957b'),
    line('M-11-5L-7-10', '#b4ffb6', 2), cross),
  entryHeal: at(0, 0, 1, at(-2, -1, .9, heart), at(7, 6, .94, cross)),
} satisfies Record<BaseBonusKey, ReactNode>

const crystal = at(0, 0, 1,
  mirrored(path('M0 13L-12 8-15-4-9-9 0 0Z', '#9967ec', shade, 1.5),
    fill('M-13-4L-9-7-4 4Z', '#f5c4ff')),
  path('M0-15L8-5 6 7 0 14-6 7-8-5Z', '#af8aff', shade, 1.8),
  fill('M0-13L-7-5-2 4Z', ice), fill('M0 12L-2 4 7-5 5 6Z', '#714fe4'),
  line('M-6-5L-2 4 6-5', '#ffdfff', 1.4), at(4, -8, .68, shine))

const icons = {
  ...bonuses, crystal, sprout,
  summary: at(0, 0, 1, at(-3, 0, 1.15, fill('M0-13Q2-2 11 0Q2 2 0 13Q-2 2-11 0Q-2-2 0-13Z', gold)),
    at(10, -9, .75, shine), at(10, 9, .52, shine)),
  crown: at(0, 0, 1,
    path('M-11 8L-15-9-6-3 0-13 6-3 15-9 11 8Z', gold, shade),
    fill('M-12-6L-5 0 0-10V6H-10Z', '#fff0a2'),
    path('M0-4L4 1 0 6-4 1Z', '#f25852', shade, 1.3), box(-11, 9, 22, 4, amber, 1, shade, 1.6)),
}

export function BaseIcon({ name }: { name: keyof typeof icons }) {
  return h('svg', {
    className: 'sb-icon', viewBox: '-17 -17 34 34', 'aria-hidden': true,
    'data-icon': name, strokeLinecap: 'round', strokeLinejoin: 'round',
  }, icons[name])
}

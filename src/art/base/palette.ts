import { createElement as h, Fragment, type ReactNode } from 'react'
import type { BuildingId } from '../../game/base'

// The façade faces the viewer. Sunlight falls from the upper left across the
// same ground plane in all eight scenes. The last two colours are sky and mist.
export const palettes = {
  hall:       ['#8affbe', '#46d395', '#15836a', '#103d4d', '#428ebc', '#ffe2a0'],
  training:   ['#ffb375', '#ff8551', '#cf3e35', '#652339', '#bd6069', '#ffdd8b'],
  lab:        ['#86ffff', '#53d3ff', '#3265c3', '#222c65', '#1f265a', '#82e4f6'],
  workshop:   ['#ffc269', '#ffa14a', '#c44427', '#5b2641', '#4c315f', '#ffa868'],
  warehouse:  ['#ffe68a', '#ffc454', '#bf6e27', '#643743', '#3989ae', '#ffebac'],
  museum:     ['#dfbfff', '#c49bff', '#7452c8', '#342959', '#382f74', '#f8bddc'],
  expedition: ['#9be9ff', '#46c0ef', '#1674b9', '#283960', '#3276be', '#fff0b7'],
  garden:     ['#ffb9d9', '#ff80a6', '#c94278', '#5b315f', '#62adb9', '#fff0b7'],
} as const satisfies Record<BuildingId, readonly string[]>

export const ink = '#172c39', cream = '#fff3ca', brass = '#ffd06d', shade = '#302438'
export const path = (d: string, fill: string, stroke = ink, strokeWidth = 2) =>
  h('path', { d, fill, stroke, strokeWidth })
export const fill = (d: string, color: string) => h('path', { d, fill: color })
export const line = (d: string, stroke: string, strokeWidth = 1.5) =>
  h('path', { d, stroke, strokeWidth, fill: 'none' })
export const oval = (cx: number, cy: number, rx: number, ry: number, fill: string, stroke = 'none', strokeWidth = 1.6) =>
  h('ellipse', { cx, cy, rx, ry, fill, stroke, strokeWidth })
export const dot = (x: number, y: number, r: number, color: string, edge?: string, width?: number) =>
  oval(x, y, r, r, color, edge, width)
export const box = (x: number, y: number, width: number, height: number, fill: string, rx = 0, stroke = 'none', strokeWidth = 1.8) =>
  h('rect', { x, y, width, height, fill, rx, stroke, strokeWidth })
export const at = (x: number, y: number, scale: number, ...children: ReactNode[]) =>
  h('g', { transform: `translate(${x} ${y}) scale(${scale})` }, ...children)
export const rotate = (angle: number, ...children: ReactNode[]) => h('g', { transform: `rotate(${angle})` }, ...children)
export const motion = (className: string, ...children: ReactNode[]) => h('g', { className }, ...children)
export const repeat = (count: number, draw: (index: number) => ReactNode) =>
  Array.from({ length: count }, (_, i) => h(Fragment, { key: i }, draw(i)))
export const mirrored = (...children: ReactNode[]) =>
  h(Fragment, null, ...children, h('g', { transform: 'scale(-1 1)' }, ...children))

export function materials(id: BuildingId, level: number, prefix: string) {
  const [tint, light, mid, dark, sky, haze] = palettes[id]
  const pigments = {
    sky: [sky, haze, '#fff2c8'], roof: [tint, light, mid, dark], wall: ['#fff5c9', '#f3c784', '#af5d49'],
    ivory: ['#ffffe3', '#ecdec5', '#968596'], gold: ['#fff7b6', '#ffe485', '#ffb341', '#c56929', '#ffcd62'],
    wood: ['#efaa62', '#ac5838', '#572637'], steel: ['#ebfffa', '#a5cdd7', '#678ba3', '#36506b', '#89b0b8'],
    slate: ['#86b0a8', '#395872', '#22293f'], grass: ['#bbdb69', '#6ba74e', '#235e49'],
    glass: ['#f4ffff', tint, light, mid, dark], berry: ['#fffada', '#ff89a1', '#bb2867'],
    fire: ['#fffac1', '#ffc041', '#ef5021'], water: ['#b0fff5', '#44d9d2', '#336f9d'],
    panes: level ? ['#ffa333','#ffdf67','#ffffcb'] : ['#112940','#345170','#80b7bd'],
    leaf: ['#c7ec78', '#5cb869', '#19705a'], forest: ['#548a68','#1e6458','#123749'],
  }
  const halos = { halo: tint, lamp: '#ffd05c', sun: '#fff7bd', shadow: '#0c293c', steam: '#fffbe4' }
  type Material = keyof typeof pigments | keyof typeof halos
  const p = (name: Material) => `url(#${prefix}-${name})`
  const defs = h('defs', null,
    Object.entries(pigments).map(([name, colors]) => h('linearGradient', {
      key: name, id: prefix+'-'+name, x1: 0, y1: 0,
      x2: name === 'sky' ? 0 : name === 'roof' || name === 'glass' ? .6 : .28, y2: 1,
    }, colors.map((stopColor, i) => h('stop', { key: i, stopColor, offset: i/(colors.length-1) })))),
    Object.entries(halos).map(([name, stopColor]) => h('radialGradient', { key: name, id: prefix+'-'+name },
      h('stop', { stopColor, stopOpacity: .94 }), h('stop', { offset: .46, stopColor, stopOpacity: .42 }),
      h('stop', { offset: 1, stopColor, stopOpacity: 0 }))),
  )
  const spark = (x: number, y: number, size: number) => at(x,y,size,
    fill('M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9Z', '#fffde0'))
  const gem = (x: number, y: number, size = 1) => at(x,y,size,
    path('M0-14L9-3 6 8 0 14-7 7-9-3Z', p('glass'), shade, 2),
    fill('M-8-3L0-13-3 0 0 12-6 6Z', '#fffc'), fill('M-3 0L8-3 0 13Z', dark+'a6'),
    fill('M0-12L8-3 2-2ZM0 12L8-3 5 7Z',tint),
    line('M-8-3L-3 0 7-3M-3 0L0-12', '#fffbd9', 1.2),dot(-4,-3,1.55,'#fff'))
  const pane = (x: number, y: number, size = 1) => at(x,y,size,
    level > 0 && dot(0,-8,18,p('lamp')),
    path('M-6 1V-14Q0-25 6-14V1Z', p('panes'), shade, 3),
    fill('M-5-12L2-16 5-13-5-4Z','#fff8'),
    line('M0-17V1M-5-8H5', '#513348', 1.6),
    line('M-8-7V-14Q-6-19 0-21',cream,1.6),
    box(-8,1,16,4,p('ivory'),1,shade,1.3))
  const pennant = (x:number,y:number,size = 1) => at(x,y,size,
    line('M0 0V-40', ink, 4.5), line('M0 0V-41', brass, 2.1),
    path('M1-38C14-45 22-30 38-37L30-27 37-19C21-11 15-27 1-19Z',p('roof'),shade,1.6),
    fill('M17-36Q24-32 31-34L22-29 30-19 17-23Z',dark+'91'),
    line('M3-36Q12-39 21-33T34-34',cream,1.5), fill('M11-35L17-29 11-24 6-29Z',cream),
    dot(0,-41,3,p('gold'),shade,1.2))
  const cog = (x:number,y:number,size:number,reverse = false) => at(x,y,size,
    motion(level ? reverse ? 'sb-turn-back' : 'sb-turn' : '',
      repeat(10,i => rotate(i*36, box(-3.7,-26,7.4,9,p('gold'),1.3,shade,1.5))),
      dot(0,0,20,p('gold'),shade,2.5), dot(0,0,14,dark,shade),
      line('M-18 0A18 18 0 0 1 6-17',cream,2.2),
      repeat(5,i=>rotate(72*i,line('M0-14V-3',brass,4))),
      dot(0,0,7,p('gold'),shade),dot(0,0,3,ink)))
  const rune = (x:number,y:number,size:number) => at(x,y,size,
    dot(0,0,23,p('halo')), line('M0-15L10 0 0 15-10 0ZM-5 0L0-7 5 0 0 7Z',tint,3.3),
    line('M0-15L10 0 0 15-10 0Z',cream,1.3), dot(0,0,1.9,'white'))
  return { id, level, tint, light, mid, dark, sky, haze, p, defs, spark, gem, pane, pennant, cog, rune }
}

export type Materials = ReturnType<typeof materials>

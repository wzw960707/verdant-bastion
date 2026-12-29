import { createElement as h, Fragment, type ReactNode } from 'react'
import type { BuildingId } from '../../game/base'

// The façade faces the viewer. Sunlight falls from the upper left across the
// same ground plane in all eight scenes. The last two colours are sky and mist.
export const palettes = {
  hall:       ['#8affbe', '#3bb88a', '#146658', '#103d4d', '#548ab8', '#ffe2a0'],
  training:   ['#ffb375', '#ec6745', '#a93834', '#592744', '#d17b6c', '#ffdd8b'],
  lab:        ['#86ffff', '#45bcef', '#355baf', '#263266', '#283268', '#82e4f6'],
  workshop:   ['#ffc269', '#ef8d41', '#b53d2c', '#5b2641', '#653d69', '#ffa868'],
  warehouse:  ['#ffe68a', '#e6a13f', '#a75d28', '#643743', '#518daa', '#ffebac'],
  museum:     ['#dfbfff', '#a586f5', '#6351b7', '#342959', '#50438a', '#f8bddc'],
  expedition: ['#9be9ff', '#39a5cf', '#17679d', '#283960', '#4086c9', '#fff0b7'],
  garden:     ['#ffb9d9', '#e96197', '#ae4274', '#5b315f', '#7cbac2', '#fff0b7'],
} as const satisfies Record<BuildingId, readonly string[]>

export const ink = '#223642', cream = '#fff0c5', brass = '#ffc567', shade = '#362c40'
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
    sky: [sky, haze, '#fff2c8'], roof: [light, mid, dark], wall: ['#fff1c6', '#e9ba82', '#ac6754'],
    ivory: ['#ffffe3', '#e9dcc4', '#998e97'], gold: ['#fff9ac', '#ffca5f', '#bd6231'],
    wood: ['#dd9552', '#9d5340', '#582d33'], steel: ['#c7ecf1', '#779bae', '#36526c'],
    slate: ['#82a398', '#416673', '#223247'], grass: ['#b1d567', '#6fa950', '#31694b'],
    glass: ['#efffff', tint, mid, dark], berry: ['#fff9c6', '#ff8596', '#be3c71'],
    fire: ['#fffac1', '#ffc041', '#ef5021'], water: ['#b0fff5', '#44d9d2', '#336f9d'],
    panes: level ? ['#fffedd','#ffda60','#fa8736'] : ['#406073','#284457','#132c3e'],
    leaf: ['#c7ec78', '#5cb869', '#19705a'], forest: ['#548a68','#1e6458','#123749'],
  }
  const halos = { halo: tint, lamp: '#ffd05c', sun: '#fff7bd', shadow: '#0c293c', steam: '#fffbe4' }
  type Material = keyof typeof pigments | keyof typeof halos
  const p = (name: Material) => `url(#${prefix}-${name})`
  const defs = h('defs', null,
    Object.entries(pigments).map(([name, colors]) => h('linearGradient', {
      key: name, id: prefix+'-'+name, x1: 0, y1: 0, x2: name === 'sky' ? 0 : .28, y2: 1,
    }, colors.map((stopColor, i) => h('stop', { key: i, stopColor, offset: i/(colors.length-1) })))),
    Object.entries(halos).map(([name, stopColor]) => h('radialGradient', { key: name, id: prefix+'-'+name },
      h('stop', { stopColor, stopOpacity: .94 }), h('stop', { offset: .46, stopColor, stopOpacity: .42 }),
      h('stop', { offset: 1, stopColor, stopOpacity: 0 }))),
  )
  const spark = (x: number, y: number, size: number) => at(x,y,size,
    fill('M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9Z', '#fffde0'))
  const gem = (x: number, y: number, size = 1) => at(x,y,size,
    path('M0-14L9-3 6 8 0 14-7 7-9-3Z', p('glass'), shade, 1.6),
    fill('M-8-3L0-13-3 0 0 12-6 6Z', '#fff9'), fill('M-3 0L8-3 0 13Z', dark+'a6'),
    line('M-8-3L-3 0 7-3M-3 0L0-12', '#fffbd9', 1.1))
  const pane = (x: number, y: number, size = 1) => at(x,y,size,
    path('M-6 1V-14Q0-25 6-14V1Z', p('panes'), shade, 2.8),
    line('M0-17V1M-5-8H5', '#603746', 1.35), line('M-8 2H8', cream, 2.6),
    level > 0 && dot(0,-8,16,p('lamp')))
  const pennant = (x:number,y:number,size = 1) => at(x,y,size,
    line('M0 0V-40', ink, 4.5), line('M0 0V-41', brass, 2.1),
    path('M1-38C14-45 22-30 38-37L30-27 37-19C21-11 15-27 1-19Z',p('roof'),shade,1.6),
    line('M3-36Q12-39 21-33T34-34',cream,1.5), fill('M11-35L17-29 11-24 6-29Z',cream),
    dot(0,-41,3,p('gold'),shade,1.2))
  const cog = (x:number,y:number,size:number,reverse = false) => at(x,y,size,
    motion(level ? reverse ? 'sb-turn-back' : 'sb-turn' : '',
      repeat(10,i => rotate(i*36, box(-3.7,-26,7.4,9,p('gold'),1.3,shade,1.5))),
      dot(0,0,20,p('gold'),shade,2.2), dot(0,0,14,dark,shade),
      repeat(5,i=>rotate(72*i,line('M0-14V-3',brass,4))),
      dot(0,0,7,p('gold'),shade),dot(0,0,3,ink)))
  const rune = (x:number,y:number,size:number) => at(x,y,size,
    dot(0,0,23,p('halo')), line('M0-15L10 0 0 15-10 0ZM-5 0L0-7 5 0 0 7Z',tint,3.3),
    line('M0-15L10 0 0 15-10 0Z',cream,1.3), dot(0,0,1.9,'white'))
  return { id, level, tint, light, mid, dark, sky, haze, p, defs, spark, gem, pane, pennant, cog, rune }
}

export type Materials = ReturnType<typeof materials>

import { at, box, brass, cream, dot, fill, ink, line, mirrored, oval, path, repeat, shade, type Materials } from './palette'

// Curved eaves, courses of tiles and raised ribs share the same perspective.
export function canopy(m: Materials, x:number, bottom:number, width:number, height:number) {
  const { p, dark, light, level } = m
  return at(x,bottom,1,
    path(`M-${width} -6 Q0 19 ${width} -6 L${width-9} 3 Q0 24 -${width-9} 3Z`,dark),
    path(`M0 -${height} Q${width*.48} -12 ${width} -7 Q0 18 -${width} -7 Q-${width*.48} -12 0 -${height}Z`,p('roof')),
    fill(`M0 -${height-2} Q-${width*.42} -12 -${width-5} -7 Q-${width/2} -5 -8 3Z`,'#fffeca38'),
    repeat(3,i=>{
      const ratio=(i+1)*.25, w=width*ratio*.86, y=-height+(height-7)*ratio+4
      return line(`M-${w} ${y}Q0 ${y+17*ratio} ${w} ${y}`,dark+'ae',1.8)
    }),
    mirrored(repeat(3,i=>{
      const w=width*(i+1)*.25
      return line(`M0 -${height-2}Q${w*.4} -14 ${w} ${5-12*(w/width)**2}`,i===1?light:'#fff1cc91',i===1?2:1)
    })),
    line(`M-${width} -7Q0 18 ${width} -7`,shade,6),
    line(`M-${width} -8Q0 17 ${width} -8`,level>=2?brass:light,3.6),
    line(`M-${width} -9Q0 16 ${width} -9`,cream,1),
    mirrored(dot(width,-7,3.3,p('gold'),shade)),
    level>=2 && mirrored(path(`M${width-11} -5l11-12-1 11-9 7Z`,p('gold'),shade,1.2)))
}

export function turret(m: Materials,x:number,y:number,s:number) {
  const { p, level, pane, gem } = m
  return at(x,y,s,
    box(-17,-58,34,57,p('wall'),4,ink,2.6),
    fill('M6-56H16V-2H6Z','#58394a60'),box(-15,-53,3,49,cream),
    box(-20,-12,40,12,p('ivory'),2,ink),line('M-14-19H15M-14-45H14','#9e5b46',1.6),
    pane(0,-21,.87),canopy(m,0,-59,25,43),
    line('M0-103V-114',shade,3),dot(0,-110,4,p('gold'),shade),
    level>=3 && gem(0,-116,.74))
}

export function steps(m: Materials, x=0, y=179, scale=1) {
  return at(x,y,scale,
    repeat(3,i=>box(-21+i*3,-i*4,42-i*6,5,m.p('ivory'),1,ink,1.1)),
    line('M-19 1H18M-16-3H16M-13-7H13',cream,1.4))
}

export function entrance(m: Materials,x:number,y:number,s=1) {
  return at(x,y,s,
    path('M-19 0V-24Q-17-40 0-44Q17-40 19-24V0Z',m.p('ivory')),
    path('M-14 0V-23Q-12-35 0-38Q12-35 14-23V0Z',m.p('wood')),
    path('M-12-22Q-10-33 0-36Q10-33 12-22Z',m.p('panes'),shade,1.4),
    line('M0-22V-1M-10-20V-2M10-20V-2M-9-30L0-22 9-30',shade,1.8),
    mirrored(dot(4,-10,2.1,brass,shade,1.1),box(13,-26,7,5,m.p('gold'),1,shade,1.1)),
    m.level>0&&oval(0,-27,19,15,m.p('lamp')))
}

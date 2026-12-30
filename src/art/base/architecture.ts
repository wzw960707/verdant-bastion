import { at, box, brass, cream, dot, fill, ink, line, mirrored, oval, path, repeat, shade, type Materials } from './palette'

// Curved eaves, courses of tiles and raised ribs share the same perspective.
export function canopy(m: Materials, x:number, bottom:number, width:number, height:number) {
  const { p, dark, light, level } = m
  return at(x,bottom,1,
    path(`M-${width} -6 Q0 19 ${width} -6 L${width-9} 3 Q0 24 -${width-9} 3Z`,dark,ink,2.5),
    line(`M-${width-9} 1Q0 19 ${width-9} 1`,light,1.6),
    path(`M0 -${height} Q${width*.48} -12 ${width} -7 Q0 18 -${width} -7 Q-${width*.48} -12 0 -${height}Z`,p('roof'),ink,2.6),
    fill(`M0 -${height-2} Q-${width*.46} -12 -${width-5} -7 Q-${width/2} 1 -6 4Z`,'#fffeca46'),
    fill(`M0 -${height-1}Q${width*.48} -12 ${width} -7L${width*.42} 3Z`,dark+'72'),
    // Sample the sloping quadratic at each course so the tile ends follow
    // both the short outbuilding roofs and the steep turret roofs.
    repeat(3,i=>{
      const t=(i+1)*.25, w=width*(.96*t+.04*t*t)
      const y=-height*(1-t)**2-24*t*(1-t)-7*t*t
      return at(0,y,1,
        line(`M-${w} 0Q0 ${22*t} ${w} 0`,dark+'c9',1.9),
        line(`M-${w} -1Q-${w*.5} ${10*t-1} 0 ${11*t-1}`,'#ffefd497',1.1))
    }),
    mirrored(repeat(3,i=>{
      const w=width*(i+1)*.25
      return line(`M0 -${height-2}Q${w*.4} -14 ${w} ${5-12*(w/width)**2}`,i===1?light:'#fff1cc91',i===1?2:1)
    })),
    line(`M0 -${height-1}Q-${width*.48} -11 -${width-3} -7`,cream,1.8),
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
    fill('M-16-55H16V-36L-16-44Z','#48283a6b'),
    box(-20,-12,40,12,p('ivory'),2,ink),line('M-14-19H15M-14-45H14','#9e5b46',1.6),
    line('M-12-11V-4M0-6V-1M9-11V-6M-18-6H18','#83635e',1.4),
    pane(0,-21,.87),canopy(m,0,-59,25,43),
    line('M0-103V-114',shade,3),dot(0,-110,4,p('gold'),shade),
    level>=3 && gem(0,-116,.74))
}

export function steps(m: Materials, x=0, y=179, scale=1) {
  return at(x,y,scale,
    oval(3,4,28,6,m.p('shadow')),
    repeat(3,i=>box(-21+i*3,-i*4,42-i*6,5,m.p('ivory'),1,ink,1.1)),
    line('M-19 1H18M-16-3H16M-13-7H13',cream,1.4))
}

export function entrance(m: Materials,x:number,y:number,s=1) {
  return at(x,y,s,
    path('M-19 0V-24Q-17-40 0-44Q17-40 19-24V0Z',m.p('ivory'),ink,2.5),
    line('M-17-4V-23Q-15-38 0-42',cream,2.3),
    path('M-14 0V-23Q-12-35 0-38Q12-35 14-23V0Z',m.p('wood'),shade,2.6),
    fill('M0-22H13V0H0Z','#45213a66'),
    mirrored(line('M7-18V-2','#ffca744f',1.8),line('M12-15H8M12-5H8',ink,2.8)),
    m.level>0 && oval(0,-27,23,17,m.p('lamp')),
    path('M-12-22Q-10-33 0-36Q10-33 12-22Z',m.p('panes'),shade,1.4),
    line('M0-22V-1M-10-20V-2M10-20V-2M-9-30L0-22 9-30',shade,1.8),
    mirrored(dot(4,-10,2.3,m.p('gold'),shade,1.1),box(13,-26,7,5,m.p('gold'),1,shade,1.1)),
    path('M-5-44L0-47 5-44 3-37H-3Z',m.p('gold'),shade,1.35))
}

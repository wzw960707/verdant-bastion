import { createElement as h } from 'react'
import { at, box, brass, cream, dot, fill, ink, line, mirrored, motion, oval, path, repeat, rotate, shade, type Materials } from './palette'
import { canopy, entrance, steps, turret } from './architecture'

export function hall(m: Materials) {
  const { level, p, gem, pane, pennant, spark, tint } = m
  return h('g',null,
    level>=3 && mirrored(turret(m,42,140,.9)),
    mirrored(turret(m,73,175,level>=2 ? .97 : .73),
      box(31,122,33,55,p('ivory'),3,ink),
      box(32,126,32,9,'#784b50'),pane(49,161,.94),
      canopy(m,46,122,29,27)),
    box(-38,80,76,99,p('wall'),4,ink,2.5),
    box(-35,92,70,21,'#77384588'),
    mirrored(box(25,103,10,70,p('ivory'),1,ink),box(21,164,18,15,p('slate'),1,ink),
      line('M26 109V159',cream,2.4),box(22,111,16,7,p('gold'),1,shade)),
    box(-41,167,82,12,p('slate'),2,ink),
    entrance(m,0,174,1.1),steps(m),
    canopy(m,0,94,54,57),
    path('M-22 98Q0 75 22 98L16 118 0 128-16 118Z',p('gold')),
    path('M-15 99L0 91 15 99 11 114 0 122-11 114Z',p('roof'),shade,1.5),
    mirrored(fill('M0 116Q-3 105-11 102Q-10 111 0 116',tint),
      line('M0 117Q1 106 7 102',cream,1.5)),
    gem(0,105,.7),level>=1 && motion('sb-pulse',dot(0,105,25,p('halo'))),
    level>=2 && mirrored(
      path('M36 112H52V154L44 147 36 154Z',p('roof'),shade,1.5),
      line('M39 116V147L44 141 49 147V116',brass,1.5),
      fill('M44 120L48 128 44 135 40 128Z',cream)),
    level<4 ? pennant(0,47,.92) : at(0,37,1,
      path('M-16-6L-7-2 0-13 7-2 16-6 10 6H-10Z',p('gold')),
      motion('sb-float',dot(0,-15,21,p('halo')),gem(0,-15,.94))),
    level>=4 && mirrored(pennant(73,79,.72)),
    level===5 && motion('sb-twinkle',mirrored(spark(16,24,.86),spark(11,110,.65))))
}

function blade(m:Materials) {
  return at(0,0,1,
    path('M-4 8L-6-34 0-49 6-34 4 8Z',m.p('steel')),
    fill('M0-45L-4-34-3 7 0 7Z',cream),
    box(-3,7,6,20,m.p('wood'),2,ink),box(-12,6,24,6,m.p('gold'),2,ink),
    dot(0,27,4,brass,ink))
}

export function training(m: Materials) {
  const { level, p, gem, pane, pennant } = m
  return h('g',null,
    level>=2 && at(60,159,.87,
      box(-28,-68,56,68,p('wood'),3,shade),
      box(-23,-64,46,45,p('wall'),1,ink),
      pane(-10,-33,.94),pane(10,-33,.94),
      canopy(m,0,-73,36,39),
      level>=4 && pennant(0,-109,.9)),
    mirrored(at(87,171,1,repeat(3,i=>at(i*8,0,.78,
      path('M-4 0V-51L0-59 4-51V0Z',p('wood'),ink,1.2))),
      box(-7,-30,30,6,p('wall'),2,ink))),
    at(-19,0,1,
      path('M-68 174L-58 101H54L66 174Z',p('wall'),ink,2.5),
      mirrored(line('M43 106L59 173M27 109L36 174',shade,5),
        line('M44 111L57 170',brass,1.5)),
      path('M-34 174L-26 106H26L34 174Z',p('wood')),
      path('M-26 174L0 112 26 174Z','#382b38'),
      mirrored(path('M-34 174L-26 105H0Q-7 147-34 174Z',p('roof')),
        line('M-30 167Q-8 140-3 108',brass,2.8)),
      pennant(0,59,1.09),
      path('M-77 101Q-20 77 0 44Q29 82 76 101L62 117 47 109 31 121 17 112 0 123-18 112-34 120-48 108-62 117Z',p('roof'),shade,2.8),
      mirrored(fill('M-2 50Q-14 86-49 105L-34 116Q-12 103-2 50Z',cream),
        fill('M0 46Q24 86 74 102L62 113Q11 84 0 46Z','#ffce785c'),
        line('M-73 102L-62 114-48 105-34 117-18 109 0 120',brass,2.7)),
      level>=3 && at(0,105,1,
        path('M-19-10Q0-22 19-10Q18 14 0 21Q-18 14-19-10Z',p('gold')),
        path('M-13-7Q0-14 13-7Q13 8 0 15Q-13 8-13-7Z',p('roof')),
        gem(0,0,.64))),
    at(56,132,1,
      mirrored(line('M-15 47L-6 0',shade,8),line('M-15 45L-6 0','#c08750',3)),
      dot(3,2,32,p('wood'),ink,2.5),dot(0,0,31,p('ivory'),ink,2.3),
      dot(0,0,24,'#d84c3d'),dot(0,0,17,cream),dot(0,0,9,'#c9343c'),
      line('M-24-17Q-15-29 0-29',cream,2.5),
      level>0 && at(0,0,1,
        line('M0 0L34-37',shade,4.7),line('M0 0L34-37',brass,1.9),
        path('M23-26L24-37 38-49 37-38 46-37 33-26Z',p('roof'),shade,1.6))),
    at(-76,146,.78,rotate(-16,blade(m)),
      level>=3 && rotate(19,blade(m)),box(-17,6,35,27,p('wood'),4,ink),
      box(-19,8,39,5,p('gold'),1,ink),box(-18,25,37,5,p('steel'),2,ink)),
    level>=4 && pennant(-84,110,.89),
    level>=5 && at(14,55,.82,motion('sb-float',
      dot(0,0,42,p('lamp')),rotate(-43,blade(m)),rotate(43,blade(m)),gem(0,0,.89))))
}

export function lab(m: Materials) {
  const { level, p, gem, pane, rune, tint } = m
  return h('g',null,
    level>=3 && mirrored(at(77,171,1,
      path('M-16 0L-10-62 0-74 10-62 16 0Z',p('steel')),
      box(-12,-56,24,7,p('gold'),2,ink),box(-15,-10,30,10,p('slate'),2,ink),
      line('M0-47V-16',tint,3),dot(0,-78,22,p('halo')),gem(0,-78,1.25),
      level>=4 && motion('sb-pulse',fill('M-4-84L-1-146 4-84Z',tint+'bb'),line('M0-87V-130','#efffff',2)))),
    box(-64,112,128,61,p('steel'),12,ink,2.8),
    box(-60,127,120,40,p('slate'),6,ink),
    mirrored(pane(47,155,.92),pane(29,155,.92)),
    box(-67,163,134,14,p('steel'),4,ink),
    mirrored(box(55,125,9,46,p('ivory'),2,ink)),
    path('M-59 110A59 61 0 0 1 59 110L47 123H-48Z',p('glass'),ink,3),
    fill('M-54 103Q-48 59-1 52Q-35 70-38 114Z','#ecffffae'),
    fill('M-28 75Q4 44 46 85Q23 70-28 75Z','#fff6'),
    path('M-43 110Q-2 83 43 110V115H-43Z',p('slate'),shade,1.4),
    mirrored(line('M0 49Q-34 62-34 113',ink,4),line('M0 49Q-34 62-34 113',brass,1.7)),
    level>0 && motion('sb-pulse',dot(0,84,58,p('halo'))),
    motion(level ? 'sb-float':'',gem(0,84,1.86),line('M-8 80L-4 69',cream,2.3)),
    box(-67,110,134,12,p('gold'),5,ink,2.5),
    repeat(9,i=>dot(-56+i*14,116,2.7,i===4||level>=2?tint:ink,ink,1)),
    level>=2 && at(0,88,1,rotate(-21,
      oval(0,0,81,17,'none',shade,4.5),oval(0,0,81,17,'none',brass,2.3),
      dot(-77,-6,6,p('gold'),shade),motion('sb-pulse',dot(61,11,12,p('halo')),dot(61,11,4,cream)))),
    entrance(m,0,173,.91),steps(m),
    box(-10,43,20,9,p('gold'),3,ink),dot(0,42,6,p('glass'),ink),
    level>=4 && motion('sb-float',rune(0,22,.98)),
    level>=5 && at(0,85,1,motion('sb-turn',
      dot(0,0,68,'none',tint,1.3),repeat(6,i=>rotate(i*60,rune(0,-68,.58))))))
}

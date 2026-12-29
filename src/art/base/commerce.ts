import { createElement as h } from 'react'
import { at, box, brass, cream, dot, fill, ink, line, mirrored, motion, oval, path, repeat, rotate, shade, type Materials } from './palette'
import { canopy, entrance, steps } from './architecture'

function chimney(m: Materials, x:number,y:number,s:number) {
  return at(x,y,s,
    m.level>0 && motion('sb-smoke',
      dot(0,-6,13,m.p('steam')),dot(9,-17,16,m.p('steam')),dot(16,-26,17,m.p('steam'))),
    path('M-16 71L-12 0H12L16 71Z',m.p('slate')),
    repeat(3,i=>line(`M-11 ${13+i*12}H12M${i%2?5:-5} ${14+i*12}v9`,'#aec2bf',1.1)),
    box(-16,-2,32,10,m.p('steel'),2,ink),
    box(-15,24,30,7,m.p('gold'),1,ink),oval(0,-2,15,4,m.level?'#ffc154':ink,ink),
    m.level>0 && motion('sb-pulse',oval(0,-2,23,12,m.p('lamp'))))
}

export function workshop(m: Materials) {
  const { level, p, cog, pane, gem, spark } = m
  return h('g',null,
    level>=2 && chimney(m,70,63,.88),chimney(m,41,41,1.12),
    path('M-73 174V100L-23 52 26 98H80V174Z',p('wood'),ink,3),
    box(17,114,57,54,p('wall'),3,ink),
    pane(59,148,1.1),pane(42,148,1.1),
    box(-80,164,164,13,p('slate'),2,shade),
    path('M-88 101L-26 42 31 83 78 83 92 109H24L-26 72-77 114Z',p('roof'),shade,2.7),
    fill('M-25 43L30 84 77 84 81 91 26 91Z','#fffbaf70'),
    line('M-86 101L-26 48 29 88H78M-77 109L-26 67 24 105H86',brass,3.2),
    repeat(5,i=>line(`M${i*12+21} 87l10 16`,'#77383d',1.4)),
    at(-24,173,1,
      path('M-38 0V-31A38 38 0 0 1 38-31V0Z',p('steel'),ink,2.8),
      repeat(9,i=>at(0,-31,1,rotate(i*20-80,line('M0-38V-25',ink,1.4)))),
      path('M-27 0V-30A27 27 0 1 1 27-30V0Z','#321e35',shade,3),
      level>0 && motion('sb-fire',
        oval(0,-21,48,47,p('lamp')),
        path('M-21 0Q-28-13-17-32L-11-19Q1-37-4-48Q12-38 13-20L19-30Q31-9 17 0Z',p('fire'),'#ff962a',1.8),
        fill('M-11 0Q-14-12-6-22L-4-13 6-32Q19-10 8 0Z','#fff7ad')),
      box(-32,-4,64,8,p('slate'),2,shade),
      repeat(5,i=>box(-21+10*i,-9,3,9,p('steel'),1,ink,1))),
    cog(-25,84,.92),level>=2 && cog(12,103,.65,true),
    level>=3 && at(-74,139,1,cog(0,0,.96),cog(-9,-32,.58,true)),
    at(55,156,1,
      path('M-34-14H32Q31-3 13 0L9 11 22 16V23H-21V16L-10 10-12 0Q-29-1-34-14Z',p('steel'),ink,2.5),
      line('M-31-12H28M-16 17H16',cream,2.5),
      rotate(36,box(-4,-45,8,40,p('wood'),2,ink),box(-20,-53,40,21,p('steel'),4,ink),
        box(-6,-54,12,23,p('gold'),1,shade))),
    level>=4 && motion('sb-float',dot(-25,32,26,p('lamp')),gem(-25,32,1.24)),
    level>=5 && motion('sb-motes',repeat(6,i=>spark(-69+i*14,73-(i%3)*21,.66))))
}

function crate(m: Materials, x:number, y:number, s:number) {
  return at(x,y,s,
    box(-15,-27,30,27,m.p('wood'),2,shade,2.2),
    path('M-15-27L-8-32H20L15-27Z',m.p('wall')),
    path('M15-27L20-32V-6L15 0Z','#673c39',shade,1.4),
    line('M-12-24L12-3M12-24L-12-3',brass,3),
    line('M-13-22V-3H13V-23Z','#e3a358',2))
}

export function warehouse(m: Materials) {
  const { p, level, pane, pennant } = m
  return h('g',null,
    level>=2 && at(65,174,1,
      box(-21,-87,42,86,p('wall'),6,ink),
      repeat(4,i=>box(-22,-76+i*20,44,6,p('wood'),1,ink)),
      canopy(m,0,-90,29,26)),
    at(-50,174,1,
      path('M-32 0L-22-105H22L34 0Z',p('wall')),
      fill('M9-104H21L32-2H15Z','#6a414f66'),
      repeat(3,i=>box(-26-i*2,-90+i*31,52+i*4,6,p('wood'),1,ink)),
      pane(-8,-25,1.15),canopy(m,0,-97,32,31),
      level>=4 && pennant(0,-124,.92)),
    at(17,173,1,
      path('M-49 0V-58L0-92 54-57V0Z',p('wood'),ink,2.6),
      repeat(8,i=>line(`M${-43+i*12} -52V0`,'#673837',2)),
      box(-46,-54,96,51,'#8e4c35',2,shade),box(-27,-46,55,46,p('wood'),2,shade),
      line('M-23-42L23-3M23-42L-23-3M0-44V-2','#ffd98a',4),
      mirrored(box(30,-53,8,55,p('wall'),1,ink)),
      box(-48,-56,100,8,p('wall'),2,ink),
      path('M-61-57L-41-88 0-107 44-88 65-57 54-52 33-79 0-93-31-79-50-50Z',p('roof')),
      line('M-57-56L-37-84 0-101 39-84 60-56',cream,3),
      dot(0,-73,14,p('gold'),shade),dot(0,-73,10,'#875337'),
      line('M0-65V-81M-6-74L0-69 6-74M-5-78L0-74 5-78',cream,2.2)),
    at(-51,78,1, motion(level ? 'sb-mill':'',
      repeat(4,i=>rotate(21+90*i,
        path('M-2-9L-13-47-1-54 5-11Z',p('ivory'),shade,1.9),
        line('M-5-44L0-10M-9-38L0-41M-6-28L2-31','#b26b37',1.6),
        line('M0-54V0',shade,2.8)))),
      dot(0,0,11,p('gold'),ink,2.5),dot(0,0,4,p('wood'),shade)),
    crate(m,68,182,.99),crate(m,-67,182,.75),
    level>=2 && crate(m,79,156,.76),
    level>=3 && at(-29,182,.92,
      path('M-16 0Q-22-25-8-34L-13-43 12-43 7-33Q24-19 14 0Z',p('wall')),
      repeat(4,i=>at(i*4-6,-39,1,rotate(i*18-30,
        line('M0 4V-28',brass,2),
        repeat(4,j=>at(0,-11-j*5,1,rotate(j%2?30:-30,oval(0,0,3.3,5,p('gold'),'#a75d28',.8))))))),
      line('M-9-34H9',shade,4),dot(0,-16,7,p('gold'),shade)),
    level>=4 && pennant(17,75,1.06),
    level>=5 && motion('sb-float',m.rune(69,46,1.12),m.spark(50,55,.8)))
}

export function museum(m: Materials) {
  const { p, level, gem, pane } = m
  return h('g',null,
    mirrored(
      at(69,172,1,
        box(-18,-79,36,78,p('ivory'),4,ink),
        box(-16,-63,32,53,p('roof'),1,ink),pane(0,-27,1.3),
        canopy(m,0,-81,24,level>=2 ? 35 : 19),
        level>=3 && gem(0,-122,.83))),
    path('M-51 82A51 53 0 0 1 51 82Z',p('roof'),ink,2.6),
    mirrored(line('M0 29Q-29 40-29 81M0 31Q-41 40-43 79',brass,2)),
    line('M-43 56Q0 72 43 56',cream,2),
    dot(0,29,7,p('gold'),shade),level>=3 && gem(0,19,.81),
    box(-62,100,124,76,p('slate'),0,ink),
    mirrored(at(38,159,1,
      box(-17,-49,33,49,p('wood'),2,shade),
      repeat(3,row=>at(-12,-5-14*row,1,
        repeat(5,i=>box(i*5,-9-(i+row)%3,4,9+(i+row)%3,[brass,'#85c9bd','#db8180','#9286cd',cream][(i+row)%5],.5)),
        line('M-4 1H27',brass,1))))),
    box(-82,165,164,13,p('ivory'),1,ink),
    repeat(4,i=>at([-59,-24,24,59][i],163,1,
      box(-7,-54,14,55,p('ivory'),1,ink),
      line('M-3-47V-6M2-47V-6','#b28f7e',1.3),
      box(-10,-58,20,9,p('gold'),2,ink),box(-10,-4,20,9,p('wall'),2,ink))),
    entrance(m,0,172,.94),steps(m,0,180,1.45),
    path('M-81 94L0 53 81 94 73 107H-73Z',p('ivory'),ink,2.3),
    path('M-63 93L0 61 63 93Z',p('roof'),shade,1.6),
    line('M-74 97H74M-64 103H64',brass,2.6),
    at(0,87,1,
      level>0 && motion('sb-pulse',oval(0,0,47,36,p('halo'))),
      path('M-27-13Q-13-19 0-10Q13-19 27-13V9Q12 5 0 14Q-11 5-27 9Z',p('gold'),shade,2.4),
      mirrored(path('M0 10Q9 3 23 4V-16Q10-18 0-11Z',p('ivory'),shade,1.2),
        line('M5-8Q11-12 18-11M5-3Q11-7 18-6M5 2Q11-2 18-1','#99614f',1.4))),
    level>=2 && mirrored(m.rune(45,86,.5)),
    level>=4 && motion('sb-float',mirrored(dot(43,42,18,p('halo')),gem(43,42,.84))),
    level>=5 && motion('sb-twinkle',mirrored(line('M20 40L32 20 54 26 70 10',cream,1.2),
      m.spark(32,20,.62),m.spark(54,26,.8),m.spark(70,10,.55))))
}

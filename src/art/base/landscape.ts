import { createElement as h } from 'react'
import { at, box, brass, cream, dot, fill, ink, line, mirrored, motion, oval, path, repeat, rotate, type Materials } from './palette'

function fir(m: Materials, x:number, y:number, s:number) {
  return at(x,y,s,
    path('M-4 0L-2-45H3L5 0',m.p('wood')),
    path('M0-86Q-5-64-16-51L-10-52Q-16-38-25-30L-16-31Q-22-18-31-12Q-4-2 31-12L17-31 25-30 10-52 16-51Z',m.p('forest'),'#244654',1.1),
    fill('M0-85Q-5-61-16-51L-4-56-8-42 4-49 9-43Z','#91c976'),
    fill('M-11-49L-23-31-12-35-17-24-3-33 4-29-1-39-8-36Z','#62ab72'),
    fill('M-18-27L-29-13-17-16-21-11-6-20-2-16-2-25-11-18-11-24Z','#498e63'))
}

export function shrub(m: Materials,x:number,y:number,s:number,flowers = false) {
  return at(x,y,s,
    oval(0,0,25,6,'#112f3999'),
    path('M-24-1Q-31-16-17-17Q-15-29-6-23Q5-37 15-19Q28-18 24-5Q11 4-24-1Z',m.p('forest'),'#245047',1.3),
    repeat(5,i=>at((i-2)*8,-4-(i%2)*4,.85,rotate((i-2)*26,
      path('M0 1Q-10-10 0-20Q9-12 0 1Z',m.p('leaf'),'#317453',1),
      line('M0-3L-1-14','#e3fb98',1)))),
    flowers && repeat(3,i=>at((i-1)*13,-10-(i%2)*8,.8,
      repeat(5,k=>rotate(k*72,oval(0,-4,3,4,i===1?cream:m.tint))),dot(0,0,2.6,'#ffac3a'))))
}

export function landscape(m: Materials) {
  const { p, id, level, sky, haze, dark, tint, spark } = m
  const dusk = id === 'museum' || id === 'workshop' || id === 'lab'
  return h('g', null,
    // Overscan keeps the long mountain horizon behind both wide and square cards.
    box(-420,-140,840,180,sky),box(-420,0,840,152,p('sky')),
    // Keep the brightest part of the sky behind the eaves, away from the
    // badges. The crescent is a single cut line, without a tinted disk.
    oval(-12,111,146,83,p('sun')),
    dot(-83,62,68,dusk?p('halo'):p('sun')),
    dusk ? fill('M-80 42A20 20 0 1 0-63 68A18 18 0 0 1-80 42Z','#fffbd9')
      : h('g',null,
        fill('M-123 12L5 141H25L-94 16ZM-87 23L38 141H48Z','#fff5cc24'),
        dot(-83,62,20,'#fffbcd'),dot(-83,62,16,'#fffee6')),
    fill('M-188 40Q-162 39-144 29Q-135 23-122 31L-102 33Q-130 42-188 40ZM31 28Q50 25 56 20Q70 12 79 23L99 25Q63 32 31 28Z','#fffaed50'),
    fill('M-360 105H-190Q-212 80-176 83Q-158 58-134 78Q-119 66-101 86H-61Q-108 98-187 99ZM53 63Q81 59 92 49Q108 34 127 52Q147 48 157 60L279 66Z','#fff9e4a6'),
    line('M71 72H154M-192 69H-123M-101 98H-27','#fff8d899',2),
    dusk ? repeat(14,i=>spark((i*79)%267-129,10+(i*37)%73,.2+(i%3)*.16))
      : line('M-114 60q5 0 8 4 2-5 7-6M-99 72q4 0 7 4 2-5 7-6M64 44q4 0 7 3 2-4 7-5',dark+'9e',1.6),
    fill('M-420 110L-195 90-173 103-147 73-116 111-78 93-54 120 31 116 76 80 90 97 113 67 161 115 200 59 285 104 420 83V176H-420Z',sky+'9e'),
    fill('M-166 96L-147 73-121 104-144 89-148 96-151 89ZM97 86L113 67 143 96 116 86 111 90 108 81Z',haze+'ba'),
    fill('M-420 127Q-199 66-101 127T113 119Q180 67 420 120V180H-420Z','#33576bab'),
    fill('M-420 139L-190 121-124 143-104 131-89 147 67 146 117 110 158 127 188 108 260 143 420 90V183H-420Z','#255952'),
    oval(0,143,255,20,haze+'55'),
    mirrored(fir(m,156,164,1.14),fir(m,174,178,.87)),
    fir(m,-110,158,.69),fir(m,-136,172,1.2),fir(m,109,162,.87),fir(m,137,175,1.42),
    oval(0,246,580,97,p('grass')), box(-420,259,840,110,'#255644'),
    oval(8,185,144,25,p('shadow')),oval(0,178,121,21,'#244e47'),
    oval(0,175,120,20,'#cbe578'),oval(0,175,113,18,p('grass')),
    line('M-115 175Q-105 187-47 191M35 192L74 189','#fbffb9',1.8),
    fill('M-70 167L58 164 111 181 74 188-15 182Z','#163b4252'),
    fill('M-13 180Q-27 196-79 220L-162 298H45Q52 245 17 180Z','#d4b072'),
    fill('M-11 181Q-21 199-64 218L-100 260H34Q36 220 15 181Z','#f1d69a'),
    line('M-22 195L17 196M-37 204L26 206M-8 196L-14 203M5 206L1 214M-59 214L22 218','#b99263',1.8),
    level>=2 && mirrored(
      at(92,153,.82,box(-5,-21,10,40,p('slate'),2,ink),box(-10,13,20,7,p('wall'),2,ink),
        path('M-12-35L0-50 12-35 7-16H-7Z',p('panes')),line('M-11-35H11M0-35V-17',ink,2),
        motion('sb-pulse',dot(0,-29,24,p('lamp'))))),
    level>=4 && h('g',null,
      fill('M-59 146L-76-16H-50L-42 146M38 146L48-12H71L52 146',tint+'45'),
      motion('sb-pulse',oval(0,93,120,105,p('halo')))),
    level>=5 && motion('sb-aura',
      dot(0,100,86,'none',cream+'aa',1.6),dot(0,100,79,'none',tint,2),
      repeat(16,i=>at(0,100,1,rotate(i*22.5,fill('M-3-82L0-91 3-82 0-76Z',cream))))),
    oval(8,178,115,17,p('shadow')),oval(1,178,88,9,'#10343880'))
}

export function foreground(m: Materials) {
  const { level, p, tint, dark, spark, rune } = m
  return h('g',null,
    mirrored(shrub(m,135,181,1.22,true),shrub(m,108,193,.87),shrub(m,159,208,1.43),
      at(91,194,.8,path('M-19 2L-14-9 2-13 14-8 18 2Z',p('slate')),fill('M-14-9L-2-4 14-8 2-13Z','#abc4af')),
      repeat(3,i=>at(70+i*16,197+(i%2)*8,.78,rotate(i*24-16,
        fill('M-7 1L-13-10-4-6-4-18 2-7 10-14 6 0Z','#346c4c'),
        dot(2,-10,3,i%2 ? cream : brass))))),
    // Low foreground leaves and sunlit paving frame the entrance without
    // crossing the footprint of the building or its moving parts.
    shrub(m,-106,216,1.07,true),shrub(m,119,222,1.41,true),
    line('M-23 197H-11M7 198H16M-38 206H-22M6 208H24',cream,1.7),
    fill('M-81 215L-87 201-77 206-71 194-67 207-53 201-60 216ZM47 213L41 202 53 206 56 193 61 205 71 200 66 215Z','#205944'),
    line('M-78 208L-71 201M-69 211L-61 206M52 210L56 202M62 209L67 204','#abda62',2.6),
    level>=2 && mirrored(shrub(m,59,189,.65,true)),
    level>=3 && mirrored(at(79,182,1,
      box(-4,-26,8,29,p('slate'),2,ink),box(-8,-3,16,8,p('gold'),2,ink),
      path('M-9-29L0-48 9-29 0-20Z',p('glass')),line('M0-46V-21',cream,1.5),
      motion('sb-pulse',dot(0,-32,22,p('halo'))))),
    level>=4 && motion('sb-float',mirrored(
      dot(105,82,14,dark+'a8'),rune(105,82,1),spark(92,73,.61))),
    level>=5 && motion('sb-twinkle',mirrored(spark(63,32,.9),spark(88,53,.5),spark(115,108,.67))),
    level>0 && motion('sb-motes',repeat(7,i=>at((i*47)%230-115,87+(i*41)%88,1,
      dot(0,0,4,p('lamp')),dot(0,0,1.5,i%2?tint:cream)))))
}

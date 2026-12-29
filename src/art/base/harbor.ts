import { createElement as h } from 'react'
import { at, box, brass, cream, dot, fill, ink, line, mirrored, motion, oval, path, repeat, rotate, shade, type Materials } from './palette'
import { canopy, steps } from './architecture'
import { shrub } from './landscape'

export function expedition(m: Materials) {
  const { level, p, pennant, gem } = m
  return h('g',null,
    level>=2 && mirrored(at(79,175,1,
      path('M-13 0L-8-57H8L13 0Z',p('steel')),
      box(-16,-64,32,12,p('wood'),2,ink),box(-10,-82,20,18,p('panes'),2,ink),
      line('M0-64V-82',shade,2),canopy(m,0,-85,18,14),
      level>=4 && pennant(0,-95,.68))),
    mirrored(at(45,178,1,
      box(-12,-39,24,40,p('wood'),1,ink),line('M-10-35L-37-4M12-32L32-5',shade,6),
      box(-15,-8,30,9,p('steel'),1,ink))),
    box(-89,136,178,14,p('wood'),3,ink),
    line('M-85 139H85',cream,2.5),repeat(12,i=>dot(-76+i*14,146,1.5,brass)),
    at(0,146,1,
      path('M-38 30L-30 5H30L38 30Z',p('slate')),
      mirrored(m.pane(18,25,.78)),steps(m,0,34,1.1)),
    motion(level>0?'sb-airship':'',
      path('M-29 109L-58 59H58L29 109Z','none',shade,3.5),
      mirrored(line('M-42 65L-22 108M-13 67L-9 108',brass,2.8)),
      at(-4,111,1,
        path('M-39-8L-26 13Q-2 23 28 14L50-9 30-3H-12Z',p('wood'),shade,2.7),
        line('M-36-3Q2 7 44-6M-24 12Q0 19 30 12',brass,3),
        repeat(4,i=>dot(-18+i*13,7,3.6,p('panes'),ink)),
        level>=3 && at(-44,0,.9,
          motion('sb-turn',repeat(3,i=>rotate(i*120,path('M0 0Q-13-17-4-23Q4-24 0 0Z',p('ivory'))))),
          dot(0,0,6,p('gold'),ink))),
      at(0,57,1,
        path('M-52-11L-96-34-86-6-98 19-50 11Z',p('roof'),ink,2.6),
        line('M-90-28L-81-5-90 14',brass,3),
        oval(0,0,77,38,p('wall'),ink,2.6),
        path('M-76-1Q-51-39 0-35Q54-33 75-3Q46-18 0-14Q-55-15-76-1Z',p('roof'),shade,1.6),
        path('M-76 2Q-20-9 75 1Q57 21 0 23Q-51 20-76 2Z',p('roof'),shade,1.7),
        line('M-63-13Q-12-44 43-23M-66 5Q-17-3 44 3','#ffffff94',3),
        mirrored(line('M29-34Q49 3 30 34M49-28Q65 1 49 28',shade,4.2),
          line('M29-34Q49 3 30 34M49-28Q65 1 49 28',brass,2.3)),
        dot(0,0,22,p('gold'),ink,2.3),dot(0,0,17,p('roof'),ink),
        repeat(4,i=>rotate(i*90,fill('M0-16L5 0-5 0Z',i%2?brass:cream))),
        dot(0,0,5,p('gold'),shade),
        level>=3 && gem(78,0,.85),
        level>=5 && motion('sb-pulse',dot(0,0,34,p('halo')),m.spark(0,0,1.3)))),
    level>=4 && mirrored(at(60,154,.9,
      path('M-9-3H9V26L0 18-9 26Z',p('roof')),fill('M0 0L6 7 0 15-6 7Z',brass))),
    level>=5 && motion('sb-twinkle',m.spark(-52,22,.88),m.spark(52,23,.64)))
}

function blossom(m:Materials,x:number,y:number,s:number) {
  return at(x,y,s,repeat(5,i=>rotate(i*72,oval(0,-5,4.2,5.9,m.p('berry'),'#853956',.9))),
    dot(0,0,3.9,m.p('gold'),'#a7504c',1),dot(-1,-1,1.4,cream))
}

export function garden(m: Materials) {
  const { p, level, gem, spark } = m
  return h('g',null,
    mirrored(
      shrub(m,78,146,1.43,true),shrub(m,55,126,1.25),
      box(60,84,16,79,p('ivory'),2,ink),box(55,140,26,19,p('wall'),2,ink),
      line('M61 97Q93 108 61 124T67 148','#267353',6),
      line('M61 95Q90 107 58 122T65 146','#9fd963',2)),
    path('M-80 93Q-62 41 0 34Q62 41 80 93L58 93Q49 62 0 57Q-49 62-58 93Z',p('ivory')),
    line('M-76 90Q-61 47 0 39Q61 47 76 90',brass,3),
    mirrored(
      box(51,85,34,11,p('gold'),3,shade),
      repeat(6,i=>at(8+13*i,[39,42,46,53,63,77][i],1,
        dot(0,0,15-i%2*3,p('leaf'),'#266956',1.3),
        blossom(m,0,2,i%2?.74:1.04))),
      level>=2 && at(47,80,1,
        line('M0-21V12',brass,2.8),dot(0,13,13,p('lamp')),
        path('M0 2L8 12 0 27-8 12Z',p('panes')),dot(0,12,16,p('lamp')))),
    level>=3 && at(0,41,1,
      mirrored(path('M0-1Q-14-27-36-20Q-32-2 0 7Z',p('leaf'))),
      gem(0,-8,1.33)),
    oval(0,175,81,18,p('slate'),ink,2),
    oval(0,166,79,18,p('ivory'),ink,2),oval(0,165,70,13,p('water'),shade,1.6),
    level>0 && motion('sb-ripple',oval(0,165,48,9,'none','#d4ffff',2)),
    path('M-22 167Q-5 150-13 118H13Q5 150 22 167Q0 174-22 167Z',p('ivory')),
    box(-17,135,34,8,p('gold'),3,shade),gem(0,153,.79),
    path('M-44 113Q-36 139 0 136Q36 139 44 113Z',p('ivory')),
    oval(0,113,44,9,p('gold'),ink),oval(0,112,38,6,p('water'),ink),
    level>0 && mirrored(
      motion('sb-water',line('M26 115Q52 110 50 165M38 115Q58 120 58 161','#81f6ff',4.6),
        line('M26 115Q52 110 50 165M38 115Q58 120 58 161','#f5ffff',1.6)),
      oval(51,165,9,2,'#cffff3')),
    level>=3 && mirrored(motion('sb-water',
      line('M5 107Q34 48 38 110','#54e6ed',4),line('M5 107Q34 48 38 110','#e5ffff',2))),
    at(0,109,1,
      mirrored(rotate(-58,path('M0 1Q-16-13 0-39Q18-15 0 1Z',p('berry'),'#7a4161',1.6)),
        rotate(-26,path('M0 1Q-12-22 0-43Q16-22 0 1Z',p('berry'),'#7a4161',1.6))),
      path('M0 1Q-16-18 0-36Q16-18 0 1Z',p('ivory'),'#924264',1.7),
      gem(0,-10,.73)),
    mirrored(shrub(m,82,175,1.12,true),blossom(m,78,170,.84),
      level>=2 && blossom(m,62,183,.88)),
    level>=4 && motion('sb-float',dot(0,68,26,p('halo')),gem(0,65,1.15)),
    level>=5 && motion('sb-motes',mirrored(spark(26,78,.86),blossom(m,36,93,.62),blossom(m,76,44,.71))))
}

import {gold,painter,type Ink} from '../paint'

export function meteor(c:Ink){
 const {path,line,dot,glow,star,move,shade,grad}=painter(c)
 const rim='#491d40'
 glow(0,0,53,'#ff774da6')
 // The gaps between the three ribbons keep the direction clear at toolbar size.
 path('M-39 -4Q-23 -27 8 -41L1 -27Q22 -41 47 -48Q42 -25 26 -3L43 -12Q34 14 8 35Z',
  shade(-46,23,'#ffb560','#ff5248','#cd2051','#741c4d'),rim,4)
 path('M-38 -2Q-28 -19 1 -34L-8 -19Q14 -37 44 -45Q32 -17 12 4L35 -6Q24 13 4 28Z',
  shade(-42,21,'#fff8ad','#ffbd38','#ff6b16','#f52720'),'')
 path('M-28 -5Q-15 -12 -11 -18L-14 -8Q8 -26 36 -38Q20 -14 1 1L18 -4L-2 18Z',
  shade(-30,9,'#fffde0','#fff570','#ffb529'),'')
 line('M-32 -12Q-19 -25 -1 -34M12 -29Q26 -38 42 -45M16 20L34 0','#fff4b2',2)
 for(const [x,y,r] of [[-35,-25,7],[27,27,8]]){
  move(x,y,0,()=>{
   path('M-3 -2L17 -16L3 3Z',shade(-16,3,'#ff784300','#ffad48','#ffffb7'),'')
   glow(0,0,r*1.7,'#ff9448ba');star(0,0,r,'#fff7ad')
  })
 }
 // Dark lip, molten rim and a cut gold star with alternating facets.
 move(-14,13,.19,()=>{
  dot(0,1,31,shade(-27,30,'#ff9233','#ff5229','#b41747'),rim,3.5)
  dot(0,0,27,grad(-6,-10,40,'#fffead','#ffb51d','#f04716','#af1542'),'#fff488',2.5)
  line('M-28 1Q-27 19 -10 26M15 24L21 19','#ffcf53',2.5)
  const core='M0 -24L7 -9L23 -7L11 5L14 21L0 13L-15 21L-12 5L-24 -7L-7 -9Z'
  path(core,shade(-23,21,'#fffef8','#fff790','#ffbe28'),'#b63915',3.5)
  path('M0 0L0 -24L7 -9ZM0 0L23 -7L11 5ZM0 0L14 21L0 13ZM0 0L-15 21L-12 5ZM0 0L-24 -7L-7 -9Z',
   shade(-19,20,'#fff478','#ffbf16','#f77b0a'),'')
  line(core,'#ffffcc',1.9)
  glow(-4,-4,16,'#ffffe5df');star(-4,-4,11,'#fff')
 })
 star(-38,9,8);star(5,35,5,'#fffbc6');star(-9,-42,4,'#fff5b1');dot(36,15,2.2,'#ffe87a')
}

export function evolution(c:Ink){
 const {path,line,move,shade,grad,glow,star,dot}=painter(c)
 const edge='#102d3b',bronze='#844421'
 glow(0,0,53,'#47ffdcc9')
 // A pair of unfurling leaves cradles the ascending crystal.
 for(const side of [-1,1])move(0,0,0,()=>{
  path('M3 26Q18 8 46 10Q40 36 10 39Z',shade(9,38,'#daff6b','#42d16a','#008676'),edge,3.5)
  path('M6 33Q24 14 42 14Q27 20 23 33Z','#118b69','')
  line('M13 31L39 15','#dfff92',2.2)
  path('M6 25Q3 -3 22 -8Q39 -14 45 -23Q50 16 11 28Z',
   shade(-22,26,'#fcffac','#b5f946','#2bd681','#008585'),edge,3.5)
  path('M10 23Q35 0 43 -16Q44 11 10 23Z',shade(-13,23,'#aee92c','#16b35a','#057c79'),'')
  line('M11 21Q34 2 42 -15M28 4L29 -6M23 10L36 7','#f5ffb0',2.3)
  line('M22 -5Q34 -9 42 -17','#fffed3',2)
 },side,1)
 const arrow='M0 -47L29 -15L12 -19L12 2L0 18L-12 2L-12 -19L-29 -15Z'
 path(arrow,shade(-46,18,'#fffbd3','#ffd94b','#f58d23','#9f4a38'),edge,4.5)
 line('M-27 -16L0 -45L27 -16M-10 -18V0','#fff8ae',2.5)
 path('M0 -39L19 -20L7 -24V0L0 9L-7 0V-24L-19 -20Z',
  grad(-5,-24,28,'#f8fff5','#64ffec','#18cba9','#076686'),bronze,2)
 path('M0 -38L0 8L7 0V-24L19 -20Z',shade(-38,6,'#ccffcd','#19cec3','#136ba2'),'')
 line('M-15 -22L0 -37V3','#faffdf',2.3)
 path('M-29 27L0 12L29 27L23 39L0 30L-23 39Z',
  shade(12,39,'#fffcd1','#ffdf62','#cb6b22'),edge,3.6)
 line('M-25 28L0 16L25 28','#ffffc3',2.6)
 path('M0 5L17 23L0 47L-17 23Z',shade(6,45,...gold),bronze,2.8)
 path('M0 11L12 23L0 40L-12 23Z',shade(12,39,'#c7fffc','#13ffc4','#009b8c'),'#206878',2)
 path('M0 12L-11 23L0 27L11 23Z','#9dffef','')
 path('M0 12L11 23L0 39L3 24Z','#00bcac','')
 line('M-10 23L0 13L3 24L0 37','#f1ffde',1.6)
 glow(-5,19,14,'#fffda884');star(-6,19,9,'#fff')
 star(-28,-32,9,'#fff292');star(29,-33,7,'#fffece');dot(20,-40,2,'#acffef')
}

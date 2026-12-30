import { ink, type Brush } from '../../festival/brush'
import { lime, tau } from '../../paint'
import { blossom, bronze, firecracker, gilt, gold, jade, jewel, red, tassel } from './motifs'

export function springEnvelope(p: Brush) {
  const { move, box, path, line, sweep, shade, dot, spark } = p
  move(-2, 1, -.19, () => {
    box(-32, -39, 64, 81, 7, sweep(-31, -31, 22, 42, ...red), ink, 3.6)
    path('M-30 -35H27L-30 13Z', '#ffd37c37', '')
    path('M30 -10V33Q30 40 23 40H-22Z', sweep(6, -3, 16, 36, '#fd301d00', '#851343a8'), '')
    box(-27, -34, 54, 71, 4, '', shade(-34, 37, '#fff7a4', '#ffb11f', '#ffc14e'), 2)
    line('M-30 -13V22M17 40H23Q30 40 30 32', '#ff9c65', 2.4)
    path('M-30 -14Q0 24 30 -14V-32H-30Z', '#8a0a32', '')
    path('M-32 -22V-33Q-32 -40 -25 -40H25Q32 -40 32 -33V-22Q0 6 -32 -22Z',
      shade(-40, -7, '#ffac69', '#ff4127', '#b7082c'), ink, 2.8)
    line('M-30 -24Q0 2 30 -24M-26 -35H8', '#ffed89', 2.8)
    dot(1, -4, 16, '#65083299')
    dot(0, -8, 16, sweep(-13, -21, 12, 4, ...gold), bronze, 2.5)
    dot(0, -8, 11, shade(-19, 4, '#942715', '#ff8711'), '#fff199', 1.8)
    box(-5, -13, 10, 10, 1, '#620d30', '#ffdf55', 3.8)
    line('M-13 -12Q-11 -21 -3 -21M9 -1L6 3', '#fffac1', 2.6)
    line('M-28 25Q-20 29 -10 18T8 14M-28 31Q-11 30 -4 36', '#ffce47', 2.6)
    blossom(p, -12, 20, 8)
    blossom(p, 10, 15, 5)
    spark(-11, -18, 8, '#fff19e')
  })
  spark(33, -26, 8, '#ffde79')
}

export function springLantern(p: Brush) {
  const { band, oval, path, line, grad, shade, box, pair, glow, spark, move, dot } = p
  band('M-10 -34Q0 -58 10 -34', 3.5, '#ffc237')
  tassel(p, 0, 30, -.11)
  // Layer the ribs over the backlit silk. A narrow cool return on the
  // shadow side keeps the red outline separate from the gold fittings.
  oval(0, -3, 44, 32, grad(-5, -7, 51, '#fffac4', '#ffab15', '#ff3611', '#c40531', '#560d3b'), ink, 3.6)
  pair(0, () => {
    path('M17 -30C49 -20 48 16 17 25C39 11 38 -15 17 -30Z',
      shade(-30, 25, '#ff925d', '#ff1521', '#8f0937'), '#880728', 1.7)
    path('M10 -31Q36 -3 10 26Q28 -4 10 -31Z', '#b5112a', '')
    line('M17 -26Q48 -4 18 22M13 -25Q31 -4 13 21', '#ffb039', 2)
    line('M19 22Q32 19 37 11', '#ff563c', 2.2)
  })
  path('M-37 -9Q-31 -29 -5 -30Q0 -24 -10 -18Q-20 -18 -37 -9Z', '#fff5ab60', '')
  line('M-35 -13Q-31 -20 -24 -22M-18 -19L-16 -22', '#fff4bd', 3.2)
  for (const y of [-37, 22]) move(0, y, 0, () => {
    box(-21, 0, 42, 10, 4, gilt(p, 21), bronze, 2.4)
    line('M-18 2H5M13 2H17', '#fffed1', 1.9)
    line('M-18 8H16', '#9837259e', 1.7)
    dot(0, 5, 2.8, '#e33215', bronze, 1.2)
  })
  glow(0, -3, 27, '#ffec24d0')
  path('M-2 -24Q11 -18 9 -6L14 -11C21 18 -17 24 -14 0L-10 -10L-7 -4Q0 -12 -2 -24Z',
    shade(-23, 16, '#fffde2', '#fff952', '#ff8212'), '#ad3212', 2.4)
  path('M3 -7Q14 11 0 13Q-10 9 3 -7Z', '#fffde0', '')
  line('M0 19V11', '#83203a', 3)
  spark(-29, -19, 8, '#fffd9f')
}

export function springFirecracker(p: Brush) {
  const { band, move, path, line, shade, dot, spark } = p
  band('M-23 -13C-36 -39 -4 -54 4 -30L16 6', 3.5, '#ffcc45')
  firecracker(p, -21, 5, -.32, 1.04)
  firecracker(p, 0, 13, -.12, 1.14)
  move(23, -5, .24, () => {
    path('M0 -36L16 -24V29L0 39L-16 29V-24Z', shade(-34, 37, ...gold), ink, 3)
    path('M0 -29L11 -21V25L0 32L-11 25V-21Z', shade(-29, 32, ...red), bronze, 1.7)
    path('M-10 -20L0 -27L10 -20V-10L-10 4Z', '#ffd59266', '')
    line('M-13 -21V24M5 32L12 25', '#fff399', 2.1)
    dot(0, -21, 4, ink, '#ffd04e', 2)
    band('M0 -21Q2 -42 -19 -33', 3, '#ffc02e')
    line('M0 -11V18M-8 -4L8 12M8 -4L-8 12', '#fff298', 3.2)
  })
  spark(-29, -28, 8, '#ffdf4a')
  spark(-9, 24, 6, '#ffef99')
}

export function dragonPouch(p: Brush) {
  const { move, path, line, shade, grad, box, band, pair, gem, spark } = p
  for (const side of [-1, 1]) tassel(p, side * 9, 28, -side * .23)
  band('M-10 -24C-39 -49 4 -52 0 -25C3 -52 38 -49 10 -24', 3.8, '#ff5961')
  path('M-12 -19Q-50 -2 -32 23L0 37L32 23Q50 -2 12 -19L23 -34Q8 -31 0 -39L-22 -34Z',
    grad(-12, -13, 59, ...jade), ink, 3.6)
  path('M-12 -18Q-30 -1 -25 16Q-22 -2 -5 -18L0 -7L6 -18Q27 -9 27 12Q34 -9 12 -18Z', '#0757788e', '')
  path('M-30 20Q0 34 34 14L30 22L0 35Z', '#12ffc45c', '')
  pair(0, () => {
    line('M5 -20L9 -30M15 -14Q30 -7 32 5M5 30L25 20', '#caff9f', 2.2)
    path('M1 -19Q42 -34 37 -11Q32 0 1 -19Z', shade(-24, -8, ...red), ink, 2.3)
    line('M10 -19Q27 -24 30 -16', '#ffd753', 2)
    line('M29 12Q21 20 9 21', '#1e6a9d', 3.8)
  })
  box(-14, -24, 28, 9, 4, shade(-24, -15, ...gold), bronze, 2)
  move(0, 7, Math.PI / 4, () => {
    box(-16, -16, 32, 32, 5, shade(-17, 18, '#fff796', '#ffca2f', '#ff6d19'), bronze, 2.5)
    box(-12, -12, 24, 24, 4, '#e83254', '#fff3af', 1.7)
  })
  blossom(p, 0, 7, 10)
  gem(0, -20, 5, ['#f5fdff', '#8cc4ff', '#5424b2'])
  line('M-32 4Q-32 -3 -23 -8M-32 10V12M7 30L25 21', '#ddffe8', 2.8)
  spark(-25, 0, 7, '#fffbc4')
}

export function dragonMugwort(p: Brush) {
  const { move, line, path, shade, band, box, leaf, oval, spark } = p
  for (const [angle, size] of [[-.67, .88], [.72, .83], [-.29, .96], [.34, .99], [.03, 1.05]]) {
    move(0, 20, angle, () => {
      band('M0 22V-22', 3, '#c6e941', '#105538')
      path('M0 -3Q-18 -11 -15 -27L-6 -22Q-17 -34 -11 -45L-5 -39Q-9 -52 0 -62Q8 -54 6 -41L13 -46Q16 -34 7 -26L16 -29Q15 -12 0 -3Z',
        shade(-61, -5, ...lime), '#104638', 2.7)
      path('M0 -6V-59Q8 -49 5 -38L11 -42Q12 -31 5 -24L13 -26Q10 -15 0 -6', '#00846875', '')
      line('M0 -5V-54M-8 -36L0 -28L8 -35M-9 -22L0 -15L8 -21', '#edff9e', 2)
    }, size)
  }
  leaf(-3, 16, 40, -1.23, jade)
  leaf(5, 15, 42, 1.27, jade)
  box(-15, 12, 30, 14, 5, shade(12, 27, ...red), ink, 2.5)
  line('M-13 15L12 21M-12 22L13 15', '#ffe36e', 2.4)
  oval(0, 21, 9, 7, '#64133c96')
  jewel(p, 0, 18, 7.3)
  line('M-5 -24L-3 -33M-6 -16L-5 -20', '#fffecb', 2.6)
  spark(-24, -25, 6, '#eeff9e')
}

export function dragonPaddle(p: Brush) {
  const { move, path, line, box, sweep, shade, gem, dot, spark } = p
  path('M-45 16Q-30 34 -6 18Q22 -1 42 8Q26 7 18 21L37 17Q19 41 -13 34Q-37 32 -45 16Z',
    shade(5, 40, '#ecffff', '#22e7ff', '#0963b9'), '#143856', 3)
  line('M-4 25Q12 12 26 12M6 30L20 26', '#beffff', 2.5)
  move(0, 0, .77, () => {
    box(-5, -8, 10, 55, 4, sweep(-5, 0, 6, 0, ...gold), ink, 3)
    box(-13, 41, 26, 10, 4, shade(41, 51, ...red), ink, 3)
    path('M0 -55Q22 -41 19 -15L6 5H-6L-19 -15Q-22 -41 0 -55Z', sweep(-20, 0, 20, 0, ...gold), ink, 3.2)
    path('M0 -49Q17 -36 14 -16L0 3L-14 -16Q-17 -36 0 -49Z', shade(-48, 3, ...jade), '#165168', 2.3)
    path('M0 -46V-3L13 -18Q14 -36 0 -46Z', '#03497795', '')
    path('M-12 -19Q-16 -32 0 -46L-2 -30L-11 -14Z', '#eeffc386', '')
    line('M-12 -28Q-10 -37 -4 -41M3 -7L11 -18', '#d9ffe4', 2.6)
    line('M-2 12V35', '#fff4ab', 2.1)
    line('M-10 -27L0 -18L10 -27M0 -18V-41', '#fff78e', 2.8)
    box(-9, 0, 18, 9, 3, shade(0, 9, ...gold), bronze, 2)
    gem(0, -2, 6, red)
  })
  dot(-38, 7, 4, '#60efff', '#ecffff', 1.5)
  spark(14, -35, 7, '#e7ff83')
}

export function moonCake(p: Brush) {
  const { path, oval, line, move, shade, grad, dot, spark } = p
  // The two identical scalloped contours are separated by the baked crust.
  const rim = 'M-39 9Q-49 0 -39 -9Q-40 -19 -27 -21Q-19 -31 -9 -28Q0 -35 9 -28Q22 -31 27 -21Q40 -19 39 -9Q49 0 39 9Q40 19 27 21Q19 31 9 28Q0 35 -9 28Q-19 31 -27 21Q-40 19 -39 9Z'
  move(0, 8, 0, () => path(rim, shade(-5, 31, '#ffcd40', '#db6715', '#923025'), ink, 3.4))
  for (const [x, y] of [[-39, 6], [-27, 18], [-10, 25], [10, 25], [27, 18], [39, 6]]) {
    line(`M${x} ${y - 6}v15`, '#872820', 4.2)
    line(`M${x + (x > 0 ? -3 : 3)} ${y - 5}v13`, '#ffbc49', 2.4)
  }
  move(0, -6, 0, () => {
    path(rim, grad(-8, -17, 55, '#fffd98', '#ffbc36', '#ef750d', '#b72e0a'), bronze, 3)
    line('M-40 4Q-44 -2 -36 -8Q-35 -16 -26 -18Q-21 -26 -10 -25Q0 -31 8 -26', '#fff7ac', 2.8)
    oval(0, 0, 35, 24, shade(-24, 24, '#8c2612', '#d9530d', '#a43710'), '#ffdf70', 2.5)
    move(0, 0, 0, () => {
      for (let i = 0; i < 8; i++) move(0, 0, i * tau / 8, () => {
        path('M0 -6Q-17 -20 0 -31Q17 -20 0 -6Z', shade(-30, -7, '#fffb99', '#ffa31c', '#df4811'), bronze, 1.8)
        line('M-4 -18Q-7 -24 0 -28', '#ffffbd', 1.8)
      })
      dot(0, 0, 12, shade(-12, 12, ...gold), bronze, 2.7)
      path('M2 -9A9 9 0 1 0 8 3Q-4 6 2 -9Z', '#fff5a6', bronze, 1.5)
    }, 1, .7)
  })
  spark(-28, -23, 7, '#ffed88')
}

export function moonBrew(p: Brush) {
  const { path, box, oval, line, move, grad, shade, leaf, glow, spark } = p
  glow(0, 1, 50, '#ffa63581')
  path('M-13 -30H13V-18C19 -9 38 -9 35 15Q33 40 9 42H-9Q-34 40 -35 15C-37 -9 -19 -9 -13 -18Z',
    grad(-10, 2, 48, '#fffce2', '#e4cdff', '#9963cf', '#48236e'), ink, 3.6)
  path('M-30 5Q-13 -1 2 6Q17 13 30 4Q34 35 6 38H-7Q-31 36 -30 5Z',
    grad(-6, 7, 36, '#fff588', '#ffbc12', '#e65d0f', '#a32345'), bronze, 2)
  line('M-27 6Q-15 1 1 8T28 7M-8 35Q13 39 23 25', '#ffec7c', 2.3)
  box(-12, -42, 24, 14, 3, shade(-42, -27, '#ffe893', '#b14a2c'), ink, 2.6)
  oval(0, -41, 12, 4, '#ffe585', bronze, 2)
  box(-17, -33, 34, 10, 4, shade(-33, -23, ...gold), ink, 2.5)
  line('M-14 -20Q0 -16 14 -20Q26 -26 33 -16M10 -18L22 2', '#882350', 4)
  move(18, -17, 0, () => {
    leaf(0, 0, 22, .85, jade)
    blossom(p, 0, 0, 10, 4)
  })
  blossom(p, 4, 17, 12, 4)
  blossom(p, -11, 24, 6, 4)
  path('M-30 7Q-27 -6 -12 -10L-21 5L-21 23Q-29 16 -30 7Z', '#ffffff54', '')
  path('M9 37Q32 30 30 9L22 20L17 32Z', '#fe70af80', '')
  line('M-25 -1L-20 -5M-26 11Q-26 19 -22 23M19 30L23 26', '#ffffed', 3.6)
  spark(-26, 2, 7, '#fffca9')
}

export function moonRabbit(p: Brush) {
  const { path, line, oval, dot, grad, shade, box, pair, glow, spark } = p
  glow(0, 0, 50, '#ffdf4e9a')
  pair(0, () => {
    path('M5 -8Q5 -46 24 -45Q40 -39 19 -5Z', shade(-45, -7, '#ffffff', '#fff0b0', '#ffb765'), ink, 3.2)
    oval(18, -24, 5.4, 15, shade(-37, -10, '#f86697', '#ffb491'), '', 0, .32)
  })
  oval(0, 7, 36, 29, grad(-7, 1, 46, '#fffef9', '#fff4a8', '#ffb742', '#b33268'), ink, 3.5)
  path('M-30 -3Q-20 -27 11 -17Q-1 -17 -6 -6Z', '#ffffff99', '')
  line('M-30 4L-31 10M10 31Q25 27 29 17', '#fff8ac', 2.5)
  pair(0, () => {
    line('M17 -16Q38 7 17 30', '#f79745', 2.5)
    oval(12, 6, 4, 6, '#3b194a')
    dot(11, 4, 1.7, 'white')
    oval(19, 14, 6, 3.6, '#ff8782')
  })
  path('M-4 11H4L0 15Z', '#df4c74', '#732049', 1.7)
  line('M-6 17Q-3 20 0 15Q3 20 6 17', '#732049', 1.7)
  box(-18, 31, 36, 9, 4, gilt(p, 18), bronze, 2.3)
  tassel(p, 0, 39, 0, .58)
  blossom(p, -20, -16, 9, 4)
  spark(28, -9, 7, '#fff489')
}

export function halloweenCandy(p: Brush) {
  const { path, move, line, grad, shade, pair, dot, spark, glow, oval } = p
  glow(0, 0, 49, '#ac46ff97')
  move(0, 0, -.42, () => {
    pair(0, () => {
      path('M18 -9L45 -25L42 -9L49 -2L42 8L46 22L18 10Z', shade(-23, 21, '#ffef79', '#ff9320', '#f53931', '#8a143f'), ink, 3.5)
      path('M23 -4L41 -13L36 -2L46 -2L25 4L41 14L20 9Z', '#ffcc36', '')
      line('M30 -7L40 -15M29 5L38 11', '#fff497', 2)
    })
    dot(0, 0, 29, grad(-10, -15, 44, '#ebd0ff', '#b246f2', '#7d1dba', '#330e57'), ink, 3.6)
    for (let i = 0; i < 5; i++) move(0, 0, i * tau / 5, () => {
      path('M0 0Q-4 -23 18 -19Q12 -25 5 -26Q-10 -16 0 0Z',
        shade(-26, 0, '#fbffbc', '#3dffcf', '#59bdff'), '#422c85', 1.3)
    })
    line('M-21 -9Q-16 -21 -4 -22M8 23Q16 21 21 13', '#fff8fb', 3)
    oval(-9, -15, 12, 5, '#ffeaff67', '', 0, -.49)
    dot(-20, -2, 2.7, '#fff')
    line('M-6 24Q6 27 15 20', '#ff89dc', 2.5)
  }, .93)
  spark(-22, -20, 9, '#deffe4')
  spark(31, 23, 6, '#ffcc3b')
}

export function halloweenCape(p: Brush) {
  const { path, pair, line, shade, sweep, dot, gem, spark } = p
  path('M-26 -17Q0 -29 26 -17L42 28Q24 16 16 37L0 29L-17 39Q-23 17 -43 27Z',
    shade(-18, 40, '#69143d', '#e71548', '#ff733d'), ink, 3.5)
  pair(0, () => {
    path('M0 -10Q7 -35 35 -40Q24 -22 29 -9Q45 3 46 31Q30 17 22 39Q12 26 6 43Q-8 6 0 -10Z',
      sweep(4, -34, 29, 34, '#f8c7ff', '#a155f4', '#6229b0', '#261654'), ink, 3.4)
    line('M8 36Q14 23 21 33Q27 16 42 26M28 -9Q38 0 42 14', '#ef98ff', 2.5)
    path('M5 -14L29 -34Q20 -23 25 -12L5 -3Z', shade(-33, -5, ...red), '#501445', 2)
    path('M7 -3Q29 4 39 23Q24 10 20 30Q16 11 7 -3Z', '#bc55ff73', '')
    line('M7 0Q18 14 21 29M9 -5Q28 -10 38 10', '#c778ff', 2)
    line('M8 -14Q18 -27 29 -31M12 2L20 9', '#fff1a5', 2.7)
  })
  path('M-9 -3Q-3 11 -2 30L4 17L8 -4Z', shade(-5, 30, ...red), ink, 2.5)
  dot(0, -9, 12, shade(-20, 3, ...gold), ink, 2.6)
  gem(0, -9, 7, ['#ffffab', '#ff5c5b', '#b6095d'], bronze)
  spark(-7, -16, 6, '#fff395')
}

export function halloweenPumpkin(p: Brush) {
  const { path, band, line, oval, shade, grad, leaf, glow, pair, spark } = p
  band('M-31 -9C-33 -54 31 -56 31 -9', 4, '#b676f3')
  path('M-8 -18L-6 -34L7 -42L13 -36Q3 -32 7 -18Z', shade(-40, -19, ...lime), ink, 3)
  for (const i of [-2, 2, -1, 1, 0]) {
    const x = i * 13, y = 7 - Math.abs(i)
    oval(x, y, 18, 33 - Math.abs(i) * 3, grad(x - 5, -15, 58, '#ffeb51', '#ff9210', '#ed3d07', '#911533'), i ? '#631335' : '#b73213', 2.7)
  }
  leaf(-3, -22, 23, -1.25, lime)
  path('M-33 0Q-30 -16 -9 -20Q7 -28 25 -11L11 -12Q-7 -14 -16 -6Z', '#fff07752', '')
  line('M-37 2Q-35 -9 -28 -11M-11 -9Q-8 -18 -2 -18M23 27L27 23', '#fff38f', 3.1)
  glow(0, 8, 31, '#ffba1366')
  pair(0, () => {
    path('M6 5L26 -6L23 9L13 12Z', shade(-5, 12, '#ff5e12', '#fff346', '#fffecb'), '#481237', 4)
    line('M28 -10L24 -14', '#ffed7f', 2.7)
  })
  path('M-28 13L-15 18L-12 23L-7 22L-7 17L4 19L9 15L13 20L28 12Q18 28 9 29L7 25H0L-1 30Q-21 27 -28 13Z',
    shade(15, 30, '#fffeb0', '#ffcd17'), '#481237', 3.2)
  spark(-34, -10, 7, '#ffed7a')
}

// Amber Lion expedition relic. The red mane is also the Spring Festival crest.
export function springLion(p: Brush) {
  const { pair, path, line, grad, shade, oval, dot, spark } = p
  pair(0, () => {
    path('M14 -19Q17 -41 39 -38Q31 -28 40 -20Q49 -6 36 6L43 19L29 20L26 35L10 31L0 44V-16Z',
      grad(23, -19, 52, ...red), ink, 3.4)
    path('M15 -16Q37 -18 30 -33Q45 -15 26 -4L39 -1Q34 15 21 13L26 26L8 19Z',
      shade(-31, 26, ...gold), bronze, 2.3)
    path('M14 -20Q5 -35 18 -46Q16 -35 27 -29L22 -15Z', shade(-45, -17, ...gold), ink, 3)
  })
  oval(0, 1, 31, 34, grad(-8, -20, 53, ...gold), ink, 3.5)
  oval(0, 21, 19, 11, '#631135', ink, 2.5)
  oval(0, 27, 10, 5, '#ff5a67')
  pair(0, () => {
    path('M6 17L15 15L11 28Z', '#fffacf', ink, 2)
    oval(15, 0, 14, 15, '#fff7d6', ink, 3)
    oval(13, 0, 9, 11, grad(10,-6,14,'#237879','#162242','#1c112a'), ink, 1.8)
    dot(11, -4, 3.8, 'white')
    dot(17, 3, 1.9, '#64fff0')
    path('M1 -11Q12 -31 31 -20L36 -25Q37 -4 17 -10L6 -5Z', shade(-22, -5, ...red), ink, 2.6)
    line('M6 -14Q13 -22 23 -18', '#ffe578', 3)
    oval(11, 13, 12, 7, '#ffe599', bronze, 2)
  })
  path('M-11 9Q0 2 11 9Q0 24 -11 9Z', '#301832', ink, 2.5)
  line('M-5 9H1', '#ff95a8', 2.2)
  jewel(p, 0, -24, 11)
  spark(-30, -16, 6, '#ffef61')
}

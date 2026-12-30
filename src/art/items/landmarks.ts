import { flame, gold, ice, jade, lime, outline, painter, tau, violet, wood, type Ink } from '../paint'

export const landmarks = [
  'anchor', 'antlers', 'anvil', 'apple', 'battery', 'bell', 'berries', 'bridge',
  'butterfly', 'cannon', 'cart', 'chain', 'clock', 'coil', 'earth', 'eclipse',
  'feather', 'fern', 'flower', 'gear', 'hammer', 'honey', 'hourglass', 'key',
  'kite', 'letter', 'lock', 'magnet', 'mill', 'mirror', 'mist', 'mountain',
  'mushroom', 'nest', 'paw', 'pickaxe', 'planet', 'pot', 'river', 'roots',
  'shell', 'sign', 'signal', 'spring', 'stairs', 'stone', 'tent', 'track',
  'tree', 'tunnel', 'volcano', 'vortex', 'watch', 'waterfall', 'wave', 'well', 'wheel',
] as const
export type Landmark = typeof landmarks[number]

// Drawn in the same 100-unit space as inventory items. Broad outlines and
// small highlights leave the centre readable even inside a regional crest.
export function drawLandmark(c: Ink, key: Landmark) {
  const { path, line, oval, dot, box, move, shade, star, leaf, gem } = painter(c)
  const brass = shade(-38, 38, ...gold), timber = shade(-35, 40, ...wood)
  const steel = shade(-38, 38, '#ffffff', '#a4eaff', '#4e7db1')
  const water = shade(-26, 38, ...ice), ember = shade(-36, 36, ...flame)
  const green = shade(-38, 26, ...lime), lilac = shade(-35, 35, ...violet)
  const ivory = '#fff7bf', dark = '#202042'
  const spokes = (n: number, draw: () => void) => {
    for (let i = 0; i < n; i++) move(0, 0, i * tau / n, draw)
  }
  switch (key) {
    case 'sign':
      box(-6, -43, 12, 88, 4, timber, outline)
      path('M-36 -34H24L44 -19L24 -4H-36ZM32 3H-24L-41 17L-24 30H32Z', brass)
      line('M-24 -19H23L16 -26M-24 17H20', '#80412d', 5)
      break
    case 'antlers':
      for (const side of [-1, 1]) move(0, 0, 0, () => {
        const horn = 'M0 21Q39 2 24 -37M22 -6Q36 -8 40 -26M26 -14L11 -26'
        line(horn, outline, 15)
        line(horn, brass, 9)
      }, side, 1)
      gem(0, 23, 15, jade)
      break
    case 'tree':
      path('M-9 -7L-13 26L-32 39H32L12 23L8 -7Z', timber)
      for (const [x, y] of [[-21, 0], [21, 0], [0, -21]]) dot(x, y, 24, green, outline, 4)
      line('M-10 -26Q-6 -36 6 -34M-36 -2L-32 -9', ivory, 4)
      break
    case 'flower':
      spokes(6, () => oval(0, -23, 13, 22, lilac, outline, 3))
      dot(0, 0, 16, brass, outline, 4)
      star(-5, -5, 8)
      break
    case 'butterfly':
      for (const side of [-1, 1]) move(0, 0, 0, () => {
        path('M3 1Q10 -35 43 -36Q48 -6 23 6Q46 24 19 35Q4 29 3 1Z', lilac)
        dot(27, -15, 8, ice[1], ivory, 3)
        line('M0 -9Q4 -22 11 -27', ivory, 4)
      }, side, 1)
      oval(0, 5, 7, 24, brass, outline)
      break
    case 'honey':
      for (const [x, y] of [[-18, -13], [18, -13], [0, 18]]) move(x, y, 0, () => {
        path('M0 -21L18 -10V10L0 21L-18 10V-10Z', brass, '#8d4323', 4)
        dot(0, 0, 10, '#ec751a', ivory, 3)
      })
      break
    case 'berries':
      leaf(0, -12, 41, -.96)
      leaf(0, -12, 45, .92)
      for (const [x, y] of [[-19, 0], [20, 1], [0, 21]]) {
        dot(x, y, 20, shade(y - 19, y + 20, '#a7efff', '#6266ff', '#472799'), outline, 3)
        star(x - 6, y - 6, 8)
      }
      break
    case 'fern':
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) leaf(0, 28 - 15 * i, 40 - i * 4, s * 1.05, i % 2 ? lime : jade)
      line('M0 40V-28Q6 -49 16 -37Q22 -27 13 -25', ivory, 5)
      break
    case 'mushroom':
      box(-15, -5, 30, 46, 13, brass, outline)
      path('M-42 5Q-42 -31 0 -42Q42 -31 42 5Q0 20 -42 5Z', ember)
      dot(-16, -12, 9, ivory)
      dot(12, -21, 7, ivory)
      dot(26, -3, 5, ivory)
      break
    case 'shell':
      for (const i of [-2, 2, -1, 1, 0]) move(0, 27, i * .48, () =>
        oval(0, -29, 15, 34, shade(-60, 4, '#fff7ef', '#ffbca6', '#bc5174'), outline, 3))
      dot(0, 23, 13, steel, ivory, 3)
      break
    case 'nest':
      for (const x of [-18, 18, 0]) oval(x, -8, 14, 23, steel, outline, 3, x / 32)
      path('M-45 3Q0 13 45 3L30 31Q0 48 -31 31Z', timber)
      line('M-33 19L29 12M-25 28L23 19M-4 11L16 30', gold[1], 4)
      break
    case 'apple':
      path('M0 -17C42 -45 50 32 14 39L0 35L-14 39C-52 31 -41 -44 0 -17Z', ember)
      leaf(0, -15, 40, .94)
      line('M0 -15L-8 -34M-24 4L-19 -6', ivory, 5)
      break
    case 'roots':
      line('M0 -36V-4L-29 26M1 -9L32 24M0 -4L4 38M-16 13L-14 35M19 11L34 -4', timber, 13)
      leaf(0, -11, 44, -.87)
      leaf(0, -18, 41, 1.09)
      gem(0, -5, 11, jade)
      break
    case 'paw':
      path('M-28 17Q0 -28 28 17Q44 46 0 34Q-44 46 -28 17Z', brass)
      for (const x of [-33, -12, 12, 33]) oval(x, Math.abs(x) - 39, 10, 14, brass, outline, 3, x / 60)
      break
    case 'tent':
      path('M-44 30L0 -36L44 30Z', brass)
      path('M-19 30L0 -17L19 30Z', ember)
      line('M-12 -45L5 -27M12 -45L-6 -26M-36 31H36', ivory, 5)
      break
    case 'well':
      box(-32, 3, 64, 31, 6, timber, outline)
      line('M-25 4V-28M25 4V-28', gold[1], 7)
      path('M-43 -14L0 -42L43 -14Z', ember)
      oval(0, 6, 33, 11, water, ivory, 4)
      break
    case 'spring':
      for (const s of [-1, 1]) move(0, 0, 0, () => {
        path('M1 27Q-3 -33 41 -9Q16 -11 14 27Z', water)
        dot(35, 4, 5, ice[1])
      }, s, 1)
      path('M0 -44Q29 -9 0 -6Q-29 -9 0 -44Z', water)
      path('M-42 20H42Q0 66 -42 20Z', brass)
      break
    case 'watch':
      path('M-26 38L-19 -19H19L26 38Z', steel)
      box(-21, -24, 42, 22, 4, brass, outline)
      path('M-34 -22L0 -45L34 -22Z', ember)
      line('M0 17V36', dark, 12)
      star(0, -13, 14)
      break
    case 'stone':
      path('M-28 32L-23 -30L-2 -45L25 -32L28 32Z', steel)
      path('M0 -28L14 -8L0 15L-14 -8Z', lilac, dark, 4)
      box(-35, 25, 70, 14, 4, brass, outline)
      break
    case 'stairs':
      path('M-40 38V13H-15V-10H8V-32H36V38Z', steel)
      line('M-39 15H-14V-8H10V-30H33', ivory, 6)
      star(-20, -24, 14)
      break
    case 'tunnel':
      path('M-43 29L-40 -13L-19 -34L13 -39L39 -17L44 29Z', steel)
      path('M-24 29V-4Q0 -38 25 -4V29Z', dark)
      line('M-22 35L-8 10M22 35L8 10M-17 26H17', gold[1], 5)
      break
    case 'bridge':
      path('M-45 3Q0 -29 45 3V27H30Q0 -13 -30 27H-45Z', timber)
      line('M-38 7V-24M38 7V-24M-37 -20Q0 -37 37 -20', gold[1], 5)
      line('M-29 34Q-13 28 0 34T29 34', ice[1], 5)
      break
    case 'mountain':
    case 'volcano':
      path('M-47 29L-16 -31H12L46 29Z', key === 'mountain' ? steel : timber)
      if (key === 'volcano') {
        path('M-27 -13L-15 -32H12L30 1L11 -8L9 23L-4 -9L-13 6L-14 -14Z', ember)
        line('M-10 -37L-19 -44M9 -38L16 -45M0 -38V-47', gold[1], 5)
      } else path('M-29 -7L-2 -44L25 -7L7 -15L0 -4L-10 -15Z', ivory)
      break
    case 'earth':
      path('M-44 17L-30 -21L-7 -32L20 -28L43 22L7 37L-26 32Z', timber)
      line('M-5 -29L12 -7L-8 8L1 33M-7 8L-26 -1L-39 13M12 -7L30 -11', '#ffda51', 6)
      break
    case 'mist':
      for (const [x, y, r] of [[-23, 1, 18], [21, 2, 20], [-2, -12, 23]]) dot(x, y, r, steel)
      line('M-39 12H23M-25 24H38M-14 36H20', ice[1], 6)
      break
    case 'river':
      path('M-22 -36H7C89 2 -33 4 38 36H-41C-77 2 54 -7 -22 -36Z', water)
      line('M-1 -31C67 2 -44 4 -13 28', '#fff', 5)
      break
    case 'waterfall':
      path('M-42 25L-33 -29L27 -35L44 30Z', timber)
      path('M-22 -36H22Q14 16 37 30H-41Q-13 16 -22 -36Z', water)
      line('M-9 -22Q-5 12 -17 19M5 -14V8', '#fff', 5)
      oval(0, 30, 40, 8, ice[1], ivory, 3)
      break
    case 'wave':
      path('M-45 23C-13 21 -25 -51 23 -35L43 -12C9 -29 -8 26 45 19Q0 53 -45 23Z', water)
      line('M-27 20Q-5 14 -4 -13Q0 -34 23 -29', '#fff', 6)
      break
    case 'pot':
      path('M-23 -29H23C9 -7 49 -9 30 32Q0 47 -30 32C-49 -9 -9 -7 -23 -29Z', ember)
      box(-29, -38, 58, 13, 5, brass, outline)
      line('M-30 5H30M-28 15L-14 25L0 15L14 25L28 15', ivory, 5)
      break
    case 'anvil':
      path('M-46 -23H11V-32H41V-10L14 1V18L35 33H-30L-8 14V1Q-34 0 -46 -23Z', steel)
      line('M-33 -16H33M-8 26H12', ivory, 5)
      star(-14, -32, 12)
      break
    case 'pickaxe':
    case 'hammer':
      move(0, 0, .68, () => {
        box(-7, -27, 14, 73, 4, timber, outline)
        if (key === 'hammer') box(-35, -39, 70, 33, 6, steel, outline)
        else path('M-44 1Q-17 -57 44 1Q2 -19 -44 1Z', steel)
        gem(0, -21, 12, gold)
      })
      break
    case 'cannon':
      move(6, -4, -.55, () => {
        box(-38, -15, 78, 30, 12, steel, outline)
        box(24, -22, 17, 44, 5, brass, outline)
      })
      dot(-12, 18, 23, timber, outline, 4)
      dot(-12, 18, 10, brass, outline, 3)
      break
    case 'cart':
      for (const x of [-21, 21]) dot(x, 28, 12, steel, outline)
      for (const x of [-18, 0, 18]) gem(x, -13, x ? 13 : 19, violet)
      path('M-43 -11H43L31 22H-30Z', timber)
      line('M-32 -3H32M-26 10H26', gold[1], 5)
      break
    case 'wheel':
      spokes(8, () => line('M0 -39V0', gold[1], 6))
      dot(0, 0, 37, '', outline, 14)
      dot(0, 0, 37, '', timber, 9)
      dot(0, 0, 13, brass, outline, 3)
      break
    case 'mill':
      path('M-16 41L-9 0H9L16 41Z', timber)
      move(0, -4, .64, () => {
        spokes(4, () => path('M0 -3L-6 -38L10 -40L14 -19Z', steel))
        dot(0, 0, 10, brass, outline)
      })
      break
    case 'track':
      move(0, 0, -.48, () => {
        box(-26, -41, 52, 82, 20, steel, outline)
        for (const y of [-26, -9, 9, 26]) box(-19, y - 5, 38, 10, 4, dark)
      })
      break
    case 'chain':
      move(0, 0, .68, () => {
        for (const y of [-20, 20]) {
          oval(0, y, 15, 23, '', outline, 16)
          oval(0, y, 15, 23, '', steel, 10)
        }
        line('M0 -13V13', gold[1], 9)
      })
      break
    case 'anchor':
      dot(0, -31, 11, '', gold[1], 7)
      line('M0 -18V34M-20 -10H20M-37 8Q0 56 37 8', steel, 10)
      path('M-44 0L-41 22L-23 7ZM44 0L41 22L23 7Z', brass)
      break
    case 'bell':
      dot(0, -35, 9, brass, outline)
      dot(0, 31, 11, ember, outline)
      path('M-38 25Q-26 18 -26 -7A26 26 0 0 1 26 -7Q26 18 38 25Z', brass)
      line('M-25 15H25M-14 -7Q-14 -18 -5 -19', ivory, 5)
      break
    case 'clock':
      dot(0, 0, 42, brass, outline, 4)
      dot(0, 0, 33, dark, ivory, 3)
      spokes(12, () => line('M0 -26V-28', gold[1], 4))
      line('M0 -20V0L17 10', '#fff', 6)
      dot(0, 0, 6, gold[1])
      break
    case 'hourglass':
      for (const side of [-1, 1]) move(0, 0, 0, () => {
        path('M-26 -32H26Q25 -7 0 3Q-25 -7 -26 -32Z', water)
        box(-33, -41, 66, 11, 4, brass, outline)
      }, 1, side)
      path('M-16 -21H16L2 0V15L19 27H-19L-2 15V0Z', gold[1], '')
      break
    case 'key':
      move(0, 0, .76, () => {
        dot(0, -22, 17, '', brass, 12)
        line('M0 -6V42M2 35H17M1 20H14', brass, 12)
        star(-13, -32, 11)
      })
      break
    case 'lock':
      box(-22, -38, 44, 56, 20, '', steel, 11)
      box(-33, -9, 66, 48, 10, brass, outline, 4)
      dot(0, 9, 8, dark)
      line('M0 13V26', dark, 8)
      break
    case 'gear':
      spokes(8, () => box(-8, -44, 16, 24, 3, steel, outline))
      dot(0, 0, 32, steel, outline, 4)
      dot(0, 0, 17, dark, brass, 7)
      star(-18, -22, 8)
      break
    case 'coil':
      box(-15, -40, 30, 80, 8, steel, outline)
      for (const i of [-2, -1, 0, 1, 2]) oval(0, i * 12, 30, 9, '', brass, 7, -.22)
      break
    case 'magnet':
      move(0, 0, .46, () => {
        path('M-35 -31H-14V6A14 14 0 0 0 14 6V-31H35V6A35 35 0 0 1 -35 6Z', ember)
        for (const x of [-35, 14]) box(x, -34, 21, 19, 2, steel, outline)
      })
      break
    case 'battery':
      box(-11, -44, 22, 13, 4, brass, outline)
      box(-26, -34, 52, 75, 9, steel, outline)
      box(-20, -27, 40, 61, 6, '#18448f')
      path('M4 -21L-15 7H-2L-7 28L15 -1H4L12 -21Z', gold[1], '')
      break
    case 'signal':
      for (const r of [39, 24]) line(`M${-r} ${-r / 2}Q0 ${-r * 1.52} ${r} ${-r / 2}`, ice[1], 8)
      path('M-19 38L0 0L19 38Z', brass)
      dot(0, 0, 11, ember, ivory, 3)
      break
    case 'kite':
      line('M0 25Q27 33 14 44', gold[1], 4)
      path('M0 -45L39 -9L0 31L-39 -9Z', ember)
      path('M0 -44L39 -9H0V31L-38 -9H0Z', brass)
      gem(0, -9, 10, jade)
      break
    case 'letter':
      box(-40, -28, 80, 56, 7, brass, outline)
      path('M-39 -25L0 9L39 -25Z', ivory, '#803927')
      dot(0, 7, 12, ember, outline)
      star(0, 6, 7)
      break
    case 'mirror':
      move(0, 0, .48, () => {
        box(-7, 13, 14, 34, 5, brass, outline)
        oval(0, -10, 29, 33, water, brass, 7)
        line('M-16 -7L4 -27M-9 7L15 -17', '#fff', 5)
      })
      break
    case 'feather':
      path('M-26 29Q-47 -19 36 -42L31 -11L13 -6L26 -3L9 17L-6 15L0 22Z', steel)
      line('M-36 39L20 -23', gold[1], 6)
      break
    case 'planet':
      dot(0, 0, 32, lilac, outline, 4)
      dot(-9, -14, 7, '#fff0ff')
      oval(0, 0, 48, 14, '', brass, 6, -.55)
      break
    case 'vortex':
      spokes(4, () => path('M0 3Q-60 -10 -20 -42Q-32 -14 0 -12Z', lilac))
      dot(0, 0, 16, dark, ice[1], 4)
      break
    case 'eclipse':
      spokes(8, () => path('M-9 -27L0 -46L9 -27Z', brass))
      dot(0, 0, 32, dark, brass, 6)
      star(-22, -22, 15)
      break
  }
}

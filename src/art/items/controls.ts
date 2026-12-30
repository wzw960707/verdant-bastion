import { painter, tau, type Ink } from '../paint'

const edge = '#092630'
const bronze = '#8d431c'
const ivory = '#fffed4'

// A dark silhouette, a recessed lower edge and a narrow polished bevel.
// Keep the large faces bright even when the artwork is only 22px across.
function metal(c: Ink) {
  const brush = painter(c)
  const { path, line, move, shade } = brush
  function plate(d: string, top: number, bottom: number, jade = false) {
    const face = jade
      ? shade(top, bottom, '#f3ffcf', '#72ffe1', '#0ad5ba', '#039994')
      : shade(top, bottom, '#fff8b3', '#ffe47b', '#ffcb45', '#ed8725')
    const bevel = jade
      ? shade(top, bottom, '#ffffff', '#adffef', '#36f6c4')
      : shade(top, bottom, '#ffffff', '#fff6b3', '#ffdb66')
    move(0, 4, 0, () => path(d, jade ? '#08506b' : bronze, edge, 6))
    line(d, edge, 6)
    path(d, face, bevel, 2.6)
  }
  return { ...brush, plate }
}

export function battleHome(c: Ink) {
  const { plate, path, line, dot, box, shade, star } = metal(c)
  box(21, -33, 13, 29, 3, shade(-33, -6, ivory, '#f39822'), edge, 4)
  box(19, -35, 17, 8, 2, '#ffda67', bronze, 2.5)
  plate('M-33 -6L0 -34L33 -6V32Q33 37 28 37H-28Q-33 37 -33 32Z', -16, 39)
  path('M-31 14L0 -12L31 14V-5L0 -30L-31 -5Z', '#b95a24', '')
  line('M-28 12V29L-24 33H-18M18 33H26L29 30', ivory, 3)
  // The arch cuts through the base, leaving two distinct golden walls.
  path('M-13 40V18A13 13 0 0 1 13 18V40Z', shade(5, 39, '#7affdc', '#0ca896', '#064450'), edge, 4)
  line('M-8 30V18Q-8 9 1 10', '#c5ffdd', 2.7)
  dot(6, 25, 3.5, ivory, bronze, 1.5)
  plate('M-46 -4L-4 -41Q0 -45 4 -41L46 -4L39 6L0 -26L-39 6Z', -43, 5)
  path('M0 -41L44 -4L39 4L0 -28Z', shade(-41, 4, '#ffe674', '#f8981b'), '')
  line('M-41 -3L-1 -38L14 -25', ivory, 3.4)
  path('M0 -18L8 -10L0 -2L-8 -10Z', '#32f4bd', bronze, 2.4)
  star(-24, -18, 8, '#fff')
}

export function battleSpeed(c: Ink) {
  const { plate, move, path, line, star } = metal(c)
  // Leave a strip of the background visible between the two tips.
  for (const x of [-21, 21]) move(x, 0, 0, () => {
    const jade = x < 0
    plate('M-24 -31Q-26 -38 -19 -35L23 -5Q27 -2 23 1L-19 32Q-26 35 -24 28L-8 -2Z', -35, 33, jade)
    path('M-7 -2L23 -2L-22 30Z', jade ? '#06b7a3' : '#ec831b', '')
    path('M-22 -32L20 -3L-7 -7Z', jade ? '#c2fff3' : ivory, '')
    line('M-20 -30L-6 -3L18 -3', '#ffffdc', 2.7)
    line('M-18 27L10 7', jade ? '#70ffdc' : '#ffec81', 2.5)
  })
  star(10, -25, 8, '#fff')
}

export function battlePause(c: Ink) {
  const { plate, move, path, line, shade, star } = metal(c)
  for (const x of [-21, 21]) move(x, 0, 0, () => {
    plate('M-13 -34L-7 -40H7L13 -34V31L7 37H-7L-13 31Z', -40, 37)
    path('M-12 -33L-6 -28V25L-12 31Z', ivory, '')
    path('M12 -33L6 -28V26L12 31Z', '#d76c19', '')
    path('M-6 -29H6V26H-6Z', shade(-29, 26, '#ffe675', '#fff8bd', '#ffc12f'), '')
    path('M-10 -15L8 -27V-13L-10 -1Z', '#ffffff99', '')
    line('M-10 -33L-6 -37H6L10 -33', '#fff', 3)
    path('M0 12L8 22L0 32L-8 22Z', '#08575e', bronze, 2.2)
    path('M0 15L6 22L0 27L-6 22Z', '#27f5c2', '')
    line('M-4 22L0 17', ivory, 2)
  })
  star(-27, -30, 9, '#fff')
}

export function battleSettings(c: Ink) {
  const { plate, path, line, dot, grad, shade, star, move } = metal(c)
  const gear = 'M-8 -46H8L10 -33L16 -30L27 -38L38 -27L30 -16L33 -10L46 -8V8L33 10L30 16' +
    'L38 27L27 38L16 30L10 33L8 46H-8L-10 33L-16 30L-27 38L-38 27L-30 16L-33 10' +
    'L-46 8V-8L-33 -10L-30 -16L-38 -27L-27 -38L-16 -30L-10 -33Z'
  // Centre the gear including the four-unit depth of its lower edge.
  move(0, -2, 0, () => {
    plate(gear, -46, 46)
    for (let i = 0; i < 8; i++) move(0, 0, i * tau / 8, () => {
      path('M-7 -45H7L3 -40H-3L-8 -33Z', '#fffdd8', '')
      path('M7 -44L9 -33L5 -28L3 -40Z', '#bd551f85', '')
    })
    dot(0, 0, 27, shade(-27, 27, '#ffef98', '#ffba24', bronze), '#fff5ad', 2.6)
    dot(0, 0, 21, '#07363c', bronze, 3)
    dot(0, 0, 15, grad(-5, -8, 24, '#f4ffcb', '#40ffcd', '#04978d', '#06486a'), '#70ffd2', 2)
    path('M-13 1L-4 -11L8 -9L1 1Z', '#eaffd890', '')
    line('M-11 6Q-5 14 6 11', '#2cfdd0', 2.5)
    star(-6, -7, 8, '#fff')
  })
}

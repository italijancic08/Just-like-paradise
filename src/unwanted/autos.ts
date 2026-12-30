import { box as b, poly as p, label, glow } from '../arte'
import { type C, ice, gold, ink, line, local, disc, rnd } from '../pesca/taller'
import { pickupSide, rearGanado } from '../pesca/camioneta'

export const paints = [
  ['Azul laguna', '#2879ae', '#6fd6e8', '#1e4069'],
  ['Verde menta', '#24a68a', '#92ecc9', '#165065'],
  ['Ciruela', '#824291', '#df8dd3', '#4b2c64'],
  ['Amarillo solar', '#e19a21', '#ffdf6e', '#92462a'],
  ['Blanco perla', '#c7d6db', '#ffffec', '#60778e'],
  ['Negro grafito', '#303045', '#8890ab', '#141529'],
]
export const swatches = paints.map(([name, body, trim, dark]) => ({ name, body, trim, dark }))
const sand = { body: '#bb8854', trim: '#764536', light: '#f5d399', dark: '#563341' }
export function pickup(
  c: C,
  x: number,
  y: number,
  z: number,
  t: number,
  door = 0,
  exit = 0,
  driver = false,
  moving = false,
) {
  pickupSide(c, x, y - 5 * z, z, t, true, door, exit, 0, moving, driver ? 'idle' : 'empty', sand)
}
const finish = (i: number) =>
  paints[i] ??
  (i === -3
    ? ['Lote', '#678b8e', '#a6b6ab', '#344954']
    : ['Phoenix', '#c72538', '#ff8458', '#741531'])
function wheel(c: C, x: number, t: number) {
  for (const [r, col] of [
    [25, ink],
    [21, '#282333'],
    [16, '#cac3ac'],
    [13, '#423846'],
  ] as const)
    disc(c, x, -24, r, col)
  for (let j = 0; j < 5; j++) {
    const a = t + j * 1.257
    line(c, x, -24, x + Math.cos(a) * 13, -24 + Math.sin(a) * 13, 4, '#b69969')
    disc(c, x + Math.cos(a) * 9, -24 + Math.sin(a) * 9, 1.6, ink)
  }
  disc(c, x, -24, 5, ice)
  disc(c, x, -24, 3, '#916448')
}
function crack(c: C, x: number, y: number) {
  for (const [dx, dy] of [
    [7, -6],
    [-8, -4],
    [4, 6],
    [-5, 5],
    [-11, 0],
  ]) {
    line(c, x, y, x + dx, y + dy, 1, '#e2f2eb')
    line(c, x + dx, y + dy, x + dx * 1.35, y + dy * 0.75, 1, '#9da6ae')
  }
}
export function side(
  c: C,
  x: number,
  y: number,
  z: number,
  i: number,
  travel = 0,
  damage = 0,
  driver = false,
) {
  local(c, x, y, z)
  const [, base, light, dark] = finish(i)
  p('#110d2288', -153, -5, -100, -9, 141, -6, 153, 1, 115, 5, -133, 5)
  b(-133, -29, 265, 16, ink)
  p(
    ink,
    -155,
    -26,
    -150,
    -60,
    -101,
    -64,
    -50,
    -94,
    -39,
    -97,
    17,
    -97,
    68,
    -65,
    140,
    -58,
    156,
    -49,
    149,
    -23,
    125,
    -16,
    -132,
    -16,
  )
  p(
    base,
    -151,
    -29,
    -147,
    -57,
    -100,
    -60,
    -48,
    -91,
    -38,
    -94,
    16,
    -94,
    65,
    -62,
    139,
    -55,
    152,
    -47,
    145,
    -26,
    122,
    -20,
    -130,
    -20,
  )
  p(ink, -83, -62, -43, -91, 15, -91, 59, -62)
  p('#315066', -72, -65, -41, -88, 13, -88, 49, -65)
  p('#639699', -67, -65, -39, -86, -11, -86, -37, -65)
  p('#94ced1', -17, -86, 1, -86, -21, -65, -38, -65)
  b(-31, -91, 6, 30, ink)
  if (driver) {
    disc(c, 9, -78, 8, '#ad6550')
    b(1, -86, 15, 6, ink)
    p('#d8b992', 0, -65, 4, -72, 12, -72, 28, -65)
  }
  p(light, -146, -57, -92, -62, 65, -62, 141, -55, 141, -52, 61, -58, -92, -57)
  p(dark, -150, -40, -62, -34, 63, -35, 148, -44, 145, -26, 122, -20, -132, -20)
  p(ink, -145, -48, -70, -42, 56, -42, 149, -49, 144, -45, 61, -37, -72, -38, -145, -45)
  b(-65, -23, 129, 3, '#a8a0a0')
  b(-61, -25, 122, 2, gold)
  b(-32, -55, 2, 30, dark)
  b(46, -56, 2, 32, dark)
  b(-27, -54, 14, 4, ink)
  b(-26, -54, 11, 1, ice)
  b(35, -65, 14, 8, dark)
  b(36, -65, 11, 3, light)
  b(-151, -54, 12, 11, '#ff5047')
  b(134, -50, 17, 8, ink)
  b(141, -49, 9, 5, ice)
  b(134, -49, 5, 5, gold)
  b(-155, -33, 18, 7, '#b3acb2')
  b(133, -33, 17, 6, '#b3acb2')
  for (const k of [-100, 98]) {
    disc(c, k, -26, 28, dark)
    disc(c, k, -25, 27, ink)
    wheel(c, k, travel)
  }
  if (i !== -3) {
    for (let j = 0; j < 4; j++) line(c, -83 + j * 6, -66, -77 + j * 6, -74, 3, ink)
    for (let j = 0; j < 3; j++) line(c, 53 + j * 6, -46, 56 + j * 6, -53, 3, ink)
    b(-145, -69, 8, 13, ink)
    b(-122, -69, 6, 10, ink)
    line(c, -157, -69 + damage * 4, -111, -70, 6, ink)
    line(c, -157, -72 + damage * 4, -111, -73, 2, light)
    label('P H O E N I X', 4, -30, 9, gold, true, 'Title')
    p(dark, 76, -63, 91, -69, 116, -66, 118, -61)
    b(110, -66, 9, 4, ink)
  }
  if (damage) {
    p('#46273b', -57, -53, -22, -47, 26, -51, 1, -37, -46, -34)
    p('#847079', -55, -51, -29, -45, 6, -47, -12, -42, -41, -41)
    for (let j = 0; j < 6; j++)
      line(
        c,
        -58 + rnd(j) * 34,
        -45 + j * 3,
        7 + rnd(j + 4) * 29,
        -51 + j * 3,
        1,
        j % 2 ? '#d6c0a4' : ink,
      )
    b(137, -51, 14, 10, ink)
    b(136, -50, 5, 3, gold)
  }
  if (damage >= 2) {
    crack(c, -7, -76)
    p(ink, 69, -62, 87, -76, 105, -66, 135, -70, 147, -54, 107, -56)
    line(c, 74, -62, 87, -73, 3, light)
    line(c, 105, -65, 135, -68, 3, base)
    line(c, -153, -12, -130, -26, 7, '#91878c')
    b(-151, -54, 13, 12, ink)
  }
  c.restore()
}
export function rear(
  c: C,
  x: number,
  y: number,
  z: number,
  i: number,
  brake = false,
  damage = 0,
  t = 0,
  yaw = 0,
) {
  if (i === -2) return rearGanado(c, x, y, z * 1.14, t, brake, damage, true, sand)
  local(c, x, y, z)
  const [, base, light, dark] = finish(i)
  // Mostrar la aleta, la ventanilla y la rueda delantera al entrar en una curva.
  if (yaw) {
    const k = Math.abs(yaw)
    c.translate(-yaw * 14, 0)
    c.save()
    c.scale(Math.sign(yaw), 1)
    const nose = 51 + k * 39
    p(ink, 31, -65, nose - 15, -49, nose, -41, nose, -18, 53, -8, 38, -30)
    p(base, 37, -59, nose - 14, -46, nose - 2, -39, nose - 2, -23, 54, -13, 45, -33)
    p('#315066', 36, -61, nose - 17, -47, 50, -45)
    line(c, 52, -39, nose - 3, -39, 2, light)
    p(dark, 52, -28, nose - 2, -32, nose - 2, -25, 53, -19)
    b(nose - 10, -28, 8, 14, ink)
    b(nose - 8, -25, 4, 8, '#99858a')
    c.restore()
    c.scale(1 - k * 0.085, 1)
  }
  if (damage >= 2)
    for (let j = 0; j < 14; j++) {
      const u = (t * 0.91 + j / 14) % 1
      b(
        -46 + Math.sin(j + t) * 12 - u * 20,
        -53 - u * 68,
        9 + u * 17,
        9 + u * 16,
        damage === 3 ? '#201c2aca' : '#dad8d382',
      )
    }
  b(-59, -5, 118, 9, '#14112499')
  for (const u of [-54, 32]) {
    b(u, -28, 22, 28, ink)
    for (let j = 0; j < 3; j++) b(u + 4 + j * 5, -12, 2, 11, '#2e2636')
  }
  p(
    ink,
    -60,
    -17,
    -61,
    -40,
    -49,
    -51,
    -35,
    -67,
    35,
    -67,
    49,
    -51,
    61,
    -40,
    60,
    -17,
    49,
    -10,
    -49,
    -10,
  )
  p(base, -57, -20, -58, -40, -45, -50, -34, -65, 34, -65, 45, -50, 58, -40, 57, -20)
  p(ink, -42, -45, -31, -62, 31, -62, 42, -45)
  p('#446177', -37, -48, -29, -60, 28, -60, 36, -48)
  p('#87adb6', -34, -49, -27, -59, 2, -59, -17, -49)
  for (let j = 0; j < 3; j++) b(-31 - j * 2, -57 + j * 4, 62 + j * 4, 1, '#19182a99')
  b(-54, -42, 108, 4, light)
  b(-53, -35, 106, 18, dark)
  b(-57, -32, 114, 16, ink)
  b(-56, -16, 112, 4, '#a99da0')
  b(-12, -26, 24, 10, ice)
  label('PHX', 0, -18, 8, ink, true)
  for (const k of [-1, 1]) {
    b(k * 32 - 6, -12, 12, 6, '#a4a1a0')
    b(k * 32 - 5, -11, 10, 4, ink)
    b(k * 54 - 6, -51, 12, 6, dark)
    b(k * 54 - 5, -51, 10, 2, light)
    b(k * 39 - 3, -46, 6, 10, ink)
    for (let j = 0; j < 3; j++) {
      const u = k * (22 + j * 12) - 5
      b(u, -29, 10, 9, brake ? '#ff9752' : '#c92135')
      b(u, -28, 10, 2, '#ff7160')
      b(u, -24, 10, 1, dark)
    }
    if (brake) glow(k * 32, -26, 24, '#ff352bab')
  }
  line(c, -57, -47 + damage * 3, 57, -47, 6, ink)
  line(c, -57, -49 + damage * 3, 57, -49, 2, light)
  if (damage) {
    p('#442537', 24, -34, 54, -39, 58, -18, 42, -22, 36, -16)
    p('#89747c', 27, -33, 53, -37, 43, -30, 54, -22, 37, -27)
    line(c, 22, -34, 42, -25, 2, '#ffe0b1')
    line(c, 26, -14, 56, -9, 4, '#998b8e')
    crack(c, 15, -54)
  }
  if (damage >= 2) {
    p(ink, -37, -47, -28, -61, -21, -56, -14, -60, -9, -54, -3, -49)
    p('#5d4c59', -59, -39, -42, -32, -23, -34, -45, -24, -54, -14)
    line(c, -57, -7, -17, -16, 5, '#a59992')
    b(-51, -30, 10, 12, ink)
  }
  if (damage >= 3) {
    p(ink, -52, -33, -15, -38, 29, -28, 39, -14, -41, -9)
    line(c, -54, -14, 31, -2, 6, '#92868d')
    for (let j = 0; j < 10; j++) b(-34 + j * 7, -31 + rnd(j) * 6, 5, 11, j % 2 ? dark : '#7d7177')
  }
  c.restore()
}

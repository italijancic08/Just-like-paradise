import { box as b, label, glow, poly as p } from '../arte'
import { type C, local, disc, line, ink, gold, ice, rnd } from './taller'

// Mismo modelo en las parcelas y en los primeros planos del rescate.
export function caravan(c: C, x: number, floor: number, w: number, h: number, lot: number) {
  local(c, x, floor)
  c.scale(w / 200, h / 80)
  const stripe = ['#bb4b36', '#137179', '#487391', '#9c5a40'][lot % 4]
  p('#40233864', -1, -15, 196, -15, 221, 6, 11, 8)
  b(5, -17, 191, 14, ink)
  for (const j of [24, 171]) {
    disc(c, j, 1, 11, ink)
    disc(c, j, 1, 7, '#575567')
    disc(c, j, 1, 4, '#b7b4a4')
    disc(c, j, 1, 2, '#454454')
  }
  b(0, -73, 200, 64, ink)
  b(5, -80, 190, 68, ink)
  b(3, -72, 194, 60, '#e1c59b')
  b(7, -77, 186, 8, '#f9eac0')
  b(5, -41, 192, 10, stripe)
  b(5, -28, 192, 2, stripe)
  b(5, -17, 192, 5, '#866554')
  for (let j = 0; j < 16; j++) b(4, -73 + j * 4, 192, 1, '#773c372e')
  for (let j = 0; j < 31; j++) {
    const q = 6 + rnd(j + lot) * 186
    b(q, -72, 2, 3 + rnd(j + 6) * 16, '#94482c47')
    b(q, -23 + j % 6, 3, 2, '#93462c60')
  }
  for (const j of [16, 136]) {
    b(j, -65, 48, 25, ink)
    b(j + 2, -63, 44, 20, '#375365')
    p('#8fbcc168', j + 2, -63, j + 34, -63, j + 13, -45, j + 2, -45)
    for (let i = 0; i < 4; i++) {
      b(j + 2, -63 + i * 5, 3 + i * 2, 5, '#efaa72')
      b(j + 43 - i, -63 + i * 5, 3 + i, 5, '#b96f54')
    }
    b(j + 22, -64, 2, 23, '#dbb78c')
    b(j - 2, -40, 52, 2, '#f6e0a4')
  }
  b(78, -67, 38, 58, '#582d31')
  b(80, -65, 34, 56, ink)
  b(81, -64, 30, 54, lot === 12 ? '#2d2331' : '#668889')
  b(84, -60, 23, 19, ink)
  b(86, -58, 19, 15, lot === 12 ? '#e09661' : '#487186')
  b(84, -35, 6, 2, gold)
  b(117, -57, 15, 11, ink)
  label(String(lot), 124, -49, 8, ice, true)
  for (let j = 0; j < 3; j++) {
    b(78 - j * 2, -9 + 5 * j, 38 + j * 4, 5, '#513540')
    b(78 - j * 2, -9 + 5 * j, 38 + j * 4, 2, '#cd8750')
  }
  b(34, -88, 35, 9, ink)
  b(36, -87, 31, 6, '#baa88c')
  for (let j = 0; j < 8; j++) b(39 + j * 3, -85, 1, 4, ink)
  b(161, -101, 2, 22, ink)
  line(c, 148, -101, 175, -95, 2, ink)
  for (let i = 0; i < 4; i++) b(151 + i * 6, -104 + i, 1, 8, ink)
  // Toldo, tensor y luz sobre la puerta.
  p('#39213755', 71, -64, 126, -64, 134, -53, 81, -53)
  for (let i = 0; i < 9; i++) {
    const u = 70 + i * 6
    b(u, -74, 6, 9, i % 2 ? stripe : '#ffeac0')
    b(u, -66, 6, 3, i % 2 ? '#89493a' : '#e6bc81')
  }
  b(118, -63, 9, 3, gold)
  glow(122, -61, 16, '#ffc76095')
  for (let i = 0; i < 3; i++) b(45, -25 + i * 3, 17, 1, ink)
  for (const j of [5, 190]) b(j, -23, 5, 7, '#b73734')
  c.restore()
}

export function scrub(c: C, x: number, y: number, seed: number, size = 1) {
  local(c, x, y, size)
  for (let i = 0; i < 11; i++) {
    const u = i * 4 - 21, a = rnd(seed + i) * 16 + 4
    p(i % 2 ? '#305749' : '#54844a', u, 0, u * 1.4 - 3, -a, u + 7, 0)
    if ((i + seed) % 4 === 1) b(u * 1.4 - 4, -a, 4, 3, '#ffa57e')
  }
  c.restore()
}
export function festoon(c: C, x: number, y: number, span: number, t: number) {
  let last = y
  for (let j = 1; j <= 16; j++) {
    const xx = x + j * span / 16, yy = y + Math.sin(j * Math.PI / 16) * span * 0.09
    line(c, xx - span / 16, last, xx, yy, 1.5, ink)
    last = yy
    if (j % 2) {
      const col = [gold, '#ff896d', '#7de8d6'][(j + 1) % 3]
      b(xx - 1, yy, 3, 6, ink)
      disc(c, xx, yy + 6, 2.6, col)
      glow(xx, yy + 6, 10 + 2 * Math.sin(t * 2 + j), col + '96')
    }
  }
}

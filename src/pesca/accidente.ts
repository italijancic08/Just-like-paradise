import { actor, box as b, poly as p, glow } from '../arte'
import { type C, local, ink, limit, disc, line, rnd, gold } from './taller'

// El golpe separa el cuadro, la horquilla torcida y el conductor. Los tres
// terminan inmóviles en el asfalto antes de abrir el reintento.
export function fall(c: C, x: number, age: number, side: number) {
  const slide = 1 - (1 - limit(age / 1.12)) ** 3
  const flip = limit(age / 0.44)
  const ax = x + side * 76 * slide, ay = 294 - 30 * slide
  const by = 294 + 11 * slide
  const arc = Math.max(0, 1 - ((flip - 0.5) * 2) ** 2)
  const rebound = Math.sin(Math.PI * limit((age - 0.44) / 0.17))
  b(ax - 33, ay - 3, 66, 6, '#100e225e')
  actor('ride', ax, ay - arc * 34 - rebound * 6, 'fall', side > 0 ? 3 : 1, Math.min(7, age * 13), 0.9)
  for (let j = 0; j < 2; j++) {
    line(c, x + j * 6, 295, x - side * 55 * slide + j * 6, by, 3, '#20182582')
  }
  local(c, x - side * 57 * slide, by - 9 - 13 * (1 - flip), 0.88, -side * (1 - flip) * 1.1)
  c.scale(side, 0.52 + 0.48 * (1 - flip))
  for (const u of [-33, 34]) {
    local(c, u, u > 0 ? 6 * flip : 0, 1, age * 7 * (1 - slide))
    disc(c, 0, 0, 18, ink)
    disc(c, 0, 0, 13, '#788396')
    disc(c, 0, 0, 10, '#2d3140')
    for (let j = 0; j < 6; j++) line(c, 0, 0, Math.cos(j * 1.047) * 13, Math.sin(j * 1.047) * 13, 2, '#a1a9a8')
    disc(c, 0, 0, 5, ink)
    c.restore()
  }
  p(ink, -37, -22, -19, -14, 9, -27, 23, -17, 12, 8, -15, 10)
  p('#b42436', -37, -19, -12, -14, 8, -24, 18, -17, -3, -6)
  b(-11, -9, 20, 20, ink)
  for (let j = 0; j < 4; j++) b(-9, -6 + 4 * j, 15, 2, '#777484')
  line(c, -36, 0, -6, 6, 6, '#8c94a5')
  line(c, 34, 6, 16, -12, 6, '#b7a599')
  line(c, 16, -12, 19, -34, 4, '#adb3bb')
  line(c, 19, -34, 35, -27, 5, ink)
  b(22, -24, 9, 11, '#652530')
  b(-39, -20, 9, 5, '#ff6146')
  glow(-34, -17, 12, '#ff3c4895')
  c.restore()
  for (let i = 0; i < 21; i++) {
    const u = limit(age * (1.2 + rnd(i)))
    const xx = x + (rnd(i + 21) - 0.5) * u * 206
    const yy = 291 + (rnd(i) * 56 - 15) * u - 84 * u * (1 - u)
    b(xx, yy, i % 3 ? 4 : 7, 3, u < 0.85 ? gold : i % 3 ? ink : '#a12937')
  }
}

export function fragments(c: C, x: number, age: number, side: number) {
  c.save()
  c.globalAlpha = limit(1 - age / 0.77)
  for (let i = 0; i < 26; i++) {
    const u = limit(age * (1.1 + rnd(i)))
    const xx = x + side * (37 + u * (rnd(i + 1) * 112 - 46))
    const yy = 267 + u * (90 + rnd(i) * 46) - 180 * u * (1 - u)
    b(xx, yy, i % 3 ? 4 : 8, 3, ['#fff4af', '#de6741', '#b3e4df', ink][i % 4])
  }
  c.restore()
}

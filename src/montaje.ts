import { pool, entrance, beach, nightlife, dive } from './verano'
import { bridge } from './vehiculos'
import { island, speedboat } from './costa'
// Secuencia musical de Leonida. El reloj global permite volver a cualquier plano.
import { actor, box, glow, gradient, skyline, club } from './arte'
const D = '#161429',
  F = '#ff669a',
  C = '#ffeeb6'
const { sin, floor } = Math
type Context = CanvasRenderingContext2D

function city(t: number) {
  skyline((t - 252) * 44, t, false, false)
  box(0, 0, 640, 360, '#3220446a')
  for (let i = 0; i < 34; i++) {
    const h = 25 + ((i * 31) % 108),
      x = ((i * 79 + 760 - floor((t - 254) * 52)) % 760) - 87
    box(x, 330 - h, 56, h, i % 2 ? '#2a203c' : '#42314a')
    for (let j = 0; j < h - 12; j += 9)
      for (let k = 0; k < 5; k++)
        if ((i + j + k) % 3)
          box(x + 6 + k * 9, 335 - h + j, 5, 3, (i + k) % 2 ? '#ffb778' : '#74a1ba')
  }
  box(0, 307, 640, 37, D)
  for (let i = 0; i < 32; i++) {
    const x = (i * 91 + floor(t * 87)) % 640
    box(x, 318 + (i % 3) * 5, 6, 2, i % 2 ? F : C)
  }
}
export function montaje(c: Context, t: number) {
  if (t < 255.04) city(t)
  else if (t < 257.16) bridge(c, t)
  else if (t < 261.18) pool(c, t)
  else if (t < 262.93) entrance(c, t)
  else if (t < 268.84) beach(c, t)
  else if (t < 272.54) nightlife(c, t)
  else if (t < 274.86) {
    club(t)
    actor('extra47', 306, 335, 'dance', 0, t * 10, 3.4)
    glow(271, 178, 253, '#5a58fd89')
  } else if (t < 279.64) {
    skyline((t - 277) * 164, t, false, false)
    box(0, 0, 640, 360, '#b43c383b')
    for (let i = 0; i < 7; i++) {
      const x = 39 + 93 * i
      box(x, 65 + i * 13, 20, 220, D)
      box(x - 1, 68 + i * 13, 22, 5, '#ff987d')
      for (let j = 0; j < 6; j++)
        box(x + sin(j + t) * 14, 51 + i * 13 - j * 5, 20 + j * 3, 9, '#47374f64')
    }
    box(0, 252, 640, 108, D)
    box(0, 261, 640, 6, '#a25750')
  } else if (t < 281.94) bridge(c, t)
  else if (t < 283.84) {
    gradient(0, 348, ['#211336', '#782453', '#291637'])
    for (let i = 0; i < 28; i++) {
      const x = 22 + (i % 14) * 45,
        y = i < 14 ? 84 : 136
      box(x, y, 13, 32, i % 2 ? '#d86677' : '#4faeaf')
      box(x + 4, y - 9, 6, 12, C)
      box(x - 8, y + 32, 43, 4, D)
    }
    actor('extra41', 325, 295, 'serve', 0, t * 7, 2.62)
    box(0, 232, 640, 128, D)
    box(0, 234, 640, 6, F)
    actor('extra47', 154, 391, 'dance', 2, t * 7, 3.31)
    glow(356, 106, 252, '#ff4879a9')
  } else if (t < 295.3) speedboat(c, t, t >= 290.91)
  else if (t < 297.34) dive(c, t)
  else if (t < 310.66) {
    const p = (t - 297.34) / 13.32
    c.translate(320, 180)
    c.scale(1.03 + p * 0.36, 1.03 + p * 0.36)
    c.translate(-320 - p * 22, -180)
    island(c, t)
    if (p > 0.55) box(0, 0, 640, 360, 'rgba(23,16,39,' + (p - 0.55) / 0.45 + ')')
  } else {
    gradient(0, 360, ['#211936', '#36294c'])
    const alpha = Math.max(0, 1 - (t - 310.66) * 0.44)
    glow(320, 170, 98, 'rgba(255,152,147,' + alpha * 0.3 + ')')
  }
}

import { actor, box as b, glow, poly as p } from '../arte'
import { type C, disc, line, ink, mint, rain, local } from './taller'

// Mampara opaca compartida por la bodega y la cabina.
export function bulkhead(c: C) {
  b(-155, -60, 1000, 505, '#030406')
  for (const side of [-1, 1]) {
    c.save()
    c.translate(320, 0)
    c.scale(side, 1)
    for (const n of [88, 226, 336]) {
      p('#0c0f14', n - 42, 0, n - 29, 0, n + 5, 74, n + 5, 320, n - 7, 320, n - 7, 76)
      b(n - 6, 76, 2, 238, '#1a2029')
      for (let i = 0; i < 8; i++) b(n - 3, 82 + 30 * i, 3, 3, '#27313c')
    }
    c.restore()
  }
  b(-70, 36, 810, 12, '#12161d')
  b(-70, 43, 810, 3, '#22252a')
  for (const x of [107, 460]) {
    b(x, 46, 55, 10, '#222329')
    b(x + 7, 48, 41, 3, '#f3b077')
    glow(x + 27, 52, 66, '#b8582226')
  }
  b(267, 99, 106, 175, '#0b0d11')
  b(270, 102, 100, 172, '#030406')
  b(343, 169, 19, 4, '#322e31')
  b(347, 173, 4, 7, '#191921')
}

export function cockpit(c: C, id: string, t: number, speaker?: string) {
  const clear = id === 'nervios',
    close = id !== 'cabina'
  const shake = clear ? 0 : Math.sin(t * 16) * 1.5
  local(c, 320, 177 + shake, close ? 1.24 : 1, clear ? 0 : 0.014 * Math.sin(t * 3))
  c.translate(close ? (id === 'mando' ? -454 : -183) : -320, close ? -161 : -177)
  bulkhead(c)
  for (const x of [179, 458]) {
    b(x - 86, 132, 172, 172, '#08080d')
    b(x - 80, 136, 160, 179, '#1c1c24')
    b(x - 61, 96, 122, 75, '#0d0e15')
    b(x - 55, 99, 110, 65, '#27232a')
    b(x - 55, 99, 110, 4, '#4a3f40')
    for (const side of [-1, 1]) {
      b(x + side * 72, 145, 4, 142, '#393139')
      b(x + side * 65, 151, 2, 133, '#4d3d41')
    }
  }
  actor('donHurt', 179, 382, speaker === 'Donnie' ? 'talk' : 'idle', 0, t * 4, 3.65)
  line(c, 113, 205, 189, 285, 15, '#100f17')
  line(c, 113, 205, 189, 285, 8, '#36313c')
  line(c, 121, 205, 197, 285, 2, '#625661')
  actor('duval', 458, 375, 'fly', 0, t * 6, 4.34)
  b(0, 282, 640, 97, ink)
  b(0, 282, 640, 7, '#8e9ea9')
  for (let i = 0; i < 18; i++) b(i * 39, 292, 4, 3, '#43586b')
  for (const x of [33, 292, 565]) {
    b(x, 267, 51, 15, ink)
    for (let i = 0; i < 4; i++) b(x + 7 + i * 10, 272, 6, 3, i === 2 ? '#ff9254' : mint)
  }
  c.restore()
  // Junta exterior, reflejos y limpiaparabrisas.
  p('#badcfa04', 12, 38, 628, 38, 608, 298, 32, 298)
  p('#d4eafa08', 123, 38, 210, 38, 81, 298, 25, 298)
  for (let side of [-1, 1]) {
    const x = 320 + side * 306
    line(c, x, 17, x - side * 29, 316, 31, ink)
    line(c, x - side * 10, 17, x - side * 39, 316, 6, '#718799')
  }
  b(0, 16, 640, 20, ink)
  b(0, 33, 640, 5, '#8b9da5')
  if (!close) {
    b(308, 36, 24, 276, ink)
    b(312, 38, 14, 270, '#61737e')
    for (let i = 0; i < 9; i++) b(317, 52 + 30 * i, 4, 4, '#21283a')
  }
  if (!clear) {
    rain(c, t, 0.62)
    const a = -0.81 + Math.sin(t * 4) * 0.61
    const x = close ? 520 : 580
    line(c, x, 306, x + 142 * Math.sin(a), 306 - 142 * Math.cos(a), 5, ink)
    line(
      c,
      x + 69 * Math.sin(a),
      306 - 69 * Math.cos(a),
      x + 169 * Math.sin(a),
      306 - 169 * Math.cos(a),
      7,
      '#182237',
    )
    disc(c, x, 303, 9, ink)
  } else glow(87, 47, 163, '#ffad5c64')
  b(0, 300, 640, 16, '#142133')
}

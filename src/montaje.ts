// Secuencia musical de Leonida. El reloj global permite volver a cualquier plano.
import { actor, box, poly, glow, gradient, skyline, palm, club, searchlight, avenue } from './arte'
const D = '#161429',
  B = '#302039',
  F = '#ff669a',
  C = '#ffeeb6'
const { sin, cos, floor } = Math
type Context = CanvasRenderingContext2D

function water(t: number, night = false) {
  gradient(0, 189, night ? ['#332054', '#ca536e', '#feb277'] : ['#2367ac', '#61c9f5', '#f3f6cc'])
  gradient(179, 182, night ? ['#ae5168', '#2b2140'] : ['#1e94cd', '#56dbca', '#0b5390'])
  for (let i = 0; i < 37; i++) {
    const x = ((i * 109 + t * 7) % 800) - 120,
      y = 37 + ((i * 19) % 88)
    box(x, y, 36 + (i % 69), 4, C + '83')
    box(x + 11, y - 4, 29, 5, C + '7e')
  }
  for (let i = 0; i < 301; i++) {
    const y = 181 + ((i * 23) % 178)
    const x = ((i * 61 + floor(t * (10 + (i % 17)))) % 670) - 22
    box(x, y, 2 + (i % 24), 1 + (i % 3), i % 4 ? '#f1ffe547' : '#1d45875a')
  }
  glow(537, 118, 140, night ? '#ff8b5388' : '#fffbb9a3')
}
function island(t: number) {
  water(t)
  const pan = 32 * sin(t * 0.75)
  for (let i = 0; i < 58; i++) {
    const x = 61 + i * 8 + pan,
      y = 262 - Math.sin(i * 0.056) * 61
    box(x, y, 10, 21, '#f8dba5')
    box(x, y - 4, 10, 13, '#8fba60')
    box(x, y - 10 - (i % 7), 10, 14, '#3b7567')
  }
  for (let i = 0; i < 5; i++) palm(114 + i * 61 + pan, 241 - i * 7, 45 + i * 4)
  const x = 405 + pan
  poly('#f5e3b2', x - 20, 211, x - 11, 112, x + 11, 112, x + 20, 211)
  for (let i = 0; i < 3; i++) box(x - 12 - i * 2, 127 + i * 28, 25 + i * 4, 11, '#c14c51')
  box(x - 19, 106, 38, 7, D)
  box(x - 12, 84, 24, 22, D)
  box(x - 7, 89, 14, 12, C)
  poly(D, x - 18, 84, x, 71, x + 18, 84)
  glow(x, 94, 40, C + 'b5')
  for (let i = 0; i < 5; i++) {
    const a = ((t * 26 + i * 113) % 730) - 40
    box(a, 89 + i * 7, 6, 2, D)
    box(a + 7, 87 + i * 7, 6, 2, D)
  }
}
function city(t: number) {
  skyline((t - 252) * 44, t)
  box(0, 0, 640, 360, '#3220446a')
  for (let i = 0; i < 34; i++) {
    const h = 25 + ((i * 31) % 108),
      x = ((i * 79 + floor(t * 52)) % 760) - 87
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
function traffic(t: number) {
  skyline(51, t)
  box(0, 0, 640, 360, '#1424498f')
  poly(D, 0, 360, 264, 181, 373, 181, 640, 360)
  for (let i = 0; i < 12; i++) {
    const z = ((t * 0.96 + i / 12) % 1) ** 2
    for (const dir of [-1, 1]) {
      const x = 320 + dir * (70 + 296 * z)
      box(x, 173 - 89 * z, 2 + 4 * z, 22 + 232 * z, D)
      box(x - 13, 171 - 89 * z, 22, 5, C)
      glow(x, 173 - 89 * z, 35 + 56 * z, '#ffa672a3')
      box(320 + dir * (25 + 92 * z), 186 + z * 181, 2 + z * 5, 2 + z * 22, '#fbb56f')
    }
  }
  const x = 255 + sin(t * 3) * 41
  box(x, 232, 133, 53, D)
  box(x + 21, 214, 91, 21, D)
  box(x + 28, 217, 75, 15, '#665775')
  box(x + 7, 238, 119, 31, '#234672')
  for (const d of [0, 1]) {
    box(x + d * 101 + 5, 241, 25, 6, '#ff525f')
    glow(x + 16 + d * 101, 244, 41, '#fc3262b9')
  }
  box(x + 55, 251, 22, 9, C)
}
function dive(t: number) {
  gradient(0, 360, ['#74dec6', '#247e96', '#0b2048', '#151734'])
  for (let i = 0; i < 8; i++) {
    const x = i * 99 - 41 + sin(t * 2 + i) * 20
    poly('#bef8d416', x, 0, x + 35, 0, x - 43, 320, x - 170, 320)
  }
  for (let i = 0; i < 42; i++) {
    const h = 23 + ((i * 31) % 74)
    box(i * 16, 355 - h, 25, h + 8, '#152645')
    for (let j = 0; j < 4; j++)
      box(i * 16 + 4 * j + sin(t * 3 + i) * 5, 343 - h - j * 3, 2, 25, '#23525b')
  }
  actor('extra24', 223 + (t - 295) * 94, 187 + sin(t * 4) * 13, 'dive', 3, t * 8, 1.8)
  for (let i = 0; i < 88; i++) {
    const x = ((i * 33 + t * 24) % 720) - 51,
      y = 66 + ((i * 37) % 210)
    box(x, y, 11, 4, '#77cbbe')
    box(x - 3, y - 2, 3, 8, '#77cbbe')
  }
  for (let i = 0; i < 24; i++)
    box(245 + sin(i) * 32, 202 - ((t * 64 + i * 33) % 192), 3, 3, '#caffef98')
}
function flight(c: Context, t: number) {
  c.save()
  c.translate(320, 180)
  c.rotate(-0.13 + 0.08 * sin(t * 2))
  c.scale(1.25, 1.25)
  c.translate(-320, -180)
  island(t)
  c.restore()
  if (t < 288.02) return
  poly(D, 0, 40, 512, 0, 640, 0, 640, 349, 585, 349, 543, 91, 226, 67, 85, 322, 35, 321, 165, 58)
  actor('extra2', 414, 385, 'fly', 1, t * 6, 3.5)
  poly(D, 0, 241, 242, 257, 308, 340, 0, 350)
  box(30, 259, 185, 31, '#333149')
  for (let i = 0; i < 12; i++) box(41 + i * 14, 271, 7, 7, i % 3 ? F : C)
  glow(111, 82, 199, '#ffb16796')
}
export function montaje(c: Context, t: number) {
  if (t < 255.6) city(t)
  else if (t < 257.16) traffic(t)
  else if (t < 261.18) {
    // Piscina vista desde la terraza.
    water(t)
    poly('#f1d5ae', 0, 109, 443, 139, 640, 244, 640, 360, 0, 360)
    poly('#42bfd6', 37, 150, 359, 171, 558, 278, 164, 256)
    for (let i = 0; i < 65; i++)
      box(169 + sin(t * 4 + i) * 75 + (i % 6) * 34, 180 + ((i * 29) % 64), 14, 2, '#a8fce9')
    palm(569, 294, 239)
    palm(46, 220, 132)
  } else if (t < 262.93) {
    water(t)
    box(0, 233, 640, 111, '#97624c')
    for (let i = 0; i < 16; i++) box(i * 43, 234, 2, 111, '#cd8962')
    for (const x of [49, 215, 416, 580]) box(x, 23, 23, 243, '#683f3e')
    for (let i = 0; i < 7; i++) box(0, 25 + i * 9, 640, 4, '#754b51')
    actor('extra36', 157, 311, 'idle', 3, t * 4, 2.39)
    actor('extra6', 308 + (t - 261) * 43, 301, 'walk', 0, t * 7, 2.49)
    actor('extra36', 510, 321, 'talk', 1, t * 6, 2.65)
  } else if (t < 268.84) {
    water(t)
    palm(110, 281, 195)
    palm(531, 215, 107)
    box(0, 281, 640, 70, '#c99466')
    const first = t < 267
    actor(
      first ? 'extra17' : 'extra3',
      343 + sin(t * 2) * 36,
      first ? 364 : 407,
      first ? 'phone' : 'drink',
      first ? 3 : 1,
      t * 6,
      first ? 3.6 : 4.56,
    )
    glow(77, 121, 195, '#fff8a784')
  } else if (t < 272.54) {
    avenue(125 + (t - 270) * 48, t)
    box(0, 0, 640, 360, '#351240ac')
    for (let i = 0; i < 9; i++)
      actor(
        i % 2 ? 'extra36' : 'extra47',
        57 * i + 54,
        289,
        'idle',
        i % 3,
        t * 5,
        1.1 + (i % 2) * 0.21,
      )
    box(80, 95, 460, 6, F)
    glow(300, 118, 245, '#eb2a898c')
  } else if (t < 274.86) {
    club(t)
    actor('extra47', 306, 335, 'dance', 0, t * 10, 3.4)
    glow(271, 178, 253, '#5a58fd89')
  } else if (t < 280.26) {
    skyline((t - 277) * 164, t)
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
    searchlight(776, 470, t)
  } else if (t < 281.94) traffic(t)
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
  } else if (t < 290.91) flight(c, t)
  else if (t < 295.3) {
    water(t)
    box(0, 242, 640, 122, '#b17b63')
    poly('#fbda9c', 178, 246, 266, 96, 546, 86, 634, 210, 565, 267, 231, 267)
    box(282, 122, 249, 61, '#4b95b3')
    actor('extra2', 235, 307, 'talk', 3, t * 5, 2.26)
    actor('jh', 421, 315, 'talk', 1, t * 6, 2.55)
  } else if (t < 297.34) dive(t)
  else if (t < 310.66) {
    const p = (t - 297.34) / 13.32
    c.translate(320, 180)
    c.scale(1.03 + p * 0.36, 1.03 + p * 0.36)
    c.translate(-320 - p * 22, -180)
    island(t)
    if (p > 0.55) box(0, 0, 640, 360, 'rgba(23,16,39,' + (p - 0.55) / 0.45 + ')')
  } else {
    gradient(0, 360, ['#211936', '#36294c'])
    const alpha = Math.max(0, 1 - (t - 310.66) * 0.44)
    glow(320, 170, 98, 'rgba(255,152,147,' + alpha * 0.3 + ')')
  }
}

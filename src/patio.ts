import { actor, box as b, poly as p, gradient, glow, label, palm } from './arte'
import { ease } from './vehiculos'
const { sin, cos, round, abs } = Math
const iron = '#352838',
  shade = '#533948',
  rim = '#ffca8a',
  chalk = '#ffe5b4'
function fence(x: number, y: number, w: number, h: number) {
  for (let i = 0; i < w; i += 8) {
    for (let j = 0; j < h; j += 8) {
      p('#48364c60', x + i, y + j, x + i + 1, y + j, x + i + 8, y + j + 8, x + i + 7, y + j + 8)
      p('#48364c60', x + i + 7, y + j, x + i + 8, y + j, x + i + 1, y + j + 8, x + i, y + j + 8)
    }
  }
  b(x, y, w, 2, iron)
  for (let i = 0; i < w; i += 56) {
    b(x + i, y - 9, 4, h + 9, iron)
    b(x + i + 3, y - 9, 1, h, rim)
    p(iron, x + i, y - 8, x + i + 2, y - 8, x + i + 9, y - 16, x + i + 6, y - 16)
  }
  for (let j = 0; j < 3; j++) b(x, y - 15 + j * 5, w, 1, shade)
  for (let i = 0; i < w; i += 9) b(x + i, y - 16, 1, 4, iron)
}
function block() {
  // Muro interior con pasarela. La entrada principal queda del otro lado.
  b(0, 48, 331, 163, '#ae705b')
  b(0, 54, 322, 155, '#855165')
  b(0, 43, 335, 8, shade)
  b(0, 42, 335, 2, rim)
  for (let row = 0; row < 18; row++) {
    b(0, 52 + row * 9, 323, 1, '#713c5044')
    for (let x = 13 * (row % 2); x < 322; x += 29) b(x, 52 + row * 9, 1, 9, '#713c5044')
  }
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < 5; i++) {
      const x = 14 + i * 50,
        y = 67 + k * 78
      b(x - 2, y - 2, 33, 34, '#ba7a66')
      b(x, y, 32, 31, iron)
      b(x + 4, y + 5, 27, 23, '#605363')
      for (let j = 1; j < 6; j++) b(x + 5 * j, y, 2, 31, iron)
      b(x, y + 13, 32, 3, iron)
      b(x - 3, y + 31, 37, 3, rim)
    }
  b(0, 186, 326, 24, '#604051')
  b(261, 126, 48, 83, shade)
  b(265, 131, 40, 76, '#394050')
  for (let x = 269; x < 305; x += 6) b(x, 138, 2, 22, iron)
  b(293, 171, 8, 3, rim)
  label('C', 286, 97, 40, '#ffc087', true, 'Title')
  b(0, 119, 331, 9, iron)
  b(0, 119, 331, 2, rim)
  p('#35203859', 0, 128, 331, 128, 312, 146, 0, 146)
  for (let x = 5; x < 330; x += 98) p(iron, x, 126, x + 19, 126, x, 147)
  for (let x of [5, 315]) {
    b(x, 52, 6, 153, shade)
    b(x + 4, 52, 2, 153, '#d58e6c')
  }
}
function tower(x: number) {
  b(x - 21, 89, 42, 106, '#a86c60')
  b(x - 21, 89, 30, 106, '#784758')
  b(x - 37, 92, 74, 7, shade)
  b(x - 26, 60, 52, 32, iron)
  for (let i = -22; i < 24; i += 12) {
    b(x + i, 65, 9, 17, i < 0 ? '#996465' : '#ffba69')
    b(x + i, 65, 8, 3, '#654054')
  }
  b(x - 37, 82, 74, 2, iron)
  for (let i = -37; i <= 37; i += 9) b(x + i, 82, 2, 11, iron)
  b(x, 23, 2, 31, iron)
  b(x - 1, 24, 4, 3, '#ff654f')
  p(shade, x - 38, 62, x - 38, 57, x, 44, x + 38, 57, x + 38, 62)
  b(x - 38, 59, 76, 3, iron)
}
function hoop() {
  b(63, 113, 8, 138, iron)
  b(69, 116, 2, 134, '#a87263')
  b(55, 247, 25, 6, shade)
  b(32, 93, 72, 49, iron)
  b(36, 96, 64, 41, '#d5bda1')
  b(51, 112, 34, 25, '#aa3946')
  b(54, 115, 28, 22, '#d5bda1')
  for (let i = 0; i < 6; i++) {
    let x = 51 + i * 6
    p(chalk, x, 136, x + 2, 136, 67 + i * 2, 157, 65 + i * 2, 157)
    p(chalk, x + 4, 136, x + 6, 136, 59 + i * 2, 157, 57 + i * 2, 157)
  }
  b(47, 132, 42, 6, iron)
  b(47, 132, 42, 3, '#ff533c')
}
export function yard(c: CanvasRenderingContext2D, t: number) {
  const s = t - 313.55
  c.save()
  c.translate(round(-s * 10), -8)
  c.scale(1.07, 1.07)
  gradient(0, 210, ['#ab5f77', '#ffa363', '#ffe096'])
  for (let i = 0; i < 24; i++) {
    const x = ((i * 79 + s * 4) % 705) - 60,
      y = 35 + ((i * 17) % 67)
    b(x, y, 31 + (i % 5) * 10, 2, '#fff6b958')
    b(x + 11, y - 3, 36, 3, '#ffe3a34a')
  }
  for (let i = -30; i <= 30; i++) {
    const w = Math.sqrt(900 - i * i)
    b(553 - w, 93 + i, w * 2, 1, '#fff7cf')
  }
  palm(406, 176, 93)
  palm(599, 184, 83)
  tower(476)
  b(302, 161, 340, 49, '#a66a5b')
  b(302, 160, 340, 4, rim)
  for (let i = 342; i < 642; i += 66) b(i, 161, 6, 49, '#7d4952')
  fence(326, 112, 320, 48)
  block()
  actor('hamWilson', 181 - s * 20, 119, 'walk', 1, s * 5.6, 0.54)
  b(0, 103, 331, 2, iron)
  b(0, 110, 331, 1, iron)
  for (let x = 2; x < 331; x += 13) b(x, 103, 2, 18, iron)
  gradient(209, 151, ['#dc9966', '#bd735b', '#864558'])
  for (let i = 0; i < 285; i++)
    b((i * 83) % 640, 211 + ((i * 43) % 132), 1 + (i % 5), 1, i % 2 ? '#592e4038' : '#ffe59949')
  p('#a55250', -22, 227, 183, 227, 113, 284, -22, 284)
  for (const y of [227, 283]) b(0, y, y === 227 ? 184 : 115, 2, chalk)
  p(chalk, 181, 227, 185, 227, 115, 285, 111, 285)
  for (let i = 0; i < 110; i++)
    b(146 + 73 * cos(i * 0.057) - 31 * sin(i * 0.057), 256 + 26 * sin(i * 0.057), 4, 2, chalk)
  p(chalk, 358, 210, 361, 210, 481, 340, 475, 340)
  b(0, 313, 640, 3, chalk)
  p('#3a1d3940', 0, 209, 317, 209, 167, 273, 0, 273)
  p('#462b454a', 0, 270, 65, 249, 79, 249, 0, 280)
  hoop()
  actor('hamJo', 357 + s * 25, 223, 'walk', 3, s * 7, 0.69)
  actor('hamMar', 562, 230, 'drink', 1, Math.min(7, s * 3), 0.78)
  actor('hamTina', 523, 231, 'talk', 3, s * 3, 0.8)
  actor('hoops', 198, 263, 'bounce', 1, (s * 4.72 * 8) / Math.PI + 0.5, 0.99)
  // El balón sigue una parábola entre la mano y el suelo.
  const bounce = abs(sin(s * 4.72)),
    y = 253 - 23 * bounce
  b(165, 261, 21, 2, '#4e24386c')
  for (let i = -10; i <= 10; i++) {
    const w = Math.sqrt(100 - i * i)
    b(176 - w, y + i, w * 2 + 1, 1, abs(i) === 10 ? iron : i > 4 ? '#a53532' : '#fa783b')
    b(175 + sin(i * 0.25) * 3, y + i, 2, 1, iron)
  }
  b(166, y, 20, 2, iron)
  // Banco fijo de listones y patas de acero.
  p('#48274077', 412, 309, 583, 309, 503, 335, 318, 335)
  for (let x of [425, 557]) b(x, 284, 8, 26, iron)
  b(409, 281, 176, 10, iron)
  b(409, 279, 176, 6, '#ae6352')
  b(409, 279, 176, 2, rim)
  actor('hamRae', 442, 297, 'sit', 3, 7, 1.35)
  actor('p19_0', 531, 308, 'talk', 1, t * 3, 1.4)
  glow(540, 96, 259, '#ffad5aaf')
  const x = 237 + s * 40
  p('#3f263e84', x - 28, 319, x + 26, 319, x - 60, 347, x - 130, 347)
  actor('p1_1', x, 321, 'walk', 3, s * 6.6, 1.76)
  c.restore()
  b(0, 0, 640, 360, 'rgba(28,19,39,' + (1 - ease(s * 1.9)) + ')')
}

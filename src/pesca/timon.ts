import { actor, box as b, poly as p } from '../arte'
import { type C, disc, line, local, ink, ice, gold, mint } from './taller'

// El aro, los radios y los puntos de agarre comparten eje y ángulo.
export function wheel(c: C, x: number, y: number, r: number, angle: number, hands = false) {
  local(c, x, y, r / 32, angle)
  c.lineCap = 'round'
  for (let i = 0; i < 3; i++) {
    c.save()
    c.rotate((i * 2 * Math.PI) / 3)
    p(ink, -9, 3, 9, 3, 4, 31, -4, 31)
    p('#9ca6b2', -7, 4, 6, 4, 2, 30, -2, 30)
    b(-2, 10, 3, 12, '#3d4355')
    c.restore()
  }
  c.beginPath()
  c.arc(0, 0, 32, 0, 2 * Math.PI)
  c.strokeStyle = ink
  c.lineWidth = 9
  c.stroke()
  c.strokeStyle = '#45495d'
  c.lineWidth = 4
  c.stroke()
  b(-3, -36, 6, 8, gold)
  disc(c, 0, 0, 11, ink)
  disc(c, 0, 0, 9, '#b2c0c9')
  disc(c, 0, 0, 6, '#344357')
  p(ice, -4, 3, 0, -4, 4, 3, 0, 1)
  if (hands)
    for (const s of [-1, 1]) {
      const dx = 32 * s
      b(dx - 8, -8, 16, 16, ink)
      b(dx - 6, -6, 12, 13, '#ac5d49')
      for (let i = 0; i < 3; i++) b(dx - 5, -6 + 4 * i, 10, 3, '#f49c65')
      b(dx - s * 7 - 2, -4, 5, 8, '#ffb577')
    }
  c.restore()
}

export function driver(c: C, t: number) {
  const turn = 0.165 * Math.sin(t * 1.48)
  actor('calKeys', 392, 280, 'idle', 0, 0, 2.62)
  b(310, 182, 166, 107, ink)
  b(314, 186, 158, 103, '#8094a0')
  b(314, 187, 158, 7, ice)
  b(321, 198, 144, 86, '#e7dabe')
  for (let i = 0; i < 5; i++) b(342, 247 + i * 6, 101, 3, '#928f86')
  disc(c, 392, 212, 18, ink)
  disc(c, 392, 209, 14, '#5a6576')
  line(c, 392, 208, 392, 197, 17, ink)
  for (const s of [-1, 1]) {
    const x = 392 + s * 43,
      y = 197 + s * 39 * Math.sin(turn)
    line(c, x, 178, x, y, 22, ink)
    line(c, x, 179, x, y, 16, '#b95e4b')
    line(c, x - 2, 179, x - 2, y, 11, '#f49564')
  }
  wheel(c, 392, 197, 39, turn, true)
}

export function dashboard(c: C, t: number) {
  b(237, 111, 171, 177, ink)
  b(241, 115, 163, 169, '#b6bcad')
  b(244, 118, 157, 165, '#f2e3c6')
  b(249, 125, 147, 88, '#435769')
  b(252, 128, 141, 82, '#25324a')
  for (const x of [270, 300, 330]) {
    disc(c, x, 145, 14, ink)
    disc(c, x, 145, 12, '#adb2ac')
    disc(c, x, 145, 10, '#26364b')
    for (let i = -3; i <= 3; i++)
      b(
        x + Math.sin(i * 0.65) * 8 - 1,
        144 - Math.cos(i * 0.65) * 8,
        2,
        2,
        i === 3 ? '#ff6558' : ice,
      )
    line(c, x, 145, x + (x === 270 ? -5 : 5), 140, 2, gold)
  }
  b(350, 134, 37, 27, ink)
  b(353, 137, 31, 21, '#346d84')
  p('#73b490', 353, 137, 378, 137, 368, 145, 361, 144, 353, 154)
  p(gold, 367, 153, 371, 146, 374, 154)
  for (let i = 0; i < 4; i++) {
    b(356 + i * 8, 168, 6, 10, ink)
    b(357 + i * 8, 169, 4, 3, i === 2 ? '#e55250' : mint)
  }
  b(368, 191, 16, 48, ink)
  b(373, 197, 6, 36, '#707988')
  b(365, 198, 22, 14, ink)
  b(367, 200, 18, 5, '#e27547')
  for (let i = 0; i < 4; i++) b(260, 251 + 6 * i, 65, 3, '#999893')
  disc(c, 302, 195, 18, ink)
  disc(c, 302, 195, 14, '#607284')
  wheel(c, 302, 192, 32, 0.14 * Math.sin(t))
}

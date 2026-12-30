import { box as b, gradient, glow, label as l, poly as p } from '../arte'
import { type C, line, disc, local, limit, gold, mint, ice, ink, rnd } from '../pesca/taller'
import { plunger } from './casa'

export const strokes = 7
export const turnTime = 4.2
const dark = '#2f263b', steel = '#829da4', bright = '#c2d9d1'

function ellipse(c: C, x: number, y: number, w: number, h: number, col: string) {
  c.fillStyle = col
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, 2 * Math.PI)
  c.fill()
}
function grip(c: C, x: number, y: number, side: number) {
  local(c, x, y)
  c.scale(side, 1)
  p(dark, 18, -17, 47, -22, 191, -126, 268, -52, 63, 24, 18, 20)
  p('#ad5147', 20, -14, 47, -19, 191, -120, 262, -54, 63, 20, 18, 17)
  p('#ed9969', 20, -14, 47, -19, 191, -120, 236, -75, 57, 9, 18, 17)
  line(c, 53, -19, 173, -104, 4, '#ffbe86')
  b(-18, -29, 51, 53, dark)
  b(-13, -26, 49, 48, '#b65a48')
  for (let i = 0; i < 4; i++) {
    b(-15 + Math.abs(i - 1) * 2, -26 + i * 12, 35, 10, '#f3a470')
    b(-10, -26 + i * 12, 19, 2, '#ffd096')
  }
  b(9, -16, 20, 15, '#faab76'); b(8, -13, 6, 9, '#ffe2b4')
  c.restore()
}

// Primer plano cenital. La goma se comprime al tocar el fondo y la onda
// se propaga aun cuando el jugador ya soltó el botón.
export function basin(c: C, t: number, count: number, age: number) {
  gradient(0, 360, ['#a35850', '#ffcf93', '#cf8672'])
  for (let x = 0; x < 640; x += 56) b(x, 0, 2, 360, '#7b434144')
  for (let i = 0; i < 220; i++)b(640 * rnd(i), 360 * rnd(56 + i), 4, 2, '#fff3c675')
  b(83, 21, 464, 304, dark)
  b(86, 24, 458, 298, bright)
  b(91, 28, 448, 286, steel)
  b(100, 49, 429, 250, '#4c6372')
  b(113, 64, 404, 224, '#344460')
  b(121, 83, 389, 200, '#754f43')
  const level = limit(count / strokes)
  const y = 88 + level * 22
  b(125, y, 381, 278 - y, '#956040')
  b(129, y + 5, 373, 268 - y, '#ae7941')
  for (let i = 0; i < 65; i++) {
    const x = 138 + rnd(i) * 352 + Math.sin(t * 1.5 + i) * 3
    const v = y + 12 + rnd(i + 96) * (154 - level * 22)
    ellipse(c, x, v, 3 + 8 * rnd(i + 7), 2, i % 2 ? '#ffd87983' : '#653e3766')
    if (i % 4 === 0) disc(c, x, v, 2, '#ffecc4')
  }
  for (let i = 0; i < 2; i++) {
    disc(c, 240 + 150 * i, 45, 21, dark); disc(c, 240 + 150 * i, 44, 17, bright)
    disc(c, 240 + 150 * i, 44, 10, i ? '#398baf' : '#d34c4d')
  }
  b(294, 0, 42, 90, dark); b(298, 0, 34, 85, steel); b(302, 0, 9, 80, ice)
  b(295, 71, 40, 12, bright); b(300, 82, 30, 5, '#304860')
  b(314, 88 + t * 72 % 41, 4, 6, '#dcfff5')
  for (let i = 0; i < 4; i++) {
    ellipse(c, 578, 195 - i * 8, 59, 32, dark); ellipse(c, 578, 192 - i * 8, 58, 31, ice)
  }
  ellipse(c, 578, 167, 41, 21, '#c4d9d4'); ellipse(c, 578, 169, 38, 18, '#f2efd8')
  b(19, 86, 43, 101, teal); b(15, 100, 51, 76, '#259fa0'); b(29, 65, 23, 28, ice)
  b(22, 60, 36, 10, teal); b(21, 120, 39, 38, '#ffe7b8'); l('SOL', 40, 144, 14, teal, true, 'Title')
  const u = limit(age / .34), press = Math.sin(Math.PI * u)
  for (let j = 0; j < 3; j++) {
    const a = (age * 1.5 + j * .32) % 1
    c.globalAlpha = .6 * (1 - a)
    ellipse(c, 315, 212, 56 + 110 * a, 18 + 40 * a, '#ffe7a3')
    ellipse(c, 315, 212, 53 + 110 * a, 16 + 40 * a, '#aa783f')
  }
  c.globalAlpha = 1
  ellipse(c, 315, 218, 66, 16, '#5a343d')
  plunger(c, 315, 214, 3.45, -.15 + press * .12, press)
  grip(c, 294 + press * 17, 64 + press * 27, -1)
  if (u < 1) for (let i = 0; i < 20; i++) {
    const h = (44 + rnd(i) * 89) * Math.sin(Math.PI * u)
    b(316 + (i % 2 ? 1 : -1) * (53 + u * rnd(i + 10) * 141), 207 - h, 3 + i % 4, 7, '#ffe098')
  }
  meter(c, level, count + ' / ' + strokes, strokes)
}
const teal = '#175b67'
function pipe(c: C, points: number[][]) {
  c.save()
  c.lineJoin = 'round'
  for (const [size, col, dy] of [[45, dark, 0], [39, '#596475', 0], [32, steel, -3], [11, bright, -7], [3, ice, -10]] as const) {
    c.beginPath()
    for (const [x, y] of points) c.lineTo(x + dy, y + dy)
    c.lineWidth = size; c.strokeStyle = col; c.stroke()
  }
  c.restore()
}
function collar(x: number, y: number) {
  b(x - 33, y - 13, 66, 29, dark)
  b(x - 30, y - 10, 60, 23, '#546377')
  b(x - 26, y - 9, 36, 21, steel); b(x - 19, y - 9, 16, 21, bright)
  b(x - 29, y - 10, 58, 4, ice); b(x - 29, y + 6, 58, 3, '#324660')
}
export function spanner(c: C, x: number, y: number, angle: number, z = 1) {
  local(c, x, y, z, angle)
  p(dark, 3, -17, 186, -11, 203, -15, 218, 0, 203, 15, 186, 11, 3, 17)
  b(8, -9, 192, 18, steel); b(17, -10, 172, 5, ice); b(17, 5, 172, 5, '#445977')
  disc(c, 200, 0, 13, bright); disc(c, 200, 0, 7, dark)
  p(dark, -34, -28, -19, -41, 19, -40, 45, -16, 45, 18, 18, 40, -22, 39, -37, 24, 3, 24, 16, 10, 16, -11, 4, -28)
  p(bright, -23, -31, -16, -37, 17, -36, 40, -15, 40, 17, 16, 35, -20, 35, -26, 28, 7, 28, 21, 13, 21, -13, 6, -31)
  b(25, -13, 13, 26, '#4d6276')
  for (let j = -11; j < 12; j += 5)b(26, j, 11, 2, bright)
  c.restore()
}
function meter(c: C, f: number, str: string, segments: number) {
  b(202, 248, 236, 36, '#141328ef')
  b(214, 264, 161, 6, '#54526c'); b(214, 264, 161 * f, 6, f === 1 ? mint : gold)
  for (let i = 1; i < segments; i++)b(214 + i * 161 / segments, 264, 2, 6, ink)
  l(str, 406, 271, 12, ice, true)
}
// El sifón se desacopla al final del giro. La pieza cae al balde.
export function underSink(c: C, t: number, amount: number, drop = -1) {
  gradient(0, 360, ['#331d35', '#915152', '#4b2d46'])
  for (let i = 0; i < 15; i++)b(i * 48, 0, 3, 330, '#3e233e68')
  p('#201c32', 0, 0, 155, 0, 116, 70, 116, 242, 0, 310)
  p('#a0574e', 0, 0, 104, 54, 104, 252, 0, 315)
  for (let i = 0; i < 2; i++)b(52, 62 + i * 132, 61, 23, steel)
  b(0, 261, 640, 99, '#573449')
  for (let i = 0; i < 4; i++) {
    const x = 515 + i * 38
    b(x, 164 + i * 6, 27, 100 - i * 6, i % 2 ? '#3c8084' : '#9e5061')
    b(x + 6, 153 + i * 6, 15, 14, cream); b(x + 2, 193, 23, 32, '#ffe487')
  }
  glow(300, 124, 248, '#ffbb696b')
  pipe(c, [[460, 0], [460, 87], [436, 111], [350, 111], [332, 127], [332, 148]])
  disc(c, 460, 82, 34, '#963846')
  disc(c, 460, 82, 25, '#592537')
  for (let i = 0; i < 6; i++)line(c, 460, 82, 460 + 31 * Math.cos(i * 1.047), 82 + 31 * Math.sin(i * 1.047), 7, '#e56046')
  disc(c, 460, 82, 10, bright)
  p(steel, 133, 0, 390, 0, 350, 52, 198, 52)
  pipe(c, [[247, 0], [247, 143]])
  collar(247, 48)
  const q = limit(drop * 2)
  local(c, 0, q * 154, 1, q * .08)
  pipe(c, [[247, 137], [247, 186], [264, 205], [309, 205], [332, 184], [332, 134]])
  collar(332, 135)
  c.restore()
  collar(247, 124 + amount * 10)
  b(155, 253, 163, 74, teal); b(151, 244, 171, 13, '#59c2bc')
  if (drop < 0) {
    const angle = .63 - Math.PI * .32 * Math.abs(Math.sin(amount * Math.PI * 4))
    local(c, 247, 123 + amount * 10, 1, angle)
    spanner(c, 0, 0, 0)
    grip(c, 147, 0, 1)
    c.restore()
    meter(c, amount, Math.floor(amount * 100) + ' %', 4)
  } else {
    for (let i = 0; i < 15; i++)b(228 + rnd(i) * 32, 146 + ((t * 165 + i * 47) % 99), 4, 7, '#79cfcc')
    const f = limit((drop - .25) * 1.7)
    local(c, 243 + f * 50, 153 + f * f * 83, 1, f * 4.6)
    b(-18, -7, 37, 14, '#592338'); b(-16, -5, 34, 10, '#b35b4a'); b(-15, -5, 8, 7, '#faac82')
    c.restore()
  }
}
const cream = '#ffedc8'

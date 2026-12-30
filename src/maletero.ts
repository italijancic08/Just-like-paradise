import { bag } from './botin'
import { actor, avenue, box as b, glow, gradient, poly as p } from './arte'
import { ease, lateral, trunkAngle } from './vehiculos'

type C = CanvasRenderingContext2D
const ink = '#181428',
  edge = '#4c455e',
  lip = '#fb7875',
  paint = '#b53756'
export const pistolGrip = 5.12 + 0.53 + 0.16
export const duration = 8.35
export const exit = { x: 300, y: 289 }
export const sounds = [
  [0.34, 'step'],
  [0.68, 'step'],
  [1.02, 'step'],
  [1.36, 'step'],
  [1.7, 'step'],
  [2.05, 'unlatch'],
  [3.83, 'cloth'],
  [4.27, 'tug'],
  [5.24, 'cloth'],
  [5.84, 'tug'],
  [7.23, 'shut'],
  [7.64, 'step'],
  [7.98, 'step'],
] as const
export function parked(c: C, t: number, cam: number, lid = 0) {
  if (cam < 300) lateral(c, 166 - cam, 341, 0.61, false, t, 0, lid)
}

function glasses() {
  b(-24, -6, 48, 3, ink)
  b(-21, -4, 42, 2, '#65425d')
  for (const dx of [-21, 2]) {
    p(ink, dx, -5, dx + 19, -5, dx + 18, 5, dx + 15, 8, dx + 4, 8, dx + 1, 5)
    b(dx + 3, -3, 13, 8, '#36304d')
    p('#737799', dx + 3, -3, dx + 11, -3, dx + 4, 3)
    b(dx + 2, -5, 14, 1, '#afa8bf')
    b(dx + 1, -4, 2, 1, '#ffca95')
  }
}
function pistol() {
  p(ink, -34, -14, 14, -14, 16, -9, 13, -4, 19, 15, 5, 17, 1, 5, -10, 5, -14, -1, -34, -1)
  b(-33, -12, 46, 6, '#4a485e')
  b(-32, -12, 41, 1, '#aba6b4')
  b(-34, -10, 28, 1, '#79819a')
  b(-16, -11, 16, 4, ink)
  b(-15, -11, 13, 2, '#939aaa')
  b(-33, -5, 17, 2, '#292737')
  for (let j = 0; j < 4; j++) b(-30 + j * 3, -6, 1, 2, '#636376')
  b(-31, -16, 4, 2, ink)
  b(-30, -16, 2, 1, '#ff9553')
  b(8, -16, 5, 2, ink)
  for (let i = 0; i < 4; i++) b(3 + i * 2, -11, 1, 5, ink)
  b(-10, -2, 10, 5, '#8a665d')
  b(-5, -3, 2, 4, ink)
  p('#463545', 3, -3, 11, -3, 16, 13, 7, 14)
  for (let i = 0; i < 4; i++) b(6 + i, 2 + i * 3, 6, 1, '#85645e')
}
function hand(c: C, x: number, y: number, side: number, grip: number) {
  c.save()
  c.translate(Math.round(x), Math.round(y))
  c.scale(side, 1)
  const bend = Math.round(4 * grip)
  p(ink, -9, 11, -12, -3, -7, -12, 7, -13, 13, -6, 14, 10, 9, 22, -4, 22)
  p('#b56148', -7, 11, -10, -2, -5, -10, 6, -11, 11, -5, 12, 9, 8, 19, -2, 19)
  for (let i = 0; i < 4; i++) {
    const j = -8 + i * 5,
      y0 = -12 + Math.abs(i - 1) * 2 + bend
    b(j, y0, 5, 12, ink)
    b(j + 1, y0 + 1, 4, 12, '#d98960')
    b(j + 1, y0 + 1, 3, 3, '#f6b37b')
  }
  b(-7, -2, 17, 10, '#d98960')
  p('#ed9e6a', -8, -1, 7, -3, 5, 5, -4, 10)
  b(-14 + bend, 0, 7, 10, ink)
  b(-13 + bend, 1, 6, 8, '#e2986d')
  // Manga de la misma sudadera gris que lleva al salir.
  p(ink, -11, 10, 13, 7, 20, 23, 54, 111, 7, 111, -9, 28)
  p('#797996', -9, 13, 12, 9, 18, 23, 51, 111, 9, 111, -7, 27)
  p('#b1b1c7', -8, 23, 12, 20, 7, 31, 38, 111, 9, 111)
  b(-10, 11, 25, 10, ink)
  b(-8, 12, 21, 7, '#9698b2')
  for (let i = -6; i < 12; i += 4) b(i, 13, 2, 5, '#cbccda')
  c.restore()
}
function take(c: C, s: number, side: number) {
  const left = side < 0
  const reach = ease(s / 0.53),
    grip = ease((s - 0.53) / 0.16),
    lift = ease((s - 0.69) / 0.74)
  const dx = left ? -15 : 10
  c.save()
  c.translate(
    Math.round((left ? 126 : 199) + side * lift * 34),
    Math.round((left ? 92 : 89) + lift * 129),
  )
  c.rotate(side * (0.12 + 0.32 * lift))
  c.scale(1 + lift * 0.61, 1 + lift * 0.61)
  if (left) glasses()
  else pistol()
  if (reach > 0)
    hand(c, dx + side * (1 - reach) * 36, (left ? 1 : 5) + (1 - reach) * 117, side, grip)
  c.restore()
}
// Plano cenital del baúl y bolso abierto, en una cuadrícula de 320 × 180.
function inside(c: C, s: number) {
  c.save()
  c.scale(2, 2)
  gradient(0, 180, ['#110e22', '#4d3444', '#84324a'], 320)
  for (const d of [-1, 1]) {
    c.save()
    c.translate(160, 0)
    c.scale(d, 1)
    p(ink, 88, 8, 133, 13, 164, 106, 159, 138, 112, 121)
    p(paint, 104, 12, 131, 15, 160, 93, 160, 136, 147, 126)
    p(lip, 128, 18, 132, 18, 159, 91, 158, 101)
    p(edge, 96, 21, 101, 23, 139, 121, 131, 121)
    p('#302435', 89, 31, 100, 43, 122, 114, 93, 105)
    p(ink, 79, 63, 106, 74, 125, 119, 76, 119)
    p('#433144', 82, 68, 103, 77, 118, 112, 84, 110)
    b(74, 7, 7, 43, ink)
    b(76, 14, 2, 31, '#a39aaa')
    b(72, 43, 10, 6, edge)
    c.restore()
  }
  // Luz del maletero, costuras de la lona y cremallera.
  b(130, 20, 60, 10, ink)
  b(135, 23, 50, 5, '#ffe7ab')
  glow(159, 29, 92, '#ffbc6b59')
  p(ink, 56, 107, 71, 56, 94, 45, 220, 46, 245, 54, 264, 121, 251, 142, 71, 138)
  p('#476666', 61, 108, 75, 57, 94, 49, 219, 50, 242, 58, 258, 121, 246, 136, 75, 133)
  p('#8aa18a', 73, 64, 88, 53, 228, 53, 242, 64, 230, 60, 91, 60)
  p(ink, 70, 111, 85, 63, 231, 63, 248, 114, 227, 123, 91, 122)
  p('#332739', 78, 108, 88, 67, 227, 67, 240, 111, 223, 117, 93, 117)
  p('#694c50', 81, 108, 104, 72, 195, 71, 227, 84, 236, 112, 109, 116)
  p('#9d6856', 89, 111, 141, 98, 150, 78, 159, 100, 221, 114)
  for (let i = 0; i < 37; i++) b(87 + i * 4, 61, 2, 2, '#d4b894')
  b(224, 61, 7, 8, '#e4bf82')
  b(72, 118, 175, 6, '#284552')
  for (const x of [86, 219]) {
    b(x, 116, 14, 21, ink)
    b(x + 3, 117, 7, 20, '#887060')
    b(x + 1, 122, 11, 4, '#e6b878')
  }
  b(0, 132, 320, 51, ink)
  b(0, 136, 320, 21, paint)
  b(0, 136, 320, 3, lip)
  b(139, 132, 42, 16, ink)
  b(144, 133, 32, 10, edge)
  b(152, 135, 16, 6, ink)
  b(0, 157, 320, 3, '#76253e')
  for (const x of [0, 260]) {
    b(x, 141, 60, 22, ink)
    b(x + 3, 144, 54, 9, '#e84953')
    b(x + 4, 145, 51, 2, '#ffa16a')
    for (let j = 0; j < 7; j++) b(x + 4 + j * 8, 148, 3, 6, '#ad314c')
  }
  take(c, s - 3.53, -1)
  take(c, s - 5.12, 1)
  c.restore()
}
export function draw(c: C, t: number, s: number) {
  if (s >= 3.22 && s < 6.72) return inside(c, s)
  c.save()
  const walk = Math.min(1, s / 1.85)
  const lid = ease((s - 2.05) / 0.6) * (1 - ease((s - 6.82) / 0.41))
  const leave = ease((s - 7.39) / 0.88)
  const x = 145 + 140 * walk + 15 * leave
  const y = 254 + 38 * ease(s / 0.59) + 35 * ease((s - 1.19) / 0.66) - 38 * leave
  const zoom = 1 + 1.46 * ease((s - 1.29) / 1.45) * (1 - ease((s - 7.26) / 1.09))
  c.translate(320, 180)
  c.scale(zoom, zoom)
  c.translate(-Math.round(268 + 52 / zoom), -Math.round(360 - 180 / zoom))
  avenue(0, t)
  if (walk < 1) actor('gray', x, y, 'walk', s < 0.27 ? 0 : 3, s * 7)
  parked(c, t, 0, lid)
  if (walk === 1) {
    if (s < 7.39) {
      const reach = ease((s - 1.86) / 0.22) * (1 - ease((s - 7.22) / 0.16))
      actor('gray', x, y, 'pick', 1, 0)
      // La mano sigue el extremo de la tapa durante la apertura y el cierre.
      const a = trunkAngle(lid)
      const hx = Math.round(271 + (234 + 35 * Math.cos(a) - 271) * reach)
      const hy = Math.round(292 + (296 + 35 * Math.sin(a) - 292) * reach)
      const elbow = Math.round((hy + 283) / 2 + 9 - 6 * lid)
      const ex = Math.round((hx + 282) / 2 + 3)
      for (const [r, col] of [
        [5, ink],
        [3, '#acaac2'],
      ] as const) {
        p(
          col,
          282,
          281 - r,
          286,
          282 + r,
          ex,
          elbow + r,
          hx - r,
          hy + 2,
          hx + r,
          hy - 3,
          ex,
          elbow - r,
        )
      }
      b(hx - 4, hy - 4, 9, 9, ink)
      b(hx - 3, hy - 3, 7, 7, '#d88759')
      b(hx - 2, hy - 3, 4, 2, '#ffc388')
    } else {
      const facing = leave < 0.72 ? 2 : 3
      actor('gray', x, y, leave < 1 ? 'walk' : 'idle', facing, leave * 6)
      bag(c,x,y,facing,t)
    }
  }
  c.restore()
}

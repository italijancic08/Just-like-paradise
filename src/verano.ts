import { ctx, actor, box as b, poly as p, glow, gradient, label, skyline } from './arte'
import { bay, palm } from './costa'
type C = CanvasRenderingContext2D
const { sin, cos, floor, round, sqrt, abs } = Math
const cream = '#fff3cf',
  dark = '#19142e',
  rose = '#fa4669',
  mint = '#74f3df'
function random(i: number) {
  const f = sin(i * 163.61 + 23) * 9856.752
  return f - floor(f)
}
function oval(x: number, y: number, w: number, h: number, k: string) {
  for (let j = -h; j <= h; j++) {
    const d = round(w * sqrt(1 - (j / h) ** 2))
    b(x - d, y + j, d * 2 + 1, 1, k)
  }
}
function canopy(x: number, y: number, z: number, color: string) {
  b(x - 2, y, 4, 60 * z, '#7f5148')
  for (let j = -3; j < 3; j++) {
    const left = x + 17 * z * j,
      right = left + 18 * z
    p(j % 2 ? cream : color, x, y - 16 * z, left, y + 5 * z, right, y + 5 * z)
    b(left, y + 4 * z, 18 * z, 5 * z, j % 2 ? '#dbad8d' : '#ae4056')
  }
  b(x - 2, y - 19 * z, 4, 5, cream)
}
let resort: C | undefined
// Toma cenital de la piscina con el eje largo orientado hacia el mar.
export function pool(c: C, t: number) {
  if (!resort) {
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 360
    resort = canvas.getContext('2d')!
  }
  // Una sola superficie para que la vegetación, las terrazas y el borde
  // conserven su posición relativa incluso al redondear a píxeles.
  ctx(resort)
  try {
    drawResort(resort, t)
  } finally {
    ctx(c)
  }
  const u = Math.max(0, Math.min(1, (t - 259.93) / 1.25))
  c.drawImage(resort.canvas, -3 - round(35 * u), -17 + round(14 * u), 688, 387)
}
function drawResort(c: C, t: number) {
  const s = t - 259.93
  bay(t, 64)
  for (let x = 0; x < 640; x += 2) {
    const y = 119 - x * 0.08 + 4 * sin(x * 0.027 + s * 3) + 2 * sin(x * 0.068)
    b(x, y - 2, 2, 6, '#c6fff1')
    b(x, y + 3, 2, 93, '#ffd995')
  }
  gradient(163, 197, ['#49855c', '#144744'])
  c.save()
  c.translate(320, 218)
  c.rotate(0.43)
  c.scale(1, 0.83)
  oval(0, 0, 218, 246, '#204941')
  oval(0, 0, 208, 235, '#e8b68c')
  oval(0, 0, 200, 229, '#fde3b5')
  for (let i = -5; i <= 5; i++) {
    for (let d of [-1, 1]) {
      const x = d * (147 - i * i * 1.6),
        y = i * 32
      for (let j of [-1, 1]) {
        b(x - 19, y + j * 7, 46, 11, '#946851')
        b(x - 21, y + j * 7 - 2, 44, 10, cream)
        b(x + (d < 0 ? -19 : 14), y + j * 7 - 2, 7, 10, '#e5bda1')
        if ((j + i + d) % 3 === 0) b(x - 10, y + j * 7 - 2, 16, 10, j < 0 ? rose : '#36b9be')
      }
    }
  }
  // Un borde de mosaico sigue la misma curva que el agua.
  for (let y = -204; y <= 204; y++) {
    const w = round(sqrt(1 - (y / 205) ** 2) * (91 + 19 * cos(0.036 * y) + 6 * sin(0.049 * y)))
    b(-w - 8, y, 2 * w + 16, 1, cream)
    b(-w - 4, y, 2 * w + 8, 1, '#266487')
    b(-w, y, 2 * w, 1, '#26a3c6')
    b(-w + 5, y, 2 * w - 10, 1, '#36cbd4')
    const a = round(3 * sin(0.16 * y + s * 3))
    b(-w + 6, y, w * 0.36 + a, 1, '#6be3da')
    for (let j = 0; j < 4; j++) {
      const x = (random(y * 4 + j) - 0.5) * (2 * w - 16)
      b(x + sin(y + s * 2) * 2, y, 2 + j * 2, 1, j % 3 ? '#eaffff72' : '#158db85a')
    }
  }
  for (let i = 0; i < 5; i++) {
    const x = sin(i * 18) * 39 + 3 * sin(s * 2 + i),
      y = (i - 2) * 59 + 7 * cos(i + s)
    oval(x + 4, y + 4, 13, 13, '#198ab4')
    oval(x, y, 13, 13, [cream, rose, '#ffc747'][i % 3])
    oval(x, y, 7, 7, '#168cb7')
    b(x - 6, y - 11, 8, 2, '#ffffffb6')
    if (i % 2) {
      oval(x, y, 5, 5, '#c56e43')
      oval(x + 1, y - 2, 4, 4, dark)
      b(x - 14, y, 28, 3, '#dc8a55')
    }
  }
  for (let d of [-1, 1])
    for (let i = -2; i <= 2; i++) {
      const x = (117 - i * i * 6) * d,
        y = 64 * i - 9
      oval(x + 8, y + 12, 20, 19, '#865d5275')
      oval(x, y, 19, 19, cream)
      for (let j = 0; j < 8; j += 2) {
        const a = (j * Math.PI) / 4
        p(
          '#f26c58',
          x,
          y,
          x + 19 * cos(a),
          y + 19 * sin(a),
          x + 17 * cos(a + 0.4),
          y + 17 * sin(a + 0.4),
          x + 19 * cos(a + 0.8),
          y + 19 * sin(a + 0.8),
        )
      }
    }
  c.restore()
  for (let i = 0; i < 39; i++) {
    let x = i % 2 ? random(i) * 159 : 486 + random(i) * 168,
      y = 140 + random(i + 56) * 250 - (x - 320) * 0.095
    oval(x, y, 31, 24, '#1a493b')
    for (let k = 0; k < 10; k++) {
      const a = 5 * k + i,
        r = 32 + random(i * k) * 21
      p(
        k % 2 ? '#206655' : '#458f52',
        x,
        y,
        x + r * cos(a),
        y + r * sin(a),
        x + 13 * cos(a + 0.9),
        y + 16 * sin(a + 0.9),
      )
      b(x + 7 * cos(a), y + 8 * sin(a), 6, 4, '#b0c861')
    }
  }
  for (let i = 0; i < 2; i++) {
    const x = i ? 509 : -74,
      y = i ? 309 : 268
    b(x, y, 185, 107, '#564354')
    b(x + 6, y + 5, 173, 102, '#b98e7f')
    b(x + 13, y + 8, 158, 95, '#efd6b8')
    for (let j = 0; j < 4; j++) {
      b(x + 20 + 37 * j, y + 17, 31, 27, '#978987')
      b(x + 22 + 37 * j, y + 16, 29, 23, cream)
      for (let k = 0; k < 4; k++) b(x + 26 + 37 * j, y + 19 + k * 4, 20, 2, '#779299')
    }
  }
  glow(478, 62, 180, '#fff7b369')
}
export function entrance(c: C, t: number) {
  const s = t - 261.18
  bay(t, 172)
  for (let x of [84, 185, 462, 551]) palm(x, 221, 91 + (x % 61), x)
  gradient(222, 138, ['#fae3a5', '#9e7d70', '#554153'])
  for (let i = -7; i <= 7; i++)
    p('#45304b63', 320 + i * 30, 222, 321 + i * 30, 222, 324 + i * 121, 360, 320 + i * 121, 360)
  for (let i = 0; i < 5; i++) b(0, 227 + i * i * 7, 640, 2, '#664856')
  for (let d of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = 320 + d * (115 + i * i * 39),
        y = 228 + i * i * 17,
        w = 16 + i * 11
      b(x - w, 0, 2 * w, y, '#9c7761')
      b(x - w, 0, w, y, '#ffe8bd')
      b(x - w, y - 13, w * 2, 13, '#423345')
      b(x - w, y - 18, w * 2, 4, cream)
    }
  }
  for (let j = 0; j < 9; j++) {
    const y = 113 - j * j * 1.6
    b(0, y, 640, 5 + j, '#412e38')
    b(0, y, 640, 2, '#986355')
  }
  for (let d of [-1, 1])
    p(dark, 320 + d * 122, 123, 320 + d * 144, 123, 320 + d * 272, 0, 320 + d * 211, 0)
  glow(228, 146, 165, '#ffeba199')
  actor('guest', 320, 254 + s * 39, 'walk', 0, s * 7, 1.59 + s * 0.7)
  actor('extra36', 125, 348, 'idle', 3, t * 3, 3.19)
  actor('luis', 525, 347, 'talk', 1, t * 4, 3.31)
}
function shore(t: number) {
  bay(t, 131)
  for (let i = 0; i < 4; i++) {
    const x = ((i * 139 + t * 4) % 700) - 31,
      y = 146 + ((i * 13) % 33)
    b(x - 12, y, 31, 4, '#293457')
    b(x - 16, y, 34, 1, cream)
    b(x, y - 27, 1, 27, dark)
    p(cream, x - 1, y - 25, x - 1, y - 3, x - 13, y - 3)
  }
  for (let x = 0; x < 640; x += 2) {
    const edge = 218 + sin(t * 2 + x * 0.017) * 5 + sin(x * 0.066 + t * 2) * 3 + sin(0.34 * x) * 2
    b(x, edge - 14, 2, 22, '#7ce4d5')
    b(x, edge - 3, 2, 7, cream)
    b(x, edge + 2, 2, 145, '#dfad78')
    b(x, edge + 10 + sin(0.04 * x) * 5, 2, 144, '#ffe0a2')
    if (x % 6 === 0) b(x, edge - 8, 4, 2, '#dafff9')
  }
  for (let i = 0; i < 223; i++)
    b(random(i) * 640, 245 + random(i + 1) * 94, 1 + (i % 7), 1, i % 3 ? '#eab070' : '#fff1cd')
  for (let i = 0; i < 5; i++) {
    const x = ((t * 41 + i * 48) % 720) - 32,
      y = 59 + 13 * sin(i * 13.47 + t)
    const f = round(sin(t * 5 + i) * 4)
    p('#304464', x - 7, y + f, x, y, x + 8, y + f, x, y + 3)
  }
}
export function beach(c: C, t: number) {
  const first = t < 267,
    s = t - (first ? 265 : 267)
  shore(t)
  if (first) {
    for (let x of [72, 163, 485, 558]) {
      canopy(x, 184, 1.06, x > 400 ? '#19b2c3' : rose)
      p('#ab6160', x - 22, 249, x + 21, 249, x + 55, 264, x - 17, 264)
      p(cream, x - 20, 247, x + 17, 247, x + 46, 259, x - 16, 259)
    }
    actor('coral', 424 - s * 29, 234, 'walk', 1, s * 6.4, 0.86)
    actor('mara', 488, 266, 'talk', 3, t * 4, 1.03)
    actor('nico', 541, 266, 'drink', 1, s * 4, 1.04)
    p('#28688a', 0, 236, 131, 236, 259, 360, 0, 360)
    p(cream, 0, 239, 131, 239, 253, 360, 0, 360)
    p('#1688b4', 0, 244, 124, 244, 225, 360, 0, 360)
    p('#40d3d4', 0, 254, 118, 254, 202, 360, 0, 360)
    for (let i = 0; i < 105; i++) {
      const y = random(i) * 112
      b(
        random(i * 3) * (105 + y * 0.73) + sin(s * 4 + i) * 4,
        252 + y,
        3 + (i % 19),
        2,
        '#daffe57e',
      )
    }
    for (let x of [46, 80]) {
      b(x, 247, 6, 54, '#314562')
      b(x + 2, 247, 2, 54, cream)
      b(x + 2, 242, 15, 6, '#486477')
      b(x + 4, 242, 11, 2, cream)
      b(x + 14, 245, 4, 15, '#607f97')
    }
    palm(597, 303, 225, 4)
    actor('alex', 238 + s * 71, 339, 'walk', 3, s * 4.5, 3.26)
  } else {
    // Contraplano de la terraza de playa.
    for (let x of [71, 514, 606]) {
      canopy(x, 183, 1, rose)
      palm(x, 246, 144, x)
    }
    actor('jen', 119, 262, 'drink', 1, s * 4, 1.14)
    actor('coral', 57, 261, 'talk', 3, s * 4, 1.16)
    b(0, 269, 640, 91, '#70403e')
    for (let j = 0; j < 9; j++) b(0, 275 + j * 11, 640, 3, '#9b5040')
    b(0, 0, 640, 39, dark)
    for (let i = 0; i < 64; i++) {
      const x = i * 10
      b(x, 35, 11, 11 + random(i) * 19, i % 2 ? '#925039' : '#ba7048')
    }
    b(0, 31, 640, 6, '#6c3d36')
    // Ocultar la segunda montura incrustada en el pelo del atlas.
    c.save()
    c.beginPath()
    c.rect(0,0,640,302)
    c.clip()
    actor('boss', 344, 410, 'drink', 1, s * 4.29, 4.33)
    const hairY = 89 + (Math.floor(s*4.29)%8>=4 ? 5 : 0)
    b(283,hairY,96,14,'#63373b')
    b(292,hairY+12,87,10,'#583136')
    b(283,hairY,5,14,'#2e1b30')
    b(287,hairY+9,10,8,'#2e1b30')
    b(297,hairY+15,16,7,'#2e1b30')
    for(let i=0;i<4;i++){
      b(293+i*21,hairY,12,5,'#92513e')
      b(300+i*21,hairY+5,12,5,'#77403b')
      b(309+i*21,hairY+10,8,5,'#462839')
    }
    c.restore()
    b(0, 301, 640, 44, '#432438')
    b(0, 302, 640, 15, '#bd6950')
    b(0, 304, 640, 3, '#fd9c67')
    for (let x of [157, 471]) {
      b(x, 260, 24, 44, '#e1eee1')
      b(x + 3, 273, 18, 28, '#ff8545')
      b(x + 4, 263, 4, 32, '#ffffff98')
      b(x + 15, 246, 3, 34, rose)
      oval(x + 2, 260, 8, 8, '#82bc42')
      oval(x + 2, 260, 6, 6, '#e6f275')
    }
  }
  glow(80, 102, 176, '#fffbb14c')
}
export function nightlife(c: C, t: number) {
  const s = t - 270.93
  skyline(0, t)
  b(0, 0, 640, 360, '#100923c4')
  // Toda la vereda y la gente que hace cola comparten las coordenadas del edificio.
  c.save()
  c.translate(-round(s * 23), 0)
  b(143, 0, 569, 291, '#25172e')
  for (let i = 0; i < 7; i++) {
    const x = 165 + i * 81
    b(x, 0, 60, 85, '#100e23')
    b(x + 4, 15, 51, 42, i % 2 ? '#5e274b' : '#293666')
    b(x + 29, 12, 3, 58, dark)
    b(x - 8, 0, 3, 88, '#932454')
  }
  b(135, 137, 566, 154, '#371931')
  for (let x of [182, 308, 473, 572]) {
    b(x, 145, 91, 145, '#150e26')
    b(x + 6, 152, 79, 127, '#48255d')
    b(x + 7, 154, 78, 56, '#884171')
    b(x + 44, 149, 4, 132, dark)
    b(x, 149, 90, 3, rose)
  }
  b(79, 86, 633, 56, '#120d24')
  b(80, 86, 632, 4, rose)
  b(80, 128, 633, 5, rose)
  b(84, 88, 629, 1, cream)
  b(84, 129, 630, 2, '#ffc2ab')
  label('VICE', 386, 117, 55, '#ff639a', true, 'Title')
  for (let j = 0; j < 26; j++) b(92 + 23 * j, 139, 5, 3, cream)
  gradient(280, 80, ['#573651', '#301731', '#11162a'], 731)
  for (let i = 0; i < 70; i++)
    b(
      random(i) * 720,
      287 + random(i * 76) * 46,
      (i % 6) + 10,
      2,
      i % 3 ? '#f85b8e4d' : '#6eb3fd77',
    )
  b(0, 327, 720, 3, '#835475')
  actor('luis', 205, 287, 'idle', 3, t * 2, 1.62)
  actor('guest', 285, 291, 'talk', 1, s * 4, 1.46)
  actor('nico', 492, 292, 'drink', 3, s * 4, 1.52)
  actor('coral', 555, 292, 'talk', 1, s * 6, 1.39)
  for (let j = 0; j < 4; j++) {
    const x = 281 + j * 105
    b(x, 240, 5, 62, '#a17461')
    b(x + 1, 240, 1, 62, cream)
    b(x - 6, 300, 17, 4, dark)
    oval(x + 2, 239, 6, 6, '#ffb766')
    if (j < 3)
      for (let i = 0; i < 105; i += 3) b(x + i + 4, 244 + sin(i * 0.03) * 17, 4, 6, '#b02751')
  }
  glow(401, 101, 208, '#ff225580')
  glow(144, 193, 151, '#6845ff93')
  actor('jen', 70 + s * 65, 313, 'walk', 3, s * 7.2, 1.77)
  actor('alex', 650 - s * 78, 334, 'walk', 1, s * 7.4, 2.1)
  c.restore()
}
// El equipo de buceo se dibuja en coordenadas del cuerpo. Las aletas
// siguen los tobillos y la mano dirige el cono de luz.
function limb(x: number, y: number, u: number, v: number, r: number, color: string) {
  const steps = Math.max(abs(u - x), abs(v - y), 1)
  for (let i = 0; i <= steps; i += 2)
    b(x + ((u - x) * i) / steps - r, y + ((v - y) * i) / steps - r, 2 * r + 1, 2 * r + 1, color)
}
function diver(c: C, x: number, y: number, s: number) {
  const ink = '#0c1834',
    lit = '#306088',
    a = sin(s * 5.2)
  c.save()
  c.translate(round(x), round(y))
  c.scale(2, 2)
  for (const j of [-1, 1]) {
    const knee = -3 + 8 * j * a,
      ankle = -10 + 11 * j * sin(s * 5.2 - 0.7)
    const tip = ankle - 6 + 5 * j * sin(s * 5.2 - 1.1)
    p(ink, -42, ankle - 4, -60, tip - 6, -65, tip + 3, -45, ankle + 4)
    p(j > 0 ? '#29a5b6' : '#28758d', -43, ankle - 2, -59, tip - 4, -63, tip + 1, -48, ankle + 1)
    limb(-10, 0, -26, knee, 5, ink)
    limb(-27, knee, -45, ankle, 4, ink)
    limb(-14, -2, -27, knee - 2, 2, j === 1 ? lit : '#234264')
    limb(-30, knee - 2, -41, ankle - 2, 1, lit)
    b(-26, knee - 3, 4, 5, '#43b8c1')
  }
  const beam = round(4 * sin(s * 2))
  const light = c.createLinearGradient(44, 0, 168, 0)
  light.addColorStop(0, '#dcffdf69')
  light.addColorStop(1, '#adf8e600')
  c.fillStyle = light
  c.beginPath()
  c.moveTo(44, 10 + beam)
  c.lineTo(168, -25 + beam * 3)
  c.lineTo(168, 56 + beam * 3)
  c.lineTo(44, 14 + beam)
  c.fill()
  limb(12, -2, 23, 10 + beam, 3, ink)
  limb(23, 10 + beam, 39, 11 + beam, 3, ink)
  b(36, 9 + beam, 10, 7, ink)
  b(44, 8 + beam, 3, 9, cream)
  glow(47, 12 + beam, 26, '#bffffbc4')
  oval(2, -2, 19, 11, ink)
  b(-13, -8, 27, 5, lit)
  oval(23, -3, 11, 11, ink)
  oval(23, -5, 8, 7, '#214667')
  b(25, -8, 10, 10, dark)
  b(27, -7, 8, 6, '#5eebe0')
  b(28, -6, 6, 3, '#ebfedd')
  b(32, 1, 4, 5, ink)
  b(-15, -17, 30, 11, ink)
  b(-18, -15, 6, 7, ink)
  b(-14, -16, 27, 8, '#e99938')
  b(-14, -15, 27, 3, '#ffdf78')
  for (let i of [-9, 6]) {
    b(i, -17, 4, 11, ink)
    b(i, -15, 3, 3, lit)
  }
  b(14, -14, 5, 4, '#92b2b9')
  limb(16, -12, 22, -17, 1, ink)
  limb(22, -17, 35, -14, 1, ink)
  limb(35, -14, 35, 3, 1, ink)
  limb(12, 0, 17, 13 + a * 2, 4, ink)
  limb(18, 13 + a * 2, 29, 15 + a * 2, 3, ink)
  limb(10, -2, 16, 9 + a * 2, 2, lit)
  b(18, 11 + a * 2, 5, 5, '#f19f48')
  b(22, 10 + a * 2, 3, 6, mint)
  c.restore()
}
function reef(t: number, x: number, y: number, k: number) {
  const color = k ? '#0c2039' : '#16415a'
  for (let i = 0; i < 22; i++) {
    const u = x + random(i) * 137,
      v = y + random(i + 1) * 68
    oval(u, v, 29 + round(random(i) * 28), 27, color)
    b(u - 15, v - 26, 28, 3, k ? '#13394a' : '#205764')
    if (i % 3 === 0)
      for (let j = -1; j <= 1; j++) {
        let px = u,
          py = v - 22
        for (let m = 1; m < 6; m++) {
          const dx = u + m * j * 3 + sin(1.7 * t + i + m * 0.6) * 4
          limb(px, py, dx, py - 9, 2, k ? '#1e6865' : '#206173')
          px = dx
          py -= 9
        }
      }
  }
  for (let i = 0; i < 6; i++) {
    const u = x + 22 * i + random(i + 28) * 12,
      v = y + 24 + sin(i * 9.7 + k) * 15
    const tint = ['#a53d68', '#fc9d62', '#cd5a65', '#447786'][(i + k) % 4]
    for (let j = -1; j <= 1; j++) {
      limb(u, v, u + j * 10, v - 13, 2, tint)
      limb(u + j * 10, v - 13, u + j * 10, v - 19 - ((i + 2 * j + 3) % 4) * 5, 2, tint)
      b(u + j * 10 - 1, v - 22 - ((i + 2 * j + 3) % 4) * 5, 3, 3, '#ffb484')
    }
  }
}
export function dive(c: C, t: number) {
  const s = t - 295.3
  gradient(0, 360, ['#3cbfc6', '#117c9c', '#124063', '#0d183a'])
  for (let j = 0; j < 12; j++) {
    const u = 69 + j * 38 + sin(t + j) * 14
    p('#adffef16', u, 0, u + 9 + (j % 3) * 12, 0, u - 32, 356, u - 161, 356)
  }
  for (let i = 0; i < 187; i++) {
    const x = (i * 93 + sin(s * 3 + i) * 9) % 640,
      y = 18 + random(i + 7) * 43
    b(x, y, (i % 26) + 1, 1 + (i % 2), '#b2ffe761')
  }
  glow(190, 30, 211, '#95f9e6b5')
  for (let i = 0; i < 42; i++) {
    const x = i * 18 - s * 9,
      y = 280 + sin(i * 0.36) * 24 + random(i) * 26
    oval(x, y, 30, 42, '#13405b')
  }
  reef(t, 456 - s * 17, 281, 0)
  for (let i = 0; i < 93; i++)
    b(random(i) * 680 - 20 * s, random(i + 2) * 334 - 6 * s, 2, 2, '#bdfdf975')
  for (let i = 0; i < 18; i++) {
    const near = i > 11
    const x = (near ? 595 : 62) + random(i) * 172 - s * (near ? 97 : -49)
    const y = (near ? 78 : 71) + random(i + 10) * 61 + sin(s * 3 + i) * 5
    const d = near ? -1 : 1,
      w = near ? 12 : 7,
      h = near ? 6 : 4
    const fin = x - d * (w + 5 + 3 * cos(i + 7 * s))
    p('#ffad56', x - d * w * 0.6, y, fin, y - h, fin, y + h)
    oval(x, y, w, h, near ? '#ffc65a' : '#30859c')
    b(x - 2, y - h, 3, h * 2, near ? '#eb6f43' : '#5eb8b5')
    b(x + d * (w - 3), y - 1, 2, 2, dark)
  }
  const x = 237 + 87 * s,
    y = 195 - 16 * s + sin(4 * s) * 5
  diver(c, x, y, s)
  for (let i = 0; i < 23; i++) {
    const age = (i * 0.071 + s) % 1.63,
      px = x + 69 - age * 91 + sin(age * 6 + i) * age * 13,
      py = y + 7 - age * 112
    const r = 1 + (i % 4)
    oval(px, py, r, r, '#a9fff19a')
    oval(px, py, r - 0.7, Math.max(1, r - 1), '#297da29c')
    b(px - 1, py - r, 2, 1, '#f2fff7')
  }
  reef(t, 10 - s * 54, 292, 1)
  reef(t, 568 - s * 53, 316, 1)
}

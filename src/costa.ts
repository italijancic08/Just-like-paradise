import { ctx, actor, box as b, poly as p, glow, gradient } from './arte'
type C = CanvasRenderingContext2D
const { sin, cos, round, floor } = Math
const ink = '#132438',
  white = '#fff6d7',
  sea = '#4ee2d5'
function seed(n: number) {
  const a = sin(321.45 * n + 67) * 3134.57
  return a - floor(a)
}
export function bay(t: number, h: number) {
  gradient(0, h, ['#326aaf', '#75cde9', '#ffe4be'])
  for (let i = 0; i < 16; i++) {
    const x = ((i * 173 + t * 3) % 810) - 150,
      y = 17 + ((i * 11) % (h - 28))
    for (let k = 0; k < 9; k++) {
      const a = 3 + round(seed(i * 8 + k) * 10)
      b(x + k * 11, y - a, 29, a, '#f7edd650')
      b(x + k * 11, y - 2, 41, 3, '#fff2cd68')
    }
  }
  for (let i = 0; i < 330; i++) {
    const a = i * 2,
      v = round(8 + 5 * cos(i * 0.1) + 3 * cos(i * 0.24) + seed(i) * 5)
    b(a, h - v, 2, v, '#588da0')
    b(a, h - v * 0.6, 2, v * 0.6, '#316e7d')
  }
  gradient(h, 360 - h, ['#438fae', '#197eaa', '#1697b6', '#2eb4bc', '#086599'])
  for (let j = 0; j < 627; j++) {
    const y = h + seed(j * 11) * (360 - h),
      a = (y - h) / (360 - h)
    b(
      ((seed(j + 1) * 673 + t * (3 + a * 8)) % 681) - 31,
      y,
      1 + seed(j + 4) * 19 * a,
      1 + 2 * a,
      j % 4 ? '#aceee65a' : '#16498045',
    )
  }
  glow(96, 54, 182, '#ffdd9f68')
}
export function palm(x: number, y: number, h: number, k: number) {
  const u = x + sin(k) * h * 0.24,
    v = y - h
  p('#473440', x - 2, y, x + 2, y, u + 1, v, u - 1, v)
  for (let i = 0; i < 8; i++) {
    const a = i * 0.79 + k,
      dx = cos(a) * h * 0.46,
      dy = sin(a) * h * 0.27
    const color = ['#16484b', '#247359', '#4e9655', '#93bd58'][i % 4]
    for (let j = 0; j < 10; j++) {
      const g = j / 10
      b(
        u + dx * g,
        v + dy * g - g * (1 - g) * h * 0.5,
        2 + h * 0.057,
        1 + (1 - g) * h * 0.138,
        color,
      )
    }
  }
}
function lighthouse(x: number, y: number) {
  for (let k = 0; k < 91; k++) {
    const w = round(16 - 0.075 * k),
      col =
        (k >= 24 && k < 39) || (k >= 65 && k < 78)
          ? ['#ff7952', '#bf3341', '#8a2740']
          : ['#fff2c6', '#e3d3ae', '#9895a0']
    b(x - w, y - k, w * 2, 1, col[0])
    b(x - 2, y - k, w + 2, 1, col[1])
    b(x + w * 0.45, y - k, w * 0.55, 1, col[2])
  }
  for (let i = 0; i < 4; i++) {
    b(x - 5, y - 11 - i * 22, 5, 9, ink)
    b(x - 4, y - 10 - i * 22, 2, 6, '#4b7799')
  }
  b(x - 18, y - 94, 36, 5, ink)
  b(x - 17, y - 103, 34, 2, ink)
  for (let i = -16; i <= 16; i += 4) b(x + i, y - 102, 1, 9, ink)
  b(x - 10, y - 114, 20, 20, ink)
  b(x - 7, y - 111, 14, 13, '#ffd580')
  b(x - 1, y - 111, 2, 13, ink)
  p(ink, x - 15, y - 113, x, y - 125, x + 15, y - 113)
  b(x, y - 132, 1, 9, ink)
  glow(x, y - 105, 25, '#ffdf7880')
}
function cottage(x: number, y: number, w: number) {
  b(x, y - 15, w, 15, white)
  b(x + w * 0.7, y - 15, w * 0.3, 15, '#a59083')
  p('#b94a43', x - 4, y - 13, x + 5, y - 23, x + w - 6, y - 23, x + w + 4, y - 13)
  b(x + 3, y - 22, w - 8, 3, '#f58156')
  for (let k = 5; k < w - 4; k += 11) b(x + k, y - 10, 5, k === 16 ? 10 : 6, '#28465a')
}
let aerial: C | undefined
// Rasterizar el paisaje a resolución nativa evita líneas verticales al acercar la cámara.
export function island(c: C, t: number) {
  if (!aerial) {
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 360
    aerial = canvas.getContext('2d')!
  }
  ctx(aerial)
  try {
    coast(t)
  } finally {
    ctx(c)
  }
  c.drawImage(aerial.canvas, 0, 0)
}
function coast(t: number) {
  bay(t, 106)
  // La playa, el arrecife y la vegetación siguen el mismo perfil irregular.
  const contour = (x: number) => Math.sqrt(Math.max(0, 1 - ((x - 320) / 257) ** 2))
  for (let x = 12; x < 630; x += 2) {
    const w = contour(x),
      y = 215 + 14 * sin(x * 0.021) + 5 * cos(x * 0.047) - x * 0.027
    const beach = w * (56 + 12 * sin(0.038 * x) + 4 * sin(0.11 * x) + seed(x) * 3)
    const reef = 17 * Math.sin(x * 0.012) ** 2 + 7 * sin(x * 0.06) ** 2
    const edge = 65 * Math.sqrt(Math.max(0, 1 - ((x - 320) / 310) ** 2))
    b(x, y - edge - reef * 0.4, 2, 2 * edge + reef, '#14bbbca7')
    if (!w) continue
    const top = y - 45 * w,
      shore = y + beach
    b(x, top - 7, 2, shore - top + 23, sea)
    b(x, shore + 3 + sin(x * 0.06 + t * 1.9) * 2, 2, 1 + seed(x) * 4, '#dbfff1')
    b(x, top, 2, shore - top, '#fde7aa')
    b(x, top, 2, shore - top - 6 * w, '#ebc482')
    b(x, top - 6 * w, 2, shore - top - 11 * w, '#78a65b')
    b(x, top - 6 * w, 2, shore - top - 19 * w, '#3f8853')
    if (x % 6 === 0) b(x, shore + 7 + seed(x + 32) * 25, 3 + seed(x) * 6, 2, '#a7ffde88')
  }
  for (let i = 0; i < 315; i++) {
    const x = 70 + seed(i) * 491,
      y =
        213 +
        14 * sin(x * 0.021) +
        5 * cos(x * 0.047) -
        x * 0.027 +
        (seed(i + 1) - 0.63) * 75 * contour(x)
    const h = round(6 + seed(i + 3) * 8)
    b(x - 6, y - h, 13, h, '#175654')
    b(x - 8, y - h + 3, 17, 4, '#26735a')
    b(x - 4, y - h - 3, 9, 4, i % 3 ? '#669a4c' : '#8eb747')
    if (i % 7 === 0) palm(x, y, 17 + 20 * seed(i + 5), i)
  }
  // Sendero que baja desde la casa del farero hasta el muelle.
  for (let j = 0; j < 64; j++) b(370 - 1.16 * j + 11 * sin(0.16 * j), 188 + j, 13, 3, '#dbb67e')
  for (let j = 0; j < 45; j++) {
    const x = 98 + seed(j * 47) * 450
    const y =
      215 +
      14 * sin(x * 0.021) +
      5 * cos(x * 0.047) -
      x * 0.027 +
      contour(x) * (48 + 12 * sin(0.038 * x) + 4 * sin(0.11 * x))
    if (x > 260 && x < 326) continue
    b(x, y, 4 + seed(j) * 7, 3, '#bf8b64')
    b(x + 2, y - 1, 4, 2, '#ecd597')
  }
  b(331, 184, 84, 21, '#c3a364')
  cottage(308, 200, 49)
  cottage(399, 207, 39)
  lighthouse(379, 198)
  for (let i = 0; i < 26; i++) {
    const x = 101 + seed(i + 812) * 415,
      y =
        212 +
        14 * sin(x * 0.021) +
        5 * cos(x * 0.047) -
        x * 0.027 +
        contour(x) * (26 + 12 * sin(x * 0.038))
    if (x > 278 && x < 420) continue
    b(x - 19, y, 23, 3, '#39715782')
    palm(x, y, 23 + seed(i) * 26, i + 4)
  }
  for (let i = 0; i < 22; i++) {
    const x = 291 - i * 2,
      y = 248 + 2 * i
    b(x, y, 17, 4, '#915d4a')
    b(x, y, 17, 1, '#f1b784')
    if (i % 5 === 0) {
      b(x, y - 3, 3, 11, ink)
      b(x + 15, y - 3, 3, 11, ink)
    }
  }
  for (const u of [0, 1]) {
    const x = 38 + (((t - 297) * 19 + u * 434) % 685),
      y = 302 + u * 15 - 3 * sin(t * 0.8)
    for (let i = 0; i < 30; i++)
      b(x - i * 3, y + sin(t * 3 + i) * 2 + i * 0.35, 4, 1 + seed(i) * 3, '#f1f5de9b')
    p(white, x - 6, y, x + 15, y - 3, x + 8, y + 3, x - 4, y + 3)
    b(x, y - 3, 7, 3, ink)
  }
  for (let i = 0; i < 6; i++) {
    const a = ((t * 23 + i * 37) % 720) - 40,
      y = 66 + 15 * cos(i) + 4 * sin(t + i)
    const flap = 4 * sin(t * 6 + i)
    p(ink, a - 8, y + flap, a, y, a + 8, y + flap, a, y + 3)
  }
}
export function speedboat(c: C, t: number, docked = false) {
  const u = t - 286.94,
    close = u > 1.62 && !docked
  bay(t, close ? 183 : 155)
  const x = docked ? 334 : close ? 298 : 230 + u * 79,
    y = docked ? 250 : close ? 338 : 258
  const z = docked ? 0.94 : close ? 1.97 + 0.05 * u : 0.93 + 0.1 * u
  const bob = docked ? sin(t * 2) : 4 * sin(u * 6)
  c.save()
  c.translate(round(x), round(y + bob))
  c.scale(z, z)
  c.rotate(docked ? 0 : -0.044 + 0.021 * sin(u * 6))
  if (!docked) {
    p('#97e8df', -139, -8, -550, -34, -540, 47, 96, 2)
    for (let i = 0; i < 150; i++) {
      const q = (u * 1.14 + seed(i)) % 1
      b(
        -122 - q * 440,
        4 - 32 * seed(i + 81) - 40 * q * (1 - q),
        8 + q * 31,
        1 + seed(i) * 6,
        '#edffe9b0',
      )
    }
  }
  b(-172, -63, 44, 68, ink)
  b(-169, -60, 38, 33, '#344969')
  b(-167, -54, 33, 5, '#ce5157')
  b(-165, -59, 29, 3, '#6687a3')
  b(-131, -49, 246, 21, '#ac7772')
  for (let j = 0; j < 3; j++) b(-165, -41 + j * 4, 23, 2, ink)
  p('#ecae76', -58, -53, -48, -49, -33, -49, -27, -55)
  b(-105, -87, 23, 6, ink)
  b(-47, -93, 22, 7, ink)
  b(-101, -81, 16, 49, '#c98b73')
  b(-97, -78, 12, 42, white)
  b(-47, -87, 18, 46, ink)
  b(-43, -84, 13, 39, '#d37d58')
  if (!docked) actor('extra2', -12, -21, 'helm', 3, t * 5, 1.51)
  p('#374457', 22, -47, 30, -84, 59, -87, 102, -45)
  p('#95e1e4bb', 34, -85, 17, -117, 47, -117, 75, -87)
  p(white, 13, -119, 47, -119, 79, -85, 73, -85, 44, -115, 15, -115)
  b(36, -90, 38, 6, '#e5c5a3')
  b(35, -86, 5, 29, ink)
  p(ink, -144, -57, 48, -61, 207, -79, 184, -49, 138, -11, 88, 3, -135, 2)
  p(white, -141, -54, 49, -58, 200, -75, 178, -46, 136, -14, 87, -1, -131, -2)
  p('#9fb9be', -135, -28, 65, -32, 177, -51, 124, -12, 85, -2, -132, -3)
  p('#c44c45', -140, -48, 49, -51, 192, -66, 185, -58, 54, -41, -138, -39)
  p('#234760', -134, -20, 96, -23, 155, -37, 127, -16, 85, -4, -132, -5)
  for (let i = 0; i < 3; i++) {
    b(35 + i * 25, -39, 16, 5, ink)
    b(36 + i * 25, -38, 12, 2, '#5485a5')
  }
  for (let i = 0; i < 4; i++)
    p('#e5d7bf', -110 + i * 15, -38, -102 + i * 15, -38, -89 + i * 15, -25, -97 + i * 15, -25)
  b(-120, -57, 29, 3, ink)
  b(-110, -59, 5, 4, '#dfe4dc')
  for (let i = 0; i < 4; i++) {
    b(41 + i * 6, -83, 3, 9, ink)
    b(41 + i * 6, -81, 3, 2, '#fb8966')
  }
  for (let i = 0; i < 4; i++) {
    b(88 + i * 32, -84 - i * 4, 2, 17, white)
    b(88 + i * 32, -85 - i * 4, 32, 2, white)
  }
  c.restore()
  for (let i = 0; i < (docked ? 52 : 216); i++) {
    const q = (seed(i) + u * (docked ? 0.04 : 0.95)) % 1
    const xx = x + z * (122 - q * 405),
      yy = y + 3 + seed(i + 6) * 10 - (docked ? 0 : sin(q * Math.PI) * seed(i + 3) * 24)
    b(xx, yy, 3 + seed(i + 4) * 27, 2 + seed(i + 2) * 4, i % 4 ? '#e4ffedcd' : '#6bdadc')
  }
  if (docked) {
    for (let i = 0; i < 13; i++) {
      b(0, 251 + i * 9, 640, 9, '#6f4a4d')
      b(0, 252 + i * 9, 640, 7, i % 3 ? '#b47654' : '#de985f')
    }
    for (const x of [68, 536]) {
      b(x, 180, 29, 104, '#69444b')
      b(x + 3, 182, 7, 95, '#a96246')
      for (let k = 0; k < 4; k++) b(x - 2, 206 + 5 * k, 33, 3, '#dfb472')
    }
    actor('extra2', 235, 307, 'talk', 3, t * 5, 2.26)
    actor('jh', 421, 315, 'talk', 1, t * 6, 2.55)
  }
}

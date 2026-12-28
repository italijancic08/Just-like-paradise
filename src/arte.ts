import data from './art/sprites.json'
import { GROUND, END, WORLD, ROOFS, LINKS, GAPS, START } from './ruta'
const urls = import.meta.glob('./art/*.png', { eager: true, import: 'default' }) as Record<
  string,
  string
>
const sprites: Record<string, string[]> = data
const images: Record<string, HTMLImageElement> = {}
export const url = (key: string) => urls['./art/' + key + '.png']
export async function load() {
  await Promise.all(
    Object.keys(urls).map(async (path) => {
      const im = new Image()
      im.src = urls[path]
      await im.decode()
      images[path.slice(6, -4)] = im
    }),
  )
  await document.fonts.ready
}
let c: CanvasRenderingContext2D
export function ctx(g: CanvasRenderingContext2D) {
  c = g
  c.imageSmoothingEnabled = false
}
const N = '#18152a',
  B = '#29304a',
  M = '#52637a',
  L = '#8197a0',
  F = '#dceacb',
  P = '#ff7495',
  Y = '#ffd38a',
  T = '#65f2cf',
  r = Math.round
export function box(x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color
  c.fillRect(r(x), r(y), r(w), r(h))
}
export function label(
  str: string,
  x: number,
  y: number,
  size: number,
  color = F,
  center = false,
  font = 'Space',
) {
  c.fillStyle = color
  c.textAlign = center ? 'center' : 'left'
  c.font = size + 'px ' + font + ',sans-serif'
  c.fillText(str, r(x), r(y))
}
export function poly(color: string, ...p: number[]) {
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < p.length; i += 2) c.lineTo(r(p[i]), r(p[i + 1]))
  c.closePath()
  c.fill()
}
export function gradient(y: number, h: number, colors: string[], w = 640) {
  let g = c.createLinearGradient(0, y, 0, y + h)
  colors.forEach((k, i) => g.addColorStop(i / (colors.length - 1), k))
  c.fillStyle = g
  c.fillRect(0, y, w, h)
}
export function glow(x: number, y: number, w: number, col: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, w)
  g.addColorStop(0, col)
  g.addColorStop(1, 'transparent')
  c.fillStyle = g
  c.fillRect(x - w, y - w, w * 2, w * 2)
}
export function actor(key: string, x: number, y: number, a = 'idle', d = 0, f = 0, scale = 1) {
  const ix = Math.max(0, sprites[key].indexOf(a))
  c.fillStyle = '#110f2680'
  c.beginPath()
  c.ellipse(r(x), r(y), 19 * scale, 4 * scale, 0, 0, Math.PI * 2)
  c.fill()
  c.drawImage(
    images[key],
    Math.floor(f % 8) * 96,
    (ix * 4 + d) * 96,
    96,
    96,
    r(x - 48 * scale),
    r(y - 88 * scale),
    r(96 * scale),
    r(96 * scale),
  )
}
export function exterior(t: number, zoom = 1) {
  c.save()
  c.translate(490, 170)
  c.scale(zoom, zoom)
  c.translate(-490, -170)
  c.drawImage(images.hamlet, 0, 0, 640, 360)
  let x = 330 + 140 * Math.sin(t * 0.58)
  poly('#ffef9a16', 524, 126, 529, 129, x + 56, 285, x - 76, 285)
  glow(524, 126, 22, '#ffd98b90')
  if (t % 1.5 < 0.8) {
    box(560, 99, 2, 3, P)
    glow(561, 100, 11, '#ff3947bc')
  }
  for (let i = 0; i < 48; i++) {
    let x = 110 + ((i * 103) % 510),
      y = 282 + ((i * 53) % 71)
    box(x + Math.sin(t * 2 + i) * 2, y, 3 + (i % 8), 1, i % 3 ? '#fda9913a' : '#baa6ea42')
  }
  c.restore()
}
function lamp(x: number, y: number, t: number) {
  let flick = (t % 5.3 < 0.1 || (t % 5.3 > 0.19 && t % 5.3 < 0.24)) && x < 380
  box(x - 47, y - 3, 94, 10, N)
  box(x - 42, y, 84, 5, flick ? M : F)
  if (!flick) {
    poly('#d1ffdc0f', x - 42, y + 5, x + 42, y + 5, x + 123, 259, x - 122, 259)
    glow(x, y, 95, '#b1f9ff42')
  }
}
function walls(w: number, t: number, warm = false) {
  gradient(0, 228, warm ? ['#553854', '#b37c72', '#a5726c'] : ['#22263e', '#647884', '#718687'], w)
  box(0, 147, w, 79, warm ? '#684154' : '#324f60')
  box(0, 144, w, 4, warm ? '#daa279' : '#98b5b1')
  for (let y = 30; y < 228; y += 19) {
    box(0, y, w, 1, '#191b372f')
    for (let x = (y % 2) * 32; x < w; x += 64) box(x, y, 1, 19, '#13182c21')
  }
  for (let i = 0; i < w / 2; i++)
    box((i * 113) % w, 32 + ((i * 37) % 190), (i % 8) + 1, 1 + (i % 3), '#1a142324')
  box(0, 0, w, 29, N)
  box(0, 29, w, 5, B)
  box(0, 36, w, 5, N)
  box(0, 37, w, 1, M)
  box(0, 219, w, 10, N)
  gradient(
    229,
    131,
    warm ? ['#704d58', '#bd8a76', '#50334a'] : ['#394762', '#53647a', '#262941'],
    w,
  )
  for (let j = 231; j < 360; j += 22) box(0, j, w, 1, '#1b142937')
  for (let x = -30; x < w + 100; x += 57) {
    poly('#1b142942', x, 229, x + 1, 229, x - 23, 360, x - 25, 360)
  }
  for (let i = 0; i < w / 3; i++)
    box((i * 19) % w, 231 + ((i * 31) % 127), 4 + (i % 18), 1, i % 2 ? '#c3e7ff10' : '#1b103321')
  for (let x = 145; x < w; x += 320) {
    lamp(x, 17, t)
    poly('#c8ffc00d', x - 43, 230, x + 43, 230, x + 60, 346, x - 70, 346)
  }
}
function bars(x: number, y: number, w: number, h: number, step = 15) {
  for (let i = 0; i < w; i += step) {
    box(x + i, y, 5, h, N)
    box(x + i, y, 1, h, L)
  }
  for (let i of [0, h * 0.44, h - 7]) {
    box(x, y + i, w, 7, N)
    box(x, y + i, w, 1, M)
  }
}
function win(x: number, y: number, w: number, h: number) {
  box(x - 6, y - 6, w + 12, h + 12, N)
  box(x, y, w, h, '#ff9977')
  for (let i = 0; i < h; i++) box(x, y + i, w, 1, 'rgba(118,59,159,' + (0.9 - (i / h) * 0.8) + ')')
  for (let i = 0; i < w; i += 11) box(x + i, y + h - 10 - (i % 29), 10, 10 + (i % 29), '#753e69')
  bars(x, y, w, h, 13)
  box(x - 8, y + h + 4, w + 16, 5, L)
  glow(x + w / 2, y + h * 0.54, w * 0.81, '#ff996328')
}
function poster(x: number, y: number, title: string) {
  box(x, y, 58, 69, B)
  box(x + 2, y + 2, 54, 65, '#cabfa4')
  box(x + 4, y + 5, 50, 14, '#ab425b')
  label(title, x + 29, y + 15, 8, '#fff7cf', true)
  for (let i = 0; i < 7; i++) box(x + 8, y + 24 + i * 5, 32 + ((i * 7) % 11), 2, '#6a6364')
  box(x + 15, y + 60, 27, 3, '#9a4756')
}
function gate(x: number, y: number, n: string) {
  box(x, y, 97, 231 - y, N)
  box(x + 5, y + 5, 87, 225 - y, B)
  box(x + 9, y + 9, 79, 218 - y, '#456371')
  box(x + 17, y + 17, 63, 42, N)
  box(x + 20, y + 20, 57, 36, M)
  bars(x + 19, y + 19, 59, 38, 13)
  box(x + 72, y + 84, 10, 4, Y)
  box(x + 26, y + 66, 44, 16, N)
  label(n, x + 48, y + 78, 10, F, true)
}
function bench(x: number, y: number, w: number) {
  for (let dx of [6, w - 11]) box(x + dx, y, 6, 25, N)
  box(x, y - 6, w, 12, '#202637')
  box(x, y - 8, w, 6, '#9c6a52')
  box(x, y - 8, w, 2, '#d19c64')
}
export function cell(t: number, open: number) {
  walls(640, t)
  win(64, 69, 118, 65)
  poster(316, 74, 'AVISO')
  box(393, 48, 8, 182, B)
  box(394, 48, 2, 181, L)
  box(404, 49, 7, 181, N)
  for (let y of [142, 215]) {
    box(38, y - 11, 201, 19, N)
    box(40, y - 14, 198, 12, '#adb39f')
    box(53, y - 19, 41, 9, F)
    box(134, y - 15, 97, 21, '#3a6181')
    box(141, y - 15, 5, 20, L)
  }
  for (let x of [36, 236]) {
    box(x, 103, 8, 150, N)
    box(x, 103, 2, 149, L)
  }
  box(473, 61, 132, 171, N)
  box(482, 71, 114, 158, B)
  box(482, 153, 114, 72, '#25354b')
  c.save()
  c.beginPath()
  c.rect(479, 67, 121, 162)
  c.clip()
  bars(481 + open * 111, 68, 121, 162, 14)
  c.restore()
  box(511, 46, 53, 17, N)
  label('C–14', 537, 59, 11, Y, true)
  box(611, 145, 14, 25, N)
  box(615, 149, 6, 5, open ? T : P)
  poly('#ffb57017', 64, 135, 182, 135, 366, 359, 175, 359)
  for (let j = 0; j < 6; j++)
    poly('#14142d38', 113 + 20 * j, 229, 120 + 20 * j, 229, 235 + j * 20, 360, 225 + j * 20, 360)
  actor('p19_0', 201, 260, 'idle', 3, t * 4)
}
export function hall(t: number) {
  walls(1280, t)
  for (let i = 0; i < 6; i++) {
    let x = i * 158 + 20
    gate(x, 81, 'C–' + (15 + i))
    box(x + 105, 144, 13, 22, N)
    box(x + 109, 149, 6, 3, T)
  }
  box(0, 79, 987, 7, N)
  box(0, 78, 986, 1, L)
  bars(0, 41, 987, 35, 19)
  box(0, 262, 1280, 3, '#d7ab60')
  box(0, 310, 1280, 3, '#d7ab60')
  for (let x = 50; x < 1140; x += 110) poly('#ffd479a6', x, 279, x + 12, 286, x, 293, x + 5, 286)
  bench(300, 226, 122)
  bench(815, 228, 122)
  poster(977, 113, 'SILENCIO')
  actor('p19_0', 352, 249, 'talk', 3, t * 5)
  actor('p19_0', 403, 252, 'look', 1, t * 3)
  actor('p39_0', 590, 248, 'idle', 1, t * 3)
  gate(1112, 78, 'A–01')
  box(1081, 46, 159, 22, N)
  label('ORIENTACIÓN   →', 1160, 61, 12, T, true)
}
export function office(t: number, speaker: string) {
  walls(640, t, true)
  win(378, 59, 200, 110)
  box(38, 74, 103, 157, N)
  for (let i = 0; i < 4; i++) {
    box(43, 78 + i * 37, 92, 34, '#626577')
    box(74, 88 + i * 37, 29, 9, N)
    box(79, 90 + i * 37, 19, 4, '#e7cb91')
  }
  poster(190, 75, 'HAMLET')
  box(264, 78, 66, 51, '#573743')
  box(268, 82, 58, 43, F)
  label('CERTIFICATE', 297, 98, 7, B, true)
  box(277, 106, 40, 1, B)
  for (let j = 0; j < 8; j++) box(374, 62 + j * 13, 208, 3, '#462547bc')
  poly('#ffda7d19', 380, 164, 580, 164, 401, 318, 92, 318)
  actor('p12_0', 404, 248, speaker === 'Stefanie' ? 'talk' : 'note', 1, t * 5, 1.26)
  actor('p1_1', 222, 265, speaker === 'Lucía' ? 'talk' : 'listen', 3, t * 5, 1.26)
  box(258, 213, 130, 62, '#48283a')
  box(262, 221, 122, 49, '#784247')
  box(251, 207, 145, 12, N)
  box(251, 204, 145, 9, '#b67555')
  box(259, 203, 49, 6, F)
  box(263, 204, 24, 1, B)
  box(332, 191, 14, 16, '#486c75')
  box(329, 190, 19, 3, F)
  box(362, 171, 7, 36, N)
  box(339, 171, 28, 4, N)
  poly('#304f4f', 333, 168, 351, 168, 359, 181, 327, 181)
  glow(343, 190, 48, '#ffcc6e8c')
}
export function bills() {
  for (let i = 0; i < 3; i++) {
    box(193 + i * 5, 225 - i * 3, 23, 5, '#447759')
    box(193 + i * 5, 224 - i * 3, 23, 3, '#91eda4')
    box(201 + i * 5, 224 - i * 3, 4, 5, F)
  }
}
export function shop(t: number) {
  walls(640, t, true)
  win(426, 91, 113, 97)
  glassDoor(14, 109, 52, 121, '#728593', 'ENTRADA')
  glassDoor(562, 102, 52, 128, '#546d80', 'SALIDA')
  box(88, 58, 283, 62, '#221e3b')
  box(93, 63, 273, 52, '#6e244d')
  label('PAYDAY  LOAN', 230, 103, 39, '#ffd1a1', true, 'Title')
  for (let i = 0; i < 2; i++) {
    box(98 + i * 173, 134, 80, 50, '#233148')
    label(i ? 'OPEN' : 'CASH', 138 + i * 173, 167, 23, i ? T : P, true, 'Title')
  }
  box(370, 73, 55, 159, '#463440')
  poster(370, 97, 'TARIFAS')
  for (let i = 0; i < 5; i++) box(400, 296 + i * 8, 117, 3, '#976067')
  for (let x of [390, 535]) {
    box(x, 225, 4, 39, '#a9a1a6')
    box(x - 4, 262, 12, 3, '#523f50')
  }
  box(390, 235, 149, 2, '#ba6271')
}
export function counter() {
  box(85, 232, 282, 44, '#482341')
  box(90, 237, 272, 34, '#8d4c50')
  for (let x = 105; x < 355; x += 21) box(x, 241, 3, 26, '#733748')
  box(81, 227, 290, 10, '#4a2b40')
  box(81, 227, 290, 3, '#ffbd83')
  box(110, 205, 44, 22, B)
  box(114, 209, 36, 10, T)
  label('0.00', 145, 217, 8, N, true)
}
export function palm(x: number, y: number, h: number) {
  for (let i = 0; i < h; i++) box(x + Math.sin((i / h) * 2) * 7, y - i, 5, 2, N)
  for (let d of [-1, 1])
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 37 - j * 3; i++)
        box(x + 7 + d * i, y - h - i * 0.7 + j * i * 0.24 + (i * i) / 40, 2, 3 + (i % 4), N)
}
export function car(x: number, y: number, t: number) {
  box(x, y - 24, 128, 24, N)
  box(x + 27, y - 43, 66, 25, '#e0dbce')
  poly('#31324b', x + 15, y - 23, x + 31, y - 41, x + 85, y - 41, x + 104, y - 23)
  box(x + 57, y - 42, 4, 20, F)
  box(x + 29, y - 22, 66, 22, '#e8e0d5')
  label('POLICE', x + 62, y - 7, 12, N, true)
  for (let w of [20, 103]) {
    for (let [size, color] of [
      [11, N],
      [6, L],
      [3, B],
    ] as const) {
      c.fillStyle = color
      c.beginPath()
      c.arc(x + w, y, size, 0, 7)
      c.fill()
    }
  }
  let police = Math.sin(t * 14) > 0 ? '#ff446c' : '#589aff'
  box(x + 47, y - 48, 25, 5, police)
  glow(x + 59, y - 47, 83, police + 'ae')
  box(x, y - 21, 11, 6, Y)
}

function glassDoor(x: number, y: number, w: number, h: number, col: string, sign: string) {
  box(x - 4, y - 5, w + 8, h + 9, N)
  box(x, y, w, h, '#ab9e83')
  box(x + 3, y + 4, w - 6, h - 8, col)
  poly('#e8c3a83c', x + 4, y + 7, x + 15, y + 7, x + w - 4, y + 58, x + w - 4, y + 76)
  box(x + 4, y + h * 0.54, w - 8, 3, '#ada297')
  box(x + w - 12, y + h * 0.58, 4, 16, Y)
  box(x - 4, y + h - 3, w + 8, 5, '#7c7b84')
  box(x - 3, y - 20, w + 6, 14, N)
  label(sign, x + w / 2, y - 10, 8, T, true)
}
function openWindow(x: number, y: number, w: number, h: number) {
  box(x - 5, y - 4, w + 10, h + 8, N)
  gradientAt(x, y, w, h, ['#6a738d', '#f09877', '#ffcf98'])
  for (let i = 0; i < w; i += 17)
    box(x + i, y + h - 18 - ((i * 7) % 29), 13, 18 + ((i * 7) % 29), '#725470')
  poly('#fff2c744', x + 9, y, x + 23, y, x + w - 5, y + h - 12, x + w - 16, y + h - 12)
  box(x + w / 2 - 2, y, 4, h, '#3f3449')
  box(x, y + h * 0.58, w, 3, '#3f3449')
  box(x - 6, y + h, w + 12, 5, '#cdb39f')
}
function gradientAt(x: number, y: number, w: number, h: number, colors: string[]) {
  const g = c.createLinearGradient(0, y, 0, y + h)
  colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col))
  c.fillStyle = g
  c.fillRect(x, y, w, h)
}
function mug(x: number, y: number, t: number, col = '#ebd9a6') {
  box(x - 6, y + 6, 19, 2, '#86504d')
  box(x, y, 9, 7, col)
  box(x + 9, y + 1, 4, 5, col)
  box(x + 10, y + 2, 2, 3, '#825651')
  box(x + 1, y, 7, 1, '#5d3c36')
  for (let i = 0; i < 3; i++) box(x + 4 + Math.sin(t * 2 - i) * 2, y - 4 - i * 3, 2, 2, '#fbe0bc48')
}
function booth(x: number, y: number, t: number) {
  box(x, y - 55, 122, 58, N)
  box(x + 3, y - 53, 116, 47, '#a54e57')
  box(x + 3, y - 53, 116, 4, '#d9876a')
  for (let i = 0; i < 7; i++) box(x + 9 + 16 * i, y - 48, 2, 39, '#773d52')
  box(x + 1, y - 11, 120, 20, '#562e46')
  box(x + 3, y - 11, 116, 8, '#c96567')
  box(x + 13, y + 9, 9, 9, N)
  box(x + 98, y + 9, 9, 9, N)
  box(x + 54, y + 6, 9, 29, '#494450')
  box(x + 31, y + 34, 55, 4, N)
  box(x + 24, y + 1, 72, 9, '#723e3d')
  box(x + 23, y - 3, 74, 7, '#e5bb87')
  mug(x + 39, y - 10, t)
  box(x + 68, y - 5, 13, 3, '#e4d2af')
}
export function cafe(t: number) {
  walls(640, t, true)
  gradientAt(0, 229, 640, 131, ['#9c7970', '#bc9b83', '#69525e'])
  for (let row = 0; row < 9; row++) {
    for (let i = 0; i < 22; i++)
      if ((row + i) % 2) {
        box(i * 30 - (row % 2) * 15, 231 + row * 16, 29, 15, '#624d5b45')
      }
  }
  box(0, 146, 640, 7, '#dfba87')
  box(0, 153, 640, 48, '#60565a')
  for (let x of [27, 191]) openWindow(x, 62, 145, 86)
  box(362, 60, 163, 68, '#2e2237')
  box(366, 64, 155, 60, '#31494c')
  label('CAFÉ DEL SOL', 443, 84, 21, Y, true, 'Title')
  for (let i = 0; i < 3; i++) {
    label(['ESPRESSO', 'TOSTADAS', 'JUGO'][i], 379, 96 + i * 10, 7)
    label(['2.50', '4.00', '3.50'][i], 505, 96 + i * 10, 7, F, true)
  }
  glassDoor(542, 83, 65, 146, '#658187', 'SALIDA')
  booth(36, 213, t)
  booth(191, 213, t + 1)
  // Barra, cafetera y vasos de distinta altura.
  box(342, 194, 174, 53, '#3a2b40')
  box(345, 200, 168, 46, '#a47759')
  for (let i = 0; i < 8; i++) box(350 + i * 21, 202, 2, 43, '#795748')
  box(335, 184, 186, 13, N)
  box(335, 184, 186, 4, '#e3b78c')
  box(389, 154, 47, 30, '#293043')
  box(392, 157, 41, 11, '#acb6b5')
  box(399, 171, 28, 4, '#899797')
  box(402, 175, 6, 8, '#e3ccb0')
  box(417, 175, 6, 8, '#e3ccb0')
  for (let i = 0; i < 4; i++) mug(456 + i * 13, 177, t + i, '#edb779')
  for (let x of [368, 475]) {
    box(x, 239, 6, 27, N)
    box(x - 9, 266, 24, 3, '#32293e')
    box(x - 12, 234, 30, 8, '#693c4b')
    box(x - 12, 233, 30, 3, '#cc786e')
  }
  poly('#ffdb9a16', 27, 151, 340, 151, 526, 356, 139, 356)
  for (let x of [130, 305, 461]) {
    box(x, 32, 2, 25, N)
    poly('#311f37', x - 9, 51, x + 10, 51, x + 19, 67, x - 19, 67)
    box(x - 15, 67, 30, 3, Y)
    glow(x, 68, 52, '#ffe3a938')
  }
}

export function skyline(camera: number, t: number, chase = false) {
  gradient(0, 360, ['#38245c', '#a94e7b', '#ffa17e', '#f6bd8d'])
  const sun = chase ? 478 : 485
  poly(
    '#ffd5a0',
    sun - 28,
    88,
    sun - 18,
    78,
    sun + 18,
    78,
    sun + 28,
    88,
    sun + 28,
    124,
    sun + 18,
    134,
    sun - 18,
    134,
    sun - 28,
    124,
  )
  for (let i = 0; i < 11; i++) {
    const x = ((i * 163 - camera * 0.13 + 960) % 960) - 100
    box(x, 74 + ((i * 29) % 64), 36 + ((i * 17) % 53), 3, '#fbc9a649')
    box(x + 17, 79 + ((i * 29) % 64), 46 + ((i * 13) % 31), 2, '#fbc9a636')
  }
  for (let i = 0; i < 48; i++) {
    const x = i * 38 - r(camera * 0.19) - 70
    const h = 37 + ((i * 47) % 113)
    box(x, 241 - h, 36, h, '#67456c')
    box(x + 3, 244 - h, 29, 4, '#976079')
    for (let j = 8; j < h - 4; j += 12)
      for (let k = 0; k < 3; k++)
        if ((i + j + k) % 4)
          box(x + 5 + k * 9, 241 - h + j, 4, 4, (i + j) % 2 ? '#ffad72' : '#be7b8f')
  }
  for (let i = 0; i < 16; i++) {
    const x = i * 180 - r(camera * 0.43) + 36
    palm(x, 254, 100 + ((i * 53) % 66))
  }
}
function pavement(w: number) {
  box(0, 255, w, 105, '#685d6d')
  box(0, 260, w, 5, '#bea18f')
  box(0, 309, w, 8, '#b5a29c')
  box(0, 317, w, 5, N)
  box(0, 322, w, 38, '#352f46')
  for (let i = 0; i < w; i += 53) {
    box(i, 265, 1, 44, '#473e524c')
    box(i + 8, 329, 25, 2, '#bf926d')
  }
  for (let j of [278, 296]) box(0, j, w, 1, '#a58e8940')
  for (let i = 0; i < w / 2; i++)
    box((i * 137) % w, 263 + ((i * 37) % 45), 2 + (i % 6), 1, '#d3ad951e')
}
function facade(x: number, y: number, w: number, name: string, base: string, trim: string) {
  box(x - 3, y - 6, w + 6, 263 - y, '#261c32')
  box(x, y, w, 255 - y, base)
  box(x, y, w, 5, trim)
  box(x, y + 23, w, 3, '#624659')
  box(x + 10, y + 7, w - 20, 39, '#33263b')
  box(x + 13, y + 10, w - 26, 33, '#73445a')
  label(name, x + w / 2, y + 35, Math.min(28, w / 8), '#ffe5b6', true, 'Title')
  for (let j = y + 51; j < 253; j += 13) box(x, j, w, 1, '#2b23321e')
  for (let i = 0; i < w; i += 21) box(x + i, 248, 2, 6, trim)
}
function awning(x: number, y: number, w: number, color: string) {
  for (let i = 0; i < w; i += 18) {
    poly(
      (i / 18) % 2 ? '#e2b493' : color,
      x + i,
      y,
      x + i + 18,
      y,
      x + i + 23,
      y + 19,
      x + i + 5,
      y + 19,
    )
  }
  box(x + 5, y + 19, w + 3, 4, '#603b4c')
}
function streetLamp(x: number, y: number, t: number) {
  box(x, y - 129, 4, 129, '#463747')
  box(x + 1, y - 130, 33, 3, '#64545e')
  box(x + 23, y - 130, 15, 6, '#eed2a2')
  box(x - 4, y - 5, 12, 5, '#514a56')
  glow(x + 30, y - 125, 35, '#ffc77a35')
}
export function avenue(camera: number, t: number) {
  skyline(camera, t)
  c.save()
  c.translate(-camera, 0)
  pavement(1180)
  facade(30, 96, 346, 'CAFÉ DEL SOL', '#bd8973', '#f0c38c')
  glassDoor(113, 160, 63, 94, '#827c88', 'CAFÉ')
  openWindow(43, 166, 62, 74)
  openWindow(201, 164, 153, 75)
  awning(40, 143, 312, '#b85f68')
  facade(391, 122, 220, 'LAVANDERÍA', '#a0a8a2', '#d6bc9f')
  glassDoor(472, 179, 53, 75, '#687f8c', 'OPEN')
  openWindow(405, 179, 56, 66)
  openWindow(539, 179, 57, 66)
  facade(635, 90, 421, 'PAYDAY LOAN', '#bc9480', '#ffd9a3')
  openWindow(655, 161, 147, 87)
  glassDoor(813, 151, 65, 103, '#536a83', 'OPEN')
  openWindow(898, 161, 138, 87)
  label('CASH', 730, 200, 25, '#ffb0a2', true, 'Title')
  label('LOANS', 967, 199, 25, '#ffe2b3', true, 'Title')
  for (let x of [376, 611, 1103]) streetLamp(x, 259, t)
  for (let x of [390, 602, 1095]) {
    box(x, 248, 17, 15, '#94614f')
    for (let i = 0; i < 14; i++)
      box(x + ((i * 7) % 25) - 4, 222 + ((i * 13) % 24), 5, 7, i % 2 ? '#697d69' : '#86a084')
  }
  c.restore()
}
function roof(x: number, end: number, y: number, color: string) {
  const w = end - x
  box(x, y, w, 360 - y, '#272337')
  gradientAt(x + 2, y + 5, w - 4, 360 - y - 5, [color, '#4d4158'])
  box(x - 2, y, w + 4, 6, '#b9a194')
  box(x, y + 1, w, 1, '#f4c69a')
  for (let i = y + 15; i < 360; i += 12) box(x, i, w, 1, '#2c263e30')
  for (let k = 18; k < w - 48; k += 72) {
    box(x + k, y + 24, 45, 45, '#28253c')
    box(x + k + 3, y + 27, 39, 39, '#9a6277')
    poly('#efb38c36', x + k + 3, y + 27, x + k + 13, y + 27, x + k + 41, y + 53, x + k + 41, y + 63)
    box(x + k + 21, y + 27, 3, 40, '#4d3d56')
    box(x + k + 3, y + 45, 38, 3, '#4d3d56')
    box(x + k - 2, y + 69, 49, 4, '#977a83')
  }
}
function acUnit(x: number, y: number, w: number) {
  box(x - 2, y - 25, w + 4, 27, '#4b4b58')
  box(x, y - 24, w, 22, '#8a8d95')
  box(x, y - 24, w, 2, '#c6b7b0')
  for (let i = 3; i < w - 5; i += 5) box(x + i, y - 20, 2, 16, '#525569')
}
function ladder(x: number, top: number, bottom: number) {
  for (let i = top; i <= bottom; i += 9) box(x, i, 16, 3, '#daab7a')
  for (let dx of [0, 15]) {
    box(x + dx, top - 3, 3, bottom - top + 6, '#a87561')
    box(x + dx, top - 3, 1, bottom - top + 6, Y)
  }
}
export function street(camera: number, t: number) {
  skyline(camera, t, true)
  c.save()
  c.translate(-camera, 0)
  pavement(WORLD)
  // Distrito de comercios, patio de servicio y tejados de alturas distintas.
  for (let i = 0; i < WORLD / 285; i++) {
    const x = i * 285 + 10
    if (x < camera - 280 || x > camera + 645) continue
    box(x, 192 - ((i * 43) % 65), 259, 68 + ((i * 43) % 65), '#7a6079')
    box(x - 3, 190 - ((i * 43) % 65), 265, 5, '#ac8490')
    for (let j = 12; j < 240; j += 46) {
      box(x + j, 211 - ((i * 43) % 65), 30, 34, '#45405a')
      box(x + j + 2, 213 - ((i * 43) % 65), 26, 30, '#a67580')
    }
  }
  box(10, 104, 236, 151, '#b08a7a')
  box(4, 98, 247, 8, '#d3a58e')
  for (let y = 121; y < 254; y += 19) box(10, y, 236, 1, '#6f5b6540')
  box(41, 139, 79, 24, '#563747')
  label('SERVICIO', 80, 155, 13, '#e4be9b', true, 'Title')
  glassDoor(55, 166, 58, 88, '#68737e', 'SALIDA')
  box(162, 167, 70, 61, '#43394e')
  for (let i = 0; i < 6; i++) box(167 + i * 10, 173, 3, 49, '#8b7881')
  box(288, 261, 63, 40, '#3e655f')
  box(284, 254, 72, 9, '#708b78')
  box(299, 277, 40, 3, '#8fa58c')
  for (let [i, b] of ROOFS.entries()) {
    if (b.end < camera || b.start > camera + 645) continue
    roof(b.start, b.end, b.height, ['#9f777f', '#a78d81', '#857f91', '#a78383', '#587186'][i])
    if (i === 3) {
      box(b.start + 123, b.height + 49, 144, 49, N)
      box(b.start + 127, b.height + 53, 136, 41, '#6c3958')
      label('OCEAN   VIEW', b.start + 195, b.height + 82, 24, '#ffbc97', true, 'Title')
      box(b.start + 137, b.height + 87, 114, 2, T)
    }
  }
  for (const l of LINKS) {
    if (l.kind === 'vault') {
      const x = l.start + 23,
        y = l.from
      if (y === GROUND) {
        for (let k of [0, 36]) {
          box(x + k, y - 33, 5, 33, N)
          box(x + k - 4, y - 3, 14, 3, N)
          box(x + k, y - 35, 5, 5, Y)
          glow(x + k, y - 35, 12, '#ff992c99')
        }
      } else {
        acUnit(x, y - 1, 45)
        for (let j = 0; j < 3; j++) box(x + 15, y - 6 - j * 4, 24, 2, '#424058')
      }
      box(x - 4, y - 30, 54, 12, N)
      for (let i = 0; i < 4; i++)
        poly(
          Y,
          x - 2 + i * 12,
          y - 20,
          x + 3 + i * 12,
          y - 28,
          x + 10 + i * 12,
          y - 28,
          x + 5 + i * 12,
          y - 20,
        )
    } else if (l.kind === 'climb') {
      // La escalera ocupa el muro lateral del siguiente edificio.
      box(l.start + 16, l.to, l.end - l.start - 16, l.from - l.to, '#64546a')
      box(l.start + 18, l.to, l.end - l.start - 18, 4, '#d5a58b')
      ladder(l.start - 5, l.to - 2, l.from - 2)
    } else {
      // Escalera de emergencia, con peldaños que siguen el descenso del jugador.
      for (let i = 0; i <= 13; i++) {
        const xx = l.start + i * 10
        const yy = l.from + (l.to - l.from) * (i / 13)
        box(xx, yy, 14, 4, '#c3a598')
        box(xx + 2, yy + 4, 2, 10, '#584a5d')
        if (i % 3 === 0) box(xx, yy - 22, 3, 22, '#b3a1a0')
        if (i < 13) poly('#827785', xx, yy - 24, xx + 11, yy - 15, xx + 11, yy - 12, xx, yy - 21)
      }
    }
  }
  for (const b of ROOFS) {
    if (GAPS.some((g) => g.start === b.end)) {
      box(b.end - 52, b.height - 3, 52, 3, Y)
      for (let k = 0; k < 3; k++) {
        const xx = b.end - 47 + k * 14,
          yy = b.height + 15
        poly('#39273e', xx - 3, yy - 8, xx + 13, yy, xx - 3, yy + 8)
        poly(Y, xx, yy - 5, xx + 10, yy, xx, yy + 5)
      }
    }
    box(b.start, b.height, 16, 2, '#e9c78c')
    box(b.start + 87, b.height - 6, 62, 6, B)
    box(b.start + 169, b.height - 38, 5, 36, '#474158')
    box(b.start + 150, b.height - 34, 42, 2, '#a9838d')
    box(b.start + 156, b.height - 25, 30, 2, '#776a82')
  }
  streetLamp(3045, GROUND, t)
  box(END - 150, 207, 105, 17, '#343149')
  label('AVENIDA   →', END - 97, 219, 10, T, true)
  car(END + 34, GROUND + 4, t)
  car(END + 171, GROUND + 28, t + 0.2)
  actor('p38_0', END + 44, GROUND, 'aim', 1, t * 4)
  c.restore()
}
export function policeLight(camera: number, t: number) {
  const x = END + 93 - camera
  if (x < -180 || x > 820) return
  glow(x, GROUND - 45, 142, Math.sin(t * 12) > 0 ? '#ff386948' : '#448cff48')
}
export function alarm(t: number) {
  if (Math.sin(t * 10) > 0) {
    box(601, 50, 9, 5, '#ff5e72')
    glow(604, 53, 74, '#ff2a644c')
  }
}

// Foco rasante y helicóptero en un segundo plano, sin tapar la ruta.
export function searchlight(player: number, camera: number, t: number) {
  if (player < 400 || player > 3190) return
  c.save()
  c.globalAlpha = Math.min(1, (player - 400) / 300, (3190 - player) / 300)
  const x = r(353 + Math.cos(t * 0.76) * 142),
    y = r(64 + Math.sin(t * 1.7) * 8)
  const focus = player - camera + 80 * Math.sin(t * 2.1)
  poly('#fff5c321', x + 13, y + 7, x + 19, y + 7, focus + 69, 310, focus - 69, 310)
  glow(focus, 204, 81, '#ffefc029')
  c.translate(x, y)
  // Fuselaje, rotor principal, patines y luz de posición.
  for (let k of [-10, 10]) box(k, 7, 2, 6, N)
  box(-19, 12, 41, 2, N)
  poly(N, -53, -8, -15, -4, -8, -10, 10, -10, 20, -4, 25, 3, 22, 8, -13, 8, -19, 2, -53, -4)
  poly(N, -53, -6, -57, -17, -53, -17, -46, -6)
  poly('#514260', -15, -4, -7, -9, 8, -9, 19, -3, -12, -1)
  poly('#fc9c99', 7, -8, 11, -8, 20, -1, 8, -1)
  box(-2, -7, 7, 6, '#96729b')
  box(-3, -15, 3, 6, N)
  const span = 12 + Math.abs(Math.cos(t * 23)) * 32
  box(-span - 2, -15, span * 2, 2, N)
  box(-55, -13, 2, 13, B)
  box(-60, -8, 13, 2, B)
  if (t % 1 < 0.45) {
    box(-56, -17, 3, 2, P)
    glow(-55, -16, 11, '#ff436bbd')
  }
  box(13, 5, 6, 3, '#fffacc')
  glow(16, 6, 18, '#ffffa6b5')
  c.restore()
}
export function dust(x: number, y: number, k: number) {
  for (let i = 0; i < 10; i++)
    box(
      x + (i % 2 ? 1 : -1) * (7 + i * 3 * k),
      y - 2 - (i + 4) * Math.sin(Math.PI * k),
      4 - k * 3,
      2,
      i % 2 ? '#ffdfae99' : '#eddcc5b3',
    )
}
export function routeMeter(x: number, cop: number, pressure: number) {
  const at = (pos: number) => 228 + Math.max(0, (pos - START) / (END - START)) * 184
  box(216, 14, 208, 14, '#130e20cb')
  box(228, 20, 184, 2, '#514860')
  box(228, 20, at(x) - 228, 2, T)
  for (const gap of GAPS) box(at(gap.start), 18, 3, 6, Y)
  box(411, 16, 2, 10, F)
  box(413, 16, 5, 4, F)
  if (cop >= START) box(at(cop) - 2, 18, 5, 6, pressure > 0 ? '#ff3048' : P)
  const px = at(x)
  poly(T, px - 4, 21, px, 16, px + 4, 21, px, 26)
}

export function portrait(key: string, x: number, y: number, size: number) {
  c.drawImage(images[key + 'face'], x, y, size, size)
}

// Encuentro frente al motel. El mismo atlas que usa el prólogo jugable.
export function meeting(t: number) {
  pier(t)
  coupe()
  menuActors(t)
}
export function pier(t: number) {
  skyline(65 + Math.sin(t * 0.14) * 28, t)
  box(0, 0, 640, 258, '#22155058')
  // Luces de los apartamentos y el muelle.
  for (let i = 0; i < 78; i++) {
    const x = (i * 73 + 7) % 640
    const y = 8 + ((i * 31) % 71)
    box(x, y, 1 + (i % 2), 1, Math.sin(t + i) > 0.4 ? '#ffe6d7' : '#91689c')
  }
  box(0, 217, 640, 66, '#282340')
  for (let j = 0; j < 180; j++) {
    const x = (j * 53 + Math.floor(t * 4)) % 640
    box(
      x,
      219 + ((j * 29) % 54),
      3 + (j % 11),
      1,
      ['#71436a', '#e989745c', '#68e3ee69', '#4c416c'][j % 4],
    )
  }
  palm(342, 247, 178)
  palm(605, 256, 198)
  palm(38, 250, 149)
  // Neón del motel.
  box(553, 82, 8, 162, N)
  box(554, 82, 2, 160, '#815073')
  box(517, 62, 78, 47, N)
  box(519, 64, 74, 43, '#ed6093')
  box(521, 66, 70, 39, '#411e46')
  label('MOTEL', 556, 87, 21, '#ffb5b3', true, 'Title')
  label('VACANCY', 556, 99, 8, Math.sin(t * 1.7) > 0.97 ? '#4e485b' : T, true)
  glow(556, 84, 69, '#fb467e52')
  box(0, 244, 640, 5, N)
  for (let i = 0; i < 18; i++) box(i * 40, 245, 4, 29, N)
  gradient(268, 92, ['#4b304c', '#241934', '#130f22'])
  for (let i = 0; i < 190; i++)
    box((i * 103) % 640, 268 + ((i * 43) % 92), 3 + (i % 17), 1, i % 2 ? '#f97f9630' : '#91a6ed26')
}
export function coupe() {
  // Coupé, cristales con reflejos y llantas.
  const paint = '#9f3055'
  box(314, 281, 322, 9, '#0f0b1c')
  poly(
    N,
    297,
    267,
    302,
    230,
    361,
    219,
    406,
    177,
    508,
    177,
    572,
    209,
    623,
    221,
    635,
    258,
    613,
    272,
    306,
    272,
  )
  poly(
    paint,
    300,
    260,
    305,
    232,
    368,
    221,
    409,
    180,
    509,
    180,
    572,
    211,
    622,
    223,
    631,
    255,
    608,
    265,
    310,
    265,
  )
  poly('#27213e', 375, 219, 413, 184, 506, 184, 562, 211)
  poly('#5f4466', 387, 214, 416, 187, 458, 187, 446, 214)
  poly('#83516d', 468, 187, 500, 187, 529, 205, 459, 211)
  poly('#a06a86', 422, 187, 433, 187, 415, 214, 404, 214)
  box(462, 184, 4, 32, N)
  box(410, 179, 98, 3, '#ffa18c')
  box(347, 231, 277, 2, '#ec786e')
  box(306, 247, 320, 11, '#642346')
  box(308, 259, 310, 4, '#422440')
  box(309, 230, 35, 5, '#fff1bf')
  box(598, 229, 27, 6, '#ff6d72')
  box(500, 225, 17, 3, '#fcc4a5')
  for (const x of [361, 571]) {
    for (const [radius, color] of [
      [27, '#110e20'],
      [17, '#534463'],
      [14, '#a78794'],
      [11, '#332940'],
      [4, '#8c6a85'],
    ] as const) {
      c.fillStyle = color
      c.beginPath()
      c.arc(x, 264, radius, 0, 7)
      c.fill()
    }
  }
  glow(319, 235, 68, '#ffc58978')
  glow(619, 232, 53, '#ff326580')
}
function menuActors(t: number) {
  const beat = t % 12
  actor(
    'p0_0',
    419,
    304,
    beat < 3 ? 'use' : beat < 5 ? 'look' : beat < 8 ? 'talk' : 'listen',
    beat < 3 ? 2 : 3,
    t * 5,
    2,
  )
  actor(
    'p1_0',
    516,
    308,
    beat < 4 ? 'look' : beat < 8 ? 'listen' : beat < 10 ? 'point' : 'talk',
    1,
    t * 5,
    2,
  )
  // Luces de una patrulla que pasa fuera de campo.
  const sweep = (t * 145) % 1760
  glow(sweep - 220, 215, 248, Math.sin(t * 12) > 0 ? '#576eff55' : '#ff265548')
}

// Plano desde el parabrisas. Las luces del tráfico cruzan los asientos.
export function cabin(t: number, speaker: string) {
  skyline(205, t)
  box(0, 0, 640, 360, '#130d30af')
  for (let i = 0; i < 16; i++) {
    const x = ((i * 127 + Math.floor(t * 48)) % 760) - 60
    const col = i % 2 ? '#ffac75' : '#5ef9ce'
    glow(x, 186, 38, col + '66')
    box(x, 185, 10, 3, col)
  }
  poly('#181329', 0, 0, 640, 0, 640, 360, 552, 284, 510, 64, 130, 64, 88, 284, 0, 360)
  box(0, 225, 640, 100, N)
  for (const x of [181, 459]) {
    box(x - 61, 105, 122, 181, '#181328')
    box(x - 57, 101, 114, 86, '#522e48')
    box(x - 53, 106, 106, 82, '#2b2036')
    box(x - 59, 186, 118, 8, '#74405b')
    box(x - 67, 195, 134, 108, '#452741')
    for (let i = 0; i < 6; i++) box(x - 50 + i * 18, 198, 2, 90, '#24182e')
  }
  const duck =
    t < 124 ? Math.min(1, Math.max(0, (t - 118) * 1.4)) : Math.max(0, 1 - (t - 124) * 1.25)
  actor(
    'jc',
    204,
    408 + duck * 110,
    t < 117 ? 'point' : t < 123 ? 'sneak' : speaker === 'Jason' ? 'talk' : 'listen',
    t < 122 || (t > 141 && t < 145) ? 0 : 3,
    t * 5,
    4,
  )
  actor(
    'lc',
    432,
    399 + duck * 100,
    t < 117 ? 'grab' : t < 123 ? 'sneak' : speaker === 'Lucía' ? 'talk' : 'listen',
    t < 123 || t > 157.8 ? 0 : 1,
    t * 5,
    4,
  )
  // Espejo y volante.
  box(314, 45, 12, 27, N)
  box(267, 63, 106, 24, N)
  box(273, 68, 94, 12, '#67405c')
  box(281, 69, 32, 2, '#d57979')
  for (const [width, col] of [
    [22, N],
    [11, '#63344a'],
    [8, '#332139'],
  ] as const) {
    c.beginPath()
    c.arc(443, 316, 76, Math.PI, 2 * Math.PI)
    c.strokeStyle = col
    c.lineWidth = width
    c.stroke()
  }
  poly('#180f21', 0, 268, 160, 277, 228, 289, 354, 285, 395, 269, 640, 268, 640, 360, 0, 360)
  poly('#2b1a36', 0, 272, 162, 282, 225, 295, 356, 289, 398, 274, 640, 272, 640, 360, 0, 360)
  box(0, 0, 640, 300, '#53153129')
  if (t >= 118 && t < 124) {
    const light = 100 + (t - 118) * 83
    glow(light, 143, 247, Math.sin(t * 14) > 0 ? '#3555ffaf' : '#ff274b8c')
    box(light - 36, 183, 33, 4, '#ff396a')
    box(light, 183, 33, 4, '#5788ff')
  }
  const x = ((t * 195) % 1200) - 220
  glow(x, 155, 259, '#fe527660')
  glow(620 - x, 259, 190, '#4c4fe744')
  poly('#ffe5d610', 30, 14, 84, 14, 229, 290, 178, 285)
}

// Amanecer y pista de baile entre las tarjetas de créditos.
export function morning(t: number) {
  const seconds = t - 163
  gradient(0, 190, ['#793e69', '#ff885d', '#ffe098'])
  glow(412, 134, 155, '#fff7abaf')
  for (let i = -43; i <= 43; i += 2) {
    const width = Math.round(Math.sqrt(1849 - i * i))
    box(412 - width, 136 + i, 2 * width, 2, '#fff8ca')
  }
  gradient(179, 181, ['#ca6362', '#fa9966', '#532c51'])
  for (let i = 0; i < 560; i++) {
    const x = ((i * 63 + Math.floor(t * (5 + (i % 8)))) % 680) - 40
    const y = 180 + ((i * 103) % 143)
    const sun = Math.abs(x - 405) < (y - 95) * 0.44
    box(x, y, 3 + (i % 29), 1 + (i % 2), sun ? '#fff495a8' : '#883c5a6e')
  }
  for (const x of [21, 68, 121, 582, 624]) palm(x, 196, 68 + (x % 85))
  for (const x of [145, 167, 469, 485, 513]) {
    box(x, 161 + (x % 7), 8, 10, N)
    box(x - 2, 171 + (x % 7), 12, 19, N)
    box(x, 181 + (x % 7), 4, 20, N)
    box(x + 6, 181 + (x % 7), 4, 20, N)
  }
  glow(426, 156, 200, '#ffad4dac')
  for (const [key, x] of [
    ['p0_0', 263],
    ['p1_0', 361],
  ] as const) {
    actor(key, x, 311 - seconds * 7, 'walk', 2, t * 6, 2.48 - seconds * 0.09)
  }
  box(0, 20, 640, 320, '#a63e4824')
  glow(401, 172, 113, '#ffd55770')
}
export function club(t: number) {
  gradient(0, 360, ['#270e39', '#75234b', '#21102e'])
  for (let x = 0; x < 640; x += 16) {
    let h = 20 + Math.sin(x * 0.11 + t * 7) * 16 + Math.cos(x * 0.06 - t * 8) * 22
    box(x, 193 - h, 11, h + 20, x % 32 ? P : T)
  }
  label('VICE', 320, 115, 90, '#ff87ad', true, 'Title')
  for (let i = 0; i < 20; i++) {
    const x = i * 34 - 5
    const y = 151 + Math.sin(t * 4 + i) * 9
    box(x - 14, y, 28, 38, '#23142e')
    box(x - 19, y + 34, 38, 100, '#23142e')
  }
  for (const x of [59, 535]) {
    const dx = Math.sin(t * 3 + x) * 198
    poly('#ff82da49', x, 20, x + 14, 20, x + dx + 106, 340, x + dx - 90, 340)
  }
  actor('p0_0', t > 200 ? 156 : 232, 349, 'dance', 3, t * 9, 3.3)
  actor('p1_0', t > 200 ? 484 : 410, 345, 'dance', 1, t * 9, 3.3)
  box(0, 20, 640, 320, '#6e15404c')
  glow(265 + Math.sin(t * 4) * 206, 212, 245, '#27bfff8c')
  glow(442, 140, 198, '#ff307ac9')
}
export function apartment(t: number, speaker: string) {
  walls(640, t, true)
  // Persiana de la cocina y luz de la televisión.
  box(22, 50, 182, 134, N)
  gradientAt(29, 58, 168, 116, ['#664574', '#fc8c77'])
  for (let i = 0; i < 14; i++) box(26, 56 + i * 9, 173, 6, '#322238')
  box(36, 52, 2, 129, '#dba382')
  box(190, 52, 2, 129, '#dba382')
  box(280, 46, 145, 91, N)
  gradientAt(287, 53, 131, 76, ['#70447a', '#f99b70'])
  palm(307, 129, 46)
  box(287, 118, 131, 11, '#32253c')
  box(542, 90, 5, 155, N)
  poly('#ffbd6b', 519, 65, 570, 65, 584, 109, 504, 109)
  glow(542, 96, 148, '#ffae58af')
  box(0, 228, 640, 132, '#392137')
  box(82, 155, 426, 122, N)
  for (let x = 86; x < 500; x += 140) {
    box(x, 159, 137, 84, '#884054')
    box(x, 160, 137, 4, '#be6a60')
    box(x, 221, 137, 21, '#682942')
    box(x + 3, 225, 131, 4, '#985163')
  }
  box(67, 208, 42, 62, '#5c2840')
  box(484, 208, 42, 62, '#5c2840')
  const leaving = t > 202.62
  const lx =
    t < 195
      ? Math.max(390, 598 - (t - 191) * 65)
      : t < 202.62
        ? 390
        : 390 + Math.min(104, (t - 202.62) * 61) + Math.min(70, Math.max(0, t - 220.12) * 32)
  const rising = t >= 222
  actor(
    'jh',
    222 + Math.max(0, t - 223) * 56,
    rising ? 285 : t >= 196 && speaker !== 'Jason' ? 288 : 318,
    rising
      ? t > 223
        ? 'walk'
        : 'rise'
      : t < 196
        ? 'drink'
        : speaker === 'Jason'
          ? t > 216
            ? 'point'
            : 'talk'
          : 'sit',
    3,
    rising && t < 223 ? (t - 222) * 7 : !rising && speaker !== 'Jason' && t >= 196 ? 6 : t * 6,
    2.8,
  )
  const walking = t < 194.2 || (t > 220.12 && t < 222.3) || (t >= 202.62 && t < 204.35)
  const action = walking
    ? 'walk'
    : t < 195
      ? 'sit'
      : t >= 201.9 && t <= 202.62
        ? 'rise'
        : speaker === 'Lucía'
          ? 'talk'
          : 'listen'
  actor(
    'lh',
    lx,
    leaving || walking || action === 'sit' || action === 'rise' ? 288 : 318,
    action,
    (t >= 220.12 && t < 222.3) || (t >= 202.62 && t < 204.35) ? 3 : 1,
    action === 'sit' ? Math.min(7, (t - 194.2) * 10) : action === 'rise' ? (t - 201.9) * 10 : t * 7,
    2.7,
  )
  box(84, 272, 468, 28, N)
  box(84, 272, 468, 6, '#864554')
  box(172, 247, 16, 25, '#b03251')
  box(172, 247, 16, 3, '#fff7cc')
  box(172, 256, 16, 6, '#ffe199')
  mug(375, 264, t)
  box(0, 14, 640, 286, '#1e134747')
  glow(80, 260, 210, Math.sin(t * 15) > 0.4 ? '#65aafe66' : '#5c90ed46')
  glow(551, 107, 161, '#ffa04550')
}

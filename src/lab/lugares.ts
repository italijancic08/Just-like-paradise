import { actor, box as b, label as l, poly as p, gradient, glow } from '../arte'
import { palm } from '../costa'
import {
  type C,
  local,
  disc,
  line,
  rnd,
  limit,
  gold,
  ice,
  ink,
  mint,
  pink,
  weather,
} from '../pesca/taller'

const cream = '#ffe6b2',
  timber = '#874645',
  coal = '#19152c',
  brass = '#d88b3b'
function frame(
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  edge: string = coal,
  d = 3,
) {
  b(x, y, w, h, edge)
  b(x + d, y + d, w - 2 * d, h - 2 * d, base)
}
function moon(c: C, x: number, y: number, r: number, bg: string) {
  disc(c, x, y, r, cream)
  disc(c, x + r * 0.37, y - r * 0.25, r * 0.86, bg)
  for (const [u, v] of [
    [0.32, 0.11],
    [0.85, -0.68],
    [-0.72, -0.94],
  ]) {
    b(x + r * u - 3, y + r * v, 7, 1, cream)
    b(x + r * u, y + r * v - 3, 1, 7, cream)
  }
}
function plant(c: C, x: number, y: number, z = 1) {
  local(c, x, y, z)
  for (let i = -4; i <= 4; i++) {
    const u = i * 7,
      v = -76 + Math.abs(i) * 8
    p(['#145356', '#31805e', '#5eaa6b'][Math.abs(i) % 3], 0, -17, u - 6, v + 5, u, v, u + 6, v + 11)
    line(c, 0, -17, u, v + 7, 1, '#b4db7a')
  }
  p('#67373c', -16, -24, 16, -24, 12, 0, -12, 0)
  b(-12, -23, 18, 20, '#c46643')
  b(-18, -26, 36, 6, '#ef9862')
  c.restore()
}
function panel(x: number, y: number, open = false) {
  frame(x - 2, y - 2, 20, 28, '#677685', '#162334')
  b(x + 2, y + 2, 12, 5, open ? mint : '#fc6564')
  for (let i = 0; i < 12; i++) b(x + 3 + (i % 3) * 4, y + 9 + Math.floor(i / 3) * 3, 3, 2, ice)
  glow(x + 7, y + 4, 11, open ? '#5dffae81' : '#ff4f4077')
}
function tiles(c: C, y: number, base: string, shade: string) {
  gradient(y, 360 - y, [shade, base, shade])
  for (let i = -9; i <= 9; i++) line(c, 320 + i * 48, y, 320 + i * 86, 360, 1, '#06072444')
  for (const v of [0, 15, 35, 61, 94, 135]) b(0, y + v, 640, 2, '#110f2844')
  for (let j = 0; j < 260; j++)
    b(
      640 * rnd(j),
      y + rnd(j + 105) * (360 - y),
      2 + 6 * rnd(j + 4),
      1,
      j % 3 ? '#ffffff14' : '#110f2830',
    )
}
function light(c: C, x: number, y: number, col: string) {
  b(x - 1, 0, 3, y, ink)
  p(coal, x - 10, y, x + 10, y, x + 21, y + 14, x - 21, y + 14)
  b(x - 17, y + 14, 34, 3, col)
  p(col + '12', x - 15, y + 17, x + 15, y + 17, x + 85, 236, x - 85, 236)
  glow(x, y + 18, 68, col + '72')
}
function sea(c: C, t: number) {
  weather(c, t, 157)
  b(0, 157, 640, 72, '#31869a')
  for (let i = 0; i < 100; i++)
    b((rnd(i) * 640 + t * 8) % 640, 159 + rnd(i + 2) * 67, 16, 2, '#9ee6d579')
  for (let i = 0; i < 16; i++) palm(i * 44, 160, 32 + rnd(i) * 31, i)
  for (let x = 0; x < 640; x += 40) b(x, 198, 6, 36, '#544455')
  b(0, 202, 640, 4, '#956557')
  tiles(c, 230, '#d1a083', '#835e65')
}
export function facade(c: C, t: number, open: boolean) {
  sea(c, t)
  palm(22, 225, 171, 2.9)
  palm(622, 232, 189, 4.2)
  b(69, 47, 502, 186, '#65334c')
  for (let i = 0; i < 20; i++) {
    b(76, 51 + i * 9, 487, 8, '#d78770')
    b(76, 51 + i * 9, 487, 2, '#ffa975')
  }
  for (const x of [95, 397]) {
    frame(x, 104, 148, 117, '#223550', cream, 6)
    for (let i = 0; i < 7; i++) {
      const u = x + 14 + i * 19,
        v = 140 + 6 * Math.sin(i * 3)
      b(u, v - 15, 1, 20, '#e69f75')
      p(i % 2 ? '#9b6692' : '#48998c', u - 7, v, u + 6, v, u + 8, 200, u - 8, 200)
      b(u - 3, v, 6, 4, cream)
    }
    b(x + 6, 110, 136, 104, '#22345174')
    p('#b4fafa30', x + 6, 114, x + 82, 114, x + 28, 215, x + 6, 215)
    b(x + 71, 109, 5, 106, cream)
    b(x - 4, 215, 156, 7, timber)
  }
  frame(253, 99, 134, 134, coal, '#874445', 5)
  for (const x of [259, 321]) {
    frame(x, 104, 60, 125, '#1f3446', '#fabc43', 6)
    p('#87adc74a', x + 6, 112, x + 54, 112, x + 6, 194)
    b(x + 4, 202, 50, 21, '#ef923d')
    b(x === 259 ? 307 : 329, 167, 4, 19, cream)
  }
  frame(272, 143, 38, 15, open ? '#1f7261' : '#913e56', ice, 1)
  l(open ? 'OPEN' : 'CLOSED', 291, 154, 8, ice, true)
  for (let i = 0; i < 26; i++) {
    const x = 60 + i * 20
    b(x, 80, 20, 24, i % 2 ? '#468478' : '#ffdb94')
    b(x, 103, 20, 9, i % 2 ? '#225961' : '#bb7355')
    b(x, 112, 20, 7, '#371e3855')
  }
  frame(55, 30, 530, 56, '#452549', timber, 4)
  frame(61, 35, 518, 45, '#452549', gold, 1)
  moon(c, 104, 58, 16, '#452549')
  moon(c, 537, 58, 16, '#452549')
  l('M O O N S T O N E', 320, 62, 25, cream, true, 'Title')
  l('B O U T I Q U E     •     K E Y    L E N T O', 320, 75, 8, '#ffb899', true)
  b(57, 29, 525, 4, cream)
  for (const x of [70, 559]) {
    b(x, 105, 10, 132, cream)
    b(x, 111, 10, 18, '#b9765c')
    plant(c, x + 5, 243, 1.23)
  }
  b(248, 231, 144, 6, '#efbf87')
  b(239, 237, 162, 7, '#98635e')
  frame(409, 182, 48, 61, '#1b3d46', '#d28b51', 4)
  l('GIFTS', 433, 200, 11, cream, true, 'Title')
  moon(c, 433, 216, 8, '#1b3d46')
  l('2 × 1', 433, 235, 9, ice, true)
  plant(c, 211, 241, 0.8)
  p('#2a173843', 70, 244, 572, 244, 634, 282, 114, 282)
  glow(100, 67, 124, '#ffb85a30')
}
function shelf(x: number, y: number, w: number, lab = false) {
  frame(x, y, w, 110, lab ? '#102636' : '#4b2d45', lab ? '#435569' : timber, 5)
  for (let j = 0; j < 3; j++) {
    let v = y + 34 + j * 35
    for (let i = 0; i < (w - 15) / 14; i++) {
      const u = x + 8 + i * 14,
        seed = i + j * 24 + x,
        h = 9 + rnd(seed) * 13
      const col = (
        lab
          ? ['#388895', '#795368', '#618090', '#66b7b8']
          : ['#ce655b', '#c49062', '#c46191', '#56998d']
      )[seed % 4]
      b(u + 3, v - h - 5, 4, 6, cream)
      b(u, v - h, 10, h, col)
      b(u + 1, v - h, 2, h, '#ffffff45')
      b(u + 1, v - 8, 8, 5, lab ? '#b7d8d8' : cream)
    }
    b(x + 3, v, w - 6, 4, lab ? '#7f8997' : '#e4986d')
  }
}
function door(x: number, sign: string) {
  frame(x, 90, 82, 144, '#222035', '#99585b', 7)
  b(x + 8, 105, 66, 118, '#54374a')
  b(x + 11, 108, 60, 111, '#37243f')
  b(x + 60, 166, 5, 13, gold)
  frame(x - 1, 69, 84, 18, ink, brass, 2)
  l(sign, x + 41, 82, 9, cream, true)
}
export function boutique(c: C, t: number) {
  gradient(0, 232, ['#291a38', '#955267', '#d49269'])
  tiles(c, 228, '#bd7861', '#744553')
  for (let i = 0; i < 42; i++) b(i * 16, 0, 2, 228, '#35152c22')
  for (let i = 0; i < 8; i++) b(0, 234 + i * 17, 640, 2, '#2a1a3544')
  b(0, 12, 640, 16, coal)
  door(24, 'SALIDA')
  door(536, 'PRIVADO')
  shelf(362, 78, 149)
  // Estante de camisas y souvenirs.
  b(128, 108, 104, 5, ink)
  for (let i = 0; i < 8; i++) {
    let x = 136 + i * 12
    line(c, x, 112, x, 126, 2, cream)
    p(
      ['#318e92', '#d35877', '#f5ab68', '#61336a'][i % 4],
      x - 10,
      127,
      x + 8,
      127,
      x + 17,
      141,
      x + 9,
      145,
      x + 9,
      183,
      x - 9,
      183,
      x - 9,
      146,
      x - 16,
      143,
    )
    b(x - 9, 131, 2, 52, '#37263c88')
    b(x - 4, 128, 8, 4, cream)
  }
  plant(c, 151, 230, 1.04)
  frame(246, 56, 106, 120, '#432446', '#ebb574', 4)
  moon(c, 300, 105, 28, '#432446')
  l('MOONSTONE', 299, 156, 15, cream, true, 'Title')
  for (const x of [182, 419]) light(c, x, 45, '#ffd592')
  frame(192, 256, 286, 58, '#863151', '#db8d66', 4)
  for (let i = 0; i < 11; i++) {
    const x = 210 + i * 25
    p(i % 2 ? '#c96169' : '#e3a477', x, 265, x + 11, 284, x, 304, x - 11, 284)
    b(x - 2, 280, 5, 8, '#733453')
  }
  for (let i = 0; i < 24; i++) {
    let x = 15 + 26 * i,
      y = 29 + Math.sin(x / 52) * 6
    line(c, x, y, x + 26, 29 + Math.sin((x + 26) / 52) * 6, 1, coal)
    disc(c, x, y + 2, 2, cream)
    glow(x, y + 4, 10, '#ffbe6f85')
  }
}
export function counter(c: C) {
  frame(332, 188, 163, 58, '#733944', coal)
  for (let i = 0; i < 15; i++) b(336 + i * 10.4, 195, 8, 46, '#9c5450')
  b(327, 185, 173, 10, '#d57958')
  b(327, 184, 173, 3, cream)
  frame(385, 156, 38, 25, '#414052', ink)
  b(389, 161, 30, 11, '#76a69d')
  b(381, 181, 46, 4, '#ebaa79')
  frame(421, 202, 60, 31, '#3b2441', brass, 2)
  moon(c, 450, 217, 10, '#3b2441')
  plant(c, 477, 184, 0.5)
}
export function lounge(c: C, t: number) {
  gradient(0, 230, ['#183242', '#357667', '#21514f'])
  tiles(c, 230, '#935550', '#4e3949')
  b(0, 34, 640, 9, '#152533')
  door(28, 'TIENDA')
  frame(159, 66, 94, 75, '#548795', timber, 6)
  disc(c, 208, 102, 18, '#ffbf78')
  p('#326156', 165, 121, 190, 93, 221, 122, 244, 99, 246, 135, 165, 135)
  frame(133, 164, 215, 65, '#874755')
  for (let i = 0; i < 3; i++) frame(142 + i * 66, 167, 64, 41, '#bb6955', '#813749')
  frame(131, 205, 220, 27, '#b0594a', '#5f3844')
  b(133, 207, 215, 7, '#e88a67')
  plant(c, 378, 228, 1.5)
  frame(456, 70, 107, 164, '#162937', '#5b7c7b', 7)
  for (let j = 0; j < 9; j++) b(461 + j * 12, 76, 4, 150, '#709090')
  for (const v of [86, 151, 216]) b(459, v, 100, 4, '#5b7c7b')
  panel(426, 149)
  light(c, 508, 35, '#92e9db')
  b(184, 198, 38, 11, cream)
  for (let i = 0; i < 4; i++) b(188 + i * 7, 200, 3, 6, ink)
  glow(201, 199, 23, '#fec36b74')
}
export const packs = [94, 225, 382, 548]
export const safeX = 304
export function lab(c: C, t: number, mask: number, looted: boolean, focus: boolean) {
  gradient(0, 240, ['#100e24', '#253855', '#28566a'])
  for (let x = 0; x < 640; x += 36) b(x, 0, 2, 235, '#111f3680')
  for (let y = 0; y < 225; y += 22) b(0, y, 640, 2, '#111f3680')
  tiles(c, 231, '#33536c', '#1b1e35')
  for (let j = 0; j < 3; j++) {
    b(0, 30 + j * 10, 640, 7, '#465467')
    b(0, 31 + j * 10, 640, 2, '#798ca0')
    b(100 + j * 120, 30 + j * 10, 8, 114, '#556579')
  }
  for (const x of [15, 163, 340, 487]) shelf(x, 70, 125, true)
  frame(257, 77, 73, 154, '#142032', '#516d78')
  for (let i = 0; i < 4; i++) b(260, 105 + i * 32, 67, 5, '#728d98')
  frame(275, 141, 43, 28, looted ? '#161e38' : '#9b6952', '#af8368')
  b(292, 150, 7, 9, looted ? ink : gold)
  if (!looted) glow(295, 151, 26, '#ffae4869')
  for (const x of [16, 338]) {
    frame(x, 183, 270, 50, '#2d4254')
    for (let i = 0; i < 4; i++) {
      frame(x + 5 + i * 65, 189, 62, 40, '#3e5870', '#1b3045', 2)
      b(x + 26 + i * 65, 194, 20, 3, '#8badac')
    }
    b(x - 4, 179, 278, 8, '#769aa0')
    b(x - 4, 179, 278, 3, '#b0e4dc')
  }
  for (const x of [155, 456]) {
    b(x - 5, 132, 10, 33, '#b0e5ed')
    p('#80acb5', x - 6, 154, x + 6, 154, x + 18, 177, x - 18, 177)
    p('#55ccc4', x - 9, 162, x + 9, 162, x + 15, 175, x - 15, 175)
    b(x - 5, 136, 2, 21, ice)
    for (let i = 0; i < 5; i++) b(x - 3 + i * 2, 165 - ((t * 13 + i * 4) % 15), 2, 2, ice)
  }
  for (const x of [96, 392, 550]) light(c, x, 49, x === 392 ? '#ff454b' : '#56ebff')
  glow(387, 152, 130, '#ff363856')
  if (focus) b(0, 0, 640, 360, '#081327a6')
  packs.forEach((x, i) => {
    if (mask & (1 << i)) return
    glow(x, 168, focus ? 52 : 29, '#ffdf7780')
    frame(x - 15, 163, 30, 16, '#edd6bf', focus ? gold : '#614568', 2)
    b(x - 6, 164, 11, 14, '#c95078')
    b(x - 12, 165, 24, 3, ice)
    b(x - 14, 175, 28, 3, '#80506666')
    if (focus) l('ÁCIDO', x, 149, 10, gold, true)
  })
  frame(15, 304, 98, 24, '#1a1e36', '#577b8f', 2)
  l('↓   SALIDA', 64, 321, 11, ice, true)
}
export function warehouse(c: C, t: number, opening = 0, unlocked = false) {
  sea(c, t)
  palm(39, 232, 187, 2.47)
  b(102, 22, 538, 211, '#28507b')
  for (let i = 0; i < 53; i++) {
    b(105 + i * 10, 26, 7, 201, '#3676a0')
    b(106 + i * 10, 26, 2, 202, '#518faf')
  }
  b(93, 22, 547, 14, '#182f4d')
  b(95, 20, 545, 4, '#aacbcd')
  b(102, 211, 538, 21, '#224268')
  // Mural del muelle.
  disc(c, 232, 127, 65, '#1c4574')
  disc(c, 232, 127, 59, '#e6915c')
  for (let i = 0; i < 6; i++) b(172, 133 + i * 8, 119, 5, '#28547b')
  p(
    '#103c59',
    118,
    106,
    159,
    133,
    189,
    103,
    242,
    92,
    291,
    110,
    359,
    87,
    289,
    121,
    256,
    145,
    191,
    149,
    154,
    141,
    124,
    162,
    137,
    132,
  )
  p('#54c6c1', 159, 131, 204, 104, 245, 99, 293, 114, 232, 130, 181, 137)
  p(cream, 165, 136, 234, 127, 290, 114, 249, 137, 194, 142)
  p('#163654', 185, 111, 179, 76, 242, 96)
  disc(c, 261, 111, 4, ink)
  disc(c, 262, 110, 2, ice)
  l('K E Y   L E N T O', 230, 197, 13, cream, true, 'Title')
  frame(421, 76, 99, 160, '#82969d', '#20344b', 6)
  const gap = Math.round(66 * opening)
  b(430, 83, 81, 146, '#131c35')
  b(430, 207, 81, 22, '#3b3952')
  b(430, 225, 81, 4, '#4d546a')
  frame(430 + gap, 83, 81 - gap, 146, '#c5cbc5', '#e5e5cb', 4)
  b(434 + gap, 162, 14 - 7 * opening, 5, ink)
  panel(392, 149, unlocked)
  frame(535, 121, 65, 37, ice, '#9d2738', 2)
  b(538, 123, 60, 16, '#be2e39')
  l('WARNING', 568, 135, 11, ice, true, 'Title')
  l('KEEP OUT', 568, 151, 9, ink, true)
  for (let x of [369, 548]) {
    b(x, 196, 11, 42, '#f3a342')
    b(x, 202, 11, 6, ink)
  }
  light(c, 466, 44, '#ffeba5')
}
export function storage(c: C, t: number, lid: number) {
  gradient(0, 232, ['#111427', '#38445b', '#465674'])
  tiles(c, 230, '#525369', '#23273d')
  for (let i = 0; i < 17; i++) b(i * 40, 0, 4, 231, '#08132c55')
  for (const x of [21, 137]) shelf(x, 80, 115, true)
  for (let i = 0; i < 4; i++)
    frame(36 + i * 51, 180 - (i % 2) * 14, 51, 52 + (i % 2) * 14, '#866049', '#493845')
  b(260, 148, 92, 84, coal)
  for (let i = 0; i < 5; i++) {
    b(263, 151 + i * 15, 86, 13, '#c94444')
    b(266, 152 + i * 15, 80, 3, '#f48961')
    b(295, 154 + i * 15, 23, 3, ice)
  }
  frame(478, 80, 145, 87, '#784132')
  for (let j = 0; j < 11; j++) {
    b(489 + j * 12, 91, 3, 28 + rnd(j) * 27, '#c1b4a2')
    b(487 + j * 12, 90, 7, 11, j % 2 ? ink : '#c3423b')
  }
  b(470, 165, 165, 9, timber)
  b(475, 172, 8, 59, coal)
  b(620, 172, 8, 59, coal)
  line(c, 502, 163, 497, 131, 5, ink)
  line(c, 497, 131, 461, 111, 5, ink)
  light(c, 456, 110, '#ffce78')
  glow(420, 220, 100, '#ffb95044')
  frame(373, 190, 88, 47, '#d58b32', '#402337', 4)
  b(378, 202, 78, 28, '#ffc555')
  for (const x of [383, 442]) b(x, 196, 8, 36, '#936238')
  b(376, 188, 82, 10, '#211936')
  const h = 12 + 33 * limit(lid)
  frame(370, 198 - h, 94, h, lid > 0.3 ? '#986033' : '#ffdb74', '#ffb63c')
  b(409, 198 - h, 13, 9, coal)
}

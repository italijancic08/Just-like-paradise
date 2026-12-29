import { actor, box as b, poly as p, glow, gradient, label as l } from '../arte'
import { palm } from '../costa'
import { pickupSide, ease } from '../pesca/camioneta'
import {
  type C,
  limit,
  ice,
  mint,
  ink,
  gold,
  disc,
  local,
  line,
  rnd,
  weather,
  truck,
} from '../pesca/taller'

export const colors = [
  { name: 'Verde mar', body: '#268f87', light: '#9beac6', trim: '#64c7ab', dark: '#17435a' },
  { name: 'Rojo cereza', body: '#b12e43', light: '#ff9a72', trim: '#ed5348', dark: '#571f34' },
  { name: 'Azul bahía', body: '#2561ab', light: '#80d9ff', trim: '#398ed8', dark: '#192e60' },
  { name: 'Amarillo sol', body: '#ea8d25', light: '#fff59b', trim: '#ffcd42', dark: '#904128' },
  { name: 'Blanco perla', body: '#c7d6db', light: '#ffffec', trim: '#ebeddd', dark: '#60778e' },
  { name: 'Negro grafito', body: '#272940', light: '#8890ab', trim: '#444b64', dark: '#101324' },
]
const old = { body: '#326978', trim: '#598d92', light: '#9dbabe', dark: '#233b51' }
export function ganado(
  c: C,
  x: number,
  y: number,
  z: number,
  t: number,
  color = -1,
  driver = false,
  move = false,
  door = 0,
  exit = 0,
) {
  pickupSide(
    c,
    x,
    y,
    z,
    t,
    true,
    door,
    exit,
    0,
    move,
    driver ? 'idle' : 'empty',
    colors[color] ?? old,
  )
  local(c, x, y, z)
  if (color < 0) {
    for (const [cx, cy, w] of [
      [-84, -61, 45],
      [-55, -35, 24],
      [86, -66, 26],
      [117, -46, 13],
      [17, -123, 12],
      ...(door === 0 ? [[15, -42, 32]] : []),
    ]) {
      for (let i = 0; i < w; i++) {
        const dx = Math.floor(rnd(i + cx) * w - w / 2),
          dy = Math.floor(rnd(i + cy) * 10 - 5)
        b(
          cx + dx,
          cy + dy,
          2 + rnd(i) * 5,
          2,
          i % 3 === 0 ? '#bb6741' : i % 3 === 1 ? '#7e483a' : '#673f39',
        )
      }
    }
    for (let i = 0; i < 3; i++)
      line(c, -114, -68 + i * 4, -62 + i * 6, -60 + i * 3, 1, i === 1 ? '#241d2a' : '#efd39f')
    b(70, -80, 23, 3, '#352836')
  } else {
    b(-145, -58, 83, 2, colors[color].light)
    b(-144, -55, 72, 1, colors[color].dark)
    l('70', -62, -52, 11, ice, false, 'Title')
    if (move) glow(135, -66, 34, '#ffffb370')
  }
  c.restore()
}

export function smoke(c: C, x: number, y: number, t: number, k = 1) {
  c.save()
  for (let j = 0; j < 14; j++) {
    const q = (t * 0.75 + j / 14) % 1
    c.globalAlpha = (1 - q) * 0.47 * k
    const size = 6 + q * 19
    b(
      x + Math.sin(j * 3) * 10 - q * 24,
      y - q * 54,
      size,
      size * 0.7,
      j % 2 ? '#e1e3d9' : '#a9b1b9',
    )
  }
  c.restore()
}
function tire(c: C, x: number, y: number, r: number) {
  for (const [scale, col] of [
    [1, '#141528'],
    [0.8, '#383546'],
    [0.55, '#0d1120'],
    [0.42, '#697481'],
    [0.33, '#282738'],
  ] as const)
    disc(c, x, y, r * scale, col)
  for (let j = 0; j < 6; j++)
    disc(c, x + Math.cos(j * 1.047) * r * 0.22, y + Math.sin(j * 1.047) * r * 0.22, 1.4, '#d9b58e')
}
function branding(c: C, x: number, y: number, z: number) {
  local(c, x, y, z)
  b(-121, -19, 242, 38, ink)
  b(-119, -17, 238, 34, '#fff1be')
  b(-116, -14, 232, 28, '#19565d')
  for (let i = 0; i < 3; i++) b(-110 + i * 3, -7 + i * 6, 22 - i * 3, 3, i === 0 ? '#ff764c' : gold)
  c.transform(1, 0, -0.16, 1, 0, 0)
  l('COASTAL', -80, 10, 29, '#0e2635', false, 'Title')
  l('COASTAL', -81, 8, 29, '#ffda78', false, 'Title')
  l('AUTO CARE', 23, 7, 20, ice, false, 'Title')
  c.restore()
}
// Persiana recogida desde el suelo. La entrada y el plano de aparcamiento usan el mismo edificio.
export function facade(c: C, t: number, open: number) {
  weather(c, t, 175)
  b(0, 157, 640, 80, '#438e8c')
  for (let i = 0; i < 35; i++) b(rnd(i) * 640, 160 + rnd(i + 4) * 48, 25, 1, '#92cfbd')
  for (const x of [14, 85, 533, 604, 660]) palm(x, 209, 140 + rnd(x) * 52, x)
  for (let i = 0; i < 2; i++) line(c, 0, 47 + i * 4, 640, 70 + i * 6, 1, '#302a47')
  gradient(221, 139, ['#857579', '#b19986', '#b8a18e'])
  for (let i = 0; i < 430; i++)
    b(rnd(i + 9) * 640, 222 + rnd(i) * 138, 1 + rnd(i * 7) * 4, 1, '#43334c44')
  for (let i = 0; i < 7; i++)
    line(c, 60 + 90 * i, 226, 60 + (i - 3) * 39 + 90 * i, 360, 3, '#f5dcad99')
  b(44, 84, 556, 145, ink)
  b(48, 86, 548, 139, '#efc38d')
  for (let i = 0; i < 90; i++) b(50 + 6 * i, 87, 2, 132, '#d7a476')
  b(47, 188, 549, 37, '#287775')
  b(47, 186, 549, 5, '#8ac9aa')
  b(40, 76, 566, 13, ink)
  b(39, 73, 567, 7, '#236770')
  b(39, 73, 567, 2, '#92dbbd')
  b(45, 89, 551, 8, '#77404e69')
  branding(c, 322, 70, 1.18)
  b(87, 131, 119, 74, ink)
  b(91, 135, 111, 66, '#38566b')
  for (let i = 0; i < 3; i++) {
    b(92 + 37 * i, 137, 33, 24, '#80afab')
    b(91 + 37 * i, 134, 3, 64, '#193144')
  }
  b(214, 129, 50, 96, ink)
  b(217, 132, 44, 91, '#318283')
  b(221, 137, 36, 48, '#254358')
  b(249, 188, 8, 3, gold)
  b(273, 109, 62, 47, '#f6dfb0')
  b(276, 112, 56, 41, '#a53939')
  l('SERVICE', 304, 130, 14, ice, true, 'Title')
  l('1959', 304, 145, 12, gold, true, 'Title')
  b(353, 102, 216, 125, ink)
  b(359, 106, 204, 119, '#282134')
  for (let x of [372, 537]) {
    b(x, 112, 10, 108, '#376a70')
    b(x, 131, 10, 7, gold)
  }
  b(412, 125, 94, 3, '#fff4c3')
  glow(458, 122, 63, '#ffeba042')
  b(387, 191, 47, 29, '#803535')
  for (let i = 0; i < 4; i++) b(390, 194 + i * 6, 42, 2, '#df6851')
  const h = 119 * (1 - open)
  if (h > 0) {
    c.save()
    c.beginPath()
    c.rect(359, 106, 204, h)
    c.clip()
    b(359, 106, 204, 119, '#1e7166')
    for (let i = 0; i < 17; i++) {
      const y = 105 + h - 8 * i
      b(359, y, 204, 2, '#134651')
      b(360, y + 2, 202, 1, '#539987')
    }
    b(359, 103 + h, 204, 3, ink)
    c.restore()
  }
  for (let x of [346, 569]) {
    b(x, 197, 7, 31, ink)
    for (let j = 0; j < 3; j++) b(x, 199 + 10 * j, 7, 6, gold)
  }
  p('#39223852', 28, 247, 252, 247, 204, 219, 37, 219)
  for (let x of [32, 244]) {
    b(x, 130, 4, 113, ink)
    b(x, 133, 2, 107, '#fff1bd')
  }
  p('#9d273a', 21, 135, 86, 103, 199, 103, 256, 135)
  p('#ef4e45', 21, 134, 88, 104, 195, 104, 211, 134)
  p('#ff7057', 21, 134, 87, 103, 101, 103, 62, 134)
  b(21, 134, 235, 13, '#ad2638')
  b(21, 134, 235, 2, '#ffc073')
  l('OIL   •   TIRES   •   BRAKES', 138, 145, 11, '#fff1bd', true, 'Title')
  for (let j = 0; j < 4; j++) {
    b(42, 230 - j * 11, 45, 11, ink)
    b(43, 231 - j * 11, 41, 5, '#393641')
  }
  tire(c, 91, 226, 18)
  tire(c, 279, 213, 16)
  for (let i = 0; i < 4; i++) {
    b(598, 218 - i * 12, 37, 12, ink)
    b(600, 219 - i * 12, 32, 4, '#333244')
  }
}
export function park(c: C, t: number, x: number, depth: number) {
  local(c, 320, 230, 1.82)
  c.translate(-461, -225)
  facade(c, t, 1)
  c.restore()
  for (const side of [-1, 1]) line(c, 320 + side * 112, 231, 320 + side * 183, 360, 4, gold)
  for (let j = 0; j < 3; j++) {
    const y = 232 + j * 18
    p('#ffed9688', 294, y + 9, 320, y, 346, y + 9, 340, y + 12, 320, y + 6, 300, y + 12)
  }
  const scale = 1.57 - depth * 0.66
  truck(c, 320 + x * scale, 322 - 114 * depth, scale, old.body, true, depth > 0.85)
}

function toolWall(c: C, x: number, y: number) {
  b(x, y, 104, 67, ink)
  b(x + 2, y + 2, 100, 63, '#5d5059')
  for (let i = 0; i < 17; i++)
    for (let j = 0; j < 10; j++) b(x + i * 6 + 3, y + 3 + j * 6, 1, 1, '#2b283b')
  for (let i = 0; i < 8; i++) {
    const u = x + 10 + i * 11,
      v = y + 19 + (i % 3) * 4
    b(u - 2, v, 4, 26 - i, '#bbb9a9')
    b(u, v, 1, 25 - i, '#eae4cc')
    if (i % 3 === 1) b(u - 3, v + 10, 6, 16, '#f47445')
    else {
      disc(c, u, v, 5, '#b8bac1')
      b(u - 2, v - 5, 4, 6, '#40364d')
    }
  }
  b(x, y + 67, 104, 46, '#8f2d3d')
  for (let i = 0; i < 5; i++) {
    b(x + 3, y + 70 + i * 8, 97, 6, '#d44e45')
    b(x + 29, y + 71 + i * 8, 42, 2, '#edb77d')
  }
  b(x - 4, y + 63, 112, 6, ink)
}
export function shop(c: C, t: number, lift = 0) {
  gradient(0, 235, ['#181a31', '#35435a', '#465467'])
  for (let i = 0; i < 53; i++) b(i * 12, 4, 3, 220, '#11152948')
  for (const x of [1, 150, 312, 490]) {
    b(x, 54, 136, 44, ink)
    for (let j = 0; j < 5; j++) {
      b(x + 3 + j * 26, 57, 24, 36, '#559bac')
      p('#b5e5d58c', x + 4 + j * 26, 58, x + 26 + j * 26, 58, x + 4 + j * 26, 88)
    }
    b(x + 2, 72, 132, 2, '#25465d')
  }
  b(0, 100, 640, 4, '#dda257')
  b(0, 104, 640, 2, '#995344')
  b(0, 205, 640, 30, '#1d2c3d')
  gradient(231, 129, ['#626274', '#45465c', '#292a40'])
  for (let i = -6; i < 7; i++) line(c, 320 + i * 65, 231, 320 + i * 109, 360, 1, '#26223777')
  for (let i of [248, 277, 321]) b(0, i, 640, 2, '#16182e66')
  for (let i = 0; i < 85; i++)
    b(rnd(i) * 640, 236 + rnd(i + 6) * 110, 3 + rnd(i + 2) * 13, 1, '#d6d3bb18')
  for (let x of [18, 164, 515]) toolWall(c, x, 111)
  for (let j = 0; j < 3; j++) tire(c, 319 + 62 * j, 198, 31)
  for (let j = 0; j < 4; j++) {
    const x = 26 + j * 163
    line(c, x, 0, x + 48, 49, 6, ink)
    line(c, x + 48, 49, x + 126, 0, 6, ink)
    b(x, 32, 127, 10, '#101423')
    b(x + 5, 41, 117, 4, '#ffffd2')
    glow(x + 61, 42, 81, '#a6fafa37')
    p('#c7fdf80b', x + 5, 44, x + 122, 44, x + 182, 235, x - 52, 235)
  }
  branding(c, 386, 90, 0.85)
  for (const x of [242, 550]) {
    b(x - 9, 58, 22, 201, '#132139')
    b(x - 6, 61, 14, 195, '#177684')
    b(x - 4, 61, 4, 195, '#52b1b2')
    b(x - 15, 250, 35, 8, ink)
    b(x - 9, 128, 23, 26, ink)
    b(x - 7, 130, 19, 22, '#e2a354')
    for (let j = 0; j < 3; j++) b(x - 5 + j * 5, 135, 3, 8, j === 0 ? '#c93539' : '#35435b')
  }
  const y = 275 - lift * 40
  for (let x of [282, 492]) {
    b(x, 276 - 40 * lift, 13, 10 + 40 * lift, ink)
    b(x + 2, y, 6, 14 + 40 * lift, '#8ba1a6')
  }
  b(208, y, 373, 10, ink)
  b(209, y, 370, 4, '#f6bc58')
  for (let j = 0; j < 20; j++)
    p(ink, 211 + j * 18, y, 217 + j * 18, y, 213 + j * 18, y + 4, 207 + j * 18, y + 4)
  for (let j = 0; j < 2; j++) b(184, 300 + j * 4, 423, 1, '#ffdc7e8a')
  for (let j = 0; j < 5; j++) b(259 + j * 65, 294, 36, 2, '#fff2c33c')
}

// El capó gira en la bisagra mientras Joey trabaja sobre el bloque.
export function hood(c: C, x: number, y: number, z: number, amount: number) {
  local(c, x, y, z)
  b(68, -84, 61, 6, ink)
  b(77, -89, 38, 7, '#818887')
  for (let i = 0; i < 4; i++) b(79 + i * 9, -90, 5, 6, '#363546')
  local(c, 66, -81, 1, -amount * 1.23)
  b(0, -4, 74, 6, ink)
  b(1, -4, 72, 2, '#8babad')
  b(3, -2, 68, 1, '#487783')
  c.restore()
  c.restore()
}
export function engine(c: C, t: number) {
  gradient(0, 360, ['#16263a', '#35475a', '#130e1a'])
  local(c, 320, 181, 1.15)
  b(-260, -132, 520, 266, ink)
  b(-251, -126, 502, 244, '#305561')
  b(-226, -114, 452, 218, '#171c2e')
  for (let side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let i = 0; i < 4; i++) {
      b(97, -100 + i * 46, 94, 30, '#23273a')
      b(130, -96 + i * 46, 74, 13, '#515565')
      line(c, 88, -92 + i * 46, 151, -67 + i * 46, 13, '#8c8582')
      line(c, 88, -94 + i * 46, 151, -69 + i * 46, 4, '#c3b397')
    }
    b(57, -96, 48, 180, '#992e38')
    b(62, -96, 36, 177, '#e45237')
    for (let i = 0; i < 9; i++) b(63, -86 + i * 19, 34, 3, '#ff8b51')
    for (let j = 0; j < 5; j++)
      line(c, 103, -87 + j * 30, 185, -88 + Math.sin(j) * 89, 4, '#151524')
    c.restore()
  }
  for (const [r, col] of [
    [73, ink],
    [67, '#acb9b4'],
    [62, '#515666'],
    [55, '#242b3e'],
    [41, '#152234'],
    [34, '#b64330'],
  ] as const)
    disc(c, 0, -6, r, col)
  for (let i = 0; i < 26; i++)
    line(
      c,
      45 * Math.cos(i * 0.242),
      -6 + 45 * Math.sin(i * 0.242),
      53 * Math.cos(i * 0.242),
      -6 + 53 * Math.sin(i * 0.242),
      4,
      '#817474',
    )
  l('V8', 0, 4, 27, '#ffdb93', true, 'Title')
  local(c, 80, 46, 1, 0.6 + Math.sin(t * 14) * 0.38)
  disc(c, 0, 0, 12, '#ddd8c0')
  disc(c, 0, 0, 7, ink)
  b(8, -5, 163, 10, '#adbbbd')
  b(10, -5, 161, 3, '#fff9de')
  b(83, -14, 65, 29, ink)
  b(86, -12, 64, 24, '#e39b67')
  for (let i = 0; i < 4; i++) b(87 + i * 10, -11, 8, 15, '#ffc089')
  b(132, -17, 110, 38, '#3867a0')
  b(133, -16, 9, 36, '#7d9ac7')
  c.restore()
  c.restore()
}
export function spray(c: C, t: number, color: number) {
  const u = ease((t - 0.35) / 2.7),
    x = 230 + 346 * u
  ganado(c, 404, 269, 1.08, t)
  c.save()
  c.beginPath()
  c.rect(0, 0, x, 290)
  c.clip()
  ganado(c, 404, 269, 1.08, t, color)
  c.restore()
  if (u > 0 && u < 1) {
    for (let i = 0; i < 95; i++) {
      const f = (rnd(i) + t * 3) % 1
      c.globalAlpha = (1 - f) * 0.65
      b(
        x + (rnd(i + 9) - 0.5) * f * 81,
        247 - f * 131,
        2 + rnd(i + 3) * 5,
        3 + (i % 5),
        colors[color].light,
      )
    }
    c.globalAlpha = 1
    // Pistola neumática y manguera en primer plano.
    local(c, x + 6, 248 + Math.sin(t * 9) * 9, 1, -0.18)
    line(c, 14, 22, 39, 106, 6, ink)
    b(4, 0, 12, 30, ink)
    b(7, 0, 6, 27, '#6b7983')
    b(-5, -6, 26, 14, ink)
    b(-3, -4, 22, 9, '#b4bcc3')
    b(-3, -10, 9, 6, ink)
    b(-2, -10, 7, 5, gold)
    b(18, -3, 6, 6, ink)
    b(5, 8, 20, 16, '#222238')
    b(7, 8, 13, 4, '#495476')
    line(c, 20, 18, 62, 84, 21, '#315485')
    c.restore()
  }
}

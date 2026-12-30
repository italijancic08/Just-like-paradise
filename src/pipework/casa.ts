import { actor, box as b, glow, gradient, label as l, poly as p } from '../arte'
import { palm } from '../costa'
import { type C, disc, gold, ice, ink, line, local, rnd } from '../pesca/taller'
import { ganado } from '../scratch/taller'

const pinkSoap = '#ed6983'
const cream = '#ffedc8', shade = '#573752', teal = '#207377', wood = '#995552'
const { sin, cos } = Math

function plant(c: C, x: number, y: number, z = 1, flower = false) {
  local(c, x, y, z)
  for (let i = 0; i < 9; i++) {
    const u = (i - 4) * 6, v = -18 - 31 * rnd(i + 9)
    p(i % 2 ? '#174957' : '#236658', 0, -12, u - 5, v + 8, u, v, u + 5, v + 10)
    line(c, 0, -13, u, v + 3, 2, i % 3 ? '#66a954' : '#b4cc62')
    if (flower && i % 2) {
      b(u - 4, v - 1, 8, 3, '#fb4370')
      b(u - 2, v - 4, 4, 8, '#ff7386')
      b(u - 1, v - 1, 2, 2, gold)
    }
  }
  p('#ac4852', -14, -14, 14, -14, 10, 0, -10, 0)
  b(-11, -13, 14, 12, '#ee7959')
  b(-16, -17, 32, 5, '#ffac77')
  b(-16, -17, 32, 1, cream)
  c.restore()
}

function sea(c: C, t: number) {
  gradient(0, 161, ['#438bb9', '#78d6d9', '#ffe7b0', '#ffb18a'])
  for (let i = 0; i < 14; i++) {
    const x = (rnd(i) * 820 + t * 2) % 820 - 115, y = 36 + rnd(i + 7) * 78
    b(x, y, 89, 4, '#fff5d98c')
    b(x + 21, y - 6, 51, 6, '#fff5d978')
    b(x + 37, y - 11, 19, 6, '#fff5d96b')
  }
  disc(c, 112, 91, 24, '#fffad0')
  glow(112, 91, 100, '#ffe783a8')
  gradient(153, 60, ['#53c1cc', '#198299', '#316080'])
  for (let i = 0; i < 90; i++) {
    const x = rnd(i) * 640, y = 157 + rnd(i + 44) * 48
    b(x + sin(t * 1.8 + i) * 4, y, 4 + 13 * rnd(i + 10), 1, Math.abs(x - 110) < 27 ? '#ffebb3' : '#acf2ec97')
  }
  for (let x = 0; x < 640; x += 14) b(x, 146 + rnd(x) * 7, 15, 8, '#477c89')
  const boat = 42 + sin(t * .25) * 15
  p(cream, boat, 161, boat + 11, 139, boat + 11, 161)
  b(boat - 3, 163 + sin(t) * .8, 23, 2, shade)
}
function windowFrame(x: number, y: number, w: number, h: number) {
  b(x - 5, y - 6, w + 10, 6, cream)
  for (const u of [x - 5, x + w / 2 - 2, x + w]) b(u, y, 5, h, cream)
  b(x, y + h * .53, w, 3, cream)
  b(x - 9, y + h, w + 18, 6, cream)
  b(x - 5, y + h + 6, w + 10, 3, '#3c243b63')
  p('#fff7d432', x + 5, y, x + w * .38, y, x + 9, y + h, x, y + h)
}

export function porch(c: C, t: number, color = -1, open = false, neighbor = false) {
  sea(c, t)
  // El bungalow da al canal. La calle se ve por delante de los escalones.
  palm(155, 206, 115, 3.7)
  for (let i = 0; i < 2; i++) {
    b(0, 194 + i * 10, 640, 4, '#79515c')
    b(0, 193 + i * 10, 640, 2, '#eeaf7a')
  }
  for (let x = 9; x < 640; x += 50)b(x, 187, 5, 28, wood)
  gradient(210, 150, ['#938468', '#f5cc8e', '#ffdca2', '#ab7f6d'])
  for (let i = 0; i < 170; i++)b(640 * rnd(i), 215 + rnd(i + 112) * 83, 1 + 6 * rnd(i + 28), 2, i % 3 ? '#99665452' : '#fff3b177')
  b(0, 297, 640, 63, '#51455a')
  b(0, 296, 640, 4, '#857576')
  b(0, 293, 640, 3, '#ffe5ac')
  for (let i = 0; i < 9; i++)b(83 * i, 348, 48, 3, '#efbb7c')
  // La vecina asoma por la ventana de la casa contigua.
  b(540, 94, 100, 119, '#73b2b3')
  for (let i = 0; i < 12; i++)b(540, 94 + i * 10, 100, 2, teal)
  b(539, 87, 101, 11, '#944258')
  b(565, 117, 69, 63, '#29344d')
  if (neighbor) actor('vecina', 617, 199, 'react', 0, t * 5, .89)
  b(566, 179, 70, 33, '#649795')
  windowFrame(565, 117, 68, 62)
  // Galería de madera, contraventanas y techo de chapa.
  b(183, 62, 351, 152, '#893950')
  for (let y = 68; y < 210; y += 9) {
    b(188, y, 341, 8, '#e67d6d')
    b(188, y, 341, 2, '#ffa878')
  }
  b(188, 60, 341, 37, '#60285056')
  for (const x of [232, 424]) {
    b(x, 110, 55, 64, '#20374e')
    for (let i = 0; i < 8; i++)b(x + 3, 112 + 7 * i, 49, 3, i % 2 ? '#407382' : '#457f88')
    for (const a of [x - 19, x + 59]) {
      b(a, 104, 15, 74, teal)
      for (let i = 0; i < 13; i++)b(a + 2, 109 + i * 5, 11, 2, '#4bac9b')
    }
    windowFrame(x, 110, 55, 64)
  }
  b(316, 96, 81, 117, cream)
  b(321, 101, 71, 111, open ? '#282038' : teal)
  if (!open) {
    b(327, 107, 59, 43, '#214258')
    for (let i = 0; i < 3; i++)b(330 + i * 19, 110, 15, 36, '#89d6ce')
    for (const a of [329, 358]) b(a, 159, 24, 45, '#368988')
    b(379, 157, 6, 6, gold)
  }
  b(398, 109, 19, 15, shade)
  l('17', 408, 121, 10, cream, true)
  for (let i = 0; i < 2; i++) {
    const x = 188 + 329 * i
    b(x, 70, 13, 145, cream)
    b(x + 9, 71, 5, 141, '#cc7f66')
    b(x - 4, 193, 21, 20, '#468a82')
  }
  for (const x of [202, 408]) {
    for (let k = 0; k < 11; k++)b(x + k * 10, 181, 5, 31, '#ffdbab')
    b(x - 2, 179, 109, 6, cream)
  }
  b(174, 211, 370, 15, '#703545')
  b(172, 209, 374, 5, cream)
  for (let i = 0; i < 3; i++) {
    b(307 - i * 7, 211 + 8 * i, 99 + 14 * i, 9, '#955353')
    b(307 - i * 7, 211 + 8 * i, 99 + 14 * i, 4, '#ffcf97')
  }
  p('#72354f', 154, 72, 217, 25, 497, 25, 562, 72)
  for (let i = 0; i < 29; i++)line(c, 217 + 10 * i, 27, 155 + 14.4 * i, 72, 3, '#b25154')
  b(151, 71, 415, 9, cream)
  b(156, 80, 405, 6, '#4d2947')
  b(214, 22, 287, 5, '#ffb370')
  for (const x of [217, 263, 447, 515, 554]) plant(c, x, 233, 1.4, rnd(x) > .46)
  palm(16, 224, 196, 2.8 + .01 * sin(t))
  palm(550, 226, 205, 5.7 + .012 * cos(t))
  plant(c, 15, 237, 1.6, true)
  p('#4636533a', 346, 233, 520, 233, 621, 277, 455, 277)
  ganado(c, 111, 259, .74, t, color)
  glow(95, 126, 132, '#ffde824a')
  for (let i = 0; i < 14; i++) b(320 + sin(t * .28 + i) * 305, 90 + 119 * rnd(i + 4) + 4 * cos(t + i), 2, 2, '#fff8bd8f')
}

function rug(x: number, y: number, w: number, h: number, col: string) {
  b(x, y, w, h, '#632e49')
  b(x + 3, y + 2, w - 6, h - 4, col)
  for (const s of [7, w - 10]) b(x + s, y, 3, h, cream)
  for (let i = 20; i < w - 15; i += 23) {
    p('#fff1bb9a', x + i - 8, y + h / 2, x + i, y + 6, x + i + 8, y + h / 2, x + i, y + h - 6)
    b(x + i - 2, y + h / 2 - 2, 4, 4, col)
  }
}
function frame(x: number, y: number) {
  b(x - 4, y - 4, 56, 63, wood)
  b(x, y, 48, 55, cream)
  b(x + 4, y + 4, 40, 47, '#ef776c')
  b(x + 4, y + 33, 40, 18, teal)
  b(x + 15, y + 16, 15, 15, '#ffcd70')
  palm(x + 32, y + 46, 27, 5)
}
function vista(c: C, x: number, t: number) {
  c.save()
  c.beginPath(); c.rect(x, 53, 158, 82); c.clip()
  c.translate(x, 4); c.scale(.77, .68)
  sea(c, t)
  palm(155, 199, 112, 4.7)
  c.restore()
  windowFrame(x, 53, 158, 82)
  for (let i = 0; i < 5; i++) b(x - 2, 52 + i * 6, 162, 3, '#f7c284')
  p('#fff2a725', x, 134, x + 158, 134, x + 280, 294, x + 43, 294)
}
function cupboard(x: number, y: number, w: number, h: number) {
  b(x, y, w, h, '#1b475b')
  b(x + 2, y + 2, w - 5, h - 6, '#489798')
  b(x + 6, y + 6, w - 13, h - 14, '#277779')
  b(x + 7, y + 8, w - 15, h - 17, '#398989')
  b(x + 10, y + 12, w - 24, 3, cream)
}
export function plunger(c: C, x: number, y: number, z = 1, angle = 0, squash = 0) {
  local(c, x, y, z, angle)
  const lift = squash * 7
  b(-3, -66 + lift, 6, 55, '#783841')
  b(-2, -65 + lift, 4, 54, '#d8884d')
  b(-2, -64 + lift, 1, 51, '#ffcc79')
  c.scale(1, 1 - squash * .42)
  b(-5, -20, 10, 9, '#842643')
  p('#701937', -15, 0, -14, -8, -6, -15, 6, -15, 14, -8, 15, 0)
  p('#e03a43', -12, -3, -11, -8, -5, -14, 4, -14, 8, -8, 10, -3)
  b(-8, -10, 5, 3, '#ffa47c')
  b(-16, -4, 32, 4, '#982141')
  b(-17, -2, 34, 2, '#461f3e')
  c.restore()
}

export const bathX = 435, frontX = 655, sinkX = 1020
// Un único plano de 1280 px para poder volver a la habitación sin cortes.
export function house(c: C, t: number, fixed = false) {
  gradient(0, 215, ['#905356', '#edaf85', '#ffc68d'], 1280)
  gradient(213, 147, ['#a26052', '#e49263', '#754652'], 1280)
  for (let i = 0; i < 9; i++) {
    b(0, 213 + i * 17, 1280, 2, '#7235457c')
    for (let j = 0; j < 11; j++)b(128 * j + (i % 2) * 69, 213 + i * 17, 2, 17, '#7137446a')
  }
  b(0, 201, 1280, 10, cream)
  b(0, 0, 1280, 19, shade)
  b(0, 19, 1280, 4, cream)
  for (let x = 4; x < 1280; x += 42)b(x, 24, 1, 177, '#8547492e')
  // Dormitorio y pasillo, enfrentados a la puerta del baño.
  b(0, 23, 345, 178, '#c66f7c')
  for (let i = 0; i < 12; i++)for (let j = 0; j < 6; j++) {
    const x = i * 30 + (j % 2) * 12, y = j * 28 + 37
    p('#eb8c8d', x - 4, y, x, y - 7, x + 4, y, x, y + 7)
  }
  vista(c, 83, t)
  b(44, 130, 221, 82, shade)
  b(48, 135, 213, 63, '#9e485f')
  for (let i = 0; i < 2; i++) {
    b(61 + i * 96, 145, 85, 36, cream); b(64 + i * 96, 148, 80, 26, '#fff7e0')
    b(69 + i * 96, 169, 66, 5, '#ffc9aa')
  }
  b(33, 174, 245, 52, shade)
  b(32, 171, 247, 47, '#ed717f')
  for (let i = 0; i < 8; i++)b(37 + i * 31, 177, 13, 41, '#ff9092')
  b(32, 172, 247, 8, '#ffc194')
  b(33, 201, 246, 7, '#ba4f6a')
  b(283, 170, 45, 46, wood); b(279, 168, 53, 6, cream)
  b(302, 137, 5, 31, shade); p(cream, 283, 150, 293, 125, 315, 125, 325, 150)
  glow(303, 150, 58, '#ffca585c')
  rug(100, 247, 222, 50, '#a64d6b')
  b(339, 22, 12, 190, wood)
  for (const x of [bathX, frontX]) {
    b(x - 52, 52, 104, 160, shade); b(x - 49, 54, 98, 158, cream)
    b(x - 43, 61, 86, 151, '#322d46')
    if (x === frontX) {
      b(x - 41, 64, 82, 146, teal)
      for (let j = 0; j < 3; j++)b(x - 37 + j * 25, 68, 23, 53, '#ffda95')
      b(x + 26, 143, 8, 5, gold)
    } else {
      for (let i = 0; i < 4; i++)for (let j = 0; j < 7; j++)b(x - 41 + i * 20, 65 + j * 20, 19, 19, '#568990')
      b(x - 42, 165, 84, 47, '#8bc0b4')
      p('#317276', x + 4, 71, x + 43, 62, x + 43, 211, x + 4, 199)
      b(x + 7, 143, 6, 5, gold)
      b(x - 29, 103, 25, 36, cream); b(x - 29, 129, 25, 4, '#db7560')
    }
    rug(x - 57, 215, 114, 23, x === bathX ? '#3799a1' : '#ba544f')
  }
  frame(522, 70); plant(c, 546, 223, 1.46)
  // Cocina y galería de azulejos.
  b(745, 23, 535, 186, '#4e747a')
  for (let x = 746; x < 1280; x += 20)for (let y = 24; y < 196; y += 18)
    b(x, y, 19, 17, rnd(x * y) > .73 ? '#efd0a9' : '#f6e0c0')
  vista(c, 941, t)
  for (let i = 0; i < 8; i++)cupboard(837 + i * 54, 155, 54, 61)
  for (const x of [837, 886, 1111, 1160, 1209]) cupboard(x, 37, 49, 71)
  b(828, 149, 452, 12, shade); b(826, 147, 454, 9, cream)
  b(758, 53, 78, 165, shade); b(762, 55, 70, 158, '#93bdb3'); b(763, 55, 62, 156, '#bfdacc')
  b(761, 106, 70, 4, teal); b(817, 115, 6, 33, teal)
  for (let i = 0; i < 4; i++) {
    const x = 770 + 29 * (i % 2), y = 67 + Math.floor(i / 2) * 61
    b(x, y, 16, 21, i === 2 ? gold : cream); b(x + 6, y - 2, 4, 5, '#dc5861')
    b(x + 3, y + 8, 10, 6, i === 0 ? teal : '#df9282')
  }
  b(1134, 149, 76, 69, '#e4826b'); b(1139, 166, 66, 39, ink); b(1143, 170, 58, 28, '#453347')
  for (let i = 0; i < 4; i++)disc(c, 1145 + i * 17, 156, 4, shade)
  b(1135, 144, 73, 6, shade); b(1151, 130, 34, 15, '#358895'); b(1152, 130, 49, 4, shade)
  plant(c, 1241, 147, .98, true)
  b(864, 129, 35, 18, '#db5954'); b(861, 128, 41, 4, wood); b(870, 134, 23, 6, cream)
  b(973, 145, 98, 9, '#77989d'); b(977, 146, 90, 4, fixed ? '#d0eddb' : '#957049')
  b(1029, 123, 6, 22, '#446779'); b(1009, 120, 26, 6, '#486477'); b(1009, 120, 4, 11, '#607c88')
  b(1009, 120, 26, 2, ice); b(1030, 124, 2, 21, ice)
  if (!fixed) b(1010, 131 + (t * 13 % 14), 2, 3, ice)
  b(961, 136, 8, 11, '#498eb6'); b(963, 132, 4, 5, cream)
  for (let i = 0; i < 4; i++)b(1082, 143 - 4 * i, 32, 3, ice)
  b(950, 159, 34, 35, '#cd4f52'); b(954, 159, 4, 35, '#ffae72'); b(950, 186, 34, 3, cream)
  rug(932, 225, 171, 30, '#287577')
  for (const x of [826, 1127]) {
    b(x, 22, 2, 31, shade); p('#ad4546', x - 26, 69, x - 8, 49, x + 8, 49, x + 26, 69)
    b(x - 24, 68, 48, 3, gold); glow(x, 73, 73, '#ffca7047')
  }
  glow(1024, 91, 148, '#ffd76f35')
}

export function bathroom(c: C, t: number) {
  gradient(0, 360, ['#193f5c', '#58a7a4', '#efdaa7'])
  for (let x = 0; x < 640; x += 26)for (let y = 0; y < 208; y += 26)
    b(x, y, 25, 25, rnd(17 * x + y) > .6 ? '#76bcb0' : '#8bcbbb')
  for (let y = 208; y < 360; y += 18)for (let x = 0; x < 640; x += 36)
    b(x, y, 35, 17, (x / 36 + (y - 208) / 18) % 2 === 0 ? '#ffdaa7' : '#d78173')
  b(0, 203, 640, 6, teal)
  vista(c, 50, t)
  b(15, 162, 222, 64, cream); b(12, 156, 230, 11, ice); b(12, 167, 222, 4, '#b89a8f')
  b(23, 36, 219, 4, ink)
  for (let i = 0; i < 9; i++) {
    const x = 14 + i * 12 + 2 * sin(t + i * .4)
    b(x, 39, 13, 145, i % 2 ? '#b24465' : '#ef6175'); b(x + 2, 34, 4, 9, cream)
    for (let j = 0; j < 5; j++)b(x + 4, 57 + j * 25, 4, 4, '#ffb48a')
  }
  // Lavabo con los platos de la cocina y espejo.
  b(262, 45, 93, 91, shade); b(267, 49, 84, 83, '#668e9f')
  p('#a6d1cd', 267, 111, 316, 49, 336, 49, 277, 132, 267, 132)
  b(256, 145, 103, 69, wood); cupboard(261, 151, 47, 65); cupboard(308, 151, 47, 65)
  b(251, 143, 114, 10, ice); b(307, 124, 5, 20, ink); b(294, 124, 17, 4, ink)
  for (let i = 0; i < 5; i++)b(255, 140 - i * 3, 41, 2, cream)
  b(338, 129, 13, 14, pinkSoap); b(342, 124, 4, 5, cream)
  b(490, 127, 53, 51, '#f9f5d7'); b(487, 124, 59, 8, ice); b(525, 135, 11, 4, teal)
  b(500, 176, 34, 43, '#dddccf'); b(481, 177, 71, 17, cream); b(478, 173, 77, 9, ice)
  b(400, 73, 61, 4, shade); b(412, 71, 39, 54, '#c2535b'); b(412, 112, 39, 4, cream)
  plant(c, 600, 218, 1.4)
  rug(137, 239, 205, 42, '#327c7f')
  glow(172, 111, 125, '#ffe3994f')
}

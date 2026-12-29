import { cockpit } from './avion'
import { arrival, house, rooftop, driveway } from './casa'
import { phone } from './telefono'
import { box as b, poly as p, gradient, glow, label, actor, portrait } from '../arte'
import { palm, bay } from '../costa'
import { beach } from '../verano'
import {
  type C,
  rnd,
  limit,
  local,
  weather,
  keyIsland,
  plane,
  rain,
  truck,
  line,
  disc,
  ice,
  gold,
  pink,
  ink,
  mint,
} from './taller'
import { type Role, type Pose, person } from './reparto'
import { type Shot } from './guion'
const wood = '#9f5a45'
function sea(c: C, t: number, night = false, storm = false) {
  if (!night && !storm) bay(t, 156)
  else {
    weather(c, t, 148, storm ? 1 : 0, night)
    gradient(
      148,
      212,
      night ? ['#32324f', '#102135', '#091927'] : ['#687881', '#39607a', '#293956'],
    )
    for (let i = 0; i < 440; i++)
      b(
        ((rnd(i) * 717 + t * 7) % 711) - 40,
        148 + rnd(i + 3) * 210,
        6 + rnd(i + 10) * 22,
        1 + (i % 3),
        night ? '#8ab0b935' : '#a5e1e446',
      )
  }
  keyIsland(c, 66, 173, 1.19, 5, night)
  keyIsland(c, 540, 161, 0.78, 13, night)
}
function platform(y: number) {
  for (let j = 0; j < 16; j++) {
    b(0, y + j * 11, 640, 11, '#553749')
    b(0, y + j * 11, 640, 9, j % 2 ? '#ae7453' : '#ad694e')
    b(0, y + j * 11, 640, 2, '#d89160')
  }
  for (const x of [34, 119, 505, 586]) {
    b(x, y - 49, 18, 71, '#512d3a')
    b(x, y - 51, 12, 68, wood)
    for (let j = 0; j < 3; j++) b(x - 2, y - 28 + j * 5, 21, 3, '#eabf84')
  }
}
function speed(c: C, x: number, y: number, z: number, t: number) {
  local(c, x, y + Math.sin(t * 4) * 3, z)
  b(-148, -50, 34, 52, ink)
  b(-146, -44, 30, 4, '#d55448')
  p(ice, -130, -40, 16, -40, 166, -62, 136, -18, 80, 2, -119, 2)
  p('#19576a', -129, -34, 15, -34, 160, -55, 133, -18, 82, -3, -119, -4)
  p('#dd654b', -119, -7, 106, -12, 76, -3, -114, -1)
  b(-24, -86, 53, 48, ice)
  b(-17, -73, 17, 8, '#268292')
  b(-22, -103, 43, 17, '#91ced6bb')
  b(-23, -104, 45, 3, ice)
  b(18, -103, 3, 17, ice)
  for (let i = 0; i < 95; i++) {
    const k = (rnd(i) + t * 1.2) % 1
    b(119 - k * 349, -12 * rnd(i + 7) + 3, 10 + 13 * k, 2 + rnd(i + 4) * 4, '#edfff6bc')
  }
  c.restore()
}
function trailer(c: C, t: number) {
  sea(c, t)
  for (let j = 0; j < 18; j++) palm(j * 40, 228, 118 + rnd(j) * 100, j)
  b(0, 215, 640, 145, '#b59565')
  for (let j = 0; j < 380; j++)
    b(rnd(j) * 640, 221 + rnd(j + 1) * 138, 3 + (j % 13), 2, '#72534244')
  b(67, 90, 496, 139, ink)
  b(71, 94, 488, 121, '#e1c49b')
  b(74, 171, 485, 20, '#c4543a')
  for (let j = 0; j < 34; j++) b(81 + 14 * j, 98, 3, 115, '#a2775e42')
  for (const u of [105, 405]) {
    b(u, 111, 112, 56, ink)
    b(u + 4, 116, 103, 46, '#394057')
    b(u + 53, 113, 4, 51, '#ceb791')
    disc(c, u + 44, 223, 19, ink)
    disc(c, u + 44, 223, 8, '#92604c')
  }
  b(262, 101, 83, 127, '#58323e')
  b(268, 107, 71, 122, ink)
  for (let j = 0; j < 3; j++) b(253 - j * 5, 218 + j * 7, 95 + 10 * j, 6, wood)
}
// La luz fría entra desde el muelle. Las luminarias del taller quedan a contraluz.
function hangar(c: C, t: number) {
  gradient(0, 360, ['#0c1121', '#303040', '#201f30'])
  for (let i = 0; i < 35; i++) {
    b(19 * i, 0, 16, 218, '#252234')
    b(19 * i + 2, 0, 2, 218, '#373041')
  }
  b(192, 34, 268, 178, ink)
  c.save()
  c.translate(194, 0)
  gradient(56, 153, ['#16243b', '#213657', '#174862'], 264)
  c.restore()
  for (let i = 0; i < 50; i++) {
    const x = 196 + rnd(i) * 252
    b(x, 139 - rnd(i + 2) * 44, 9, 50, '#121c32')
    b(x, 144 + rnd(i + 4) * 37, 6, 2, i % 4 ? gold : mint)
    b(x, 183 + rnd(i + 4) * 24, 4 + Math.sin(t + i) * 3, 2, '#619ca2')
  }
  for (const x of [22, 180, 463, 606]) {
    b(x, 0, 14, 224, ink)
    b(x + 2, 0, 3, 219, '#664736')
  }
  for (let i = 0; i < 5; i++) {
    const x = i * 155
    line(c, x, 6, x + 70, 66, 6, ink)
    line(c, x + 70, 66, x + 149, 6, 6, ink)
    b(x, 62, 156, 4, ink)
  }
  gradient(214, 146, ['#563d37', '#221d2e'])
  for (let i = -6; i <= 6; i++) line(c, 320 + i * 66, 214, 320 + i * 161, 360, 2, '#281c2b')
  for (const side of [-1, 1]) line(c, 320 + side * 130, 214, 320 + side * 331, 360, 5, '#ba783f')
  for (let i = 0; i < 110; i++)
    b(rnd(i) * 640, 219 + rnd(i + 1) * 100, 4 + rnd(i + 5) * 31, 2, '#fdae5636')
  // Casco en reparación, apoyado en caballetes.
  for (const x of [109, 211]) {
    line(c, x, 165, x - 15, 222, 6, ink)
    line(c, x, 165, x + 18, 222, 6, ink)
  }
  p(ink, 44, 130, 272, 112, 240, 165, 184, 187, 92, 187)
  p('#cfb794', 49, 132, 267, 115, 235, 162, 185, 183, 94, 183)
  p('#32607a', 56, 142, 256, 128, 245, 143, 66, 154)
  p('#e2d2ad', 114, 125, 132, 88, 202, 88, 227, 120)
  b(141, 95, 58, 18, '#25344c')
  b(163, 95, 3, 18, '#b79468')
  for (let j = 0; j < 5; j++) {
    b(482 + j * 24, 144, 21, 68, '#503741')
    b(483 + j * 24, 143, 20, 4, '#956242')
  }
  b(488, 169, 98, 51, ink)
  b(490, 170, 94, 45, '#913d38')
  for (let i = 0; i < 4; i++) {
    b(493, 174 + i * 10, 87, 3, '#662731')
    b(516, 174 + i * 10, 38, 1, '#fec184')
  }
  for (const x of [124, 506]) {
    b(x - 25, 62, 50, 7, '#ffebae')
    glow(x, 72, 142, '#ffad4b91')
    p('#ffc06412', x - 23, 68, x + 24, 68, x + 115, 252, x - 106, 252)
    for (let i = 0; i < 29; i++)
      b(x + Math.sin(t * 0.35 + i) * 62, 74 + ((rnd(i) * 153 + t * 4) % 151), 2, 2, '#ffe4b854')
  }
}
function approach(c: C, t: number, u: number) {
  gradient(0, 360, ['#0c1c2e', '#0c5356', '#11162b'])
  for (let j = 0; j < 16; j++) {
    const x = ((j * 75 - 197 * u + 1125) % 1125) - 150
    b(x, 42, 7, 182, '#0e1825')
    line(c, x, 50, x + 68, 188, 5, '#153338')
    b(x, 102, 7, 3, '#568382')
  }
  for (let j = 0; j < 160; j++)
    b(rnd(j) * 640, 142 + rnd(j + 2) * 94, 3 + rnd(j + 5) * 25, 2, '#78d8c936')
  for (let j = 0; j < 34; j++) b(j * 25 - ((u * 197) % 25), 236, 24, 98, '#2a3340')
  for (const y of [149, 202, 232]) b(0, y, 640, 6, ink)
  for (let j = 0; j < 7; j++) {
    let x = j * 160 - u * 197
    b(x, 138, 12, 123, ink)
    b(x, 136, 12, 6, mint)
    glow(x, 133, 59, '#58ffce4d')
  }
  glow(628, 146, 180, '#f9954855')
}
function inspection(c: C, t: number, u: number) {
  sea(c, t, true)
  local(c, 414 - 106 * u, 163, 5.1, 0.01 * Math.sin(t))
  plane(c, 0, 0, 1, 0, 0, true)
  for (const [x, y] of [
    [-43, -6],
    [-38, -2],
    [-9, 7],
    [9, 10],
    [31, 9],
    [35, 5],
  ]) {
    b(x - 1, y - 1, 3, 3, '#718495')
    b(x, y, 2, 2, ink)
    b(x, y + 2, 2, 1, '#fbe4ba')
  }
  c.restore()
  glow(201 + u * 266, 170, 170, '#ffe99e38')
}
function street(c: C, t: number, day = false) {
  weather(c, t, 120, 0, !day)
  b(0, 119, 640, 241, day ? '#b3a477' : '#191c35')
  for (let i = 0; i < 4; i++) {
    const x = 205 * i - 80
    b(x, 113, 171, 92, day ? '#78b9a7' : '#24314b')
    p(day ? '#995044' : '#1a182e', x - 9, 115, x + 23, 81, x + 153, 81, x + 182, 115)
    for (let j = 0; j < 3; j++) {
      b(x + 11 + j * 56, 128, 31, 43, ink)
      b(x + 15 + j * 56, 132, 23, 33, day ? '#598999' : '#ecaa5b')
      b(x + 25 + j * 56, 131, 3, 34, ink)
    }
    palm(x + 176, 215, 127 + (i % 2) * 56, i)
  }
  b(0, 220, 640, 140, day ? '#c8b79b' : '#24243a')
  b(0, 244, 640, 5, day ? ice : '#645143')
  for (let i = 0; i < 220; i++) b(rnd(i) * 640, rnd(i + 3) * 117 + 225, 8, 2, '#84646042')
  for (let i = 0; i < 47; i++) {
    b(i * 14, 207 - rnd(i) * 22, 17, 24, day ? '#437451' : '#17263a')
    b(i * 14, 206 - rnd(i) * 19, 7, 5, day ? pink : '#7e455c')
  }
  if (!day) {
    b(67, 15, 7, 208, ink)
    b(67, 46, 66, 7, ink)
    b(110, 52, 26, 4, ice)
    p('#ffe28122', 108, 55, 135, 55, 222, 266, 22, 266)
    glow(123, 54, 89, '#ffd571bb')
  }
}
function kitchen(c: C, day = false) {
  b(0, 0, 640, 360, day ? '#edcb8f' : '#797461')
  b(0, 229, 640, 131, '#815342')
  for (let i = 0; i < 12; i++) b(0, 237 + i * 12, 640, 3, '#5a3636')
  for (let i = 0; i < 6; i++) {
    const x = 10 + i * 68
    for (const y of [5, 167]) {
      b(x, y, 67, 83, '#224646')
      b(x + 4, y + 4, 59, 74, '#438476')
      b(x + 48, y + 55, 6, 6, gold)
    }
  }
  b(0, 159, 452, 10, '#f8e7c3')
  b(100, 104, 110, 54, '#374858')
  b(103, 107, 104, 48, '#97d8df')
  b(105, 108, 97, 40, '#6993a3')
  b(152, 106, 5, 46, ice)
  b(142, 138, 4, 19, ink)
  b(336, 52, 120, 201, ink)
  b(340, 56, 112, 192, '#acc4ba')
  b(343, 60, 101, 54, '#d1dfcb')
  b(353, 126, 6, 48, ink)
  for (let j = 0; j < 6; j++)
    b(372 + rnd(j) * 51, 99 + rnd(j + 1) * 64, 14, 10, j % 3 ? pink : gold)
  b(477, 0, 163, 252, '#171829')
  b(497, 24, 127, 209, day ? '#429fc0' : '#1d2741')
  b(560, 25, 6, 220, ink)
  b(0, 228, 169, 81, ink)
  b(5, 232, 157, 67, '#ae5930')
  for (let j = 0; j < 9; j++)
    line(c, 43, 299, 16 + rnd(j) * 73, 243 + rnd(j + 1) * 26, 8, '#76883c')
  b(71, 282, 52, 10, '#cf963e')
  b(110, 276, 19, 10, gold)
  b(124, 278, 3, 3, ink)
  b(0, 310, 172, 50, '#542f2b')
  glow(112, 242, 114, '#ffbd4a99')
  if (!day) b(0, 0, 640, 360, '#1a15313c')
}
function prison(c: C) {
  gradient(0, 360, ['#505d50', '#70826a', '#2f463e'])
  for (let i = 0; i < 5; i++) {
    const x = 26 + 129 * i
    b(x, 18, 103, 58, '#c1b592')
    for (let j = 0; j < 6; j++) b(x + 8, 24 + j * 8, 37 + ((i + j) % 4) * 14, 2, '#7b7565')
    b(x, 86, 106, 171, '#263138')
    b(x + 3, 89, 100, 163, '#505855')
    b(x + 16, 103, 58, 135, '#2e393d')
    b(x + 20, 106, 50, 28, '#76817a')
    for (let k = 0; k < 12; k++)
      b(x + 24 + (k % 3) * 14, 146 + Math.floor(k / 3) * 14, 10, 10, '#818779')
    b(x + 81, 130, 13, 95, ink)
    b(x + 78, 124, 19, 22, ink)
    b(x + 79, 216, 17, 16, ink)
  }
  b(0, 287, 640, 73, '#304345')
  glow(185, 0, 230, '#fbe78955')
}
function bag(x: number, y: number, z: number, c: C) {
  local(c, x, y, z)
  b(-51, -28, 102, 61, ink)
  b(-48, -25, 96, 55, '#b94531')
  b(-46, -24, 92, 15, '#ea7441')
  for (let i of [-34, 23]) {
    b(i, -24, 10, 51, '#6b3a36')
    b(i + 3, -24, 6, 51, '#e6aa6b')
  }
  b(-22, -34, 42, 7, ink)
  b(-10, -8, 20, 12, gold)
  c.restore()
}

// El primer plano del perro se abre para revelar al conductor.
function passenger(c: C, x: number, y: number, z: number, t: number) {
  local(c, x, y, z, Math.sin(t * 4) * 0.03)
  const fur = '#ad5034',
    edge = '#582e31',
    light = '#e5974c'
  p(
    edge,
    -48,
    70,
    -36,
    20,
    -42,
    -19,
    -25,
    -37,
    12,
    -37,
    28,
    -28,
    34,
    -6,
    65,
    -4,
    62,
    16,
    44,
    28,
    16,
    33,
    28,
    70,
  )
  p(
    fur,
    -44,
    70,
    -31,
    18,
    -38,
    -19,
    -20,
    -34,
    14,
    -34,
    26,
    -23,
    31,
    -2,
    61,
    0,
    57,
    14,
    38,
    24,
    8,
    27,
    24,
    70,
  )
  p(light, -12, -30, 16, -30, 25, -18, 26, 5, 55, 8, 41, 19, 5, 24, 1, 36, -12, 27)
  p(edge, -12, -29, -31, -27, -59, 4, -55, 21, -43, 26, -22, 14)
  p('#773635', -19, -25, -32, -20, -52, 4, -49, 19, -37, 15)
  p('#f9c988', 15, 8, 32, -5, 60, -2, 59, 11, 52, 16, 16, 17)
  b(52, -4, 13, 10, ink)
  b(56, -3, 6, 2, '#91645b')
  b(17, 16, 34, 5, ink)
  b(29, 19, 12, 8 + 3 * Math.sin(t * 10), pink)
  b(-16, -17, 55, 6, '#f8ba34')
  b(-1, -20, 31, 22, gold)
  b(2, -17, 25, 16, ink)
  p('#3f7179', 5, -16, 21, -16, 6, -4)
  b(33, -18, 10, 17, gold)
  b(35, -15, 7, 11, ink)
  p('#ca2e44', -37, 24, 13, 37, 16, 46, -39, 34)
  b(-3, 38, 10, 10, gold)
  line(c, 45, 78, 86, 11, 10, ink)
  line(c, 50, 77, 91, 11, 2, '#75637a')
  for (let i = 0; i < 2; i++) {
    let h = 36 + i * 17
    b(-7, h, 70, 14, fur)
    b(-6, h, 62, 4, light)
    b(65 - 10 * i, h - 2, 19, 18, '#ffd496')
    b(65 - 10 * i, h + 11, 18, 4, '#b87150')
  }
  c.restore()
}
function hangarPier(c: C, x: number, y: number) {
  local(c, x, y, 1)
  for (let i = -1; i < 4; i++) {
    b(i * 43, 0, 9, 45, wood)
    b(i * 43, -18, 9, 5, ice)
  }
  b(-58, -6, 214, 12, '#c3875b')
  b(-28, -70, 131, 64, '#58627b')
  b(-15, -51, 79, 44, ink)
  p('#403e57', -43, -70, 34, -103, 124, -70)
  b(-31, -70, 138, 18, ink)
  label('BRIAN’S MARINA', 38, -56, 14, gold, true, 'Title')
  for (let i = 0; i < 6; i++) b(-14, -51 + i * 4, 77, 3, '#394965')
  for (let i = -1; i < 4; i++) {
    b(i * 43, -19, 9, 19, wood)
    b(i * 43, -21, 9, 5, ice)
    b(i * 43 + 2, 6, 2, 33, '#e6a162')
  }
  b(79, -50, 12, 16, gold)
  glow(84, -42, 40, '#ffcc8899')
  c.restore()
}
// Letras enlazadas dibujadas sobre el lienzo de baja resolución.
function lettering(c: C) {
  local(c, 323, 100, 1, -0.092)
  c.transform(1, 0, -0.24, 1, 0, 0)
  const script = new Path2D(
    'M -117 -41 Q -93 -67 -64 -63 L -73 -20 C -79 9 -122 -8 -88 -31 L -57 -40 M -54 -39 Q -65 -5 -42 -36 L -39 -40 Q -51 -8 -23 -41 C -4 -55 -36 -43 -22 -29 Q -17 -13 -34 -23 L -4 -32 M 4 -55 Q -21 -1 14 -28 M -11 -39 L 13 -42 M 29 -26 C 36 -84 67 -73 41 -41 Q 12 -10 60 -24 M 66 -42 Q 49 -4 81 -34 L 91 -64 L 76 -20 Q 82 -43 98 -40 Q 79 -32 98 -22 Q 125 -46 112 -41 Q 93 -12 134 -31 M 69 -53 L 70 -54 M -152 22 C -137 -8 -56 -6 -107 22 Q -117 28 -133 25 M -121 9 L -143 55 M -72 25 C -93 3 -117 75 -71 23 Q -86 62 -52 24 L -61 47 Q -52 20 -39 23 M -12 24 C -29 3 -57 74 -10 20 Q -26 66 22 22 C 2 1 -25 75 21 21 L 31 -1 Q 5 70 49 21 Q 32 61 73 19 Q 84 7 68 22 Q 61 27 71 33 Q 78 51 58 39 L 95 26 Q 117 8 94 19 Q 64 60 142 27 M 53 9 L 54 8 M -126 68 Q -28 45 132 55',
  )
  c.lineJoin = c.lineCap = 'round'
  for (const [color, w] of [
    [ink, 11],
    ['#f43c86', 8],
    ['#ffb1c8', 4],
  ] as const) {
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke(script)
  }
  c.restore()
}
export function scene(c: C, group: string, shot: Shot, s: number, t: number) {
  const [dur, id, speaker, text] = shot,
    u = limit(s / dur),
    drift = Math.sin(t * 1.7) * 2
  const is = (...ids: string[]) => ids.includes(id)
  const cast = (name: Role, x: number, y: number, z: number, d = 1, pose?: Pose, v = '') =>
    person(
      c,
      name,
      x,
      y,
      z,
      d,
      t,
      pose ?? (speaker === name ? 'habla' : 'quieto'),
      name === speaker,
      v,
    )
  const j = (x: number, y: number, z: number, d = 1, pose?: Pose, v = '') =>
    cast('Jason', x, y, z, d, pose, v)
  const cal = (x: number, y: number, z: number, d = -1, pose?: Pose) =>
    cast('Cal', x, y, z, d, pose)
  const don = (x: number, y: number, z: number, d = 1, pose?: Pose) =>
    cast(
      'Donnie',
      x,
      y,
      z,
      d,
      pose,
      id.startsWith('bino') || id === 'polvo' ? 'polvo' : group === 'inicio' ? '' : 'herido',
    )
  const bri = (x: number, y: number, z: number, d = -1, pose?: Pose, v = '') =>
    cast('Brian', x, y, z, d, pose, v)
  c.save()
  const zoom =
    id.startsWith('bino') || is('carga', 'polvo', 'titulo', 'puente', 'pasada', 'bulto')
      ? 1
      : 1 + 0.038 * u
  c.translate(320, 180)
  c.scale(zoom, zoom)
  c.translate(-320, -180)
  if (id === 'cajas') {
    b(0, 0, 640, 360, '#573747')
    for (let k = 0; k < 13; k++) b(0, k * 29, 640, 26, wood)
    bag(192, 115, 2.2, c)
    bag(425, 116, 2.1, c)
    local(c, 292 + 57 * u, 219 - u * 20, 1 + 0.17 * u, -0.07)
    for (let k = -3; k < 3; k++)
      for (let i = -5; i < 5; i++) {
        const x = 83 * i,
          y = k * 62 + 12,
          green = rnd(k * 11 + i) > 0.76
        b(x, y, 82, 62, ink)
        b(x + 2, y + 1, 78, 56, green ? '#316b55' : '#c8aa87')
        b(x + 3, y + 2, 76, 49, green ? '#598455' : '#f0e2b7')
        for (const offset of [11, 63]) b(x + offset, y + 2, 9, 53, '#8873496e')
        b(x + 4, y + 3, 71, 4, '#fffcd87d')
        p(
          ink,
          x + 30,
          y + 22,
          x + 35,
          y + 18,
          x + 42,
          y + 22,
          x + 47,
          y + 18,
          x + 54,
          y + 22,
          x + 54,
          y + 28,
          x + 42,
          y + 39,
          x + 30,
          y + 28,
        )
      }
    c.restore()
  } else if (id === 'desierto') {
    weather(c, t, 159)
    gradient(159, 201, ['#90a958', '#af9148', '#ddaa67'])
    for (let i = 0; i < 33; i++) palm(i * 26 - 120 * u, 175, 28 + rnd(i) * 75, i)
    for (let i = 0; i < 290; i++)
      b(
        ((rnd(i) * 1000 + 700 - 500 * u) % 900) - 100,
        180 + rnd(i + 7) * 160,
        8 + 33 * rnd(i + 4),
        3,
        i % 2 ? '#ebcc78' : '#848449',
      )
    const xx = 174 + u * 333
    for (let i = 0; i < 95; i++)
      b(xx - 99 - rnd(i) * 395, 229 - rnd(i + 2) * 85, 34, 17, '#ffe2aa68')
    plane(c, xx, 174 - u * u * 78, 1.52, -0.13, t, true)
  } else if (is('puente', 'titulo')) {
    const k = id === 'titulo' ? u * 0.7 : 0.7 + 0.3 * u
    const pan = 318 * (1 - k * k * (3 - 2 * k))
    weather(c, t, 360)
    c.save()
    c.translate(0, pan)
    sea(c, t)
    c.restore()
    // El cielo y el puente comparten cámara.
    gradient(0, Math.round(pan) + 156, ['#356ca6', '#6ac5ed', '#fff2c0'])
    for (let i = 0; i < 110; i++) {
      const q = rnd(i) * 24
      b(
        rnd(i + 9) * 817 - 141 + k * 16,
        pan + 131 - rnd(i * 7) * 454,
        23 + q * 3,
        4 + q * 0.36,
        '#fffce445',
      )
    }
    disc(c, 517, pan + 57, 21, '#fffdd1')
    c.save()
    c.translate(0, pan)
    for (let i = 0; i < 7; i++) {
      const x = i * 137 - 72 * k
      p('#776272', x - 38, 139, x + 36, 139, x + 9, 169, x + 9, 228, x - 11, 228, x - 11, 169)
      b(x - 10, 158, 12, 70, '#baa697')
      b(x - 19, 221, 37, 8, '#645a6c')
      b(x - 22, 229, 58, 2, ice)
    }
    b(0, 126, 640, 16, '#685269')
    b(0, 126, 640, 7, '#dfc9b1')
    for (let i = 0; i < 6; i++) {
      const x = 185 * i - 440 + k * 411
      b(x, 116, 34, 9, i % 2 ? '#e2684d' : ice)
      b(x + 8, 110, 17, 6, ink)
      b(x + 4, 123, 6, 4, ink)
      b(x + 25, 123, 6, 4, ink)
    }
    b(0, 119, 640, 2, '#fce4bd')
    c.restore()
    plane(c, 279 + k * 104, 101 - k * 55, 0.22 - 0.084 * k, -0.11, t)
    c.save()
    c.globalAlpha = limit((0.82 - k) * 6)
    label('CAPÍTULO  1', 320, 173, 55, ink, true, 'Title')
    label('CAPÍTULO  1', 320, 170, 55, pink, true, 'Title')
    label('C A Y O S   D E   L E Ó N I D A', 320, 196, 11, ice, true)
    c.restore()
  } else if (is('perro', 'copiloto')) {
    street(c, t, true)
    for (let i = 0; i < 23; i++)
      b(((rnd(i) * 900 + 1300 - u * 1250) % 900) - 260, rnd(i + 7) * 255, 174, 4, '#fdf1be56')
    const close = id === 'perro'
    p('#31253c', 0, 12, 415, 12, 609, 291, 0, 291)
    p('#76bfc2', 213, 40, 401, 40, 545, 249, 302, 249)
    p('#513e60', 0, 0, 450, 0, 627, 274, 592, 274, 428, 27, 0, 27)
    b(0, 0, 448, 10, '#ab799d')
    if (!close) actor('duval', 160, 373 + drift, 'drive', 3, t * 5, 4.08)
    passenger(c, close ? 253 : 352, close ? 157 + drift : 187 + drift, close ? 3.04 : 1.51, t)
    if (close) {
      local(c, 354, 277 + drift, 1, 0.09 * Math.sin(t * 4))
      disc(c, 0, 0, 85, ink)
      disc(c, 0, 0, 73, '#674247')
      for (const d of [-1, 1]) {
        line(c, 0, 0, d * 74, -29, 12, ink)
        disc(c, d * 65, -46, 18, '#60332a')
        disc(c, d * 65, -49, 15, '#e49957')
        for (let i = -1; i <= 1; i++) b(d * 65 + 6 * i - 2, -55, 4, 8, '#f6d8ae')
      }
      c.restore()
    }
    p('#dbf5ff27', 336, 40, 357, 40, 475, 240, 442, 240)
    b(0, 266, 640, 94, '#715274')
    b(0, 266, 640, 13, '#36283e')
    b(0, 281, 640, 9, '#c188a0')
    b(23, 309, 88, 19, ink)
    b(26, 312, 82, 9, '#ccb4b0')
    b(518, 228, 22, 49, ink)
    b(492, 196, 87, 55, '#322841')
    b(494, 198, 82, 6, '#99809a')
  } else if (id === 'reptil') {
    weather(c, t, 158)
    gradient(156, 204, ['#87aa55', '#518657'])
    for (let i = 0; i < 29; i++) {
      b(i * 23, 88, 22, 96, wood)
      b(i * 23, 87, 19, 95, '#ca8a66')
    }
    for (let i = 0; i < 180; i++) b(rnd(i) * 640, 192 + rnd(i + 2) * 168, 7, 4, '#afbd62')
    local(c, 308 + u * 14, 213 + drift, 0.65 + 0.06 * u)
    p('#435642', -210, -5, -23, -23, 2, -12, 144, 3, 153, 16, 117, 21, -151, 36)
    const jaw = -0.38 + 0.21 * Math.cos(u * 7)
    p('#431f26', -9, -7, 134 * Math.cos(jaw), 134 * Math.sin(jaw), 132, 9, -2, 9)
    p('#d17168', 2, 0, 64, -10, 111, 0, 117, 7, 5, 8)
    p('#a4ab63', -10, 9, 148, 9, 132, 20, 4, 25)
    for (let i = 0; i < 20; i++) b(rnd(i) * 117, 14 + rnd(i + 4) * 5, 3, 2, '#637340')
    for (let i = 0; i < 11; i++) p(ice, 13 + i * 11, 5, 17 + i * 11, -9, 20 + i * 11, 6)
    local(c, 0, 0, 1, -0.38 + 0.21 * Math.cos(u * 7))
    p(
      '#3e624b',
      -61,
      -3,
      -17,
      -47,
      0,
      -52,
      14,
      -42,
      22,
      -29,
      117,
      -22,
      130,
      -29,
      144,
      -21,
      142,
      0,
      0,
      3,
    )
    p('#95a956', 0, -39, 27, -24, 128, -19, 141, -9, 14, -14)
    for (let i = 0; i < 17; i++) {
      const x = rnd(i) * 102
      b(x, -20 + rnd(i + 17) * 14, 5, 3, i % 2 ? '#456844' : '#9ba357')
    }
    p('#182f2a', -14, -40, -4, -48, 12, -44, 6, -28, -8, -29)
    b(-6, -41, 14, 8, gold)
    b(1, -43, 3, 12, ink)
    b(124, -22, 9, 4, ink)
    for (let i = 0; i < 10; i++) p(ice, 17 + i * 12, 0, 20 + i * 12, 9, 24 + i * 12, 0)
    c.restore()
    c.restore()
    for (const x of [0, 426]) b(x, 0, 214, 360, '#0f0c20d9')
    b(214, 265, 212, 46, '#101527a6')
    label('@cayos.salvajes', 226, 282, 11, ice)
    label('Canal de Key Lento', 226, 299, 9, gold)
    b(214, 307, 212 * u, 2, pink)
    b(229, 45, 8, 8, pink)
    label('EN VIVO', 245, 54, 10, ice)
    for (let i = 0; i < 5; i++) {
      const y = 270 - ((u * 122 + i * 33) % 149)
      label('♥', 398 + Math.sin(i + t * 3) * 6, y, 13, pink)
    }
  } else if (id === 'espuma') {
    gradient(0, 360, ['#2f7da4', '#37bdb4'])
    for (let i = 0; i < 560; i++) {
      const a = i * 7.4,
        r = (0.3 + 0.7 * rnd(i)) * 264 * Math.sqrt(u)
      b(
        317 + Math.cos(a) * r,
        167 + Math.sin(a) * r * 0.72,
        5 + rnd(i + 6) * 16,
        4 + rnd(i + 1) * 10,
        i % 3 ? '#dcfff3c2' : '#93eae6ac',
      )
    }
  } else if (is('flete', 'carga', 'polvo')) {
    // Bodega cerrada y ventanillas laterales.
    gradient(0, 360, ['#16172b', '#455572', '#212239'])
    for (let i = 0; i < 5; i++) {
      const x = 8 + 131 * i
      b(x, 68, 112, 110, ink)
      b(x + 6, 74, 100, 98, '#759aaa')
      for (let j = 0; j < 5; j++)
        b(x + 9 + ((rnd(j) * 50 + t * 11) % 49), 86 + j * 16, 43, 7, '#d7f3ff73')
      b(x + 117, 29, 8, 243, '#6b7588')
      b(x + 117, 31, 3, 238, '#9198a0')
    }
    b(0, 182, 640, 163, '#2f3549')
    b(0, 260, 640, 60, '#61423e')
    b(0, 49, 640, 9, '#8799a6')
    if (id === 'flete') don(144 + u * 77, 363, 3.51, 1, 'anda')
    else don(195, 410, 4.42, 1, 'cara')
    bag(id === 'flete' ? 334 : 430, id === 'flete' ? 268 - u * 33 : 267, 2.3, c)
    if (!is('flete')) {
      b(307, 201, 200, 45, '#ebe0b9')
      b(381, 201, 34, 45, '#666376')
      if (id === 'carga') {
        // Plano detalle de las dos manos sobre la mesa de carga.
        b(0, 0, 640, 360, '#553c36')
        for (let i = 0; i < 9; i++) {
          b(0, i * 44, 640, 39, '#815347')
          b(0, i * 44, 640, 2, '#b17c5a')
        }
        local(c, 320, 176, 1.67, -0.08)
        c.translate(-402, -219)
        b(298, 163, 212, 110, ink)
        b(302, 165, 204, 101, '#b9a381')
        b(303, 165, 202, 90, '#f3dfb2')
        for (let i = 0; i < 28; i++) b(305 + rnd(i) * 182, 168 + rnd(i + 23) * 79, 12, 2, '#d6ba8c')
        for (const x of [318, 393, 469]) {
          b(x, 165, 19, 99, '#686576')
          b(x + 2, 166, 3, 85, '#a5a4a8')
        }
        line(c, 150, 196, 309, 186, 39, '#a65843')
        line(c, 155, 188, 309, 183, 32, '#dd8953')
        for (let i = 0; i < 4; i++) {
          b(288, 164 + i * 10, 49 - i * 3, 11, '#964234')
          b(288, 164 + i * 10, 46 - i * 3, 8, '#f3ab6b')
        }
        const k = limit((u - 0.24) * 1.55),
          x = 484 - 151 * k,
          y = 207 - 57 * (1 - limit(u * 4)) - 12 * limit((u - 0.88) * 8)
        b(x, 207, 484 - x, 6, '#785743')
        p('#baa180', x, 209, 481, 209, 458, 215 + 12 * k)
        p(ice, x, 209, 482, 209, 465, 209 + 10 * k)
        for (let i = 0; i < 50 * k; i++)
          b(479 - rnd(i) * (479 - x), 210 + rnd(i + 58) * 13, 2, 2, ice)
        const ax = x + 185,
          ay = y - 39
        line(c, 695, 235, ax, ay, 65, '#8c493a')
        line(c, 695, 239, ax, ay, 49, '#de8652')
        line(c, 695, 217, ax, ay - 14, 15, '#f4b073')
        local(c, x, y, 1, -0.13 + 0.08 * Math.sin(k * 5))
        p(ink, -3, 0, 28, -22, 97, -22, 97, 1)
        p('#a6bacc', 0, -1, 31, -20, 91, -20, 91, -3)
        p(ice, 2, -1, 43, -8, 91, -8, 91, -3)
        b(87, -26, 103, 33, ink)
        b(94, -22, 89, 25, '#7b3d32')
        b(96, -20, 77, 4, '#cf744c')
        disc(c, 103, -10, 6, gold)
        disc(c, 103, -10, 3, ink)
        b(132, -34, 76, 34, '#bc6446')
        b(159, -48, 74, 42, '#db8e5f')
        b(168, -43, 72, 20, '#f3b274')
        for (let i = 0; i < 4; i++) {
          b(124 + i * 16, -29, 15, 34, '#8a4235')
          b(125 + i * 16, -30, 13, 30, '#e09763')
        }
        c.restore()
        c.restore()
      } else
        for (let i = 0; i < 136 * (1 - u); i++) {
          let a = rnd(i) * limit(u * 2) ** 0.45
          b(
            356 + Math.cos(i * 7) * a * 143 - 151 * limit(u * 2),
            220 - Math.sin(i) * a * 137 - 64 * u,
            3 + 12 * a,
            3 + 9 * a,
            '#fff9d9a6',
          )
        }
    }
  } else if (is('lluvia', 'nubes')) {
    weather(c, t, 232, 1)
    gradient(232, 128, ['#477f89', '#193556'])
    const k = id === 'nubes' ? u * 0.64 : 0.64 + u * 0.36
    for (let i = 0; i < 8; i++) keyIsland(c, i * 90, 249 + rnd(i) * 78, 0.39, i)
    plane(c, 320, 164 - 63 * k, 1.74 / (1 + 5 * k), 0.035 * Math.sin(t * 2), t)
    rain(c, t, 0.6)
  } else if (is('ruta', 'ballena')) {
    street(c, t, true)
    if (id === 'ruta') {
      b(131, 69, 9, 156, wood)
      b(427, 69, 9, 156, wood)
      b(102, 57, 361, 106, ink)
      b(106, 61, 353, 98, '#16877e')
      label('LEONIDA KEYS', 283, 111, 41, gold, true, 'Title')
      label('BIENVENIDOS A LOS CAYOS', 283, 137, 12, ice, true)
      truck(c, 449 + u * 78, 225 + u * 220, 0.47 + u * 3.5, '#283856', false, false, true)
    } else {
      b(279, 162, 51, 105, '#425572')
      b(287, 184, 16, 78, '#7ba6aa')
      b(229, 254, 157, 19, ink)
      local(c, 298, 142, 1, -0.19)
      p(
        '#132e52',
        -145,
        -9,
        -195,
        -73,
        -177,
        -12,
        -210,
        29,
        -145,
        11,
        -43,
        43,
        67,
        50,
        144,
        30,
        192,
        -2,
        199,
        -31,
        183,
        -57,
        143,
        -66,
        54,
        -65,
        -31,
        -48,
      )
      p(
        '#285989',
        -144,
        -5,
        -188,
        -61,
        -171,
        -10,
        -199,
        22,
        -144,
        7,
        -38,
        39,
        66,
        45,
        141,
        24,
        187,
        -6,
        193,
        -31,
        180,
        -51,
        140,
        -61,
        54,
        -61,
        -31,
        -43,
      )
      p('#508ebe', -129, 0, -16, -43, 80, -60, 155, -58, 113, -48, 3, -31)
      p('#a6d8db', -76, 21, 43, 13, 125, 3, 188, -16, 173, 2, 140, 23, 64, 44, -17, 39)
      for (let i = 0; i < 13; i++)
        line(c, 43 + 8 * i, 15 - i, 45 + 7 * i, 41 - i * 1.7, 2, '#6398ad')
      p('#163f66', 10, 2, 79, 3, 47, 44, -34, 75, -16, 54)
      p('#4280a2', 11, 6, 56, 6, 19, 42, -22, 65)
      disc(c, 116, -16, 8, ink)
      disc(c, 119, -19, 3, ice)
      line(c, 120, 1, 188, -19, 4, ink)
      c.restore()
      for (let i = 0; i < 45; i++) {
        const v = (t * 0.92 + rnd(i)) % 1
        b(
          386 + (rnd(i + 4) - 0.5) * 114 * v,
          63 - 40 * Math.sin(v * Math.PI) + 32 * v,
          3,
          4,
          '#ccffffbc',
        )
      }
      b(218, 227, 181, 31, ink)
      b(220, 229, 177, 26, '#216e82')
      label('WHALE KEY', 308, 249, 17, ice, true, 'Title')
      actor('coral', 62 + u * 85, 300, 'walk', 3, s * 6, 1.44)
      actor('nico', 491, 305, 'drink', 1, t * 4, 1.55)
      actor('mara', 623 - 66 * u, 306, 'walk', 1, s * 7, 1.53)
    }
  } else if (id === 'playa') beach(c, 265 + u * 1.97)
  else if (id === 'salto') {
    sea(c, t)
    p('#875048', 0, 190, 330, 116, 330, 148, 0, 255)
    p('#e9ae84', 0, 184, 330, 112, 323, 123, 0, 201)
    if (u < 0.32) {
      const x = 176 + u * 446
      actor('nico', x, 186 - 0.217 * x, 'walk', 3, t * 9, 0.99)
    } else {
      const k = limit((u - 0.32) / 0.53),
        x = 319 + 133 * k,
        y = 86 - 54 * k + 248 * k * k
      c.save()
      c.beginPath()
      c.rect(0, 0, 640, 261)
      c.clip()
      local(c, x, y, 1, k * 2.82)
      actor('nico', 0, 32, 'dive', 3, t * 5, 0.99)
      c.restore()
      c.restore()
      if (k > 0.84) {
        const v = limit((k - 0.84) * 4.5 + Math.max(0, u - 0.85) * 2)
        for (let i = 0; i < 88; i++)
          b(
            445 + (rnd(i) - 0.5) * 181 * v,
            261 - Math.sin(v * Math.PI) * rnd(i + 5) * 92,
            7,
            6,
            ice,
          )
        b(432 - 84 * v, 261, 27 + 164 * v, 4, '#b7ecee')
      }
    }
  } else if (
    is(
      'cayos',
      'arranque',
      'pasada',
      'bulto',
      'mangle',
      'amariza',
      'pantalan',
      'bajan',
      'suben',
      'motor',
      'bahia',
    )
  ) {
    const night = group === 'marina',
      storm = group === 'pista' || id === 'amariza'
    sea(c, t, night, storm)
    if (id === 'amariza') {
      const k = limit(u * 1.52),
        z = 0.79 - u * 0.32,
        yy = 137 + k * 100 - 47 * u
      hangarPier(c, 512, 181)
      plane(c, 320, yy, z, 0.05 * Math.sin(t * 3) * (1 - k), t)
      if (k > 0.87)
        for (let i = 0; i < 135; i++) {
          const v = (rnd(i) + t * 2) % 1
          b(
            320 + (i % 2 ? -1 : 1) * (37 * z + v * 135),
            yy + 50 * z + v * 60 - rnd(i + 4) * 19,
            10,
            4,
            ice,
          )
        }
      b(0, 0, 640, 360, '#171d495a')
    } else if (is('pantalan', 'bajan', 'suben', 'motor')) {
      const moving = is('motor')
      const xx = 217
      if (!moving) {
        plane(c, xx, 209 + drift, 1.77, -0.012, 0, true)
        if (id !== 'pantalan') {
          b(167, 188 + drift, 39, 50, ink)
          b(170, 190 + drift, 31, 45, '#334659')
          b(169, 227 + drift, 36, 4, ice)
          line(c, 179, 236 + drift, 165, 271, 4, ink)
          line(c, 201, 236 + drift, 187, 271, 4, ink)
          for (let k = 0; k < 4; k++) b(177 - k * 4, 239 + drift + k * 8, 23, 3, ice)
        }
      }
      if (moving) {
        const z = 1.31 - u * 0.62,
          y = 223 - u * 40
        for (let i = 0; i < 104; i++) {
          const v = (rnd(i) + t * 1.5) % 1
          b(
            320 + (i % 2 ? -1 : 1) * (37 * z + v * 165),
            y + 48 * z + v * 79 - rnd(i + 4) * 23,
            10,
            4,
            ice,
          )
        }
        plane(c, 320, y + drift, z, 0, t)
        rain(c, t, 0.5)
      } else {
        platform(267)
        if (id === 'bajan') {
          const k = limit((u - 0.24) * 1.32)
          if (u > 0.24)
            don(181 + k * 203, 268 + 26 * limit(k * 3), 1.45 + 0.47 * limit(k * 3), 1, 'anda')
          j(199 + u * 279, 272 + 29 * limit(u * 4), 1.52 + 0.58 * limit(u * 4), 1, 'anda')
        }
        if (id === 'suben') {
          const k = limit(u * 1.44),
            climb = limit((u - 0.68) * 3.2)
          if (k < 1)
            don(
              408 - k * 226,
              301 - 42 * limit((k - 0.75) * 4),
              1.94 - 0.6 * limit((k - 0.75) * 4),
              -1,
              'anda',
            )
          j(505 - u * 318, 294 - 42 * climb, 1.98 - 0.6 * climb, -1, 'anda')
        }
      }
      if (night) b(0, 0, 640, 360, '#171d495a')
    } else {
      if (id === 'bahia') {
        speed(c, -76 + u * 727, 264, 0.86, t)
      } else {
        if (is('pasada', 'bulto')) {
          const k = id === 'pasada' ? u * 0.6 : 0.6 + u * 0.4
          plane(c, 320, 101 - k * 26, 1.28 / (1 + 3 * k), 0.03, t)
        }
        const xx = is('arranque', 'cayos') ? 135 + u * 304 : 205,
          yy = 258 + drift
        // Mantener a ambos tripulantes sobre la misma cubierta.
        const z = id === 'cayos' ? 0.72 : 1
        local(c, xx, id === 'cayos' ? 273 : yy, z)
        const wave = Math.sin(t * 4) * 3
        j(59, wave - 22, 1.17, -1, 'quieto')
        cal(-51, wave - 16, 1.24, 1, 'pilota')
        speed(c, 0, 0, 1, t)
        c.restore()
      }
      if (id === 'cayos') {
        c.save()
        c.translate(0, -8)
        lettering(c)
        c.restore()
      }
    }
  } else if (is('caiman')) {
    sea(c, t)
    for (let i = 0; i < 95; i++)
      b(rnd(i) * 640, 162 + rnd(i + 3) * 160, 3 + (i % 11), 4, i % 3 ? '#7fa04f' : '#bfd482')
    gradient(175, 185, ['#448675', '#1d4d4a'])
    for (let i = 0; i < 260; i++) {
      let x = rnd(i) * 670,
        y = 178 + rnd(i + 2) * 158
      b(x, y, 4 + 18 * rnd(i + 8), 2, '#9da95c')
      if (i % 5 === 1) line(c, x, y, x - 4, y - rnd(i) * 46, 2, '#2d6238')
    }
    local(c, 325 - u * 192, 222 + drift, 1.37)
    for (let i = 57; i >= 0; i--) {
      const y = Math.sin(i * 0.15 - t * 3) * i * 0.23,
        h = i < 12 ? 7 : Math.max(3, 21 - i * 0.34)
      b(i * 5, y - h, 7, 2 * h, '#233434')
      b(i * 5, y - h + 2, 6, h * 1.6, '#465f45')
      b(i * 5, y - h + 2, 2, h * 0.53, '#758459')
    }
    p('#263732', -56, -8, -46, -13, 17, -15, 37, -23, 53, -21, 76, -8, 84, 10, -33, 12, -56, 5)
    p('#798e51', -53, -7, -42, -10, 21, -13, 39, -20, 53, -17, 61, -8, 28, -3, -42, -1)
    p('#b5b57a', -50, 3, 34, 3, 55, 0, 41, 8, -36, 9)
    for (let i = 0; i < 13; i++) p(ice, -42 + i * 6, 1, -40 + i * 6, 5, -38 + i * 6, 1)
    for (let i = 0; i < 14; i++) b(65 + i * 6, -16 + Math.sin(i) * 4, 4, 5, '#adb561')
    b(-44, -12, 6, 4, ink)
    b(43, -16, 11, 7, ink)
    b(45, -15, 7, 5, gold)
    b(48, -15, 2, 5, ink)
    for (let i = 0; i < 55; i++)
      b(-72 + rnd(i) * 382, 8 + rnd(i + 6) * 9, 21, 2, i % 2 ? '#438579' : '#99b583')
    b(-84, 9, 63, 2, ice)
    b(-66, 13, 41, 1, ice)

    c.restore()
  } else if (id.startsWith('bino')) {
    const n = Number(id.slice(-1)),
      x = 207
    sea(c, t)
    for (let k = 0; k < 21; k++) palm(k * 34, 205, 61 + rnd(k) * 111, k)
    b(0, 201, 640, 11, '#204b4c')
    for (let k = 0; k < 128; k++) {
      const yy = 181 + rnd(k) * 20
      b(k * 5, yy, 8, 208 - yy, '#195153')
      b(k * 5, yy - 3, 9, 9, k % 2 ? '#397558' : '#5d9058')
    }
    b(0, 210, 640, 3, '#d1bb7e')
    plane(c, x, 178 + drift * 0.65, 1.19, 0.008 * Math.sin(t), 0, true)
    platform(238)
    b(340, 66, 7, 175, wood)
    b(523, 66, 7, 175, wood)
    b(326, 67, 216, 39, '#43313b')
    label('SUNRISE RV PARK', 434, 92, 16, gold, true, 'Title')
    // Una única maleta. Los cuadros de intercambio comparten el mismo punto de agarre.
    const k = n - 1 + u,
      advance = limit(k - 5),
      meet = limit(k - 1)
    const z = 1.6,
      a = 192 + 108 * meet + 131 * advance,
      leader = 374 + 131 * advance
    const guard = 120 + 91 * limit(k - 3) + 131 * advance
    cast(
      'Kingfisher',
      guard,
      245,
      1.51,
      1,
      n === 4 || n === 6 ? 'anda' : k >= 3 ? 'arma' : 'quieto',
      'pañuelo',
    )
    const exchange = k >= 1.82 && k < 2.68,
      handed = k >= 2.25
    const pose = Math.round(7 * limit(1 - Math.abs(k - 2.25) / 0.43))
    const clock = Math.floor(t * 9) % 8
    const carrier = exchange ? 'exchange' : n === 2 || n === 6 ? 'haul' : 'hold'
    const frame = exchange ? pose : clock
    actor(
      'donDust',
      a,
      245,
      exchange || !handed ? carrier : n === 6 ? 'walk' : n === 4 ? 'talk' : 'idle',
      3,
      frame,
      z,
    )
    actor('receiver', leader, 245, exchange || handed ? carrier : 'idle', n === 6 ? 3 : 1, frame, z)
    const v = exchange ? [0, 0.08, 0.24, 0.49, 0.7, 0.88, 0.97, 1][pose] : 0
    const reach = 14 + Math.round(9 * v)
    const wrist =
      59 -
      Math.round(11 * v) +
      (carrier === 'haul' ? Math.round(Math.sin((clock * Math.PI) / 4)) : 0)
    bag((handed ? leader : a) + (handed ? -1 : 1) * reach * z, 245 + (wrist - 88) * z + 15, 0.45, c)
    c.beginPath()
    c.rect(-16, -10, 680, 400)
    c.ellipse(321, 170, 269, 133, 0, 0, Math.PI * 2)
    c.fillStyle = '#050611'
    c.fill('evenodd')
    for (let i = -5; i <= 5; i++) {
      b(110, 169 + i * 16, i === 0 ? 22 : 8, 1, ink)
      b(519, 169 + i * 16, i === 0 ? 22 : 8, 1, ink)
    }
    b(308, 169, 25, 1, ink)
    b(320, 157, 1, 25, ink)
  } else if (is('volante', 'fierro')) {
    sea(c, t)
    for (let i = 0; i < 72; i++)
      b(245 + rnd(i) * 220, 168 + ((i * 12 + t * 64) % 116), 12, 3, '#c7fff2a0')
    local(c, 0, drift)
    p('#294056', 0, 220, 320, 171, 640, 220, 640, 350, 0, 350)
    p('#edd39c', 0, 236, 322, 180, 640, 236, 640, 330, 0, 330)
    person(c, 'Cal', 392, 280, 2.62, 1, t, 'pilota', speaker === 'Cal', 'frente')
    b(310, 181, 166, 108, ink)
    b(315, 186, 156, 102, '#698092')
    b(315, 188, 156, 8, ice)
    b(326, 208, 134, 73, '#e7dabe')
    for (let i = 0; i < 6; i++) b(349, 218 + i * 9, 91, 4, '#87979a')
    actor(
      'duval',
      163 + 12 * u,
      402,
      id === 'volante' ? 'talk' : 'drawgun',
      3,
      id === 'volante' ? t * 5 : limit(u * 1.6) * 7,
      4.09,
    )
    b(0, 289, 640, 35, '#22435a')
    b(0, 288, 640, 7, ice)
    c.restore()
  } else if (group === 'inicio' || is('prisma', 'jason')) {
    sea(c, t)
    p(ink, 0, 254, 315, 177, 640, 248, 640, 360, 0, 360)
    p('#f2dec1', 0, 259, 315, 184, 640, 254, 640, 360, 0, 360)
    b(237, 110, 171, 176, '#497988')
    b(242, 113, 159, 169, '#dedbbd')
    b(250, 123, 143, 82, '#c1ccc0')
    b(262, 136, 39, 13, ink)
    {
      disc(c, 311, 172, 27, ink)
      disc(c, 311, 172, 20, '#698594')
    }
    if (id === 'cal') cal(345 - u * 13, 497 + drift, 5.31)
    else if (id === 'brinda') cal(323, 442 + drift, 4.86, -1, 'bebe')
    else if (id === 'jason') j(296 + u * 14, 513 + drift, 5.52)
    else if (id === 'prisma') actor('duval', 241 + u * 24, 453 + drift, 'binocular', 3, t * 5, 4.97)
    else {
      j(163 + u * 22, 338 + drift, 3.31, 1, id === 'lata' ? 'bebe' : 'habla')
      cal(459, 380 + drift, 3.61, -1)
    }
    b(0, 295, 640, 15, ice)
    b(0, 310, 640, 44, '#1d415b')
  } else if (is('camp', 'entrada') || group === 'rescate') {
    trailer(c, t)
    if (is('camp', 'entrada')) {
      b(17, 118, 8, 159, wood)
      b(4, 134, 215, 65, '#304b42')
      label('SUNRISE', 111, 168, 24, gold, true, 'Title')
      label('RV PARK', 111, 189, 14, ice, true)
      j(id === 'camp' ? 86 + 154 * u : 240, 312, 1.96, 1, id === 'camp' ? 'anda' : 'arma')
      if (id === 'entrada') cast('Kingfisher', 489, 263, 1.6, -1, 'arma')
    } else if (id === 'herido') don(338, 487, 5.16, -1, 'habla')
    else {
      const run = id === 'huida',
        help = id === 'auxilio'
      const lift = run ? 1 : help ? limit((u - 0.22) * 1.65) : 0
      const reach = help ? limit(u * 3) : 0
      j(
        run ? 276 + u * 173 : help ? 224 + reach * 52 : 92 + 132 * u,
        306,
        2.58,
        1,
        help && reach === 1 ? 'apunta' : 'anda',
      )
      c.save()
      c.beginPath()
      c.rect(0, 0, 640, 307)
      c.clip()
      don(
        run ? 379 + u * 164 : 391 - 12 * lift,
        303 + 42 * (1 - lift),
        2.47,
        run ? 1 : -1,
        run ? 'anda' : lift < 0.8 ? 'sueño' : 'habla',
      )
      c.restore()
    }
  } else if (group === 'tormenta' || id === 'nervios') {
    cockpit(c, id, t, speaker)
  } else if (group === 'marina') {
    if (id === 'pasarela') {
      approach(c, t, u)
      j(77 + 169 * u, 280, 2.24, 1, 'anda')
      don(228 + 152 * u, 289, 2.45, 1, 'anda')
      b(0, 0, 640, 360, '#04344455')
      for (let i = 0; i < 4; i++) b(i * 301 + 161 - u * 527, 0, 21, 320, '#080f1be3')
    } else if (id === 'impactos') inspection(c, t, u)
    else if (id === 'camioneta') {
      street(c, t)
      for (let i = 0; i < 6; i++) {
        const x = i * 180 - 223 * u
        b(x, 191, 6, 69, wood)
        b(x - 6, 187, 18, 9, ice)
        b(x, 216, 180, 5, wood)
      }
      truck(c, 725 - 223 * u, 250, 1.94)
      j(216 + 35 * u, 314, 2.94, 1, 'anda')
      cal(64 + 35 * u, 323, 2.72, 1, 'anda')
    } else if (is('espera', 'parking', 'parking2', 'pickup')) {
      street(c, t)
      truck(c, id === 'espera' ? 725 : 502, 250, 1.94)
      const off = id === 'pickup' ? u * 205 : id === 'espera' ? -35 : 0
      j(251 + off, 314, 2.94, id === 'pickup' ? 1 : -1, id === 'pickup' ? 'anda' : undefined)
      cal(99 + off, 323, 2.72, 1, id === 'pickup' ? 'anda' : undefined)
    } else {
      hangar(c, t)
      // Mantener el eje del diálogo. Brian llega por la derecha, Jason queda a la izquierda.
      if (id === 'porton' || id === 'taller') {
        const k = id === 'porton' ? u : 1
        const z = 1.48 + k * 0.82
        actor(
          'brian',
          420 + 57 * k,
          231 + 61 * k,
          id === 'porton' ? 'walk' : u < 0.49 ? 'point' : 'talk',
          id === 'porton' && u < 0.61 ? 0 : 1,
          t * 7,
          z,
        )
        j(43 + k * 54, 301, 2.33, 1, k < 1 ? 'anda' : 'quieto')
        don(174 + k * 78, 303, 2.43, 1, k < 1 ? 'anda' : 'quieto')
        if (id === 'porton') {
          const edge = 317 - 318 * limit(u * 1.7)
          for (let y = edge; y > -12; y -= 11) {
            b(0, y, 640, 11, '#171e2c')
            b(0, y, 640, 2, '#403442')
          }
          b(0, edge, 640, 6, ink)
          glow(443, 91, 177, '#ffba5c4a')
        }
      } else if (id === 'brian') {
        don(44, 634, 6.7, 1, 'quieto')
        actor('brian', 408 - 21 * u, 468, 'talk', 1, t * 5, 5.16)
      } else if (id === 'don' || id === 'confiesa' || id === 'gracias') {
        if (id === 'don') don(224 + 13 * u, 478, 5.12, 1, 'habla')
        else j(228, 462, 4.93, 1, 'habla')
        actor('brian', 588, 589, 'idle', 2, t * 4, 6.31)
      } else if (id === 'aparte' || id === 'escalera') {
        const leave = id === 'escalera'
        don(513, 245, 1.58, 1, 'sueño')
        const q = limit(u * 1.5)
        j(128 + (leave ? 101 : q * 101), 309, 2.61, 1, !leave && q < 1 ? 'anda' : 'quieto')
        actor(
          'brian',
          433 + (leave ? u * 236 : 66 * (1 - q)),
          308,
          (leave && u > 0.18) || (!leave && q < 1) ? 'walk' : 'talk',
          leave && u > 0.18 ? 3 : 1,
          t * 8,
          2.85,
        )
      } else {
        const strike = id === 'golpe',
          after = id === 'regaño'
        const wind = limit((s - 0.64) / 0.7),
          hit = strike ? limit((s - 1.04) * 6) : after ? 1 : 0
        const lunge = strike ? limit(s * 1.42) * (1 - limit((s - 1.4) * 1.7)) : 0
        const shake = strike ? Math.sin(s * 73) * 5 * limit(1 - Math.abs(s - 1.08) * 5) : 0
        j(97, 301, 2.32, 1, id === 'pago' ? 'apunta' : 'quieto')
        don(
          281 - hit * 42 + shake,
          303 + Math.sin(hit * Math.PI) * 22,
          2.55,
          1,
          id === 'pago' || id === 'billete'
            ? 'paga'
            : hit > 0
              ? 'sueño'
              : speaker === 'Donnie'
                ? 'habla'
                : 'quieto',
        )
        const bx = 455 - lunge * 83
        if (strike) actor('brian', bx, 302, 'punch', 1, wind * 7, 2.68)
        else bri(bx, 302, 2.62, -1, after || id === 'billete' ? 'apunta' : 'quieto')
        if (id === 'billete' || id === 'pago') {
          const k = id === 'pago' ? 0 : limit(u * 1.7)
          local(c, 345 + 68 * k, 180 + 12 * k, 1, -0.18 + k * 0.4)
          b(-19, -9, 39, 20, ink)
          b(-17, -8, 35, 16, '#8fc795')
          b(-3, -9, 7, 18, '#fff1c4')
          c.restore()
        }
      }
      b(0, 0, 640, 360, '#db691024')
    }
  } else if (group === 'despedida') {
    street(c, t)
    if (is('ventana', 'chau', 'adentro', 'solo')) {
      const close = is('adentro', 'solo')
      local(c, close ? -166 : 0, close ? -20 : 0, close ? 1.17 : 1)
      p(ink, 86, 256, 228, 34, 640, 34, 640, 340, 86, 340)
      p('#2c4358', 239, 62, 577, 62, 577, 226, 151, 226)
      b(493, 125, 59, 126, '#131526')
      b(495, 120, 55, 31, '#4c4b5b')
      c.save()
      c.beginPath()
      c.rect(233, 60, 344, 169)
      c.clip()
      actor('duval', 432, 374, 'talk', 1, t * 5, 3.64)
      c.restore()
      b(208, 36, 432, 14, '#477e81')
      b(237, 50, 403, 5, '#adc4ae')
      b(568, 55, 18, 208, '#305760')
      b(0, 223, 640, 108, '#246368')
      b(0, 224, 640, 8, '#82aba3')
      b(0, 234, 640, 6, ink)
      b(486, 255, 63, 15, ink)
      b(493, 256, 52, 7, '#9bb1b9')
      b(558, 241, 4, 99, '#17344a')
      b(208, 186, 47, 38, ink)
      b(213, 191, 38, 21, '#87a8ad')
      c.restore()
      if (id !== 'solo')
        cal(
          151 - (id === 'chau' ? u * 59 : 0),
          392,
          4,
          1,
          id === 'chau' && u > 0.56 ? 'anda' : 'habla',
        )
    } else {
      const roll = id === 'calle' ? (1 - limit(u * 1.2)) ** 2 : 0
      truck(
        c,
        310,
        302 + 173 * roll,
        2.59 + 2.43 * roll,
        '#296269',
        true,
        id === 'calle' && u > 0.41,
      )
      if (id === 'baja') cal(444 + u * 82, 307, 2.4, 1, 'anda')
    }
  } else if (is('hamlet', 'lu', 'cola', 'vecina', 'central')) {
    prison(c)
    if (is('cola', 'vecina')) {
      cast('Vecina', 519 - u * 40, 329, 2.81, -1, 'apunta')
      actor('hamRae', 603, 313, 'idle', 1, t * 3, 2.08)
    }
    const lx = id === 'lu' ? 331 : 242,
      ly = id === 'lu' ? 537 : 407,
      z = id === 'lu' ? 6.03 : 4.48
    // Cable en espiral y auricular de pared de Hamlet.
    b(97, 119, 25, 118, '#505855')
    for (let i = 0; i < 43; i++) {
      const k = i / 42
      const x = 102 + (lx - 6 * z - 102) * k,
        y = 207 + (ly - z * 49 - 207) * k + 74 * Math.sin(k * Math.PI)
      b(x, y + (i % 2) * 3, 6, 6, ink)
    }
    actor('luCall', lx, ly, 'phone', 1, t * 4, z)
    b(0, 0, 640, 360, '#51582229')
  } else if (
    is('casa', 'escalones', 'puerta', 'balcon', 'noche', 'cuelga', 'arriba', 'sol', 'entra', 'sale')
  ) {
    const day = group === 'manana'
    sea(c, t, !day)
    if (is('casa', 'escalones', 'sale')) arrival(c, id, t, u)
    else if (is('arriba', 'sol')) rooftop(c, t, u, id === 'arriba')
    else if (id === 'entra') {
      house(c, t, true, limit((u - 0.39) * 3.1))
      actor(
        'duval',
        341 + 101 * limit(u * 1.45),
        205 - 12 * limit((u - 0.7) * 3.3),
        'walk',
        u > 0.65 ? 2 : 3,
        t * 8,
        1.55,
      )
    } else if (id === 'puerta') {
      house(c, t, false, limit((u - 0.49) * 2.3))
      actor(
        'duval',
        347 + 69 * limit(u * 1.68),
        205,
        u < 0.6 ? 'walkphone' : 'phone',
        3,
        t * 6,
        1.52,
      )
    } else {
      for (let i = 0; i < 9; i++) b(35 + i * 85, 217, 12, 110, '#673e43')
      b(0, 211, 640, 12, '#a4654c')
      b(0, 212, 640, 3, '#f5a766')
      palm(52, 284, 196, 2)
      b(546, 0, 94, 310, '#273446')
      for (let i = 0; i < 19; i++) b(546, i * 17, 94, 4, '#415564')
      glow(579, 55, 167, '#ffbf725d')
      const lower = id === 'cuelga' && u > 0.69
      actor(
        'duval',
        id === 'noche' ? 363 : 317,
        408,
        lower ? 'answer' : 'phone',
        1,
        lower ? 7 * (1 - limit((u - 0.69) / 0.23)) : t * 5,
        id === 'noche' ? 4.41 : 4.04,
      )
    }
    if (!day) b(0, 0, 640, 360, '#13153a20')
  } else if (is('sms', 'buzon', 'cobro')) {
    street(c, t, true)
    truck(c, 113, 242, 1.73)
    const read = id === 'sms',
      paid = id === 'cobro'
    b(455, 195, 16, 103, '#593640')
    b(458, 200, 7, 94, '#9f6442')
    b(403, 162, 116, 47, ink)
    b(412, 151, 100, 18, ink)
    b(410, 165, 104, 39, '#758c9a')
    b(414, 155, 93, 18, '#96afae')
    b(406, 168, 40, 35, ink)
    b(411, 161, 29, 7, ink)
    if (read) b(409, 168, 34, 34, '#41647a')
    else {
      b(369, 200, 75, 7, ink)
      b(369, 200, 72, 3, '#9cb4b6')
    }
    b(484, 137, 5, 46, '#dd3c30')
    b(484, 134, 23, 13, '#f9563b')
    if (!paid) {
      b(401, 189, 41, 10, ice)
      b(416, 189, 7, 10, '#5c8b82')
    }
    if (read) actor('duval', 255 + u * 38, 304, 'answer', 3, 1, 2.56)
    else j(paid ? 338 - u * 27 : 310 + u * 31, 304, 2.45, 1, paid ? 'paga' : 'apunta', 'casa')
    if (paid) {
      label('+$220', 454, 109 + drift, 27, ink, true, 'Title')
      label('+$220', 454, 107 + drift, 27, mint, true, 'Title')
    }
  } else if (is('alba', 'llegadaBrian', 'grito', 'encargo')) {
    driveway(c, t, id, u)
  } else if (id === 'techo') {
    gradient(0, 360, ['#261c2a', '#745245'])
    for (let i = 0; i < 9; i++) b(60 + i * 78, 0, 19, 360, '#382732')
    for (let i = 0; i < 4; i++) {
      local(c, 320, 163, 1, (i * Math.PI) / 2 + t * 4)
      b(0, -13, 191, 26, '#9e6544')
      c.restore()
    }
    disc(c, 320, 163, 31, ink)
    disc(c, 320, 163, 26, '#704332')
    disc(c, 320, 163, 16, '#f7d49c')
    glow(320, 163, 111, '#ffc56766')
    line(c, 331, 177, 342, 219, 1, ink)
    disc(c, 342, 221, 4, gold)
    for (let i = 0; i < 26; i++)
      b((rnd(i) * 640 + t * 7) % 640, 90 + rnd(i + 12) * 195, 2, 2, '#ffdb963a')
  } else {
    const day = group === 'manana'
    kitchen(c, day)
    if (is('chuck', 'cuelgam')) {
      const dial = id === 'chuck' && s < 0.94,
        lower = id === 'cuelgam' && s > dur - 0.56
      actor(
        'duval',
        id === 'chuck' ? 252 : 306,
        400,
        dial || lower ? 'answer' : 'phone',
        3,
        dial ? (7 * s) / 0.94 : lower ? 7 * limit((dur - s) / 0.52) : t * 4,
        4.26,
      )
    } else if (day) {
      j(
        255,
        402,
        4.15,
        1,
        id === 'leche' ? 'bebe' : id === 'ropa' ? 'saluda' : 'llama',
        id === 'leche' || (id === 'ropa' && u < 0.45) ? 'sol' : 'casa',
      )
      if (id === 'ropa' && u > 0.34 && u < 0.55) b(0, 0, 640, 360, '#dddcd473')
    } else if (id === 'pecera') {
      for (let i = 0; i < 13; i++) {
        const h = (t * 11 + i * 9) % 52
        b(21 + rnd(i) * 123, 295 - h, 2, 2, '#b7fee4')
      }
      const swim = 89 + Math.sin(t) * 38
      b(swim, 256 + drift, 23, 10, '#ffb938')
      b(swim + 16, 258 + drift, 3, 3, ink)
      j(420 - 105 * u, 350, 3.52, -1, 'llama')
    } else if (id === 'sonrisa') j(284, 526, 5.72, 1, 'llama')
    else actor('duval', 226 + 75 * u, 347, 'walkphone', 3, t * 5, 3.81)
  }
  c.restore()
  phone(c, group, shot, s, t)
  // Bordes, barras y texto quedan fuera del movimiento de cámara.
  for (let i = 0; i < 5; i++) {
    b(i * 6, 0, 6, 360, '#0b092011')
    b(634 - i * 6, 0, 6, 360, '#0b092011')
  }
  b(0, 0, 640, 19, '#080914')
  b(0, 311, 640, 49, '#080914')
  if (text && id !== 'sms') {
    const faces: Record<string, number> = {
      Jason: 0,
      Lucía: 1,
      Cal: 2,
      Brian: 3,
      Donnie: 4,
      Reclusa: 19,
      Kingfisher: 32,
    }
    const name = speaker || '',
      n = faces[name],
      col = name === 'Lucía' || name === 'Cal' ? pink : gold
    if (n !== undefined) {
      b(12, 315, 40, 40, '#493659')
      portrait('radio' + n, 12, 315, 40)
    } else {
      disc(c, 32, 335, 17, '#41355d')
      label(id === 'cobro' ? '$' : '☎', 32, 341, 16, ice, true)
    }
    b(54, 315, 2, 40, col)
    label(name.toUpperCase(), 65, 328, 10, col)
    c.font = '11px Space'
    const words = text.split(' '),
      rows = ['']
    for (const word of words) {
      let i = rows.length - 1
      const next = (rows[i] + ' ' + word).trim()
      if (c.measureText(next).width > 450) rows.push(word)
      else rows[i] = next
    }
    rows.forEach((row, i) => label(row, 65, rows.length === 1 ? 346 : 341 + i * 12, 11, ice))
  }
  if (s < 0.13 && (s === t || is('alba', 'casa', 'pasarela', 'noche', 'entrada'))) {
    c.save()
    c.globalAlpha = limit(1 - s / 0.13)
    b(0, 0, 640, 360, ink)
    c.restore()
  }
}

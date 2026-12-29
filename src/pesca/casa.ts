import { actor, box as b, glow, label, poly as p } from '../arte'
import { palm } from '../costa'
import { type C, disc, weather, ice, ink, limit, line, local, rnd, truck } from './taller'

export function house(c: C, t: number, day: boolean, open = 0) {
  // Fachada sobre pilotes. Los nueve escalones terminan en la cota del porche.
  for (let i = 0; i < 5; i++) {
    b(350 + i * 73, 192, 14, 145, ink)
    b(351 + i * 73, 196, 5, 139, '#695054')
  }
  b(344, 37, 296, 169, day ? '#548f88' : '#223750')
  for (let j = 0; j < 19; j++) {
    b(346, 42 + 8 * j, 294, 2, day ? '#89c4a2' : '#324f60')
    b(346, 44 + 8 * j, 294, 1, day ? '#3a726f' : '#172a40')
  }
  p(ink, 291, 48, 389, 3, 628, 3, 720, 48)
  b(301, 45, 361, 11, '#553544')
  b(300, 45, 351, 3, '#e49e75')
  b(332, 54, 9, 147, day ? '#fde6b3' : '#825256')
  b(342, 55, 3, 139, '#bf8863')
  b(407, 74, 75, 124, ink)
  b(412, 79, 65, 117, day ? '#504344' : '#f8b45c')
  const w = 64 * (1 - open * 0.87)
  b(412, 79, w, 117, day ? '#346063' : '#643d41')
  b(417, 85, w * 0.82, 49, ink)
  for (let i = 0; i < 6; i++)
    b(
      419 + (i % 3) * w * 0.26,
      87 + 23 * Math.floor(i / 3),
      w * 0.22,
      21,
      day ? '#72b5ba' : '#ffb863',
    )
  b(408 + w, 149, 5, 5, '#ffce7c')
  b(507, 79, 108, 79, ink)
  for (let j = 0; j < 4; j++) {
    const x = 513 + j * 25
    b(x, 85, 21, 66, day ? '#79acb0' : '#ef9256')
    for (let i = 0; i < 6; i++) b(x, 87 + i * 6, 21, 3, '#683e4499')
  }
  b(503, 157, 116, 6, '#b27559')
  b(366, 119, 30, 17, ink)
  label('217', 381, 131, 10, ice, true)
  for (let i = 0; i < 9; i++) {
    const x = 322 + i * 38
    b(x, 54, 2, 8 + (i % 2) * 5, ink)
    b(x - 1, 62 + (i % 2) * 5, 5, 5, '#ffe297')
    if (!day) glow(x, 63 + (i % 2) * 5, 21, '#ffb34981')
  }
  b(365, 81, 22, 6, ink)
  b(369, 87, 14, 15, '#fff1ba')
  if (!day) {
    glow(376, 96, 104, '#ffba50ab')
    glow(552, 116, 92, '#ff9e3944')
  }
  for (let j = 0; j < 6; j++) b(338, 194 + j * 5, 318, 4, j % 2 ? '#72464a' : '#aa6c51')
  b(340, 218, 310, 9, ink)
  b(0, 281, 640, 83, day ? '#c5ab72' : '#232339')
  for (let i = 0; i < 9; i++) {
    const x = 188 + i * 18,
      y = 290 - i * 10
    b(x, y, 28, 12, '#603c41')
    b(x, y, 28, 4, '#d58e62')
    if (i % 2 === 0) b(x + 6, y - 43, 5, 43, '#7c4942')
  }
  line(c, 187, 250, 347, 161, 6, '#bf805b')
  for (let i = 0; i < 7; i++) b(498 + 22 * i, 161, 7, 45, '#834a42')
  b(495, 159, 145, 6, '#e8a673')
  palm(46, 267, 208, 6)
  for (let j = 0; j < 145; j++)
    b(rnd(j) * 640, 282 + rnd(j + 1) * 37, 4 + rnd(j + 2) * 9, 2, '#caa58133')
  for (let j = 0; j < 2; j++) b(188 + j * 18, 290 - j * 10, 28, 4, '#d58e62')
  for (let i = 0; i < 20; i++) {
    const x = 360 + 15 * i,
      y = 266 + rnd(i) * 21
    b(x, y, 26, 294 - y, day ? '#316452' : '#112334')
    b(x, y, 19, 7, day ? '#659652' : '#214353')
    if (i % 3 === 0) b(x + 3, y - 2, 5, 4, '#de7684')
  }
}
export function arrival(c: C, id: string, t: number, u: number) {
  const day = id === 'sale',
    park = id === 'casa'
  const step = day ? limit(1 - u) : park ? 0 : limit(u / 0.66)
  const q = step * 9
  const x = 195 + q * 17,
    y = 291 - q * 10
  const arrive = park ? 1 - (1 - limit(u / 0.49)) ** 2 : 1
  house(c, t, day, day ? 1 - limit(u * 5) : 0)
  const roll = 1 - arrive
  const exit = limit((u - 0.42) / 0.43),
    open = limit(exit * 4) * limit((1 - exit) * 4)
  if (park && exit > 0) {
    const k = limit((exit - 0.13) / 0.62)
    const frame = Math.floor(k * 7)
    const lean = [0, 0, 2, 5, 6, 4, 1, 0][frame],
      dip = [11, 11, 12, 11, 8, 3, 0, 0][frame]
    actor('duval', 136 + 59 * k + lean, 291 + dip, k < 1 ? 'walk' : 'idle', 3, k * 7, 1.52)
  }
  truck(c, 101, 302 + 177 * roll, 1.57 + 2.21 * roll, '#296269', true, park && u > 0.21 && u < 0.57)
  if (park) {
    if (open > 0) {
      local(c, 166, 279)
      c.scale(open, 1)
      p(ink, -5, 0, -4, -77, 31, -73, 51, -42, 51, -1)
      p('#549399', 0, -5, 0, -72, 29, -69, 46, -40, 46, -5)
      p('#203c50', 3, -43, 3, -68, 26, -66, 40, -43)
      b(0, -37, 46, 31, '#215056')
      b(30, -31, 12, 4, ice)
      b(41, -10, 5, 4, '#ff563e')
      c.restore()
    }
  } else if (day || u < 0.66) {
    actor(
      'duval',
      x,
      y - 2 * Math.abs(Math.sin(q * Math.PI)),
      'walk',
      day ? 1 : 3,
      day ? 36 - q * 4 : q * 4,
      1.52,
    )
  } else {
    const frame = limit((u - 0.66) / 0.21)
    actor(
      'duval',
      347,
      205,
      frame < 1 ? 'answer' : 'phone',
      3,
      frame < 1 ? frame * 7.99 : t * 4,
      1.52,
    )
  }
}
export function rooftop(c: C, t: number, u: number, fix: boolean) {
  for (let i = 0; i < 4; i++) palm(40 + 183 * i, 253, 108 + rnd(i) * 93, i)
  line(c, 541, 211, 541, 60, 5, ink)
  for (let i = 0; i < 4; i++)
    line(c, 496 + i * 6, 64 + i * 12, 588 - i * 6, 70 + i * 12, 3, '#bac7c7')
  p('#603546', -220, 360, -12, 191, 640, 191, 700, 360)
  for (let j = 0; j < 4; j++) {
    b(0, 200 + j * 22, 640, 3, '#3b2436')
    b(0, 203 + j * 22, 640, 1, '#ba6952')
  }
  for (let i = 0; i < 85; i++) b(rnd(i) * 640, 191 + rnd(i + 4) * 85, 5, 2, '#de926432')
  p('#351f39aa', 258, 244, 315, 237, 373, 258, 281, 260)
  b(369, 246, 32, 4, '#c5a77c')
  b(393, 241, 7, 14, '#aec0cb')
  for (let i = -4; i < 24; i++) {
    const x = i * 31
    line(c, x, 193, x + (x - 420) * 0.41, 335, 7, '#9f534e')
    line(c, x, 192, x + (x - 420) * 0.41, 335, 2, '#db7960')
  }
  b(0, 279, 640, 18, ink)
  b(0, 279, 640, 6, '#ffd290')
  b(0, 295, 640, 37, '#347c78')
  b(400, 202, 75, 37, ink)
  b(404, 206, 67, 29, '#bb463b')
  b(420, 194, 31, 10, ink)
  b(406, 218, 65, 3, '#f8a557')
  actor('duval', 298, 255, fix && u < 0.56 ? 'fix' : 'talk', 3, t * 5, 2.52)
  for (const x of [91, 155]) line(c, x, 249, x - 15, 335, 7, '#ceb48e')
  for (let i = 0; i < 4; i++) b(91 - 4 * i, 254 + i * 22, 64, 5, '#e2c299')
  glow(482, 82, 180, '#ffb96b66')
}

// Vista desde la calle. Las ruedas y el personaje comparten el suelo del patio.
export function driveway(c: C, t: number, id: string, u: number) {
  const q = id === 'alba' ? 0 : id === 'llegadaBrian' ? u : 1
  const smooth = (n: number) => {
    const v = limit(n)
    return v * v * (3 - 2 * v)
  }
  const x = 187 - 375 * (1 - limit(q / 0.43)) ** 2,
    ground = 268
  const door = smooth((q - 0.44) / 0.1) - smooth((q - 0.67) / 0.09)
  const rise = smooth((q - 0.53) / 0.14),
    walk = smooth((q - 0.69) / 0.31)
  const bx = x + 20 + rise * 63 + walk * 112
  c.save()
  if (id === 'encargo') {
    c.translate(310, 161)
    c.scale(1.87, 1.87)
    c.translate(-389, -194)
  }
  weather(c, t, 150)
  b(0, 143, 640, 217, '#638259')
  for (let i = 0; i < 18; i++) {
    b(i * 26, 127 + rnd(i) * 17, 31, 47, '#336459')
    b(i * 26, 122 + rnd(i) * 17, 29, 12, '#488461')
  }
  for (let i = 0; i < 28; i++) {
    b(i * 16, 149, 14, 56, '#966453')
    b(i * 16, 149, 11, 53, '#cd925e')
  }
  b(0, 169, 448, 6, '#a57551')
  for (const i of [33, 128, 300]) palm(i, 207, 143 + rnd(i) * 64, i)
  b(0, 210, 640, 150, '#c6976b')
  b(0, 216, 640, 110, '#dfbb87')
  b(0, 301, 640, 9, '#b18969')
  b(0, 310, 640, 50, '#514b51')
  for (let i = 0; i < 260; i++)
    b(rnd(i) * 640, 218 + rnd(i + 89) * 79, 2 + 8 * rnd(i + 3), 2, '#ad764b69')
  local(c, 155, 87, 0.69)
  house(c, t, true)
  actor('duval', 424, 25, 'fix', 1, t * 5, 1.03)
  c.restore()
  // Continuidad del camino de grava hasta los escalones.
  b(0, 281, 640, 20, '#dfbb87')
  for (let i = 0; i < 56; i++) b(rnd(i) * 640, 281 + rnd(i + 88) * 20, 7, 2, '#bd9168')
  local(c, x, ground)
  b(-139, -4, 284, 10, '#65465791')
  p(ink, -138, -80, -54, -80, -47, -126, 38, -126, 75, -80, 126, -76, 140, -63, 140, -20, -138, -20)
  p(
    '#778299',
    -135,
    -76,
    -50,
    -76,
    -44,
    -122,
    37,
    -122,
    71,
    -76,
    125,
    -72,
    137,
    -61,
    137,
    -24,
    -135,
    -24,
  )
  b(-134, -74, 268, 9, '#b8c8c9')
  b(-134, -41, 268, 9, '#45506a')
  b(-129, -67, 8, 26, '#dc5236')
  b(118, -64, 18, 14, '#fff6bc')
  b(106, -28, 38, 9, ink)
  b(-142, -28, 24, 9, ink)
  p('#192a3e', -41, -118, 33, -118, 61, -80, -44, -80)
  b(-19, -117, 6, 39, '#7689a1')
  p('#6297ad', -10, -116, 28, -116, -10, -90)
  b(51, -86, 19, 10, ink)
  if (q <= 0.53) {
    c.save()
    c.beginPath()
    c.rect(-12, -118, 66, 39)
    c.clip()
    actor('brianSun', 20, 0, 'idle', 3, t * 3, 1.51)
    c.restore()
  }
  for (const wheel of [-91, 91]) {
    disc(c, wheel, -24, 25, ink)
    disc(c, wheel, -24, 16, '#586276')
    disc(c, wheel, -24, 11, '#b5bac1')
    for (let j = 0; j < 5; j++) {
      const a = x / 24 + j * 1.257
      disc(c, wheel + Math.cos(a) * 7, -24 + Math.sin(a) * 7, 2, ink)
    }
  }
  c.restore()
  if (rise > 0) {
    c.save()
    c.beginPath()
    c.rect(x - 12, 85, 430, ground - 79 + rise * 101 - 85)
    c.clip()
    actor(
      'brianSun',
      bx,
      ground + 18 * rise,
      id === 'grito' ? 'point' : id === 'encargo' ? 'talk' : walk > 0 && walk < 1 ? 'walk' : 'idle',
      3,
      walk > 0 && walk < 1 ? walk * 13 : t * 4,
      1.51 + 0.21 * rise,
    )
    c.restore()
  }
  if (door > 0) {
    local(c, x + 60, ground - 32)
    c.scale(door, door)
    p(ink, -82, 17, -85, -69, -33, -74, 0, -44, 0, 0)
    p('#96acb8', -79, 13, -82, -65, -35, -70, -4, -42, -4, -3)
    p('#30475c', -76, -26, -78, -60, -38, -65, -12, -41)
    b(-73, -17, 18, 5, ink)
    c.restore()
  }
  glow(101, 42, 120, '#fff3a549')
  c.restore()
}

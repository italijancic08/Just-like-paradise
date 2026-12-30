import { actor, box as b, glow, label, poly as p } from '../arte'
import { ease, pickupSide } from './camioneta'
import { bay, palm } from '../costa'
import { type C, disc, ice, ink, limit, line, local, rnd } from './taller'

export function house(c: C, t: number, day: boolean, open = 0, wide = false) {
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
  p(day ? '#a95242' : '#422e44', 300, 45, 390, 5, 627, 5, 711, 45)
  for (let j = 0; j < 16; j++) {
    const x = 392 + j * 15
    line(c, x, 6, x + (x - 507) * 0.75, 44, 3, day ? '#773f3f' : '#2c2337')
    line(c, x + 2, 6, x + (x - 507) * 0.75 + 2, 44, 1, day ? '#ed9768' : '#754857')
  }
  b(388, 3, 244, 5, day ? '#e88354' : '#533749')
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
  if (!wide) b(0, 281, 640, 83, day ? '#c5ab72' : '#232339')
  // Cuarto de herramientas y un kayak guardado bajo el porche.
  b(366, 227, 202, 51, day ? '#304354' : '#10172d')
  for (let j = 0; j < 11; j++) b(371 + 17 * j, 227, 3, 50, day ? '#415959' : '#1b2235')
  p('#ae3535', 375, 244, 403, 237, 508, 238, 543, 244, 527, 253, 396, 253)
  b(397, 241, 129, 4, '#ff9e42')
  b(442, 238, 40, 4, ink)
  for (const x of [410, 500]) b(x, 232, 5, 26, '#70473e')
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
  if (!wide) palm(46, 267, 208, 6)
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
  const x = 149 + q * 22,
    y = 291 - q * 10
  const arrive = park ? 1 - (1 - limit(u / 0.41)) ** 2 : 1
  house(c, t, day, day ? 1 - limit(u * 5) : 0)
  const exit = park ? ease((u - 0.52) / 0.15) : 1
  const door = park ? ease((u - 0.42) / 0.11) - ease((u - 0.72) / 0.12) : 0
  const walk = park ? ease((u - 0.81) / 0.19) : 1
  if (park) pickupSide(c, 42 - 215 * (1 - arrive), 276, 0.80, t, true, door, exit, walk, arrive < 1)
  else parkedTruck(c,t)
  if (park) return
  if (day || u < 0.66) {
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
  actor('duval', 298, 255, fix && u < 0.38 ? 'fix' : 'talk', 1, t * 5, 2.52)
  for (const x of [91, 155]) line(c, x, 249, x - 15, 335, 7, '#ceb48e')
  for (let i = 0; i < 4; i++) b(91 - 4 * i, 254 + i * 22, 64, 5, '#e2c299')
  glow(482, 82, 180, '#ffb96b66')
}

// Vista desde el acceso de arena hacia el canal.
function shore(c: C, t: number) {
  bay(t, 118)
  disc(c, 127, 74, 23, '#fff6da')
  glow(127, 75, 124, '#ffc46d96')
  for (let i = 0; i < 49; i++) {
    const y = rnd(i) * 65
    b(120 + Math.sin(i + t) * y * 0.52, 119 + y, 5 + rnd(i) * 17, 2, '#ffe8a887')
  }
  // Velero y reflejo.
  local(c, 235 + Math.sin(t * 0.42) * 3, 146 + Math.sin(t) * 1.4)
  b(0, -51, 2, 48, '#42485d')
  p('#ffe4bd', -2, -49, -3, -11, -21, -11)
  p('#fff8dc', 4, -43, 23, -11, 4, -11)
  p('#32475d', -27, -7, 30, -7, 20, 0, -16, 0)
  b(-27, -8, 56, 3, ice)
  for (let i = 0; i < 6; i++) b(-12 + Math.sin(i + t) * 7, 2 + i * 3, 20 - i * 2, 2, '#a4f4ec9b')
  c.restore()
  for (let i = 0; i < 6; i++) {
    const x = 6 + i * 31
    b(x, 151, 6, 40, '#51363e')
    b(x, 148, 6, 5, ice)
    b(x + 1, 184, 4, 7, '#0d4f6980')
  }
  b(0, 164, 176, 7, '#723f40')
  b(0, 162, 176, 3, '#e6a265')
  for (const x of [47, 292, 600]) palm(x, 198, x === 292 ? 149 : 177, x * 0.09)
  p('#dcb276', 0, 199, 155, 189, 312, 200, 540, 181, 640, 189, 640, 360, 0, 360)
  p('#f3ce8b', 0, 207, 160, 193, 291, 206, 640, 192, 640, 310, 0, 310)
  for (let i = 0; i < 360; i++) {
    b(
      rnd(i) * 640,
      206 + rnd(i + 6) * 102,
      2 + rnd(i + 10) * 11,
      1 + (i % 2),
      i % 3 ? '#9f694247' : '#fff1b87a',
    )
  }
  for (let i = 0; i < 40; i++) {
    const x = 316 + rnd(i) * 321,
      y = 177 + rnd(i + 48) * 32
    b(x, y, 19, 39, '#275448')
    b(x, y - 4, 15, 7, '#6c9e49')
  }
  b(0, 303, 640, 57, '#544854')
  b(0, 303, 640, 3, '#8d7360')
  b(0, 313, 640, 3, '#fff0b4')
}

export function parkedTruck(c:C,t:number) {
  pickupSide(c,42,276,0.8,t,true,0,1,1,false,'empty')
}
export function homeDay(c: C, t: number, parked = false) {
  shore(c, t)
  yard(c, t, false, false)
  if (parked) pickupSide(c, 148, 229, 0.64, t, true, 0, 0, 0, false, 'empty')
}
function yard(c: C, t: number, working: boolean, onRoof = true) {
  p('#613f4645', 330, 212, 630, 217, 640, 281, 459, 279, 376, 256)
  local(c, 146, 87, 0.71)
  house(c, t, true, 0, true)
  // Antena, herramientas, cables y escalera a la chapa.
  line(c, 602, 13, 602, -57, 3, ink)
  for (let i = 0; i < 4; i++) line(c, 577 - i * 2, -52 + i * 9, 631 - i * 2, -49 + i * 9, 2, ink)
  b(460, 8, 41, 22, ink)
  b(463, 10, 35, 16, '#be3934')
  b(465, 14, 31, 3, '#ff9c49')
  b(470, 3, 19, 5, ink)
  b(480, 15, 4, 5, ice)
  for (const x of [352, 383]) line(c, x, 195, x + 18, 18, 5, '#725044')
  for (let j = 0; j < 11; j++) b(353 + j * 1.65, 187 - j * 16, 32, 4, '#dfb585')
  if (onRoof) actor('duval', 427, 23, working ? 'fix' : 'idle', 1, t * 5, 1.03)
  // Salvavidas, toalla y macetas.
  disc(c, 550, 172, 23, ink)
  disc(c, 550, 172, 21, '#e95335')
  b(546, 151, 8, 42, ice)
  b(529, 168, 42, 8, ice)
  disc(c, 550, 172, 12, '#365758')
  b(587, 157, 31, 44, '#efc16b')
  for (let j = 0; j < 4; j++) b(587, 159 + j * 11, 31, 5, '#dc5456')
  for (const x of [393, 498, 638]) {
    for (let i = 0; i < 11; i++) {
      const dx = 17 * Math.sin(i * 4)
      p(i % 2 ? '#1b5a4c' : '#7ea443', x - 4, 187, x + dx, 182 - rnd(i) * 33, x + 4, 187)
    }
    b(x - 9, 184, 19, 15, '#b6483c')
    b(x - 11, 181, 23, 5, '#f29a58')
  }
  c.restore()
  // Cañas de pesca y conservadora junto a los cajones.
  for (let i = 0; i < 3; i++) {
    line(c, 524 + i * 6, 273, 492 + i * 12, 158 + i * 13, 2, ink)
    disc(c, 517 + i * 7, 247, 4, '#bd7c4a')
    b(493 + i * 12, 160 + i * 13, 3, 5, '#ee674b')
  }
  for (let j = 0; j < 2; j++) {
    const x = 548 + j * 24,
      y = 255 - j * 17
    b(x, y, 49, 28, '#673e38')
    for (let i = 0; i < 3; i++) b(x + 2, y + 2 + i * 9, 45, 6, '#ce8c4f')
    b(x + 17, y + 4, 14, 3, ink)
  }
  b(488, 264, 55, 25, ink)
  b(490, 265, 51, 22, '#cb4340')
  b(489, 262, 53, 6, ice)
  b(513, 267, 6, 6, '#8f9e9d')
  for (const x of [38, 614]) {
    disc(c, x, 274, 23, ink)
    disc(c, x, 274, 14, '#4f5158')
    disc(c, x, 274, 10, '#a78c67')
    for (let j = 0; j < 14; j++) {
      const dx = 35 * Math.sin(j * 4)
      p(j % 2 ? '#245846' : '#628e42', x - 5, 299, x + dx, 288 - rnd(j + 17) * 46, x + 5, 298)
    }
  }
}

export function driveway(c: C, t: number, id: string, u: number) {
  const q = id === 'alba' ? 0 : id === 'llegadaBrian' ? u : 1
  const approach = 1 - limit(q / 0.43)
  const x = 154 - 278 * approach ** 2
  const door = ease((q - 0.44) / 0.1) - ease((q - 0.67) / 0.09)
  const exit = ease((q - 0.53) / 0.13)
  const walk = ease((q - 0.755) / 0.245)
  const close = id === 'encargo'
  const cut = id === 'llegadaBrian' ? ease((q - 0.34) / 0.14) - ease((q - 0.72) / 0.19) : 0
  c.save()
  if (cut || close) {
    const focus = close ? 303 : 320 - 85 * cut
    c.translate(320, 180)
    const zoom = close ? 1.36 + u * 0.06 : 1 + 0.32 * cut
    c.scale(zoom, zoom)
    c.translate(-focus, -(close ? 166 : 180 + 12 * cut))
  }
  shore(c, t)
  yard(c, t, q < 0.85)
  pickupSide(c,182,216,0.51,t,true,0,0,0,false,'empty')
  if (approach > 0) {
    for (let i = 0; i < 24; i++) {
      const v = (t * 1.7 + rnd(i)) % 1
      b(x - 56 - v * 88, 246 - v * rnd(i + 1) * 38, 6 + v * 17, 4 + v * 5, '#ffe3af88')
    }
  }
  pickupSide(
    c,
    x,
    258,
    0.63,
    t,
    false,
    door,
    exit,
    walk,
    approach > 0,
    close ? 'talk' : id === 'grito' && u < 0.62 ? 'point' : 'idle',
  )
  glow(70, 60, 230, '#ffe69d38')
  c.restore()
}

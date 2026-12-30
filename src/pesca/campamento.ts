import { caravan, scrub, festoon } from './sunrise'
import { Focus } from '../habilidad'
import { sightMark } from '../miras'
import { armed } from './manos'
import { vitals, objective, tip } from './hud'
import { radar, mapBase, mapFrame, playerMarker } from './gps'
import { actor } from '../arte'
import { plane } from './taller'
import { palm } from '../costa'
import { person } from './reparto'
import { box as b, poly as p, gradient, glow, label } from '../arte'
import { fx } from '../audio'
import { type C, limit, rnd, ink, gold, mint, ice, pink, arrow, line, local, disc } from './taller'
type XY = { x: number; y: number }
type Enemy = XY & {
  wounds: { x: number; y: number }[]
  hp: number
  angle: number
  delay: number
  flash: number
  lastShot?: number
  active: boolean
  moving?: boolean
  fell?: number
  facing?: number
  waypoint?: XY
  plan?: number
}
type Ball = XY & { vx: number; vy: number; life: number; bad: boolean; aimY?: number }
type Obstacle = [number, number, number, number, string]
export const blocks: Obstacle[] = [
  [629, 157, 7, 155, 'fence'],
  [160, 183, 186, 95, 'trailer'],
  [88, 337, 98, 58, 'boat'],
  [235, 442, 44, 46, 'crate'],
  [348, 360, 58, 30, 'drums'],
  [395, 160, 52, 112, 'car'],
  [373, 510, 160, 76, 'shed'],
  [499, 319, 171, 76, 'trailer'],
  [518, 174, 46, 44, 'crate'],
  [604, 472, 38, 44, 'drums'],
  [674, 538, 51, 45, 'crate'],
  [675, 162, 123, 62, 'shed'],
  [746, 319, 57, 102, 'car'],
  [851, 461, 48, 46, 'crate'],
  [943, 452, 143, 77, 'trailer'],
  [1195, 531, 203, 94, 'trailer'],
  [1150, 190, 194, 82, 'trailer'],
  [1130, 373, 52, 46, 'crate'],
  [1275, 336, 60, 94, 'car'],
  [1362, 466, 64, 38, 'drums'],
  [97, 641, 183, 81, 'trailer'],
  [425, 668, 98, 51, 'boat'],
  [706, 648, 164, 81, 'trailer'],
  [1023, 682, 56, 42, 'drums'],
  [953, 303, 86, 39, 'drums'],
  [855, 209, 40, 52, 'crate'],
]
const dock = { x: 980, y: 104 },
  don = { x: 1292, y: 658 },
  W = 1510,
  H = 826
const dist = (a: XY, b: XY) => Math.hypot(a.x - b.x, a.y - b.y)
function obstacle(c: C, [x, y, w, h, k]: Obstacle) {
  b(x + 6, y + 7, w + 3, h + 3, '#1c152968')
  b(x - 2, y - 2, w + 4, h + 4, ink)
  if (k === 'fence') {
    b(x, y, w, h, '#594b42')
    for (let j = 0; j < 4; j++) b(x - 2, y + 39 * j, 11, 6, ink)
    for (let j = 0; j < 12; j++) b(x + 2, y + 2 + 13 * j, 2, 5, '#e8d79f')
  } else if (k === 'crate') {
    b(x, y, w, h, '#995a39')
    b(x + 4, y + 4, w - 8, h - 8, '#cb844b')
    for (let j = 0; j < w; j += 9) b(x + j, y, 2, h, '#8a503b')
    for (const s of [1, -1])
      line(c, x + 3, y + (s === 1 ? 3 : h - 3), x + w - 3, y + (s === 1 ? h - 3 : 3), 4, '#edb972')
    b(x, y, w, 3, '#ffe4a2')
  } else if (k === 'shed') {
    b(x, y, w, h, '#436273')
    for (let j = 2; j < w - 2; j += 6) {
      b(x + j, y + 1, 2, h - 2, '#587e8a')
      if (rnd(j + x) > 0.65) b(x + j, y + 3, 3, rnd(j) * h * 0.7, '#a45e4370')
    }
    b(x, y + 1, w, 4, '#79989e')
    b(x, y + h - 9, w, 8, '#254257')
    for (const u of [x + 19, x + w - 54]) {
      b(u + 3, y + 20, 35, 26, '#1c263667')
      b(u, y + 17, 34, 23, ink)
      b(u + 2, y + 19, 30, 19, '#8598a1')
      for (let j = 0; j < 6; j++) b(u + 5 + j * 4, y + 22, 2, 13, '#576570')
    }
    b(x + w * 0.46, y + h - 8, 28, 8, ink)
    b(x + w * 0.46 + 2, y + h - 5, 24, 3, gold)
  }
}
// Vista lateral con profundidad de movimiento. El plano de las balas pasa por el pecho.
const depth = 0.56
export const ground = (y: number) => y * depth + 86
export const toFloor = (y: number) => (y - 86) / depth
const chest = (y: number) => ground(y) - 31
function cover(c: C, block: Obstacle) {
  const [x, y, w, h, k] = block,
    z = ground(y + h)
  const height =
    k === 'trailer' ? 68 : k === 'shed' ? 57 : k === 'fence' ? h * depth : k === 'car' ? 46 : 34
  const top = z - height
  b(x, ground(y), w, h * depth, '#573a413b')
  b(x + 3, z - 3, w + 6, 6, '#34203270')
  if (k === 'trailer') {
    caravan(c, x, z - 4, w, height, x === 1195 ? 12 : 3 + Math.floor(x / 180))
    for (const v of [x + 8, x + w - 9]) scrub(c, v, z + 4, v, 0.67)
  } else if (k === 'drums') {
    const n = Math.floor(w / 23)
    for (let i = 0; i < n; i++) {
      const u = x + (w * i) / n,
        ww = w / n - 1
      b(u, top, ww, height, ink)
      b(u + 2, top + 2, ww - 4, height - 4, '#336183')
      b(u + 4, top + 2, 4, height - 4, '#5396ad')
      for (const v of [1, 11, 24]) b(u, top + v, ww, 2, '#93c4c1')
    }
  } else if (k === 'car') {
    b(x, top + 12, w, 30, ink)
    b(x + 6, top, w - 12, 13, ink)
    b(x + 9, top + 2, w - 18, 13, '#57839a')
    b(x + 4, top + 16, w - 8, 21, '#a14334')
    b(x + 3, top + 16, w - 6, 5, '#dd7550')
    b(x + 3, z - 7, 10, 8, ink)
    b(x + w - 13, z - 7, 10, 8, ink)
    b(x + 5, z - 19, 9, 4, gold)
    b(x + 4, z - 11, w - 8, 3, '#a09885')
    b(x + w / 2 - 9, z - 21, 18, 8, ink)
    b(x + w / 2 - 6, z - 13, 12, 4, '#e7cd8c')
    for (let i = 0; i < 3; i++) b(x + w / 2 - 7, z - 20 + 2 * i, 14, 1, '#637989')
    b(x + w - 14, z - 19, 9, 4, gold)
  } else if (k === 'boat') {
    p('#623846', x, z - 27, x + w, z - 34, x + w - 19, z, x + 4, z)
    p('#e9dabc', x + 2, z - 26, x + w - 3, z - 32, x + w - 18, z - 10, x + 5, z - 7)
    b(x + 23, z - 38, 33, 9, '#385265')
    line(c, x + 5, z - 14, x + w - 14, z - 18, 4, '#367a86')
    b(x + 5, z - 35, 12, 25, ink)
    b(x + 3, z - 36, 16, 8, '#c25844')
    for (let i = 0; i < 3; i++) b(x + 30 + 14 * i, z - 26, 8, 4, '#27435a')
  } else if (k === 'fence') {
    for (let i = 0; i < h * depth; i += 9) b(x, top + i, w, 8, '#805646')
    b(x, top, w, 4, ice)
  } else {
    obstacle(c, [x, top, w, height, k])
    if (k === 'shed') {
      b(x - 3, top - 3, w + 6, 5, '#fbe2ae')
      b(x + w * 0.46, top + 9, 23, height - 9, ink)
      b(x + w * 0.46 + 2, top + 12, 19, height - 14, '#775d4b')
      b(x + w * 0.46 + 4, top + 22, 14, 11, '#8bb8bf')
      b(x + 4, top - 7, w - 8, 4, '#674543')
      b(x + 14, top - 12, 26, 6, ink)
      for (let j = 0; j < 3; j++) b(x + 17, top - 11 + j * 2, 20, 1, '#90a0a1')
    }
  }
}
// Colisiones, líneas de tiro y caminos deben usar las mismas coberturas de cada escenario.
function navigation(blocks: Obstacle[], yard = false) {
  function blocked(x: number, y: number, r = 0) {
    if (yard) {
      if (x < 18 + r || x > 622 - r || y < toFloor(106) || y > toFloor(298)) return true
    } else if (
      x < 37 + r ||
      x > W - 38 - r ||
      y > H - 39 - r ||
      (y < 142 + r && (x < 927 + r || x > 1034 - r || y < 79 + r))
    )
      return true
    if (yard) {
      const pad = Math.min(r, 6)
      return blocks.some(([u, v, w, h]) =>
        x > u - pad && x < u + w + pad && y > v - pad / depth && y < v + h + pad / depth)
    }
    return blocks.some(([u, v, w, h]) => x >= u - r && x <= u + w + r && y >= v - r && y <= v + h + r)
  }
  // Intervalo de intersección de todo el segmento, incluso en esquinas o vallas finas.
  function firstCover(a: XY, b: XY, projected: boolean) {
    const dx = b.x - a.x,
      dy = b.y - a.y
    let first = Infinity
    for (const block of blocks) {
      const [x, y, w, h] = block
      const xmax = x + w + 2,
        xmin = x - 2
      // Cubrir tanto la huella como la cara visible en la proyección a la altura del pecho.
      const ymax = y + h + (projected && !yard ? 33 / depth : 0),
        ymin = y - 2
      let enter = 0,
        exit = 1
      if (!dx) {
        if (a.x < xmin || a.x > xmax) continue
      } else {
        const left = (xmin - a.x) / dx,
          right = (xmax - a.x) / dx
        enter = Math.max(enter, Math.min(left, right))
        exit = Math.min(exit, Math.max(left, right))
      }
      if (!dy) {
        if (a.y < ymin || a.y > ymax) continue
      } else {
        const top = (ymin - a.y) / dy,
          bottom = (ymax - a.y) / dy
        enter = Math.max(enter, Math.min(top, bottom))
        exit = Math.min(exit, Math.max(top, bottom))
      }
      if (enter <= exit) first = Math.min(first, enter)
    }
    return first
  }
  function sight(a: XY, b: XY, enemy = false) {
    return firstCover(a, b, enemy) === Infinity
  }
  // Buscar un rodeo corto por las esquinas libres sin atravesar la cobertura.
  const corners: XY[] = blocks
    .flatMap(([x, y, w, h]) =>
      [x - 17, x + w + 17].flatMap((u) => [y - 17, y + h + 17].map((v) => ({ x: u, y: v }))),
    )
    .filter((a) => !blocked(a.x, a.y, 13))
  function pass(a: XY, b: XY) {
    const n = Math.ceil(dist(a, b) / 5)
    for (let i = 1; i < n; i++)
      if (blocked(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n, 13)) return false
    return true
  }
  const links = corners.map((a) => corners.filter((b) => b !== a && dist(a, b) < 270 && pass(a, b)))
  function detour(a: XY, goal: XY) {
    const queue = corners
      .filter((b) => dist(a, b) < 250 && pass(a, b))
      .map((b) => ({ b, first: b, cost: dist(a, b) }))
    const visited = new Set<XY>()
    while (queue.length) {
      queue.sort((x, y) => x.cost + dist(x.b, goal) - y.cost - dist(y.b, goal))
      const { b, first, cost } = queue.shift()!
      if (visited.has(b)) continue
      visited.add(b)
      if (pass(b, goal)) return first
      for (const q of links[corners.indexOf(b)])
        if (!visited.has(q)) queue.push({ b: q, first, cost: cost + dist(b, q) })
    }
  }
  return { blocked, pass, detour, firstCover, sight }
}
const sunrise = navigation(blocks)
type Stain = XY & { time: number; dx: number; dy: number; fatal: boolean }
function blood(a: Stain, t: number, floor: boolean) {
  const age = t - a.time,
    n = a.fatal ? 46 : 17,
    seed = Math.floor(a.x * 12 + a.y)
  const y = ground(a.y)
  if (a.fatal && floor) {
    const k = limit((age - 0.31) / 1.05) ** 0.5
    for (let i = 0; i < 24; i++) {
      const x = a.x + (rnd(seed + i) - 0.5) * 44 * k + a.dx * 7,
        v = y - 4 + (rnd(seed + 75 + i) - 0.5) * 11 * k
      b(x - 7 * k, v - 3 * k, 14 * k, 7 * k, i < 12 ? '#601634' : '#941332')
      if (i % 4 === 2) b(x, v, 6 * k, 2 * k, '#d9263f')
    }
  }
  for (let i = 0; i < n; i++) {
    const r = rnd(seed + i * 4),
      life = 0.22 + r * 0.36,
      q = limit(age / life)
    if (floor !== (q === 1)) continue
    const spread = (rnd(seed + i + 19) - 0.5) * 55
    const x = a.x + q * (a.dx * (7 + 51 * r) - a.dy * spread)
    const v = y - 32 + (32 + a.dy * r * 23 + spread * 0.27) * q - 4 * q * (1 - q) * (6 + r * 27)
    const w = 1 + Math.floor(rnd(i + seed + 5) * 3)
    b(
      x,
      v,
      w + (floor ? 2 : 1),
      floor ? 2 : w,
      ['#68152d', '#c81339', '#8d0d27', floor ? '#ac1331' : '#ff4743'][i % 4],
    )
    if (!floor && i % 7 === 1) b(x + 2, v, 3, 2, '#ffaba0')
  }
}
// Las marcas están en coordenadas del torso. El pivote acompaña los ocho
// cuadros de caída y queda inmóvil al volver del rescate.
function wounds(c: C, e: Enemy, t: number) {
  if (!e.wounds.length) return
  const f = e.fell === undefined ? -1 : Math.min(7, Math.floor((t - e.fell) * 15))
  const sign = f < 0 ? (Math.cos(e.angle) > 0 ? 1 : -1) : e.facing!
  const x = f < 0 ? 0 : [0, 1, 3, 5, 7, 8, 8, 8][f]
  const y =
    f < 0
      ? -32 - (e.moving ? Math.abs(Math.cos((Math.floor(t * 10) * Math.PI) / 4)) * 1.4 : 0)
      : [-32, -32, -31, -27, -21, -14, -8, -8][f]
  local(c, e.x, ground(e.y) + y)
  c.scale(sign, 1)
  c.translate(x, 0)
  if (f >= 0) c.rotate([0, 0.12, 0.34, 0.68, 1.05, 1.38, Math.PI / 2, Math.PI / 2][f])
  for (const { x, y } of e.wounds) {
    b(x - 2, y - 2, 5, 5, '#720d2b')
    b(x - 3, y - 1, 6, 3, '#a80d2e')
    b(x - 1, y + 1, 2, 4, '#ac1031')
    b(x - 1, y - 1, 3, 3, '#360f22')
    b(x - 2, y - 2, 3, 1, '#ff6357')
    b(x + 2, y + 2, 1, 2, '#e42438')
  }
  c.restore()
}
function fallen(key: string, x: number, y: number, age: number, dir: number) {
  const frame = Math.min(7, Math.floor(age * 15))
  // Compensar el pivote del atlas para que el último cuadro quede apoyado.
  actor(
    key,
    x,
    y + [0, 0, 0, 0, 1, 2, key === 'jfight' ? 0 : -4, key === 'jfight' ? 0 : -4][frame],
    'fall',
    dir > 0 ? 3 : 1,
    frame,
    key === 'jfight' ? 0.75 : 0.69,
  )
}
function body(
  c: C,
  a: XY,
  angle: number,
  index: number,
  t: number,
  moving: boolean,
  flash: boolean,
  hurt = false,
  running = false,
) {
  const y = ground(a.y),
    dir = Math.cos(angle) > 0 ? 1 : -1
  if (index === 1) {
    person(
      c,
      'Donnie',
      a.x,
      y,
      0.67,
      dir,
      t,
      moving ? (running ? 'corre' : 'anda') : 'quieto',
      false,
      'herido',
    )
    return
  }
  if (hurt && Math.floor(t * 18) % 2) c.globalAlpha = 0.58
  const key = index === 0 ? 'jfight' : index % 2 ? 'skipper' : 'hunter'
  const theta = Math.atan2(depth * Math.sin(angle), Math.abs(Math.cos(angle)))
  armed(
    c,
    key,
    a.x,
    y,
    index === 0 ? 0.75 : 0.69,
    dir,
    t * (running ? 12 : 10),
    moving,
    theta,
    flash,
    1,
    0,
    running,
  )
  c.globalAlpha = 1
}
// Mantener el borde de la costa dentro del encuadre para que el radar
// quede sobre el agua al entrar por el oeste.
const shore = 134
function map(c: C) {
  gradient(0, 153, ['#476e83', '#8aaca1', '#fbc484'], W)
  b(0, 116, W, 64, '#437e79')
  for (let i = 0; i < 89; i++) {
    const x = rnd(i) * W
    b(x, 120 + rnd(i + 2) * 55, 4 + rnd(i + 8) * 26, 2, '#91cbc281')
    if (i % 3 === 1) palm(x, 132, rnd(i + 2) * 76 + 43, i)
  }
  b(0, 165, W, H, '#946949')
  const south = ground(H - 39)
  b(40, 168, W - 79, south - 168, '#c79e69')
  // Caminos y huellas sin relieve. Las coberturas físicas se dibujan por profundidad.
  for (const y of [298, 429]) {
    b(40, y - 15, W - 79, 32, '#d7ad77')
    for (const side of [-1, 1]) {
      b(40, y + side * 9, W - 79, 4, '#b28555')
      for (let x = 40; x < W - 40; x += 9) b(x, y + side * 9, 4, 4, '#ac7e4c')
    }
  }
  for (const x of [305, 820, 1091]) {
    b(x, 169, 29, south - 169, '#efd79f48')
    for (let y = 171; y < south; y += 9) b(x + 4, y, 19, 3, '#95613d30')
  }
  for (let i = 0; i < 3700; i++) {
    const x = rnd(i) * (W - 76) + 36,
      y = rnd(i + 2) * (south - 168) + 168
    b(x, y, 3 + rnd(i * 7) * 11, 1 + (i % 2), i % 3 ? '#76493941' : '#f1d29681')
  }
  // Primero el hidroavión y sus amarras, luego las tablas y los postes del muelle.
  plane(c, 969, 87, 1, 0, 0, true)
  line(c,932,121,924,126,2,'#d8c591')
  line(c,1015,121,1044,126,2,'#d8c591')
  for (let i = 0; i < 10; i++) b(916, 126 + 5 * i, 129, 4, '#b2794e')
  for (let i = 0; i < 5; i++) {
    const x = 921 + 30 * i
    b(x, 119, 7, 55, '#65433e')
    b(x, 118, 7, 4, ice)
    if (i < 4) line(c, x, 126, x + 30, 126, 2, '#f4bf86')
  }
  for (const x of [43, 280, 707, 1090, 1310]) {
    caravan(c, x, 154, 124, 53, x % 9)
    b(x + 135, 68, 4, 90, '#6b4941')
    festoon(c, x - 38, 70, 176, 0)
  }
  for (let i = 0; i < W / 14; i++) {
    const x = i * 14
    if (x > 904 && x < 1061) continue
    b(x, 137, 12, 30, '#755444')
    b(x, 137, 12, 4, '#ae865f')
    disc(c, x, 164, 10, '#475933')
    if (i % 2 === 1) scrub(c, x, 167, i)
    b(x + 2, 145, 2, 2, '#41313c')
  }
  b(452, 102, 173, 31, ink)
  label('SUNRISE  RV  PARK', 538, 125, 21, gold, true, 'Title')
  for (const x of [459, 612]) b(x, 133, 6, 35, '#693d37')
  b(452, 102, 173, 3, '#ef7340')
  b(452, 130, 173, 3, '#ef7340')
  for (let x = 0; x < W; x += 18) {
    disc(c, x, south + 10, 17, '#315345')
    disc(c, x, south + 4, 11, '#527447')
    scrub(c, x, south + 6, x)
  }
  for (let y = 180; y < south + 30; y += 19) {
    disc(c, W - 23, y, 21, '#315345')
    scrub(c, W - 26, y, y, 1.5)
  }
  for (const [x, y, col] of [[362, 259, '#c1513e'], [794, 214, '#228686'], [1174, 422, '#ac6147']] as const) {
    b(x, y, 25, 13, ink)
    b(x + 2, y + 2, 21, 9, col)
    b(x - 1, y, 27, 3, ice)
    b(x + 9, y + 4, 6, 2, gold)
  }
  local(c, -shore, 0)
  gradient(0, 153, ['#476e83', '#8aaca1', '#fbc484'], shore)
  b(0, 116, shore, 560, '#437e79')
  for (let j = 0; j < 230; j++) {
    const x = rnd(j + 9) * shore,
      y = 119 + rnd(j) * 370
    b(x, y, 6 + rnd(j + 17) * 14, 2, j % 2 ? '#7bb3a6' : '#30726f')
  }
  for (let j = 0; j < 29; j++) {
    const y = 164 + j * 15
    b(shore - 5, y, 40, 16, '#946949')
    b(shore - 12, y, 14, 14, '#855637')
    b(shore - 12, y, 4, 13, '#d99752')
    if (j % 4 === 0) disc(c, shore - 4, y, 9, '#334739')
    if (j % 7 === 0) palm(shore + 4, y + 22, 83 + j * 1.3, j + 31)
  }
  for (let i = 0; i < 12; i++) {
    b(11 * i, 344, 10, 54, '#aa704e')
    b(11 * i, 344, 4, 54, '#dc965f')
    if (i % 3 === 0) b(11 * i, 333, 9, 17, '#623643')
  }
  c.restore()
}
type YardSetup = {
  hero: XY
  guards: (XY & { angle: number })[]
  cover: [number, number, number, number][]
  shells: number
}
export class Camp {
  private yard?: Obstacle[]
  private capacity = 12
  private nav = sunrise
  focus = new Focus()
  hero = { x: 92, y: 553 }
  friend = { ...don }
  trail: XY[] = []
  enemies: Enemy[] = []
  stamina = 1
  hp = 100
  ammo = 12
  timer = 0
  reload = 0
  safe = 0
  flash = 0
  time = 0
  angle = 0
  walk = false
  running = false
  escortRunning = false
  rescued = false
  shots: Ball[] = []
  sparks: (XY & { until: number })[] = []
  blood: Stain[] = []
  death = 0
  confirm = 0
  queued = 0
  escortMoving = false
  bleed(a: XY, s: Ball, fatal: boolean) {
    const v = Math.hypot(s.vx, s.vy)
    this.blood.push({ x: a.x, y: a.y, time: this.time, dx: s.vx / v, dy: s.vy / v, fatal })
  }
  bg?: HTMLCanvasElement
  constructor(rescued = false, previous?: Camp, yard?: YardSetup) {
    if (yard) {
      // El patio trabaja en coordenadas de pantalla. Copiar los pies al plano
      // de combate sin modificar al Walker que retoma el control al terminar.
      this.yard = yard.cover.map(([x, y, w, h]) => [x, toFloor(y), w, h / depth, 'car'])
      this.nav = navigation(this.yard, true)
      this.hero = { x: yard.hero.x, y: toFloor(yard.hero.y) }
      this.ammo = this.capacity = yard.shells
    }
    if (rescued) {
      this.rescued = true
      if (previous) {
        this.blood = previous.blood.map((a) => ({ ...a, time: -2 }))
        this.enemies = previous.enemies.filter((e) => e.hp <= 0).map((e) => ({ ...e, fell: -2 }))
      }
      this.hero = { x: don.x - 46, y: don.y }
    }
    const points = yard ? yard.guards.map(({ x, y }) => [x, toFloor(y)]) : rescued
      ? [
          [1071, 389],
          [910, 274],
          [1213, 301],
        ]
      : [
          [272, 531],
          [218, 330],
          [438, 414],
          [472, 226],
          [580, 568],
          [685, 276],
          [828, 395],
          [909, 696],
          [1150, 506],
          [1366, 286],
        ]
    points.forEach(([x, y], i) =>
      this.enemies.push({
        x,
        y,
        wounds: [],
        hp: 2,
        delay: 0.64 + rnd(i) * 0.78,
        angle: yard?.guards[i].angle ?? 2,
        flash: 0,
        active: !!yard,
      }),
    )
  }
  get cam() {
    if (this.yard) return { x: 0, y: 0 }
    return {
      x: limit(Math.round(this.hero.x - 320), -shore, W - 640),
      y: limit(Math.round(chest(this.hero.y) - 189), 0, ground(H - 39) - 318),
    }
  }
  get goal() {
    return this.rescued ? dock : don
  }
  get left() {
    return this.enemies.filter((v) => v.hp > 0)
  }
  get near() {
    return !this.yard && dist(this.hero, this.goal) < 51 && (!this.rescued || dist(this.friend, dock) < 88)
  }
  move(a: XY, dx: number, dy: number) {
    if (!this.nav.blocked(a.x + dx, a.y, 13)) a.x += dx
    if (!this.nav.blocked(a.x, a.y + dy, 13)) a.y += dy
  }
  fire(a: XY, angle: number, bad = false, aimY?: number) {
    const speed = bad ? 192 : 583
    this.shots.push({
      x: a.x,
      y: a.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1.63,
      bad,
      aimY,
    })
    fx(bad ? 'enemy' : 'shot', bad ? (a.x - this.hero.x) / 285 : 0)
  }
  step(dt: number, down: (...k: string[]) => boolean, tap: (...k: string[]) => boolean, mouse: XY) {
    const { pass, detour, firstCover, blocked, sight } = this.nav
    this.time += dt
    if (this.hp <= 0) {
      this.safe -= dt
      this.death += dt
      return this.death > 0.86 ? 'fail' : ''
    }
    this.confirm -= dt
    this.queued -= dt
    if (tap('fire')) this.queued = 0.16
    this.safe -= dt
    this.flash -= dt
    this.timer -= dt
    const h = this.hero,
      dx = +down('arrowright', 'd') - +down('arrowleft', 'a'),
      dy = +down('s', 'arrowdown') - +down('w', 'arrowup')
    const v = (dt * (down('shift') ? 156 : 113)) / Math.max(1, Math.hypot(dx, dy))
    const last = { ...h }
    this.move(h, dx * v, dy * v)
    this.walk = dist(h, last) > 0.01
    this.running = this.walk && down('shift')
    this.stamina = limit(this.stamina + dt * (this.walk && down('shift') ? -0.12 : 0.18))
    if (this.rescued) {
      const previous = { ...this.friend }
      if (this.walk && (!this.trail.length || dist(last, this.trail[this.trail.length - 1]) >= 3))
        this.trail.push(last)
      let budget = dt * 172
      while (this.trail.length && budget > 0) {
        const a = this.trail[0],
          j = dist(this.friend, a)
        if (dist(this.friend, h) < 31 && pass(this.friend, h)) {
          this.trail = []
          break
        }
        if (j < budget) {
          this.friend = { ...a }
          this.trail.shift()
          budget -= j
        } else {
          this.friend.x += ((a.x - this.friend.x) * budget) / j
          this.friend.y += ((a.y - this.friend.y) * budget) / j
          break
        }
      }
      this.escortMoving = dist(previous, this.friend) > 0.01
      this.escortRunning = this.escortMoving && (this.running || dist(this.friend, h) > 69)
    }
    const mx = mouse.x + this.cam.x,
      my = mouse.y + this.cam.y
    const target = this.left
      .filter((e) => Math.abs(e.x - mx) < 15 && Math.abs(chest(e.y) - my) < 28 && sight(h, e))
      .sort((a, b) => Math.abs(chest(a.y) - my) - Math.abs(chest(b.y) - my))[0]
    this.angle = target
      ? Math.atan2(target.y - h.y, target.x - h.x)
      : Math.atan2((my - chest(h.y)) / depth, mx - h.x)
    if (this.reload > 0) {
      this.reload -= dt
      if (this.reload <= 0) this.ammo = this.capacity
    } else if ((tap('r') && this.ammo < this.capacity) || this.ammo === 0) {
      this.reload = 0.93
      fx('reload')
    } else if ((down('fire') || this.queued > 0) && this.timer <= 0) {
      this.queued = 0
      this.ammo--
      this.timer = this.yard && this.capacity <= 8 ? 0.74 : 0.155
      this.flash = 0.076
      this.fire(h, this.angle, false, target ? limit(my - chest(target.y), -6, 6) : undefined)
    }
    for (const e of this.left) {
      const r = dist(e, h),
        sees = r < 266 && sight(e, h, true)
      e.flash -= dt
      // Detectar por la base del obstáculo. Si la boca del arma queda tapada, reposicionarse.
      if (r < 266 && sight(e, h)) e.active = true
      if (!e.active) continue
      e.angle = Math.atan2(h.y - e.y, h.x - e.x)
      e.moving = false
      if (e.flash > 0) {
        e.delay = Math.max(0.35, e.delay)
        continue
      }
      if ((!sees && r > 40) || r > 148) {
        if (pass(e, h)) e.waypoint = undefined
        else if (this.time >= (e.plan ?? 0) || (e.waypoint && dist(e, e.waypoint) < 3)) {
          e.waypoint = detour(e, h)
          e.plan = this.time + 0.48
        }
        const to = e.waypoint ?? h,
          angle = Math.atan2(to.y - e.y, to.x - e.x)
        const last = { ...e }
        for (const turn of [0, 0.85, -0.85]) {
          const u = Math.cos(angle + turn) * dt * 39,
            v = Math.sin(angle + turn) * dt * 39
          if (
            this.enemies.some(
              (o) => o.hp > 0 && o !== e && dist(o, { x: e.x + u, y: e.y + v }) < 27,
            )
          )
            continue
          this.move(e, u, v)
          if (dist(last, e) > 0.01) {
            e.moving = true
            break
          }
        }
      }
      if (sees && this.time > 0.9 && sight(e, h, true)) {
        e.delay -= dt
        if (e.delay <= 0) {
          e.lastShot = this.time
          this.fire(e, e.angle + Math.sin(this.time * 47) * 0.062, true)
          e.delay = 1.48 + rnd(e.x) * 0.88
        }
      } else e.delay = Math.max(e.delay, 0.44)
    }
    this.sparks = this.sparks.filter((a) => a.until > this.time)
    for (const s of this.shots) {
      s.life -= dt
      const dx = s.vx * dt,
        dy = s.vy * dt
      const collisions = firstCover(s, { x: s.x + dx, y: s.y + dy }, s.bad)
      const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 4))
      const startX = s.x,
        startY = s.y
      for (let i = 1; i <= steps && s.life > 0; i++) {
        const u = Math.min(i / steps, collisions)
        s.x = startX + dx * u
        s.y = startY + dy * u
        if (u === collisions || blocked(s.x, s.y)) {
          s.life = 0
          if (!s.bad) fx('metal', (s.x - h.x) / 340)
          this.sparks.push({ ...s, until: this.time + 0.12 })
          break
        }
        if (s.bad) {
          if (dist(h, s) < 12 && sight(s, h, true)) {
            s.life = 0
            if (this.safe <= 0) {
              this.safe = 0.55
              this.hp = Math.max(0, this.hp - 16)
              if (!this.hp) this.shots = []
              this.bleed(h, s, this.hp === 0)
              fx('damage')
            }
          }
        } else {
          const hit = this.enemies.find((e) => e.hp > 0 && dist(e, s) < 17)
          if (hit) {
            hit.hp = Math.max(0, hit.hp - (this.yard && this.capacity <= 8 ? 2 : 1))
            const side = s.vx * Math.cos(hit.angle) > 0 ? -1 : 1
            const first = hit.wounds[0]
            let height = Math.round(s.aimY ?? (hit.hp ? -4 : 5))
            if (first && Math.abs(first.y - height) < 5) height = first.y < 0 ? 5 : -5
            hit.wounds.push({ x: first ? -first.x : side * 2, y: height })
            this.confirm = 0.115
            this.bleed(hit, s, hit.hp === 0)
            if (!hit.hp) {
              hit.fell = this.time
              hit.facing = s.vx >= 0 ? 1 : -1
            }
            hit.flash = 0.15
            hit.active = true
            s.life = 0
            fx('hit', (hit.x - h.x) / 345)
          }
        }
      }
    }
    this.shots = this.shots.filter((s) => s.life > 0)
    if (this.hp <= 0) return ''
    if (this.near && tap('e', 'enter') && (this.rescued || !this.left.length)) return 'done'
    return ''
  }
  draw(c: C, mouse: XY, paintCover?: (i: number) => void, paintHero?: () => void) {
    if (!this.yard && (!(this.bg instanceof HTMLCanvasElement) || !this.bg.width || !this.bg.height)) {
      this.bg = undefined
      const buffer = document.createElement('canvas')
      buffer.width = W + shore
      buffer.height = H
      const ctx = buffer.getContext('2d')
      if (ctx) {
        try {
          bind(ctx)
          ctx.translate(shore, 0)
          map(ctx)
          this.bg = buffer
        } finally {
          bind(c)
        }
      }
    }
    const { x, y } = this.cam,
      t = this.time,
      h = this.hero
    local(c, -x, -y)
    if (this.bg) c.drawImage(this.bg, -shore, 0)
    else if (!this.yard) {
      c.save()
      map(c)
      c.restore()
    }
    const layers: { y: number; paint: () => void }[] = []
    const add = (y: number, paint: () => void) => layers.push({ y, paint })
    for (const a of this.blood) blood(a, t, true)
    const people = this.yard ? [h, ...this.left] : [h, this.friend, ...this.left]
    const obstacles = this.yard ?? blocks
    for (const [i, block] of obstacles.entries())
      add(block[1] + block[3], () => {
        const [u, v, w, j] = block
        if (
          people.some((a) => a.x >= u - 14 && a.x <= u + w + 14 && a.y < v + j && a.y > v + j - 135)
        )
          c.globalAlpha = 0.39
        if (paintCover) paintCover(i)
        else cover(c, block)
        c.globalAlpha = 1
      })
    this.enemies.forEach((e, i) =>
      add(e.y, () => {
        const y = chest(e.y)
        if (e.hp <= 0) {
          const age = t - e.fell!
          fallen(this.yard ? 'cop' : i % 2 ? 'skipper' : 'hunter', e.x, ground(e.y), age, e.facing!)
          wounds(c, e, t)
          if (age > 0.3) {
            const xx = e.x - 25 * e.facing!
            b(xx, ground(e.y) - 3, 11, 4, ink)
            b(xx + 2, ground(e.y) - 2, 3, 6, ink)
          }
          return
        }
        if (this.yard) {
          const dir = Math.cos(e.angle) > 0 ? 3 : 1
          const shot = t - (e.lastShot ?? -1) < 0.09
          this.focus.enemy(c, e.x, ground(e.y), () => {
            actor('cop', e.x, ground(e.y), e.flash > 0 ? 'hit' : e.moving && !shot ? 'walk' : 'aim', dir, t * 7, 0.69)
          })
          if (shot) glow(e.x + (dir === 3 ? 22 : -22), y, 18, '#ffbd6c')
          wounds(c, e, t)
          return
        }
        this.focus.enemy(c, e.x, ground(e.y), (layer) =>
          body(
            layer,
            e,
            e.angle,
            i + 2,
            t,
            !!e.moving,
            t - (e.lastShot ?? -1) < 0.09,
            e.flash > 0,
            !!e.moving && dist(e, h) > 200,
          ),
        )
        wounds(c, e, t)
      }),
    )
    if (!this.yard) add(this.friend.y, () =>
      body(
        c,
        this.friend,
        this.rescued ? this.angle : Math.PI,
        1,
        t,
        this.escortMoving,
        false,
        false,
        this.escortRunning,
      ),
    )
    add(h.y, () => {
      if (paintHero) return paintHero()
      const dir = Math.cos(this.angle) > 0 ? 3 : 1
      if (this.hp <= 0) fallen('jfight', h.x, ground(h.y), this.death, dir === 3 ? 1 : -1)
      else if (this.yard) {
        const action = this.reload > 0 ? 'loadShell' : this.timer > 0 ? 'shotgun' :
          this.walk ? 'carryWalk' : 'carryIdle'
        const frame = this.reload > 0 ? (1 - this.reload / 0.93) * 7.99 :
          this.timer > 0 ? (1 - this.timer / 0.74) * 7.99 : t * (this.running ? 12 : 8)
        actor('ride', h.x, ground(h.y), action, dir, frame, 0.69)
        if (this.flash > 0) glow(h.x + (dir === 3 ? 31 : -31), chest(h.y), 23, '#ffbe68')
      } else if (this.reload > 0) {
        armed(
          c,
          'jfight',
          h.x,
          ground(h.y),
          0.75,
          dir === 3 ? 1 : -1,
          t * 5,
          false,
          0,
          false,
          1,
          limit(1 - this.reload / 0.93),
        )
      } else body(c, h, this.angle, 0, t, this.walk, this.flash > 0, this.safe > 0.36, this.running)
    })
    layers.sort((a, b) => a.y - b.y).forEach((l) => l.paint())
    if (!this.yard && (this.rescued || !this.left.length))
      arrow(this.goal.x, chest(this.goal.y) - 39 + Math.sin(t * 5) * 4)
    for (const s of this.shots) {
      line(
        c,
        s.x,
        chest(s.y),
        s.x - s.vx * 0.028,
        chest(s.y - s.vy * 0.028),
        3,
        s.bad ? '#ff6838' : gold,
      )
      disc(c, s.x, chest(s.y), 2, ice)
    }
    for (const a of this.blood) if (t - a.time < 0.61) blood(a, t, false)
    for (const a of this.sparks) {
      const q = 1 - (a.until - t) / 0.12
      glow(a.x, chest(a.y), 14, gold)
      for (let i = 0; i < 6; i++)
        b(a.x + Math.sin(i) * 14 * q, chest(a.y) + Math.cos(i) * 11 * q, 3, 1, gold)
    }
    c.restore()
    if (this.safe > 0.34) b(0, 0, 640, 360, '#fd283333')
    if (this.yard) {
      if (paintHero) return
      this.focus.filter(c)
      vitals(this.hp, this.stamina, this.focus.energy, this.focus.active)
      b(161, 12, 148, 22, ink)
      label(this.reload > 0 ? 'Recargando…' : 'Escopeta   ' + this.ammo + ' / ' + this.capacity, 235, 27, 11, gold, true)
      objective(c, 'GUARDIAS RESTANTES   /   ' + this.left.length)
      if (this.hp > 0) {
        if (t < 5) tip(c, 'Clic   Disparar    R   Recargar\nX o clic derecho   Habilidad')
        sightMark(c, mouse, 'shotgun', limit(this.flash / 0.076))
      }
      return
    }
    this.focus.filter(c)
    vitals(this.hp, this.stamina, this.focus.energy, this.focus.active)
    objective(
      c,
      this.rescued
        ? 'LLEVA A DONNIE AL AVIÓN'
        : this.left.length
          ? 'KINGFISHERS  /  ' + this.left.length
          : 'BUSCA A DONNIE',
    )
    b(415, 12, 122, 21, '#101125ef')
    label(
      this.reload > 0 ? 'Recargando…' : 'Pistola   ' + this.ammo + ' / 12',
      476,
      27,
      11,
      gold,
      true,
    )
    // El mapa nunca se desplaza. Se vuelve translúcido para no ocultar al jugador ni la mira.
    const overlaps = (x: number, y: number) => x < radar.x + radar.w + 12 && y > 213 && y < 350
    c.save()
    if (overlaps(mouse.x, mouse.y) || overlaps(h.x - x, chest(h.y) - y)) c.globalAlpha = 0.31
    mapBase(c)
    const sx = (radar.w - 12) / W, sy = (radar.h - 11) / H
    const mx = (x: number) => radar.x + 6 + x * sx
    const my = (y: number) => radar.y + 6 + y * sy
    b(12, my(142) - 4, 125, (H - 142) * sy + 10, '#42705a')
    b(mx(37), my(142), (W - 75) * sx, (H - 181) * sy, '#464955')
    b(mx(927), my(79), 107 * sx, 66 * sy, '#9294a4')
    for (const y of [379, 613]) b(mx(37), my(y), (W - 75) * sx, 3, '#868b99')
    for (const x of [319, 834, 1105]) b(mx(x), my(142), 2, (H - 181) * sy, '#868b99')
    for (const [u, v, w, j] of blocks) b(mx(u), my(v), Math.max(1, w * sx), j * sy, '#20273a')
    const marker = (point: XY, color: string, size: number) => {
      disc(c, mx(point.x), my(point.y), size + 1.3, ink)
      disc(c, mx(point.x), my(point.y), size, color)
    }
    for (const e of this.left) marker(e, pink, 2.1)
    marker(this.goal, gold, 3.6)
    if (this.rescued) marker(this.friend, mint, 2.7)
    playerMarker(c, mx(h.x), my(h.y), this.angle + Math.PI / 2)
    mapFrame(c, this.rescued ? 'Muelle de Sunrise' : 'Sunrise RV Park')
    c.restore()
    if (this.focus.active) tip(c, 'Habilidad especial activa', '#efd8ff')
    else if (this.near && (this.rescued || !this.left.length))
      tip(c, this.rescued ? 'E   Subir al hidroavión' : 'E   Ayudar a Donnie', gold)
    else if (t < 7)
      tip(
        c,
        this.rescued
          ? 'Llega al muelle con Donnie.\nUsa E para subir.'
          : 'W, A, S, D   Moverse    Mayús   Correr\nClic   Disparar    R   Recargar\nMantén el clic derecho o X para ralentizar el tiempo.',
      )
    else if (!this.left.length && !this.rescued)
      tip(c, 'Donnie está junto al tráiler del sureste.', gold)
    if (this.hp <= 0) return
    if (this.confirm > 0)
      for (const a of [-1, 1])
        for (const j of [-1, 1])
          line(c, mouse.x + 5 * a, mouse.y + 5 * j, mouse.x + 10 * a, mouse.y + 10 * j, 2, pink)
    sightMark(c, mouse, 'pistol')
  }
}
import { ctx as bind } from '../arte'

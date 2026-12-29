import { actor, box as b, glow, label, poly as p } from '../arte'
import { palm } from '../costa'
import { type C, line, disc, ice, ink, gold, pink, mint, limit, local, rnd, truck } from './taller'

// Las distancias se comparten entre perspectiva, radar y audio.
const stops = {
  taller: [
    [0, 'Barrio del Faro'],
    [4, 'Manglar Sur'],
    [8, 'Viaducto'],
    [12, 'Key Lento'],
    [17, 'Coastal Auto Care'],
  ],
  boutique: [
    [0, 'Chuck’s Tackle & Shot'],
    [5, 'Key Lento'],
    [11, 'Bahía Coral'],
    [19, 'Moonstone'],
  ],
  deposito: [
    [0, 'Moonstone'],
    [4, 'Bahía Coral'],
    [8, 'Canal Norte'],
    [13, 'Key Lento'],
    [16, 'Depósito de Brian'],
  ],
  moto: [
    [0, 'Barrio del Faro'],
    [4, 'Manglar Sur'],
    [10, 'Viaducto'],
    [20, 'Isla Mangle'],
    [26, 'Key Lento'],
    [32, 'Chuck’s Tackle & Shot'],
  ],
  cal: [
    [0, 'Marina de Brian'],
    [6, 'Bahía Coral'],
    [14, 'Manglar Sur'],
    [21, 'Puente del Cayo'],
    [32, 'Los Cayos'],
    [44, 'Bosque costero'],
    [53, 'Casa de Cal'],
  ],
  casa: [
    [0, 'Los Cayos'],
    [8, 'Manglar Sur'],
    [15, 'Viaducto'],
    [31, 'Isla Mangle'],
    [39, 'Canal Norte'],
    [46, 'Key Lento'],
    [55, 'Barrio del Faro'],
  ],
} as const
export function zone(mode: string, d: number) {
  const route =
    mode === 'taller' ||
    mode === 'boutique' ||
    mode === 'deposito' ||
    mode === 'moto' ||
    mode === 'cal'
      ? stops[mode]
      : stops.casa
  let name: string = route[0][1]
  for (const [start, place] of route) if (d >= start) name = place
  const bridge = ['Puente del Cayo', 'Viaducto', 'Canal Norte'].includes(name)
  const woods = ['Manglar Sur', 'Bosque costero', 'Isla Mangle'].includes(name)
  const suburb = ['Casa de Cal', 'Barrio del Faro'].includes(name)
  const marina = name === 'Marina de Brian'
  const street = !bridge && !woods && !marina
  return { name, bridge, woods, suburb, marina, street }
}
const junction = (d: number) => Math.abs(d - 1 - 5 * Math.round((d - 1) / 5))
const colors = ['#ad4254', '#c99445', '#448e94', '#76628d', '#94a6b8', '#dbccad']
function facade(c: C, n: number, home: boolean, far: boolean) {
  const k = Math.abs(n),
    neon = [mint, pink, '#ffb35e', '#92bffe'][k % 4]
  const floors = home ? 1 : far ? 3 + (k % 5) : 1 + (k % 3)
  const height = 56 * floors + 46
  b(-107, -height, 214, height, ink)
  b(
    -104,
    -height + 4,
    208,
    height - 6,
    far ? '#29233f' : ['#335060', '#653955', '#34425a', '#725451'][k % 4],
  )
  b(65, -height + 4, 39, height - 4, '#160f2a50')
  if (home) {
    p('#48273b', -118, -height + 4, -61, -height - 35, 56, -height - 35, 118, -height + 4)
    b(-118, -height, 236, 6, '#be806f')
    for (let i = -96; i < 100; i += 46) b(i, -29, 8, 29, '#302536')
    b(-104, -32, 209, 6, '#ce8661')
  } else {
    b(-70, -height - 14, 51, 14, ink)
    b(45, -height - 39, 3, 39, ink)
    b(44, -height - 41, 5, 4, pink)
    b(-107, -height, 214, 4, far ? '#724762' : neon)
  }
  for (let j = 0; j < floors; j++) {
    for (let i = -89; i < 85; i += 40) {
      const y = -height + 14 + j * 56
      b(i, y, 26, 31, ink)
      b(
        i + 3,
        y + 3,
        20,
        24,
        rnd(i * j + i + n + j) > 0.4 ? (j % 2 ? '#ffc989' : '#f09b68') : '#375875',
      )
      b(i + 12, y + 2, 2, 26, ink)
      b(i, y + 10, 26, 2, ink)
    }
  }
  if (!home && !far) {
    const sign = [
      'CORAL BAR',
      'KEYS GAS',
      'DIVE SHOP',
      'SUNSET INN',
      'BAIT & TACKLE',
      'PALM DINER',
    ][k % 6]
    b(-109, -89, 218, 36, ink)
    b(-109, -89, 218, 3, neon)
    label(sign, 0, -62, 23, neon, true, 'Title')
    glow(0, -68, 93, neon + '36')
    for (let i = -99; i < 95; i += 33) {
      b(i, -48, 29, 43, ink)
      b(i + 3, -45, 23, 31, i % 2 ? '#ffa565' : '#75bfc9')
    }
    for (let i = -108; i < 108; i += 18) b(i, -54, 18, 9, i % 36 ? neon : '#803850')
  }
}
const lagoon = (s: number, side: number) => Math.sin(s * 1.22 + side * 1.7) > -0.17
function mangrove(c: C, seed: number) {
  for (let i = 0; i < 7; i++) {
    const x = i * 30 - 94,
      y = -35 - rnd(i + seed) * 72
    b(x, y, 9, 2 - y, '#221f32')
    p('#33293b', x, y / 2, x - 18, 0, x - 12, 0, x + 4, y / 4, x + 18, 0, x + 21, 0, x + 6, y / 2)
    for (let j = 0; j < 4; j++) {
      const a = x + Math.sin(seed + j * 3) * 21,
        h = y + j * 13
      b(a - 33, h - 18, 62, 46, '#102937')
      b(a - 26, h - 23, 49, 20, j % 2 ? '#20504e' : '#164044')
      b(a - 19, h - 26, 28, 5, '#346256')
      b(a - 13, h - 15, 14, 5, '#28615b')
    }
  }
}
function sail(c: C, n: number, t: number) {
  const y = 3 * Math.sin(t + n)
  b(-2, y - 148, 4, 134, '#9aa1af')
  p('#e6c9ae', 5, y - 139, 5, y - 33, 48, y - 33)
  p('#6798ad', -6, y - 112, -43, y - 33, -6, y - 33)
  p('#186377', -61, y - 26, 62, y - 26, 43, y, -42, y)
  b(-62, y - 29, 126, 6, ice)
  b(-38, y + 6, 86, 3, '#8bb8cd65')
  glow(0, y - 148, 10, pink)
}
function light(c: C, side: number, signal: boolean) {
  const u = -side * 45
  b(-3, -200, 7, 202, ink)
  b(-2, -200, 2, 202, '#68738c')
  b(Math.min(0, u), -200, 48, 5, ink)
  b(u - 13, -197, 26, 5, '#fff4c4')
  glow(u, -192, 73, '#ffc5729f')
  if (signal) {
    b(u - 10, -188, 20, 52, ink)
    for (let i = 0; i < 3; i++) disc(c, u, -179 + 15 * i, 6, i === 2 ? mint : '#534055')
    glow(u, -149, 21, '#00ffad91')
  }
}
type Car = { d: number; x: number; id: number; done: boolean; velocity: number }
export function highway(
  c: C,
  mode: string,
  d: number,
  t: number,
  center: (q: number) => number,
  cars: Car[],
  player: number,
  curvature: (s: number) => number,
) {
  // Distancia inversa de la misma proyección que usan coches y objetos.
  for (let y = 122; y < 360; y++) {
    const q = (y - 121) / 173,
      s = d + (1 / q - 1) / 1.26,
      x = center(q),
      w = 241 * q
    const daylight =
      mode === 'taller' || mode === 'moto' || mode === 'boutique' || mode === 'deposito'
    const { bridge, woods, street, marina } = zone(mode, s)
    const band = Math.floor(s * 5) % 2
    const cross = street && junction(s) < 0.43
    b(
      0,
      y,
      640,
      1,
      bridge
        ? band
          ? '#163552'
          : '#183758'
        : woods
          ? band
            ? '#113133'
            : '#122e34'
          : cross
            ? '#414057'
            : band
              ? '#56526a'
              : '#535067',
    )
    if (woods) {
      for (const side of [-1, 1]) {
        const wave = Math.sin(s * 1.22 + side * 1.7)
        const edge = x + side * q * (315 + 295 * (1 - wave) ** 2 + 8 * Math.sin(s * 15))
        const span = side > 0 ? 640 - edge : edge
        if (span <= 0) continue
        b(side > 0 ? edge : 0, y, span, 1, band ? '#16425a' : '#19485e')
        b(edge - 5 * q, y, 10 * q, 1, '#76937d')
        for (let k = 1; k < 6; k++) {
          const pos = edge + side * (rnd(Math.floor(s * 25) + k * 34) * span + 20 * q)
          b(pos - 8 * q, y, 3 + q * 16, 1, k === 3 ? '#b0d6d388' : '#5595aa66')
        }
      }
    }
    if (marina)
      b(
        0,
        y,
        x - w - 14 * q,
        1,
        daylight ? (band ? '#177e93' : '#22869b') : band ? '#163552' : '#183758',
      )
    if (bridge || marina) {
      for (let i = 0; i < 7; i++) {
        const u = (rnd(Math.floor(s * 15) * 7 + i) * 640 + t * 3) % 640
        if (bridge || u < x - w - 55 * q)
          b(u, y, 3 + q * 22, 1, Math.abs(u - 460) < q * 65 ? '#b0cdee88' : '#538bb754')
      }
    }
    b(x - w - 23 * q, y, 2 * w + 46 * q, 1, cross ? '#414057' : woods ? '#504449' : '#898292')
    b(
      x - w,
      y,
      2 * w,
      1,
      cross ? '#414057' : daylight ? (band ? '#676073' : '#686376') : band ? '#35364d' : '#34354b',
    )
    if (q > 0.13) {
      const n = Math.floor(s * 13)
      for (let j = 0; j < 3; j++)
        b(
          x + (rnd(n + j * 19) - 0.5) * w * 1.86,
          y,
          (5 + rnd(n + 6) * 19) * q,
          1,
          mode === 'casa' ? '#94b7dd25' : '#9498ae17',
        )
      if (mode === 'casa' && band) b(x + q * (Math.sin(n) * 12 + 57), y, q * 31, 1, '#fbbdb72d')
    }
    if (cross) continue
    for (const side of [-1, 1]) {
      b(x + side * (w - 6 * q), y, Math.max(1, 3 * q), 1, ice)
      if (band) b(x + (side * w) / 2, y, Math.max(1, 4 * q), 1, '#ebe5d6')
      b(x + side * 5 * q, y, Math.max(1, 3 * q), 1, gold)
      if (bridge) {
        const u = x + side * 258 * q
        b(u - 9 * q, y - 21 * q, 18 * q + 1, 2, '#adbed3')
        b(u - 9 * q, y - 8 * q, 18 * q + 1, 9 * q + 1, '#565e78')
      }
    }
    if (street && junction(s) < 0.62)
      for (let i = -9; i <= 8; i++) b(x + i * 26 * q, y, 16 * q, 1, '#ddd4c7')
  }
  // La huella de cada faro se estrecha y sigue el asfalto en las curvas.
  for (let y = 155; y < 263; y++) {
    const q = (y - 121) / 173,
      dist = (263 - y) / 108
    const axis = center(q) + (player - center(1)) * q
    const alpha = 0.28 * Math.sin(dist * Math.PI) * (1 - dist * 0.86)
    for (const side of [-1, 1]) {
      const x = axis + side * (42 * q + dist * 24),
        r = 23 + dist * 44
      const beam = c.createLinearGradient(x - r, 0, x + r, 0)
      beam.addColorStop(0, '#ffe7ac00')
      beam.addColorStop(0.5, '#fff2c4')
      beam.addColorStop(1, '#ffe7ac00')
      c.fillStyle = beam
      c.globalAlpha = alpha
      c.fillRect(x - r, y, r * 2, 1)
    }
  }
  c.globalAlpha = 1
  // Profundidad común para fachadas, arboleda, peatones y vehículos.
  const list: { s: number; draw: (q: number) => void }[] = []
  function add(s: number, offset: number, draw: () => void) {
    if (s < d - 0.26 || s > d + 20) return
    list.push({
      s,
      draw(q) {
        const x = center(q) + q * offset
        if (x < -q * 160 || x > 640 + q * 160) return
        local(c, x, 121 + 173 * q, q)
        draw()
        c.restore()
      },
    })
  }
  for (let i = Math.floor(d) - 1; i <= d + 20; i++) {
    const { bridge, woods, marina, suburb, street } = zone(mode, i)
    for (const side of [-1, 1]) {
      const seed = i * 17 + side * 5 + (mode === 'cal' ? 8 : 0)
      const r = rnd(seed)
      const turn = curvature(i + 1.4)
      if (Math.abs(turn) > 0.48 && turn * side < 0) {
        add(i, side * 254, () => {
          b(-3, -67, 6, 68, '#aeaabe')
          b(-20, -81, 40, 39, ink)
          b(-18, -79, 36, 35, '#ffc847')
          const k = Math.sign(turn)
          p(ink, -12 * k, -76, 0, -76, 14 * k, -62, 0, -47, -12 * k, -47, 2 * k, -62)
        })
      }

      if (bridge) {
        add(i, side * 258, () => {
          b(-4, -23, 9, 24, '#7c8da4')
          b(-4, -21, 9, 6, i % 2 ? pink : ice)
        })
        if (i % 4 === 0) add(i, side * (510 + r * 360), () => sail(c, i, t))
      } else if (woods) {
        // Abrir claros hacia el agua en orillas alternadas.
        const open = lagoon(i, side)
        add(i, side * (open ? 980 : 570), () => mangrove(c, seed))
        if (!open) add(i + 0.38, side * 406, () => mangrove(c, seed + 3))
        if (!open || r > 0.47)
          add(i + 0.18, side * (314 + r * 47), () => palm(0, 0, 124 + r * 124, seed))
        if (r < 0.46) add(i + 0.57, side * 337, () => palm(0, 0, 96 + r * 100, seed + 1))
        add(i, side * 272, () => {
          b(-3, -29, 6, 29, ice)
          b(-3, -27, 6, 9, gold)
        })
      } else if (marina && side === -1) {
        add(i, side * 417, () => sail(c, seed, t))
        add(i, side * 285, () => {
          b(-5, -44, 10, 44, '#81534a')
          b(-6, -44, 12, 6, ice)
        })
      } else if (!street || junction(i) > 0.6) {
        add(i, side * 486, () => facade(c, seed, suburb, false))
        add(i + 0.34, side * 735, () => facade(c, seed + 1, suburb, true))
        if (r > 0.51 || suburb) add(i + 0.12, side * 355, () => palm(0, 0, 133 + r * 85, seed))
        if (r > 0.64)
          add(i + 0.31, side * 300, () =>
            truck(c, 0, 0, 0.75, colors[Math.abs(seed) % 6], false, false, side < 0),
          )
        if ((!suburb || r < 0.56) && r <= 0.64) {
          const direction = seed % 3 ? 1 : -1
          add(i + 0.23 + 0.19 * Math.sin(t * 0.8 + seed), side * 298, () => {
            actor(
              ['nico', 'coral', 'mara', 'jen'][Math.abs(seed) % 4],
              0,
              0,
              'walk',
              direction === 1 ? 2 : 0,
              t * 6 + Math.abs(seed),
              0.91,
            )
            if (r < 0.34) actor('alex', side * 27, 1, 'idle', side > 0 ? 1 : 3, t * 4, 0.92)
          })
        }
      }
      if (street && junction(i) > 0.6) {
        if (i % 3 === 0)
          add(i + 0.34, side * 292, () => {
            b(-10, -35, 20, 34, ink)
            b(-8, -32, 16, 28, '#467878')
            b(-12, -34, 24, 4, '#92aaa3')
            b(-9, -18, 18, 3, gold)
          })
        else
          add(i + 0.41, side * 325, () => {
            for (let j = -4; j < 5; j++) {
              b(j * 14, -38, 9, 38, '#c6a081')
              b(j * 14, -38, 9, 5, '#f5c78e')
            }
            b(-59, -25, 123, 5, '#ac7a67')
            for (let k = 0; k < 16; k++) {
              let x = rnd(seed + k) * 91 - 52,
                y = -rnd(k) * 26
              b(x, y, 14, 7, '#286557')
              b(x, y, 8, 3, k % 3 ? '#77ae63' : pink)
            }
          })
      }
      if (!woods && (i % 2 === 0 || (street && junction(i) === 0)))
        add(i, side * 277, () => light(c, side, street && junction(i) === 0))
    }
  }
  for (const car of cars) {
    if (car.done) continue
    add(car.d, 185 * car.x, () => {
      const front = car.velocity < 0
      if (front)
        for (const side of [-1, 1]) {
          local(c, side * 34, -5)
          c.scale(0.79, 1.5)
          glow(0, 0, 34, '#fff2be69')
          c.restore()
        }
      truck(c, 0, 0, 0.96, colors[car.id % colors.length], car.id % 3 === 0, false, front)
      if (car.id % 5 === 3) {
        b(-33, -79, 66, 17, ink)
        b(-31, -77, 62, 14, colors[car.id % colors.length])
        b(-29, -74, 58, 4, '#bdcad6')
      }
    })
  }
  list.sort((a, b) => b.s - a.s)
  for (const item of list) {
    const q = 1 / (1 + 1.26 * (item.s - d))
    c.globalAlpha = limit((20 - item.s + d) / 13)
    item.draw(q)
  }
  c.globalAlpha = 1
}

// La lancha y el hidroavión comparten los hitos del canal.
export function channel(
  c: C,
  mode: string,
  d: number,
  goal: number,
  t: number,
  center: (q: number) => number,
) {
  const water = mode === 'lancha',
    land = mode === 'vuelo'
  const horizon = water ? 117 : 88
  const approach = limit(1 - (goal - d) / 18)
  if (land && approach > 0) {
    c.save()
    c.globalAlpha = approach
    // La aproximación termina con las mismas luces del hangar del amerizaje.
    const x = center(0.09)
    b(0, horizon - 2, 640, 12, '#162638')
    b(0, horizon + 8, 640, 2, '#537284')
    for (let i = -8; i <= 8; i++) {
      const u = x + i * 49
      b(u, horizon, 37, 4, '#152033')
      const h = 6 + rnd(i + 93) * 12
      b(u, horizon - h, 26, h, '#1e2137')
      for (let j = 0; j < 3; j++) b(u + j * 8 + 2, horizon - h + 3, 3, 3, j === 1 ? mint : gold)
      b(u, horizon + 6, 3, 2, '#ffce7188')
    }
    local(c, x + 114, horizon + 9 + 19 * approach, 0.23 + 0.73 * approach ** 2)
    p('#263444', -116, 0, -86, -29, 180, -29, 234, 1)
    b(-97, 0, 231, 13, '#191e33')
    for (let k = 0; k < 17; k++) b(-92 + k * 13, 1, 11, 5, '#ae795e')
    for (const side of [-1, 1]) {
      const x = side * 82
      b(x, -46, 3, 65, ink)
      b(x - 2, -47, 7, 5, gold)
      for (let j = 0; j < 9; j++) b(x - 5 + Math.sin(j + t * 4) * 4, 17 + j * 4, 11, 2, '#ffc57784')
      p('#775546', x, 5, x + 11, 5, x + 30, 48, x + 11, 48)
      for (let j = 0; j < 4; j++) b(x + 4 * j, 11 * j, 4, 19, ink)
    }

    b(-93, 0, 186, 8, '#974f45')
    for (let j = -3; j <= 3; j++) b(j * 27, 8, 6, 14, '#382d39')
    b(-66, -73, 132, 74, '#546479')
    p(ink, -80, -69, 0, -98, 80, -69)
    b(-54, -48, 108, 48, ink)
    for (let j = 0; j < 7; j++) b(-53, -47 + j * 4, 106, 3, '#455971')
    b(-66, -72, 132, 3, '#9fbabc')
    b(-67, -68, 134, 20, '#152039')
    label('BRIAN’S MARINA', 0, -54, 16, gold, true, 'Title')
    glow(-54, -49, 29, '#ffb354a3')
    c.restore()
    c.restore()
  }
  // El tráfico marítimo va por fuera del canal de los paquetes.
  for (const dir of [-1, 1]) {
    const rel = ((dir > 0 ? 18 : 11) + t * (dir > 0 ? 0.32 : -0.52) - d + 2400) % 12
    const q = 1 / (1 + rel * (water ? 1.02 : 0.8))
    const y = horizon + q * (water ? 169 : 191)
    local(c, center(q) + dir * (266 + 22 * Math.sin(t * 0.62)) * q, y + q * 3 * Math.sin(t * 4), q)
    if (dir > 0) p('#ccf8ff66', -17, 0, 18, 0, 56, 65, -49, 65)
    else p('#ccf8ff66', -19, -9, 18, -9, 44, -38, -43, -38)
    for (let i = 0; i < 13; i++)
      b(-31 + rnd(i) * 61, dir > 0 ? (i * 13 + t * 87) % 60 : -rnd(i) * 20, 11, 2, ice)
    p(ink, -37, -26, 37, -26, 22, 3, -23, 3)
    p(dir > 0 ? '#ad4146' : '#2281a1', -33, -22, 33, -22, 20, -1, -20, -1)
    b(-34, -26, 68, 6, ice)
    b(-19, -49, 38, 22, '#2a4e68')
    b(-15, -45, 30, 15, '#7ecacf')
    b(-24, -53, 48, 6, ice)
    b(7, -67, 3, 15, ink)
    b(6, -69, 5, 5, gold)
    b(-2, -46, 4, 18, ink)
    p('#dcffffaa', -15, -44, -3, -44, -15, -32)
    b(-29, -21, 58, 3, ice)
    for (const s of [-1, 1]) {
      line(c, 19 * s, -47, 31 * s, -25, 2, ice)
      b(27 * s - 2, -37, 3, 12, ink)
      b(27 * s - 3, -38, 6, 4, s > 0 ? mint : pink)
      line(c, 18 * s, -54, 27 * s, -80, 1, ink)
      b(12 * s - 3, -14, 6, 4, ink)
      for (let j = 0; j < 16; j++) {
        const v = (t * 1.7 + rnd(j)) % 1
        b(s * (22 + v * 25), -3 - Math.sin(Math.PI * v) * rnd(j + 5) * 10, 4, 2, ice)
      }
    }
    if (dir > 0) {
      b(-10, -20, 20, 24, ink)
      b(-8, -18, 16, 8, '#77899c')
      b(-7, -13, 14, 2, ice)
      b(-17, -60, 29, 6, ink)
      b(-13, -63, 21, 4, ice)
    } else {
      p('#fdf3c9', -29, -23, 29, -23, 0, -6)
      b(-2, -24, 4, 20, '#a3b9c0')
      b(-9, -61, 16, 7, ice)
    }
    c.restore()
  }
}

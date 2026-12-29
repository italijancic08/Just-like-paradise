import { box as b, poly as p, glow, gradient, label } from '../arte'
import { palm } from '../costa'
export type C = CanvasRenderingContext2D
export const ink = '#15152a',
  ice = '#e9fff1',
  gold = '#ffd476',
  pink = '#ff7596',
  mint = '#69f9db'
export const limit = (n: number, l = 0, h = 1) => Math.max(l, Math.min(n, h))
export function rnd(i: number) {
  const n = Math.sin(i * 78.3 + 5) * 43758.55
  return n - Math.floor(n)
}
export function local(c: C, x: number, y: number, z = 1, angle = 0) {
  c.save()
  c.translate(Math.round(x), Math.round(y))
  c.rotate(angle)
  c.scale(z, z)
}
export function line(c: C, x: number, y: number, u: number, v: number, w: number, color: string) {
  c.strokeStyle = color
  c.lineWidth = w
  c.beginPath()
  c.moveTo(Math.round(x), Math.round(y))
  c.lineTo(Math.round(u), Math.round(v))
  c.stroke()
}
// El radar se dibuja ya en el primer cuadro jugable. Usar arcos de Canvas
// también en navegadores y vistas integradas sin roundRect.
export function roundedPath(c: C, x: number, y: number, w: number, h: number, radius: number) {
  const r = Math.min(radius, w / 2, h / 2)
  c.beginPath()
  c.moveTo(x + r, y)
  c.arcTo(x + w, y, x + w, y + h, r)
  c.arcTo(x + w, y + h, x, y + h, r)
  c.arcTo(x, y + h, x, y, r)
  c.arcTo(x, y, x + w, y, r)
  c.closePath()
}
export function disc(c: C, x: number, y: number, r: number, col: string) {
  c.fillStyle = col
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
}
export function tag(c: C, s: string, y = 341, col = ice) {
  c.font = '11px Space'
  const w = Math.ceil(c.measureText(s).width) + 26
  b(320 - w / 2, y - 15, w, 22, '#101125e8')
  b(320 - w / 2, y - 15, 3, 22, col)
  label(s, 320, y, 11, col, true)
}
export function arrow(x: number, y: number, col = gold) {
  p(ink, x - 10, y - 8, x + 10, y - 8, x, y + 4)
  p(col, x - 8, y - 7, x + 8, y - 7, x, y + 1)
}
export function weather(c: C, t: number, h: number, dark = 0, night = false, pan = 0) {
  gradient(0, h, night ? ['#090d23', '#2b2951', '#a45669'] : ['#275594', '#5bbde3', '#ffedc1'])
  const sx = 457 + pan * 0.3
  glow(sx, h * 0.45, night ? 65 : 110, night ? '#98dff979' : '#fff4bcb5')
  disc(c, sx, h * 0.45, night ? 13 : 23, night ? '#ebfcff' : '#fff9df')
  for (let i = 0; i < 68; i++) {
    if (night)
      b(
        (rnd(i) * 640 + pan * 0.15 + 640) % 640,
        rnd(i + 23) * h * 0.75,
        1 + (i % 3 === 0 ? 1 : 0),
        1,
        ice,
      )
    if (i >= 12) continue
    const u = ((i * 177 + pan + t * 3 + 920) % 920) - 220,
      v = h * (0.19 + rnd(i) * 0.75)
    for (let j = 0; j < 11; j++) {
      let a = 3 + Math.round(rnd(i * 19 + j) * h * 0.22 * Math.sin(j * 0.31))
      b(u + j * 13, v - a, 29, a, night ? '#29224759' : '#fffcde86')
      b(u + j * 13 - 6, v - 3, 42, 5, night ? '#39285077' : '#f4e7d966')
    }
  }
  if (dark) {
    c.save()
    c.globalAlpha = limit(dark)
    gradient(0, h, ['#121934', '#333e5a', '#8d969f', '#ffe2bc'])
    for (let i = 0; i < 89; i++) {
      const x = ((i * 71 + t * 9 + pan + 820) % 820) - 145,
        y = rnd(i) * h * 0.55
      b(x, y, 135, 8 + rnd(i + 1) * 19, '#2029444e')
      b(x + 13, y + 11, 84, 9, '#24314f5c')
    }
    c.restore()
  }
  for (let i = -3; i < 145; i++) {
    const x = i * 5 + ((pan * 0.25) % 5),
      a = 5 + 4 * Math.sin(i * 0.2) + rnd(i) * 7
    b(x, h - a, 6, a + 2, night ? '#292238' : dark > 0.5 ? '#47576a' : '#447f91')
    if (night && i % 3 === 1) {
      const z = rnd(i) * 30
      b(x, h - z, 12, z, '#211d37')
      for (let j = 0; j < z / 5; j++) b(x + 2, h - j * 5, 4, 1, j % 3 ? '#db9b70' : '#55b6ca')
    }
  }
}
export function rain(c: C, t: number, strength = 1) {
  c.save()
  c.globalAlpha = strength
  for (let i = 0; i < 120; i++) {
    const y = (rnd(i) * 400 + t * (291 + rnd(i + 17) * 172)) % 400
    b(((rnd(i + 101) * 700 - y * 0.15 + 700) % 700) - 8, y, 1, 6 + (i % 9), '#d4eeff65')
  }
  if (t % 9 < 0.095) b(0, 0, 640, 360, '#ebf5ff5a')
  c.restore()
}
export function keyIsland(c: C, x: number, y: number, z: number, n: number, night = false) {
  local(c, x, y, z)
  p('#264356', -138, 0, -77, -14, 92, -13, 130, 0, 80, 5, -75, 6)
  b(-104, -4, 207, 5, night ? '#634c52' : '#e3c186')
  for (let j = 0; j < 4; j++) palm(-80 + rnd(n + j) * 149, -8, 33 + rnd(n + 3 * j) * 67, n + j)
  for (let i = 0; i < 35; i++) {
    const v = rnd(i + n) * 16 + 3,
      u = -113 + i * 6
    b(u, -v - 5, 16, v, night ? '#162536' : '#17444b')
    b(u, -v - 8, 13, v * 0.6, night ? '#254153' : ['#497e42', '#297057', '#699951'][i % 3])
  }
  b(-90, 4, 127, 2, '#ffffff6a')
  b(-49, 9, 106, 1, '#ffffff7e')
  c.restore()
}
// Hidroavión, cola alta y dos flotadores. Origen en el fuselaje.
export function plane(
  c: C,
  x: number,
  y: number,
  z: number,
  bank: number,
  t: number,
  side = false,
  pitch = 0,
) {
  local(c, x, y, z, bank)
  if (side) {
    // Flotador de babor, deriva y estabilizador detrás del timón.
    p(ink, -59, 26, 57, 26, 51, 34, -49, 34)
    b(-55, 27, 106, 3, '#7f9cad')
    line(c, -24, 9, -37, 28, 3, ink)
    line(c, 20, 12, 34, 29, 3, ink)
    p(
      ink,
      -87,
      -6,
      -90,
      -37,
      -73,
      -37,
      -54,
      -15,
      24,
      -19,
      41,
      -5,
      64,
      0,
      66,
      14,
      51,
      18,
      8,
      18,
      -84,
      2,
    )
    p(
      ice,
      -84,
      -8,
      -87,
      -35,
      -74,
      -35,
      -56,
      -12,
      23,
      -17,
      39,
      -3,
      62,
      1,
      63,
      12,
      51,
      15,
      9,
      15,
      -81,
      0,
    )
    p('#237cad', -85, -10, -23, 0, 63, 3, 62, 10, -6, 6, -82, -3)
    b(-84, -24, 15, 7, '#2ba0ca')
    for (let i = 0; i < 4; i++) b(-30 + i * 15, -10, 12, 10, ink)
    p('#4e728e', 30, -9, 39, 0, 30, 0)
    b(-44, -22, 75, 6, ink)
    b(-40, -21, 69, 3, ice)
    for (const u of [-26, 24]) line(c, u, -17, u + 8, 35, 3, '#56607a')
    p(ink, -55, 31, 65, 31, 57, 40, -46, 40)
    b(-51, 32, 112, 4, ice)
    p('#226494', -87, -27, -61, -9, -80, -12)
    p(ink, -105, -14, -91, -18, -64, -14, -58, -9, -98, -9)
    p(ice, -102, -13, -90, -16, -66, -13, -63, -11, -97, -11)
    b(-88, -35, 3, 17, '#75a0bd')
    b(-89, -38, 6, 3, pink)
    b(-75, -7, 17, 2, ice)
    b(-70, -5, 10, 2, '#124e76')
    b(-37, -13, 2, 23, '#698ba4')
    b(-16, -13, 1, 25, '#698ba4')
    b(-21, 4, 4, 2, ice)
    for (let i = 0; i < 4; i++) p('#5786a5', -29 + i * 15, -9, -22 + i * 15, -9, -29 + i * 15, -3)
    p('#c4d5d8', -39, -22, 26, -22, 6, -14, -55, -15)
    b(-55, -16, 62, 3, '#46678c')
    line(c, -46, -14, -8, 11, 2, '#36485e')
    line(c, 7, -14, -6, 12, 2, '#36485e')
    b(-49, 37, 101, 2, '#235883')
    b(58, 4, 16, 6, ink)
    b(64, -18 + Math.sin(t * 40) * 13, 3, 42 - Math.sin(t * 40) * 26, '#10203baa')
  } else {
    b(-23, -25, 46, 53, '#0e1d34')
    b(-20, -23, 40, 48, '#91b6c4')
    for (const sign of [-1, 1]) {
      c.save()
      c.scale(sign, 1)
      line(c, 16, 17, 40, 44, 4, ink)
      line(c, 14, 2, 84, -19, 4, ink)
      p(ink, 18, -26, 146, -22, 152, -11, 12, -8)
      p(ice, 18, -24, 143, -21, 148, -14, 18, -13)
      b(72, -24, 23, 12, '#1480b7')
      b(99, -23, 5, 11, '#185486')
      // Alerones opuestos en el giro, flaps interiores simétricos en el cabeceo.
      const roll = limit(bank / 0.35, -1, 1)
      for (const [lo, hi, deflect] of [[26, 82, 8 * pitch], [85, 139, -sign * roll * 10]]) {
        const edge = -8 + deflect
        p(ink, lo, -15, hi, -15, hi - 2, edge, lo + 2, edge)
        p(deflect < 0 ? ice : '#7294ab', lo + 2, -14, hi - 2, -14,
          hi - 4, edge - 1, lo + 4, edge - 1)
        line(c, lo + 2, -15, hi - 2, -15, 1, ink)
      }
      p(ink, 26, 36, 48, 36, 47, 56, 30, 56)
      b(29, 38, 17, 14, ice)
      b(31, 42, 14, 9, '#688798')
      b(29, 40, 16, 4, '#1e6aa6')
      const color = sign < 0 ? '#ff594e' : mint
      b(146, -20, 4, 4, color)
      glow(148, -19, 9, color)
      b(5, -17, 13, 14, '#2b445e')
      b(6, -17, 10, 3, '#5489a8')
      c.restore()
    }
    p(ink, -22, 4, 22, 4, 9, 33, -9, 33)
    p('#dfebdc', -19, 5, 19, 5, 6, 31, -6, 31)
    p('#218ab6', -19, 9, 19, 9, 15, 17, -15, 17)
    p(ink, -65, 15, 65, 15, 58, 26, -58, 26)
    b(-60, 16, 120, 6, ice)
    // El cono posterior une el fuselaje con el conjunto de cola.
    p(ink, -64, 13, -49, 7, -12, 10, 0, 16, 12, 10, 49, 7, 64, 13, 57, 22, -57, 22)
    p('#dbe9de', -60, 14, -48, 10, -4, 14, 48, 10, 60, 14, 55, 19, -55, 19)
    for (const k of [-1, 1]) {
      b(44 * k - 4, 11, 8, 10, '#2783b5')
      const elevator = 26 - pitch * 10
      p(ink, k * 11, 19, k * 57, 19, k * 53, elevator, k * 11, elevator)
      line(c, k * 14, elevator - 2, k * 52, elevator - 2, 3, '#87bac7')
      line(c, k * 7, 27, k * 38, 21, 2, '#52687c')
    }
    b(-9, -41, 18, 70, ink)
    b(-6, -39, 12, 65, ice)
    b(-5, -30, 10, 14, '#3583bd')
    b(-2, -37, 4, 61, '#83afbd')
    b(-3, -43, 6, 4, Math.sin(6 * t) > 0 ? pink : ice)
  }
  c.restore()
}
export function truck(
  c: C,
  x: number,
  y: number,
  z: number,
  body = '#247277',
  pickup = true,
  brake = false,
  front = false,
) {
  local(c, x, y, z)
  const metal = '#7898a2'
  b(-52, -8, 104, 12, '#0909179a')
  for (const u of [-45, 30]) b(u, -19, 15, 19, '#090b19')
  p(ink, -46, -13, -41, -49, -33, -66, 33, -66, 41, -49, 46, -13)
  p(body, -44, -14, -38, -49, -31, -64, 31, -64, 38, -49, 44, -14)
  b(-31, -64, 62, 2, metal)
  p('#0e1b2c', -35, -44, -29, -60, 29, -60, 35, -44)
  p('#355369', -32, -48, -28, -59, 25, -59, 6, -52)
  for (const u of [-24, 12]) {
    b(u, -53, 13, 11, '#121426')
    b(u + 2, -55, 10, 3, '#162133')
  }
  b(-2, -60, 3, 16, ink)
  for (const u of [-50, 40]) {
    b(u, -49, 10, 7, ink)
    b(u + 1, -49, 9, 2, metal)
  }
  b(-46, -34, 92, 23, ink)
  b(-44, -34, 88, 17, body)
  b(-42, -34, 84, 2, metal)
  if (pickup && !front) {
    p(ink, -37, -42, 37, -42, 42, -31, -42, -31)
    for (let i = -32; i <= 32; i += 8) b(i, -40, 2, 8, '#314057')
    b(-38, -43, 76, 2, '#81acac')
    b(-3, -44, 7, 3, '#ff6349')
  } else {
    b(-36, -43, 72, 8, body)
    if (front) {
      b(-28, -33, 56, 17, ink)
      b(-30, -32, 60, 2, metal)
      b(-28, -20, 56, 2, metal)
    }
  }
  b(-44, -16, 88, 6, metal)
  b(-44, -14, 88, 4, '#2b3148')
  b(-10, -17, 20, 7, ink)
  b(-8, -16, 16, 5, gold)
  b(-6, -14, 11, 1, ink)
  b(-6, -30, 12, 3, ink)
  for (const u of [-44, 34]) {
    b(u - 1, -33, 12, 16, ink)
    const col = front ? '#fff6cd' : brake ? '#ff4540' : '#b43345'
    b(u, -32, 10, 12, col)
    b(u, -26, 10, 2, '#862b37')
    b(u, -31, 8, 3, front ? ice : brake ? '#ffd1a1' : '#ff8362')
    glow(
      u + 5,
      -26,
      front ? 26 : brake ? 29 : 15,
      front ? '#ffefad99' : brake ? '#ff382fbd' : '#ff493a75',
    )
  }
  c.restore()
}

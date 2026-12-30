import { zone, roadScale, roadWidth } from './cayos'
import { box as b, poly as p, label } from '../arte'
import { type C, roundedPath, disc, ice, gold, ink, limit, rnd } from './taller'
// Un único marco para todos los modos del nivel.
export const radar = { x: 11, y: 251, w: 127, h: 88 }
function border(c: C) {
  const { x, y, w, h } = radar
  roundedPath(c, x, y, w, h, 9)
}
export function mapBase(c: C) {
  c.save()
  border(c)
  c.fillStyle = '#2f6f9a'
  c.fill()
  c.clip()
}
export function mapFrame(c: C, name: string, heading = 0) {
  c.restore()
  c.save()
  border(c)
  c.lineWidth = 1.5
  c.strokeStyle = '#e4efff'
  c.stroke()
  disc(c, 125, 264, 10, ink)
  label('N', 125 - Math.sin(heading) * 4, 267 - Math.cos(heading) * 4, 9, ice, true)
  b(11, 228, 127, 18, '#0b1021de')
  label(name, 74, 241, 10, ice, true)
  c.restore()
}
export function playerMarker(c: C, x: number, y: number, angle = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  p(ink, 0, -11, 9, 8, 0, 5, -9, 8)
  p(ice, 0, -8, 6, 6, 0, 3, -6, 6)
  c.restore()
}
// Trazado acumulado y proyección en el sentido de marcha como en Viaje.
export class Track {
  points: { x: number; y: number; h: number; k: number }[] = []
  constructor(public mode: string) {
    let x = 0,
      y = 0,
      h = 0
    const turns =
      mode === 'fuga' ? [] : mode === 'taller'
        ? [
            [1, 5, -0.77],
            [5, 8, 0.86],
            [12, 16, -0.74],
            [16, 19, 0.78],
          ]
        : mode === 'boutique'
          ? [
              [2, 7, 0.72],
              [8, 13, -0.92],
              [16, 21, 0.65],
            ]
          : mode === 'deposito'
            ? [
                [1, 5, -0.86],
                [5, 8, 0.8],
                [13, 17, -0.9],
              ]
            : mode === 'cal'
              ? [
                  [3, 10, -1],
                  [11, 17, 0.9],
                  [20, 29, 0.84],
                  [33, 40, -1],
                  [44, 51, -0.65],
                  [54, 61, 0.78],
                ]
              : mode === 'casa'
                ? [
                    [2, 8, 0.86],
                    [12, 21, -0.56],
                    [29, 37, 0.55],
                    [42, 50, -1],
                    [51, 59, 0.9],
                  ]
                : [
                    [3, 9, -0.68],
                    [11, 20, 1],
                    [22, 29, -1],
                    [32, 42, 0.73],
                    [45, 52, -0.87],
                    [53, 63, 0.9],
                  ]
    const road = !['lancha', 'vuelo', 'despegue'].includes(mode)
    for (let i = -200; i < 1500; i++) {
      const d = i / (road ? 10 * roadScale : 10),
        k = turns.reduce(
          (n, [a, z, f]) =>
            d > a && d < z ? n + f * Math.sin((Math.PI * (d - a)) / (z - a)) ** 2 : n,
          0,
        )
      this.points.push({ x, y, h, k })
      h += (k * 0.025) / (road ? roadScale : 1)
      x += Math.sin(h) * 0.86
      y -= Math.cos(h) * 0.86
    }
  }
  // Conservar la ruta ya recorrida y girar el trazado desde el cruce.
  takeTurn(at: number, side: number, length: number) {
    if (!side || !Number.isFinite(at) || !(length > 0)) return
    const begin = Math.max(0, Math.round(at * 10) + 200)
    const start = this.points[begin]
    if (!start) return
    const count = Math.max(1, Math.round(length * 10))
    const angle = Math.sign(side) * Math.PI / 2
    for (let i = begin; i < this.points.length; i++) {
      const point = this.points[i]
      const u = Math.min(1, (i - begin) / count)
      point.h = start.h + angle * u
      if (i > begin) {
        const prev = this.points[i - 1]
        const h = (prev.h + point.h) / 2
        point.x = prev.x + Math.sin(h) * 0.86
        point.y = prev.y - Math.cos(h) * 0.86
      }
    }
  }
  at(d: number) {
    return this.points[limit(200 + Math.round(d * 10), 0, this.points.length - 1)]
  }
  preview(d: number) {
    // Muestras a décimas de distancia y suavizado entre dos posiciones de la cámara.
    const offset = [0]
    let slope = 0
    for (let i = 0; i < 100; i++) {
      const pos = (d + i * 0.1) * 10,
        f = pos - Math.floor(pos),
        index = Math.floor(pos) / 10
      const k = this.at(index).k * (1 - f) + this.at(index + 0.1).k * f
      slope += k * 0.1
      offset.push(offset[i] + slope * 0.1)
    }
    return (q: number) => {
      if (q >= 1) return 0
      const n = Math.min(99.999, (10 * (1 / Math.max(q, 0.01) - 1)) / 1.26)
      const j = Math.floor(n)
      const delta = offset[j] + (offset[j + 1] - offset[j]) * (n - j)
      return 168 * Math.tanh((delta * 41) / (1 + n * 0.126) / 168)
    }
  }
  draw(
    c: C,
    d: number,
    goal: number,
    lateral: number,
    traffic: { x: number; d: number; done: boolean }[],
    speed: number,
    road: boolean,
    air: boolean,
  ) {
    const { x: X, y: Y, w: W, h: H } = radar,
      cx = X + W / 2,
      cy = Y + H * 0.68
    const m = this.at(d),
      a = m.h
    const point = (s: number, l = 0) => {
      if (road && s < d) {
        const back = (d - s) * 8.6
        return [
          m.x - Math.sin(a) * back + Math.cos(a) * l,
          m.y + Math.cos(a) * back + Math.sin(a) * l,
        ] as const
      }
      const n = this.at(s)
      return [n.x + Math.cos(n.h) * l, n.y + Math.sin(n.h) * l] as const
    }
    const [px, py] = point(d, lateral * 4)
    mapBase(c)
    c.save()
    c.translate(cx, cy)
    c.rotate(-a)
    c.translate(-px, -py)
    c.lineJoin = c.lineCap = 'round'
    const route = (start: number, end: number, width: number, col: string, off = 0) => {
      c.beginPath()
      for (let s = start; s < end; s += 0.2) c.lineTo(...point(s, off))
      c.lineTo(...point(end, off))
      c.strokeStyle = col
      c.lineWidth = width
      c.stroke()
    }
    for (let i = Math.floor(d - 14); i <= d + 14; i++)
      for (const sign of [-1, 1]) {
        const side = i + sign * 63
        const region = zone(this.mode, i)
        const open = road && region.bridge
        if ((!open && road) || rnd(side) > 0.58)
          disc(
            c,
            ...point(i, sign * (road && !open ? 34 : 46 + rnd(side) * 33)),
            road && !open ? 36 : 13 + rnd(side) * 21,
            road && !open && !region.woods ? '#464955' : '#42705a',
          )
        if (road && region.street && i % 5 === 1) {
          c.beginPath()
          c.moveTo(...point(i))
          c.lineTo(...point(i, sign * 53))
          c.strokeStyle = '#9294a4'
          c.lineWidth = 2
          c.stroke()
          route(i - 1, i + 2, 2, '#868b99', sign * 25)
        }
      }
    if (road) {
      for (const border of [true, false])
        for (let i = -14; i < 14; i++) {
          const width = 2 + roadWidth(this.mode, d + i) / 34
          route(d + i, d + i + 1, width + (border ? 2 : 0), border ? ink : '#d5d7de')
        }
    }
    for (const [w, col] of [
      [6, '#831449'],
      [3.5, '#ff62b2'],
    ] as const)
      route(d, Math.min(goal, d + 14), w, col)
    for (const e of traffic)
      if (!e.done && e.d - d < 9) disc(c, ...point(e.d, e.x * 4), road ? 1.7 : 3, road ? ice : gold)
    c.restore()
    const end = this.at(goal),
      dx = end.x - px,
      dy = end.y - py,
      vx = dx * Math.cos(a) + dy * Math.sin(a),
      vy = dy * Math.cos(a) - dx * Math.sin(a)
    const r = Math.min(1, 61 / (Math.abs(vx) || 1), (vy > 0 ? 25 : 58) / (Math.abs(vy) || 1))
    disc(c, cx + vx * r, cy + vy * r, 5, ink)
    disc(
      c,
      cx + vx * r,
      cy + vy * r,
      3.6,
      this.mode === 'deposito' ? '#65ffab' : this.mode === 'boutique' ? '#ff75bc' : gold,
    )
    playerMarker(c, cx, cy)
    const meters = air ? 51 : road ? 21 : 16,
      left = Math.max(0, (goal - d) * meters)
    b(15, 319, 52, 16, '#080e20dd')
    label(
      left >= 1000 ? (left / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(left) + ' m',
      41,
      331,
      9,
      ice,
      true,
    )
    const names = air
      ? ['Manglares', 'Los Cayos', 'Bahía Coral', 'Key Lento']
      : ['Puente del Cayo', 'Bahía Coral', 'Los Cayos', 'Sunrise RV Park']
    mapFrame(c, road ? zone(this.mode, d).name : names[Math.floor(limit(d / goal) * 3.99)], a)
  }
}

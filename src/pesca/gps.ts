import { box as b, poly as p, label } from '../arte'
import { type C, disc, ice, gold, ink, limit, rnd } from './taller'
// Trazado acumulado y proyección en el sentido de marcha como en Viaje.
export class Track {
  points: { x: number; y: number; h: number; k: number }[] = []
  constructor(public mode: string) {
    let x = 0,
      y = 0,
      h = 0
    const turns =
      mode === 'cal'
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
    for (let i = -200; i < 1500; i++) {
      const d = i / 10,
        k = turns.reduce(
          (n, [a, z, f]) =>
            d > a && d < z ? n + f * Math.sin((Math.PI * (d - a)) / (z - a)) ** 2 : n,
          0,
        )
      this.points.push({ x, y, h, k })
      h += k * 0.025
      x += Math.sin(h) * 0.86
      y -= Math.cos(h) * 0.86
    }
  }
  at(d: number) {
    return this.points[limit(200 + Math.round(d * 10), 0, this.points.length - 1)]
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
    const X = 11,
      Y = 234,
      W = 127,
      H = 88,
      cx = X + W / 2,
      cy = Y + H * 0.68
    const m = this.at(d),
      a = m.h
    const point = (s: number, l = 0) => {
      const n = this.at(s)
      return [n.x + Math.cos(n.h) * l, n.y + Math.sin(n.h) * l] as const
    }
    const [px, py] = point(d, lateral * 4)
    const rect = () => {
      c.beginPath()
      c.roundRect(X, Y, W, H, 9)
    }
    c.save()
    rect()
    c.fillStyle = '#2f6f9a'
    c.fill()
    c.clip()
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
        const open =
          road &&
          ((this.mode === 'casa' && i > 9 && i < 42) || (this.mode === 'cal' && i > 16 && i < 31))
        if ((!open && road) || rnd(side) > 0.58)
          disc(
            c,
            ...point(i, sign * (road && !open ? 34 : 46 + rnd(side) * 33)),
            road && !open ? 36 : 13 + rnd(side) * 21,
            road && !open ? '#464955' : '#42705a',
          )
        if (road && !open && i % 3 === 0) {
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
      route(d - 14, d + 14, 11, ink)
      route(d - 14, d + 14, 9, '#d5d7de')
    }
    for (const [w, col] of [
      [6, '#4b1478'],
      [3.5, '#d27bff'],
    ] as const)
      route(d, Math.min(goal, d + 14), w, col)
    for (const e of traffic)
      if (!e.done && e.d - d < 9) disc(c, ...point(e.d, e.x * 4), road ? 1.7 : 3, road ? ice : gold)
    c.restore()
    rect()
    c.lineWidth = 1.5
    c.strokeStyle = '#e4efff'
    c.stroke()
    const end = this.at(goal),
      dx = end.x - px,
      dy = end.y - py,
      vx = dx * Math.cos(a) + dy * Math.sin(a),
      vy = dy * Math.cos(a) - dx * Math.sin(a)
    const r = Math.min(1, 61 / (Math.abs(vx) || 1), (vy > 0 ? 25 : 58) / (Math.abs(vy) || 1))
    disc(c, cx + vx * r, cy + vy * r, 5, ink)
    disc(c, cx + vx * r, cy + vy * r, 3.6, gold)
    p(ink, cx, cy - 11, cx + 9, cy + 8, cx, cy + 5, cx - 9, cy + 8)
    p(ice, cx, cy - 8, cx + 6, cy + 6, cx, cy + 3, cx - 6, cy + 6)
    disc(c, 125, 247, 10, ink)
    label('N', 125 - Math.sin(a) * 4, 250 - Math.cos(a) * 4, 9, ice, true)
    const meters = air ? 51 : road ? 21 : 16,
      left = Math.max(0, (goal - d) * meters)
    b(15, 302, 52, 16, '#080e20dd')
    label(
      left >= 1000 ? (left / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(left) + ' m',
      41,
      314,
      9,
      ice,
      true,
    )
    const names =
      this.mode === 'cal'
        ? ['Marina de Brian', 'Bahía Coral', 'Los Cayos', 'Casa de Cal']
        : this.mode === 'casa'
          ? ['Los Cayos', 'Viaducto', 'Viaducto', 'Key Lento']
          : air
            ? ['Manglares', 'Los Cayos', 'Bahía Coral', 'Key Lento']
            : ['Puente del Cayo', 'Bahía Coral', 'Los Cayos', 'Sunrise RV Park']
    b(11, 211, 127, 18, '#0b1021de')
    label(names[Math.floor(limit(d / goal) * 3.99)], 74, 224, 10, ice, true)
    b(541, 12, 87, 22, '#101225dc')
    label(Math.round(speed * meters * 3.6) + ' km/h', 584, 27, 12, ice, true)
  }
}

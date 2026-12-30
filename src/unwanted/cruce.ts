import { box as b, gradient, glow, label } from '../arte'
import { type C, limit, ink, ice, gold, disc, rnd, line, truck } from '../pesca/taller'
import type { Course } from '../pesca/recorrido'
import { rear } from './autos'

type Point = [number, number, number]
const smooth = (v: number) => {
  v = limit(v)
  return v * v * (3 - 2 * v)
}
const half = Math.PI / 2

// Dos avenidas ortogonales en coordenadas de mundo. X es la transversal y Z la de entrada.
export class Crossing {
  private cars: { x: number; z: number; speed: number }[]
  private start: number
  private lane: number
  private transition = document.createElement('canvas')
  private name: string
  constructor(
    r: Course,
    readonly side: number,
    at: number,
  ) {
    this.transition.width = 640
    this.transition.height = 360
    this.lane = r.x
    this.start = r.time
    this.name =
      at < 10
        ? 'RIVER RD'
        : at < 15
          ? 'BAY ST'
          : at < 20
            ? '3RD AVE'
            : at < 25
              ? 'OAK ST'
              : 'PIER RD'
    this.cars = r.targets
      .filter((a) => !a.done && a.d > at)
      .map((a) => ({ x: a.x * 185, z: (a.d - at) * 428 - 245, speed: a.velocity * 428 }))
  }
  draw(c: C, r: Course, u: number) {
    const mix = 1 - smooth(Math.min(u / 0.075, (1 - u) / 0.11))
    if (mix > 0) this.transition.getContext('2d')!.drawImage(c.canvas, 0, 0, 640, 360)
    const side = this.side
    const turn = limit(u / 0.69)
    const a = half * turn
    const angle = side * a
    const yaw = side * half * smooth((u - 0.14) / 0.77)
    const cs = Math.cos(yaw),
      sn = Math.sin(yaw)
    const exit = limit((u - 0.69) / 0.31)
    const rise = Math.sin(Math.PI * u) ** 2
    // El eje trasero entra por el paso peatonal y sale ya paralelo a la avenida lateral.
    const x = this.lane * 185 + side * (245 * (1 - Math.cos(a)) + exit * 280)
    const z = 245 * (Math.sin(a) - 1) - side * 185 * r.x * smooth(exit)
    const lateral = this.lane * 94 * (1 - smooth(u / 0.55)) + r.x * 94 * smooth(exit)
    const focal = 340,
      back = 340 + rise * 174,
      high = 173 + rise * 161,
      horizon = 121 - rise * 61
    const view = ([X, Z, H]: Point): Point => [
      (X - x) * cs - (Z - z) * sn + lateral,
      back + (X - x) * sn + (Z - z) * cs,
      high - H,
    ]
    const screen = ([X, D, Y]: Point): [number, number] => [
      320 + (focal * X) / D,
      horizon + (focal * Y) / D,
    ]
    // Recorte contra el plano cercano para que una fachada no se invierta al pasar detrás.
    function face(color: string, ...vertices: Point[]) {
      const v = vertices.map(view)
      if (v.every((q) => q[1] < 32)) return
      c.beginPath()
      let prev = v[v.length - 1]
      for (const q of v) {
        if (prev[1] < 32 !== q[1] < 32) {
          const k = (32 - prev[1]) / (q[1] - prev[1])
          c.lineTo(...screen([prev[0] + (q[0] - prev[0]) * k, 32, prev[2] + (q[2] - prev[2]) * k]))
        }
        if (q[1] >= 32) c.lineTo(...screen(q))
        prev = q
      }
      c.closePath()
      c.fillStyle = color
      c.fill()
    }
    function flat(color: string, X: number, Z: number, w: number, d: number) {
      face(color, [X, Z, 0], [X + w, Z, 0], [X + w, Z + d, 0], [X, Z + d, 0])
    }
    gradient(0, 135, ['#523957', '#ee8a77', '#ffcf8f'])
    const sun = 421 - r.checkpoint!.heading * 330
    disc(c, sun, horizon - 40, 25, '#ffdf99')
    glow(sun, horizon - 40, 82, '#ffdb7466')
    for (let i = 0; i < 42; i++) {
      const h = 14 + rnd(i) * 50
      b(((i * 29 - yaw * 190 + 1218) % 1218) - 120, horizon - h, 32, h + 6, '#764659')
    }
    b(0, horizon, 640, 360, '#b49083')
    flat('#686276', -241, -8000, 482, 16000)
    flat('#625e71', -8000, -241, 16000, 482)
    for (const across of [false, true]) {
      const mark = (col: string, l: number, d: number, w: number, len: number) =>
        across ? flat(col, d, l, len, w) : flat(col, l, d, w, len)
      for (const s of [-1, 1]) {
        const from = s > 0 ? 245 : -6500
        for (const k of [-1, 1]) {
          mark(ice, k * 235, from, 4, 6255)
          mark(gold, k * 5, from, 3, 6255)
          mark('#e1ceaf', k * 263 - 18, from, 36, 6255)
          for (let j = 0; j < 19; j++) mark('#efe4d4', k * 120, s * (372 + j * 156), 5, s * 82)
        }
        for (let j = -8; j <= 8; j++) mark('#f1e8d4', j * 26 - 9, s * 251, 17, s * 55)
        mark(ice, -226, s * 328, 452, s * 5)
      }
    }
    const layers: { d: number; paint: () => void }[] = []
    function add(X: number, Z: number, paint: () => void) {
      const [, d] = view([X, Z, 0])
      if (d > 0) layers.push({ d, paint })
    }
    // Cada esquina tiene dos frentes. Los dos comparten el mismo vértice durante todo el giro.
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        for (const across of [true, false])
          for (let j = 0; j < 9; j++) {
            const base = 299 + j * 282
            const pt = (u: number, h: number): Point =>
              across ? [sx * (base + u), sz * 299, h] : [sx * 299, sz * (base + u), h]
            const [X, Z] = pt(140, 0)
            if ((across ? sz * (z - cs * back) : sx * (x - sn * back)) >= 299) continue
            const seed = j * 13 + sx * 3 + sz * 7 + 19
            add(X, Z, () => {
              const rect = (col: string, u: number, h: number, w: number, len: number) =>
                face(col, pt(u, h), pt(u + w, h), pt(u + w, h + len), pt(u, h + len))
              const floors = 2 + Math.floor(rnd(seed) * 4)
              rect(across ? '#794b50' : '#ac6f59', 0, 0, 282, 104 + floors * 49)
              rect(ink, 0, 96 + floors * 49, 282, 8)
              for (let n = 0; n < floors; n++)
                for (let i = 0; i < 6; i++) {
                  const l = 14 + i * 44,
                    h = 106 + n * 49
                  rect('#2a2135', l, h, 33, 35)
                  rect(rnd(seed + i + n * 6) > 0.55 ? '#ffc487' : '#5e586e', l + 3, h + 4, 27, 26)
                  rect('#342539', l + 3, h + 17, 27, 3)
                }
              rect(ink, 0, 0, 282, 93)
              for (let i = 0; i < 5; i++) rect('#45606a', 7 + i * 55, 5, 48, 51)
              rect(j % 2 ? '#237174' : '#90374d', 0, 60, 282, 26)
              rect('#ffbe71', 0, 85, 282, 4)
            })
          }
        const X = sx * 263,
          Z = sz * 263
        add(X, Z, () => {
          const q = view([X, Z, 0]),
            k = focal / q[1]
          const [px, py] = screen(q)
          line(c, px, py, px, py - 193 * k, 6 * k, ink)
          b(px - 12 * k, py - 195 * k, 24 * k, 58 * k, ink)
          for (let i = 0; i < 3; i++)
            disc(
              c,
              px,
              py - (184 - i * 17) * k,
              6 * k,
              i === (sz < 0 ? 0 : 2) ? (sz < 0 ? '#ff5047' : '#51ffc4') : '#494154',
            )
          if (sx === side && sz === 1) {
            b(px - 74 * k, py - 135 * k, 148 * k, 34 * k, ice)
            b(px - 71 * k, py - 132 * k, 142 * k, 28 * k, '#14645f')
            label(this.name, px, py - 111 * k, 20 * k, ice, true, 'Title')
          }
        })
      }
    for (const car of this.cars) {
      const Z = car.z + car.speed * (r.time - this.start)
      add(car.x, Z, () => {
        const q = view([car.x, Z, 0]),
          [px, py] = screen(q)
        if (q[1] > 90) truck(c, px, py, 326 / q[1], '#355372', false, false, car.speed < 0)
      })
    }
    layers.sort((a, b) => b.d - a.d).forEach((i) => i.paint())
    const [px, py] = screen(view([x, z, 0]))
    const size = focal / back
    const drift = Math.sin(angle - yaw)
    // El morro apunta a la salida antes de que la cámara vuelva a quedar detrás.
    c.save()
    c.translate(px, py)
    c.transform(1, drift * 0.08, -drift * 0.72, 1, 0, 0)
    rear(c, 0, 0, size, -1, u < 0.32, r.damage, r.time, drift * 1.55)
    c.restore()
    if (mix > 0) {
      c.save()
      c.globalAlpha = mix
      c.drawImage(this.transition, 0, 0)
      c.restore()
    }
  }
}

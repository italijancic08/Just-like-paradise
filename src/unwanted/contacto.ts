import { box as b, gradient, glow, label as l, poly as p } from '../arte'
import { type C, ink, ice, mint, gold, line, limit, disc } from '../pesca/taller'
import { fx } from '../audio'
import type { Keys } from '../equipate/pelea'

const tau = 2 * Math.PI
const center = [188, 452]
const target = [-2.42, -0.51]
const angle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
export class Contact {
  angles = [0.35, 2.79]
  charge = [0, 0]
  click(x: number, y: number) {
    center.forEach((cx, i) => {
      const r = Math.hypot(x - cx, y - 166)
      if (r > 13 && r < 94) this.angles[i] = Math.atan2(y - 166, x - cx)
    })
  }
  step(dt: number, down: Keys) {
    const dir = [+down('d') - +down('a'), +down('arrowright') - +down('arrowleft')]
    for (let i = 0; i < 2; i++) {
      this.angles[i] = angle(this.angles[i] + dir[i] * dt * 2.13)
      const aligned = Math.abs(angle(target[i] - this.angles[i])) < 0.29
      const prev = this.charge[i]
      this.charge[i] = limit(prev + dt * (aligned ? 1.43 : -3))
      if (prev < 1 && this.charge[i] === 1) fx('access')
    }
    return this.charge.every((q) => q === 1)
  }
  draw(c: C) {
    gradient(0, 360, ['#302033', '#89535c', '#201d2a'])
    b(0, 59, 640, 206, ink)
    for (const x of [0, 532]) for (let i = 0; i < 14; i++) b(x, 76 + i * 12, 108, 6, '#433749')
    p('#332f40', 72, 61, 568, 61, 520, 274, 120, 274)
    const arc = (x: number, r: number, start: number, end: number, w: number, color: string) => {
      c.beginPath()
      c.arc(x, 166, r, start, end)
      c.strokeStyle = color
      c.lineWidth = w
      c.stroke()
    }
    l('PHOENIX    /    ENCENDIDO', 320, 39, 22, ice, true, 'Title')
    for (let i = 0; i < 2; i++) {
      const x = center[i],
        a = this.angles[i],
        aligned = Math.abs(angle(target[i] - a)) < 0.29
      const col = aligned ? mint : gold
      disc(c, x, 166, 91, ink)
      arc(x, 86, 0, tau, 3, '#947671')
      for (let j = 0; j < 40; j++) {
        const q = (j * tau) / 40
        arc(x, j % 5 === 0 ? 76 : 78, q, q + 0.025, j % 5 === 0 ? 10 : 5, '#aa938b')
      }
      arc(x, 76, target[i] - 0.29, target[i] + 0.29, 12, col)
      disc(c, x, 166, 65, '#463d50')
      disc(c, x, 166, 60, '#171829')
      if (aligned) glow(x, 166, 78, '#51ecb745')
      line(c, x, 166, x + Math.cos(a) * 72, 166 + Math.sin(a) * 72, 5, ice)
      disc(c, x, 166, 30, ink)
      arc(x, 30, 0, tau, 2, col)
      l(i ? '←   →' : 'A   D', x, 171, 15, ice, true)
      const start = i ? -Math.PI / 2 : Math.PI / 2
      arc(320, 34, start, start + Math.PI, 7, '#554656')
      arc(320, 34, start, start + Math.PI * this.charge[i], 7, mint)
    }
    disc(c, 320, 166, 24, '#201e30')
    l('IGN', 320, 171, 14, ice, true, 'Title')
    l('Alinea ambas agujas con las zonas doradas y mantenlas en posición.', 320, 304, 12, ice, true)
    l(
      'A / D    Izquierda          ← / →    Derecha          O toca cada anillo',
      320,
      330,
      11,
      gold,
      true,
    )
  }
}

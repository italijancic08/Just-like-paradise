import { radioVisible } from '../radio'
import { Crossing } from './cruce'
import { box as b, glow, poly as p } from '../arte'
import { fx } from '../audio'
import { front } from '../vehiculos'
import { type C, ice, ink, limit, roundedPath } from '../pesca/taller'
import type { Course } from '../pesca/recorrido'
import { ease } from '../pesca/camioneta'

export function stars(c: C, count: number, t: number, blink = false) {
  c.save()
  c.lineJoin = 'round'
  for (let i = 0; i < 6; i++) {
    const x = 615 - i * 23,
      active = i < count
    if (active) glow(x, 24, 20, Math.sin(t * 10) > 0 ? '#fa245577' : '#3787ff88')
    c.beginPath()
    for (let k = 0; k < 10; k++) {
      const a = (k * Math.PI) / 5,
        r = k % 2 ? 5.2 : 11
      c.lineTo(x + Math.sin(a) * r, 24 - Math.cos(a) * r)
    }
    c.closePath()
    c.lineWidth = 3
    c.strokeStyle = '#100e1ce3'
    c.stroke()
    c.fillStyle = active ? (blink && Math.sin(t * 14) < 0 ? '#b4d6ff' : ice) : '#211d32b5'
    c.fill()
    c.lineWidth = 1
    c.strokeStyle = active ? '#ffffed' : '#ede6f385'
    c.stroke()
  }
  c.restore()
}

export class Escape {
  constructor(readonly level = 2) {}
  get finish() {
    return 5.5 + 5 * (this.level + 1) + 3.4
  }
  get remaining() {
    return this.level - this.score
  }
  private readonly arcLength = 2.42
  private passed = 0
  private score = 0
  private turnAt = -10
  private direction = 0
  private pressure = 0
  private get misses() {
    return this.passed - this.score
  }
  get side() {
    return this.remaining === 0 || this.misses === 3 ? 0 : this.score % 2 ? 1 : -1
  }
  get next() {
    return 5.5 + 5 * this.passed
  }
  get free() {
    return this.remaining === 0 && this.turn >= 1
  }
  get caught() {
    return this.pressure >= 1
  }
  private turn = 1
  // Un cuarto de vuelta desplaza el horizonte hasta la siguiente esquina.
  get heading() {
    const u = limit((this.turn - 0.14) / 0.77)
    const blend = u * u * (3 - 2 * u)
    return -(this.score % 2) - this.direction * (1 - blend)
  }
  get curve() {
    return this.direction * Math.sin(this.turn * Math.PI) ** 2
  }
  private crossing?: Crossing
  get turning() {
    return this.turn < 1
  }
  get junction() {
    return this.next + 0.57
  }
  get branch() {
    return this.side
  }
  paintCrossing(c: C, r: Course) {
    if (this.turning) this.crossing?.draw(c, r, this.turn)
  }
  step(r: Course, dt: number) {
    if (r.wrecked) return
    this.turn = limit((r.distance - this.turnAt) / this.arcLength)
    if (this.crossing && !this.turning) {
      this.crossing = undefined
      r.enterAvenue()
    }
    // El espejo muestra la distancia real de captura. La patrulla tarda en cerrar cada tramo.
    this.pressure = Math.min(this.misses / 3, this.pressure + dt * 0.19)
    const s = this.side
    if (!s || r.distance < this.next) return
    if (r.x * s > 0.1) {
      this.score++
      this.direction = s
      this.turnAt = this.next
      this.turn = limit((r.distance - this.turnAt) / this.arcLength)
      this.crossing = new Crossing(r, s, this.turnAt)
      r.vx = 0
      r.track.takeTurn(this.turnAt, s, this.arcLength * 0.69)
      fx('access')
    } else fx('notice')
    this.passed++
  }
  draw(c: C, r: Course) {
    const t = r.time,
      flick = Math.sin(t * 11) > 0,
      close = ease(this.pressure)
    glow(0, 270, 103 + close * 175, flick ? '#fd375b91' : '#2668ff99')
    glow(640, 270, 103 + close * 175, flick ? '#2668ff99' : '#fd375b91')
    stars(c, this.remaining, t, this.remaining === 1)
    c.save()
    if (radioVisible()) {
      c.translate(556, 69)
      c.scale(0.69, 0.69)
      c.translate(-320, -38)
    }
    roundedPath(c, 221, 8, 198, 61, 11)
    c.fillStyle = ink
    c.fill()
    roundedPath(c, 225, 12, 190, 53, 8)
    c.clip()
    b(225, 12, 190, 53, '#d38374')
    for (let j = 0; j < 13; j++) b(225 + j * 15, 17 + ((j * 7) % 11), 14, 18, '#5b4258')
    b(225, 30, 190, 38, '#484359')
    const axis = 320 + this.curve * 57
    for (const s of [-1, 1]) {
      p('#bbb5a6', axis + s * 19, 30, axis + s * 21, 30, 320 + s * 94, 66, 320 + s * 83, 66)
      if (this.remaining >= 2 && (s === 1 || this.remaining >= 3))
        front(c, 320 + s * 57 + this.curve * 25, 46, 0.085 + close * 0.051, t + s, true)
    }
    const z = 0.125 + close * 0.264
    front(
      c,
      320 + this.curve * 40 + (Math.sin(t * 2) * 7 - r.x * 18) * (1 - close),
      53 + close * 20,
      z,
      t,
      true,
    )
    c.restore()
  }
}

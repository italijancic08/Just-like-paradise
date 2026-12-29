import { Track } from './gps'
import { box as b, poly as p, gradient, glow, label } from '../arte'
import { palm } from '../costa'
import { fx } from '../audio'
import {
  type C,
  limit,
  rnd,
  ink,
  gold,
  mint,
  ice,
  pink,
  tag,
  arrow,
  line,
  local,
  weather,
  keyIsland,
  plane,
  rain,
  truck,
} from './taller'
type Mode = 'lancha' | 'despegue' | 'vuelo' | 'cal' | 'casa'
type Target = { d: number; x: number; h: number; id: number; done: boolean }
const routes = {
  lancha: ['SEGUÍ A DONNIE', 67],
  despegue: ['SALÍ DEL PANTANO', 22],
  vuelo: ['VOLVÉ A LA MARINA', 43],
  cal: ['LLEVÁ A CAL A CASA', 63],
  casa: ['VOLVÉ A TU CASA', 60],
} as const
const radio = {
  lancha: [
    'Cal  ·  ¡Va a pasar por encima del puente!',
    'Jason  ·  ¡Ahí va el primero! Acercate a la carga.',
    'Cal  ·  Me debe una cerveza por cada uno.',
    'Jason  ·  Está bajando. Se mete en el canal.',
  ],
  despegue: [
    'Donnie  ·  ¡Dale, que nos siguen disparando!',
    'Jason  ·  ¿Qué le hiciste a este avión?',
  ],
  vuelo: [
    'Donnie  ·  La marina queda del otro lado de la tormenta.',
    'Jason  ·  ¿Qué le vamos a contar a Brian?',
    'Donnie  ·  Yo hablo. Vos seguime la corriente.',
    'Jason  ·  Ahí están los muelles.',
  ],
  cal: [
    'Cal  ·  No me siento las piernas, hermano.',
    'Jason  ·  Mañana tengo que pasar por la armería.',
    'Cal  ·  ¿Y cuándo sale Lucía?',
    'Jason  ·  Mucho antes de lo que pensábamos.',
  ],
  casa: ['', '', '', ''],
}
function boat(c: C, x: number, y: number, t: number, tilt: number) {
  local(c, x, y + Math.sin(t * 6) * 2, 1, tilt)
  c.scale(1.09, 0.85)
  p('#d8fffa88', -42, 0, 42, 0, 89, 92, -85, 92)
  for (let j = 0; j < 120; j++) {
    const q = (rnd(j) + t * 1.7) % 1
    b((rnd(j + 7) - 0.5) * (90 + 85 * q), q * 89, 3 + q * 7, 3, j % 3 ? ice : '#55babb')
  }

  for (const j of [-1, 1]) {
    c.save()
    c.scale(j, 1)
    p('#b5ffeb99', 28, -52, 117, 97, 11, 106)
    for (let i = 0; i < 80; i++) {
      const s = (rnd(i + 32 * j) + t * 1.2) % 1
      b(
        31 + s * (23 + 67 * rnd(i)),
        s * 128 - 48 - rnd(i + 3) * 20,
        2 + 12 * s,
        2 + s * 4,
        i % 4 ? '#eeffefd6' : '#74e2df',
      )
    }
    c.restore()
  }
  p(ink, -61, -24, -41, -86, 41, -86, 61, -24, 54, 4, 0, 16, -54, 4)
  p('#f5eacb', -58, -25, -39, -83, 39, -83, 58, -25, 52, 2, 0, 12, -52, 2)
  p('#253854', -52, -31, -36, -76, 36, -76, 52, -31)
  b(-28, -95, 56, 53, '#283c57')
  b(-25, -92, 50, 46, '#88cbdb')
  p('#cff4eb', -25, -92, 23, -92, -25, -78)
  for (const s of [-1, 1]) {
    const u = s * 16
    b(u - 7, -109, 14, 19, ink)
    b(u - 6, -107, 12, 13, s === 1 ? '#69453d' : '#73453d')
    b(u - 7, -111, 14, 7, s === 1 ? '#d89230' : '#293447')
    b(u - 8, -106, 17, 3, s === 1 ? gold : '#ada69c')
    b(u - 11, -94, 22, 33, ink)
    b(u - 10, -93, 20, 30, s === 1 ? '#854955' : '#fff7dd')
    if (s === 1)
      for (let i = 0; i < 14; i++)
        b(u - 10 + ((i * 13) % 17), -93 + ((i * 7) % 25), 3, 3, i % 2 ? gold : '#8cd797')
    else {
      b(u - 6, -89, 12, 12, '#5c8793')
      b(u - 3, -87, 6, 7, '#bed7d3')
    }
  }
  for (const side of [-1, 1]) {
    p('#7ba6af', side * 57, -27, side * 41, -82, side * 33, -80, side * 48, -28)
    line(c, side * 56, -41, side * 39, -99, 3, ice)
    line(c, side * 39, -99, side * 39, -77, 3, ice)
    b(side * 55 - 4, -39, 8, 12, ink)
    b(side * 55 - 3, -38, 6, 5, side < 0 ? pink : mint)
    b(side * 40 - 6, -47, 12, 12, '#a76442')
  }
  b(-36, -69, 72, 31, ink)
  b(-33, -66, 66, 23, '#9cbabd')
  b(-32, -66, 64, 9, ice)
  b(-30, -49, 60, 5, '#546078')
  b(-55, -33, 110, 23, '#1b4563')
  b(-56, -34, 112, 6, ice)
  b(-54, -18, 108, 5, '#d54e4c')
  for (const u of [-34, 5]) {
    b(u, -44, 29, 51, ink)
    b(u + 2, -42, 25, 27, '#343951')
    b(u + 4, -42, 21, 3, '#658296')
    b(u + 2, -34, 25, 5, '#e45651')
    for (let k = 0; k < 3; k++) b(u + 5, -25 + k * 3, 18, 1, ink)
    b(u + 6, 5, 17, 9, ink)
    b(u + 3, -39, 2, 29, '#738298')
    label('250', u + 15, -26, 7, ice, true)
    b(u + 7, -6, 15, 5, '#314459')
  }
  c.restore()
}
export class Course {
  track: Track
  mode: Mode
  planeX = 0
  x = 0
  vx = 0
  h = 0
  vh = 0
  time = 0
  distance = 0
  speed = 0
  score = 0
  damage = 0
  hit = 0
  msg = ''
  notice = 0
  goal = 0
  needs = 0
  targets: Target[] = []
  constructor(mode: Mode) {
    this.mode = mode
    this.track = new Track(mode)
    this.goal = routes[mode][1]
    this.h = mode === 'vuelo' ? 0.53 : 0
    if (this.road) {
      for (let d = 5, i = 1; d < this.goal - 2; d += 2.95 - rnd(i) * 0.8, i++) {
        const lane = Math.floor(rnd(i + this.goal) * 3)
        this.add(d, (lane - 1) * 0.78, 0)
        if (i % 4 === 3) this.add(d, (((lane + 1) % 3) - 1) * 0.78, 0)
      }
    } else {
      let lanes =
        mode === 'lancha'
          ? [-0.71, 0.77, -0.44]
          : mode === 'despegue'
            ? [0, -0.62, 0.6, 0.1]
            : [0.48, -0.7, -0.32, 0.69, 0.18, -0.6, 0.15, 0]
      this.needs = lanes.length
      lanes.forEach((x, i) =>
        this.add(
          mode === 'lancha' ? 20 + i * 20 : 5 + i * 5,
          x,
          mode === 'lancha'
            ? 0
            : mode === 'vuelo'
              ? [0.55, 0.78, 0.34, 0.68, 0.51, 0.27, 0.38, 0.12][i]
              : [0.36, 0.55, 0.28, 0.62][i],
        ),
      )
    }
  }
  add(d: number, x: number, h: number) {
    this.targets.push({ d, x, h, id: this.targets.length, done: false })
  }
  get road() {
    return this.mode === 'casa' || this.mode === 'cal'
  }
  get air() {
    return !this.road && this.mode !== 'lancha'
  }
  get bend() {
    return this.track.at(this.distance).k
  }
  get next() {
    return this.targets.find((e) => !e.done)
  }
  get final() {
    return this.distance / this.goal
  }
  get horizon() {
    return this.air ? 88 : this.road ? 121 : 117
  }
  step(dt: number, down: (...k: string[]) => boolean) {
    this.time += dt
    this.hit -= dt
    this.notice -= dt
    const dir = +down('d', 'arrowright') - +down('a', 'arrowleft'),
      up = +down('w', 'arrowup') - +down('s', 'arrowdown')
    const speed = this.air ? 1 : up > 0 ? 1.33 : up < 0 ? 0.6 : 1
    this.speed += (speed * (this.hit > 0.48 ? 0.23 : 1) - this.speed) * dt * 3
    // El reloj de lanzamiento es independiente del acelerador. Cada bulto queda a flote hasta recogerlo.
    this.distance += dt * this.speed
    if (this.mode === 'lancha') {
      for (const e of this.targets) {
        const release = 15 + 20 * e.id
        if (this.time < release) e.d = this.distance + 5
        else if (!e.done) e.d = Math.max(this.distance + 0.08, e.d)
      }
      if (this.score < 3) this.goal = this.distance + Math.max(2, 67 - this.time)
    }
    this.planeX +=
      ((this.targets.find((e) => this.time < 17 + 20 * e.id)?.x ?? 0) - this.planeX) * dt * 2.5
    this.vx += (dir * 1.47 - this.vx) * dt * 7.4
    this.x = limit(
      this.x + dt * (this.vx - this.bend * this.speed * (this.road ? 0.28 : 0.14)),
      -1.13,
      1.13,
    )
    if (this.air) {
      this.vh += (up * 0.68 - this.vh) * dt * 6
      this.h = limit(this.h + this.vh * dt)
    }
    for (const e of this.targets) {
      if (e.done || (this.mode === 'lancha' && this.time < 15 + 20 * e.id)) continue
      const dz = e.d - this.distance,
        hit =
          Math.abs(this.x - e.x) < (this.road ? 0.46 : this.air ? 0.49 : 0.39) &&
          (!this.air || Math.abs(this.h - e.h) < 0.29)
      if (dz < 0.14 && hit) {
        e.done = true
        if (this.road) {
          if (this.hit <= 0) {
            this.damage++
            this.hit = 1.16
            this.notice = 1.2
            this.msg = '¡Impacto!   ' + (4 - this.damage) + ' de resistencia'
            fx('crash')
          }
        } else {
          this.score++
          this.msg = this.air ? 'Ruta confirmada' : 'Paquete a bordo'
          this.notice = 0.96
          fx('access')
        }
      } else if (dz < -0.21) {
        e.done = true
        if (!this.road) {
          this.msg = this.air ? 'Baliza perdida' : 'Se escapó un paquete'
          this.notice = 1.2
          fx('radio')
        }
      }
    }
    if (this.damage >= 4) return 'fail'
    if (this.air && this.distance > this.goal - 1.5 && this.score < this.needs) {
      // Extender la aproximación si se perdió un aro.
      this.add(this.goal + 3, Math.sin(this.goal) * 0.74, 0.32)
      this.goal += 5.5
      this.msg = 'Buscá la siguiente baliza'
      this.notice = 2
    }
    if (this.mode === 'vuelo' && this.score === this.needs && this.distance > this.goal - 1.6) {
      this.h *= Math.exp(-dt * 3)
    }
    if (this.distance >= this.goal) return 'done'
    return ''
  }
  draw(c: C) {
    const road = this.road,
      air = this.air,
      t = this.time,
      d = this.distance,
      h = this.horizon,
      f = this.final
    const bridge = (pos: number) =>
      this.mode === 'cal' ? pos >= 17 && pos < 31 : this.mode === 'casa' && pos >= 9 && pos < 42
    const last = this.mode === 'vuelo',
      storm = last
        ? limit(1.3 - f)
        : this.mode === 'lancha'
          ? limit((t / 67 - 0.51) * 2)
          : air
            ? 0.48
            : 0
    const a = this.bend,
      pan = -this.x * 24 + a * 31
    const center = (q: number) =>
      320 -
      91 * this.x * q +
      (1 - q) ** 2 * (a * 51 + this.track.at(d + Math.max(0, 1 - q) * 2.6).k * 88)
    const lane = (q: number, x: number) => center(q) + x * 185 * q
    const py = (q: number) => h + q * (air ? 191 : road ? 173 : 169)
    const scale = (dz: number) => 1 / (1 + Math.max(-0.29, dz) * (road ? 1.26 : air ? 0.8 : 1.02))
    c.save()
    if (this.hit > 0.84) c.translate(Math.sin(t * 94) * 4, Math.sin(t * 65) * 3)
    weather(c, t, h, storm, road, pan)
    if (!road) {
      gradient(
        h,
        360 - h,
        air ? ['#607f95', '#32567a', '#1a3752'] : ['#6fc3cd', '#148ca2', '#12799b', '#13557c'],
      )
      if (air) {
        c.save()
        c.globalAlpha = last ? 1 - limit((f - 0.13) / 0.59) : 1
        gradient(h, 360 - h, ['#729b80', '#346e54', '#153f39'])
        c.restore()
      } else {
        c.save()
        c.globalAlpha = storm * 0.64
        gradient(h, 360 - h, ['#658e99', '#264563'])
        c.restore()
      }
      for (let i = 0; i < 460; i++) {
        const v = (rnd(i * 7) + d * 0.095) % 1,
          q = v * v * 1.62,
          y = py(q)
        const x = ((rnd(i) * 1930 * (0.4 + q * 0.6) + pan + 2000) % 710) - 38
        b(x, y, 3 + q * (5 + rnd(i + 1) * 24), 1 + q, i % 3 ? '#affaea39' : '#07285452')
        if (!air && Math.abs(x - 457 - pan * 0.3) < 18 + q * 57)
          b(x, y, 10 + q * 12, 1 + q, '#fff5c4a8')
      }
    } else {
      gradient(h, 360 - h, ['#241d33', '#151d32', '#0b1421'])
      {
        c.save()
        c.globalAlpha = limit(
          Math.min(d - (this.mode === 'cal' ? 14 : 6), (this.mode === 'cal' ? 32 : 43) - d),
        )
        for (let i = 0; i < 400; i++) {
          const x = rnd(i) * 640,
            y = h + ((rnd(i + 18) + d * 0.046) % 1) ** 2 * 244
          b(
            x,
            y,
            2 + (y - h) * 0.12,
            1 + (y - h) * 0.008,
            Math.abs(x - (457 + pan * 0.3)) < 25 + (y - h) * 0.29
              ? '#b9e7fa74'
              : i % 4
                ? '#3687aa36'
                : '#8d86c042',
          )
        }
        c.restore()
      }
      for (let y = h + 1; y < 361; y += 2) {
        const q = (y - h) / 173,
          x = center(q),
          w = 241 * q
        b(x - w, y, w * 2 + 1, 2.3, Math.floor(d * 10 + 13 - 7 / q) % 2 ? '#35354b' : '#343349')
        for (const sign of [-1, 1]) {
          b(x + sign * w - 3 * q, y, Math.max(1, 6 * q), 2.4, gold)
          if (bridge(d + (1 / q - 1) / 1.26)) {
            const u = x + sign * 260 * q
            b(u - 14 * q, y, 29 * q + 1, 3, '#505570')
            b(u - 9 * q, y - 16 * q, 19 * q + 1, 2.7, '#8692a9')
            b(u - 9 * q, y - 19 * q, 19 * q + 1, 2.6, '#bacbd3')
          }
          if ((7000 + 5 * d - 3.6 / q) % 2 < 1)
            b(x + sign * w * 0.3, y, Math.max(1, 4 * q), 2.5, '#f1e9d9')
        }
      }
      p(
        '#ffecaf1d',
        lane(1, this.x) - 51,
        279,
        lane(0.23, this.x) - 77,
        158,
        lane(0.23, this.x) + 77,
        158,
        lane(1, this.x) + 51,
        279,
      )
    }
    if (!road && !air) {
      const lift = Math.exp(-(((d - 5.2) / 2.15) ** 2))
      const u = lane(0.27, this.planeX) + lift * 46,
        v = 72 + Math.sin(t * 1.4) * 5 - 30 * lift
      plane(c, u, v, 0.32, -0.15 * a - 0.13 * lift, t)
    }
    for (let i = Math.ceil(d + 12); i >= Math.floor(d); i--) {
      const dz = i - d
      if (dz < -0.35 && (i !== 8 || air || road)) continue
      const q = scale(dz),
        y = py(q)
      for (const side of [-1, 1]) {
        const x =
          center(q) +
          side * q * (road ? 281 : air ? 200 + rnd(i + side) * 310 : 300 + rnd(i - side) * 260)
        if (road) {
          local(c, x, y, q)
          b(-4, -202, 8, 202, '#101528')
          b(-3, -202, 2, 202, '#617087')
          const u = -side * 55
          b(Math.min(0, u), -202, 58, 4, '#101522')
          b(u - 12, -201, 26, 5, '#fff7c4')
          glow(u, -197, 84, i % 3 ? '#ffac4caa' : '#7feaffbb')
          if (bridge(i)) {
            b(-side * 20 - 4, -18, 8, 19, '#788597')
            b(-side * 20 - 4, -20, 8, 6, ice)
            if (i % 4 === 0) {
              b(-4, -26, 8, 21, '#ff6349')
              glow(0, -14, 21, '#fd6c51bb')
            }
          } else if (i % 6 === 1 || (this.mode === 'cal' && i < 10 && side === -1)) {
            for (let k = 0; k < 3; k++) {
              const x = side * (58 + k * 51)
              b(x - 2, -174 + k * 32, 3, 175 - k * 32, '#697694')
              p('#ffe9c5', x + side * 3, -165 + k * 32, x + side * 34, -47, x + side * 3, -47)
              p('#3195a4', x - 28, -39, x + 28, -39, x + 15, -16, x - 14, -16)
              b(x - 31, -41, 62, 5, ice)
            }
          } else if ((i + side) % 3) {
            const name = ['BAIT & TACKLE', 'SUNSET INN', 'KEYS GAS', 'CORAL BAR', 'FRESH FISH'][
              Math.abs(i + side) % 5
            ]
            b(side * 126 - 70, -132, 140, 36, ink)
            label(name, side * 126, -107, 18, i % 2 ? pink : mint, true, 'Title')
            glow(side * 126, -110, 74, i % 2 ? '#ff607055' : '#48ecdf44')
            b(side > 0 ? 38 : -217, -89, 179, 88, '#211e35')
            b(side > 0 ? 32 : -223, -96, 191, 8, i % 3 === 1 ? pink : '#41cbea')
            for (let j = 0; j < 5; j++)
              b(side * (52 + j * 32) - 9, -57, 20, 28, j % 3 ? '#feaa66' : '#3b5060')
          } else palm(side * 80, 0, 150, i)
          c.restore()
        } else {
          const seed = i * 7 + side
          if (rnd(seed) > 0.48 || f > 0.8)
            keyIsland(
              c,
              x,
              y,
              q * (air ? 0.52 + rnd(seed + 8) * 0.75 : 0.78 + rnd(seed + 9) * 0.95),
              seed,
            )
          else if (i % 4 === 0) {
            local(c, x, y, q)
            b(-57, -2, 114, 3, '#d9ffff98')
            p(ink, -42, -14, 49, -14, 33, 0, -31, 0)
            b(-39, -13, 79, 5, ice)
            b(0, -103, 3, 90, ink)
            p(i % 8 ? ice : '#ffa073', -3, -100, -3, -18, -37, -18)
            p('#ffdeaa', 6, -85, 35, -18, 6, -18)
            c.restore()
          } else if (i % 5 === 1) {
            local(c, x, y, q)
            for (let j = -2; j < 3; j++) b(j * 28, -40, 7, 42, '#734434')
            b(-64, -49, 142, 12, '#cb875f')
            b(-42, -96, 84, 47, '#ffe19f')
            p('#98483d', -59, -94, -25, -121, 29, -121, 57, -94)
            b(-11, -84, 22, 35, '#336477')
            c.restore()
          }
        }
      }
      if (road && i === (this.mode === 'casa' ? 45 : 27) && dz > 0) {
        local(c, center(q), y, q)
        for (const side of [-1, 1]) b(side * 262 - 5, -197, 10, 197, '#8d91a1')
        b(-270, -193, 540, 13, '#49506a')
        b(-148, -225, 296, 68, ice)
        b(-145, -222, 290, 62, '#145856')
        label(
          this.mode === 'casa' ? 'KEY LENTO   ↑' : 'LOS CAYOS   ↑',
          0,
          -183,
          25,
          ice,
          true,
          'Title',
        )
        c.restore()
      }
      if (!road && !air && i === 8 && dz > -0.8) {
        const z = dz >= 0 ? q : 1 / (1 + dz)
        local(c, center(q), py(z), z)
        for (let j = -5; j <= 5; j++) {
          b((j + 0.5) * 600 - 20, -257, 40, 258, '#44495b')
          b((j + 0.5) * 600 - 20, -257, 11, 255, '#898a82')
          b((j + 0.5) * 600 - 38, -265, 76, 28, '#44495b')
        }
        b(-2100, -307, 4200, 44, '#2d3e55')
        b(-2100, -305, 4200, 16, '#9fa9ac')
        b(-2100, -280, 4200, 8, '#596578')
        for (let j = -6; j < 7; j++) {
          const x = j * 320 + ((t * 68) % 320)
          b(x, -333, 72, 26, ink)
          b(x + 11, -349, 40, 17, '#508694')
          b(x, -333, 72, 15, j % 2 ? ice : '#ae5454')
        }
        b(-2100, -319, 4200, 7, '#9cacae')
        c.restore()
      }
    }
    if (air) {
      for (let i = 0; i < 19; i++) {
        let q = (rnd(i) + d * 0.128) % 1
        const x = 320 + (i % 2 ? -1 : 1) * (117 + q * 267) - this.x * 51
        b(x - 52 * q, 56 + rnd(i + 2) * 86, 164 * q, 23 * q, '#d6ecfa41')
      }
    }
    const player = lane(1, this.x)
    for (let k = this.targets.length - 1; k >= 0; k--) {
      const e = this.targets[k],
        dz = e.d - d
      if (e.done || (!road && !air ? t < 15 + 20 * e.id : dz > (road ? 9 : 4.95))) continue
      const q = scale(dz),
        x = lane(q, e.x),
        y = py(q)
      if (road) {
        truck(
          c,
          x,
          y,
          q * 0.94,
          ['#923849', '#b07937', '#287d85', '#65588a', '#667487'][k % 5],
          k % 3 === 0,
          true,
        )
      } else if (air) {
        const vy = 132 + (88 - e.h * 127) * q
        c.save()
        c.strokeStyle = k === this.next?.id ? gold : '#419ea7'
        c.lineWidth = Math.max(2, 6 * q)
        c.beginPath()
        c.ellipse(x, vy, 96 * q, 48 * q, 0, 0, Math.PI * 2)
        c.stroke()
        for (const s of [-1, 1]) {
          b(x + s * 96 * q - 3, vy - 7, 6, 14, ice)
          b(x - 6, vy + s * 48 * q - 2, 12, 4, ice)
        }
        c.restore()
      } else {
        const fall = limit((t - 15 - 20 * e.id) / 1.45),
          sx = lane(0.27, this.planeX),
          sy = 90 + Math.sin(t * 1.4) * 7
        const xx = sx + (x - sx) * fall,
          yy = sy + (y - sy) * fall ** 2 + Math.sin(t * 5 + k) * q * 4
        local(c, xx, yy, Math.max(0.28, q))
        glow(0, -14, 51, '#ffd47cb4')
        if (fall === 1) b(-35, -4, 70, 4, ice)
        b(-23, -32, 46, 31, ink)
        b(-21, -30, 42, 27, '#f98140')
        b(-21, -30, 42, 7, gold)
        for (const u of [-15, 9]) b(u, -30, 6, 26, '#594146')
        b(-5, -19, 10, 9, ice)
        c.restore()
        if (fall === 1) arrow(x, y - 34 * q - 14 + Math.sin(t * 6) * 3)
      }
    }
    if (road)
      truck(
        c,
        player,
        304 + Math.sin(t * 24),
        1.12,
        '#296269',
        true,
        this.hit > 0 || this.speed < 0.83,
      )
    else if (air) {
      plane(c, player, 220 - this.h * 127, 0.69, 0.24 * this.vx, t)
      if (last) rain(c, t, storm * 0.87)
    } else boat(c, player, 298, t, 0.043 * this.vx)
    c.restore()
    if (this.hit > 0.89) b(0, 0, 640, 360, '#ff514841')
    b(12, 12, 224, 42, '#101225e6')
    b(12, 12, 3, 42, pink)
    label(routes[this.mode][0], 23, 29, 11, ice)
    label(
      road
        ? 'Chasis  ' + (4 - this.damage) + '/4'
        : (air ? 'Balizas  ' : 'Carga  ') + this.score + '/' + this.needs,
      23,
      45,
      10,
      gold,
    )
    b(118, 39, 106, 4, '#5a4d62')
    b(118, 39, 106 * f, 4, mint)
    if (!road) {
      const next = this.next
      if (next && (air || t >= 15 + 20 * next.id)) {
        b(245, 12, 150, 24, '#101225df')
        b(255, 23, 130, 2, '#5a5365')
        b(318 + next.x * 55, 17, 5, 14, gold)
        b(316 + this.x * 55, 21, 9, 6, mint)
        if (air) {
          b(602, 105, 23, 146, '#101225de')
          b(612, 114, 2, 128, '#75748e')
          b(606, 239 - 127 * next.h, 15, 5, gold)
          b(608, 238 - 127 * this.h, 11, 7, mint)
        }
      }
    }
    this.track.draw(
      c,
      d,
      this.goal,
      this.x,
      road || air ? this.targets : this.targets.filter((e) => t >= 15 + 20 * e.id),
      this.speed,
      road,
      air,
    )
    const piece = this.mode === 'lancha' ? limit(t / 67) : f,
      n = Math.floor(piece * 4),
      hint = air
        ? 'A / D   Girar     W / S   Subir y bajar     Cruzá los aros'
        : road
          ? 'A / D   Esquivá el tráfico      W   Acelerar      S   Frenar'
          : 'A / D   Girar      W   Acelerar      S   Frenar      Recogé la carga'
    if (!air && !road && this.next && this.next.d - d < 0.15)
      tag(c, this.next.x < this.x ? '←  Carga a babor' : 'Carga a estribor  →', 342, gold)
    else if (this.notice > 0) tag(c, this.msg, 342, this.hit > 0 ? pink : gold)
    else if (t < 4) tag(c, hint)
    else if ((piece * 4) % 1 > 0.34 && (piece * 4) % 1 < 0.74 && radio[this.mode][n])
      tag(c, radio[this.mode][n])
    else if (!this.next && !road)
      tag(
        c,
        air
          ? last
            ? 'Aproximación al muelle'
            : 'Rumbo a la costa'
          : 'Seguí el avión hasta el pantano',
        342,
        mint,
      )
  }
}

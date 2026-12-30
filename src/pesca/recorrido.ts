import { wheel } from './timon'
import { itemChange } from '../objetos'
import { vitals, objective, routeDialogue, tip } from './hud'
import { Track } from './gps'
import { actor, box as b, poly as p, gradient, glow, label } from '../arte'
import { fall, fragments } from './accidente'
import { rearGanado } from './camioneta'
import { highway, channel, roadScale, roadWidth, trafficLane, zone } from './cayos'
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
  arrow,
  line,
  local,
  weather,
  keyIsland,
  plane,
  rain,
} from './taller'
type Mode = 'moto' | 'lancha' | 'despegue' | 'vuelo' | 'cal' | 'casa' | 'ganado'
const errands = {
  mandy: {
    goal: 16, title: 'VE A CASA DE MANDY',
    signs: [[3, 'KEY LENTO'], [8, 'CANAL NORTE'], [13, 'BARRIO DEL FARO']],
    hint: 'La casa de coral, junto al canal.',
  },
  hamlet: {
    goal: 49, title: 'CONDUCE HASTA EL DEPÓSITO DE HAMLET',
    signs: [[5,'LOS CAYOS'],[13,'VÍA CONTINENTAL'],[25,'HAMLET'],[37,'OLD HAMLET'],[46,'DEPÓSITO H.P.D.']],
    hint: 'Busca la entrada lateral del depósito.',
  },
  fuga: {
    goal: 19, title: 'PIERDE A LAS PATRULLAS',
    signs: [[7,'RIVERSIDE'],[15,'VÍA DE SERVICIO']], hint: 'Última salida',
  },
  pintura: {
    goal: 13, title: 'LLEVA EL PHOENIX A PAY ’N’ SPRAY',
    signs: [[5,'HAMLET SUR'],[11,'PAY ’N’ SPRAY']], hint: 'Entra al taller',
  },
  almacen: {
    goal: 25, title: 'LLEVA EL PHOENIX AL ALMACÉN DE BRIAN',
    signs: [[4,'LOS CAYOS'],[15,'KEY LENTO'],[22,'MUELLES']], hint: 'Busca el almacén azul',
  },
  taller: {
    goal: 20,
    title: 'VE A COASTAL AUTO CARE',
    signs: [
      [6, 'KEY LENTO'],
      [16, 'COASTAL AUTO CARE'],
    ],
    hint: 'Taller a la derecha',
  },
  boutique: {
    goal: 23,
    title: 'VE A MOONSTONE BOUTIQUE',
    signs: [
      [7, 'BAHÍA CORAL'],
      [19, 'MOONSTONE'],
    ],
    hint: 'Boutique a la derecha',
  },
  deposito: {
    goal: 18,
    title: 'VE AL DEPÓSITO DE BRIAN',
    signs: [
      [5, 'CANAL NORTE'],
      [15, 'MUELLES'],
    ],
    hint: 'Busca el edificio azul',
  },
}
type Target = {
  d: number
  x: number
  h: number
  id: number
  done: boolean
  velocity: number
  passed?: boolean
  outside?: boolean
  warnAt?: number
}
const routes = {
  ganado: ['VE A COASTAL AUTO CARE', 20],
  moto: ['VE A CHUCK’S TACKLE & SHOT', 36],
  lancha: ['SIGUE A DONNIE', 67],
  despegue: ['SAL DEL PANTANO', 22],
  vuelo: ['VUELVE A LA MARINA', 43],
  cal: ['LLEVA A CAL A CASA', 63],
  casa: ['VUELVE A TU CASA', 60],
} as const
const radio = {
  ganado: [],
  moto: [],
  lancha: [
    'Cal  ·  ¡Va a pasar por encima del puente!',
    'Jason  ·  ¡Ahí va el primero! Acércate a la carga.',
    'Cal  ·  Me debe una cerveza por cada uno.',
    'Jason  ·  Está bajando. Se mete en el canal.',
  ],
  despegue: [
    'Donnie  ·  ¡Vamos, nos siguen disparando!',
    'Jason  ·  ¿Qué le hiciste a este avión?',
  ],
  vuelo: [
    'Donnie  ·  La marina queda del otro lado de la tormenta.',
    'Jason  ·  ¿Qué le vamos a contar a Brian?',
    'Donnie  ·  Yo hablaré. Tú sígueme la corriente.',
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
  const turn = limit(tilt * 5, -0.52, 0.52)
  wheel(c, 16, -88, 14, turn, true)
  for (const side of [-1, 1]) {
    const x = 16 + side * 14 * Math.cos(turn)
    line(c, 16 + side * 9, -76, x, -88 + side * 14 * Math.sin(turn), 5, '#d97f58')
  }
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
  checkpoint?: NonNullable<Parameters<typeof highway>[8]> & {
    readonly curve: number
    readonly turning: boolean
    paintCrossing(c: C, route: Course): void
  }
  rear?: (c: C, x: number, y: number, brake: boolean, damage: number) => void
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
  wreckTime = 0
  private impactSide = 1
  private nextHorn = 0
  private oncoming = false
  get wrecked() {
    return this.road && this.damage >= (this.mode === 'moto' ? 1 : 3)
  }
  get roadPlace() {
    const area = zone(this.track.mode, this.distance)
    return area.bridge ? 'bridge' : area.woods ? 'forest' : area.marina ? 'dock' : area.suburb ? 'suburb' : 'street'
  }
  hit = 0
  msg = ''
  notice = 0
  goal = 0
  needs = 0
  targets: Target[] = []
  constructor(
    mode: Mode,
    public destination?: keyof typeof errands,
    private cargo?: (c: C) => void,
  ) {
    this.mode = mode
    this.track = new Track(destination ?? (mode === 'ganado' ? 'taller' : mode))
    this.goal = destination ? errands[destination].goal : routes[mode][1]
    this.h = mode === 'vuelo' ? 0.53 : 0
    if (this.road) {
      this.goal *= roadScale
      this.x = trafficLane(this.track.mode, 0, false)
      this.spawn(3.7, false)
      this.spawn(5.4, true)
      this.spawn(8.3, false)
      this.spawn(10.4, true)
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
  // Los vehículos de la recta anterior continúan por su calle. Repoblar la
  // avenida por delante del jugador sin reiniciar distancia, daños ni velocidad.
  enterAvenue() {
    this.targets.length = 0
    this.nextHorn = this.time
    this.oncoming = false
    this.spawnIn = 1.45
    for (const [i, gap] of [4.5, 6.5, 9, 11].entries()) {
      if (this.distance + gap < this.goal) this.spawn(this.distance + gap, i % 2 === 1)
    }
  }
  private spawn(d: number, oncoming: boolean) {
    // En las calles de dos carriles debe quedar tiempo para volver de un adelantamiento.
    // Escoger la separación al crear el tráfico, sin mover autos ya visibles.
    const sign = oncoming ? -1 : 1
    const speed = Math.max(0.63, this.speed || (this.mode === 'moto' ? 0.91 : 1))
    const velocity = oncoming ? -0.56 : 0.44
    const outside = rnd(this.targets.length + this.goal) > 0.5
    const free = (pos: number) => {
      const meet = (pos - this.distance) / (speed - velocity)
      const width = roadWidth(this.track.mode, this.distance + meet * speed)
      return this.targets.every(e => {
        if (e.done) return true
        if (e.velocity * sign > 0) return Math.abs(e.d - pos) > 1.12
        const other = (e.d - this.distance) / (speed - e.velocity)
        const separation = width < 212 ? (this.mode === 'moto' ? 0.66 : 1.05) : 0.42
        return Math.abs(meet - other) >= separation
      })
    }
    const pos = [0, 0.73, 1.41, -0.82, 2.23, 3.16, 4.12].map(n => d + n).find(free)
    if (pos === undefined) return
    this.add(pos, sign * trafficLane(this.track.mode, pos, outside), 0, velocity)
    this.targets[this.targets.length - 1].outside = outside
  }
  private spawnIn = 1.45
  add(d: number, x: number, h: number, velocity = 0) {
    this.targets.push({ d, x, h, id: this.targets.length, velocity, done: false })
  }
  get road() {
    return (
      this.mode === 'ganado' || this.mode === 'moto' || this.mode === 'casa' || this.mode === 'cal'
    )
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
    if (this.wrecked) {
      this.wreckTime += dt
      this.speed *= Math.exp(-dt * 7)
      this.vx = 0
      return this.wreckTime >= (this.mode === 'moto' ? 1.52 : 1.25) ? 'fail' : ''
    }
    this.notice -= dt
    const dir = +down('d', 'arrowright') - +down('a', 'arrowleft'),
      up = +down('w', 'arrowup') - +down('s', 'arrowdown')
    const bike = this.mode === 'moto'
    const speed = bike
      ? up > 0
        ? 1.55
        : up < 0
          ? 0.17
          : 0.91
      : this.air
        ? 1
        : up > 0
          ? 1.33
          : up < 0
            ? 0.6
            : 1
    this.speed += (speed * (this.hit > 0.48 ? 0.23 : 1) - this.speed) * dt * 3
    // El reloj de lanzamiento es independiente del acelerador. Cada bulto queda a flote hasta recogerlo.
    this.distance += dt * this.speed
    // Crossing conserva su propia copia del tránsito de la calle anterior.
    if (this.road && !this.checkpoint?.turning) {
      this.spawnIn -= dt
      if (this.spawnIn <= 0 && this.distance < this.goal - 5) {
        this.spawn(this.distance + (this.oncoming ? 10.8 : 8.5), this.oncoming)
        this.oncoming = !this.oncoming
        this.spawnIn = 0.86 + rnd(this.time + this.goal) * 0.48
      }
      for (const e of this.targets)
        if (!e.done) {
          e.d += e.velocity * dt
          if (e.outside !== undefined)
            e.x = Math.sign(e.velocity) * trafficLane(this.track.mode, e.d, e.outside)
          const gap = e.d - this.distance
          if (e.velocity < 0 && this.x < -0.04 && e.warnAt === undefined && gap > 0 && gap < 2.45) {
            e.warnAt = this.time
            if (this.time >= this.nextHorn) {
              fx('warningHorn', (e.x - this.x) * 0.7)
              this.nextHorn = this.time + 0.85
            }
          }
          const relative = this.speed - e.velocity
          if (!e.passed && relative > 0 && gap < 0.24 * relative &&
              Math.abs(e.x - this.x) > (bike ? 0.31 : 0.52)) {
            e.passed = true
            fx(e.velocity < 0 ? 'pass' : 'overtake', (e.x - this.x) * 0.68, relative)
          }
        }
    }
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
    const edge = this.road ? (roadWidth(this.track.mode, this.distance) - (bike ? 23 : 50)) / 185 : 1.13
    this.x = limit(
      this.x + dt * (this.vx - this.bend * this.speed * (this.road ? 0.28 : 0.14)),
      -edge,
      edge,
    )
    if (this.air) {
      this.vh += (up * 0.68 - this.vh) * dt * 6
      this.h = limit(this.h + this.vh * dt)
    }
    if (this.checkpoint?.turning) return ''
    for (const e of this.targets) {
      if (e.done || (this.mode === 'lancha' && this.time < 15 + 20 * e.id)) continue
      const dz = e.d - this.distance,
        hit =
          Math.abs(this.x - e.x) < (bike ? 0.31 : this.road ? 0.52 : this.air ? 0.49 : 0.39) &&
          (!this.air || Math.abs(this.h - e.h) < 0.29)
      if (dz < 0.14 && (!this.road || dz > -0.09) && hit) {
        e.done = true
        if (this.road) {
          // El coche golpeado ya quedó marcado. Cada vehículo distinto cuenta una vez.
          this.damage++
          this.hit = 1.16
          this.notice = 1.2
          this.impactSide = e.x < this.x ? -1 : 1
          this.msg = 'Impactos   ' + this.damage + ' / 3'
          fx(bike ? 'bikeCrash' : 'crash', this.impactSide * 0.24, this.damage)
          if (this.wrecked) return ''
        } else {
          this.score++
          if (this.air) {
            this.msg = 'Ruta confirmada'
            this.notice = 0.96
          } else {
            itemChange('Paquete')
            this.notice = 0
          }
          fx('access')
        }
      } else if (dz < -0.21) {
        e.done = true
        if (!this.road) {
          this.msg = this.air ? 'Aro perdido' : 'Se escapó un paquete'
          this.notice = 1.2
          fx('radio')
        }
      }
    }
    if (this.air && this.distance > this.goal - 1.5 && this.score < this.needs) {
      // Extender la aproximación si se perdió un aro.
      this.add(this.goal + 3, Math.sin(this.goal) * 0.74, 0.32)
      this.goal += 5.5
      this.msg = 'Busca el siguiente aro'
      this.notice = 2
    }
    if (this.mode === 'vuelo' && this.score === this.needs && this.distance > this.goal - 1.6) {
      this.h *= Math.exp(-dt * 3)
    }
    if (this.distance >= this.goal) return 'done'
    return ''
  }
  draw(c: C, speech = '') {
    const road = this.road,
      air = this.air,
      t = this.time,
      d = this.distance,
      h = this.horizon,
      f = this.final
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
    // Integrar la curvatura de la ruta por delante del eje de la cámara.
    const preview = road ? this.track.preview(d) : undefined
    const center = (q: number) => {
      const ahead = Math.max(0, 1 - q)
      const turn = preview
        ? preview(q)
        : ahead ** 2 * (a * 51 + this.track.at(d + ahead * 2.6).k * 88)
      return 320 - 91 * this.x * q + turn
    }
    const lane = (q: number, x: number) => center(q) + x * 185 * q
    const py = (q: number) => h + q * (air ? 191 : road ? 173 : 169)
    const scale = (dz: number) => 1 / (1 + Math.max(-0.29, dz) * (road ? 1.26 : air ? 0.8 : 1.02))
    c.save()
    if (this.hit > 0.84) c.translate(Math.sin(t * 94) * 4, Math.sin(t * 65) * 3)
    weather(c, t, h, storm, road && this.mode !== 'moto' && this.mode !== 'ganado', pan)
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
    } else
      highway(
        c,
        this.track.mode,
        d,
        t,
        center,
        this.targets,
        lane(1, this.x),
        (s) => this.track.at(s).k,
        this.checkpoint,
      )
    if (!road && !air) {
      const lift = Math.exp(-(((d - 5.2) / 2.15) ** 2))
      const u = lane(0.27, this.planeX) + lift * 46,
        v = 72 + Math.sin(t * 1.4) * 5 - 30 * lift
      plane(c, u, v, 0.32, -0.15 * a - 0.13 * lift, t)
    }
    if (!road)
      for (let i = Math.ceil(d + 12); i >= Math.floor(d); i--) {
        const dz = i - d
        if (last && i >= this.goal - 12) continue
        if (dz < -0.35 && (i !== 8 || air)) continue
        const q = scale(dz),
          y = py(q)
        for (const side of [-1, 1]) {
          const x =
            center(q) + side * q * (air ? 200 + rnd(i + side) * 310 : 300 + rnd(i - side) * 260)
          {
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
        if (!air && i === 8 && dz > -0.8) {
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
            const u = j * 320 + 213 - ((t * 74) % 320)
            b(u, -330, 56, 18, ink)
            b(u + 7, -343, 31, 15, '#3b6d89')
            b(u, -330, 56, 12, j % 2 ? gold : '#528e86')
          }
          b(-2100, -319, 4200, 7, '#9cacae')
          c.restore()
        }
      }
    if (!road) {
      if (last) {
        c.save()
        c.globalAlpha = limit((f - 0.6) * 2.5)
        gradient(0, h, ['#101333', '#442e54', '#d77975'])
        for (let i = 0; i < 56; i++) b(rnd(i) * 640, rnd(i + 85) * 62, 1, 1, ice)
        b(0, h, 640, 360 - h, '#15183699')
        c.restore()
      }
      channel(c, this.mode, d, this.goal, t, center)
    }
    if (air) {
      for (let i = 0; i < 19; i++) {
        let q = (rnd(i) + d * 0.128) % 1
        const x = 320 + (i % 2 ? -1 : 1) * (117 + q * 267) - this.x * 51
        b(x - 52 * q, 56 + rnd(i + 2) * 86, 164 * q, 23 * q, '#d6ecfa41')
      }
    }
    const player = lane(1, this.x)
    if (!road)
      for (let k = this.targets.length - 1; k >= 0; k--) {
        const e = this.targets[k],
          dz = e.d - d
        if (e.done || (!air ? t < 15 + 20 * e.id : dz > 4.95)) continue
        const q = scale(dz),
          x = lane(q, e.x),
          y = py(q)
        if (air) {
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
    if (road) {
      // Un cartel en cada cambio de isla.
      for (const [at, title] of (this.destination
        ? errands[this.destination].signs
        : this.mode === 'moto'
          ? [
              [9, 'VIADUCTO'],
              [22, 'KEY LENTO'],
              [33, 'CHUCK’S'],
            ]
          : this.mode === 'cal'
            ? [
                [12, 'MANGLAR SUR'],
                [28, 'LOS CAYOS'],
                [51, 'CASA DE CAL'],
              ]
            : [
                [12, 'VIADUCTO'],
                [28, 'ISLA MANGLE'],
                [43, 'KEY LENTO'],
              ]) as [number, string][]) {
        const dz = at * roadScale - d
        if (dz < -0.17 || dz > 19) continue
        const q = scale(dz)
        local(c, center(q), py(q), q)
        c.globalAlpha = limit((19 - dz) / 10)
        const span = roadWidth(this.track.mode, at * roadScale) + 24
        for (const side of [-1, 1]) b(side * span - 4, -226, 9, 228, '#9297ad')
        b(-span - 5, -223, span * 2 + 10, 12, '#768898')
        b(-151, -258, 302, 68, ice)
        b(-147, -254, 294, 60, '#14645f')
        label(title + '  ↑', 0, -214, 26, ice, true, 'Title')
        c.restore()
      }
      if (this.mode === 'moto' && this.wrecked) fall(c, player, this.wreckTime, this.impactSide)
      else if (this.mode === 'moto') {
        const lean = limit(this.vx * 0.093 + a * 0.045, -0.18, 0.18)
        const posture = lean < -0.065 ? 'leanLeft' : lean > 0.065 ? 'leanRight' : 'moto'
        // A la profundidad del jugador los autos miden 63 px de alto.
        // El conjunto de 82 px comparte escala y pivote con la luz trasera.
        local(c, player, py(1), 0.8, lean)
        actor('ride', 0, 0, posture, 2, this.distance * 12)
        this.cargo?.(c)
        if (this.speed < 0.7) glow(0, -24, 15, '#ff3311c0')
        c.restore()
      } else {
        const y = 304 + (this.wrecked ? 0 : Math.sin(t * 24))
        const brake = this.hit > 0 || this.speed < 0.83
        if (this.rear) this.rear(c, player, y, brake, this.damage)
        else rearGanado(c, player, y, 1.12, t, brake, this.damage, !this.wrecked)
        if (this.hit > 0.39) fragments(c, player, 1.16 - this.hit, this.impactSide)
      }
      if (this.mode === 'casa') {
        b(0, 0, 640, 360, '#4974ab15')
        for (let i = 0; i < 148; i++) {
          const v = (rnd(i) * 383 + t * (187 + rnd(i + 34) * 138)) % 383
          const x = rnd(i + 8) * 688 - v * 0.1
          line(c, x, v, x - 1, v + 4 + rnd(i) * 5, 1, i % 4 ? '#d8ebff4f' : '#cee3ff80')
        }
      }
    } else if (air) {
      plane(c, player, 220 - this.h * 127, 0.69, 0.24 * this.vx, t, false, this.vh / 0.68)
      if (last && storm > 0.36) rain(c, t, limit((storm - 0.36) * 1.4) * 0.87)
    } else boat(c, player, 298, t, 0.043 * this.vx)
    c.restore()
    if (this.checkpoint?.turning) this.checkpoint.paintCrossing(c, this)
    if (this.hit > 0.89) b(0, 0, 640, 360, '#ff514841')
    if (this.wrecked) return
    vitals(road ? 100 * (1 - this.damage / 3) : 100)
    const title = this.destination ? errands[this.destination].title : routes[this.mode][0]
    if (title) objective(c, title)
    if (!road) {
      const next = this.next
      if (air || (next && t >= 15 + 20 * next.id)) {
        local(c, 11, 198, 0.87)
        c.translate(-245, -12)
        b(245, 12, 150, 24, '#101225df')
        b(255, 23, 130, 2, '#5a5365')
        b(318 + (next?.x ?? 0) * 55, 17, 5, 14, gold)
        b(316 + this.x * 55, 21, 9, 6, mint)
        c.restore()
        if (air) {
          local(c, 147, 228, 0.76)
          c.translate(-602, -105)
          b(602, 105, 23, 146, '#101225de')
          b(612, 114, 2, 128, '#75748e')
          for (let j = 0; j <= 8; j++) b(604, 114 + j * 16, j % 2 ? 3 : 6, 1, ice)
          b(606, 239 - 127 * (next?.h ?? (last ? 0 : 0.65)), 15, 5, gold)
          b(608, 238 - 127 * this.h, 11, 7, mint)
          c.restore()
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
    if (speech) return routeDialogue(c, speech, !!title)
    if (this.mode === 'moto' || this.mode === 'ganado') {
      const speedX = this.checkpoint ? 175 : 502
      b(speedX - 41, 12, 82, 22, '#101225e3')
      label(Math.round(this.speed * 76) + ' km/h', speedX, 27, 12, ice, true)
      if (this.notice > 0) tip(c, this.msg, pink)
      else if (this.destination === 'fuga') return
      else if (t < 6) tip(c, 'A / D   Girar     W   Acelerar\nS   Frenar')
      else if (this.goal - d < 4)
        tip(c, this.destination ? errands[this.destination].hint : 'Armería a la derecha   →', gold)
      return
    }
    const piece = this.mode === 'lancha' ? limit(t / 67) : f,
      n = Math.floor(piece * 4),
      hint = air
        ? 'A / D   Girar    W / S   Subir y bajar\nCruza los aros.'
        : road
          ? 'A / D   Girar    W   Acelerar\nS   Frenar'
          : 'A / D   Girar    W   Acelerar\nS   Frenar    Recoge la carga.'
    if (!air && !road && this.next && this.next.d - d < 0.15)
      tip(c, this.next.x < this.x ? '←  Carga a babor' : 'Carga a estribor  →', gold)
    else if (this.notice > 0) tip(c, this.msg, this.hit > 0 ? pink : gold)
    else if (t < 5) tip(c, hint)
    else if ((piece * 4) % 1 > 0.34 && (piece * 4) % 1 < 0.74 && radio[this.mode][n])
      routeDialogue(c, radio[this.mode][n], !!title)
    else if (!this.next && !road)
      tip(
        c,
        air
          ? last
            ? 'Aproximación al muelle'
            : 'Rumbo a la costa'
          : 'Sigue el avión hasta el pantano',
        mint,
      )
  }
}

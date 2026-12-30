import * as saves from '../partidas'
import { actor, box as b, label as l, portrait, glow } from '../arte'
import { fx, atmosphere, cutEffects, motor } from '../audio'
import { type C, limit, ink, pink, ice, gold, mint } from '../pesca/taller'
import { Course } from '../pesca/recorrido'
import { homeDay } from '../pesca/casa'
import { ease } from '../pesca/camioneta'
import { message } from '../pesca/telefono'
import { tip, vitals } from '../pesca/hud'
import { marker, goal } from '../equipate/local'
import { Walker, type Keys } from '../equipate/pelea'
import { colors, ganado, smoke, facade, park, shop, hood, engine, spray } from './taller'

export const names = {
  inicio: 'Casa de Jason',
  ruta: 'Camino al taller',
  patio: 'Habla con Joey',
  volver: 'Vuelve a la Ganado',
  entrar: 'Entra al garaje',
  reparar: 'Repara la camioneta',
  motor: 'Restaura el motor',
  pintura: 'Elige la pintura',
  salir: 'Sal del taller',
  fin: 'Completada',
}
export type Point = keyof typeof names
type Save = { stage: Point; color: number }
function read(): Save | undefined {
  try {
    const data = JSON.parse(saves.checkpoint('scratch') ?? 'null')
    if (
      data &&
      Object.hasOwn(names, data.stage) &&
      Number.isInteger(data.color) &&
      colors[data.color]
    )
      return data
  } catch {}
}
let saved = read()
export function refreshSave() { saved = read() }
export const progress = () => saved?.stage
export const paintIndex = () => saved && ['salir', 'fin'].includes(saved.stage) ? saved.color : -1
export const paint = () => (saved?.stage === 'fin' ? colors[saved.color].name : undefined)
const cuts = {
  inicio: [6.6, 'casa'],
  subir: [3.8, 'ruta'],
  llegada: [4.2, 'patio'],
  charla: [0, 'abrir'],
  abrir: [1.7, 'volver'],
  subirTaller: [1.9, 'entrar'],
  revision: [3.2, 'reparar'],
  elevador: [2.4, 'motor'],
  arreglo: [5.4, 'pintura'],
  cabina: [3.8, 'salir'],
  salida: [3.55, 'despedida'],
  despedida: [0, 'final'],
  final: [3.7, 'fin'],
} as const
type Cut = keyof typeof cuts
type Stage = Point | Cut | 'casa' | 'choque'
type Speech = ['Jason' | 'Joey', string]
const talks: Partial<Record<Stage, Speech[]>> = {
  charla: [
    ['Joey', 'Ese coche está pidiendo una jubilación.'],
    ['Jason', 'Todavía arranca. Para mí eso cuenta como una negociación.'],
    ['Joey', '¿Y ese ruido?'],
    ['Jason', 'Es solo un rasguño. Quiero que esté lista para cuando salga Lucía.'],
    ['Joey', 'El motor no negocia. Lo arreglo y te la llevás con otra pintura.'],
    ['Jason', '¿Cuánto me va a costar?'],
    ['Joey', 'Hoy, nada. Consideralo un favor que no pienso repetir.'],
    ['Joey', 'Metela en el taller. Te abro.'],
  ],
  despedida: [
    ['Joey', 'Ahí está. A ver si Lucía reconoce la camioneta.'],
    ['Jason', 'Con que no tenga que empujarla, me alcanza.'],
    ['Joey', 'Si te deja tirado, llamame. Te mando la grúa y se la cargo a Brian.'],
    ['Jason', 'Entonces voy a intentar que sobreviva hasta mañana.'],
    ['Joey', 'Cuidate, Jason.'],
  ],
}
const work = {
  reparar: ['Reparación', 'Reparar vehículo'],
  motor: ['Motor completo', 'Motor original'],
  pintura: ['Repintado', ''],
  salir: ['Trabajo terminado', 'Salir del taller'],
} as const
type Menu = keyof typeof work
const booth = (s: Stage): s is Menu => Object.hasOwn(work, s)
function camera(c: C, x: number, y: number, z: number) {
  c.translate(320, 180)
  c.scale(z, z)
  c.translate(-limit(x, 320 / z, 640 - 320 / z), -limit(y, 180 / z, 360 - 180 / z))
}
function board(title: string, sub: string) {
  b(0, 277, 640, 83, '#0b0e20e8')
  b(27, 293, 3, 42, gold)
  l(title, 41, 316, 26, ice, false, 'Title')
  l(sub, 42, 332, 11, gold)
}
function caption(c: C, [who, text]: Speech) {
  b(0, 302, 640, 58, '#09091afb')
  portrait(who === 'Joey' ? 'joey' : 'radio0', 12, 309, 44)
  b(60, 309, 2, 44, gold)
  l(who.toUpperCase(), 72, 323, 11, gold)
  c.font = '11px Space'
  l(text, 72, 343, Math.min(11, 5350 / c.measureText(text).width), ice)
  b(591, 312, 26, 17, '#3f3a51')
  l('E', 604, 324, 11, ice, true)
}
type VehicleMenu = {
  palette: ReadonlyArray<{ name: string; body: string; trim: string; dark: string }>
  model: string
  damaged: boolean
}
export function menu(c: C, s: Menu, color: number, vehicle?: VehicleMenu) {
  const palette = vehicle?.palette ?? colors
  const paint = s === 'pintura',
    done = s === 'salir',
    motor = s === 'motor'
  const [title, option] = work[s]
  const end = paint ? 265 : 196
  b(13, 45, 204, end - 45, '#0b1225f5')
  b(13, 45, 204, 39, '#15454f')
  b(13, 82, 204, 2, '#e7b858')
  l('COASTAL', 24, 72, 25, gold, false, 'Title')
  l('AUTO CARE', 131, 71, 17, ice, false, 'Title')
  l(vehicle?.model ?? 'VAPID   /   ’70 GANADO', 24, 101, 10, '#abbbc9')
  l(title.toUpperCase(), 24, 125, 18, ice, false, 'Title')
  b(20, 135, 190, 30, ice)
  l(paint ? palette[color].name : vehicle && !vehicle.damaged ? 'Revisar vehículo' : option, 26, 154, 12, ink)
  if (!done) l('GRATIS', 164, 154, 10, '#14615b')
  else l('→', 184, 154, 13, ink)
  if (paint) {
    palette.forEach((f, i) => {
      const x = 24 + i * 31
      b(x - 2, 175, 27, 26, i === color ? gold : '#465166')
      b(x, 177, 23, 22, f.body)
      b(x, 177, 23, 7, f.trim)
      b(x, 194, 23, 5, f.dark)
    })
    l('‹    A / D    Cambiar color    ›', 115, 221, 10, ice, true)
    b(20, 230, 190, 26, '#204a49')
    l('E   Confirmar pintura', 115, 247, 11, mint, true)
  } else
    l(
      done ? 'E   Salir' : motor ? 'E   Restaurar motor' : 'E   Aceptar reparación',
      24,
      184,
      11,
      mint,
    )
  b(255, 308, 307, 26, '#0a1023ed')
  l(
    motor
      ? 'MOTOR   /   ORIGINAL'
      : done
        ? 'PINTURA   /   ' + palette[color].name.toUpperCase()
        : paint
          ? 'COSMÉTICOS   /   PINTURA BRILLANTE'
          : vehicle && !vehicle.damaged ? 'CARROCERÍA   /   INTACTA' : 'CARROCERÍA   /   DAÑADA',
    408,
    325,
    11,
    ice,
    true,
  )
}

export class Scratch {
  stage: Stage = 'inicio'
  save: Save
  hero = new Walker()
  route?: Course
  color = 0
  time = 0
  clock = 0
  line = 0
  age = 0
  stamina = 1
  private tired = false
  private depth = 0
  private lane = -48
  private fade = 0
  constructor(
    public test = false,
    at?: Point,
  ) {
    this.save = !at && saved ? { ...saved } : { stage: at ?? 'inicio', color: 0 }
    this.enter(this.save.stage)
  }
  get name() {
    return names[this.save.stage]
  }
  get finishName() {
    return colors[this.save.color].name
  }
  get finished() {
    return this.stage === 'fin'
  }
  get cinematic() {
    return Object.hasOwn(cuts, this.stage)
  }
  get menu() {
    return booth(this.stage)
  }
  private get speech() {
    return talks[this.stage]?.[this.line]
  }
  pause() {
    motor('')
    atmosphere('')
    cutEffects()
  }
  retry() {
    this.pause()
    this.enter(this.save.stage)
  }
  skip() {
    if (this.cinematic) this.enter(cuts[this.stage as Cut][1])
  }
  private enter(s: Stage) {
    this.stage = s
    this.time = this.age = this.line = 0
    this.hero.move = this.hero.running = false
    this.fade = ['llegada', 'entrar', 'revision', 'salida', 'despedida'].includes(s) ? 0.3 : 0
    motor('')
    const h = this.hero
    if (s === 'inicio' || s === 'casa') {
      h.place(337, 296)
      h.dir = 1
    }
    if (s === 'ruta') {
      this.route = new Course('ganado', 'taller')
      this.route.speed = 0.78
    }
    if (s === 'patio') {
      h.place(347, 295)
      h.dir = 1
    }
    if (s === 'volver') {
      h.place(195, 268)
      h.dir = 3
    }
    if (s === 'entrar') {
      this.depth = 0
      this.lane = -48
    }
    if (s === 'motor' || s === 'reparar' || s === 'pintura' || s === 'salir') fx('ui')
    if (s === 'pintura' || s === 'salir') this.color = this.save.color
    if (s === 'abrir' || s === 'elevador') fx('lift')
    if (s === 'fin') this.pause()
    if (Object.hasOwn(names, s)) {
      this.save.stage = s as Point
      if (!this.test) {
        saved = { ...this.save }
        saves.write('scratch', JSON.stringify(saved))
      }
    }
  }
  private confirm() {
    const s = this.stage
    if (s === 'pintura') this.save.color = this.color
    if (booth(s)) {
      fx('access')
      this.enter(
        ({ reparar: 'elevador', motor: 'arreglo', pintura: 'cabina', salir: 'salida' } as const)[s],
      )
    }
  }
  click(x: number, y: number) {
    if (this.cinematic) {
      if (this.speech) this.nextLine()
      return
    }
    if (!this.menu || x < 18 || x > 213) return
    if (this.stage === 'pintura' && y >= 170 && y <= 207) {
      this.color = limit(Math.floor((x - 21) / 31), 0, colors.length - 1)
      fx('ui')
      return
    }
    if (
      (y >= 131 && y < 166) ||
      (this.stage === 'pintura' ? y >= 228 && y <= 260 : y >= 166 && y <= 196)
    )
      this.confirm()
  }
  private nextLine() {
    this.age = 0
    this.line++
    if (!this.speech) this.skip()
  }
  private get near() {
    const h = this.hero
    const [x, y] =
      this.stage === 'casa' ? [152, 288] : this.stage === 'patio' ? [148, 258] : [347, 293]
    return Math.hypot(h.x - x, h.y - y) < 61
  }
  step(dt: number, down: Keys, tap: Keys, advance: boolean) {
    const s = this.stage
    if (this.finished) return
    this.clock += dt
    this.age += dt
    this.time += dt
    this.fade -= dt
    const t = this.time,
      h = this.hero
    const cue = (n: number) => t >= n && t - dt < n
    const interact = tap('e', 'enter')
    if (s === 'choque') {
      if (t > 0.32 && tap('e', 'r', 'enter')) this.retry()
      return
    }
    if (s === 'ruta') {
      const r = this.route!
      const result = r.step(dt, down)
      atmosphere(r.roadPlace, this.clock)
      motor(r.wrecked ? '' : 'ruta', r.speed * 0.92)
      if (!r.wrecked && (cue(2) || cue(8.2) || cue(13.5))) fx('starter')
      if (result) this.enter(result === 'fail' ? 'choque' : 'llegada')
      return
    }
    atmosphere(
      ['inicio', 'casa', 'subir'].includes(s)
        ? 'dawn'
        : booth(s) || ['revision', 'elevador', 'arreglo', 'cabina', 'salida'].includes(s)
          ? 'hangar'
          : 'street',
      this.clock,
    )
    if (this.cinematic) {
      if (s === 'inicio' && (cue(0.65) || cue(1.1) || cue(1.58) || cue(2.05))) fx('step')
      if (s === 'inicio' && cue(2.75)) fx('notice')
      if (s === 'subir' || s === 'subirTaller') {
        if (cue(0.14)) fx('unlatch')
        if (cue(1.46)) fx('shut')
        if (cue(1.61)) fx('starter')
        if (t > 2.28) motor('ruta', limit(t - 2.28))
      }
      if (s === 'llegada') {
        if (t < 1.55) motor('ruta', 1 - t / 1.55)
        else if (cue(1.55)) motor('')
        if (cue(1.65)) fx('unlatch')
        if (cue(3.25)) fx('shut')
      }
      if (s === 'revision') {
        if (t < 1.55) motor('ruta', 0.3)
        else if (cue(1.55)) motor('')
        if (cue(1.67)) fx('unlatch')
        if (cue(3.08)) fx('shut')
      }
      if (s === 'arreglo') {
        for (const at of [0.28, 1.19, 2.05, 2.52]) if (cue(at)) fx('ratchet')
        if (cue(3.25)) fx('shut')
        if (cue(3.45)) fx('starter')
        if (cue(4.02)) fx('lift')
        if (t > 3.89) motor('ruta', 0.55 + 0.3 * Math.sin(t * 5))
      }
      if (s === 'cabina') for (const at of [0.37, 0.98, 1.61, 2.21, 2.77]) if (cue(at)) fx('spray')
      if (s === 'salida') {
        if (cue(0.1)) fx('unlatch')
        if (cue(1.44)) fx('shut')
      }
      if (s === 'salida' || s === 'final')
        motor('ruta', s === 'salida' ? limit((t - 1.5) * 0.7) : limit(t * 0.64))
      if (s === 'final' && cue(1)) fx('notice')
      if (this.speech) {
        if (advance || this.age > Math.max(2.25, this.speech[1].length / 16 + 0.68)) this.nextLine()
      } else if (t >= cuts[s as Cut][0]) this.skip()
      return
    }
    if (booth(s)) {
      if (s === 'pintura') {
        const inc =
          +tap('arrowright', 'd', 'arrowdown', 's') - +tap('arrowleft', 'a', 'arrowup', 'w')
        if (inc) {
          this.color = (this.color + inc + colors.length) % colors.length
          fx('ui')
        }
      }
      if (interact || tap(' ')) this.confirm()
      return
    }
    if (s === 'entrar') {
      const steer = +down('d', 'arrowright') - +down('a', 'arrowleft')
      const up = +down('w', 'arrowup') - +down('s', 'arrowdown')
      const edge = this.depth > 0.5 ? 61 : 125
      this.lane = limit(this.lane + steer * dt * 102, -edge, edge)
      this.depth = limit(this.depth + dt * up * 0.55, 0, Math.abs(this.lane) > 61 ? 0.5 : 1)
      motor('ruta', up ? 0.36 : 0.08)
      if (this.depth >= 1) this.enter('revision')
      return
    }
    const sprint = down('shift') && !this.tired
    const old = h.cycle,
      oldX = h.x,
      oldY = h.y
    h.step(dt, down, 256, 316, sprint ? 180 : 112)
    if (s === 'patio' || s === 'volver') h.x = Math.max(180, h.x)
    if (s === 'casa') h.x = Math.min(378, h.x)
    // El jugador camina delante de la camioneta, nunca encima del capó.
    if (s === 'casa' ? h.x < 290 : h.x > 194 && h.x < 474) h.y = Math.max(284, h.y)
    if (h.x === oldX && h.y === oldY) h.move = h.running = false
    if (h.move && Math.floor(old / 4) !== Math.floor(h.cycle / 4)) fx('gravel')
    this.stamina = limit(this.stamina + dt * (h.move && sprint ? -0.19 : 0.2))
    if (!this.stamina) this.tired = true
    if (this.stamina > 0.28) this.tired = false
    if (this.near && interact)
      this.enter(s === 'casa' ? 'subir' : s === 'patio' ? 'charla' : 'subirTaller')
  }
  private exterior(c: C) {
    const s = this.stage,
      t = this.time,
      a = this.clock
    const home = ['inicio', 'casa', 'subir'].includes(s)
    const boarding = s === 'subir' || s === 'subirTaller'
    const end = s === 'despedida' || s === 'final' || s === 'fin'
    const base = home ? 133 : 331
    const arrival = s === 'llegada'
    const open = ['abrir', 'volver', 'subirTaller'].includes(s)
      ? s === 'abrir'
        ? ease(t / 1.5)
        : 1
      : end
        ? 1
        : 0
    const travel = arrival
      ? -495 * (1 - ease(t / 1.56))
      : s === 'subir'
        ? -372 * limit((t - 2.52) / 1.27) ** 2
        : s === 'final'
          ? -590 * limit((t - 0.5) / 2.6) ** 2
          : s === 'fin'
            ? -590
            : 0
    const x = base + travel
    const getOut = arrival ? t - 1.56 : boarding ? 1.8 - t : 0
    const door = ease(getOut / 0.48) * (1 - ease((getOut - 1.18) / 0.5))
    const exit = ease((getOut - 0.29) / 0.96)
    c.save()
    if (s === 'inicio') {
      if (t < 2.5) camera(c, 307, 196, 1 + 0.17 * ease(t / 2.5))
      else if (t < 4.15) camera(c, 259 + t * 2, 239, 2.82)
      else camera(c, 350 - t * 5, 235, 1.52 - 0.26 * ease((t - 4.15) / 2.45))
    } else if (s === 'abrir') {
      camera(c, 315, 176, 1.16 - 0.16 * ease(t / 1.55))
    } else if (s === 'charla') {
      const joey = this.speech?.[0] === 'Joey'
      camera(c, joey ? 141 : 202, 225, 1.94 + 0.035 * this.age)
    } else if (s === 'despedida') {
      camera(c, this.speech?.[0] === 'Jason' ? 341 : 391, 207, 2.16 + 0.025 * this.age)
    } else if (boarding)
      camera(c, base + 32, 222, 1 + 0.52 * ease(t / 0.5) * (1 - ease((t - 1.6) / 0.91)))
    else if (arrival)
      camera(c, 320, 200, 1 + 0.35 * ease((t - 1.42) / 1.1) * (1 - ease((t - 3) / 1.2)))
    if (home) homeDay(c, a)
    else facade(c, a, open)
    if (!home && !end)
      actor(
        'joey',
        148,
        258,
        s === 'abrir' || (s === 'charla' && this.line === 7)
          ? 'point'
          : this.speech?.[0] === 'Joey'
            ? 'talk'
            : 'idle',
        3,
        a * 5,
        1.08,
      )
    const occupied = arrival || boarding || end
    const shake = boarding && t > 1.6 && t < 2.51 ? Math.sin(t * 45) * 1.2 : 0
    if (s === 'inicio') {
      const u = ease(t / 2.52)
      actor('duval', 421 - 84 * u, 235 + 61 * u, t > 4.15 ? 'phone' : u >= 1 ? 'idle' : 'walk', 1, t * 8, 1.07)
    }
    // La trompa queda hacia la derecha. Sale de reversa por la izquierda.
    c.save()
    ganado(
      c,
      x,
      279 + shake,
      0.91,
      a,
      end ? this.save.color : -1,
      occupied,
      travel !== 0,
      door,
      exit,
      !arrival && travel<0,
    )
    if ((boarding && t > 1.63) || (arrival && t < 1.8)) smoke(c, x + 99, 216, t, 0.8)
    c.restore()
    if (s === 'charla' || s === 'abrir')
      actor('duval', 199, 268, this.speech?.[0] === 'Jason' ? 'talk' : 'idle', 1, a * 5, 1.09)
    if (s === 'casa' || s === 'volver' || s === 'patio') this.hero.draw(a, 1.07)
    if (end) {
      const talking = this.speech?.[0] === 'Joey'
      const away = s === 'fin' ? 1 : s === 'final' ? ease(t / 1.2) : 0
      actor(
        'joey',
        394 + 54 * away,
        287 + 18 * away,
        talking ? 'talk' : s === 'final' ? (away < 1 ? 'walk' : 'point') : 'idle',
        s === 'final' || s === 'fin' ? 3 : 1,
        a * 4.7,
        1.38,
      )
    }
    c.restore()
  }
  private interior(c: C) {
    const s = this.stage,
      t = this.time,
      a = this.clock
    const repair = s === 'arreglo'
    if (repair && t >= 1.72 && t < 3.18) {
      engine(c, t)
      return
    }
    const rise =
      s === 'elevador'
        ? ease((t - 0.35) / 1.38)
        : s === 'motor'
          ? 1
          : repair
            ? 1 - ease((t - 4) / 1.31)
            : 0
    const y = 269 - 40 * rise
    const x =
      s === 'revision'
        ? 404 - 569 * (1 - ease(t / 1.55))
        : s === 'salida'
          ? 404 - 590 * ease((t - 1.68) / 1.85)
          : 404
    c.save()
    if (s === 'revision') camera(c, 340, 177, 1.04 + 0.17 * ease(t / 3.2))
    if (repair) camera(c, t < 1.72 ? 488 : 457, 147, t < 1.72 ? 1.53 + t * 0.08 : 1.14)
    if (s === 'cabina') camera(c, 403, 200, 1.26)
    shop(c, a, rise)
    const closed = repair
      ? ease((t - 3.14) / 0.31)
      : s === 'motor'
        ? 0
        : s === 'elevador'
          ? 1 - ease((t - 0.1) / 0.72)
          : 1
    const preview =
      s === 'pintura' ? this.color : s === 'salir' || s === 'salida' ? this.save.color : -1
    if (s === 'cabina') spray(c, t, this.save.color)
    else {
      const opening = s === 'revision' ? t - 1.55 : s === 'salida' ? 1.65 - t : 0
      const door = ease(opening / 0.44) * (1 - ease((opening - 1.18) / 0.47))
      const exit = ease((opening - 0.28) / 0.98)
      ganado(
        c,
        x,
        y,
        1.08,
        a,
        preview,
        s === 'revision' || s === 'salida',
        (s === 'revision' && t < 1.55) || (s === 'salida' && t > 1.68),
        door,
        exit,
        s==='salida' && t>1.6,
      )
    }
    if (closed < 1) hood(c, x, y, 1.08, 1 - closed)
    if (s === 'revision' && t > 1.38) smoke(c, x + 112, y - 84, t)
    if ((repair && t < 1.72) || s === 'elevador' || s === 'revision') {
      const q = s === 'revision' ? ease((t - 1.55) / 1.64) : 1
      actor(
        'joey',
        648 - q * 81,
        276 - 14 * rise,
        repair ? 'fix' : q < 1 ? 'walk' : 'point',
        1,
        t * 7,
        1.58,
      )
    }
    if (repair && t > 3.48) glow(554, y - 68, 64, '#fff09caf')
    c.restore()
  }
  draw(c: C) {
    const s = this.stage,
      t = this.time,
      a = this.clock
    if (s === 'ruta' || s === 'choque') this.route!.draw(c)
    else if (s === 'entrar') park(c, a, this.lane, this.depth)
    else if (booth(s) || ['revision', 'elevador', 'arreglo', 'cabina', 'salida'].includes(s))
      this.interior(c)
    else this.exterior(c)
    if (this.cinematic) {
      b(0, 0, 640, 17, ink)
      b(0, 338, 640, 22, ink)
      if (this.speech) caption(c, this.speech)
      if (s === 'inicio') {
        if (t < 2.5) board('JUST A SCRATCH', '05    /    KEY LENTO     •     CASA DE JASON')
        message(c, 'Joey', 'Traé la Ganado al taller. Hoy tengo un hueco.', t - 2.75, 3.83, true)
      }
      if (s === 'llegada' && t < 2.13) board('COASTAL AUTO CARE', 'KEY LENTO    /    MARIANA')
      if (s === 'final') {
        message(c, 'Joey', 'Guardá mi número por si necesitás la grúa.', t - 1, 2.1, true)
        if (t > 2.88) b(0, 0, 640, 360, 'rgba(10,9,25,' + ease((t - 2.88) / 0.82) + ')')
      }
    } else if (booth(s)) menu(c, s, this.color)
    else if (s === 'choque') {
      b(0, 0, 640, 360, '#120b27b5')
      l('GANADO AVERIADA', 320, 164, 34, pink, true, 'Title')
      l('R   Reintentar trayecto', 320, 199, 13, ice, true)
    } else if (s === 'entrar') {
      tip(c, 'W   Avanzar     S   Retroceder\nA / D   Alinear la camioneta')
      goal(c, Math.abs(this.lane) > 61 ? 'ALINEA LA GANADO CON LA ENTRADA' : 'ENTRA AL TALLER')
    } else if (s === 'casa' || s === 'patio' || s === 'volver') {
      const talk = s === 'patio'
      vitals(100, this.stamina)
      marker(s === 'casa' ? 152 : talk ? 148 : 347, talk ? 160 : 146, a)
      tip(
        c,
        this.near
          ? talk
            ? 'E   Hablar con Joey'
            : 'E   Subir a la Ganado'
          : 'W, A, S, D   Moverse    Mayús   Correr',
        this.near ? gold : ice,
      )
      goal(c, talk ? 'HABLA CON JOEY' : s === 'casa' ? 'SUBE A TU GANADO' : 'VUELVE A LA CAMIONETA')
    }
    if (s === 'fin') b(0, 0, 640, 360, '#0c1020b0')
    if (this.fade > 0) b(0, 0, 640, 360, 'rgba(12,9,27,' + ease(this.fade / 0.3) + ')')
  }
}

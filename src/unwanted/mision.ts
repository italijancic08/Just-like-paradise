import * as saves from '../partidas'
import { box as b, label as l } from '../arte'
import { atmosphere, fx, menuSound, motor, cutEffects } from '../audio'
import { type C, ice, mint, ink, gold, pink, limit } from '../pesca/taller'
import { Course } from '../pesca/recorrido'
import { roadScale } from '../pesca/cayos'
import { tip } from '../pesca/hud'
import { Walker, type Keys } from '../equipate/pelea'
import { beats, type Cut, cinema, workshop, fitting, dock, street } from './escenas'
import { Yard, yard, tasks, type Task } from './patio'
import { paints, swatches, rear } from './autos'
import { clothes, choices, interior } from './ropa'
import { menu as workMenu } from '../scratch/mision'
import { Contact } from './contacto'
import { Escape, stars } from './fuga'

export const names = {
  inicio: 'El encargo de Cal',
  ruta: 'Los Cayos a Hamlet',
  llegada: 'El depósito policial',
  acceso: 'Sigilo · Oficina',
  gancho: 'Sigilo · Remolque',
  puerta: 'Sigilo · Phoenix',
  encendido: 'Arranca el Phoenix',
  alarma: 'La alarma',
  fuga: 'Pierde a la policía',
  libre: 'Fuera del radar',
  taller: 'Camino a Pay ’n’ Spray',
  reparar: 'Repara la carrocería',
  color: 'Elige la pintura',
  cabina: 'Repintado',
  almacen: 'Regreso a Los Cayos',
  aparcar: 'Estaciona en el almacén',
  entrega: 'El Phoenix a salvo',
  tienda: 'Ve a la tienda',
  interior: 'Busca el vestuario',
  ropa: 'Compra un atuendo',
  salir: 'Sal de Big Shots',
  final: 'Nueva apariencia',
  fin: 'Completada',
}
export type Point = keyof typeof names
const order = Object.keys(names) as Point[]
const index = (s: Point) => order.indexOf(s)
const reward = 500
const roads = { ruta: 'hamlet', fuga: 'fuga', taller: 'pintura', almacen: 'almacen' } as const
type Save = {
  stage: Point
  color: number
  outfit: number
  damage: number
  cash: number
  paid: boolean
  cleared?: boolean
}
function read(): Save | undefined {
  try {
    const s = JSON.parse(saves.checkpoint('unwanted') ?? 'null')
    if (s?.outfit === 2) s.outfit = 1
    if (
      s &&
      Object.hasOwn(names, s.stage) &&
      Number.isInteger(s.color) &&
      paints[s.color] &&
      Number.isInteger(s.outfit) &&
      clothes[s.outfit] &&
      Number.isFinite(s.cash) &&
      Number.isInteger(s.damage) &&
      s.damage >= 0 &&
      s.damage < 3 &&
      typeof s.paid === 'boolean'
    )
      return s
  } catch {}
}
let saved = read()
export function refreshSave() {
  saved = read()
}
export const progress = () => saved?.stage
export function summary() {
  return saved
    ? paints[saved.color][0] +
        '   /   ' +
        (index(saved.stage) >= index('salir') ? clothes[saved.outfit][0] : 'Sin cambio de ropa') +
        '   /   $' +
        saved.cash
    : ''
}
const initial = (stage: Point): Save => {
  let cash = 223
  try {
    const q = JSON.parse(saves.checkpoint('lab') ?? 'null')
    if (Number.isFinite(q?.cash)) cash = q.cash
  } catch {}
  const paid = index(stage) >= index('tienda')
  return { stage, cash: cash + (paid ? reward : 0), paid, damage: 0, color: 0, outfit: 0 }
}
const isCut = (s: Point): s is Cut => Object.hasOwn(beats, s)
const isTask = (s: Point): s is Task => Object.hasOwn(tasks, s)

export class Unwanted {
  save: Save
  stage: Point
  time = 0
  clock = 0
  shot = 0
  age = 0
  failure = ''
  choice = 0
  ignition = new Contact()
  private flash = 0
  route?: Course
  yard = new Yard('acceso')
  escape = new Escape()
  hero = new Walker()
  depth = 0
  lane = 0
  constructor(
    public test = false,
    at?: Point,
  ) {
    this.save = !at && saved ? { ...saved } : initial(at ?? 'inicio')
    this.stage = this.save.stage
    this.enter(this.stage)
  }
  get name() {
    return names[this.stage]
  }
  get finished() {
    return this.stage === 'fin'
  }
  get cinematic() {
    return isCut(this.stage)
  }
  get menu() {
    return !this.failure && ['reparar', 'color', 'ropa'].includes(this.stage)
  }
  get combat() {
    return !this.failure && isTask(this.stage) && this.yard.fighting
  }
  get wanted() {
    return (
      !this.failure &&
      (this.combat ||
        (this.save.cleared && (isTask(this.stage) || this.stage === 'encendido')) ||
        this.stage === 'alarma' ||
        this.stage === 'fuga')
    )
  }
  pause() {
    motor('')
    atmosphere('')
    cutEffects()
  }
  retry() {
    this.pause()
    this.enter(this.stage)
  }
  skip() {
    if (this.cinematic) this.next()
  }
  private next() {
    const s = this.stage
    if (s === 'entrega' && !this.save.paid) {
      this.save.cash += reward
      this.save.paid = true
    }
    this.enter(order[index(s) + 1], true)
  }
  private enter(s: Point, flow = false) {
    const previous = this.stage
    this.stage = this.save.stage = s
    this.failure = ''
    this.time = this.shot = this.age = 0
    if (s === 'encendido') this.ignition = new Contact()
    this.route = undefined
    this.flash =
      flow && !(previous === 'aparcar' && s === 'entrega') && !(isTask(previous) && isTask(s))
        ? 0.28
        : 0
    motor('')
    if (Object.hasOwn(roads, s)) {
      const r = (this.route = new Course('ganado', roads[s as keyof typeof roads]))
      const i = s === 'ruta' ? -2 : s === 'almacen' ? this.save.color : -1
      r.rear = (c, x, y, brake, level) =>
        rear(c, x, y - 7, 1, i, brake, level, r.time, r.checkpoint?.curve ?? r.bend * 0.38)
      r.speed = 0.84
      if (s === 'fuga') {
        r.checkpoint = this.escape = new Escape(this.save.cleared ? 4 : 2)
        r.goal = this.escape.finish
      }
      if (s === 'taller') r.damage = this.save.damage
    }
    if (isTask(s) && !(flow && isTask(previous))) this.yard = new Yard(s, this.save.cleared)
    if (s === 'aparcar') {
      this.depth = 0
      this.lane = 0
    }
    if (s === 'tienda') this.hero.place(174, 276)
    if (s === 'interior') this.hero.place(99, 279)
    if (s === 'salir') {
      this.hero.place(506, 246)
      this.hero.dir = 1
    }
    this.choice = s === 'ropa' ? this.save.outfit : this.save.color
    if (s === 'alarma' || s === 'llegada') fx('radio')
    if (s === 'inicio' || s === 'libre') fx('notice')
    if (s === 'cabina') fx('spray')
    if (this.finished) this.pause()
    if (!this.test) {
      saved = { ...this.save }
      saves.write('unwanted', JSON.stringify(this.save))
    }
  }
  private fail(text: string) {
    this.failure = text
    this.time = 0
    this.pause()
    fx('notice')
  }
  private accept() {
    if (this.stage === 'reparar') {
      this.save.damage = 0
      fx('lift')
    } else if (this.stage === 'color') this.save.color = this.choice
    else if (this.stage === 'ropa') {
      const price = clothes[this.choice][2]
      if (this.save.cash < price) {
        fx('notice')
        return
      }
      this.save.outfit = this.choice
      this.save.cash -= price
    } else return
    fx('access')
    this.next()
  }
  click(x: number, y: number) {
    if (this.stage === 'encendido') return this.ignition.click(x, y)
    if (!this.menu) return
    if (this.stage === 'ropa') {
      if (x < 36 || x > 298) return
      if (y >= 219 && y < 255) return this.accept()
      if (y < 122 || y >= 212) return
      this.choice = Math.floor((y - 122) / 45)
    } else {
      if (x < 18 || x > 213) return
      if (y >= 131 && y < (this.stage === 'reparar' ? 196 : 166)) return this.accept()
      if (this.stage !== 'color') return
      if (y >= 228 && y <= 260) return this.accept()
      if (y < 170 || y > 207) return
      this.choice = limit(Math.floor((x - 21) / 31), 0, paints.length - 1)
    }
    menuSound('move')
  }
  step(dt: number, down: Keys, tap: Keys, advance: boolean, aim = { x: 320, y: 180 }) {
    if (this.finished) return
    this.time += dt
    this.clock += dt
    this.age += dt
    this.flash -= dt
    const s = this.stage,
      action = tap('e', 'enter', ' '),
      t = this.time
    if (this.failure) {
      if (t > 0.32 && (action || tap('r'))) this.retry()
      return
    }
    if (this.route) {
      const r = this.route
      const result = r.step(dt, down)
      atmosphere(r.roadPlace, this.clock)
      motor(r.wrecked ? '' : 'ruta', r.speed)
      if (result === 'fail') return this.fail('El auto quedó destruido.')
      if (s === 'fuga') {
        this.escape.step(r, dt)
        if (this.escape.free) {
          this.save.damage = r.damage
          return this.next()
        }
        if (this.escape.caught || result === 'done')
          this.fail('Arrestado. Las patrullas te alcanzaron.')
        return
      }
      if (result === 'done') {
        if (s !== 'ruta') this.save.damage = r.damage
        this.next()
      }
      return
    }
    atmosphere(
      isTask(s) || s === 'llegada' || s === 'alarma' || s === 'encendido'
        ? 'prison'
        : s === 'inicio'
          ? 'suburb'
          : s === 'entrega' || s === 'aparcar'
            ? 'dock'
            : s === 'tienda'
              ? 'street'
              : 'hangar',
      this.clock,
    )
    if (isCut(s)) {
      const beat = beats[s][this.shot]
      if (s === 'cabina' && !this.shot && Math.floor(t * 1.5) !== Math.floor((t - dt) * 1.5))
        fx('spray')
      if (s === 'alarma' && this.shot === 2) motor('ruta', limit(this.age))
      if (s === 'libre') motor('ruta', 0.7)
      if (s === 'inicio' && this.shot === 3 && this.age > beat[0] * 0.71) motor('ruta', 0.42)
      if (advance || this.age >= beat[0]) {
        this.age = 0
        if (++this.shot >= beats[s].length) return this.next()
        if (s === 'entrega' && this.shot === 1) fx('shut')
        if (s === 'inicio' && this.shot === 3) fx('unlatch')
      }
      return
    }
    if (isTask(s)) {
      this.yard.step(dt, down, tap, aim)
      if (this.yard.failed) return this.fail('Caíste en el tiroteo del depósito.')
      if (this.yard.fighting) return
      if (this.yard.cleared) this.save.cleared = true
      if (action && this.yard.near(s)) {
        fx(s === 'acceso' ? 'lift' : s === 'gancho' ? 'metal' : 'unlatch')
        this.next()
      }
      return
    }
    if (s === 'encendido') {
      if (this.ignition.step(dt, down)) {
        fx('starter')
        this.next()
      }
      return
    }
    if (s === 'aparcar') {
      const drive = +down('w', 'arrowup') - +down('s', 'arrowdown')
      const steer = +down('d', 'arrowright') - +down('a', 'arrowleft')
      const width = this.depth > 0.24 ? 56 : 116
      this.lane = limit(this.lane + dt * steer * 105, -width, width)
      if (this.depth > 0.27 && drive > 0) this.lane *= Math.exp(-dt * 3.8)
      const wall = Math.abs(this.lane) > 56 ? 0.24 : 1
      const blocked = this.depth >= wall && drive > 0
      this.depth = limit(this.depth + dt * drive * 0.48, 0, wall)
      motor('ruta', blocked ? 0 : Math.abs(drive) * 0.4)
      if (this.depth >= 1) {
        fx('metal')
        this.next()
      }
      return
    }
    if (s === 'tienda') {
      this.hero.step(dt, down, 209, 294, down('shift') ? 163 : 109)
      if (this.hero.move && Math.floor(t * 3) !== Math.floor((t - dt) * 3)) fx('step')
      if (this.atShop && action) {
        fx('unlatch')
        this.next()
      }
      return
    }
    if (s === 'interior' || s === 'salir') {
      this.hero.step(dt, down, 219, 306, down('shift') ? 165 : 112)
      if (this.hero.move && Math.floor(t * 3) !== Math.floor((t - dt) * 3)) fx('step')
      if (this.nearCounter && action) {
        fx(s === 'interior' ? 'ui' : 'unlatch')
        this.next()
      }
      return
    }
    if (this.menu) {
      const dir = +tap('arrowright', 'd', 'arrowdown', 's') - +tap('arrowleft', 'a', 'arrowup', 'w')
      const n = this.stage === 'ropa' ? clothes.length : paints.length
      if (dir && s !== 'reparar') {
        this.choice = (this.choice + dir + n) % n
        menuSound('move')
      }
      if (action) this.accept()
    }
  }
  private get nearCounter() {
    const h = this.hero
    return this.stage === 'interior'
      ? Math.hypot(h.x - 506, h.y - 228) < 62
      : Math.hypot(h.x - 99, h.y - 276) < 64
  }
  private get atShop() {
    return Math.hypot(this.hero.x - 455, this.hero.y - 213) < 51
  }
  private drive(c: C, r: Course) {
    const d = r.distance / roadScale
    let speech = ''

    if (this.stage === 'ruta') {
      const lines: [number, string][] = [
        [1, 'Cal   •   Esta vez el puente lo cruzamos por arriba.'],
        [12, 'Jason   •   ¿Y el Phoenix de quién es?'],
        [16, 'Cal   •   De Brian, si le preguntas a Brian.'],
        [26, 'Cal   •   Dejamos atrás los Cayos. Bienvenido a Hamlet.'],
        [38, 'Cal   •   Ya tengo la frecuencia de la policía.'],
      ]
      const line = lines.find(([a]) => d >= a && d < a + 3.35)
      if (line) speech = line[1]
    }
    if (this.stage === 'almacen' && d > 13 && d < 17)
      speech = 'Jason   •   El almacén está junto al muelle.'
    r.draw(c, !!speech)
    if (r.wrecked) return
    if (this.stage === 'fuga') return this.escape.draw(c, r)
    if (speech) bottom(speech)
    if (this.stage === 'ruta' && d > 26 && d < 30) {
      b(439, 231, 189, 51, '#111224de')
      l('HAMLET', 531, 259, 27, ice, true, 'Title')
      l('DISTRITO SUR', 531, 273, 9, gold, true)
    }
  }
  draw(c: C) {
    const s = this.stage,
      t = this.time
    c.save()
    if (this.route) this.drive(c, this.route)
    else if (isCut(s))
      cinema(
        c,
        s,
        this.shot,
        limit(this.age / beats[s][this.shot][0]),
        t,
        this.save.color,
        this.save.outfit,
        this.save.damage,
        this.save.cleared,
      )
    else if (isTask(s)) yard(c, this.clock, this.yard, s)
    else if (s === 'encendido') this.ignition.draw(c)
    else if (s === 'reparar' || s === 'color') {
      workshop(c, t, s === 'color' ? this.choice : -1, this.save.damage)
      workMenu(c, s === 'color' ? 'pintura' : 'reparar', this.choice, {
        palette: swatches,
        model: 'IMPONTE   /   PHOENIX',
        damaged: this.save.damage > 0,
      })
    } else if (s === 'aparcar') {
      dock(c, t, this.save.color, this.depth, this.lane, this.save.damage)
      bottom(
        Math.abs(this.lane) > 56
          ? 'A / D    Centra el Phoenix frente al portón'
          : 'W    Entra al almacén      S    Retrocede',
      )
    } else if (s === 'tienda') {
      street(c, t, this.hero)
      tip(c, 'Pago recibido    +$' + reward + '\nSaldo    $' + this.save.cash, mint, 319)
      bottom(this.atShop ? 'E   •   Entrar en Big Shots' : 'Camina hasta la tienda')
    } else if (s === 'interior' || s === 'salir') {
      interior(c, t, this.hero, s === 'salir' ? this.save.outfit : undefined)
      bottom(
        s === 'salir'
          ? this.nearCounter
            ? 'E   •   Salir'
            : 'Ve a la salida de la tienda'
          : this.nearCounter
            ? 'E   •   Ver atuendos'
            : 'Acércate a la sección de ropa',
      )
    } else if (s === 'ropa') {
      fitting(c, t, this.choice)
      choices(this.choice, this.save.cash)
      bottom('↑ / ↓   Elegir conjunto      E   Comprar')
    } else fitting(c, t, this.save.outfit)
    if (s === 'encendido' && this.save.cleared) stars(c, 4, t)
    if (s === 'alarma') stars(c, this.save.cleared ? 4 : 2, t, true)
    if (this.flash > 0) {
      c.globalAlpha = limit(this.flash / 0.28) * 0.84
      b(0, 0, 640, 360, ink)
      c.globalAlpha = 1
    }
    if (this.failure) {
      b(0, 0, 640, 360, '#1a081baf')
      b(0, 115, 640, 130, '#130d21ed')
      l('MISIÓN FALLIDA', 320, 164, 37, pink, true, 'Title')
      l(this.failure, 320, 193, 13, ice, true)
      l('E   /   Reintentar desde el último punto', 320, 223, 12, gold, true)
    }
    c.restore()
  }
}
function bottom(text: string) {
  b(0, 326, 640, 34, '#111125ee')
  l(text, 320, 347, 12, ice, true)
}

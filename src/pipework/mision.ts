import { itemChange } from '../objetos'
import * as saves from '../partidas'
import { actor, box as b, glow, label as l, poly as p } from '../arte'
import { atmosphere, cutEffects, fx, motor } from '../audio'
import { Walker, type Keys } from '../equipate/pelea'
import { type C, arrow, gold, ice, ink, limit, mint, pink } from '../pesca/taller'
import { Course } from '../pesca/recorrido'
import { objective, routeDialogue, tip, vitals } from '../pesca/hud'
import { colors, ease, rearGanado } from '../pesca/camioneta'
import { paintIndex } from '../scratch/mision'
import { dressed } from '../unwanted/ropa'
import { bathX, bathroom, frontX, house, plunger, porch, sinkX } from './casa'
import { basin, strokes, turnTime, underSink } from './arreglo'
import { beats, cigar, cigarBox, cutscene, interrupt, isCut } from './escenas'

export const names = {
  inicio: 'La llamada de Brian',
  ruta: 'Camino a Key Lento',
  porche: 'El número 17',
  alquiler: 'El alquiler de Mandy',
  entrar: 'Entra en la casa',
  seguir: 'Sigue a Mandy',
  cuarto: 'Al otro lado del pasillo',
  bano: 'Busca el baño',
  recoger: 'Recoge el desatascador',
  cocina: 'Ve a la cocina',
  bomba: 'Desatasca el fregadero',
  herramienta: 'La llave inglesa',
  llave: 'Afloja la tuerca',
  regreso: 'De vuelta en la cocina',
  sifon: 'Abre el sifón',
  desague: 'El atasco',
  pago: 'La transferencia',
  caja: 'Ruido en la calle',
  salida: 'Sal de la casa',
  calle: 'La propina',
  mensaje: 'Mensaje de Brian',
  fin: 'Completada',
}
export type Point = keyof typeof names
const order = Object.keys(names) as Point[]
type Save = { stage: Point; cigar: boolean; outfit: number; color: number }
function read(): Save | undefined {
  try {
    const s = JSON.parse(saves.checkpoint('pipework') ?? 'null')
    if (s && Object.hasOwn(names, s.stage) && typeof s.cigar === 'boolean' &&
      (s.outfit === 0 || s.outfit === 1) && Number.isInteger(s.color) &&
      s.color >= -1 && s.color < colors.length) return s
  } catch { }
}
export const progress = () => read()?.stage
export const summary = () => read()?.cigar ? 'Alquiler recibido   /   Puro Macizo +1' : 'Alquiler recibido'
function initial(stage: Point, outfit?: number): Save {
  try { outfit ??= JSON.parse(saves.checkpoint('unwanted') ?? 'null')?.outfit } catch { }
  return { stage, cigar: false, outfit: outfit === 1 ? 1 : 0, color: paintIndex() }
}

const tasks = {
  porche: [385, 234, 'HABLA CON MANDY', 'Hablar'],
  entrar: [356, 226, 'SIGUE A MANDY AL INTERIOR', 'Entrar'],
  seguir: [277, 252, 'SIGUE A MANDY', 'Escuchar'],
  bano: [bathX, 224, 'BUSCA EL BAÑO FRENTE AL DORMITORIO', 'Entrar al baño'],
  recoger: [436, 218, 'RECOGE EL DESATASCADOR', 'Recoger'],
  cocina: [sinkX, 220, 'USA EL DESATASCADOR EN EL FREGADERO', 'Reparar'],
  salida: [frontX, 221, 'SAL DE LA CASA', 'Abrir la puerta'],
  calle: [135, 265, 'VUELVE A LA CAMIONETA', 'Subir'],
} as const
type Task = keyof typeof tasks
const isTask = (s: Point): s is Task => Object.hasOwn(tasks, s)
const indoors = (s: Task) => ['seguir', 'bano', 'cocina', 'salida'].includes(s)
const pickupX = 502, pickupY = 293
function mark(c: C, x: number, y: number, t: number, near: boolean, label: string, optional = false) {
  const col = near ? mint : optional ? ice : gold
  if (x < 24 || x > 616) {
    c.save(); c.translate(x < 24 ? 16 : 624, 151); c.scale(x < 24 ? -1 : 1, 1)
    p(ink, -12, -13, 7, 0, -12, 13); p(col, -9, -8, 3, 0, -9, 8); c.restore()
    return
  }
  if (!near) {
    glow(x, y, 25, optional ? '#fff7ab50' : '#ffc4405c')
    arrow(x, y - 7 + Math.sin(t * 4) * 3, col)
  } else {
    c.font = '11px Space,sans-serif'
    const w = c.measureText(label).width + 40, start = limit(x - w / 2, 7, 633 - w)
    b(start, y - 22, w, 25, '#120f22ef'); b(start + 4, y - 18, 17, 17, col)
    l('E', start + 12, y - 5, 11, ink, true); l(label, start + 27, y - 5, 11, ice)
  }
}

export class Pipework {
  save: Save
  hero = new Walker()
  route?: Course
  clock = 0
  time = 0
  shot = 0
  age = 0
  failure = false
  count = 0
  turn = 0
  lastStroke = -1
  private stepAt = 0
  private pickedAt = -10
  private flash = 0

  constructor(public test = false, at?: Point, outfit?: number) {
    this.save = at ? initial(at, outfit) : read() ?? initial('inicio', outfit)
    this.enter(this.stage)
  }
  get stage() { return this.save.stage }
  get name() { return names[this.stage] }
  get cinematic() { return isCut(this.stage) }
  get finished() { return this.stage === 'fin' }
  get driving() { return !!this.route && !this.failure && !this.route.wrecked }
  pause() { motor(''); atmosphere(''); cutEffects() }
  retry() { this.pause(); this.enter(this.stage) }
  skip() { if (this.cinematic) this.next() }
  private persist() { if (!this.test) saves.write('pipework', JSON.stringify(this.save)) }
  private next() { this.enter(order[order.indexOf(this.stage) + 1], true) }
  private enter(s: Point, flow = false) {
    this.save.stage = s
    this.time = this.age = this.shot = this.count = this.stepAt = 0
    this.turn = s === 'sifon' ? turnTime / 2 : 0
    this.lastStroke = -1
    this.pickedAt = -10
    this.failure = false
    this.route = undefined
    this.flash = flow && !['entrar', 'pago', 'sifon', 'fin'].includes(s) ? .22 : 0
    motor('')
    if (s === 'ruta') {
      const r = this.route = new Course('ganado', 'mandy')
      r.speed = .8
      r.rear = (c, x, y, brake, damage) => rearGanado(c, x, y, 1.12, r.time, brake, damage, !r.wrecked, colors[this.save.color])
    }
    if (isTask(s)) {
      const start: Record<Task, number[]> = {
        porche: [183, 268, 3], entrar: [291, 253, 3], seguir: [frontX, 248, 1], bano: [282, 256, 3],
        recoger: [112, 266, 3], cocina: [bathX, 241, 3], salida: [974, 256, 1], calle: [356, 237, 0],
      }
      const [x, y, d] = start[s]
      this.hero.place(x, y); this.hero.dir = d
    }
    if (s === 'inicio') fx('shortRing')
    if (s === 'mensaje') fx('notice')
    if (s === 'seguir' || s === 'recoger' || s === 'calle') fx('door')
    if (s === 'herramienta' || s === 'desague') fx('splash')
    if (s === 'llave') fx('metal')
    if (s === 'fin') this.pause()
    this.persist()
  }
  private close(x: number, y: number) {
    return Math.hypot(this.hero.x - x, (this.hero.y - y) * .86) < 55
  }
  private follow() {
    // Mandy espera a Jason si se queda atrás. Nunca obstruye el pasillo.
    return Math.max(188, 579 - 154 * this.time, Math.min(579, this.hero.x - 190))
  }
  private walk(s: Task, dt: number, down: Keys, action: boolean) {
    const h = this.hero, wide = indoors(s)
    // Walker usa coordenadas de pantalla. Convertirlas al plano de la casa.
    const offset = wide ? limit(h.x - 320, 0, 640) : 0
    h.x -= offset
    h.step(dt, down, s === 'calle' ? 233 : 224, s === 'calle' ? 294 : 287, down('shift') ? 180 : 122)
    h.x += offset
    if (h.move && this.time >= this.stepAt) {
      fx(wide ? 'plank' : s === 'recoger' ? 'step' : 'gravel', 0, .42)
      this.stepAt = this.time + (h.running ? .22 : .34)
    }
    if (s === 'calle' && action && !this.save.cigar && this.close(pickupX, pickupY)) {
      this.save.cigar = true
      this.pickedAt = this.time
      this.persist()
      fx('pickup')
      return
    }
    const [x, y] = tasks[s]
    if (s === 'seguir') {
      if (this.follow() <= 206 && h.x < 329) this.next()
      return
    }
    if (!action || !this.close(x, y)) return
    if (s === 'recoger') {
      itemChange('Desatascador')
      fx('pickup')
    }
    if (s === 'calle') fx('shut')
    this.next()
  }
  step(dt: number, down: Keys, tap: Keys, advance: boolean) {
    if (this.finished) return
    this.clock += dt; this.time += dt; this.age += dt; this.flash -= dt
    const s = this.stage, t = this.time, action = tap('e', 'enter', ' ', 'pipeClick')
    if (this.failure) {
      if (t > .3 && (action || tap('r'))) this.retry()
      return
    }
    if (this.route) {
      const r = this.route, result = r.step(dt, down)
      atmosphere(r.roadPlace, this.clock)
      motor(r.wrecked ? '' : 'ruta', r.speed)
      if (result === 'fail') {
        this.failure = true; this.time = 0; this.pause(); fx('notice')
      } else if (result === 'done') this.next()
      return
    }
    atmosphere(s === 'inicio' ? 'street' : ['porche', 'alquiler', 'entrar', 'caja', 'calle', 'mensaje'].includes(s) ? 'suburb' : 'kitchen', this.clock)
    if (isCut(s)) {
      if (s === 'regreso' && Math.floor(t * 1.35) !== Math.floor((t - dt) * 1.35)) fx('ratchet', .24, .38)
      if (s === 'caja' && t >= 1.15 && t - dt < 1.15) fx('clatter')
      if (s === 'pago' && this.shot === 0 && t >= 1.3 && t - dt < 1.3) fx('notice')
      if (s === 'pago' && this.shot === 7 && this.age >= .35 && this.age - dt < .35) fx('slide')
      const choice = interrupt(s, this.shot)
      if (advance || this.age >= beats[s][this.shot][0]) {
        this.age = 0
        this.shot = advance && choice ? choice.line : this.shot + 1
        if (this.shot >= beats[s].length) this.next()
      }
    } else if (isTask(s)) this.walk(s, dt, down, action)
    else if (s === 'bomba') {
      if (action && this.count < strokes && t - this.lastStroke > .10) {
        this.count++
        this.lastStroke = t
        fx('tug')
        fx('splash', 0, .37)
      }
      if (this.count === strokes && t - this.lastStroke > .4) this.next()
    } else if (s === 'llave' || s === 'sifon') {
      if (down('e', 'enter', ' ', 'pipeClick') || action) {
        const prev = this.turn
        this.turn = Math.min(turnTime, this.turn + dt)
        if (Math.floor(prev * 3) !== Math.floor(this.turn * 3)) fx('ratchet')
        if (this.turn >= (s === 'llave' ? turnTime / 2 : turnTime)) this.next()
      }
    }
  }
  private walking(c: C, s: Task) {
    const h = this.hero, t = this.clock, u = this.time, wide = indoors(s)
    const offset = wide ? Math.round(limit(h.x - 320, 0, 640)) : 0
    const [x, y, title, verb] = tasks[s]
    const near = this.close(x, y)
    c.save()
    c.translate(-offset, 0)
    if (wide) {
      house(c, t, s === 'salida')
      if (s === 'seguir' || s === 'bano') {
        const m = s === 'seguir' ? this.follow() : 188
        actor('mandy', m, 244, m <= 188 ? 'point' : h.move || m > h.x - 190 ? 'walk' : 'idle', m <= 188 ? 3 : 1, t * 9, 1.21)
      }
      if (s === 'salida') actor('mandyBeach', 1136, 239, 'look', 1, t * 4, 1.18)
    } else if (s === 'recoger') {
      bathroom(c, t)
      plunger(c, 436, 222, 1, .12)
    } else {
      porch(c, t, this.save.color, s === 'entrar', s === 'calle')
      if (s === 'porche') actor('mandy', 385, 244, near ? 'talk' : 'idle', 1, t * 4, 1.24)
      if (s === 'entrar' && u < 1.2) actor('mandy', 385 - 30 * ease(u / 1.2), 244 - 34 * ease(u / 1.2), 'walk', 2, t * 8, 1.23 - u * .13)
      if (s === 'calle') {
        cigarBox(c, 465, 290, 0, .93)
        if (!this.save.cigar) cigar(c, pickupX, pickupY)
      }
    }
    const z = 1.18 + (h.y - 224) * .002
    dressed(c, h.x, h.y, z, this.save.outfit, t, h)
    if (s === 'cocina') plunger(c, h.x + (h.dir === 1 ? -21 : 21), h.y - 2, .76, h.dir === 1 ? .22 : -.22)
    c.restore()
    vitals()
    const showX = s === 'seguir' ? this.follow() : x
    mark(c, showX - offset, s === 'calle' ? 151 : near ? 110 : 132, t, s !== 'seguir' && near, verb)
    if (s === 'calle' && !this.save.cigar) mark(c, pickupX, this.close(pickupX, pickupY) ? 162 : 267, t, this.close(pickupX, pickupY), 'Puro Macizo', true)
    objective(c, title)
    if (s === 'seguir' && u < 3.3) routeDialogue(c, 'Jason · La cocina queda al otro lado.', true)
    else if (s === 'seguir' && u < 6.2) routeDialogue(c, 'Mandy · Ya lo sé. Ven un segundo.', true)
    else if (s === 'recoger' && u < 3.2) routeDialogue(c, 'Jason · No mentía sobre los platos.', true)
    else if (s === 'cocina' && u < 3.8) routeDialogue(c, 'Mandy · Llevo dos semanas así.', true)
    else if (s === 'calle' && u - this.pickedAt < 3) tip(c, '+1   PURO MACIZO', mint)
    else if (s === 'calle' && !this.save.cigar) tip(c, 'Opcional   •   Recoge el puro junto a la caja.', ice)
    else if (s === 'porche' && u < 4 && !near) tip(c, 'WASD o flechas   •   E para interactuar')
  }
  draw(c: C) {
    const s = this.stage, t = this.clock
    if (this.route) this.route.draw(c)
    else if (isCut(s)) cutscene(c, s, this.shot, this.age, this.time, t, this.save.color, this.save.outfit)
    else if (isTask(s)) this.walking(c, s)
    else if (s === 'bomba') {
      basin(c, t, this.count, this.time - this.lastStroke)
      tip(c, 'Pulsa E varias veces para bombear.', gold)
      objective(c, 'DESATASCA EL FREGADERO')
    } else if (s === 'llave' || s === 'sifon') {
      underSink(c, t, this.turn / turnTime)
      tip(c, 'Mantén E para girar la llave inglesa.', gold)
      objective(c, s === 'llave' ? 'AFLOJA LA TUERCA' : 'TERMINA DE ABRIR EL SIFÓN')
    } else if (this.finished) porch(c, t, this.save.color)
    if (this.flash > 0) b(0, 0, 640, 360, 'rgba(15,10,30,' + this.flash * 4 + ')')
    if (this.failure) {
      b(0, 0, 640, 360, '#170d24cd')
      l('CAMIONETA DESTRUIDA', 320, 168, 32, pink, true, 'Title')
      l('E   •   Reintentar el viaje', 320, 199, 14, ice, true)
    }
  }
}

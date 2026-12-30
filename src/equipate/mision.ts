import * as saves from '../partidas'
import { itemChange } from '../objetos'
import type { Fallen } from './impactos'
import { actor, box as b, label as l } from '../arte'
import { donnieCall } from '../pesca/telefono'
import { fx, motor, atmosphere, cutEffects, stopRing } from '../audio'
import { type C, limit, gold, ink, ice, mint, pink } from '../pesca/taller'
import { Course } from '../pesca/recorrido'
import { homeDay } from '../pesca/casa'
import { ease } from '../pesca/camioneta'
import { vitals, tip } from '../pesca/hud'
import { goal, lot, storeRoom, dialogue, catalog, marker, rifle, shotgun } from './local'
import { Fight, Walker, distance, type Keys } from './pelea'

const checkpoints = [
  'inicio',
  'ruta',
  'afuera',
  'tienda',
  'salida',
  'pelea',
  'regreso',
  'llamada',
  'fin',
] as const
type Checkpoint = (typeof checkpoints)[number]
type Stage =
  | Checkpoint
  | 'partida'
  | 'llegada'
  | 'trato'
  | 'catalogo'
  | 'compra'
  | 'emboscada'
  | 'derrota'
  | 'casa'
  | 'choque'
type Save = {
  stage: Checkpoint
  cash: number
  plus: boolean
  weapon: string
  ammo: number
  reserve: number
  lot?: {
    x: number
    y: number
    hp: number
    foes: Fallen[]
  }
}
const initial = (): Save => ({
  stage: 'inicio',
  cash: 547,
  plus: false,
  weapon: '',
  ammo: 0,
  reserve: 0,
})
function read() {
  try {
    const q = JSON.parse(saves.checkpoint('gear') ?? 'null')
    if (!q || !checkpoints.includes(q.stage) || !Number.isFinite(q.cash)) return initial()
    if (q.stage === 'regreso' && (!Array.isArray(q.lot?.foes) || q.lot.foes.length !== 3)) {
      q.stage = 'pelea'
      delete q.lot
    }
    // Guardados anteriores conservan el saldo que ya tenían.
    delete q.loot
    if (Array.isArray(q.lot?.foes)) for (const e of q.lot.foes) delete e.taken
    return q as Save
  } catch {}
  return initial()
}
let saved = read()
export function refreshSave() {
  saved = read()
}
export const balance = () => saved.cash
export const progress = () => saved.stage
export const names: Record<Checkpoint, string> = {
  inicio: 'Hazte con otra arma',
  ruta: 'Camino a Key Lento',
  afuera: 'Chuck’s Tackle & Shot',
  tienda: 'Habla con Andrew',
  salida: 'Sal de la armería',
  pelea: 'Los Kingfishers',
  regreso: 'Vuelve a la moto',
  llamada: 'Llamada de Donnie',
  fin: 'Completada',
}
type Line = [string, string]
const lines: Partial<Record<Stage, Line[]>> = {
  trato: [
    ['Jason', 'Vengo por algo que no se encasquille a la primera.'],
    ['Andrew', 'Tengo varias. La pregunta es si sabes usarlas.'],
    ['Jason', 'Sé cuándo no conviene apretar el gatillo.'],
    ['Andrew', 'Eso ya te pone por delante de algunos clientes. ¿Escopeta o fusil?'],
  ],
  compra: [
    ['Jason', 'Me llevo el que elegí. ¿La cuenta incluye el consejo?'],
    ['Andrew', 'El consejo es gratis. Los problemas, no.'],
  ],
  emboscada: [
    ['Kingfisher', '¡Oye! ¿Nos recuerdas? Somos los del parque de tráileres.'],
    ['Jason', 'Andrew, cierra la puerta.'],
  ],
  llamada: [
    ['Donnie', 'Dime que ya no estás en la armería.'],
    ['Jason', 'Tres de tus amigos vinieron a saludarme. Sabían dónde encontrarme.'],
    ['Donnie', 'Mierda. ¿Estás bien?'],
    ['Jason', 'Sí. La próxima vez avísame antes de que lleguen.'],
  ],
  casa: [['Jason', 'La próxima vez voy a mirar antes de salir.']],
}
const after: Partial<Record<Stage, Stage>> = {
  trato: 'catalogo',
  compra: 'salida',
  emboscada: 'pelea',
  llamada: 'partida',
  partida: 'fin',
  casa: 'fin',
  llegada: 'afuera',
}
const stopTime = 1.54
const legTime = 1.12
const walkTime = 0.56
const getOffTime = legTime + walkTime
// El asiento queda en el mismo punto durante la bajada y al volver a subir.
function dismount(t: number, returning = false) {
  if (t < legTime) {
    actor('ride', 115, 245, 'bajar', 3, Math.floor(limit(t / legTime) * 7.999), 1.18)
    return
  }
  actor('ride', 115, 245, 'park', 3, 0, 1.18)
  const k = limit((t - legTime) / walkTime)
  actor(
    'duval',
    120 + 38 * k,
    246 + 14 * k,
    k < 1 ? 'walk' : 'idle',
    returning ? 1 : 3,
    (returning ? 1 - k : k) * 8,
    1.18 - 0.15 * k,
  )
}
export class Gear {
  stage: Stage = 'inicio'
  save: Save
  t = 0
  clock = 0
  line = 0
  age = 0
  rifle=false
  plus = false
  hero = new Walker()
  route?: Course
  fight?: Fight
  constructor(
    public test = false,
    at?: Checkpoint,
    private both=false,
  ) {
    this.save = at ? initial() : { ...saved }
    if (at && ['salida', 'pelea', 'regreso', 'llamada'].includes(at)) this.purchase()
    if (test && at === 'regreso') {
      const f = new Fight(this.hero, this.capacity)
      this.save.lot = {
        x: 230,
        y: 271,
        hp: f.hp,
        foes: f.foes.map(({ x, y, dir, injury }) => ({ x, y, dir, injury: { ...injury } })),
      }
    }
    this.rifle=this.save.weapon?.includes('C-20') || false
    this.plus = this.save.plus
    this.enter(at ?? this.save.stage)
  }
  returnedHome = false
  private answered = false
  get ringing() {
    return this.stage === 'llamada' && !this.answered
  }
  get cinematic() {
    return !this.ringing && !!after[this.stage]
  }
  get finished() {
    return this.stage === 'fin'
  }
  get name() {
    return names[this.save.stage]
  }
  get capacity() {
    return this.rifle?(this.save.plus?30:20):this.save.plus ? 8 : 6
  }
  pause() {
    const canvas = document.querySelector('canvas')
    if (canvas) canvas.style.cursor = ''
    motor('')
    atmosphere('')
    cutEffects()
  }
  private purchase() {
    const s = this.save
    if (s.weapon) return
    s.cash -= (this.rifle?430:350) + (this.plus ? 60 : 0)
    s.plus = this.plus
    s.weapon = this.rifle?'Fortune & Son Fusil C-20':'Fortune & Son Moreland 850'
    s.ammo = this.capacity
    s.reserve = this.rifle?60:18
  }
  private write(stage: Checkpoint) {
    this.save.stage = stage
    if (this.test) return
    saved = { ...this.save }
    saves.write('gear', JSON.stringify(saved))
  }
  private enter(stage: Stage): void {
    this.answered = false
    this.t = this.line = this.age = 0
    this.stage = stage
    this.pause()
    const h = this.hero
    if (stage === 'ruta') this.route = new Course('moto')
    if (stage === 'inicio') h.place(246, 285)
    if (stage === 'afuera') {
      h.place(158, 260)
      h.dir = 3
    }
    if (stage === 'tienda') {
      h.place(108, 307)
      h.dir = 3
      fx('door')
    }
    if (stage === 'trato') {
      h.place(285, 260)
      h.dir = 3
    }
    if (stage === 'catalogo') fx('ui')
    if (stage === 'compra') {
      const previous = this.save.cash
      this.purchase()
      if (this.save.cash < previous) {
        itemChange('Efectivo ($' + (previous - this.save.cash) + ')', -1)
        itemChange(this.rifle?'Fusil C-20':'Moreland 850')
        if (this.plus) itemChange(this.rifle?'Cargador ampliado':'Depósito ampliado')
        itemChange((this.rifle?'Balas ×':'Cartuchos ×') + (this.save.ammo + this.save.reserve))
      }
      this.write('salida')
      fx('register')
    }
    if (stage === 'salida') {
      h.place(284, 263)
      h.dir = 1
      fx('reload')
    }
    if (stage === 'emboscada') {
      fx('door')
      h.place(307, 253)
      h.dir = 3
    }
    if (stage === 'pelea') this.fight = new Fight(h, this.capacity,this.both)
    if (stage === 'regreso' && !this.save.lot) return this.enter('pelea')
    if (
      (stage === 'regreso' || stage === 'llamada') &&
      this.save.lot &&
      (stage === 'regreso' || !this.fight)
    ) {
      const lot = this.save.lot
      const f = (this.fight = new Fight(h, this.capacity,this.both))
      h.place(lot.x, lot.y)
      f.hp = lot.hp
      f.ammo = this.save.ammo
      f.reserve = this.save.reserve
      f.foes.forEach((e, i) => {
        const saved = lot.foes[i]
        e.x = saved.x
        e.y = saved.y
        e.dir = saved.dir
        e.hp = 0
        e.age = 2
        if (saved.injury) e.injury = { ...saved.injury }
      })
    }
    if (stage === 'llamada') {
      h.place(163, 274)
      fx('ring')
    }
    if (stage === 'partida') fx('step')
    if (stage === 'casa') this.returnedHome = true
    if (stage === 'fin') fx('access')
    if (checkpoints.includes(stage as Checkpoint)) this.write(stage as Checkpoint)
  }
  private saveLot(f: Fight) {
    this.save.ammo = f.ammo
    this.save.reserve = f.reserve
    this.save.lot = {
      x: this.hero.x,
      y: this.hero.y,
      hp: f.hp,
      foes: f.foes.map(({ x, y, dir, injury }) => ({ x, y, dir, injury: { ...injury } })),
    }
    this.stage = 'regreso'
    this.write('regreso')
  }
  retry() {
    this.enter(this.save.stage)
  }
  skip() {
    if (this.ringing) return
    const next = after[this.stage]
    if (next) this.enter(next)
  }
  step(dt: number, down: Keys, tap: Keys, mouse: { x: number; y: number }, advance: boolean) {
    this.t += dt
    this.age += dt
    this.clock += dt
    const s = this.stage,
      h = this.hero
    const action = tap('e', 'enter')
    if (this.finished) return
    const indoors = ['tienda', 'trato', 'catalogo', 'compra', 'salida'].includes(s)
    atmosphere(
      indoors
        ? 'hangar'
        : s === 'inicio' || s === 'casa'
          ? 'dawn'
          : s === 'ruta'
            ? this.route!.roadPlace
            : 'street',
      this.clock,
    )
    if (this.ringing) {
      if (action || tap(' ')) {
        stopRing()
        fx('pickup')
        this.answered = true
        this.t = this.age = 0
      } else if (Math.floor(this.t / 4) > Math.floor((this.t - dt) / 4)) fx('ring')
      return
    }
    if (this.cinematic) {
      if ((s === 'llamada' || s === 'partida') && this.fight)
        for (const e of this.fight.foes) e.age += dt
      if (s === 'partida' && this.t >= getOffTime) motor('moto', limit((this.t - getOffTime) * 0.9))
      if (s === 'llegada' || s === 'partida') {
        for (const at of [0.33, 0.89, 1.28, 1.54]) {
          const cue = s === 'llegada' ? stopTime + at : getOffTime - at
          if (this.t >= cue && this.t - dt < cue) fx('gravel')
        }
      }
      if (s === 'llegada' || s === 'emboscada') {
        const at = s === 'llegada' ? stopTime : 1.16
        if (this.t < at) motor(s === 'llegada' ? 'moto' : 'ruta', 1 - this.t / at)
        if (this.t >= at && this.t - dt < at) {
          motor('')
          fx(s === 'llegada' ? 'metal' : 'shut')
        }
      }
      const seq = lines[s]
      const length =
        s === 'partida'
          ? getOffTime + 1.83
          : s === 'llegada'
            ? stopTime + getOffTime + 0.12
            : s === 'emboscada' && this.line === 0
              ? 4.1
              : 3.4
      if (advance || this.age >= length) {
        this.line++
        this.age = 0
        if (!seq || this.line >= seq.length) this.skip()
        else if (s === 'emboscada') this.t = Math.max(this.t, 3.3)
      }
      return
    }
    if (s === 'inicio') {
      if (action) this.enter('ruta')
      return
    }
    if (s === 'ruta') {
      const route = this.route!
      const result = route.step(dt, down)
      motor(route.wrecked ? '' : 'moto', route.speed)
      if (result) this.enter(result === 'done' ? 'llegada' : 'choque')
      return
    }
    if (s === 'choque' || s === 'derrota') {
      if (tap('r', 'enter', 'e')) this.retry()
      else if (s === 'derrota' && tap('c')) this.enter('casa')
      return
    }
    if (s === 'catalogo') {
      if(tap('w','s','arrowup','arrowdown')){
        this.rifle=!this.rifle
        fx('ui')
      }
      if (tap('a', 'd', 'arrowleft', 'arrowright')) {
        this.plus = !this.plus
        fx('ui')
      }
      if (tap('backspace')) {
        this.enter('tienda')
        h.place(281, 258)
      } else if (action) this.enter('compra')
      return
    }
    if (s === 'pelea' || s === 'regreso') {
      const fight = this.fight!
      const result = fight.step(dt, down, tap, mouse)
      if (fight.hp <= 0) this.enter('derrota')
      else if (result === 'leave') this.enter('llamada')
      else if (!fight.alive.length && s === 'pelea') this.saveLot(fight)
      return
    }
    h.step(dt, down, indoors ? 252 : 242, 321, down('shift') ? 175 : 114)
    if (s === 'salida') h.x = limit(h.x, 52, 588)
    if (h.move && Math.floor(this.t * 4) !== Math.floor((this.t - dt) * 4))
      fx(indoors ? 'step' : 'gravel')
    if (action && this.near) {
      if (s === 'afuera') this.enter('tienda')
      else if (s === 'tienda') this.enter('trato')
      else if (s === 'salida') this.enter('emboscada')
    }
  }
  get target() {
    return this.stage === 'afuera'
      ? { x: 320, y: 245 }
      : this.stage === 'salida'
        ? { x: 94, y: 306 }
        : { x: 330, y: 252 }
  }
  get near() {
    return distance(this.hero, this.target) < 72
  }
  draw(c: C, mouse: { x: number; y: number }) {
    const s = this.stage,
      t = this.t,
      h = this.hero,
      a = this.clock,
      seq = lines[s],
      line = seq?.[this.line]
    const speaker = line?.[0]
    if (s === 'inicio' || s === 'casa') {
      homeDay(c, a, true)
      actor('ride', 154, 277, 'park', 3, 0, 1.69)
      actor(
        s === 'casa' ? 'ride' : 'duval',
        247,
        285,
        s === 'casa' ? 'hit' : 'idle',
        1,
        s === 'casa' ? 4 : a * 4,
        1.45,
      )
      if (s === 'inicio') {
        b(0, 300, 640, 60, '#120f21ed')
        l('MISIÓN 03   /   KEY LENTO', 27, 318, 10, gold)
        l('EQUÍPATE', 26, 349, 29, ice, false, 'Title')
        l('E    Subir a la moto', 521, 337, 14, ice, true)
        marker(156, 179, a)
      }
    } else if (s === 'ruta' || s === 'choque') {
      this.route!.draw(c)
    } else if (
      s === 'tienda' ||
      s === 'salida' ||
      s === 'trato' ||
      s === 'compra' ||
      s === 'catalogo'
    ) {
      c.save()
      if (seq) {
        const x = speaker === 'Jason' ? 290 : 338
        c.translate(320, 160)
        c.scale(1.75 + this.age * 0.03, 1.75 + this.age * 0.03)
        c.translate(-x, -167)
      }
      storeRoom(c, a, speaker === 'Andrew')
      if (s === 'compra') (this.rifle?rifle:shotgun)(c, 310, 162, 0.75, this.plus)
      if (s === 'salida')
        actor(
          'ride',
          h.x,
          h.y,
          h.move ? (h.running ? 'run' : 'carryWalk') : 'carryIdle',
          h.dir,
          h.move ? h.cycle : a * 3,
          1.17,
        )
      else h.draw(a, 1.17, speaker === 'Jason' ? 'talk' : 'idle')
      c.restore()
      if (s === 'catalogo') catalog(c, this.save.cash, this.plus,this.rifle)
    } else if (s === 'llegada') {
      const zoom =
        1 +
        0.54 * ease(t / stopTime) * (1 - ease((t - stopTime - legTime + 0.14) / (0.14 + walkTime)))
      c.save()
      c.translate(130, 218)
      c.scale(zoom, zoom)
      c.translate(-130, -218)
      lot(c, a, 0, false)
      if (t < stopTime) {
        const k = 1 - (1 - t / stopTime) ** 2
        actor('ride', -68 + 183 * k, 245, 'moto', 3, k * 16, 1.18)
      } else dismount(t - stopTime)
      c.restore()
      b(0, 302, 640, 58, ink)
      l('KEY LENTO', 27, 321, 10, gold)
      l('CHUCK’S TACKLE & SHOT', 26, 348, 23, ice, false, 'Title')
    } else if (s === 'emboscada') {
      lot(c, a, limit(t / 1.16))
      actor('ride', 304, 257, 'carryIdle', 3, a * 3, 1.04)
      for (let i = 0; i < 3; i++) {
        const k = ease((t - 1.13 - i * 0.22) / 1.26)
        if (k > 0)
          actor(
            ['kgreen', 'kblue', 'krust'][i],
            495 + 42 * i + [-78, -39, -26][i] * k,
            237 + [24, 54, 19][i] * k,
            k < 1 ? 'run' : 'idle',
            1,
            a * 11,
            0.98,
          )
      }
    } else if (s === 'pelea' || s === 'regreso' || s === 'derrota') {
      lot(c, a, 1)
      this.fight!.draw(c, a, mouse)
    } else if (s === 'llamada' || s === 'partida') {
      lot(c, a, 1, s === 'llamada')
      this.fight?.drawFallen(c)
      if (s === 'llamada') {
        const raise = !this.ringing && t < 0.55
        actor(
          'duval',
          158,
          260,
          this.ringing ? 'idle' : raise ? 'answer' : 'phone',
          1,
          raise ? (t * 7.99) / 0.55 : a * 4,
          1.03,
        )
        donnieCall(c, 'Donnie', this.ringing, t)
        if (this.ringing) {
          b(0, 310, 640, 50, '#0a0914ef')
          l('E     CONTESTAR A DONNIE', 320, 342, 20, mint, true, 'Title')
        }
      } else {
        const drive = t - getOffTime
        if (drive < 0) dismount(-drive, true)
        else
          actor(
            'ride',
            115 + 255 * drive * drive,
            245 + 20 * ease(drive),
            'moto',
            3,
            drive * drive * 20,
            1.18,
          )
        b(0, 0, 640, 17, ink)
        b(0, 337, 640, 23, ink)
      }
    } else if (s === 'fin') {
      homeDay(c, a, true)
      actor('ride', 154, 277, 'park', 3, 0, 1.69)
    } else {
      lot(c, a, 0)
      h.draw(a)
    }
    if (line && !this.ringing && (s !== 'llamada' || t >= 0.55) && (s !== 'emboscada' || t > 1.12))
      dialogue(c, ...line)
    if (['afuera', 'tienda', 'salida'].includes(s)) {
      const out = s === 'afuera',
        exit = s === 'salida'
      const text = out ? 'Entrar a la armería' : exit ? 'Salir de la tienda' : 'Hablar con Andrew'
      vitals()
      marker(this.target.x, out ? 136 : exit ? 281 : 86, a)
      tip(c, this.near ? 'E   ' + text : 'W, A, S, D   Moverse    Mayús   Correr', this.near ? gold : ice)
      goal(c, out ? 'ENTRA A LA ARMERÍA' : exit ? 'SAL DE LA TIENDA' : 'ACÉRCATE A ANDREW')
      b(460, 12, 74, 23, ink)
      l('$' + this.save.cash, 497, 28, 14, mint, true)
    }
    if (s === 'derrota' || s === 'choque') {
      b(0, 0, 640, 360, '#0a0818c9')
      l(s === 'derrota' ? 'CAÍSTE' : 'MORISTE', 320, 160, 42, pink, true, 'Title')
      l('R   Reintentar tramo', 320, 200, 15, ice, true)
      if (s === 'derrota') l('C   Volver a casa y cerrar la misión', 320, 228, 12, gold, true)
    }
  }
}

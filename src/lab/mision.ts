import * as saves from '../partidas'
import { itemChange, clearChanges } from '../objetos'
import { struggleStep, struggleLimit } from '../forcejeo'
import { actor, box as b, label as l } from '../arte'
import { ringtone, stopRing, fx, motor, atmosphere, cutEffects, muted, musicMuted } from '../audio'
import { type C, limit, gold, ink, ice, mint, pink } from '../pesca/taller'
import { Course } from '../pesca/recorrido'
import { ease } from '../pesca/camioneta'
import { vitals, tip } from '../pesca/hud'
import { goal, marker } from '../equipate/local'
import { Walker, distance, type Keys } from '../equipate/pelea'
import { Burst, marks } from '../equipate/impactos'
import { incoming, outgoing, message } from '../pesca/telefono'
import {
  bag,
  chestStrap,
  bat,
  caption,
  interaction,
  optionAt,
  dismount,
  Keypad,
  type Speech,
} from './interfaz'
import * as rooms from './lugares'

export const names = {
  ruta: 'Camino a Moonstone',
  porche: 'Contesta a Brian',
  entrada: 'Entra a la boutique',
  tienda: 'Cobra el alquiler',
  fondo: 'Ve a la trastienda',
  sala: 'Abre el laboratorio',
  lab: 'Recoge el ácido',
  retorno: 'Sal del laboratorio',
  salir: 'Vuelve a la calle',
  moto: 'Vuelve a la moto',
  viaje: 'Lleva la bolsa al depósito',
  reja: 'Abre el depósito',
  caja: 'Guarda la mercancía',
  sms: 'Mensaje a Brian',
  fin: 'Completada',
}
export type Checkpoint = keyof typeof names
type Stage =
  | Checkpoint
  | 'llegada'
  | 'consulta'
  | 'cobrar'
  | 'decision'
  | 'calma'
  | 'directo'
  | 'amenaza'
  | 'bate'
  | 'contra'
  | 'ceder'
  | 'golpe'
  | 'choque'
  | 'clave'
  | 'aviso'
  | 'montar'
  | 'muelle'
  | 'pin'
  | 'entrega'
  | 'cierre'
type Save = {
  stage: Checkpoint
  mask: number
  cash: number
  looted: boolean
  stash: number
  bat: boolean
}
function initial(stage: Checkpoint, cash: number): Save {
  const i = Object.keys(names).indexOf(stage)
  return {
    stage,
    mask: i >= 7 ? 15 : 0,
    cash,
    looted: false,
    stash: stage === 'sms' || stage === 'fin' ? 600 : 0,
    bat: i >= 4,
  }
}
function read(): Save | undefined {
  try {
    const q = JSON.parse(saves.checkpoint('lab') ?? 'null')
    if (
      !q ||
      !Object.hasOwn(names, q.stage) ||
      !Number.isFinite(q.cash) ||
      !Number.isInteger(q.mask) ||
      q.mask < 0 ||
      q.mask > 15
    )
      return
    if (q.stage !== 'lab' && q.mask !== initial(q.stage, q.cash).mask) return
    return q
  } catch {
    return
  }
}
let saved = read()
export function refreshSave() { saved = read() }
export const progress = () => saved?.stage
const after: Partial<Record<Stage, Stage>> = {
  llegada: 'porche',
  consulta: 'entrada',
  cobrar: 'decision',
  calma: 'decision',
  directo: 'ceder',
  contra: 'ceder',
  amenaza: 'bate',
  ceder: 'fondo',
  aviso: 'retorno',
  montar: 'viaje',
  muelle: 'reja',
  entrega: 'sms',
  sms: 'cierre',
  cierre: 'fin',
}
const options = ['calma', 'amenaza', 'directo'] as const
const talks: Partial<Record<Stage, Speech[]>> = {
  consulta: [
    ['Brian', 'Jason, ¿ya llegaste a la boutique?'],
    ['Jason', 'Estoy en Moonstone. El letrero dice que está cerrado.'],
    ['Brian', '¿Y ves luz al fondo?'],
    ['Jason', 'Sí. Alguien acaba de esconderse detrás de una camisa.'],
    ['Brian', 'Entonces está abierto. Dile que vengo esperando el alquiler.'],
    ['Jason', 'Un momento. Ya quitó el seguro.'],
  ],
  cobrar: [
    ['Empleado', 'La tienda está cerrada para asuntos que no sean compras.'],
    ['Jason', 'No vine a comprar ropa. Vengo por el alquiler de Brian.'],
    ['Empleado', '¿Ves a alguien comprando? Ni siquiera tengo para el cambio.'],
    ['Jason', '¿Y el negocio que tienes atrás?'],
  ],
  calma: [
    ['Jason', 'Tranquilo. Solo dime cuánto tienes en caja.'],
    ['Empleado', 'Te lo dije. Nada. Ahora sal de mi tienda.'],
  ],
  amenaza: [
    ['Jason', 'Abre esa puerta. O dejamos que Brian venga a abrirla.'],
    ['Empleado', '¡No vas a tocar nada!'],
  ],
  ceder: [
    ['Jason', 'Se acabó. ¿Qué hay detrás de esa puerta?'],
    ['Empleado', '¡Está bien! Hay ácido. Llévate lo que cubra la renta.'],
    ['Jason', '¿La combinación?'],
    ['Empleado', 'Cero, cuatro, dos, cero. También la anoté junto al sofá.'],
  ],
  aviso: [
    ['Jason', 'Nada de efectivo. Tengo una bolsa llena de ácido.'],
    ['Brian', 'Bueno, al menos a alguien le va bien en esa tienda.'],
    ['Jason', '¿Dónde lo quieres?'],
    ['Brian', 'En la caja amarilla de mi depósito. Busca el edificio azul.'],
    ['Brian', 'Siete, siete, cero, cero. Cierra bien al salir.'],
  ],
}
const radioFile =
  (location.protocol === 'file:' || /\/JUGAR\.html$/i.test(location.pathname) ? './public/' : './') +
  'musica/07-ras-menilik-congo.mp3'
const radioStart = 8
const room = (s: Stage) => {
  if (s === 'ruta' || s === 'viaje' || s === 'choque') return 'road'
  if (['llegada', 'porche', 'consulta', 'entrada', 'moto', 'montar'].includes(s)) return 'street'
  if (['muelle', 'reja', 'pin', 'cierre', 'fin'].includes(s)) return 'warehouse'
  if (['sala', 'clave'].includes(s)) return 'lounge'
  if (['lab', 'aviso', 'retorno'].includes(s)) return 'lab'
  if (['caja', 'entrega', 'sms'].includes(s)) return 'storage'
  return 'boutique'
}
const targets: Partial<Record<Stage, [number, number, string, string]>> = {
  porche: [320, 250, 'CONTESTA LA LLAMADA DE BRIAN', 'Contestar a Brian'],
  entrada: [320, 250, 'ENTRA A MOONSTONE BOUTIQUE', 'Entrar'],
  tienda: [336, 253, 'HABLA CON EL EMPLEADO', 'Cobrar el alquiler'],
  fondo: [575, 248, 'ENTRA A LA TRASTIENDA', 'Abrir puerta'],
  sala: [438, 247, 'ENTRA AL LABORATORIO', 'Usar teclado'],
  retorno: [63, 298, 'SAL DEL LABORATORIO', 'Salir'],
  salir: [65, 252, 'SAL DE LA BOUTIQUE', 'Volver a la calle'],
  moto: [115, 259, 'VE AL DEPÓSITO DE BRIAN', 'Subir a la moto'],
  reja: [400, 250, 'ABRE EL DEPÓSITO DE BRIAN', 'Usar teclado'],
  caja: [416, 249, 'DEJA EL ÁCIDO EN LA CAJA AMARILLA', 'Depositar mercancía'],
}
const duration: Partial<Record<Stage, number>> = {
  llegada: 3.25,
  montar: 3.42,
  muelle: 3.25,
  directo: 0.85,
  contra: 1.15,
  entrega: 3.6,
  sms: 5.7,
  cierre: 3.1,
}
export class LabFees {
  stage: Stage = 'ruta'
  save: Save
  hero = new Walker()
  t = 0
  clock = 0
  age = 0
  line = 0
  route?: Course
  pad?: Keypad
  choice = 0
  stamina = 1
  private exhausted = false
  private ringing = false
  private ringIn = 0
  private callDelay = 0
  private radio?: HTMLAudioElement
  private nextPlay = 0
  private depositShown = false
  private gripAngle = 0
  private effort = 0
  private grip = 0
  private lastPush = -1
  private get lineDuration() {
    const speech = talks[this.stage]?.[this.line]
    return duration[this.stage] ?? Math.max(2.4, (speech?.[1].length ?? 0) / 16 + 0.55)
  }
  focused = false
  picking = 0
  notice = ''
  noticeTime = 0
  private fade = 0
  private unlockedTime = 0
  private inputQueue: string[] = []
  constructor(
    public test: boolean,
    cash: number,
    at?: Checkpoint,
  ) {
    this.save = at || !saved ? initial(at ?? 'ruta', cash) : { ...saved }
    this.enter(this.save.stage)
  }
  get name() {
    return names[this.save.stage]
  }
  get cinematic() {
    return !!after[this.stage]
  }
  get finished() {
    return this.stage === 'fin'
  }
  get count() {
    return rooms.packs.filter((_, i) => this.save.mask & (1 << i)).length
  }
  get loaded() {
    return this.count > 0 && !this.save.stash
  }
  private write() {
    if (this.test) return
    saved = { ...this.save }
    saves.write('lab', JSON.stringify(saved))
  }
  private alert(message: string) {
    this.notice = message
    this.noticeTime = 2.45
  }
  pause() {
    this.ringIn=0
    this.radio?.pause()
    motor('')
    atmosphere('')
    cutEffects()
    this.inputQueue = []
  }
  private mixRadio(dt: number) {
    const a = this.radio
    if (!a || a.error || !a.readyState) return
    a.muted = muted || musicMuted
    const volume = this.stage === 'aviso' ? 0.16 : 0.34
    if (a.volume !== volume) a.volume = limit(volume, a.volume - dt, a.volume + dt)
    if (!a.paused || this.clock < this.nextPlay) return
    // El bucle nativo volvería al segundo cero. Al reanudar, respetar la posición.
    if (a.ended || a.currentTime < radioStart) a.currentTime = radioStart
    this.nextPlay = 0
    void a.play().catch((err) => {
      if (err.name !== 'AbortError') this.nextPlay = this.clock + 1
    })
  }
  retry() {
    clearChanges()
    this.enter(this.save.stage)
  }
  skip() {
    const next = after[this.stage]
    if (next) this.enter(next)
  }
  // El teclado recibe cada evento, incluso dos dígitos iguales en el mismo cuadro.
  key(k: string) {
    if (!this.pad || (!/^[0-9]$/.test(k) && k !== 'backspace')) return false
    this.inputQueue.push(k)
    return true
  }
  hover(x: number, y: number) {
    const i = optionAt(x, y)
    if (this.stage === 'decision' && i >= 0) this.choice = i
  }
  click(x: number, y: number) {
    if (this.pad) this.pad.hit(x, y)
    else if (this.stage === 'decision') {
      const i = optionAt(x, y)
      if (i >= 0) this.enter(options[i])
    }
  }
  private enter(s: Stage) {
    const last = this.stage,
      h = this.hero
    this.t = this.line = this.age = this.picking = this.noticeTime = this.unlockedTime = 0
    this.focused = false
    this.pad = undefined
    this.inputQueue = []
    this.stage = s
    this.ringing=false
    this.ringIn=0
    h.move = false
    const env = room(s)
    if (room(last) !== env) this.fade = 0.27
    // La boutique, la trastienda y el laboratorio comparten una sola radio.
    if (env === 'boutique' || env === 'lounge' || env === 'lab') {
      if (!this.radio) {
        this.radio = new Audio(radioFile)
        this.radio.volume = 0
      }
    } else if (this.radio) {
      this.radio.pause()
      this.radio = undefined
    }
    if (
      last === 'ruta' ||
      last === 'viaje' ||
      last === 'montar' ||
      last === 'muelle' ||
      last === 'llegada'
    )
      motor('')
    if (last === 'consulta' || last === 'aviso') fx('hangup')
    if (s === 'ruta' || s === 'viaje') {
      this.route = new Course(
        'moto',
        s === 'ruta' ? 'boutique' : 'deposito',
        s === 'viaje' ? (c) => bag(c, 0, -18, 2, 0.9) : undefined,
      )
      this.route.speed = 0.91
    }
    if (s === 'porche' || s === 'reja') {
      h.place(158, 274)
      h.dir = 3
    }
    if (s === 'consulta' || s === 'aviso') {
      h.dir = 3
      if(s==='consulta') stopRing()
      else fx('dial')
    }
    if (s === 'entrada') {
      h.place(306, 253)
      h.dir = 2
      fx('unlatch')
    }
    if (s === 'tienda') {
      this.save.bat = false
      h.place(68, 263)
      h.dir = 3
      fx('bell')
    }
    if (s === 'cobrar') {
      h.place(300, 251)
      h.dir = 3
      this.choice = 1
    }
    if (s === 'calma') this.choice = 1
    if (s === 'bate') {
      this.gripAngle = -0.02
      this.grip = this.effort = 0
      this.lastPush = -1
      fx('tug')
    }
    if (s === 'golpe') fx('hit')
    if (s === 'contra') {
      fx('metal')
      itemChange('Bate de béisbol')
    }
    if (s === 'ceder') {
      this.save.bat = last === 'contra'
      if (!this.save.bat) this.line = 1
    }
    if (s === 'fondo') {
      h.place(303, 254)
      h.dir = 3
      this.alert('Notas   ·   Laboratorio   0420')
      fx('notice')
    }
    if (s === 'sala') {
      h.place(75, 260)
      h.dir = 3
      fx('door')
    }
    if (s === 'clave' || s === 'pin') {
      this.pad = new Keypad(s === 'clave' ? '0420' : '7700')
      fx('ui')
    }
    if (s === 'lab') {
      this.callDelay = 0
      h.place(64, 308)
      h.dir = 3
      fx('slide')
    }
    if (s === 'retorno') {
      if (last !== 'aviso') h.place(493, 265)
      h.dir = 1
      this.alert('Notas   ·   Depósito   7700')
    }
    if (s === 'salir') {
      h.place(572, 253)
      h.dir = 1
      fx('door')
    }
    if (s === 'moto') {
      h.place(307, 255)
      h.dir = 1
      fx('bell')
    }
    if (s === 'montar') fx('gravel')
    if (s === 'caja') {
      h.place(108, 276)
      h.dir = 3
      fx('door')
    }
    if (s === 'entrega') {
      this.depositShown = false
      h.place(362, 251)
      h.dir = 3
      fx('unlatch')
    }
    if (s === 'sms' && last === 'entrega' && !this.depositShown) itemChange('Bolsa de ácido', -1)
    if (s === 'sms' || s === 'fin') {
      this.save.stash = 600
      h.place(335, 254)
      h.dir = 1
      fx(s === 'sms' ? 'shut' : 'access')
    }
    if (Object.hasOwn(names, s)) {
      this.save.stage = s as Checkpoint
      this.write()
    }
    if (s === 'fin') this.pause()
  }
  private get item() {
    const h = this.hero
    const all = rooms.packs
      .map((x, i) => ({ x, y: 247, i }))
      .filter((o) => !(this.save.mask & (1 << o.i)))
    if (!this.save.looted) all.push({ x: rooms.safeX, y: 247, i: 4 })
    return all.filter((o) => distance(h, o) < 54).sort((a, b) => distance(h, a) - distance(h, b))[0]
  }
  private pick(i: number) {
    if (i === 4) {
      this.save.looted = true
      this.save.cash += 26
      fx('register')
      itemChange('Efectivo ($26)')
    } else {
      this.save.mask |= 1 << i
      fx(this.count === 1 ? 'zip' : 'pickup')
      if (this.count === 1) itemChange('Bolsa')
      itemChange('Paquete de ácido')
    }
    this.hero.move = false
    this.hero.dir = 2
    this.picking = 0.54
    this.write()
  }
  step(dt: number, down: Keys, tap: Keys, advance: boolean) {
    if (this.finished) return
    this.t += dt
    this.age += dt
    this.clock += dt
    this.mixRadio(dt)
    this.fade -= dt
    this.noticeTime -= dt
    const s = this.stage,
      h = this.hero,
      t = this.t,
      env = room(s)
    const cue = (at: number) => t >= at && t - dt < at
    const act = tap('e', 'enter')
    if (s === 'lab' && this.save.mask === 15) {
      this.callDelay += dt
      if (this.callDelay >= 2.5 && this.picking <= 0) {
        this.enter('aviso')
        return
      }
    }
    if (this.cinematic || this.pad || this.picking > 0 || s === 'ruta' || s === 'viaje')
      this.recover(dt)
    if (s === 'choque' || s === 'golpe') {
      if (t > 0.38 && tap('r', 'e', 'enter')) this.retry()
      return
    }
    if (s === 'ruta' || s === 'viaje') {
      atmosphere(this.route!.roadPlace, this.clock)
      const r = this.route!,
        result = r.step(dt, down)
      motor(r.wrecked ? '' : 'moto', r.speed)
      if (result) this.enter(result === 'fail' ? 'choque' : s === 'ruta' ? 'llegada' : 'muelle')
      return
    }
    atmosphere(env === 'street' ? 'street' : env === 'warehouse' ? 'dock' : 'hangar', this.clock)
    if (this.cinematic) {
      if (s === 'muelle' || s === 'llegada') {
        if (t < 1.45) motor('moto', 1 - t / 1.45)
        if (cue(1.45)) {
          motor('')
          fx('metal')
        }
        if (cue(2.42) || cue(2.88)) fx('gravel')
      }
      if (s === 'montar' && t > 1.68) motor('moto', limit(t - 1.68))
      if (s === 'entrega') {
        if (cue(1.53)) fx('cloth')
        if (cue(1.74)) {
          itemChange('Bolsa de ácido', -1)
          this.depositShown = true
        }
        if (cue(2.52)) fx('shut')
      }
      if (s === 'sms' && (cue(0.25) || cue(2.8))) fx('notice')
      if (s === 'cierre') {
        if (cue(0.85)) fx('shut')
        if (cue(1.08)) fx('unlatch')
        if (cue(1.5) || cue(1.94) || cue(2.38) || cue(2.82)) fx('gravel')
      }
      if (s === 'directo' && cue(0.3)) fx('hit')
      if (s === 'contra' && cue(0.48)) fx('hit')
      const lines = talks[s]
      // Los últimos toques del forcejeo no deben cortar el contragolpe.
      if ((advance && s !== 'contra') || this.age >= this.lineDuration) {
        this.age = 0
        this.line++
        if (!lines || this.line >= lines.length) this.skip()
      }
      return
    }
    if (this.pad) {
      for (const k of this.inputQueue) this.pad.add(k)
      this.inputQueue = []
      this.pad.step(dt, tap)
      if (this.pad.unlocked && (this.unlockedTime += dt) > 0.45)
        this.enter(s === 'pin' ? 'caja' : 'lab')
      return
    }
    if (s === 'decision') {
      if (tap('w', 's', 'arrowup', 'arrowdown', 'a', 'd', 'arrowleft', 'arrowright')) {
        this.choice = (this.choice + (tap('w', 'arrowup', 'a', 'arrowleft') ? 2 : 1)) % 3
        fx('ui')
      }
      if (act || tap(' ')) this.enter(options[this.choice])
      return
    }
    if (s === 'bate') {
      const pressed = tap('e')
      if (pressed) {
        if (t - this.lastPush > 0.13) fx('tug')
        this.lastPush = t
      }
      const next = struggleStep(dt, pressed, this.effort, this.grip)
      this.effort = next.effort
      this.grip = next.fill
      const pull = Math.max(0, 1 - (t - this.lastPush) / 0.23)
      this.gripAngle = -0.12 + 0.28 * this.grip + 0.055 * Math.sin(t * 9) + 0.17 * pull
      if (this.grip >= 1 - 1e-7) this.enter('contra')
      else if (t >= struggleLimit) this.enter('golpe')
      return
    }
    if (this.picking > 0) {
      this.picking -= dt
      return
    }
    this.focused = s === 'lab' && down('x')
    const sprint = down('shift') && !this.exhausted
    const x0 = h.x,
      y0 = h.y
    h.step(
      dt,
      down,
      env === 'street' || env === 'warehouse' ? 246 : 249,
      316,
      (sprint ? 180 : 114) * (this.loaded ? 0.84 : 1),
    )
    h.move = h.x !== x0 || h.y !== y0
    if (sprint && h.move) {
      this.stamina = limit(this.stamina - dt * (this.loaded ? 0.21 : 0.16))
      if (!this.stamina) this.exhausted = true
    } else this.recover(dt)
    const cadence = h.running ? 4.6 : 3.2
    if (h.move && Math.floor(t * cadence) !== Math.floor((t - dt) * cadence))
      fx(env === 'street' || env === 'warehouse' ? 'gravel' : 'step')
    if (s === 'lab' || s === 'retorno') {
      const item = this.item
      if (item && act) return this.pick(item.i)
      if (s === 'lab') return
    }
    if (s === 'sala' && Math.abs(h.x - 203) < 42 && act) {
      this.alert('En la libreta   ·   0420')
      fx('paper')
      return
    }
    if(s==='porche' && this.near){
      this.ringing = true
      this.ringIn-=dt
      if(this.ringIn<=0){ ringtone(); this.ringIn=3.5 }
    }
    if (!this.near || !act) return
    const next: Partial<Record<Stage, Stage>> = {
      porche: 'consulta',
      entrada: 'tienda',
      tienda: 'cobrar',
      fondo: 'sala',
      sala: 'clave',
      retorno: 'salir',
      salir: 'moto',
      moto: 'montar',
      reja: 'pin',
      caja: 'entrega',
    }
    if (next[s]) this.enter(next[s]!)
  }
  private recover(dt: number) {
    this.stamina = limit(this.stamina + dt * 0.18)
    if (this.stamina >= 0.3) this.exhausted = false
  }
  get near() {
    if(this.stage==='porche' && this.ringing) return true
    const point = targets[this.stage]
    return !!point && distance(this.hero, { x: point[0], y: point[1] }) < 65
  }
  // Las heridas se reconstruyen al volver por la boutique y al cargar el punto de control.
  private injury(
    c: C,
    x: number,
    y: number,
    dir: number,
    pose: string,
    frame: number,
    heavy: boolean,
    z = 1.07,
  ) {
    c.save()
    c.translate(x, y)
    c.scale(z / 0.98, z / 0.98)
    marks(
      c,
      {
        x: 0,
        y: pose === 'hit' ? 2 : 0,
        dir,
        key: dir === 3 && pose === 'hit' ? 'ride' : 'moon',
        id: 1,
        age: 0,
        injury: { bruises: heavy ? 3 : 1, pellets: 0 },
      },
      pose,
      frame,
    )
    if (!heavy && pose !== 'hit') {
      const bob = Math.round((1 - Math.cos((Math.floor(frame) * Math.PI) / 4)) / 2)
      b(dir === 1 ? -8 : 6, -54 + bob, 2, 2, '#aa1c35')
    }
    c.restore()
  }
  private splash(x: number, y: number, age: number, heavy: boolean, dir = 1) {
    if (age < 0 || age > 0.54) return
    for (let i = 0; i < (heavy ? 4 : 1); i++) {
      const burst = new Burst(x + dir * i * 2, y + 59 - i, dir, 'punch', 19 + i * 17)
      burst.age = age - i * 0.018
      if (burst.age >= 0) burst.draw()
    }
  }
  private drawShop(c: C) {
    const s = this.stage,
      t = this.t,
      a = this.clock
    rooms.boutique(c, a)
    const speaking = talks[s]?.[this.line]?.[0]
    if (s === 'directo' || s === 'contra') {
      const heavy = s === 'contra'
      const impact = t - (heavy ? 0.48 : 0.3)
      const reach = ease(t / 0.3) - ease((t - 0.35) / 0.46)
      const recoil = ease(impact / 0.19)
      const dx = 355 + 12 * recoil
      const dy = heavy ? 236 + 2 * recoil : 234 + 7 * recoil + 4 * reach
      actor('moon', dx, dy, impact < 0 ? 'idle' : 'hit', 1, 4 * recoil, 1.07)
      if (impact >= 0) this.injury(c, dx, dy, 1, 'hit', 4 * recoil, heavy)
      rooms.counter(c)
      if (heavy) {
        // La primera pose comparte empuñadura con el último cuadro del empleado.
        const frame = Math.min(7, Math.floor(t / 0.12))
        const x =
          300 - 7 * ease(t / 0.26) + 10 * ease((t - 0.26) / 0.22) - 3 * ease((t - 0.55) / 0.5)
        actor('forcejeo', x, 251, 'bat', 3, frame, 1.09)
        const angle =
          this.gripAngle +
          (0.04 - this.gripAngle) * ease(t / 0.28) +
          0.97 * ease((t - 0.29) / 0.19) +
          1.64 * ease((t - 0.56) / 0.47)
        bat(c, 'jason', frame, x, 251, 1.09, angle)
      } else actor('ride', 300 + 13 * reach, 251 - 19 * reach, 'punch', 3, 4 * reach, 1.12)
      this.splash(349, heavy ? 169 : 173, impact, heavy)
      return
    }
    const wind = s === 'amenaza' && this.line > 0
    if (wind || s === 'bate' || s === 'golpe') {
      const lift = wind ? ease(this.age / 0.7) : 1
      const f = Math.round(lift * 7)
      const tug =
        s === 'bate'
          ? Math.round(
              Math.sin(t * 9) - 3 * this.grip - 2 * Math.max(0, 1 - (t - this.lastPush) / 0.23),
            )
          : 0
      const x = 363 - 8 * lift + tug,
        y = 228 + 8 * lift
      rooms.counter(c)
      // El antebrazo pasa sobre la tapa. Mantener las piernas detrás del mostrador.
      c.save()
      c.beginPath()
      c.rect(292, 97, 88, 94)
      c.clip()
      actor('forcejeo', x, y, 'bat', 1, f, 1.07)
      c.restore()
      if (s === 'golpe') {
        const back = ease(t / 0.28)
        actor('ride', 300 - 15 * back, 251, 'hit', 3, 4, 1.12)
        this.injury(c, 300 - 15 * back, 251, 3, 'hit', 4, true, 1.12)
      } else if (s === 'bate') actor('forcejeo', 300 + tug, 251, 'bat', 3, 0, 1.09)
      else actor('ride', 300, 251, 'guard', 3, 2, 1.09)
      const angle = wind
        ? -0.02 * lift
        : s === 'golpe'
          ? -0.32 - 1.48 * ease(t / 0.19)
          : this.gripAngle
      bat(c, 'clerk', f, x, y, 1.07, angle)
      if (s === 'golpe') this.splash(305, 180, t, true, -1)
      return
    }
    const out = s === 'fondo' || s === 'salir'
    const hurt = out || s === 'ceder'
    const x = out ? 439 : hurt ? 367 : 363
    const y = out ? 230 : hurt ? 234 : 228
    const point = s === 'ceder' && this.line === 3
    const pose = point ? 'point' : hurt ? 'panic' : speaking === 'Empleado' ? 'talk' : 'idle'
    actor('moon', x, y, pose, point ? 3 : 1, a * 5, 1.07)
    if (hurt) this.injury(c, x, y, point ? 3 : 1, pose, a * 5, this.save.bat)
    rooms.counter(c)
    if (s === 'salir') this.drawHero(c)
    else this.hero.draw(a, 1.09, speaking === 'Jason' ? 'talk' : 'idle')
  }
  private drawHero(c: C) {
    const s = this.stage,
      h = this.hero,
      t = this.t,
      a = this.clock
    if (s === 'entrega') {
      actor('collect', 362, 251, 'pick', 3, limit((t - 0.45) / 2.2) * 7.99, 1.12)
      const k = ease((t - 0.49) / 1.2)
      if (t < 1.74) bag(c, 359 + 57 * k, 243 - 37 * Math.sin(k * Math.PI) - 16 * k, 2, 1 - 0.15 * k)
      return
    }
    const phone = s === 'consulta' || s === 'aviso'
    const x = phone ? Math.min(h.x, 548) : h.x
    const dir = this.picking > 0 ? 2 : h.dir
    const moving = h.move && !phone && this.picking <= 0
    const bounce = moving
      ? Math.abs(Math.cos((Math.floor(h.cycle) * Math.PI) / 4)) * (h.running ? 3 : 2)
      : 0
    const y = h.y - bounce
    const loaded = this.loaded
    // De frente, el cuerpo tapa la bolsa y solo la correa cruza el pecho.
    if (loaded && dir === 0) bag(c, x, y, dir, 1.03, 6)
    if (phone) actor('duval', x, h.y, 'phone', dir, a * 4, 1.09)
    else if (s === 'sms') actor('collect', x, h.y, 'use', 1, 4, 1.1)
    else if (this.picking > 0)
      actor('collect', x, h.y, 'use', dir, (1 - this.picking / 0.54) * 7.99, 1.06)
    else h.draw(a, 1.07)
    if (!loaded) return
    if (dir === 0) chestStrap(c, x, y, 1.03)
    else {
      const lean = moving && h.running ? (dir === 1 ? -3 : dir === 3 ? 3 : 0) : 0
      bag(c, x + lean, y, dir, 1.03, dir === 2 ? 6 : 0)
    }
  }
  private camera(c: C) {
    const s = this.stage,
      t = this.t,
      h = this.hero
    let x = 320,
      y = 180,
      z = 1
    if (s === 'llegada' || s === 'muelle') {
      const close = ease((t - 0.15) / 1.14) * (1 - ease((t - 2.28) / 0.96))
      z = 1 + 0.64 * close
      x = 320 - 126 * close
      y = 180 + 22 * close
    } else if (s === 'consulta' || s === 'aviso') {
      const shot = this.line % 2 === 0
      z = (shot ? 1.94 : 1.38) + this.age * 0.026
      x = h.x + 32
      if (s === 'aviso' && h.x > 500) z = Math.max(z, Math.min(2.65, 235 / (640 - h.x)))
      y = h.y - 55
    } else if (s === 'montar') {
      z = 1 + 0.41 * (1 - ease((t - 1.56) / 0.86))
      x = 186
      y = 195
    } else if (
      [
        'cobrar',
        'decision',
        'calma',
        'directo',
        'contra',
        'amenaza',
        'bate',
        'ceder',
        'golpe',
      ].includes(s)
    ) {
      const actor = talks[s]?.[this.line]?.[0]
      x = actor === 'Jason' ? 298 : actor === 'Empleado' ? 360 : 325
      y = 185
      z = actor ? 2.16 + this.age * 0.052 : 1.93
      if (s === 'ceder' && this.line === 3) {
        const k = ease(this.age / 1.7)
        x += 86 * k
        z -= 0.72 * k
      }
      if (s === 'directo') {
        z = 2.68
        y = 170
      }
      if (s === 'contra') {
        x = 325
        y = 179
        z = 2.09 + 0.18 * ease(t / 0.53)
        if (t >= 0.48) x += Math.sin((t - 0.48) * 75) * 5 * (1 - ease((t - 0.48) / 0.23))
      }
      if (s === 'bate') z += 0.16 * ease(this.grip)
      if (s === 'golpe') x += Math.sin(t * 84) * 14 * (1 - ease(t / 0.3))
    } else if (s === 'cierre' || s === 'fin') {
      const pan = s === 'fin' ? 1 : ease((t - 0.87) / 2.14)
      z = 2.25 - 1.18 * pan
      x = 430 - 110 * pan
      y = 175 + 5 * pan
    } else if (s === 'entrega' || s === 'sms') {
      z = s === 'entrega' ? 1.62 + 0.93 * ease(t / 1.67) : 1.87
      x = s === 'entrega' ? 397 : 390
      y = 193
    }
    c.translate(320, 180)
    c.scale(z, z)
    c.translate(-limit(x, 320 / z, 640 - 320 / z), -limit(y, 180 / z, 360 - 180 / z))
  }
  private world(c: C) {
    const s = this.stage,
      t = this.t,
      a = this.clock
    const env = room(s)
    if (env === 'boutique') {
      this.drawShop(c)
      return
    }
    if (env === 'street' || env === 'warehouse') {
      const loaded = env === 'warehouse' || s === 'montar'
      if (s === 'cierre' || s === 'fin') {
        const end = s === 'fin' ? 3.1 : t
        rooms.warehouse(c, a, 1 - ease((end - 0.21) / 0.64), end < 1.08)
        actor('ride', 115, 259, 'park', 3, 0, 1.18)
        const k = limit((end - 1.1) / 2)
        actor(
          'duval',
          425 - 224 * k,
          246 + 25 * k,
          k > 0 && k < 1 ? 'walk' : 'idle',
          k > 0 ? 1 : 2,
          k * 22,
          1.07,
        )
        return
      }
      if (env === 'warehouse') rooms.warehouse(c, a)
      else rooms.facade(c, a, s === 'entrada' || s === 'moto' || s === 'montar')
      if (s === 'llegada' || s === 'muelle' || s === 'montar') {
        const stop = s === 'montar' ? 1.68 - t : t - 1.45
        if (stop >= 0) dismount(c, stop, loaded)
        else {
          const k = s === 'montar' ? 1 - (t - 1.68) ** 2 * 3 : 1 - (1 - t / 1.45) ** 2
          const x = s === 'montar' ? 115 + 240 * (1 - k) : -75 + 190 * k
          actor('ride', x, 259, 'moto', 3, Math.abs(k) * 14, 1.18)
          if (loaded) bag(c, x, 254, 3, 1.07)
        }
        return
      }
      actor('ride', 115, 259, 'park', 3, 0, 1.18)
    }
    if (env === 'lounge') rooms.lounge(c, a)
    if (env === 'lab') rooms.lab(c, a, this.save.mask, this.save.looted, this.focused)
    if (env === 'storage')
      rooms.storage(c, a, s === 'entrega' ? ease(t / 0.6) - ease((t - 2) / 0.5) : 0)
    this.drawHero(c)
  }
  private hud(c: C) {
    const s = this.stage,
      h = this.hero,
      t = this.t
    vitals(100, this.stamina)
    if (this.noticeTime > 0) {
      b(414, 77, 214, 25, ink)
      l(this.notice, 521, 94, 11, gold, true)
    }
    const item = this.item
    const note = s === 'sala' && Math.abs(h.x - 203) < 42
    if (s === 'lab' || s === 'retorno') {
      if (!this.save.looted) marker(298, 132, this.clock)
      if (s === 'lab')
        rooms.packs.forEach((x, i) => {
          if (!(this.save.mask & (1 << i))) marker(x, this.focused ? 130 : 155, this.clock)
        })
      if (item && this.picking <= 0) tip(c, 'E   Agarrar', gold)
      if (s === 'lab') {
        if (!item && this.count < 4) tip(c, 'W, A, S, D   Moverse\nMantén X para localizar objetos')
        if (this.count < 4) goal(c, 'RECOGE EL ÁCIDO')
        return
      }
    }
    if(s==='porche' && this.ringing) incoming(c,'Brian',this.t)
    const target = targets[s]
    if (!target) return
    const [x, y, title, action] = target
    marker(
      x,
      s === 'caja'
        ? 179
        : s === 'moto'
          ? 164
          : s === 'retorno'
            ? y - 17
            : s === 'sala' || s === 'reja'
              ? 135
              : 111,
      this.clock,
    )
    if (s !== 'retorno' || !item)
      tip(
        c,
        note
          ? 'E   Leer libreta'
          : this.near
            ? 'E   ' + action
            : 'W, A, S, D   Moverse    Mayús   Correr',
        this.near || note ? gold : ice,
      )
    goal(c, s==='porche' && !this.near ? 'ACÉRCATE A LA BOUTIQUE' : title)
    if (s === 'tienda' && t < 4) {
      b(468, 275, 172, 43, '#1d0d29d9')
      l('LAB FEES', 553, 303, 24, pink, true, 'Title')
    }
  }
  draw(c: C) {
    const s = this.stage,
      t = this.t
    if (s === 'ruta' || s === 'viaje' || s === 'choque') this.route!.draw(c)
    else {
      c.save()
      this.camera(c)
      this.world(c)
      c.restore()
      const speech = talks[s]?.[this.line]
      if (this.cinematic) {
        b(0, 0, 640, 17, ink)
        b(0, 332, 640, 28, ink)
        if (s === 'consulta' || s === 'aviso') {
          c.save()
          // Dejar la tarjeta por encima de la banda de subtítulos.
          c.translate(0, -9)
          const last = this.line === talks[s]!.length - 1
          outgoing(c, 'Brian', t, last ? this.lineDuration - this.age : Infinity, s==='consulta')
          c.restore()
        }
        if (speech) caption(c, speech)
        if (s === 'llegada' || s === 'muelle') {
          b(0, 301, 640, 59, ink)
          l('KEY LENTO   /   LEONIDA', 24, 320, 10, gold)
          l(
            s === 'llegada' ? 'MOONSTONE BOUTIQUE' : 'DEPÓSITO DE BRIAN',
            24,
            347,
            22,
            ice,
            false,
            'Title',
          )
        }
        if (s === 'sms') {
          message(c, 'Brian', 'Ya dejé lo de Moonstone en la caja.', t - 0.25, 2.55)
          message(c, 'Brian', 'Gracias, hijo. En cuanto pueda paso a buscarlo.', t - 2.8, 2.9, true)
        }
      } else if (s === 'decision') {
        interaction(c, this.choice)
      } else if (s === 'bate') {
        const left = Math.max(0, Math.ceil(struggleLimit - t))
        const push = t - this.lastPush < 0.13
        b(174, 266, 292, 58, ink)
        b(184, 276, 27, 27, push ? mint : ice)
        l('E', 197, 296, 17, ink, true, 'Title')
        l('QUÍTALE EL BATE', 222, 286, 14, ice, false, 'Title')
        l(
          t - this.lastPush > 0.85 && this.lastPush >= 0
            ? 'Suelta y vuelve a pulsar'
            : 'Pulsa E repetidamente',
          222,
          301,
          10,
          ice,
        )
        l(left + ' s', 439, 293, 12, left <= 3 ? pink : gold, true)
        b(184, 311, 272, 5, '#403c51')
        b(184, 311, 272 * this.grip, 5, mint)
      } else if (this.pad) this.pad.draw()
      else if (!this.finished && s !== 'golpe') this.hud(c)
    }
    if (s === 'choque' || (s === 'golpe' && t > 0.3)) {
      b(0, 0, 640, 360, '#180e23c9')
      l(s === 'choque' ? 'MORISTE' : 'CAÍSTE', 320, 165, 40, pink, true, 'Title')
      l('R   Reintentar tramo', 320, 206, 14, ice, true)
    }
    if (this.fade > 0) b(0, 0, 640, 360, 'rgba(10,8,20,' + this.fade / 0.27 + ')')
  }
}

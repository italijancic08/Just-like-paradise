import {
  Scratch,
  names as scratchNames,
  progress as scratchProgress,
  paint,
  type Point as ScratchPoint,
} from './scratch/mision'
import { itemChange, clearChanges, drawChanges, tickChanges } from './objetos'
import { struggleStep, struggleLimit } from './forcejeo'
import { prologueMix, silence } from './sonidoPrologo'
import {
  LabFees,
  names as labNames,
  progress as labProgress,
  type Checkpoint as LabPoint,
} from './lab/mision'
import {
  Gear,
  balance as gearBalance,
  names as gearNames,
  progress as gearProgress,
} from './equipate/mision'
import { vitals } from './pesca/hud'
import * as fishing from './pesca/mision'
import * as trunk from './maletero'
import * as prison from './hamlet'
import * as scenes from './escenas'
import Phaser from 'phaser'
import './style.css'
import * as opening from './apertura'
import * as art from './arte'
import { ambience, fx, wake, mute, muted } from './audio'
import interview from './art/entrevista.json'
import {
  GROUND,
  END,
  WORLD,
  START,
  SAFE,
  LINKS,
  GAPS,
  groundAt,
  pointAlong,
  officerAt,
  type Link,
} from './ruta'

const $ = (id: string) => document.getElementById(id)!
const show = (id: string, visible = true) => ($(id).hidden = !visible)
const held = new Set<string>(),
  taps = new Set<string>()
const down = (...ks: string[]) => ks.some((k) => held.has(k))
const tap = (...ks: string[]) => ks.some((k) => taps.has(k))
// Conservar pulsaciones distintas aunque el navegador las entregue en un mismo cuadro.
// Solo los diálogos usan esta cola. Un avance nunca debe activar acciones de juego.
let pendingAdvances = 0
function takeAdvance() {
  if (!pendingAdvances) return false
  pendingAdvances--
  return true
}
const action = () => tap('e', 'enter')
const clamp = Phaser.Math.Clamp
type Phase =
  | 'fishing'
  | 'gear'
  | 'lab'
  | 'scratch'
  | 'menu'
  | 'opening'
  | 'rositas'
  | 'intro'
  | 'cell'
  | 'gate'
  | 'hall'
  | 'control'
  | 'officeDoor'
  | 'office'
  | 'flash'
  | 'cafe'
  | 'trunk'
  | 'walkshop'
  | 'arrival'
  | 'shop'
  | 'money'
  | 'grab'
  | 'escape'
  | 'street'
  | 'arrest'
  | 'return'
  | 'end'
type Line = [string, string, string]
type Save = {
  checkpoint: Phase
  friend: boolean
  cash: boolean
  done: boolean
  roof?: number
  arrestAt?: number
}
const storage = 'paradise.prologo.1'
const initial = (): Save => ({ checkpoint: 'opening', friend: false, cash: false, done: false })
function read(): Save | null {
  try {
    let s = JSON.parse(localStorage.getItem(storage) || 'null')
    return s &&
      [
        'opening',
        'rositas',
        'intro',
        'cell',
        'hall',
        'office',
        'flash',
        'cafe',
        'trunk',
        'walkshop',
        'arrival',
        'shop',
        'street',
        'arrest',
        'return',
        'end',
      ].includes(s.checkpoint)
      ? s
      : null
  } catch {
    return null
  }
}
let save = read(),
  progress = initial(),
  sandbox = false,
  canSave = true
let phase: Phase = 'menu',
  paused = false,
  clock = 0,
  time = 0,
  lines: Line[] = [],
  after = () => {},
  dialogAge = 0,
  auto = false
let x = 322,
  y = 277,
  dir = 0,
  anim = 'idle',
  guard = 210,
  stop = 0,
  waited = false,
  fill = 0
let effort = 0,
  lastPush = -1
let step = 0,
  jump = 0,
  traverse: { link: Link; elapsed: number; fromX: number } | null = null,
  jumpBuffer = 0,
  copX = -130,
  pressure = 0,
  checkpoint = START,
  grace = 0,
  landing = 0,
  fail = 0,
  startInAlley = false,
  menuIndex = 0,
  choices: HTMLButtonElement[] = []
let scratch: Scratch
let lab: LabFees
let gear: Gear
let stamina = 1
let ctx: CanvasRenderingContext2D
const cut = () =>
  (phase === 'scratch' && scratch.cinematic) ||
  (phase === 'lab' && lab.cinematic) ||
  (phase === 'gear' && gear.cinematic) ||
  (phase === 'fishing' && fishing.cinematic()) ||
  [
    'opening',
    'rositas',
    'intro',
    'gate',
    'control',
    'officeDoor',
    'flash',
    'trunk',
    'arrival',
    'arrest',
    'return',
  ].includes(phase)
function record(p: Phase) {
  if (sandbox) return
  progress.checkpoint = p
  save = { ...progress }
  try {
    localStorage.setItem(storage, JSON.stringify(save))
  } catch {
    canSave = false
  }
}
let hideTimer = 0
function revealCinemaControls() {
  if (phase !== 'opening') return
  const game = $('game')
  game.classList.remove('hide-cinema-tools')
  clearTimeout(hideTimer)
  hideTimer = window.setTimeout(() => {
    if (phase === 'opening' && !paused) game.classList.add('hide-cinema-tools')
  }, 2400)
}
window.addEventListener('pointermove', revealCinemaControls)
let dissolve: HTMLCanvasElement | undefined
function blendTo(start: () => void) {
  const last = document.createElement('canvas')
  last.width = 640
  last.height = 360
  last.getContext('2d')!.drawImage(ctx.canvas, 0, 0)
  start()
  dissolve = last
}
function goto(p: Phase, fromCheckpoint = false) {
  dissolve = undefined
  if (
    p === 'menu' ||
    p === 'opening' ||
    p === 'fishing' ||
    p === 'gear' ||
    p === 'lab' ||
    p === 'scratch' ||
    p === 'end'
  )
    silence(true)

  clearTimeout(hideTimer)
  $('game').classList.remove('hide-cinema-tools')
  const cleared = !fromCheckpoint && phase === 'control' && p === 'hall'
  // La pausa en la garita no exige volver a presionar la flecha al terminar.
  const crossing = cleared || (phase === 'hall' && p === 'control')
  const keep = crossing ? [...held].filter((k) => ['d', 'arrowright', 'shift'].includes(k)) : []
  if (phase === 'scratch' && scratch) scratch.pause()
  if (phase === 'lab' && lab) lab.pause()
  if (phase === 'gear' && gear) gear.pause()
  if (phase === 'opening') opening.stop()
  if (phase === 'fishing' && p !== 'fishing') fishing.stop()
  $('game').classList.toggle('cinema', p === 'opening')
  phase = p
  time = 0
  step = 0
  fill = effort = 0
  lastPush = -1
  dir = 0
  anim = 'idle'
  lines = []
  held.clear()
  for (const key of keep) held.add(key)
  taps.clear()
  pendingAdvances = 0
  show('dialog', false)
  show('hud', false)
  show('touch', false)
  show('skip', false)
  if (p === 'street') delete progress.arrestAt
  if (p === 'shop') {
    progress.cash = false
    delete progress.roof
  }
  if (
    [
      'cell',
      'hall',
      'office',
      'flash',
      'cafe',
      'trunk',
      'walkshop',
      'arrival',
      'shop',
      'street',
      'return',
    ].includes(p)
  )
    record(p)
  switch (p) {
    case 'opening':
      record(p)
      opening.start()
      revealCinemaControls()
      break
    case 'rositas':
    case 'intro':
      record(p)
      fx('cut')
      break
    case 'cell':
      x = 326
      y = 276
      dir = 3
      break
    case 'gate':
      x = 501
      y = 259
      fx('cuffs')
      break
    case 'officeDoor':
      fx('door')
      break
    case 'control':
      fx('radio')
      break
    case 'hall':
      if (cleared) {
        guard = 560
        waited = true
        dir = 3
        moving = false
        break
      }
      moving = false
      x = 104
      y = 288
      guard = 212
      waited = false
      stop = 0
      dir = 3
      break
    case 'office':
      say(
        interview.map(([who, str]) => [who, str, who === 'Lucía' ? 'p1_1' : 'p12_0'] as Line),
        () => goto('flash'),
        true,
      )
      break
    case 'flash':
      fx('cut')
      break
    case 'cafe':
      x = 198
      y = 286
      dir = 3
      break
    case 'walkshop':
      x = trunk.exit.x
      y = trunk.exit.y
      dir = 3
      break
    case 'shop':
      x = 93
      y = 288
      dir = 3
      break
    case 'money':
      dir = 2
      fx('ui')
      break
    case 'grab':
      progress.cash = true
      fx('cut')
      break
    case 'escape':
      x = 228
      y = 282
      dir = 3
      break
    case 'street':
      checkpoint = x = SAFE.includes(progress.roof ?? -1) ? progress.roof! : START
      y = groundAt(x)
      dir = 3
      traverse = null
      startInAlley = checkpoint === START
      copX = startInAlley ? -1 : x - 195
      jump = jumpBuffer = fail = pressure = grace = landing = 0
      break
    case 'arrest':
      if (progress.arrestAt !== undefined) {
        x = clamp(progress.arrestAt, 50, END)
        copX = x - 26
      }
      progress.arrestAt = x
      y = groundAt(x)
      record('arrest')
      break
    case 'return':
      fx('cut')
      break
    case 'end':
      progress.done = true
      record('end')
      if (!sandbox) {
        const saved = fishing.saved()
        blendTo(() => fishAt(saved > 0 && saved < fishing.chapters.length - 1 ? saved : 0))
      } else {
        paused = true
        finish()
      }
      break
  }
}
function say(script: Line[], done: () => void, automatic = false) {
  lines = script
  after = done
  auto = automatic
  dialogAge = 0
  display()
}
function display() {
  const [name, str, key] = lines[0]
  $('who').textContent = name
  $('line').textContent = str
  ;($('portrait') as HTMLImageElement).src = art.url(key + 'face')
  show('dialog')
  show('hud', false)
  show('touch', false)
}
function next() {
  if (paused || !lines.length) return
  lines.shift()
  dialogAge = 0
  fx('ui')
  if (lines.length) display()
  else {
    pendingAdvances = 0
    show('dialog', false)
    after()
  }
}
const objective = (zone: string, goal: string, tip = '', ratio = -1) => {
  show('hud')
  show('touch')
  $('objective').innerHTML = '<b>' + zone + '</b>' + goal
  show('message', !!tip)
  $('message').textContent = tip
  show('meter', ratio >= 0)
  $('meter').classList.toggle('danger', phase === 'street')
  $('meter').firstElementChild!.setAttribute('style', 'width:' + clamp(100 * ratio, 0, 100) + '%')
}
function move(dt: number, min: number, max: number, top: number, bottom: number) {
  const dx = Number(down('d', 'arrowright')) - Number(down('a', 'arrowleft')),
    dy = Number(down('s', 'arrowdown')) - Number(down('w', 'arrowup'))
  const run = down('shift'),
    ds = (dt * (run ? 204 : 119)) / (Math.hypot(dx, dy) || 1)
  x = clamp(x + dx * ds, min, max)
  y = clamp(y + dy * ds, top, bottom)
  anim = dx || dy ? (run ? 'run' : 'walk') : 'idle'
  if (dx || dy) {
    dir = dx ? (dx > 0 ? 3 : 1) : dy > 0 ? 0 : 2
    foot(dt, run)
  }
}
function foot(dt: number, fast = false) {
  step -= dt
  if (step <= 0) {
    fx('step')
    if (phase === 'street' && copX >= 0 && x - copX < 170) fx('gravel', -0.76)
    step = fast ? 0.22 : 0.36
  }
}
function skip() {
  if (phase === 'scratch') {
    pendingAdvances = 0
    scratch.skip()
    return
  }
  if (phase === 'lab') {
    pendingAdvances = 0
    lab.skip()
    return
  }
  if (phase === 'gear') {
    pendingAdvances = 0
    gear.skip()
    return
  }
  if (phase === 'fishing') {
    pendingAdvances = 0
    fishing.skip()
    return
  }
  if (phase === 'opening') goto('rositas')
  else if (phase === 'rositas') goto('intro')
  else if (phase === 'intro') goto('cell')
  else if (phase === 'gate' || phase === 'control') goto('hall')
  else if (phase === 'officeDoor') goto('office')
  else if (phase === 'flash') goto('cafe')
  else if (phase === 'trunk') goto('walkshop')
  else if (phase === 'arrival') goto('shop')
  else if (phase === 'arrest') goto('return')
  else if (phase === 'return') goto('end')
}
function update(dt: number) {
  if (paused || phase === 'menu') return
  tickChanges(dt)
  const battle =
    phase === 'fishing'
      ? fishing.camp
      : phase === 'gear' && gear.stage === 'pelea'
        ? gear.fight
        : undefined
  if (battle) {
    const enemies = 'left' in battle ? battle.left : battle.alive
    const armed = !('gun' in battle) || battle.gun
    dt = battle.focus.tick(dt, down('mouse', 'x'), armed && battle.hp > 0 && enemies.length > 0)
  }
  clock += dt
  time += dt
  stamina = clamp(
    stamina +
      dt *
        (down('shift') &&
        ['a', 'd', 's', 'w', 'arrowright', 'arrowleft', 'arrowup', 'arrowdown'].some((k) => down(k))
          ? -0.12
          : 0.18),
    0,
    1,
  )
  if (phase === 'scratch') {
    const prev = scratch.stage
    scratch.step(dt, down, tap, scratch.cinematic && takeAdvance())
    if (prev !== scratch.stage) pendingAdvances = 0
    show('skip', scratch.cinematic)
    show('pause', true)
    show('touch', !scratch.finished && !scratch.cinematic && !scratch.menu)
    if (scratch.finished)
      panel(
        'Just a Scratch<br><em>completada</em>',
        (scratch.test ? 'PRUEBA   /   ' : '') + 'VAPID ’70 GANADO   /   ' + scratch.finishName,
        [
          ['Volver al menú', home],
          ['Repetir misión', () => scratchAt(true, 'inicio')],
        ],
      )
    return
  }
  if (phase === 'lab') {
    const prev = lab.stage
    lab.step(dt, down, tap, lab.cinematic && takeAdvance())
    if (prev !== lab.stage) pendingAdvances = 0
    show('skip', lab.cinematic)
    show('pause', true)
    show('touch', !lab.finished && !lab.cinematic && lab.stage !== 'decision')
    if (lab.finished) {
      // Una repetición del tramo anterior no debe sustituir un guardado del taller.
      const test = lab.test || (!!scratchProgress() && scratchProgress() !== 'inicio')
      blendTo(() => scratchAt(test, 'inicio'))
    }
    return
  }
  if (phase === 'gear') {
    const prev = gear.stage
    gear.step(dt, down, tap, fishing.mouse, gear.cinematic && takeAdvance())
    const cursor = gear.stage === 'pelea' && gear.fight?.gun ? 'none' : ''
    const canvas = document.querySelector('canvas')
    if (canvas && canvas.style.cursor !== cursor) canvas.style.cursor = cursor
    if (prev !== gear.stage) pendingAdvances = 0
    show('skip', gear.cinematic)
    show('pause', true)
    // La salida de Chuck's ya termina con Jason en la moto. Una repetición
    // enlaza con una prueba y conserva cualquier partida de Lab Fees.
    if (gear.finished && !gear.returnedHome) {
      blendTo(() =>
        labAt(gear.test || (!!labProgress() && labProgress() !== 'ruta'), 'ruta', gear.save.cash),
      )
      return
    }
    if (gear.finished)
      panel(
        'Equípate<br><em>completada</em>',
        gear.test ? 'FIN DE LA PRUEBA' : 'MORELAND 850   /   SALDO $' + gear.save.cash,
        [
          ['Volver al menú', home],
          ['Repetir misión', () => gearAt(true, 'inicio')],
        ],
      )
    return
  }
  if (phase !== 'fishing') show('skip', cut() && !lines.length)
  show('pause', true)
  if (phase === 'fishing') {
    const part = fishing.index
    fishing.step(dt, down, tap, fishing.cinematic() && takeAdvance())
    if (part !== fishing.index) {
      pendingAdvances = 0
      taps.clear()
    }
    show('skip', fishing.cinematic())
    if (fishing.done() && !sandbox) {
      blendTo(() => (gearProgress() === 'fin' ? gearAt(true, 'inicio') : gearAt()))
      return
    }
    if (fishing.done())
      panel(
        'Día de pesca<br><em>completada</em>',
        sandbox ? 'FIN DE LA PRUEBA' : 'CAPÍTULO 01  /  LEÓNIDA',
        [
          ['Seguir con Equípate', () => (sandbox ? gearAt(true, 'inicio') : chooseGear())],
          ['Volver al menú', home],
          ['Repetir misión', () => fishAt(0, sandbox)],
        ],
      )
    return
  }
  if (lines.length) {
    dialogAge += dt
    if (takeAdvance() || (auto && dialogAge > Math.max(3, lines[0][1].length / 15))) next()
    return
  }
  if (cut() && tap('enter', ' ')) {
    skip()
    return
  }
  switch (phase) {
    case 'opening':
      if (opening.finished()) skip()
      break
    case 'intro':
      if (time > 8.15 && time - dt <= 8.15) fx('paper')
      if (time > 9.54 && time - dt <= 9.54) fx('knock')
      if (time >= prison.INTRO) skip()
      break
    case 'cell': {
      move(dt, 75, 576, 245, 313)
      if (x < art.roommate + 33 && y < 282) y = 282
      const near = Math.hypot(x - art.roommate, y - 252) < 79,
        door = Math.hypot(x - 532, y - 241) < 68
      objective(
        'Hamlet  /  Bloque C',
        'Acércate a la puerta de la celda.',
        door
          ? 'E  ·  Llamar a Wilson'
          : near && !progress.friend
            ? 'E  ·  Hablar con la reclusa'
            : 'WASD o flechas  ·  Moverse      E  ·  Interactuar',
      )
      if (action() && near && !progress.friend) {
        dir = 1
        anim = 'idle'
        progress.friend = true
        record('cell')
        say(
          [
            ['Reclusa', '¿Otra vez con Gates?', 'p19_0'],
            ['Lucía', 'Ojalá sea la última.', 'p1_1'],
          ],
          () => {},
        )
      }
      if (action() && door) {
        dir = 2
        anim = 'idle'
        say([['Wilson', 'Aléjate de las rejas. Cuando abra, sígueme.', 'p13_0']], () =>
          goto('gate'),
        )
      }
      break
    }
    case 'gate':
      if (time >= 1.28 && time - dt < 1.28) fx('slide')
      if (time >= prison.GATE) skip()
      break
    case 'control':
      if (time >= 2.63 && time - dt < 2.63) fx('access')
      if (time >= prison.CONTROL) skip()
      break
    case 'officeDoor':
      if (time >= prison.OFFICE) skip()
      break
    case 'hall': {
      const px = x,
        py = y
      move(dt, 54, guard - 49, 254, 316)
      if (px === x && py === y) anim = 'idle'
      const prev = guard
      if (!waited && guard >= 560) {
        stop += dt
        if (stop > 0.34 && x >= 463) {
          goto('control')
          break
        }
      } else if (guard - x < 148) guard = Math.min(1151, guard + dt * 96)
      const end = guard > 1138 && x > 1077
      objective(
        'Hamlet  /  Zona común',
        end ? 'Entra a la oficina de orientación.' : 'Sigue al oficial Wilson.',
        end
          ? 'E  ·  Entrar'
          : stop > 0 && !waited
            ? 'Acércate a Wilson en el puesto de control   →'
            : 'Avanza hacia la derecha   →   Mayús  ·  Correr',
      )
      if (end && action()) {
        goto('officeDoor')
      }
      moving = prev !== guard
      break
    }
    case 'rositas':
    case 'flash':
      if (time >= (phase === 'rositas' ? scenes.CAFE_CUT : scenes.CAFE_TIME)) skip()
      break
    case 'arrival':
      if (time >= 1.24 && time - dt < 1.24) fx('door')
      if (time >= scenes.ENTRY_TIME) skip()
      break
    case 'cafe': {
      move(dt, 50, 589, 265, 319)
      const door = x > 520 && y < 310
      objective(
        `Recuerdo  /  ${art.cafeName}`,
        'Sal del café y busca el auto.',
        door ? 'E  ·  Salir' : x > 520 ? 'Acércate a la puerta   ↑' : 'Dirígete a la salida   →',
      )
      if (door && action()) {
        fx('door')
        goto('trunk')
      }
      break
    }
    case 'trunk':
      for (const [at, key] of trunk.sounds) if (time >= at && time - dt < at) fx(key)
      if (time >= 4.22 && time - dt < 4.22) itemChange('Gafas de sol')
      if (time >= trunk.pistolGrip && time - dt < trunk.pistolGrip) itemChange('Pistola')
      if (time >= trunk.duration) skip()
      break
    case 'walkshop': {
      move(dt, 46, 1085, 263, 313)
      const door = Math.abs(x - 840) < 56 && y < 305
      objective(
        'Recuerdo  /  Avenida comercial',
        'Entra en Payday Loan.',
        door
          ? 'E  ·  Entrar'
          : Math.abs(x - 840) < 56
            ? 'Acércate a la puerta   ↑'
            : x < 840
              ? 'Sigue por la acera   →'
              : 'Regresa a la entrada   ←',
      )
      if (door && action()) {
        fx('tug')
        goto('arrival')
      }
      break
    }
    case 'shop': {
      const near = Math.abs(x - 212) < 75 && y < 319
      const aiming = near && down('e', 'mouse')
      if (!aiming) move(dt, 62, 589, 272, 325)
      if (aiming) {
        x += clamp(212 - x, -90 * dt, 90 * dt)
        y += clamp(284 - y, -95 * dt, 95 * dt)
        anim = 'aim'
        dir = 2
      }
      fill = clamp(fill + (aiming ? dt / 1.85 : -dt * 0.48), 0, 1)
      objective(
        'Recuerdo  /  Payday Loan',
        'Intimida al empleado sin disparar.',
        near ? 'Mantén E o el botón derecho para apuntar' : 'Acércate al empleado',
        near ? fill : -1,
      )
      if (aiming && fill >= 1) {
        fx('register')
        goto('money')
      }
      break
    }
    case 'money': {
      if (time < scenes.HANDOVER) break
      move(dt, 62, 560, 279, 325)
      const near = Math.abs(x - 212) < 51 && y < 319
      objective(
        'Recuerdo  /  Payday Loan',
        'Recoge el dinero del mostrador.',
        near ? 'E  ·  Recoger' : 'Acércate al fajo de billetes',
      )
      if (near && action()) {
        fx('paper')
        goto('grab')
      }
      break
    }
    case 'grab': {
      if (time >= 0.65 && time - dt < 0.65) itemChange('Fajo de billetes')
      const elapsed = time - scenes.STRUGGLE
      if (elapsed < 0) break
      if (tap('e', ' ')) {
        if (time - lastPush > 0.13) fx('tug')
        lastPush = time
      }
      ;({ effort, fill } = struggleStep(dt, tap('e', ' '), effort, fill))
      const remaining = Math.max(0, Math.ceil(struggleLimit - elapsed))
      objective(
        'Forcejeo',
        '¡Libérate del cliente!',
        (down('e', ' ') && time - lastPush > 0.65
          ? 'Suelta y vuelve a pulsar'
          : 'Pulsa E o espacio repetidamente') +
          '  ·  ' +
          remaining +
          ' s',
        fill,
      )
      if (fill >= 1 - 1e-7) {
        fx('scuff')
        goto('escape')
      } else if (elapsed >= struggleLimit) {
        time = scenes.STRUGGLE
        lastPush = -1
        effort = fill = 0
        fx('cut')
      }
      break
    }
    case 'escape':
      if (time < scenes.FREED) break
      move(dt, 70, 609, 270, 325)
      objective('Recuerdo  /  Payday Loan', 'Huye por la salida lateral.', 'Mayús + →  ·  Correr')
      if (x > 572) {
        const movingKeys = [...held].filter((k) => ['d', 'arrowright', 'shift'].includes(k))
        fx('door')
        goto('street')
        movingKeys.forEach((k) => held.add(k))
      }
      break
    case 'street':
      runRoute(dt)
      break
    case 'arrest':
      if (time >= scenes.SHOCK && time - dt < scenes.SHOCK) fx('shock')
      if (time >= 1.74 && time - dt < 1.74) fx('land')
      if (time > 3.05 && time - dt <= 3.05) {
        fx('cuffs')
        if (progress.cash) itemChange('Fajo de billetes', -1)
        itemChange('Gafas de sol', -1)
      }
      for (const [at, sound] of [
        [7.76, 'door'],
        [7.95, 'radio'],
        [16.71, 'door'],
        [23.41, 'radio'],
        [29.96, 'radio'],
      ] as const)
        if (time >= at && time - dt < at) fx(sound)
      if (time >= scenes.ARREST_TIME) skip()
      break
    case 'return':
      if (time > 1.35)
        say(
          [
            [
              'Stefanie',
              'En el informe dice que llamaron del café. ¿Te avisaron que Tommy estaba bien?',
              'p12_0',
            ],
            ['Lucía', 'Lo escuché por la radio de la patrulla.', 'p1_1'],
            [
              'Lucía',
              'Le dije que volvía enseguida. Dejé el café en la mesa, todavía caliente.',
              'p1_1',
            ],
            ['Stefanie', '¿Y qué le dirías hoy?', 'p12_0'],
            [
              'Lucía',
              'Que lo siento. Pero quiero decírselo yo. Si me dan la salida anticipada, ¿puedo ir a buscarlo?',
              'p1_1',
            ],
            [
              'Stefanie',
              'La custodia la lleva el Departamento de Niños y Familias. Mi informe no decide eso.',
              'p12_0',
            ],
            ['Lucía', 'Entonces, ¿por dónde empiezo?', 'p1_1'],
            [
              'Stefanie',
              'Por un lugar estable para vivir y un plan para las visitas. ¿Sigues contando con Jason?',
              'p12_0',
            ],
            ['Lucía', 'Sí. Vendrá por mí cuando salga. Ya lo hablamos.', 'p1_1'],
            [
              'Stefanie',
              'Jason tiene antecedentes. ¿Qué vas a hacer si él vuelve a meterse en problemas?',
              'p12_0',
            ],
            [
              'Lucía',
              'Esta vez no voy a esperar a que él lo arregle. ¿Tienes el número de la trabajadora social?',
              'p1_1',
            ],
            ['Stefanie', 'Sí. Vamos a llamarla juntas.', 'p12_0'],
          ],
          () => goto('end'),
          true,
        )
      break
  }
}
let moving = false
function safePoint(at: number) {
  if (at <= checkpoint) return
  progress.roof = checkpoint = at
  record('street')
}
function runRoute(dt: number) {
  if (startInAlley && time < scenes.RUN) {
    if (time >= scenes.DROP && time - dt < scenes.DROP) {
      fx('duct')
      itemChange('Pistola', -1)
    }
    return
  }
  if (copX < 0 && time >= scenes.RELEASE + 2) {
    // Entra por la izquierda si la salida de servicio ya quedó fuera del plano.
    copX = x > 300 ? x - 226 : Math.min(x - 50, 84)
  }
  landing = Math.max(0, landing - dt)
  const right = down('d', 'arrowright')
  const dx = Number(right) - Number(down('a', 'arrowleft'))
  const run = down('shift')
  const speed = run ? 230 : 151
  // Los tres tipos de obstáculo dan margen para pulsar antes de llegar.
  const nextLink = LINKS.find((l) => l.start >= checkpoint)
  const nearLink = nextLink && x >= nextLink.start - (nextLink.kind === 'vault' ? 75 : 48)
  const gap = GAPS.find((g) => x >= g.start - 130 && x < g.end)
  if (!fail) {
    if (tap(' ')) jumpBuffer = 0.18
    else jumpBuffer = Math.max(0, jumpBuffer - dt)
  }
  if (fail > 0) {
    fail = Math.max(0, fail - dt)
    objective('Persecución', 'Perdiste el equilibrio.', 'Volviendo al último punto seguro…')
    if (!fail) {
      x = checkpoint
      y = groundAt(x)
      jump = jumpBuffer = pressure = grace = landing = 0
      traverse = null
      copX = x - 195
      dir = 3
      anim = 'idle'
    }
    return
  }
  if (traverse) {
    traverse.elapsed = Math.min(traverse.link.duration, traverse.elapsed + dt)
    const k = traverse.elapsed / traverse.link.duration
    const point = pointAlong(traverse.link, k, traverse.fromX)
    x = point.x
    if (copX >= 0) copX += Math.min(Math.max(0, x - 95 - copX), dt * 176)
    y = point.y
    anim = traverse.link.kind === 'down' ? 'run' : traverse.link.kind === 'vault' ? 'jump' : 'climb'
    dir = traverse.link.kind === 'climb' ? 2 : 3
    objective(
      'Policía  /  Búsqueda activa',
      traverse.link.kind === 'down'
        ? 'Bajando hacia la calle.'
        : traverse.link.kind === 'vault'
          ? 'Supera el obstáculo.'
          : 'Trepa al tejado.',
      'Sigue hacia la derecha   →',
    )
    if (k >= 1) {
      fx('land')
      safePoint((x = traverse.link.end + 8))
      landing = 0.23
      y = groundAt(x)
      traverse = null
      dir = 3
    }
    return
  }
  if (nearLink && jumpBuffer > 0 && !jump) {
    fx(nextLink.kind === 'climb' ? 'metal' : 'scuff')
    traverse = { link: nextLink, elapsed: 0, fromX: x }
    jumpBuffer = 0
    return
  }
  if (jumpBuffer > 0 && !jump) {
    jumpBuffer = grace = 0
    fx('cloth')
    jump = 0.88
  }
  if (dx) dir = dx > 0 ? 3 : 1
  const previousJump = jump
  x = clamp(x + dx * dt * speed, Math.max(50, checkpoint - 8), nextLink?.start ?? END)
  anim = dx ? (run ? 'run' : 'walk') : 'idle'
  jump = Math.max(0, jump - dt)
  if (jump) anim = 'jump'
  y = groundAt(x) - Math.sin((jump / 0.88) * Math.PI) * 58
  if (!jump && GAPS.some((g) => x > g.start && x < g.end)) {
    // Coyote time al salir del borde, sin regalar una segunda oportunidad en el aire.
    grace += dt
    if (previousJump || grace > 0.115) {
      fail = 0.95
      fx('cut')
      return
    }
    y += grace * 42
  } else grace = 0
  if (previousJump > 0 && !jump) {
    fx('land')
    landing = 0.23
  }
  if (dx && !jump) foot(dt, run)
  for (const g of GAPS) {
    if (x > g.end + 24 && !jump && checkpoint < g.end) safePoint(g.end + 18)
  }
  // Recupera distancia en rectas. Una maniobra nunca cuesta presión.
  if (copX >= 0) {
    const distance = x - copX
    const pace = clamp(118 + (distance - 85) * 1.6, 104, 320)
    copX = Math.min(x - 42 + pressure * 17, copX + dt * pace)
    pressure = clamp(pressure + (!jump && !grace && x - copX < 75 ? dt * 0.39 : -dt * 0.62), 0, 1)
  }
  if (pressure >= 1 || x >= END) {
    goto('arrest')
    return
  }
  const hint = jump
    ? 'Mantén la dirección   →'
    : nearLink
      ? nextLink.kind === 'down'
        ? 'Espacio  ·  Bajar por la escalera'
        : nextLink.kind === 'vault'
          ? 'Espacio  ·  Saltar el obstáculo'
          : 'Espacio  ·  Trepar'
      : gap
        ? x >= gap.start - (run ? 98 : 43)
          ? '¡Salta ahora!   ·   Espacio + →'
          : 'Prepárate para saltar el hueco'
        : 'Mayús + →  ·  Correr'
  const goal =
    y > 245 && x < LINKS[0].end
      ? 'Cruza el callejón y trepa.'
      : x < LINKS[2].end
        ? 'Escapa por los tejados.'
        : x < LINKS[4].end
          ? 'Llega a la escalera de emergencia.'
          : 'Corre hacia la avenida.'
  objective('Policía  /  Búsqueda activa', goal, hint, pressure > 0.02 ? pressure : -1)
}
function diamond(x: number, y: number) {
  const b = y + Math.sin(clock * 4) * 3
  art.poly('#201528', x, b - 9, x + 8, b, x, b + 9, x - 8, b)
  art.poly('#ffcf78', x, b - 6, x + 5, b, x, b + 6, x - 5, b)
}
function film() {
  art.box(0, 0, 640, 25, '#0c0914')
  art.box(0, 335, 640, 25, '#0c0914')
}
function fade(k: number, white = false) {
  art.box(
    0,
    0,
    640,
    360,
    'rgba(' + (white ? '255,224,200' : '12,7,21') + ',' + clamp(k, 0, 1) + ')',
  )
}
function render() {
  const t = clock,
    s = time,
    frame = t * (anim === 'run' ? 11 : anim === 'idle' ? 4 : 8)
  ctx.save()
  art.box(0, 0, 640, 360, '#140e22')
  if (phase === 'scratch') scratch.draw(ctx)
  if (phase === 'lab') lab.draw(ctx)
  if (phase === 'gear') gear.draw(ctx, fishing.mouse)
  if (phase === 'fishing') fishing.draw(ctx)
  if (phase === 'opening') opening.draw(ctx)
  if (phase === 'menu') art.meeting(t)
  if (phase === 'end') {
    art.exterior(t, 1.01 + Math.sin(t * 0.16) * 0.01)
  }
  if (phase === 'intro') {
    prison.arrival(ctx, t, s)
    film()
    if (s < 3.8) fade(Math.max(1 - s * 1.85, (s - 3.38) / 0.42))
    else if (s < 4.3) fade(1 - (s - 3.8) * 2)
  }
  if (phase === 'cell') {
    prison.inCell(ctx, t, x, y, anim, dir, frame, lines[0]?.[0] ?? '')
    if (lines.length) film()
    else {
      diamond(535, 123)
      if (!progress.friend) diamond(art.roommate, 158)
    }
  }
  if (phase === 'gate') {
    prison.gateShot(ctx, t, s, x, y)
    film()
    fade((s - prison.GATE + 0.42) / 0.42)
  }
  if (phase === 'hall') {
    ctx.save()
    ctx.translate(-Math.floor(clamp(x - 245, 0, 640)), 0)
    art.hall(t, waited)
    art.actor(
      'hamWilson',
      guard,
      272,
      moving ? 'walk' : guard - x >= 146 ? 'look' : waited ? 'idle' : 'point',
      moving || guard >= 1138 ? 3 : 1,
      t * 7,
    )
    diamond(guard > 1138 ? 1170 : guard, guard > 1138 ? 134 : 166)
    art.actor('p1_1', x, y, anim, dir, frame)
    ctx.restore()
    if (!waited) fade(1 - s * 2)
  }
  if (phase === 'control') {
    prison.security(ctx, t, s, x)
    film()
  }
  if (phase === 'officeDoor') {
    prison.officeDoor(ctx, t, s, x, y)
    film()
    fade((s - prison.OFFICE + 0.48) / 0.48)
  }
  if (phase === 'office' || phase === 'return') {
    scenes.interview(ctx, t, s, lines[0]?.[0] || '', dialogAge, lines.length, phase === 'return')
    film()
    fade(1 - s * 2)
  }
  if (phase === 'flash' || phase === 'rositas') {
    scenes.diner(ctx, s)
    film()
    fade(1 - s * 1.75, true)
    if (phase === 'rositas') fade(1 - (scenes.CAFE_CUT - s) * 3)
  }
  if (phase === 'arrival') {
    scenes.enterShop(ctx, t, s)
    film()
  }
  if (phase === 'cafe') {
    art.cafe(t)
    art.actor('gray', x, y, anim, dir, frame)
    diamond(568, 167)
  }
  if (phase === 'trunk') {
    trunk.draw(ctx, t, s)
    film()
    fade(1 - s * 4)
  }
  if (phase === 'walkshop') {
    const cam = Math.floor(clamp(x - 300, 0, 540))
    art.avenue(cam, t)
    art.actor('gray', x - cam, y, anim, dir, frame)
    trunk.parked(ctx, t, cam)
    diamond(840 - cam, 164)
  }
  if (['shop', 'money', 'grab', 'escape'].includes(phase)) {
    scenes.robbery(
      ctx,
      t,
      s,
      phase,
      x,
      y,
      anim,
      dir,
      frame,
      fill,
      lastPush < 0 ? 0 : Math.max(0, 1 - (s - lastPush) / 0.23),
    )
    if (phase === 'shop' && anim !== 'aim') diamond(211, 131)
    if (phase === 'money' && s >= scenes.HANDOVER) diamond(211, 204)
    if (phase === 'escape' && s >= scenes.FREED) diamond(575, 169)
    if (
      (phase === 'grab' && s < scenes.STRUGGLE) ||
      (phase === 'money' && s < scenes.HANDOVER) ||
      (phase === 'escape' && s < scenes.FREED)
    )
      film()
  }
  if (phase === 'street' && startInAlley && s < scenes.RUN) {
    scenes.discard(ctx, t, s)
  } else if (phase === 'street') {
    const cam = Math.floor(clamp(x - 220, 0, WORLD - 640))
    art.street(cam, t)
    const cop = officerAt(copX)
    if (copX > 0) art.actor('p38_0', cop.x - cam, cop.y, cop.anim, cop.dir, t * 9)
    const link = LINKS.find((l) => l.start >= checkpoint && x <= l.start + 1)
    if (link && !traverse && link.start - x < 210) diamond(link.start - cam, link.from - 103)
    art.actor(
      'masked',
      x - cam,
      y + (fail > 0 ? (1 - fail) * 34 : 0),
      fail > 0 ? 'fall' : anim,
      dir,
      fail > 0
        ? Math.min(7, (1 - fail) * 9)
        : traverse && traverse.link.kind !== 'down'
          ? (traverse.elapsed / traverse.link.duration) * 7
          : jump
            ? (1 - jump / 0.88) * 7
            : frame,
    )
    if (landing > 0) art.dust(x - cam, y, 1 - landing / 0.23)

    art.routeMeter(x, copX, pressure)
  }
  if (phase === 'arrest') {
    scenes.custody(ctx, t, s, x, copX)
    film()
    fade((s - scenes.ARREST_TIME + 0.83) / 0.83)
  }
  if (phase !== 'fishing' && !$('hud').hidden && !lines.length && !cut()) vitals(100, stamina)
  if (phase !== 'menu' && phase !== 'end') drawChanges(ctx)
  if (dissolve) {
    if (s >= 0.84) dissolve = undefined
    else {
      const v = s / 0.84
      ctx.globalAlpha = 1 - v * v * (3 - 2 * v)
      ctx.drawImage(dissolve, 0, 0)
    }
  }
  ctx.restore()
}
type Choice = [string, () => void]
function select(i: number) {
  menuIndex = (i + choices.length) % choices.length
  choices.forEach((el, j) => el.classList.toggle('active', j === menuIndex))
}
function panel(title: string, tag: string, items: Choice[], compact = true) {
  paused = true
  held.clear()
  taps.clear()
  pendingAdvances = 0
  show('menu')
  show('tools')
  show('pause', false)
  show('touch', false)
  show('skip', false)
  $('front').classList.toggle('compact', compact)
  $('front').querySelector('h1')!.innerHTML = title
  $('front').querySelector('.intro')!.innerHTML = tag
  $('options').replaceChildren()
  choices = items.map(([txt, fn], i) => {
    const b = document.createElement('button')
    b.textContent = txt
    b.onmouseenter = () => select(i)
    b.onclick = () => {
      wake()
      fx('ui')
      b.blur()
      fn()
    }
    $('options').append(b)
    return b
  })
  select(0)
}
function openAt(p: Phase, test: boolean = false, resume = false) {
  clearChanges()
  sandbox = test
  progress = resume && save ? { ...save } : initial()
  if (test && p === 'arrest') progress.arrestAt = END
  progress.cash = ['street', 'arrest', 'return', 'end'].includes(p)
  paused = false
  show('menu', false)
  goto(p)
}
function fishAt(n: number, test = false) {
  openAt('fishing', test)
  fishing.start(n, test)
}
function chooseFish() {
  const n = fishing.saved()
  if (n < 1 || n === fishing.chapters.length - 1) return fishAt(0)
  panel('Día de <em>pesca</em>', 'CAPÍTULO 01  /  LOS CAYOS', [
    ['Continuar   ·   ' + fishing.chapters[n], () => fishAt(n)],
    [
      'Reiniciar misión',
      () =>
        panel('Reiniciar', 'Se reemplazará el punto de control de Día de pesca.', [
          ['Volver', chooseFish],
          ['Empezar', () => fishAt(0)],
        ]),
    ],
    ['Volver', home],
  ])
}
function fishTests(second = false) {
  const n = second ? 8 : 0
  panel('Día de pesca', 'PRUEBAS  /  NO MODIFICA TU GUARDADO', [
    ...fishing.chapters.slice(n, n + 8).map((name, i): Choice => [name, () => fishAt(i + n, true)]),
    [second ? 'Primera parte' : 'Segunda parte', () => fishTests(!second)],
    ['Volver', home],
  ])
}
function gearAt(test = false, at?: keyof typeof gearNames) {
  openAt('gear', test)
  gear = new Gear(test, at)
}
function chooseGear() {
  const at = gearProgress()
  if (at === 'inicio') return gearAt()
  if (at === 'fin') return gearAt(true, 'inicio')
  panel('Equípate', 'MISIÓN 03   /   KEY LENTO', [
    ['Continuar   ·   ' + gearNames[at], () => gearAt()],
    ['Jugar desde el inicio sin guardar', () => gearAt(true, 'inicio')],
    ['Volver', home],
  ])
}
function gearTests() {
  panel('Equípate', 'PRUEBAS  /  NO MODIFICA TU GUARDADO', [
    ...(['inicio', 'ruta', 'afuera', 'tienda', 'salida', 'pelea', 'llamada'] as const).map(
      (at): Choice => [gearNames[at], () => gearAt(true, at)],
    ),
    ['Volver', home],
  ])
}
function labAt(test = false, at?: LabPoint, cash = gearProgress() === 'fin' ? gearBalance() : 197) {
  openAt('lab', test)
  lab = new LabFees(test, cash, at)
}
function chooseLab() {
  const at = labProgress()
  if (!at || at === 'ruta') return labAt()
  if (at === 'fin') return labAt(true, 'ruta')
  panel('Lab Fees', 'MISIÓN 04   /   KEY LENTO', [
    ['Continuar   ·   ' + labNames[at], () => labAt()],
    ['Jugar desde el inicio sin guardar', () => labAt(true, 'ruta')],
    ['Volver', home],
  ])
}
function labTests() {
  panel('Lab Fees', 'PRUEBAS  /  NO MODIFICA TU GUARDADO', [
    ...(['ruta', 'porche', 'tienda', 'sala', 'lab', 'moto', 'viaje', 'reja', 'caja'] as const).map(
      (at): Choice => [labNames[at], () => labAt(true, at)],
    ),
    ['Volver', home],
  ])
}
function scratchAt(test = false, at?: ScratchPoint) {
  openAt('scratch', test)
  scratch = new Scratch(test, at)
}
function chooseScratch() {
  const at = scratchProgress()
  if (!at || at === 'inicio') return scratchAt()
  panel('Just a Scratch', at === 'fin' ? 'GANADO   /   ' + paint() : 'MISIÓN 05   /   KEY LENTO', [
    ...(at !== 'fin' ? [['Continuar   ·   ' + scratchNames[at], () => scratchAt()] as Choice] : []),
    ['Jugar desde el inicio sin guardar', () => scratchAt(true, 'inicio')],
    ['Volver', home],
  ])
}
function scratchTests() {
  panel('Just a Scratch', 'PRUEBAS  /  NO MODIFICA TU GUARDADO', [
    ...(['inicio', 'ruta', 'patio', 'entrar', 'reparar', 'motor', 'pintura', 'salir'] as const).map(
      (at): Choice => [scratchNames[at], () => scratchAt(true, at)],
    ),
    ['Volver', home],
  ])
}
function home() {
  goto('menu')
  sandbox = false
  const items: Choice[] = []
  if (save && !save.done) items.push(['Continuar', () => openAt(save!.checkpoint, false, true)])
  items.push(
    [
      save ? 'Reiniciar prólogo' : 'Iniciar prólogo',
      () => {
        if (save && !save.done)
          panel('Nueva partida', 'Se reemplazará el punto de control.', [
            ['Volver', home],
            ['Reiniciar', () => openAt('opening')],
          ])
        else openAt('opening')
      },
    ],
    ['Día de pesca', chooseFish],
    ['Equípate', chooseGear],
    ['Lab Fees', chooseLab],
    ['Just a Scratch', chooseScratch],
    ['Controles', help],
    [
      'Menú de pruebas',
      () =>
        panel('Pruebas', 'SELECCIONA UNA SECUENCIA', [
          ['Prólogo', tests],
          ['Día de pesca', () => fishTests()],
          ['Equípate', gearTests],
          ['Lab Fees', labTests],
          ['Just a Scratch', scratchTests],
          ['Volver', home],
        ]),
    ],
  )
  panel(
    'JUST LIKE<br><em>PARADISE</em>',
    'VICE CITY <span>/</span> HAMLET <span>/</span> LOS CAYOS',
    items,
    false,
  )
}
function tests() {
  const jumps: [string, Phase][] = [
    ['00   Jason y Lucía', 'opening'],
    ['00B   Rosita’s', 'rositas'],
    ['01   Hamlet', 'intro'],
    ['02   Celda', 'cell'],
    ['03   Zona común', 'hall'],
    ['04   Entrevista', 'office'],
    ['05   Café y avenida', 'flash'],
    ['06   Payday Loan', 'arrival'],
    ['07   Persecución', 'street'],
    ['08   Arresto y Tommy', 'arrest'],
  ]
  panel('Escenas', 'PRUEBAS  /  NO MODIFICA TU GUARDADO', [
    ...jumps.map(([n, p]): Choice => [n, () => openAt(p, true)]),
    ['Volver', home],
  ])
}
function help() {
  panel('Controles', 'TECLADO Y RATÓN', [['Volver', phase === 'menu' ? home : pauseGame]])
  $('options').insertAdjacentHTML(
    'afterbegin',
    '<p class="help">WASD o flechas · Moverse &nbsp;  Mayús · Correr<br>E · Interactuar, comprar o avanzar el diálogo<br>Espacio · Saltar, trepar o esquivar<br>Forcejeo · Pulsa E repetidamente<br>Ratón · Apuntar &nbsp;  Clic · Disparar o golpear<br>Tienda · Mantén E o clic derecho para apuntar<br>Q · Arma o puños &nbsp; R · Recargar &nbsp; Clic der. · Bloquear<br>Cámara lenta con arma · Clic derecho o X<br>Vehículos · A/D Girar &nbsp;  W/S Velocidad o altura<br>Esc · Omitir o pausar &nbsp;  P · Pausa<br>Inicio · ←/→ Avanzar o retroceder 10 s<br>M · Sonido &nbsp;  F · Pantalla completa</p>',
  )
}
function resume() {
  if (phase === 'fishing') fishing.resume()
  held.clear()
  taps.clear()
  paused = false
  if (phase === 'opening') {
    opening.resume()
    revealCinemaControls()
  }
  show('menu', false)
  show('pause')
  show('touch', !lines.length && !$('hud').hidden)
}
function pauseGame() {
  silence()
  if (phase === 'scratch') scratch.pause()
  if (phase === 'lab') lab.pause()
  if (phase === 'gear') gear.pause()
  if (phase === 'fishing') fishing.pause()
  $('game').classList.remove('hide-cinema-tools')
  if (phase === 'opening') opening.pause()
  panel(
    'Pausa',
    sandbox
      ? 'MODO DE PRUEBAS'
      : phase === 'scratch'
        ? 'JUST A SCRATCH   /   ' + scratch.name
        : phase === 'lab'
          ? 'LAB FEES   /   ' + lab.name
          : phase === 'gear'
            ? 'EQUÍPATE   /   ' + gear.name
            : phase === 'fishing'
              ? 'DÍA DE PESCA  /  ' + fishing.chapters[fishing.index]
              : 'CAPÍTULO 01  /  PRÓLOGO',
    [
      ['Reanudar', resume],
      ...(phase === 'opening'
        ? [
            [
              'Ir a Hamlet',
              () => {
                resume()
                skip()
              },
            ] as Choice,
          ]
        : []),
      ['Controles', help],
      [
        'Reintentar tramo',
        () => {
          clearChanges()
          if (phase === 'scratch') {
            resume()
            scratch.retry()
            return
          }
          if (phase === 'lab') {
            resume()
            lab.retry()
            return
          }
          if (phase === 'gear') {
            resume()
            gear.retry()
            return
          }
          if (phase === 'fishing') {
            resume()
            fishing.retry()
            return
          }
          let p: Phase = ['money', 'grab', 'escape'].includes(phase)
            ? 'shop'
            : phase === 'control' || phase === 'officeDoor'
              ? 'hall'
              : phase === 'gate'
                ? 'cell'
                : phase === 'arrest'
                  ? 'street'
                  : phase
          resume()
          goto(p, true)
        },
      ],
      ['Menú principal', home],
    ],
  )
}
function finish() {
  panel(
    'Prólogo<br><em>completado</em>',
    sandbox
      ? 'FIN DE LA PRUEBA'
      : canSave
        ? 'PROGRESO GUARDADO  /  FIN DE LA SECUENCIA 01'
        : 'FIN DE LA SECUENCIA 01  /  SOLO ESTA SESIÓN',
    [
      ['Día de pesca', chooseFish],
      ['Volver al menú', home],
      ['Repetir', () => openAt('opening', sandbox)],
    ],
  )
}
function toggleSound() {
  mute()
  $('sound').textContent = muted ? '×' : '♫'
  $('sound').blur()
}
function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen?.().catch(() => {})
  $('fs').blur()
}
function press(k: string) {
  if ($('loading').hidden === false) return
  wake()
  if (k === 'm') {
    toggleSound()
    return
  }
  if (k === 'f') {
    fullscreen()
    return
  }
  if (paused) {
    if (k === 'arrowdown' || k === 's') select(menuIndex + 1)
    if (k === 'arrowup' || k === 'w') select(menuIndex - 1)
    if (k === 'enter' || k === ' ') choices[menuIndex]?.click()
    if (k === 'escape' || k === 'p') {
      if (
        phase !== 'menu' &&
        phase !== 'end' &&
        !(phase === 'gear' && gear.finished) &&
        !(phase === 'lab' && lab.finished) &&
        !(phase === 'scratch' && scratch.finished) &&
        !(phase === 'fishing' && fishing.done())
      )
        resume()
      else home()
    }
    return
  }
  if (phase === 'opening' && (k === 'arrowright' || k === 'arrowleft')) {
    opening.seek(k === 'arrowright' ? 10 : -10)
    return
  }
  if (phase === 'lab' && lab.key(k)) return
  if (phase === 'gear' && gear.stage === 'catalogo' && k === 'escape') {
    taps.add('backspace')
    return
  }
  if (k === 'escape' && cut()) {
    skip()
    return
  }
  if (k === 'escape' || k === 'p') {
    pauseGame()
    return
  }
  if (
    (k === 'e' || k === 'enter' || k === ' ') &&
    (lines.length ||
      (phase === 'lab' && lab.cinematic) ||
      (phase === 'scratch' && scratch.cinematic) ||
      (phase === 'gear' && gear.cinematic) ||
      (phase === 'fishing' && fishing.cinematic()))
  ) {
    pendingAdvances++
    return
  }
  held.add(k)
  taps.add(k)
}
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  const k = e.key.toLowerCase()
  if (
    k.startsWith('arrow') ||
    [' ', 'enter', 'escape'].includes(k) ||
    ((k === 'e' || k === 'backspace') && !paused)
  )
    e.preventDefault()
  if (!e.repeat) press(k)
})
window.addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()))
window.addEventListener('blur', () => {
  held.clear()
  taps.clear()
  if (!paused && phase !== 'menu') pauseGame()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !paused && phase !== 'menu') pauseGame()
})
window.addEventListener('contextmenu', (e) => e.preventDefault())
// Los eventos de mouse distinguen botones simultáneos (habilidad + disparo).
window.addEventListener('mousedown', (e) => {
  if (!(e.target instanceof HTMLCanvasElement) || paused) return
  if (
    e.button === 0 &&
    (phase === 'gear' ? gear.stage === 'pelea' : phase === 'fishing' && fishing.camp)
  ) {
    fishing.pointer(e)
    press('fire')
  } else if (e.button === 2) press('mouse')
})
window.addEventListener('mouseup', (e) => {
  if (e.button === 0) held.delete('fire')
  if (e.button === 2) held.delete('mouse')
})
window.addEventListener('auxclick', (e) => {
  if (e.button === 1 && e.target instanceof HTMLCanvasElement) e.preventDefault()
})
window.addEventListener('pointerdown', (e) => {
  if (
    (phase === 'lab' || phase === 'scratch') &&
    !paused &&
    e.button === 0 &&
    e.target instanceof HTMLCanvasElement
  ) {
    fishing.pointer(e)
    if (phase === 'scratch') scratch.click(fishing.mouse.x, fishing.mouse.y)
    else lab.click(fishing.mouse.x, fishing.mouse.y)
    return
  }
  if (e.pointerType === 'mouse') return
  if (
    (phase === 'fishing' || phase === 'gear') &&
    !paused &&
    e.button === 0 &&
    e.target instanceof HTMLCanvasElement
  ) {
    fishing.pointer(e)
    if (phase === 'gear' ? gear.stage === 'pelea' : fishing.camp) press('fire')
  }
  if (e.button === 2) press('mouse')
})
window.addEventListener('pointermove', (e) => {
  if ((phase === 'fishing' || phase === 'gear') && !paused) fishing.pointer(e)
  if (phase === 'lab' && !paused && lab.stage === 'decision' && e.pointerType === 'mouse') {
    fishing.pointer(e)
    lab.hover(fishing.mouse.x, fishing.mouse.y)
  }
})
window.addEventListener('pointerup', (e) => {
  if (e.pointerType !== 'mouse') held.delete(e.button === 0 ? 'fire' : 'mouse')
})
window.addEventListener('pointercancel', () => {
  held.delete('fire')
  held.delete('mouse')
})
$('pause').onclick = pauseGame
$('fs').onclick = fullscreen
$('sound').onclick = toggleSound
$('skip').onclick = skip
$('dialog').onclick = () => {
  if (!paused && lines.length) pendingAdvances++
}
document.querySelectorAll<HTMLButtonElement>('[data-k]').forEach((el) => {
  let k = el.dataset.k!
  el.onpointerdown = (e) => {
    e.preventDefault()
    el.setPointerCapture(e.pointerId)
    press(k)
  }
  el.onlostpointercapture = () => held.delete(k)
})
class Prologue extends Phaser.Scene {
  private buffer!: Phaser.Textures.CanvasTexture
  private retryFrame = false
  create() {
    this.buffer = this.textures.createCanvas('frame', 640, 360)!
    ctx = this.buffer.context
    art.ctx(ctx)
    this.add.image(0, 0, 'frame').setOrigin(0).setDisplaySize(640, 360)
    home()
    show('loading', false)
  }
  update(_: number, delta: number) {
    const dt = Number.isFinite(delta) ? Math.max(0, Math.min(delta / 1000, 0.05)) : 1 / 60
    if (
      this.retryFrame &&
      paused &&
      (phase === 'fishing' || phase === 'gear' || phase === 'lab' || phase === 'scratch')
    )
      return
    try {
      if (phase === 'menu' || phase === 'end') clock += dt
      update(dt)
      if (!paused && !document.hidden && phase !== 'lab' && phase !== 'scratch')
        prologueMix(phase, time, dt, anim === 'aim', startInAlley)
      ambience(paused || document.hidden ? 'menu' : phase, time)
      render()
      this.buffer.refresh()
      this.retryFrame = false
    } catch (error) {
      const mission =
        phase === 'scratch'
          ? scratch
          : phase === 'lab'
            ? lab
            : phase === 'gear'
              ? gear
              : phase === 'fishing'
                ? fishing
                : undefined
      if (!mission || ('finished' in mission ? mission.finished : mission.done())) throw error
      const chapter = 'name' in mission ? mission.name : fishing.chapters[fishing.index]
      // Una excepción sin manejar interrumpe el bucle de Phaser. Descartar el
      // contexto parcial (incluida la pila de recortes) y dibujar de nuevo.
      console.error(phase, chapter, error)
      ctx.canvas.width = 640
      art.ctx(ctx)
      pendingAdvances = 0
      if (!this.retryFrame) {
        this.retryFrame = true
        return
      }
      mission.pause()
      panel('Error de juego', chapter, [
        [
          'Reintentar tramo',
          () => {
            this.retryFrame = false
            mission.retry()
            resume()
          },
        ],
        ['Menú principal', home],
      ])
      const detail = document.createElement('p')
      detail.className = 'help'
      detail.textContent = String(error).slice(0, 160)
      $('options').append(detail)
    } finally {
      taps.clear()
    }
  }
}
Promise.all([art.load(), document.fonts.load('20px Title'), document.fonts.load('12px Space')])
  .then(() => {
    new Phaser.Game({
      type: Phaser.CANVAS,
      parent: 'game',
      width: 640,
      height: 360,
      scene: Prologue,
      pixelArt: true,
      roundPixels: true,
      backgroundColor: '#150d21',
      audio: { noAudio: true },
      banner: false,
    })
  })
  .catch((e) => {
    $('loading').textContent = 'Error de carga. Vuelve a abrir JUGAR.html.'
    console.error(e)
  })

import {
  Pipework, names as pipeNames, progress as pipeProgress,
  summary as pipeSummary, type Point as PipePoint,
} from './pipework/mision'
import {radioKey,radioStep,stopRadio} from './radio'
import {
  Unwanted, names as unwantedNames, progress as unwantedProgress,
  refreshSave as refreshUnwanted, type Point as UnwantedPoint,
} from './unwanted/mision'

import { bag } from './botin'
import { LOST, DYE } from './ruta'
import * as saves from './partidas'
import * as ui from './menu'
import type { Choice } from './menu'
import { menuMusic, syncMenuMusic } from './musicaMenu'
import { cover, titles, type Chapter } from './portadas'
import {
  Scratch,
  names as scratchNames,
  progress as scratchProgress,
  paintIndex,
  refreshSave as refreshScratch,
  type Point as ScratchPoint,
} from './scratch/mision'
import { itemChange, clearChanges, drawChanges, tickChanges } from './objetos'
import { struggleStep, struggleLimit } from './forcejeo'
import { prologueMix, silence } from './sonidoPrologo'
import {
  LabFees,
  refreshSave as refreshLab,
  names as labNames,
  progress as labProgress,
  type Checkpoint as LabPoint,
} from './lab/mision'
import {
  Gear,
  refreshSave as refreshGear,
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
import { ambience, fx, wake, mute, muted, musicMuted, toggleMusic } from './audio'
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

// Compatibilidad con páginas de entrada anteriores.
const gameRoot = document.getElementById('game') ?? document.body
for (const [id, tag, content] of [
  ['pause', 'button', 'Ⅱ'],
  ['skip', 'div', 'ESC · OMITIR'],
  ['dialog', 'div', '<img id="portrait" alt="" /><div><b id="who"></b><p id="line"></p></div><small>↵</small>'],
] as const) {
  if (document.getElementById(id)) continue
  const element = document.createElement(tag)
  element.id = id
  element.hidden = true
  element.innerHTML = content
  gameRoot.append(element)
}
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
  | 'unwanted'
  | 'pipework'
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
  crossword?: boolean
  friend: boolean
  cash: boolean
  done: boolean
  roof?: number
  arrestAt?: number
  inShop?: boolean
}
const initial = (): Save => ({ checkpoint: 'opening', friend: false, cash: false, done: false })
function read(): Save | null {
  try {
    let s = JSON.parse(saves.checkpoint('prologo') || 'null')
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
  sandbox = false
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
  choosingWord = false,
  word = 0,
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
  startInAlley = false
let unwanted: Unwanted
let pipework: Pipework
let scratch: Scratch
let lab: LabFees
let gear: Gear
let stamina = 1
let ctx: CanvasRenderingContext2D
const cut = () =>
  (phase === 'pipework' && pipework.cinematic) ||
  (phase === 'unwanted' && unwanted.cinematic) ||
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
  saves.write('prologo', JSON.stringify(save))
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
    p === 'unwanted' ||
    p === 'pipework' ||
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
  if (phase === 'unwanted' && unwanted) unwanted.pause()
  if (phase === 'pipework' && pipework) pipework.pause()
  if (phase === 'scratch' && scratch) scratch.pause()
  if (phase === 'lab' && lab) lab.pause()
  if (phase === 'gear' && gear) gear.pause()
  if (phase === 'opening') opening.stop()
  if (phase === 'fishing' && p !== 'fishing') fishing.stop()
  $('game').classList.toggle('cinema', p === 'opening')
  menuMusic(p === 'menu' ? 'inicio' : null)
  choosingWord = false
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
  if (p === 'street' || p === 'shop') {
    delete progress.arrestAt
    delete progress.inShop
  }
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
      burst = x>=DYE ? 2 : -1
      copX = startInAlley || (x>=LOST && x<DYE) ? -1 : x - 195
      jump = jumpBuffer = fail = pressure = grace = landing = 0
      break
    case 'arrest':
      if (progress.inShop) {
        record('arrest')
        break
      }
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
      // El enlace siempre arranca en el primer plano. Solo «Continuar» salta escenas.
      blendTo(() => fishAt(0, sandbox, true))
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
  if (phase === 'pipework') {
    pendingAdvances = 0
    pipework.skip()
    return
  }
  if (phase === 'unwanted') {
    pendingAdvances = 0
    unwanted.skip()
    return
  }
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
  const driving = phase==='pipework' ? pipework.driving : phase==='fishing' ? fishing.radioAvailable() :
    phase==='scratch' ? scratch.stage==='entrar' || (scratch.stage==='ruta' && !scratch.route?.wrecked) :
    phase==='unwanted' && !unwanted.failure && (unwanted.stage==='aparcar' || !!unwanted.route && !unwanted.route.wrecked)
  radioStep(dt,driving)
  tickChanges(dt)
  const battle =
    phase === 'fishing'
      ? fishing.camp
      : phase === 'gear' && gear.stage === 'pelea'
        ? gear.fight
        : undefined
  if (battle && !('wheel' in battle && (battle.wheel || down('q')))) {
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
  if (phase === 'pipework') {
    const prev = pipework.stage
    pipework.step(dt, down, tap, pipework.cinematic && takeAdvance())
    if (prev !== pipework.stage) pendingAdvances = 0
    show('skip', pipework.cinematic)
    show('pause')
    show('touch', !pipework.finished && !pipework.cinematic)
    if (pipework.finished)
      panel('Pipework completada',
        pipework.test ? 'PRUEBA   /   SIN GUARDAR' : pipeSummary(),
        [['Volver al menú', home], ['Repetir misión', () => pipeAt(true, 'inicio')]])
    return
  }
  if (phase === 'unwanted') {
    const prev = unwanted.stage
    unwanted.step(dt, down, tap, unwanted.cinematic && takeAdvance(), fishing.mouse)
    const canvas = document.querySelector('canvas')
    const cursor = unwanted.combat ? 'none' : ''
    if (canvas && canvas.style.cursor !== cursor) canvas.style.cursor = cursor
    if (prev !== unwanted.stage) pendingAdvances = 0
    show('skip', unwanted.cinematic)
    show('pause')
    show('touch', !unwanted.finished && !unwanted.cinematic && !unwanted.menu)
    if (unwanted.finished) {
      const savedStage = pipeProgress()
      const test = unwanted.test || (!!savedStage && savedStage !== 'inicio')
      blendTo(() => pipeAt(test, 'inicio', unwanted.save.outfit))
    }
    return
  }
  if (phase === 'scratch') {
    const prev = scratch.stage
    scratch.step(dt, down, tap, scratch.cinematic && takeAdvance())
    if (prev !== scratch.stage) pendingAdvances = 0
    show('skip', scratch.cinematic)
    show('pause', true)
    show('touch', !scratch.finished && !scratch.cinematic && !scratch.menu)
    if (scratch.finished) {
      const test = scratch.test || (!!unwantedProgress() && unwantedProgress() !== 'inicio')
      blendTo(() => unwantedAt(test, 'inicio'))
    }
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
    const answering=gear.ringing
    gear.step(dt, down, tap, fishing.mouse, gear.cinematic && takeAdvance())
    if(answering && !gear.ringing)pendingAdvances=0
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
        gear.test ? 'FIN DE LA PRUEBA' : (gear.rifle?'FUSIL C-20':'MORELAND 850')+'   /   SALDO $' + gear.save.cash,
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
          ['Seguir con Equípate', () => gearAt(true, 'inicio')],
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
            : 'W, A, S, D o flechas  ·  Moverse      E  ·  Interactuar',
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
      if (choosingWord) {
        if (tap('arrowleft','arrowright','a','d')) {
          word = 1-word
          fx('ui')
        }
        if (action() || tap(' ')) {
          choosingWord = false
          const correct = word === 1
          if (correct) {
            progress.crossword = true
            record('hall')
            fx('paper')
          }
          say(correct ? [
            ['Lucía', 'Libre.', 'p1_1'],
            ['Reclusa', 'Eso es. A ver si hoy te toca a ti.', 'p19_0'],
            ['Lucía', 'Guárdame el periódico. Te lo cuento a la vuelta.', 'p1_1'],
          ] : [
            ['Lucía', '¿Suelta?', 'p1_1'],
            ['Reclusa', 'Me sobra una letra. Voy a seguir pensando.', 'p19_0'],
          ], () => {})
        }
        break
      }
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
      const puzzle = !progress.crossword && Math.hypot(x-330,y-236)<84
      if (puzzle && action()) {
        moving = false
        anim = 'idle'
        dir = 2
        word = 0
        fx('paper')
        say([['Reclusa', 'Oye, Caminos. Cinco letras. ¿Cómo sales de aquí cuando cumples tu condena?', 'p19_0']], () => {
          choosingWord = true
          show('touch')
        })
        break
      }
      const end = guard > 1138 && x > 1077
      objective(
        'Hamlet  /  Zona común',
        end ? 'Entra a la oficina de orientación.' : 'Sigue al oficial Wilson.',
        puzzle ? 'E  ·  Ayudar con el crucigrama (opcional)' : end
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
      if (time >= 0.62 && time - dt < 0.62) fx('cloth')
      if (time >= 2.25 && time - dt < 2.25) fx('door')
      if (time >= scenes.ENTRY_TIME) skip()
      break
    case 'cafe': {
      move(dt, 50, 589, 265, 319)
      const door = x > 520 && y < 310
      const puzzle = !progress.crossword && Math.hypot(x-345,y-253)<71
      if(puzzle && action()){
        anim='idle'
        dir=2
        fx('paper')
        say([
          ['Cliente','¿Me ayudas? Cinco letras. «Deja huella en el papel».','andrew'],
          ['Lucía','¿Tinta?','gray'],
          ['Cliente','¡Encaja! Gracias, muchacha.','andrew'],
        ],()=>{ progress.crossword=true;record('cafe') })
        break
      }
      objective(
        `Recuerdo  /  ${art.cafeName}`,
        'Sal del café y busca el auto.',
        puzzle ? 'E  ·  Ayudar con el crucigrama (opcional)' : door ? 'E  ·  Salir' : x > 520 ? 'Acércate a la puerta   ↑' : 'Dirígete a la salida   →',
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
      if (time >= trunk.pistolGrip && time - dt < trunk.pistolGrip) itemChange('Nipper 380')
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
      if (time >= 0.48 && time-dt < 0.48) fx('slide')
      if (time >= 0.65 && time - dt < 0.65) itemChange('Bolsa de billetes marcados')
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
        progress.inShop = true
        fx('radio', -0.6)
        goto('arrest')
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
      if (progress.inShop) {
        if (time >= 0.36 && time - dt < 0.36) fx('bell', -0.7)
        if (time >= 1.74 && time - dt < 1.74) {
          fx('metal')
          itemChange('Nipper 380', -1)
        }
      } else {
        if (time >= scenes.SHOCK && time - dt < scenes.SHOCK) fx('shock')
        if (time >= 1.74 && time - dt < 1.74) fx('land')
      }
      if (time > 3.05 && time - dt <= 3.05) {
        fx('cuffs')
        if (progress.cash && x<DYE) itemChange('Bolsa de billetes marcados', -1)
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
let burst = -1
function runRoute(dt: number) {
  if(burst>=0) {
    burst+=dt
    if(burst<0.88){
      anim='panic'
      objective('Mercado del Sol','¡Los billetes estaban marcados!', 'La tinta te delata. ¡Corre!')
      return
    }
  }
  if (startInAlley && time < scenes.RUN) {
    if (time >= scenes.DROP && time - dt < scenes.DROP) {
      fx('duct')
      itemChange('Nipper 380', -1)
    }
    return
  }
  if (copX < 0 && checkpoint < LOST && time >= scenes.RELEASE + 2) {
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
      copX = x >= LOST && x < DYE ? -1 : x - 195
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
      if(x===LOST){copX=-1;pressure=0;fx('door')}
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
  if (x >= DYE && burst < 0 && !jump) {
    burst=0
    anim='panic'
    fx('hit')
    fx('splash')
    itemChange('Bolsa de billetes marcados',-1)
    safePoint(DYE)
  }
  if(burst>=0 && burst<1.25){
    objective('Mercado del Sol','¡Los billetes estaban marcados!', 'La tinta te delata. ¡Corre!')
    return
  }
  if(burst>=1.25 && copX<0) { copX=x-215; fx('radio') }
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
    x >= DYE ? '¡Te vieron! Corre hacia la avenida.' :
    x >= LOST ? 'Perdiste al policía. Cruza el mercado.' :
    x >= 3273 ? 'Trepa al mercado para despistarlo.' :
    y > 245 && x < LINKS[0].end
      ? 'Cruza el callejón y trepa.'
      : x < LINKS[2].end
        ? 'Escapa por los tejados.'
        : x < LINKS[4].end
          ? 'Llega a la escalera de emergencia.'
          : 'Corre hacia la avenida.'
  objective(x>=LOST && x<DYE ? 'Mercado del Sol' : 'Policía  /  Búsqueda activa', goal, hint, pressure > 0.02 ? pressure : -1)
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
  if (phase === 'pipework') pipework.draw(ctx)
  if (phase === 'unwanted') unwanted.draw(ctx)
  if (phase === 'scratch') scratch.draw(ctx)
  if (phase === 'lab') lab.draw(ctx)
  if (phase === 'gear') gear.draw(ctx, fishing.mouse)
  if (phase === 'fishing') fishing.draw(ctx)
  if (phase === 'opening') opening.draw(ctx)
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
    const talking = lines.length > 0 || choosingWord
    if (talking) {
      ctx.translate(320,157)
      ctx.scale(1.85,1.85)
      ctx.translate(-334,-216)
    } else ctx.translate(-Math.floor(clamp(x - 245, 0, 640)), 0)
    art.hall(t, waited, 0, !!progress.crossword)
    if (!talking && !progress.crossword) prison.pencilMarker(t)
    if (!talking) art.actor(
      'hamWilson',
      guard,
      272,
      moving ? 'walk' : guard - x >= 146 ? 'look' : waited ? 'idle' : 'point',
      moving || guard >= 1138 ? 3 : 1,
      t * 7,
    )
    if (!talking) diamond(guard > 1138 ? 1170 : guard, guard > 1138 ? 134 : 166)
    if (talking) art.actor('p1_1', 369, 272, lines[0]?.[0]==='Lucía'?'talk':'listen', 1, frame)
    else art.actor('p1_1', x, y, anim, dir, frame)
    ctx.restore()
    if (choosingWord) prison.crossword(ctx, word)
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
    art.actor('andrew',345,251,lines[0]?.[0]==='Cliente'?'talk':'idle',1,t*3,1.01)
    art.box(320,204,23,17,'#fbdeb2')
    for(let i=0;i<35;i++)art.box(322+i%7*3,206+Math.floor(i/7)*3,2,2,i%6===0?'#312543':'#ae977d')
    if(!progress.crossword && !lines.length) {
      art.box(337,140,17,17,'#241734')
      art.label('?',345,153,14,'#62f8d0',true)
    }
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
    bag(ctx,x-cam,y,dir,t)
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
      1, burst>=0,
    )
    bag(ctx,x-cam,y,dir,t,burst,fail>0?1-fail:0)
    if (landing > 0) art.dust(x - cam, y, 1 - landing / 0.23)

    art.routeMeter(x, copX, pressure)
  }
  if (phase === 'arrest') {
    scenes.custody(ctx, t, s, x, copX, progress.inShop)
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
function freeze() {
  stopRadio()
  const canvas = document.querySelector('canvas')
  if (canvas) canvas.style.cursor = ''
  paused = true
  held.clear()
  taps.clear()
  pendingAdvances = 0
}
function panel(title: string, tag: string, items: Choice[]) {
  freeze()
  ui.dialog({
    title: title.replace(/<br>/g, ' ').replace(/<\/?em>/g, ''),
    summary: tag, actions: items,
  }, home)
}
function openAt(p: Phase, test: boolean = false, resume = false) {
  clearChanges()
  sandbox = test
  progress = resume && save ? { ...save } : initial()
  if (test && p === 'arrest') progress.arrestAt = END
  if (test && (p === 'money' || p === 'grab')) {
    x = 212
    y = 284
    dir = 2
  }
  if (!resume) progress.cash = ['escape', 'street', 'arrest', 'return', 'end'].includes(p)
  paused = false
  show('menu', false)
  goto(p)
  show('pause')
}
function fishAt(n: number, test = false, preserve = false) {
  openAt('fishing', test)
  fishing.start(n, test, preserve)
}
function gearAt(test = false, at?: keyof typeof gearNames,both=false) {
  openAt('gear', test)
  gear = new Gear(test, at,both)
}
function labAt(test = false, at?: LabPoint, cash = gearProgress() === 'fin' ? gearBalance() : 197) {
  openAt('lab', test)
  lab = new LabFees(test, cash, at)
}
function pipeAt(test = false, at?: PipePoint, outfit?: number) {
  openAt('pipework', test)
  pipework = new Pipework(test, at, outfit)
}
function unwantedAt(test = false, at?: UnwantedPoint) {
  openAt('unwanted', test)
  unwanted = new Unwanted(test, at)
}
function scratchAt(test = false, at?: ScratchPoint) {
  openAt('scratch', test)
  scratch = new Scratch(test, at)
}
const prologueNames: Partial<Record<Phase, string>> = {
  opening: 'Jason y Lucía', rositas: 'Rosita’s', intro: 'Hamlet', cell: 'Celda',
  hall: 'Zona común', office: 'Entrevista', flash: 'Café y avenida', cafe: 'Rosita’s Cuban Cafe',
  trunk: 'El maletero', walkshop: 'Camino a Payday Loan', arrival: 'Payday Loan',
  shop: 'El atraco', money: 'El dinero', grab: 'Forcejeo', escape: 'La salida',
  street: 'Persecución', arrest: 'Arresto y Tommy', return: 'Regreso a Hamlet',
}
function currentChapter(): Chapter {
  return phase === 'fishing' || phase === 'lab' || phase === 'gear' || phase === 'unwanted' || phase === 'pipework' || phase === 'scratch'
    ? phase : 'prologo'
}
function checkpointLabel() {
  switch (saves.active()) {
    case 'pipework': return pipeNames[pipeProgress() ?? 'inicio']
    case 'unwanted': return unwantedNames[unwantedProgress() ?? 'inicio']
    case 'scratch': return scratchNames[scratchProgress() ?? 'inicio']
    case 'lab': return labNames[labProgress() ?? 'ruta']
    case 'gear': return gearNames[gearProgress()]
    case 'fishing': return fishing.chapters[Math.max(0, fishing.saved())]
    default: return prologueNames[save?.checkpoint ?? 'opening'] ?? 'Hamlet'
  }
}
function continueGame() {
  switch (saves.active()) {
    case 'pipework':
      if (pipeProgress() === 'fin') {
        ui.page({ title: 'Pipework completada', summary: pipeSummary(), actions: [
          ['Repetir misión en pruebas', () => pipeAt(true, 'inicio')],
          ['Cargar partida', () => slots(false)],
          ['Volver', ui.closePage],
        ] })
        return
      }
      return pipeAt()
    case 'unwanted': return unwantedProgress() === 'fin' ? pipeAt() : unwantedAt()
    case 'scratch': return scratchProgress() === 'fin' ? unwantedAt() : scratchAt()
    case 'lab': return labProgress() === 'fin' ? scratchAt() : labAt()
    case 'gear': return gearProgress() === 'fin' ? labAt() : gearAt()
    case 'fishing':
      return fishing.saved() === fishing.chapters.length - 1
        ? gearAt() : fishAt(Math.max(0, fishing.saved()))
    default:
      if (save?.done || save?.checkpoint === 'end') return fishAt(Math.max(0, fishing.saved()))
      return openAt(save?.checkpoint ?? 'opening', false, !!save)
  }
}
function confirmAction(title: string, summary: string, action: () => void, back = ui.closePage) {
  ui.page({ title, summary, actions: [['Cancelar', back], ['Confirmar', action]], back })
}
function errorPage(back: () => void) {
  ui.page({ title: 'Guardado no disponible', summary: 'Revisa el espacio y los permisos de almacenamiento del navegador.',
    actions: [['Volver', back]], back })
}
function replaceGame(n?: number) {
  const data = n === undefined ? undefined : saves.slot(n)
  if ((n !== undefined && !data) || !saves.restore(data)) return errorPage(ui.closePage)
  save = read()
  fishing.refreshSave()
  refreshGear()
  refreshLab()
  refreshScratch()
  refreshUnwanted()
  if (data) continueGame()
  else openAt('opening')
}
function newGame() {
  if (!saves.active()) return replaceGame()
  confirmAction('Nuevo juego', 'Se reemplazará el autoguardado. Las partidas manuales se conservarán.', () => replaceGame())
}
function slots(writing: boolean, notice = '') {
  const back = phase === 'menu' ? ui.closePage : gameSaves
  const items = [1, 2, 3].map((n): Choice => {
    const data = saves.slot(n)
    const label = data ? data.name : 'Vacío'
    const cancel = () => slots(writing)
    const commit = () => {
      if (!writing) return replaceGame(n)
      const chapter = saves.active()
      if (!chapter || !saves.store(n, titles[chapter] + ' · ' + checkpointLabel())) return errorPage(cancel)
      slots(true, 'Partida guardada en el espacio ' + n + '.')
    }
    return [label, () => {
      if (!data && writing) return commit()
      confirmAction((writing ? 'Sobrescribir' : 'Cargar') + ' partida',
        (writing ? 'Se reemplazará el espacio ' + n : 'Se reemplazará el autoguardado') + '. ' + label, commit, cancel)
    }, '0' + n + (data ? '  ·  ' + data.date : ''), !writing && !data]
  })
  ui.page({ title: writing ? 'Guardar partida' : 'Cargar partida', actions: [...items, ['Volver', back]],
    summary: notice || (writing ? 'Se guarda el último punto de control.' : 'Selecciona una partida manual.'), back })
}
function gameSaves() {
  const id = saves.active()
  const status = id ? titles[id] + ' · ' + checkpointLabel() : 'Sin partida guardada'
  ui.page({ title: 'Juego',
    summary: sandbox ? 'Las pruebas no modifican tus guardados.' : saves.temporary
      ? 'El autoguardado solo está disponible durante esta sesión.' : 'Autoguardado · ' + status,
    actions: [
      ['Guardar partida', () => slots(true), '', sandbox || !id],
      ['Cargar partida', () => slots(false)],
      ['Volver', ui.closePage],
    ] })
}
function tests() {
  const ids = Object.keys(titles) as Chapter[]
  ui.page({ title: 'Menú de pruebas', summary: 'Elige una misión. Tu partida se conserva.',
    actions: [...ids.map((id, i): Choice => [titles[id], () => parts(id), '0' + (i + 1)]),
      ['Volver', ui.closePage]] })
}
function parts(id: Chapter) {
  function rows<T extends string>(names: Record<T, string>, start: (at: T) => void): Choice[] {
    return (Object.keys(names) as T[]).filter(k => k !== 'fin').map(k => [names[k], () => start(k)])
  }
  let steps: Choice[]
  switch (id) {
    case 'fishing':
      steps = fishing.chapters.slice(0, -1).map((name, i) => [name, () => fishAt(i, true)])
      break
    case 'gear': steps = rows(gearNames, at => gearAt(true, at)); steps.push(['Práctica con ambas armas largas',()=>gearAt(true,'pelea',true)]); break
    case 'lab': steps = rows(labNames, at => labAt(true, at)); break
    case 'pipework': steps = rows(pipeNames, at => pipeAt(true, at)); break
    case 'unwanted': steps = rows(unwantedNames, at => unwantedAt(true, at)); break
    case 'scratch': steps = rows(scratchNames, at => scratchAt(true, at)); break
    default:
      steps = (Object.keys(prologueNames) as Phase[]).map(at => [prologueNames[at]!, () => openAt(at, true)])
  }
  steps.forEach((row, i) => { row[2] = i === 0 ? 'Inicio' : String(i + 1).padStart(2, '0') })
  ui.page({ title: titles[id], summary: 'Pruebas · Elige un tramo',
    actions: [...steps, ['Volver', tests]], back: tests })
}
function help() {
  const detail = {
    prologo: 'En la zona común, pulsa E junto a la reclusa para ayudarla con el crucigrama opcional. En Payday Loan, mantén E para intimidar y suéltala antes de recoger el dinero. Pulsa E varias veces para liberarte.',
    fishing: 'Recoge los tres paquetes en la lancha. En el campamento, busca cobertura, libera a Donnie y acompáñalo al muelle. En vuelo, atraviesa los aros.',
    gear: 'Ve a la armería, habla con Andrew y elige un arma larga. Busca cobertura en el estacionamiento y vuelve a la moto. Pulsa E para contestar a Donnie.',
    lab: 'Cobra el alquiler en Moonstone, revisa la trastienda y lleva la bolsa al depósito de Brian.',
    pipework: 'Sigue a Mandy. Puedes escucharla o interrumpirla con E. Busca el desatascador en el baño. Pulsa E varias veces en el fregadero y mantén E para girar la llave. Al salir, puedes recoger el puro o ir directo a la camioneta.',
    unwanted: 'Evita los conos y usa E en cada marca. Si te detectan, apunta con el mouse y dispara con clic. Alinea los dos discos con A/D y las flechas. En la fuga, toma las salidas indicadas hasta perder las estrellas. Repinta el Phoenix y entrégalo a Brian.',
    scratch: 'Lleva la Ganado al taller. Habla con Joey, alinea la camioneta y elige cómo repararla y pintarla.',
  }
  ui.page({ title: 'Ayuda', summary: titles[currentChapter()],
    info: detail[currentChapter()] + '\n\nReintentar vuelve al último punto de control. Reiniciar vuelve al comienzo de la misión.' +
      (sandbox ? '\nEstás en una prueba. El progreso no se guarda.' : '\nEn Juego puedes guardar una copia del punto de control.'),
    actions: [['Volver', ui.closePage]] })
}
function controls() {
  const back = () => settings(3)
  ui.page({ title: 'Controles', summary: 'Teclado y mouse', back,
    info: [
      'W, A, S, D o flechas   ·   Moverse      Mayús   ·   Correr',
      'E   ·   Interactuar, comprar o avanzar el diálogo',
      'Espacio   ·   Saltar, trepar o esquivar',
      'Forcejeo   ·   Pulsar E o espacio repetidamente',
      'Mouse   ·   Apuntar      Clic   ·   Disparar o golpear',
      'Tienda   ·   Mantener E o clic derecho para apuntar',
      'Mantén Q   ·   Rueda de armas      R   ·   Recargar',

      'Clic derecho   ·   Bloqueo o cámara lenta con arma',
      'A / D   ·   Girar      W / S   ·   Velocidad o altura',
      'R, rueda o 1-3   ·   Emisora      T   ·   Apagar o encender la radio',
      'P   ·   Pausa      Esc   ·   Omitir, pausar o volver',
      'Apertura   ·   ← / → para desplazarse 10 segundos',
      'F   ·   Pantalla completa      M   ·   Sonido general',
    ].join('\n'), actions: [['Volver', back]] })
}
function settings(index = 0, notice = '') {
  const full = !!document.fullscreenElement
  ui.page({ title: 'Configuración', summary: notice, selected: index,
    actions: [
      ['Pantalla completa', fullscreen, full ? 'Activada' : 'Desactivada'],
      ['Música', () => { toggleMusic(); syncMenuMusic(); settings(1) }, musicMuted ? 'Desactivada' : 'Activada'],
      ['Sonido general', () => { toggleSound() }, muted ? 'Desactivado' : 'Activado'],
      ['Controles', controls],
      ['Volver', ui.closePage],
    ] })
}
let landscape: Chapter = 'prologo', coverPaint = -1, menuTime = 0, nextFrame = 0
function home() {
  goto('menu')
  sandbox = false
  freeze()
  const id = saves.active()
  landscape = id ?? 'prologo'
  coverPaint = paintIndex()
  menuTime = 0
  nextFrame = 1 / 30
  cover(ctx, landscape, coverPaint, menuTime)
  ui.showMenu([
    ['Nuevo juego', newGame, '', false, 'new'],
    ['Continuar', continueGame, '', !id, 'continue'],
    ['Configuración', () => settings(), '', false, 'settings'],
    ['Menú de pruebas', tests, '', false, 'tests'],
  ], undefined, id ? 1 : 0)
}
function resume() {
  menuMusic(null)
  if (phase === 'fishing') fishing.resume()
  if(phase==='gear' && gear.ringing) fx('ring')
  held.clear()
  taps.clear()
  paused = false
  if (phase === 'opening') {
    opening.resume()
    revealCinemaControls()
  }
  show('menu', false)
  show('pause')
}
function retryCheckpoint() {
  clearChanges()
  resume()
  if (phase === 'pipework') return pipework.retry()
  if (phase === 'unwanted') return unwanted.retry()
  if (phase === 'scratch') return scratch.retry()
  if (phase === 'lab') return lab.retry()
  if (phase === 'gear') return gear.retry()
  if (phase === 'fishing') return fishing.retry()
  const point: Partial<Record<Phase, Phase>> = {
    money: 'shop', grab: 'shop', escape: 'shop', control: 'hall', officeDoor: 'hall', gate: 'cell',
  }
  goto(point[phase] ?? phase, true)
}
function restartMission() {
  switch (phase) {
    case 'pipework': return pipeAt(sandbox, 'inicio', pipework.save.outfit)
    case 'unwanted': return unwantedAt(sandbox, 'inicio')
    case 'scratch': return scratchAt(sandbox, 'inicio')
    case 'lab': return labAt(sandbox, 'ruta')
    case 'gear': return gearAt(sandbox, 'inicio')
    case 'fishing': return fishAt(0, sandbox)
    default: return openAt('opening', sandbox)
  }
}
function pauseGame() {
  stopRadio()
  if (paused || phase === 'menu') return
  silence()
  if (phase === 'pipework') pipework.pause()
  if (phase === 'unwanted') unwanted.pause()
  if (phase === 'scratch') scratch.pause()
  if (phase === 'lab') lab.pause()
  if (phase === 'gear') gear.pause()
  if (phase === 'fishing') fishing.pause()
  $('game').classList.remove('hide-cinema-tools')
  if (phase === 'opening') opening.pause()
  freeze()
  menuMusic('pausa')
  const title = titles[currentChapter()]
  ui.showMenu([
    ['Reanudar', resume, '', false, 'play'],
    ['Juego', gameSaves, '', false, 'game'],
    ['Ayuda', help, '', false, 'help'],
    ['Configuraciones', () => settings(), '', false, 'settings'],
    ['Menú principal', home, '', false, 'home'],
  ], {
    title,
    actions: [
      ['Reintentar punto de control', retryCheckpoint],
      ['Reiniciar misión', () => confirmAction('Reiniciar misión',
        'Volverás al inicio de ' + title + (sandbox ? '. La partida guardada se conserva.' : '. El punto de control se reemplazará.'), restartMission)],
    ],
    back: resume,
  })
}
function atSettings() {
  return paused && $('heading').textContent === 'Configuración'
}
function toggleSound() {
  mute()
  syncMenuMusic()
  if (atSettings()) settings(2)
}
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    if (atSettings()) settings(0, 'El navegador no permite activar la pantalla completa.')
  }
}
document.addEventListener('fullscreenchange', () => {
  if (atSettings()) settings(0)
})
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
    ui.navigate(k)
    return
  }
  if (choosingWord && k === 'escape') {
    choosingWord = false
    return
  }
  if (radioKey(k)) return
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
      (phase === 'pipework' && pipework.cinematic) ||
      (phase === 'unwanted' && unwanted.cinematic) ||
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
  if (paused && (k === 'enter' || k === ' ') &&
      (e.target === $('back') || e.target === $('accept'))) return
  if (
    k.startsWith('arrow') ||
    [' ', 'enter', 'escape'].includes(k) ||
    k === 'e' || k === 'backspace'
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
    ((phase === 'gear' && gear.stage === 'pelea') ||
      (phase === 'unwanted' && unwanted.combat) ||
      (phase === 'fishing' && fishing.camp))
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
  if(!paused && e.button===0 && e.target instanceof HTMLCanvasElement){
    if (phase === 'pipework') {
      if (pipework.cinematic) press('e')
      else {
        e.target.setPointerCapture(e.pointerId)
        press('pipeClick')
      }
      return
    }
    if (choosingWord) {
      fishing.pointer(e)
      const {x,y}=fishing.mouse
      if (y>=273 && y<=311 && x>=168 && x<=472) {
        word=x>=320?1:0
        press('e')
      }
      return
    }
    if (phase==='gear' && gear.ringing) {
      fishing.pointer(e)
      const {x, y} = fishing.mouse
      if(y>=310 || (x>=450 && y>=230 && y<=302))press('e')
      return
    }
  }
  if (
    (phase === 'lab' || phase === 'scratch' || phase === 'unwanted') &&
    !paused &&
    e.button === 0 &&
    e.target instanceof HTMLCanvasElement
  ) {
    fishing.pointer(e)
    if (phase === 'unwanted' && unwanted.combat) {
      if (e.pointerType !== 'mouse') press('fire')
    } else if (phase === 'unwanted') unwanted.click(fishing.mouse.x, fishing.mouse.y)
    else if (phase === 'scratch') scratch.click(fishing.mouse.x, fishing.mouse.y)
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
  if (!paused) fishing.pointer(e)
  if (phase === 'lab' && !paused && lab.stage === 'decision' && e.pointerType === 'mouse') {
    fishing.pointer(e)
    lab.hover(fishing.mouse.x, fishing.mouse.y)
  }
})
window.addEventListener('pointerup', (e) => {
  held.delete('pipeClick')
  if (e.pointerType !== 'mouse') held.delete(e.button === 0 ? 'fire' : 'mouse')
})
window.addEventListener('pointercancel', () => {
  held.delete('pipeClick')
  held.delete('fire')
  held.delete('mouse')
})
// Los controles HTML pueden no estar presentes en una página antigua.
const pauseButton = document.getElementById('pause')
const skipButton = document.getElementById('skip')
const dialogPanel = document.getElementById('dialog')
if (pauseButton) pauseButton.onclick = pauseGame
if (skipButton) skipButton.onclick = skip
if (dialogPanel) dialogPanel.onclick = () => {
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
      (phase === 'fishing' || phase === 'gear' || phase === 'lab' || phase === 'scratch' || phase === 'unwanted' || phase === 'pipework')
    )
      return
    try {
      if (phase === 'menu' || phase === 'end') clock += dt
      update(dt)
      if (!paused && !document.hidden && phase !== 'lab' && phase !== 'scratch' && phase !== 'unwanted' && phase !== 'pipework')
        prologueMix(phase, time, dt, anim === 'aim', startInAlley)
      const sirens = phase === 'unwanted' && unwanted.wanted
      ambience(paused || document.hidden ? 'menu' : sirens ? 'street' : phase, time)
      // La pausa conserva el último fotograma completo, incluso al abrir submenús.
      if (phase === 'menu' && !document.hidden) {
        menuTime += dt
        if (menuTime >= nextFrame) {
          cover(ctx, landscape, coverPaint, menuTime)
          nextFrame = (Math.floor(menuTime * 30) + 1) / 30
        }
      } else if (!paused) {
        render()
      }
      this.buffer.refresh()
      this.retryFrame = false
    } catch (error) {
      const mission =
        phase === 'pipework' ? pipework : phase === 'unwanted' ? unwanted : phase === 'scratch'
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
      $('info').append(detail)
    } finally {
      taps.clear()
    }
  }
}
// Las fuentes pueden fallar o quedar pendientes en el servidor de desarrollo.
const fontsReady = Promise.race([
  Promise.allSettled([document.fonts.load('20px Title'), document.fonts.load('12px Space')]),
  new Promise<void>((resolve) => window.setTimeout(resolve, 5000)),
])
Promise.all([art.load(), fontsReady])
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
    $('loading').textContent = 'Error de carga. Recarga la página y revisa la consola del navegador.'
    console.error(e)
  })

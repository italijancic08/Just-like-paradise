import Phaser from 'phaser'
import './style.css'
import * as art from './arte'
import { fx, wake, mute, muted } from './audio'
import interview from './art/entrevista.json'
import { GROUND, END, WORLD, LINKS, GAPS, groundAt, pointAlong, officerAt, type Link } from './ruta'

const $ = (id: string) => document.getElementById(id)!
const show = (id: string, visible = true) => ($(id).hidden = !visible)
const held = new Set<string>(),
  taps = new Set<string>()
const down = (...ks: string[]) => ks.some((k) => held.has(k))
const tap = (...ks: string[]) => ks.some((k) => taps.has(k))
const action = () => tap('e', 'enter')
const clamp = Phaser.Math.Clamp
type Phase =
  | 'menu'
  | 'intro'
  | 'cell'
  | 'gate'
  | 'hall'
  | 'office'
  | 'flash'
  | 'cafe'
  | 'walkshop'
  | 'shop'
  | 'money'
  | 'grab'
  | 'escape'
  | 'street'
  | 'arrest'
  | 'return'
  | 'end'
type Line = [string, string, string]
type Save = { checkpoint: Phase; friend: boolean; cash: boolean; done: boolean }
const storage = 'paradise.prologo.1'
const initial = (): Save => ({ checkpoint: 'intro', friend: false, cash: false, done: false })
function read(): Save | null {
  try {
    let s = JSON.parse(localStorage.getItem(storage) || 'null')
    return s &&
      [
        'intro',
        'cell',
        'hall',
        'office',
        'cafe',
        'walkshop',
        'shop',
        'street',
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
  fill = 0,
  coin = false
let step = 0,
  jump = 0,
  traverse: { link: Link; elapsed: number; fromX: number } | null = null,
  jumpBuffer = 0,
  copX = -130,
  pressure = 0,
  failReason = '',
  checkpoint = 70,
  fail = 0,
  alarm = 0,
  menuIndex = 0,
  choices: HTMLButtonElement[] = []
let ctx: CanvasRenderingContext2D
const cut = () => ['intro', 'gate', 'flash', 'arrest', 'return'].includes(phase)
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
function goto(p: Phase) {
  phase = p
  time = 0
  step = 0
  fill = 0
  dir = 0
  anim = 'idle'
  lines = []
  held.clear()
  taps.clear()
  show('dialog', false)
  show('hud', false)
  show('touch', false)
  show('skip', false)
  if (p === 'shop') progress.cash = false
  if (['cell', 'hall', 'office', 'cafe', 'walkshop', 'shop', 'street', 'return'].includes(p)) record(p)
  switch (p) {
    case 'intro':
      fx('cut')
      break
    case 'cell':
      x = 326
      y = 276
      dir = 1
      break
    case 'gate':
      fx('door')
      break
    case 'hall':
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
      x = 145
      y = 286
      dir = 3
      break
    case 'shop':
      x = 93
      y = 288
      dir = 3
      coin = false
      break
    case 'money':
      coin = true
      fx('ui')
      break
    case 'grab':
      coin = false
      progress.cash = true
      fx('cut')
      break
    case 'escape':
      x = 228
      y = 282
      dir = 3
      break
    case 'street':
      checkpoint = x = 90
      y = GROUND
      dir = 3
      traverse = null
      copX = -170
      jump = jumpBuffer = fail = alarm = pressure = 0
      fx('siren')
      break
    case 'arrest':
      fx('siren')
      break
    case 'return':
      fx('cut')
      break
    case 'end':
      progress.done = true
      record('end')
      paused = true
      finish()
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
  if (dialogAge < 0.18) return
  lines.shift()
  dialogAge = 0
  fx('ui')
  if (lines.length) display()
  else {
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
    step = fast ? 0.22 : 0.36
  }
}
function skip() {
  if (phase === 'intro') goto('cell')
  else if (phase === 'gate') goto('hall')
  else if (phase === 'flash') goto('cafe')
  else if (phase === 'arrest') goto('return')
  else if (phase === 'return') goto('end')
}
function update(dt: number) {
  if (paused || phase === 'menu') return
  clock += dt
  time += dt
  show('skip', cut())
  show('pause', true)
  if (lines.length) {
    dialogAge += dt
    if (tap('e', 'enter', ' ') || (auto && dialogAge > Math.max(3, lines[0][1].length / 15))) next()
    return
  }
  if (cut() && tap('enter', ' ')) {
    skip()
    return
  }
  switch (phase) {
    case 'intro':
      if (time > 7.7 && time - dt <= 7.7) fx('door')
      if (time >= 11) skip()
      break
    case 'cell': {
      move(dt, 75, 576, 245, 313)
      const near = Math.hypot(x - 201, y - 260) < 79,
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
        say([['Wilson', 'Caminos. La consejera te espera. Sígueme.', 'p13_0']], () => goto('gate'))
      }
      break
    }
    case 'gate':
      if (time > 1.7) skip()
      break
    case 'hall': {
      move(dt, 54, guard - 49, 254, 316)
      const prev = guard
      if (!waited && guard >= 560) {
        stop += dt
        if (stop > 1.4 && x > 463) {
          waited = true
          fx('ui')
        }
      } else if (guard - x < 148) guard = Math.min(1151, guard + dt * 96)
      const end = guard > 1138 && x > 1077
      objective(
        'Hamlet  /  Zona común',
        end ? 'Entra a la oficina de orientación.' : 'Sigue al oficial Wilson.',
        end
          ? 'E  ·  Entrar'
          : stop > 0 && !waited
            ? 'Wilson  ·  Espera. Tengo que avisar al control.'
            : 'Avanza hacia la derecha   →   Mayús  ·  Correr',
      )
      if (end && action()) {
        fx('door')
        goto('office')
      }
      moving = prev !== guard
      break
    }
    case 'flash':
      if (time > 1.75) skip()
      break
    case 'cafe': {
      if (time > 0.65) move(dt, 50, 589, 265, 319)
      const door = x > 520 && y < 310
      objective(
        'Recuerdo  /  Café',
        'Sal del café y continúa por la calle.',
        door ? 'E  ·  Salir' : x > 520 ? 'Acércate a la puerta   ↑' : 'Dirígete a la salida   →',
      )
      if (door && action()) {
        fx('door')
        goto('walkshop')
      }
      break
    }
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
        fx('door')
        goto('shop')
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
      fill = clamp(fill + (aiming ? dt / 1.22 : -dt * 0.48), 0, 1)
      objective(
        'Recuerdo  /  Payday Loan',
        'Intimida al empleado sin disparar.',
        near ? 'Mantén E o el botón derecho para apuntar' : 'Acércate al empleado',
        near ? fill : -1,
      )
      if (fill >= 1) {
        fx('register')
        goto('money')
      }
      break
    }
    case 'money': {
      move(dt, 62, 560, 279, 325)
      const near = Math.abs(x - 212) < 51 && y < 319
      objective(
        'Recuerdo  /  Payday Loan',
        'Recoge el dinero del mostrador.',
        near ? 'E  ·  Recoger' : 'Acércate al fajo de billetes',
      )
      if (near && action() && time > 0.45) {
        fx('register')
        goto('grab')
      }
      break
    }
    case 'grab':
      if (time < 1.35) {
        show('hud', false)
        break
      }
      if (tap('e', ' ')) fill += 0.21
      objective(
        'Forcejeo',
        '¡Libérate del cliente!',
        'Pulsa E o espacio 5 veces  ·  ' + Math.max(0, Math.ceil(7 - time)) + ' s',
        fill,
      )
      if (fill >= 1) {
        fx('door')
        goto('escape')
      } else if (time > 7) {
        time = 1.35
        fill = 0
        fx('cut')
      }
      break
    case 'escape':
      if (time > 0.7) move(dt, 70, 609, 270, 325)
      objective('Recuerdo  /  Payday Loan', 'Huye por la salida lateral.', 'Mayús + →  ·  Correr')
      if (x > 572) {
        fx('door')
        goto('street')
      }
      break
    case 'street':
      runRoute(dt)
      break
    case 'arrest':
      if (time > 5.4) skip()
      break
    case 'return':
      if (time > 1.35)
        say(
          [
            ['Stefanie', 'Y ahora estás aquí. ¿Qué harías distinto?', 'p12_0'],
            ['Lucía', 'Esta vez quiero salir por la puerta.', 'p1_1'],
          ],
          () => goto('end'),
          true,
        )
      break
  }
}
let moving = false
function runRoute(dt: number) {
  alarm += dt
  if (alarm > 3.8) {
    fx('siren')
    alarm = 0
  }
  if (fail > 0) {
    fail = Math.max(0, fail - dt)
    objective('Persecución', failReason, 'Volviendo al último punto seguro…')
    if (!fail) {
      x = checkpoint
      y = groundAt(x)
      jump = jumpBuffer = pressure = 0
      traverse = null
      copX = x - 260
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
    y = point.y
    anim = traverse.link.kind === 'down' ? 'run' : 'climb'
    dir = traverse.link.kind === 'down' ? 3 : 2
    objective(
      'Policía  /  Búsqueda activa',
      traverse.link.kind === 'down' ? 'Bajando hacia la calle.' : 'Trepa al tejado.',
      'Mantén la dirección cuando termine la animación',
    )
    if (k >= 1) {
      checkpoint = x = traverse.link.end + 8
      y = groundAt(x)
      traverse = null
      dir = 3
      fx('land')
    }
    return
  }
  const dx = Number(down('d', 'arrowright')) - Number(down('a', 'arrowleft'))
  const run = down('shift')
  const nextLink = LINKS.find((l) => l.start >= checkpoint && x <= l.start + 1)
  const nearLink = nextLink && x >= nextLink.start - 40
  if (tap(' ')) jumpBuffer = 0.15
  else jumpBuffer = Math.max(0, jumpBuffer - dt)
  if (nearLink && jumpBuffer > 0 && jump <= 0) {
    traverse = { link: nextLink!, elapsed: 0, fromX: x }
    jump = jumpBuffer = 0
    fx('step')
    return
  }
  if (jumpBuffer > 0 && jump <= 0) {
    jumpBuffer = 0
    jump = 0.88
    fx('jump')
  }
  if (dx) dir = dx > 0 ? 3 : 1
  const previousJump = jump
  x = clamp(x + dx * dt * (run ? 230 : 151), Math.max(50, checkpoint - 8), nextLink?.start ?? END)
  anim = dx ? (run ? 'run' : 'walk') : 'idle'
  if (jump > 0) {
    jump = Math.max(0, jump - dt)
    anim = jump > 0 ? 'jump' : anim
  }
  const above = Math.sin((jump / 0.88) * Math.PI) * 58
  y = groundAt(x) - above
  if (GAPS.some((g) => x > g.start && x < g.end) && above < 3) {
    fail = 0.95
    failReason = 'Perdiste el equilibrio.'
    fx('cut')
    return
  }
  if (previousJump > 0 && jump <= 0) fx('land')
  if (dx && !jump) foot(dt, run)
  for (const g of GAPS) {
    if (x > g.end + 30 && !jump && checkpoint < g.end) checkpoint = g.end + 18
  }
  // La presión crece solo cuando se queda atrás; durante las trepadas se congela.
  copX = Math.min(x - 45, copX + dt * (time < 2.1 ? 80 : 132))
  pressure = clamp(pressure + (x - copX < 75 ? dt * 0.42 : -dt * 0.65), 0, 1)
  if (pressure >= 1) {
    fail = 0.9
    failReason = 'El policía se acercó demasiado.'
    fx('siren')
    return
  }
  if (x >= END) {
    goto('arrest')
    return
  }
  const gap = GAPS.find((g) => x < g.start + 1 && x >= g.start - 86)
  const hint = nearLink
    ? nextLink!.kind === 'down'
      ? 'Espacio  ·  Bajar por la escalera'
      : 'Espacio  ·  Trepar'
    : gap && !jump
      ? x >= gap.start - 50
        ? '¡Salta ahora!   ·   Espacio + →'
        : 'Prepárate para saltar el hueco'
      : 'Mayús + →  ·  Correr'
  const goal =
    x < LINKS[0].end
      ? 'Cruza el callejón y trepa.'
      : x < LINKS[1].end
        ? 'Escapa por los tejados.'
        : x < LINKS[2].end
          ? 'Cruza la azotea y baja por la escalera.'
          : 'Corre hacia la calle.'
  objective('Policía  /  Búsqueda activa', goal, hint, pressure > 0.02 ? pressure : -1)
}
function diamond(x: number, y: number) {
  const b = y + Math.sin(clock * 4) * 3
  art.poly('#201528', x, b - 9, x + 8, b, x, b + 9, x - 8, b)
  art.poly('#ffcf78', x, b - 6, x + 5, b, x, b + 6, x - 5, b)
}
function camera(x: number, y: number, z: number) {
  ctx.translate(320, 180)
  ctx.scale(z, z)
  ctx.translate(-Math.round(x), -Math.round(y))
}
function film() {
  art.box(0, 0, 640, 25, '#0c0914')
  art.box(0, 335, 640, 25, '#0c0914')
}
function fade(k: number, white = false) {
  art.box(0, 0, 640, 360, 'rgba(' + (white ? '255,224,200' : '12,7,21') + ',' + clamp(k, 0, 1) + ')')
}
function render() {
  const t = clock,
    s = time,
    frame = t * (anim === 'run' ? 11 : anim === 'idle' ? 4 : 8)
  ctx.save()
  art.box(0, 0, 640, 360, '#140e22')
  if (phase === 'menu' || phase === 'end') {
    art.exterior(t, 1.01 + Math.sin(t * 0.16) * 0.01)
  }
  if (phase === 'intro') {
    if (s < 4.9) {
      art.exterior(t, 1 + s * 0.039)
      fade(1 - s * 1.5)
      if (s > 0.9) {
        art.box(38, 235, 4, 50, '#ff759b')
        art.label('HAMLET', 52, 268, 37, '#fff2d7', false, 'Title')
        art.label('INSTITUCIÓN PENITENCIARIA    /    LEONIDA', 53, 283, 9)
      }
      fade((s - 4.32) * 1.8)
    } else {
      ctx.save()
      camera(340 - (s - 5) * 2, 225, 1.75 + (s - 5) * 0.073)
      art.cell(t, 0)
      art.actor('p1_1', 326, 276, s < 7.7 ? 'idle' : 'look', s < 7.7 ? 0 : 3, t * 4)
      for (let i = -1; i < 12; i++) {
        const bx = 135 + i * 42 - (s - 5) * 10
        art.box(bx, 95, 9, 240, '#101123')
        art.box(bx, 95, 1, 240, '#535368')
      }
      ctx.restore()
      fade(1 - (s - 4.9) * 2)
      fade((s - 10.45) * 2)
      if (s > 7.9 && s < 10.5) art.label('Wilson   ·   ¡Caminos!', 320, 302, 13, '#fff5dc', true)
    }
    film()
  }
  if (phase === 'cell' || phase === 'gate') {
    art.cell(t, phase === 'gate' ? clamp(s, 0, 1) : 0)
    art.actor('p13_0', 535, 229, phase === 'gate' ? 'key' : 'idle', 0, t * 4)
    art.actor('p1_1', x, y, lines[0]?.[0] === 'Lucía' ? 'talk' : anim, dir, frame)
    if (!lines.length && phase === 'cell') {
      diamond(535, 123)
      if (!progress.friend) diamond(200, 159)
    }
    if (phase === 'gate') fade((s - 1.18) * 2)
    else fade(1 - s * 2)
  }
  if (phase === 'hall') {
    ctx.save()
    ctx.translate(-Math.floor(clamp(x - 245, 0, 640)), 0)
    art.hall(t)
    art.actor('p13_0', guard, 272, moving ? 'walk' : waited ? 'idle' : 'point', moving ? 3 : 1, t * 7)
    diamond(guard, 166)
    art.actor('p1_1', x, y, anim, dir, frame)
    ctx.restore()
    fade(1 - s * 2)
  }
  if (phase === 'office' || phase === 'return') {
    ctx.save()
    let speaker = lines[0]?.[0] || ''
    const focus = speaker === 'Lucía' ? 271 : 369
    camera(
      s < 1.3 ? 320 : focus,
      s < 1.3 ? 180 : 183,
      s < 1.3 ? 1.05 + s * 0.04 : 1.45 + Math.min(0.1, dialogAge * 0.025),
    )
    art.office(t, speaker)
    ctx.restore()
    film()
    fade(1 - s * 2)
  }
  if (phase === 'flash') {
    art.cafe(t)
    fade(1 - s * 0.93, true)
    fade(0.5)
    art.label('ANTES DEL ARRESTO', 320, 178, 34, '#fff1d6', true, 'Title')
    art.label('CAFÉ   /   LEONIDA', 320, 201, 10, '#ffcf96', true)
    film()
  }
  if (phase === 'cafe') {
    art.cafe(t)
    art.actor('p1_2', x, y, anim, dir, frame)
    diamond(568, 167)
    fade(1 - s * 2.3)
  }
  if (phase === 'walkshop') {
    const cam = Math.floor(clamp(x - 300, 0, 540))
    art.avenue(cam, t)
    art.actor('p1_2', x - cam, y, anim, dir, frame)
    diamond(840 - cam, 164)
    fade(1 - s * 2.5)
  }
  if (['shop', 'money', 'grab', 'escape'].includes(phase)) {
    const caught = phase === 'grab',
      leaving = phase === 'escape'
    const px = x,
      py = y
    ctx.save()
    if (caught) camera(x + 30, 231, 1.13 + 0.22 * clamp(s / 1.15, 0, 1))
    art.shop(t)
    art.actor(
      'p20_0',
      211,
      238,
      phase === 'money' ? 'money' : fill > 0 || caught || leaving ? 'panic' : 'idle',
      0,
      t * 6,
    )
    art.counter()
    if (coin) art.bills()
    let client = caught ? 388 + (x + 28 - 388) * clamp((s - 0.2) / 0.97, 0, 1) : leaving ? 257 : 388
    if (leaving && s < 0.58) client = 255 + s * 75
    art.actor(
      'p21_0',
      client,
      296,
      caught ? (s < 0.2 ? 'idle' : s < 1.17 ? 'walk' : 'grab') : leaving ? 'hit' : 'idle',
      1,
      t * 8,
    )
    art.actor(
      'p1_2',
      px,
      py,
      caught ? (s < 0.65 ? 'pick' : s < 1.17 ? 'idle' : 'grab') : leaving && s < 0.55 ? 'escape' : anim,
      caught ? (s < 0.65 ? 2 : 3) : dir,
      caught ? t * 8 : frame,
    )
    if (phase === 'shop' || phase === 'money') diamond(211, phase === 'shop' ? 128 : 204)
    if (leaving) diamond(575, 169)
    if (caught || leaving) art.alarm(t)
    if (phase === 'shop') fade(1 - s * 2.5)
    ctx.restore()
  }
  if (phase === 'street' || phase === 'arrest') {
    let cam = Math.floor(clamp(x - 220, 0, WORLD - 640))
    art.street(cam, t)
    if (phase === 'street') {
      const cop = officerAt(copX)
      if (copX > 0) art.actor('p38_0', cop.x - cam, cop.y, cop.anim, cop.dir, t * 9)
      const link = LINKS.find((l) => l.start >= checkpoint && x <= l.start + 1)
      if (link && !traverse && link.start - x < 210) diamond(link.start - cam, link.from - 103)
      art.actor(
        'p1_2',
        x - cam,
        y + (fail > 0 && failReason === 'Perdiste el equilibrio.' ? (1 - fail) * 34 : 0),
        fail > 0 ? (failReason === 'Perdiste el equilibrio.' ? 'fall' : 'idle') : anim,
        dir,
        fail > 0
          ? Math.min(7, (1 - fail) * 9)
          : traverse && traverse.link.kind === 'climb'
            ? (traverse.elapsed / traverse.link.duration) * 7
            : jump
              ? (1 - jump / 0.88) * 7
              : frame,
      )
      art.policeLight(cam, t)
    } else {
      art.actor(
        'p38_0',
        Math.min(END - 27, END - 155 + s * 70) - cam,
        GROUND,
        s < 1.85 ? 'run' : 'aim',
        3,
        t * 9,
      )
      art.actor('p1_2', x - cam, GROUND, s < 1.7 ? 'idle' : 'cuffs', s < 1.7 ? 3 : 2, t * 4)
      art.policeLight(cam, t)
      film()
      art.box(0, 270, 640, 69, '#150e21bd')
      art.label(
        s < 2 ? 'Policía   ·   ¡Alto! ¡No te muevas!' : 'BAJO CUSTODIA',
        320,
        305,
        s < 2 ? 13 : 27,
        '#ffe5ba',
        true,
        s < 2 ? 'Space' : 'Title',
      )
      fade((s - 4.6) * 1.4)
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
  sandbox = test
  progress = resume && save ? { ...save } : initial()
  progress.cash = ['street', 'return', 'end'].includes(p)
  if (p === 'intro') record(p)
  paused = false
  show('menu', false)
  goto(p)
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
            ['Reiniciar', () => openAt('intro')],
          ])
        else openAt('intro')
      },
    ],
    ['Controles', help],
    ['Menú de pruebas', tests],
  )
  panel('JUST LIKE<br><em>PARADISE</em>', 'PRÓLOGO <span>/</span> HAMLET CORRECTIONAL', items, false)
}
function tests() {
  const jumps: [string, Phase][] = [
    ['01   Apertura', 'intro'],
    ['02   Celda', 'cell'],
    ['03   Zona común', 'hall'],
    ['04   Entrevista', 'office'],
    ['05   Café y avenida', 'cafe'],
    ['06   Payday Loan', 'shop'],
    ['07   Persecución', 'street'],
  ]
  panel('Escenas', 'PRUEBAS  /  NO MODIFICA TU GUARDADO', [
    ...jumps.map(([n, p]): Choice => [n, () => openAt(p, true)]),
    ['Volver', home],
  ])
}
function help() {
  panel('Controles', 'TECLADO Y MOUSE', [['Volver', phase === 'menu' ? home : pauseGame]])
  $('options').insertAdjacentHTML(
    'afterbegin',
    '<p class="help">WASD o flechas · Moverse &nbsp; / &nbsp; Mayús · Correr<br>E · Interactuar o avanzar el diálogo<br>Mantén E o clic derecho · Apuntar en la tienda<br>Espacio · Saltar, trepar o bajar &nbsp; / &nbsp; E repetida · Forcejeo<br>Esc · Omitir cinemática o pausar &nbsp; / &nbsp; P · Pausar<br>M · Sonido &nbsp; / &nbsp; F · Pantalla completa</p>',
  )
}
function resume() {
  held.clear()
  taps.clear()
  paused = false
  show('menu', false)
  show('pause')
  show('touch', !lines.length && !$('hud').hidden)
}
function pauseGame() {
  panel('Pausa', sandbox ? 'MODO DE PRUEBAS' : 'CAPÍTULO 01  /  PRÓLOGO', [
    ['Reanudar', resume],
    ['Controles', help],
    [
      'Reintentar tramo',
      () => {
        let p: Phase = ['money', 'grab', 'escape'].includes(phase)
          ? 'shop'
          : phase === 'gate'
            ? 'cell'
            : phase === 'flash'
              ? 'office'
              : phase === 'arrest'
                ? 'street'
                : phase
        resume()
        goto(p)
      },
    ],
    ['Menú principal', home],
  ])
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
      ['Volver al menú', home],
      ['Repetir', () => openAt('intro', sandbox)],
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
      if (phase !== 'menu' && phase !== 'end') resume()
      else home()
    }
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
  held.add(k)
  taps.add(k)
}
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  let k = e.key.toLowerCase()
  if (k.startsWith('arrow') || [' ', 'enter', 'escape'].includes(k)) e.preventDefault()
  if (!e.repeat) press(k)
})
window.addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()))
window.addEventListener('blur', () => {
  held.clear()
  taps.clear()
  if (!paused && phase !== 'menu') pauseGame()
})
window.addEventListener('contextmenu', (e) => e.preventDefault())
window.addEventListener('pointerdown', (e) => {
  if (e.button === 2) press('mouse')
})
window.addEventListener('pointerup', () => held.delete('mouse'))
$('pause').onclick = pauseGame
$('fs').onclick = fullscreen
$('sound').onclick = toggleSound
$('skip').onclick = skip
$('dialog').onclick = next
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
  create() {
    this.buffer = this.textures.createCanvas('frame', 640, 360)!
    ctx = this.buffer.context
    art.ctx(ctx)
    this.add.image(0, 0, 'frame').setOrigin(0).setDisplaySize(640, 360)
    home()
    show('loading', false)
  }
  update(_: number, delta: number) {
    const dt = Math.min(delta / 1000, 0.05)
    if (phase === 'menu' || phase === 'end') clock += dt
    update(dt)
    taps.clear()
    render()
    this.buffer.refresh()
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

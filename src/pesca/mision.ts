import { soundscape } from './sonido'
import { box, label } from '../arte'
import { muted, fx, motor, atmosphere, cutEffects } from '../audio'
import { type C, gold, ice, pink, tag, limit } from './taller'
import { script } from './guion'
import { scene } from './cine'
import { Camp } from './campamento'
import { Course } from './recorrido'
const parts = [
  'inicio',
  'lancha',
  'vigilia',
  'campamento',
  'rescate',
  'muelle',
  'pista',
  'despegue',
  'tormenta',
  'vuelo',
  'marina',
  'cal',
  'despedida',
  'casa',
  'llamada',
  'manana',
  'fin',
] as const
export const chapters = [
  'Los Cayos',
  'Paquetes en el agua',
  'Los binoculares',
  'Sunrise RV Park',
  'El tráiler',
  'Al muelle',
  'El hidroavión',
  'Despegue',
  'Tormenta',
  'Regreso por aire',
  'La marina',
  'Llevar a Cal',
  'Despedida',
  'Volver solo',
  'La llamada',
  'A la mañana siguiente',
  'Completada',
]
const memory = 'paradise.pesca.v1'
let checkpoint = -1
try {
  const n = Number(localStorage.getItem(memory) ?? -1)
  if (Number.isInteger(n) && n >= 0 && n < parts.length) checkpoint = n
} catch {}
export const saved = () => checkpoint
export let index = 0,
  frame = 0,
  time = 0,
  elapsed = 0,
  failed = false
export let course: Course | undefined, camp: Camp | undefined
let test = false,
  active = false
const root =
  location.protocol === 'file:' || /\/JUGAR\.html$/i.test(location.pathname)
    ? './public/musica/'
    : './musica/'
const music = ['04-paradise.mp3', '05-gone-fishing.mp3', '06-drive.mp3'].map((file) => {
  const a = new Audio()
  a.preload = 'none'
  a.src = root + file
  return a
})
let singing = -1
export const mouse = { x: 390, y: 174 }
export function pointer(e: PointerEvent) {
  const canvas = document.querySelector('canvas')
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  mouse.x = limit(((e.clientX - rect.left) * 640) / rect.width, 0, 640)
  mouse.y = limit(((e.clientY - rect.top) * 360) / rect.height, 0, 360)
}
export function cinematic() {
  return !!script[parts[index]]
}
export function done() {
  return parts[index] === 'fin'
}
function cursor() {
  const canvas = document.querySelector('canvas')
  if (canvas) canvas.style.cursor = active && camp && !failed ? 'none' : ''
}
function play() {
  if (singing < 0 || !active) return
  const a = music[singing]
  a.muted = muted
  if (!a.ended) a.play().catch(() => {})
}
export function pause() {
  active = false
  cursor()
  atmosphere('')
  cutEffects()
  motor('')
  music.forEach((a) => a.pause())
}
export function resume() {
  active = true
  cursor()
  play()
}
export function stop() {
  pause()
  singing = -1
  for (const a of music) {
    a.volume = 0
    if (a.readyState) a.currentTime = 0
  }
}
export function start(at = 0, sandbox = false) {
  stop()
  previous = undefined
  test = sandbox
  active = true
  enter(at)
}
let previous: Camp | undefined
function enter(n: number) {
  if (n === 4 && camp) previous = camp
  if (n !== 4 && n !== 5) previous = undefined
  index = n
  frame = time = elapsed = 0
  failed = false
  const key = parts[index]
  course = undefined
  camp = undefined
  if (key === 'campamento' || key === 'muelle') camp = new Camp(key === 'muelle', previous)
  else if (
    key === 'lancha' ||
    key === 'despegue' ||
    key === 'vuelo' ||
    key === 'cal' ||
    key === 'casa'
  )
    course = new Course(key)
  cursor()
  if (!test) {
    checkpoint = n
    try {
      localStorage.setItem(memory, String(n))
    } catch {}
  }
  const song = n === 0 ? 0 : n >= 3 && n <= 6 ? 1 : n === 13 ? 2 : -1
  if (song !== singing) {
    singing = song
    if (song >= 0) {
      const a = music[song]
      a.volume = 0
      a.currentTime = 0
      a.loop = song === 1
      play()
    }
  }
  atmosphere('')
  cutEffects()
  motor('')
  if (key === 'fin') stop()
  const sound = script[key]?.[0][4]
  if (sound) fx(sound)
}
export function retry() {
  enter(index)
}
export function skip() {
  if (cinematic()) enter(index + 1)
}
function nextShot() {
  const list = script[parts[index]]
  cutEffects()
  frame++
  time = 0
  if (frame >= list.length) enter(index + 1)
  else if (list[frame][4]) fx(list[frame][4]!)
}
export function step(
  dt: number,
  down: (...k: string[]) => boolean,
  tap: (...k: string[]) => boolean,
) {
  if (!active) return
  for (const [i, a] of music.entries()) {
    if (a.paused && i !== singing) continue
    a.muted = muted
    const aim = i !== singing ? 0 : failed ? 0.12 : i === 0 ? 0.47 : i === 1 ? 0.44 : 0.54
    a.volume = limit(aim, a.volume - dt * (i === 0 ? 0.19 : 0.59), a.volume + dt * 0.36)
    if (a.volume === 0 && aim === 0) a.pause()
  }
  if (failed) {
    if (tap('enter', 'r', ' ', 'e')) retry()
    return
  }
  elapsed += dt
  time += dt
  soundscape(
    parts[index],
    script[parts[index]]?.[frame]?.[1] ?? '',
    time,
    elapsed,
    dt,
    course,
    camp,
  )
  if (cinematic()) {
    const q = script[parts[index]][frame]
    const id = q[1]
    if (
      id === 'llegadaBrian' &&
      time > 3.45 &&
      Math.floor(time / 0.42) > Math.floor((time - dt) / 0.42)
    )
      fx('gravel')
    if (id === 'fierro' && time - dt < 0.87 && time >= 0.87) fx('metal')
    if (id === 'golpe' && time - dt < 1.04 && time >= 1.04) fx('damage')
    if (
      ['porton', 'aparte', 'camioneta', 'huida', 'escalera'].includes(id) &&
      Math.floor(time / 0.46) > Math.floor((time - dt) / 0.46)
    )
      fx('step')
    if (index === 0 && ['polvo', 'pasada', 'bulto'].includes(q[1])) singing = -1
    if (time >= q[0] || tap('e', 'enter', ' ')) nextShot()
    return
  }
  const result = camp ? camp.step(dt, down, tap, mouse) : course?.step(dt, down)
  if (course)
    motor(
      course.air ? 'aire' : course.road ? 'ruta' : 'agua',
      course.speed + Math.abs(course.vx) * 0.05,
    )
  if (result === 'done') enter(index + 1)
  else if (result === 'fail') {
    failed = true
    cursor()
    atmosphere('')
    cutEffects()
    motor('')
  }
}
export function draw(c: C) {
  if (camp) camp.draw(c, mouse)
  else if (course) course.draw(c)
  else if (cinematic()) scene(c, parts[index], script[parts[index]][frame], time, elapsed)
  else scene(c, 'manana', script.manana.at(-1)!, 3, 3)
  if (failed) {
    box(0, 0, 640, 360, '#0f1024c4')
    label('MISIÓN FALLIDA', 320, 151, 44, pink, true, 'Title')
    label(
      camp ? 'Jason cayó en el campamento.' : 'La camioneta quedó fuera de servicio.',
      320,
      183,
      13,
      ice,
      true,
    )
    tag(c, 'R   Reintentar desde el último punto', 232, gold)
  }
}

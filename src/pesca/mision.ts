import * as saves from '../partidas'
import { itemChange } from '../objetos'
import { soundscape } from './sonido'
import { box, label } from '../arte'
import { muted, musicMuted, fx, motor, atmosphere, cutEffects, ringtone, stopRing } from '../audio'
import { type C, gold, ice, pink, tag, limit } from './taller'
import { script, type Shot } from './guion'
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
let checkpoint = -1
export function refreshSave() {
  const n = Number(saves.checkpoint('fishing') ?? -1)
  checkpoint = Number.isInteger(n) && n >= 0 && n < parts.length ? n : -1
}
refreshSave()
export const saved = () => checkpoint
export let index = 0,
  frame = 0,
  time = 0,
  elapsed = 0,
  failed = false
export let course: Course | undefined, camp: Camp | undefined
let manualCut = false
let test = false,
  active = false
const root =
  location.protocol === 'file:' || /\/JUGAR\.html$/i.test(location.pathname)
    ? './public/musica/'
    : './musica/'
export function radioAvailable(){return !!course && !failed && !course.wrecked && course.mode!=='moto' && singing<0 && music.every(a=>a.paused || !a.volume)}
const music = ['04-paradise.mp3', '05-gone-fishing.mp3','06-drive.mp3'].map((file) => {
  const a = new Audio()
  a.preload = 'metadata'
  a.src = root + file
  return a
})
let singing = -1
export const mouse = { x: 390, y: 174 }
export function pointer(e: MouseEvent) {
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
// Algunas fuentes todavía no admiten búsquedas cuando se omite el diálogo.
function rewind(a: HTMLAudioElement, offset = 0) {
  if (!offset && !a.currentTime) return
  try {
    a.currentTime = offset
  } catch (error) {
    console.warn('No se pudo rebobinar la pista', error)
  }
}
function play() {
  if (singing < 0 || !active) return
  const a = music[singing]
  a.muted = muted || musicMuted
  if (a.error) return
  try {
    void a.play()?.catch(() => {})
  } catch (error) {
    console.warn('Pista no disponible', error)
  }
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
  if (active) return
  active = true
  if (script[parts[index]]?.[frame]?.[4] === 'ring' && time < 2.95) ringtone(time)
  cursor()
  play()
}
export function stop() {
  pause()
  singing = -1
  for (const a of music) {
    a.volume = 0
    rewind(a)
  }
}
let keepThrough = -1
export function start(at = 0, sandbox = false, preserve = false) {
  keepThrough = preserve ? checkpoint : -1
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
  // Preparar el destino antes de abandonar el plano actual.
  const key = parts[n]
  const nextCamp =
    key === 'campamento' || key === 'muelle' ? new Camp(key === 'muelle', previous) : undefined
  const nextCourse =
    key === 'lancha' || key === 'despegue' || key === 'vuelo' || key === 'cal' || key === 'casa'
      ? new Course(key)
      : undefined
  index = n
  camp = nextCamp
  course = nextCourse
  frame = time = elapsed = 0
  manualCut = false
  failed = false
  cursor()
  if (!test && n > keepThrough) {
    checkpoint = n
    saves.write('fishing', String(n))
  } else if (!test && n === 0 && checkpoint >= 0) {
    // Al repetir el enlace del prólogo, conservar el tramo más avanzado.
    saves.write('fishing', String(checkpoint))
  }
  const song = n === 0 ? 0 : n >= 3 && n <= 6 ? 1 : n===13 ? 2 : -1
  if (song !== singing) {
    singing = song
    if (song >= 0) {
      const a = music[song]
      a.volume = 0
      rewind(a, [70, 80,0][song])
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
function nextShot(manual: boolean) {
  const list = script[parts[index]]
  if (frame + 1 >= list.length) {
    skip()
    return
  }
  cutEffects()
  frame++
  time = 0
  manualCut = manual
  const sound = list[frame][4]
  if (sound) fx(sound)
}
export function step(
  dt: number,
  down: (...k: string[]) => boolean,
  tap: (...k: string[]) => boolean,
  advance: boolean,
) {
  if (!active) return
  for (const [i, a] of music.entries()) {
    if (a.paused && i !== singing) continue
    a.muted = muted || musicMuted
    const aim = i !== singing ? 0 : failed ? 0.12 : i === 0 ? 0.47 : 0.44
    a.volume = limit(aim, a.volume - dt * (i === 0 ? 0.19 : 0.59), a.volume + dt * 0.36)
    if (a.volume === 0 && aim === 0) a.pause()
  }
  if (failed) {
    if (tap('enter', 'r', ' ', 'e')) retry()
    return
  }
  let shot: Shot | undefined = script[parts[index]]?.[frame]
  if (shot) {
    if (index === 0 && ['polvo', 'pasada', 'bulto'].includes(shot[1])) singing = -1
    if (advance || time + dt >= shot[0]) {
      const origin = index
      nextShot(advance)
      if (index === origin) {
        elapsed += dt
        return
      }
      if (done() || cinematic()) return
      // E y el avance automático llegan al mismo primer paso jugable que Esc.
      // No procesar el guion anterior ni reutilizar sus acciones en el campamento.
      shot = undefined
      tap = () => false
    }
  }
  elapsed += dt
  time += dt
  soundscape(parts[index], shot?.[1] ?? '', time, elapsed, dt, course, camp)
  if (shot) {
    const id = shot[1]
    if (shot[4] === 'ring' && time - dt < 2.95 && time >= 2.95) stopRing()
    if (
      id === 'llegadaBrian' &&
      time > 4.09 &&
      Math.floor(time / 0.36) > Math.floor((time - dt) / 0.36)
    )
      fx('gravel')
    const item = shot[5]
    if (item && time - dt < item[0] && time >= item[0]) itemChange(item[1], item[2])
    if (id === 'fierro' && time - dt < 0.87 && time >= 0.87) fx('metal')
    if (id === 'golpe' && time - dt < 1.04 && time >= 1.04) fx('damage')
    if (
      ['porton', 'aparte', 'camioneta', 'huida', 'escalera'].includes(id) &&
      Math.floor(time / 0.46) > Math.floor((time - dt) / 0.46)
    )
      fx('step')
    return
  }
  const result = camp ? camp.step(dt, down, tap, mouse) : course?.step(dt, down)
  if (course)
    motor(
      course.wrecked ? '' : course.air ? 'aire' : course.road ? 'ruta' : 'agua',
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
  else if (cinematic())
    scene(c, parts[index], script[parts[index]][frame], time, elapsed, manualCut)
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

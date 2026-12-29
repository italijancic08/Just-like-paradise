import { fx, muted, musicMuted } from './audio'
import { pistolGrip } from './maletero'

const base =
  location.protocol === 'file:' || /\/JUGAR\.html$/i.test(location.pathname) ? './public/' : './'
function layer(name: string, loop = true, offset = 0) {
  const audio = new Audio()
  audio.preload = offset ? 'metadata' : 'none'
  audio.src = base + 'musica/prologo/' + name + '.mp3'
  audio.loop = loop
  audio.volume = 0
  return { audio, offset, on: false, playing: false }
}
const tracks = {
  // El MP3 del juego ya tiene recortados 2,74 s del original.
  song: layer('caballo-viejo', true, 187 - 2.74),
  score: layer('justice', true, 19),
  crowd: layer('cafe'),
  road: layer('street'),
  cells: layer('prison'),
  panic: layer('panic', false),
}
type Track = typeof tracks.song

function mix(track: Track, level: number, dt: number) {
  const a = track.audio
  if (a.error) return
  a.muted = muted || (musicMuted && (track === tracks.song || track === tracks.score))
  if (level && !track.on) {
    track.on = true
    a.currentTime = track.offset
  }
  if (!track.on) return
  a.volume =
    Math.abs(a.volume - level) < 0.002
      ? level
      : a.volume + (level - a.volume) * (1 - Math.exp(-dt * (level === 0 ? 6 : 9)))
  if (a.volume === 0 && !level) {
    a.pause()
    track.on = track.playing = false
  } else if (!track.playing && !a.ended) {
    track.playing = true
    void a.play().catch(() => {
      track.playing = false
    })
  }
}
export function silence(stop = false) {
  for (const track of Object.values(tracks)) {
    track.audio.pause()
    track.playing = false
    if (stop) {
      track.on = false
      track.audio.volume = 0
    }
  }
  if (stop) {
    last = ''
    fright = false
    nextAlarm = 0
  }
}
const cues: Record<string, [number, string, number?][]> = {
  intro: [
    [0.55, 'bird', -0.5],
    [2.4, 'pass', 0.4],
    [4.2, 'metal'],
    [6.35, 'radio', -0.4],
    [12.06, 'chair'],
    [12.86, 'cloth'],
    [13.56, 'step'],
    [13.97, 'step'],
    [14.39, 'step'],
    [14.81, 'step'],
    [15.21, 'step'],
    [15.62, 'step'],
  ],
  gate: [
    [0.49, 'metal'],
    [2.44, 'shut'],
    [2.8, 'step'],
    [3.2, 'step'],
    [3.6, 'step'],
  ],
  control: [
    [1.27, 'cloth'],
    [2.98, 'metal'],
  ],
  officeDoor: [
    [0.72, 'step'],
    [1.1, 'step'],
    [1.67, 'shut'],
  ],
  office: [
    [0.46, 'paper', 0.42],
    [1.12, 'chair', -0.23],
  ],
  flash: [
    [0.52, 'cup', -0.35],
    [1.75, 'cup', 0.7],
    [2.79, 'notice'],
    [5.78, 'notice'],
    [8.25, 'cloth'],
    [12.18, 'chair'],
    [12.96, 'cloth'],
    [13.39, 'step'],
    [13.74, 'step'],
    [14.17, 'step'],
  ],
  trunk: [
    [0.09, 'bell', -0.43],
    [2.6, 'metal'],
    [3.41, 'zip'],
    [pistolGrip, 'metal'],
  ],
  arrival: [
    [0.32, 'cloth'],
    [1.46, 'step'],
    [1.97, 'bell', -0.7],
    [2.27, 'step'],
    [2.6, 'step'],
    [2.97, 'step'],
  ],
  money: [
    [0.18, 'drawer'],
    [0.69, 'paper'],
    [1.22, 'paper'],
    [1.86, 'bills'],
  ],
  grab: [
    [0.41, 'paper'],
    [0.66, 'step', 0.62],
    [0.97, 'step', 0.4],
    [1.24, 'step', 0.26],
    [1.57, 'step', 0.1],
    [1.85, 'cloth'],
    [1.95, 'hit'],
  ],
  escape: [
    [0.23, 'hit'],
    [0.83, 'land', 0.31],
    [0.9, 'clatter', 0.4],
  ],
  street: [
    [0.16, 'shut', -0.73],
    [1.18, 'metal'],
    [2.1, 'radio', -0.6],
    [5.45, 'horn', 0.65],
  ],
  arrest: [
    [0.41, 'step'],
    [2.45, 'cloth'],
    [4.84, 'metal'],
    [6.86, 'cloth'],
    [7.91, 'shut'],
    [13.25, 'radio'],
    [16.94, 'bell'],
    [17.33, 'step'],
    [17.7, 'step'],
    [18.1, 'step'],
    [18.5, 'step'],
    [18.93, 'step'],
    [20.12, 'cloth'],
    [26.76, 'radio'],
    [31.66, 'radio'],
  ],
  return: [
    [0.31, 'chair'],
    [0.81, 'paper'],
  ],
}
let last = '',
  previous = 0,
  fright = false,
  nextAlarm = 0,
  nextDetail = 0
export function prologueMix(p: string, t: number, dt: number, aim: boolean, alley: boolean) {
  if (p === 'menu' || p === 'opening' || p === 'end' || p === 'fishing' || p === 'gear') {
    if (last) silence(true)
    return
  }
  if (last !== p || t < previous) {
    previous = -1
    nextDetail = t + 3 + Math.random() * 3
    if (p === 'shop' || p === 'arrival') fright = false
    if (p === 'grab' && tracks.panic.audio.ended) {
      tracks.panic.on = tracks.panic.playing = false
    }
    if (p === 'escape') nextAlarm = 0.48
    if (p === 'street') nextAlarm = 0.15
    if (p === 'trunk') tracks.score.audio.preload = 'auto'
    if (p === 'arrival') tracks.panic.audio.preload = 'auto'
    last = p
  }
  for (const [at, key, pan] of cues[p === 'rositas' ? 'flash' : p] ?? [])
    if (previous < at && at <= t) fx(key, pan)
  previous = t
  const seated = p === 'rositas' || p === 'flash',
    cafe = seated || p === 'cafe',
    phone = seated && t >= 2.5 && t < 8.2
  const custody = p === 'arrest',
    revisit = custody && t >= 16.6 && t < 30.3
  const exterior = p === 'walkshop' || p === 'trunk' || (p === 'arrival' && t < 1.92)
  const shop = ['shop', 'money', 'grab', 'escape'].includes(p) || (p === 'arrival' && t >= 1.92)
  const chase = p === 'street',
    office = p === 'office' || p === 'return' || p === 'officeDoor'
  const prison = ['cell', 'gate', 'control', 'hall'].includes(p) || (p === 'intro' && t >= 3.8)
  if (p === 'shop' && aim && !fright) {
    fright = true
    fx('metal')
    fx('chair', 0.56)
  }
  if (t >= nextDetail) {
    if (cafe) fx('cup', Math.random() * 1.6 - 0.8)
    if (office) fx(Math.random() > 0.5 ? 'paper' : 'pen', 0.4)
    if (p === 'grab') fx('scuff')
    if (p === 'walkshop') fx('horn', -0.65)
    nextDetail = t + (p === 'grab' ? 1.1 : 4) + Math.random() * (p === 'grab' ? 0.6 : 6)
  }
  if ((p === 'escape' || (chase && alley && t < 3.6)) && t >= nextAlarm) {
    fx(chase ? 'alarmFar' : 'alarm', chase ? -0.87 : -0.35)
    nextAlarm = t + 0.79
  }
  const score =
    (p === 'trunk' && t >= pistolGrip) ||
    p === 'walkshop' ||
    p === 'arrival' ||
    shop ||
    chase ||
    custody
  const streetLevel =
    exterior || chase || (p === 'intro' && t < 3.8)
      ? 0.32
      : custody && !revisit
        ? t < 7.8
          ? 0.26
          : 0.063
        : shop
          ? 0.04
          : 0
  mix(tracks.song, cafe ? (phone ? 0.1 : 0.225) : revisit ? 0.105 : 0, dt)
  mix(tracks.crowd, cafe ? (phone ? 0.18 : 0.37) : revisit ? 0.2 : shop && !fright ? 0.085 : 0, dt)
  mix(tracks.road, streetLevel, dt)
  mix(tracks.cells, prison ? 0.25 : office ? 0.069 : 0, dt)
  mix(tracks.panic, shop && fright ? (p === 'escape' ? 0.28 : 0.61) : 0, dt)
  mix(
    tracks.score,
    score
      ? custody
        ? (revisit ? 0.008 : t < 7.8 ? 0.24 : 0.14) * Math.min(1, Math.max(0, (35.4 - t) / 1.6))
        : chase
          ? 0.44
          : shop
            ? 0.29
            : 0.38
      : 0,
    dt,
  )
}

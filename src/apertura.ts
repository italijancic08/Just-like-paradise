import { box, label, portrait } from './arte'
import { muted, musicMuted } from './audio'
import { cues } from './subtitulos'
import { plano } from './planos'
import { lamina } from './laminas'

// El montaje usa solo un reloj. Si el dispositivo bloquea el audio, la escena sigue.
const root =
  location.protocol === 'file:' || /\/JUGAR\.html$/i.test(location.pathname) ? './public/' : './'
const duration = 317.53
const firstShot = 4.35
const tracks = [
  { start: 0, end: 120, file: '01-vice-city.mp3', volume: 0.71 },
  { start: 120, end: duration, file: '02-desde-cero.mp3', volume: 0.65 },
  { start: 0, end: duration, file: '03-ambiente.mp3', volume: 1, effects: true },
].map((track) => ({ ...track, audio: new Audio(), blocked: false }))
let position = 0,
  epoch = 0,
  running = false,
  seekingUntil = 0
const now = () => (running ? position + (performance.now() - epoch) / 1000 : position)

export function start() {
  position = seekingUntil = 0
  for (const track of tracks) {
    track.blocked = false
    track.audio.preload = 'auto'
    track.audio.src = root + 'musica/' + track.file
    track.audio.volume = 0
  }
  resume()
}
export function resume() {
  epoch = performance.now()
  running = true
  sync(position)
}
export function pause() {
  position = now()
  running = false
  for (const { audio } of tracks) audio.pause()
}
export function stop() {
  pause()
  for (const { audio } of tracks) {
    audio.removeAttribute('src')
    audio.load()
  }
}
export function seek(seconds: number) {
  position = Math.min(duration, Math.max(0, now() + seconds))
  epoch = performance.now()
  seekingUntil = epoch + 1500
  sync(position)
}
// Bajar la música durante los efectos principales, sin saltos al buscar.
function musicLevel(t: number) {
  let gain = 1
  for (const [from, to, depth] of [
    [6.8, 14.5, 0.34],
    [22.3, 29.2, 0.32],
    [90.9, 93.6, 0.29],
    [101.7, 106.4, 0.36],
    [113.35, 121.7, 0.32],
    [179.8, 185, 0.2],
    [295.3, 297.35, 0.38],
  ]) {
    const amount = Math.max(0, Math.min(1, 1 + (t - from) / 0.35, 1 + (to - t) / 0.75))
    gain -= depth * amount
  }
  return gain
}
function sync(t: number) {
  for (const track of tracks) {
    const { audio, start, end } = track
    // Seguir el reloj desde cero conserva los cortes musicales al volver atrás.
    const u = Math.min(1, Math.max(0, (t - firstShot) / 3.2))
    const fade = u * u * (3 - 2 * u)
    const level = track.effects ? 1 : fade * musicLevel(t)
    audio.volume = track.volume * level
    audio.muted = muted || (musicMuted && !track.effects) || t < firstShot
    const offset = t - start
    if (
      !running ||
      track.blocked ||
      audio.error ||
      offset < 0 ||
      t >= end ||
      offset >= audio.duration
    ) {
      if (!audio.paused) audio.pause()
      continue
    }
    if (!audio.seeking && audio.readyState >= 1 && Math.abs(audio.currentTime - offset) > 0.12)
      audio.currentTime = offset
    if (audio.paused)
      audio.play().catch((err) => {
        if (err.name !== 'AbortError') track.blocked = true
      })
  }
}
export function finished() {
  const t = now()
  sync(t)
  return t >= duration
}
function stamp(t: number) {
  return Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
}

export function draw(c: CanvasRenderingContext2D) {
  const t = Math.min(now(), duration)
  const entry = cues.find(([a, b]) => a <= t && t < b)
  box(0, 0, 640, 360, '#0c0915')
  if (t < firstShot) {
    c.save()
    c.globalAlpha = Math.min(1, t * 2, (firstShot - t) * 2)
    const span = Math.min(86, t * 85)
    box(320 - span, 128, span * 2, 2, '#ff739a')
    label('VICE CITY', 320, 187, 51, '#fff1d9', true, 'Title')
    label('H A C E   D O S   A Ñ O S', 320, 211, 11, '#ff8aa5', true)
    c.restore()
  } else {
    const dialogue = t < 158.64 || (t >= 179.69 && t < 227.35)
    c.save()
    c.beginPath()
    c.rect(0, dialogue ? 14 : 20, 640, dialogue ? 286 : 320)
    c.clip()
    const card = lamina(c, t)
    if (!card) plano(c, t, entry?.[2] ?? '')
    c.restore()
    if (entry) {
      const [, , speaker, line] = entry
      const j = speaker === 'Jason',
        l = speaker === 'Lucía'
      const accent = j ? '#66eaca' : l ? '#ff7f9f' : '#ffcc84'
      box(0, 300, 640, 60, '#140f23')
      box(0, 300, 640, 1, '#3b2849')
      box(25, 307, 3, 46, accent)
      if (j || l) portrait(t < 158.64 ? (j ? 'jc' : 'lc') : j ? 'jh' : 'lh', 31, 307, 46)
      else {
        box(31, 307, 46, 46, '#27203a')
        label('★', 54, 340, 28, accent, true, 'Arial')
      }
      label(speaker.toUpperCase(), 91, 323, 15, accent, false, 'Title')
      c.font = '13px Space,sans-serif'
      label(line, 91, 343, Math.min(13, 6840 / c.measureText(line).width), '#fff4df')
    }
    if (t > 316.79) box(0, 0, 640, 360, 'rgba(12,9,21,' + Math.min(1, (t - 316.79) / 0.74) + ')')
  }
  if (performance.now() < seekingUntil) {
    box(224, 10, 192, 30, '#140f23ef')
    label(stamp(t) + '  /  ' + stamp(duration), 320, 28, 11, '#ffefd8', true)
    box(224, 38, (192 * t) / duration, 2, '#ff7897')
  }
}

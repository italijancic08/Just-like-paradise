import { stride } from './marcha'
import { lateral, ease } from './vehiculos'
import data from './art/sprites.json'
import { GROUND, END, WORLD, ROOFS, LINKS, GAPS, START } from './ruta'
const files = import.meta.glob('./art/*.[pP][nN][gG]', {
  eager: true,
  import: 'default',
  query: '?url',
}) as Record<string, string>
const sprites: Record<string, string[]> = { ...data }
const urls = new Map<string, string>()
const images = new Map<string, HTMLImageElement>()
// Las rutas de Vite pueden conservar las mayúsculas que usó Windows.
for (const [path, src] of Object.entries(files)) {
  const name = path
    .replace(/^.*[\\/]/, '')
    .replace(/\.png$/i, '')
    .toLowerCase()
  urls.set(name, src)
}
export const url = (key: string) => urls.get(key.toLowerCase()) ?? ''

function imageFor(key: string) {
  const im = images.get(key.toLowerCase())
  return im instanceof HTMLImageElement && im.complete && im.naturalWidth && im.naturalHeight
    ? im
    : undefined
}

async function register(key: string, src: string) {
  const im = document.createElement('img')
  const loaded = await new Promise<boolean>((resolve) => {
    const finish = (ok: boolean) => {
      clearTimeout(timeout)
      resolve(ok)
    }
    const timeout = window.setTimeout(() => finish(false), 10000)
    im.onload = () => finish(true)
    im.onerror = () => finish(false)
    im.src = src
  })
  im.onload = im.onerror = null
  if (!loaded || !im.naturalWidth || !im.naturalHeight) return
  images.set(key.toLowerCase(), im)
}

const fishingArt = [
  'brian',
  'brianSun',
  'hunter',
  'skipper',
  'jfight',
  'duval',
  'luCall',
  'calKeys',
  'donKeys',
  'donDust',
  'donHurt',
  'receiver',
  'p0_0',
  'jh',
  'hamLucia',
  'hamRae',
  'nico',
  'coral',
  'mara',
  'jen',
  'alex',
  'radio0face',
  'radio1face',
  'radio2face',
  'radio3face',
  'radio4face',
  'radio19face',
  'radio32face',
]
type Backup = Record<string, { src: string; actions?: string[] }>
function available(key: string) {
  const im = imageFor(key)
  if (!im) return false
  if (key.endsWith('face')) return true
  return (
    !!sprites[key]?.length &&
    im.naturalWidth >= 8 * 96 &&
    im.naturalHeight >= sprites[key].length * 4 * 96
  )
}
async function restoreFishingArt() {
  const missing = fishingArt.filter((key) => !available(key))
  if (!missing.length || location.protocol === 'file:') return
  // Solo las instalaciones incompletas solicitan el respaldo local.
  try {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 4000)
    let response: Response
    try {
      response = await fetch('./respaldo-pesca.json', { signal: controller.signal })
    } catch (error) {
      clearTimeout(timeout)
      throw error
    }
    if (!response.ok) {
      clearTimeout(timeout)
      throw new Error('HTTP ' + response.status)
    }
    let backup: Backup
    try {
      backup = await response.json()
    } finally {
      clearTimeout(timeout)
    }
    for (const key of missing) {
      const entry = backup[key]
      if (!entry?.src.startsWith('data:image/png;base64,')) continue
      await register(key, entry.src)
      if (entry.actions) sprites[key] = entry.actions
      if (available(key)) console.info('Imagen recuperada de Día de pesca:', key)
    }
  } catch (err) {
    console.warn('Respaldo de Día de pesca no disponible', missing, err)
  }
}

export async function load() {
  const resources = [...urls]
  for (let i = 0; i < resources.length; i += 4)
    await Promise.all(resources.slice(i, i + 4).map(([key, src]) => register(key, src)))
  await restoreFishingArt()
  // Las fuentes tienen una espera limitada durante el arranque principal.
}

// Si también falta el respaldo, usar una variante compatible y su propia tabla de animaciones.
const variants: Record<string, string[]> = {
  brian: ['brianSun'],
  brianSun: ['brian'],
  hunter: ['skipper'],
  skipper: ['hunter'],
  jfight: ['duval', 'p0_0'],
  duval: ['p0_0', 'jh'],
  p0_0: ['duval', 'jh'],
  jh: ['duval'],
  donKeys: ['donDust', 'donHurt'],
  donHurt: ['donKeys', 'donDust'],
  donDust: ['donKeys', 'donHurt'],
  receiver: ['hunter', 'skipper'],
  luCall: ['hamLucia'],
  hamLucia: ['p1_1'],
}
const reported = new Set<string>()
function warnMissing(key: string) {
  if (reported.has(key)) return
  reported.add(key)
  console.warn('Imagen no disponible: src/art/' + key + '.png')
}
let c: CanvasRenderingContext2D
export function ctx(g: CanvasRenderingContext2D) {
  c = g
  c.imageSmoothingEnabled = false
}
const N = '#18152a',
  B = '#29304a',
  M = '#52637a',
  L = '#8197a0',
  F = '#dceacb',
  P = '#ff7495',
  Y = '#ffd38a',
  T = '#65f2cf',
  r = Math.round
export function box(x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color
  c.fillRect(r(x), r(y), r(w), r(h))
}
export function label(
  str: string,
  x: number,
  y: number,
  size: number,
  color = F,
  center = false,
  font = 'Space',
) {
  c.fillStyle = color
  c.textAlign = center ? 'center' : 'left'
  c.font = size + 'px ' + font + ',sans-serif'
  c.fillText(str, r(x), r(y))
}
export function poly(color: string, ...p: number[]) {
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < p.length; i += 2) c.lineTo(r(p[i]), r(p[i + 1]))
  c.closePath()
  c.fill()
}
export function gradient(y: number, h: number, colors: string[], w = 640) {
  let g = c.createLinearGradient(0, y, 0, y + h)
  colors.forEach((k, i) => g.addColorStop(i / (colors.length - 1), k))
  c.fillStyle = g
  c.fillRect(0, y, w, h)
}
export function glow(x: number, y: number, w: number, col: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, w)
  g.addColorStop(0, col)
  g.addColorStop(1, 'transparent')
  c.fillStyle = g
  c.fillRect(x - w, y - w, w * 2, w * 2)
}
let stained: CanvasRenderingContext2D | undefined
export function actor(key: string, x: number, y: number, a = 'idle', d = 0, f = 0, scale = 1, dye = false) {
  // El atlas adicional usa una fila de cuatro direcciones por personaje.
  // Las carreras originales del prólogo conservan sus propios cuadros.
  if (
    a === 'run' &&
    !sprites[key]?.includes('run') &&
    sprites.carrera.includes(key) &&
    imageFor('carrera')
  ) {
    a = key
    key = 'carrera'
  }
  let im = imageFor(key)
  if (!im || !sprites[key]?.length) {
    warnMissing(key)
    const alt = [...(variants[key] ?? []), 'extra2', 'nico', 'p0_0'].find(
      (k) => sprites[k]?.length && imageFor(k),
    )
    if (!alt) return
    key = alt
    im = imageFor(alt)
    if (!im) return
  }
  const actions = sprites[key]
  const preferred = actions.indexOf(a)
  const ix = preferred >= 0 ? preferred : Math.max(0, actions.indexOf('idle'))
  // El atlas gira el cuerpo alrededor de la cadera. Anclar el píxel más bajo al suelo.
  const frame = Math.min(7, Math.floor(Math.max(0, f) % 8))
  const grounded =
    (a === 'fall' || a === 'fallArm' || a === 'fallHead' || a === 'fallLeg') && d % 2 === 1
  const offset = grounded
    ? [0, 1, 1, 2, 6, 11, key.startsWith('cop') ? 6 : 10, key.startsWith('cop') ? 6 : 10][frame]
    : 0
  if (a !== 'piece' && a !== 'sit' && a !== 'read' && a !== 'dive' && !key.startsWith('sofa')) {
    c.fillStyle = '#110f2680'
    c.beginPath()
    c.ellipse(
      r(x),
      r(y),
      (grounded ? 19 + Math.min(frame, 6) * 3.45 : 19) * scale,
      (grounded && frame >= 5 ? 6 : 4) * scale,
      0,
      0,
      Math.PI * 2,
    )
    c.fill()
  }
  if(a==='walk' && stride(c,key,im,x,y,scale,(ix*4+d)*96,frame,d))return
  if(dye){
    if(!stained){
      const tile=document.createElement('canvas')
      tile.width=tile.height=96
      stained=tile.getContext('2d')!
    }
    const m=stained
    m.clearRect(0,0,96,96)
    m.drawImage(im,frame*96,(ix*4+d)*96,96,96,0,0,96,96)
    m.save()
    m.globalCompositeOperation='source-atop'
    const prone=grounded && frame>=5
    for(let i=0;i<110;i++){
      m.fillStyle=i%3?'#a4034dc4':'#f02166ad'
      m.fillRect(28+i*13%39,(prone?54:24)+i*17%(prone?24:48),2+i%6,2+i%4)
    }
    m.restore()
    c.drawImage(m.canvas,r(x-48*scale),r(y-(88-offset)*scale),r(96*scale),r(96*scale))
    return
  }
  c.drawImage(
    im,
    frame * 96,
    (ix * 4 + d) * 96,
    96,
    96,
    r(x - 48 * scale),
    r(y - (88 - offset) * scale),
    r(96 * scale),
    r(96 * scale),
  )
}
export function exterior(t: number, zoom = 1) {
  c.save()
  c.translate(490, 170)
  c.scale(zoom, zoom)
  c.translate(-490, -170)
  const background = imageFor('hamlet')
  if (background) c.drawImage(background, 0, 0, 640, 360)
  else warnMissing('hamlet')
  let x = 330 + 140 * Math.sin(t * 0.58)
  poly('#ffef9a16', 524, 126, 529, 129, x + 56, 285, x - 76, 285)
  glow(524, 126, 22, '#ffd98b90')
  if (t % 1.5 < 0.8) {
    box(560, 99, 2, 3, P)
    glow(561, 100, 11, '#ff3947bc')
  }
  for (let i = 0; i < 48; i++) {
    let x = 110 + ((i * 103) % 510),
      y = 282 + ((i * 53) % 71)
    box(x + Math.sin(t * 2 + i) * 2, y, 3 + (i % 8), 1, i % 3 ? '#fda9913a' : '#baa6ea42')
  }
  c.restore()
}
function lamp(x: number, y: number, t: number) {
  let flick = (t % 5.3 < 0.1 || (t % 5.3 > 0.19 && t % 5.3 < 0.24)) && x < 380
  box(x - 47, y - 3, 94, 10, N)
  box(x - 42, y, 84, 5, flick ? M : F)
  if (!flick) {
    poly('#d1ffdc0f', x - 42, y + 5, x + 42, y + 5, x + 123, 259, x - 122, 259)
    glow(x, y, 95, '#b1f9ff42')
  }
}
function walls(w: number, t: number, warm = false) {
  gradient(0, 228, warm ? ['#553854', '#b37c72', '#a5726c'] : ['#22263e', '#647884', '#718687'], w)
  box(0, 147, w, 79, warm ? '#684154' : '#324f60')
  box(0, 144, w, 4, warm ? '#daa279' : '#98b5b1')
  for (let y = 30; y < 228; y += 19) {
    box(0, y, w, 1, '#191b372f')
    for (let x = (y % 2) * 32; x < w; x += 64) box(x, y, 1, 19, '#13182c21')
  }
  for (let i = 0; i < w / 2; i++)
    box((i * 113) % w, 32 + ((i * 37) % 190), (i % 8) + 1, 1 + (i % 3), '#1a142324')
  box(0, 0, w, 29, N)
  box(0, 29, w, 5, B)
  box(0, 36, w, 5, N)
  box(0, 37, w, 1, M)
  box(0, 219, w, 10, N)
  gradient(
    229,
    131,
    warm ? ['#704d58', '#bd8a76', '#50334a'] : ['#394762', '#53647a', '#262941'],
    w,
  )
  for (let j = 231; j < 360; j += 22) box(0, j, w, 1, '#1b142937')
  for (let x = -30; x < w + 100; x += 57) {
    poly('#1b142942', x, 229, x + 1, 229, x - 23, 360, x - 25, 360)
  }
  for (let i = 0; i < w / 3; i++)
    box((i * 19) % w, 231 + ((i * 31) % 127), 4 + (i % 18), 1, i % 2 ? '#c3e7ff10' : '#1b103321')
  for (let x = 145; x < w; x += 320) {
    lamp(x, 17, t)
    poly('#c8ffc00d', x - 43, 230, x + 43, 230, x + 60, 346, x - 70, 346)
  }
}
function bars(x: number, y: number, w: number, h: number, step = 15) {
  for (let i = 0; i < w; i += step) {
    box(x + i, y, 5, h, N)
    box(x + i, y, 1, h, L)
  }
  for (let i of [0, h * 0.44, h - 7]) {
    box(x, y + i, w, 7, N)
    box(x, y + i, w, 1, M)
  }
}
function win(x: number, y: number, w: number, h: number) {
  box(x - 6, y - 6, w + 12, h + 12, N)
  box(x, y, w, h, '#ff9977')
  for (let i = 0; i < h; i++) box(x, y + i, w, 1, 'rgba(118,59,159,' + (0.9 - (i / h) * 0.8) + ')')
  for (let i = 0; i < w; i += 11) box(x + i, y + h - 10 - (i % 29), 10, 10 + (i % 29), '#753e69')
  bars(x, y, w, h, 13)
  box(x - 8, y + h + 4, w + 16, 5, L)
  glow(x + w / 2, y + h * 0.54, w * 0.81, '#ff996328')
}
function poster(x: number, y: number, title: string) {
  box(x, y, 58, 69, B)
  box(x + 2, y + 2, 54, 65, '#cabfa4')
  box(x + 4, y + 5, 50, 14, '#ab425b')
  label(title, x + 29, y + 15, 8, '#fff7cf', true)
  for (let i = 0; i < 7; i++) box(x + 8, y + 24 + i * 5, 32 + ((i * 7) % 11), 2, '#6a6364')
  box(x + 15, y + 60, 27, 3, '#9a4756')
}
function gate(x: number, y: number, n: string) {
  box(x, y, 97, 231 - y, N)
  box(x + 5, y + 5, 87, 225 - y, B)
  box(x + 9, y + 9, 79, 218 - y, '#456371')
  box(x + 17, y + 17, 63, 42, N)
  box(x + 20, y + 20, 57, 36, M)
  bars(x + 19, y + 19, 59, 38, 13)
  box(x + 72, y + 84, 10, 4, Y)
  box(x + 26, y + 66, 44, 16, N)
  label(n, x + 48, y + 78, 10, F, true)
}
function bench(x: number, y: number, w: number) {
  for (let dx of [6, w - 11]) box(x + dx, y, 6, 25, N)
  box(x, y - 6, w, 12, '#202637')
  box(x, y - 8, w, 6, '#9c6a52')
  box(x, y - 8, w, 2, '#d19c64')
}
export const roommate = 110
export function cell(
  t: number,
  open: number,
  speaking = '',
  wilson = 'idle',
  away = 0,
  reading = false,
) {
  walls(640, t)
  win(70, 56, 121, 65)
  // Literas, mantas, cajones y la repisa del calendario.
  for (let j = 0; j < 2; j++) {
    const x = 49 + 97 * j
    box(x, 230, 88, 23, N)
    box(x + 2, 236, 83, 12, '#596375')
    box(x + 31, 240, 23, 5, B)
  }
  for (const y of [133, 239]) {
    box(38, y - 11, 201, 19, N)
    box(40, y - 14, 198, 12, '#adb39f')
    box(53, y - 19, 41, 9, F)
    box(134, y - 15, 97, 21, '#365978')
    box(134, y - 15, 97, 3, '#7696a1')
    for (let i = 0; i < 4; i++) box(139 + 22 * i, y - 12, 5, 16, '#557492')
    box(217, y - 10, 9, 4, F)
  }
  for (const x of [36, 236]) {
    box(x, 103, 8, 150, N)
    box(x, 103, 2, 149, L)
  }
  for (let j = 0; j < 4; j++) box(237, 132 + j * 22, 22, 5, N)
  box(258, 104, 4, 149, N)
  box(274, 147, 119, 7, N)
  box(277, 147, 111, 2, '#b59371')
  for (let j = 0; j < 5; j++) {
    box(279, 140 - 5 * j, 29 - j * 2, 5, [B, '#b36655', '#cab48d'][j % 3])
    box(282, 141 - 5 * j, 25 - j * 2, 2, '#ded3ab')
  }
  box(317, 72, 58, 67, N)
  box(319, 74, 54, 62, '#d6c69e')
  box(319, 74, 54, 13, '#a94951')
  label('HAMLET', 346, 84, 9, '#fff3cc', true, 'Title')
  for (let i = 0; i < 31; i++) {
    const x = 322 + (i % 7) * 7,
      y = 91 + Math.floor(i / 7) * 8
    box(x, y, 6, 6, '#b5997f')
    if (i < 23) poly('#853d48', x, y + 5, x + 5, y, x + 6, y + 1, x + 1, y + 6)
  }
  box(356, 144, 18, 3, '#fecb77')
  // Espejo, tuberías y lavabo.
  box(394, 43, 8, 188, B)
  box(395, 43, 2, 184, L)
  box(413, 87, 38, 50, N)
  box(416, 90, 32, 44, '#607e92')
  poly('#b8d1be68', 416, 123, 439, 90, 447, 90, 418, 134)
  box(431, 171, 7, 57, N)
  box(431, 193, 25, 6, N)
  box(405, 159, 57, 9, N)
  box(407, 159, 53, 6, '#aeb9b8')
  poly('#71879a', 410, 166, 459, 166, 448, 178, 419, 178)
  box(436, 146, 4, 13, L)
  box(427, 146, 11, 4, L)
  box(412, 153, 9, 6, '#a4ddd2')
  box(473, 61, 132, 171, N)
  box(482, 71, 114, 158, B)
  box(482, 153, 114, 72, '#25354b')
  c.save()
  c.beginPath()
  c.rect(479, 67, 121, 162)
  c.clip()
  box(479, 210, 121, 20, M)
  box(479, 89, 121, 4, '#536477')
  box(479, 134, 121, 2, L)
  actor(
    'hamWilson',
    537 + away * 92,
    226,
    wilson,
    away > 0 ? 3 : 0,
    wilson === 'key' ? Math.min(7, open * 9) : t * (away ? 8 : 3),
    1.29,
  )
  bars(481 + open * 116, 68, 121, 162, 14)
  box(484 + open * 116, 153, 18, 34, N)
  box(487 + open * 116, 157, 12, 24, M)
  box(491 + open * 116, 165, 4, 9, N)
  c.restore()
  box(511, 46, 53, 17, N)
  label('C–14', 537, 59, 11, Y, true)
  box(611, 145, 14, 25, N)
  box(615, 149, 6, 5, open ? T : P)
  poly('#ffb57022', 70, 121, 190, 121, 393, 359, 179, 359)
  for (let j = 0; j < 7; j++)
    poly('#14142d38', 113 + 20 * j, 229, 120 + 20 * j, 229, 235 + j * 20, 360, 225 + j * 20, 360)
  for (let i = 0; i < 24; i++)
    box(
      95 + ((i * 41 + t * 3) % 211),
      119 + ((i * 73 + t * (1 + (i % 3))) % 153),
      1,
      2,
      '#ffdeaa85',
    )
  glow(149, 114, 143, '#ffaf6a2c')
  const talk = speaking === 'Reclusa'
  actor(
    'hamCora',
    roommate,
    reading ? 238 : 251,
    reading ? 'sit' : talk ? 'talk' : speaking ? 'listen' : t % 8 < 3 ? 'look' : 'idle',
    3,
    reading ? 7 : t * 3,
    1.04,
  )
}
// En cada extremo se detienen antes de girar. El paso depende de la distancia recorrida.
function patrolWalk(
  key: string,
  t: number,
  left: number,
  right: number,
  y: number,
  z: number,
  speed: number,
) {
  const span = (right - left) / speed
  const loop = span + 0.86
  const time = t % (2 * loop)
  const going = time < loop
  const distance = Math.min(span, time % loop) * speed
  const moving = time % loop < span
  actor(
    key,
    going ? left + distance : right - distance,
    y,
    moving ? 'walk' : 'idle',
    going ? 3 : 1,
    moving ? distance / (5 * z) : t * 3,
    z,
  )
}
export function hall(t: number, clear = false, officeOpen = 0, solved = false) {
  walls(1280, t)
  // Galería superior, con luces de pasillo y reclusas detrás de la baranda.
  box(0, -114, 1280, 193, '#2b3750')
  for (let i = 0; i < 10; i++) {
    const x = 12 + i * 127
    box(x, -65, 106, 139, N)
    box(x + 5, -59, 96, 129, '#425b6d')
    bars(x + 9, -55, 87, 122, 11)
    box(x + 30, -83, 70, 15, B)
    label('D–' + (10 + i), x + 65, -72, 9, F, true)
    box(x + 109, -108, 14, 204, N)
    box(x + 109, -104, 3, 180, M)
    if (i % 2 === 0) lamp(x + 48, -97, t + 2)
  }
  patrolWalk('hamVale', t + 1, 58, 253, 66, 0.95, 31)
  actor('hamAmy', 382, 67, 'talk', 3, t * 3, 0.96)
  actor('hamKit', 427, 68, 'idle', 1, t * 3, 0.95)
  patrolWalk('hamDee', t + 5, 588, 896, 66, 0.94, 28)
  actor('p39_0', 990, 65, 'idle', 1, t * 4)
  bars(0, 25, 1280, 50, 19)
  box(0, 70, 1280, 14, N)
  box(0, 70, 1280, 3, M)
  for (let x = 190; x < 1280; x += 462) {
    box(x, 42, 99, 27, N)
    box(x + 2, 44, 95, 23, '#345868')
    label('BLOQUE  C', x + 49, 61, 15, F, true, 'Title')
  }
  for (let x = 0; x < 1280; x += 152) {
    poly(N, x, 81, x + 26, 81, x, 105)
    box(x + 10, 74, 5, 5, '#84787e')
  }
  // Planta baja y patio interior a contraluz.
  for (const [x, n] of [
    [21, 14],
    [162, 15],
    [320, 16],
    [764, 17],
    [914, 18],
  ]) {
    gate(x, 93, 'C–' + n)
    box(x + 104, 151, 14, 24, N)
    box(x + 108, 156, 6, 4, T)
    box(x + 107, 164, 8, 2, L)
  }
  for (const x of [153, 430, 809, 1096]) lamp(x, 88, t + 1)
  box(0, 262, 1280, 3, '#d7ab60')
  box(0, 310, 1280, 3, '#d7ab60')
  for (let x = 50; x < 1140; x += 110) poly('#ffd479a6', x, 279, x + 12, 286, x, 293, x + 5, 286)
  // Puesto de control con monitor, señal de acceso y consola.
  box(478, 88, 246, 142, N)
  box(485, 95, 232, 130, '#536677')
  box(491, 99, 220, 85, N)
  box(495, 103, 212, 77, '#18293d')
  for (let j = 0; j < 4; j++) {
    const x = 503 + 49 * j
    box(x, 110, 43, 28, M)
    box(x + 2, 112, 39, 24, '#25606b')
    for (let k = 0; k < 7; k++) box(x + 3, 115 + k * 3, 36, 1, '#6aceb56d')
    box(x + 8 + ((j * 11 + Math.floor(t * 7)) % 26), 124, 3, 6, T)
  }
  actor('p39_0', 646, 212, clear ? 'talk' : 'idle', 1, t * 3, 1.04)
  box(494, 180, 217, 45, '#304257')
  box(511, 153, 42, 28, N)
  box(515, 157, 34, 17, '#356166')
  for (let j = 0; j < 4; j++) box(518, 161 + j * 3, 24 - j * 3, 1, T)
  for (let x = 540; x < 711; x += 60) box(x, 103, 4, 76, '#6c8396')
  poly('#a6f7e61b', 498, 103, 531, 103, 501, 180, 495, 180)
  poly('#c4ffee1f', 654, 103, 685, 103, 637, 180, 606, 180)
  box(485, 179, 232, 7, N)
  box(486, 179, 230, 2, L)
  box(546, 192, 117, 22, N)
  label('CONTROL   /   C', 604, 207, 11, F, true)
  box(693, 191, 15, 25, N)
  box(696, 194, 9, 8, clear ? T : P)
  glow(701, 198, 24, clear ? '#6ee4a385' : '#fb495570')
  // Unas internas caminan por el fondo. Las demás conversan y juegan a las cartas.
  bench(282, 224, 122)
  bench(826, 226, 109)
  actor('hamRae', 311, 231, 'sit', 3, 7, 0.94)
  actor('hamTina', 424, 238, 'idle', 3, t * 4, 0.93)
  patrolWalk('hamJo', t + 3, 50, 230, 237, 0.85, 29)
  actor('hamMar', 840, 247, t % 8 < 2 ? 'drink' : 'idle', 3, t % 8 < 2 ? (t % 8) * 4 : t * 3, 0.96)
  actor('hamCora', 917, 249, t % 8 < 2 ? 'listen' : 'talk', 1, t * 3, 0.93)
  for (const x of [352, 880]) {
    box(x - 4, 223, 8, 26, N)
    box(x - 15, 247, 30, 4, B)
    box(x - 34, 215, 68, 10, N)
    box(x - 34, 214, 68, 4, '#a17b60')
    if (x === 352) {
      box(324, 200, 39, 15, '#33263c')
      box(325, 199, 37, 14, '#f7e6bc')
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 4; j++)
          box(
            327 + 3 * i,
            200 + j * 3,
            2,
            2,
            [2, 6, 8, 9, 16, 18, 23].includes(i + 6 * j) ? N : '#c4af96',
          )
      for (let j = 0; j < 5; j++) box(347, 201 + j * 2, 11 - (j % 3), 1, '#907b72')
      if (solved) for (let i = 0; i < 5; i++) box(327 + i * 3, 206, 2, 2, '#314c70')
      const dx = solved ? 0 : Math.round(3 * Math.sin(t * 4))
      for (let n = 0; n < 12; n++)
        box(329 + n + dx, 207 - n, 3, 3, n === 0 ? N : n > 9 ? P : '#ffb936')
      box(318, 209, 13 + dx, 5, '#8f4339')
      box(327 + dx, 203, 8, 8, '#783935')
      box(327 + dx, 203, 7, 6, '#ba6950')
      box(328 + dx, 204, 5, 2, '#e29168')
      continue
    }
    for (let j = 0; j < 4; j++) box(x - 19 + 10 * j, 212 - (j % 2), 7, 3, j % 2 ? F : '#bd6166')
  }
  poster(1036, 123, 'SILENCIO')
  gate(1128, 93, 'A–01')
  if (officeOpen > 0) {
    box(1132, 99, 89 * officeOpen, 130, N)
    box(1133, 101, 85 * officeOpen, 124, '#eaaf78')
    box(1133, 176, 85 * officeOpen, 49, '#694353')
    glow(1142 + officeOpen * 34, 169, 91, 'rgba(255,173,91,' + 0.46 * officeOpen + ')')
  }
  box(1088, 87, 169, 23, N)
  label('ORIENTACIÓN   →', 1172, 103, 12, T, true)
}
export function bills() {
  for (let i = 0; i < 3; i++) {
    box(193 + i * 5, 225 - i * 3, 23, 5, '#447759')
    box(193 + i * 5, 224 - i * 3, 23, 3, '#91eda4')
    box(201 + i * 5, 224 - i * 3, 4, 5, F)
  }
}
export function shop(t: number, panic = false, reaction = 1) {
  walls(640, t, true)
  win(426, 91, 113, 97)
  glassDoor(14, 109, 52, 121, '#728593', 'ENTRADA')
  glassDoor(562, 102, 52, 128, '#546d80', 'SALIDA')
  box(88, 58, 283, 62, '#221e3b')
  box(93, 63, 273, 52, '#6e244d')
  label('PAYDAY  LOAN', 230, 103, 39, '#ffd1a1', true, 'Title')
  for (let i = 0; i < 2; i++) {
    box(98 + i * 173, 134, 80, 50, '#233148')
    label(i ? 'OPEN' : 'CASH', 138 + i * 173, 167, 23, i ? T : P, true, 'Title')
  }
  box(370, 73, 55, 159, '#463440')
  poster(370, 97, 'TARIFAS')
  // Cámara anclada al techo, cajas de formularios y bandeja de atención.
  box(535, 36, 4, 25, N)
  poly(N, 512, 63, 545, 50, 550, 64, 518, 78)
  poly('#a19ca1', 511, 62, 542, 49, 546, 58, 515, 71)
  box(511, 65, 6, 9, N)
  box(521, 67, 3, 2, Math.sin(t * 3) > 0 ? '#ff5360' : '#913241')
  for (let j = 0; j < 3; j++) {
    box(286, 194 + j * 11, 43, 10, N)
    box(289, 196 + j * 11, 37, 5, j === 1 ? '#c9c8a5' : '#a8a998')
    box(299, 197 + j * 11, 12, 2, '#697281')
  }
  // Caja auxiliar, archivador y panel de turnos.
  box(91, 190, 79, 37, B)
  for (let j = 0; j < 12; j++) {
    const y = 193 + ((j * 7) % 8)
    box(94 + j * 6, y, 5, 223 - y, ['#bc8060', '#7ca699', '#c3b28b'][j % 3])
    box(95 + j * 6, y + 4, 3, 6, F)
  }
  box(440, 54, 64, 29, N)
  label('TURNO', 457, 71, 8, F, true)
  label('28', 488, 76, 21, '#ff896c', true, 'Title')
  for (let i = 0; i < 2; i++) {
    const x = 206 + i * 63
    box(x, 121, 25, 15, N)
    label('0' + (i + 1), x + 12, 132, 10, T, true)
  }
  actor('andrew', 298, 233, panic ? 'idle' : 'talk', panic ? 1 : 0, t * 3, 0.86)
  box(269, 206, 41, 19, N)
  box(271, 208, 37, 14, '#516078')
  box(286, 224, 6, 4, B)
  box(311, 215, 19, 11, '#adc0b2')
  box(315, 218, 11, 3, N)
  // Sala de espera, sendero de salida libre en primer plano.
  box(418, 207, 127, 32, N)
  for (let i = 0; i < 3; i++) {
    box(420 + 42 * i, 209, 39, 25, '#367176')
    box(420 + 42 * i, 209, 39, 3, '#77ada0')
    box(424 + 42 * i, 239, 4, 8, B)
  }
  for (let i = 0; i < 4; i++) box(399, 296 + i * 8, 117, 3, '#976067')
  const k = panic ? reaction : 0
  actor('alex', 461 + 25 * k, 254, panic ? 'idle' : 'phone', panic ? 1 : 0, t * 3, 0.94)
  actor(
    'jen',
    512 + 20 * k,
    249,
    panic ? 'walk' : 'talk',
    panic && k < 1 ? 3 : 1,
    panic ? k * 7 : t * 4,
    0.92,
  )
  actor('luis', 420 + 24 * k, 259, panic ? 'idle' : 'talk', panic ? 1 : 3, t * 3.4, 0.95)
  for (const x of [12, 552]) {
    box(x, 264, 70, 24, '#61344b')
    for (let j = 0; j < 5; j++) box(x + 3, 267 + j * 4, 64, 1, '#a05d56')
  }
  box(11, 60, 56, 17, '#31384a')
  label('24 HRS', 39, 72, 10, '#ffbf8f', true)
  for (let i = 0; i < 4; i++) {
    box(99 + i * 66, 65, 48, 2, '#ffb075')
    box(99 + i * 66, 110, 48, 2, '#ffb075')
  }
  glow(201, 88, 129, '#ff966420')
  poly('#ffbd8130', 427, 188, 538, 188, 603, 323, 539, 323)
  for (let x of [397, 548]) {
    box(x, 225, 4, 39, '#a9a1a6')
    box(x - 4, 262, 12, 3, '#523f50')
  }
  box(397, 235, 151, 2, '#ba6271')
}
export function counter() {
  box(85, 232, 282, 44, '#482341')
  box(90, 237, 272, 34, '#8d4c50')
  for (let x = 105; x < 355; x += 21) box(x, 241, 3, 26, '#733748')
  box(81, 227, 290, 10, '#4a2b40')
  box(81, 227, 290, 3, '#ffbd83')
  box(88, 270, 275, 5, '#291f33')
  for (const x of [173, 252, 338]) {
    box(x, 127, 3, 100, '#3d465a')
    box(x, 128, 1, 96, '#b4babc')
  }
  poly('#a7ebff21', 176, 128, 201, 128, 181, 196, 176, 196)
  box(255, 128, 83, 97, '#beffff10')
  box(260, 242, 82, 22, '#352b42')
  label('MONEY ORDERS', 301, 257, 10, Y, true, 'Title')
  box(184, 226, 55, 3, '#956e5d')
  box(187, 227, 49, 2, '#3a2637')
  box(342, 211, 9, 16, B)
  box(344, 203, 2, 11, F)
  box(347, 206, 2, 9, P)
  box(110, 205, 44, 22, B)
  box(114, 209, 36, 10, T)
  label('0.00', 132, 217, 8, N, true)
}
export function palm(x: number, y: number, h: number) {
  for (let i = 0; i < h; i++) box(x + Math.sin((i / h) * 2) * 7, y - i, 5, 2, N)
  for (let d of [-1, 1])
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 37 - j * 3; i++)
        box(x + 7 + d * i, y - h - i * 0.7 + j * i * 0.24 + (i * i) / 40, 2, 3 + (i % 4), N)
}
export function car(x: number, y: number, t: number) {
  lateral(c, x + 64, y + 9, 0.365, true, t)
}
function glassDoor(x: number, y: number, w: number, h: number, col: string, sign: string) {
  box(x - 4, y - 5, w + 8, h + 9, N)
  box(x, y, w, h, '#ab9e83')
  box(x + 3, y + 4, w - 6, h - 8, col)
  poly('#e8c3a83c', x + 4, y + 7, x + 15, y + 7, x + w - 4, y + 58, x + w - 4, y + 76)
  box(x + 4, y + h * 0.54, w - 8, 3, '#ada297')
  box(x + w - 12, y + h * 0.58, 4, 16, Y)
  box(x - 4, y + h - 3, w + 8, 5, '#7c7b84')
  box(x - 3, y - 20, w + 6, 14, N)
  label(sign, x + w / 2, y - 10, 8, T, true)
}
function openWindow(x: number, y: number, w: number, h: number) {
  box(x - 5, y - 4, w + 10, h + 8, N)
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  gradientAt(x, y, w, h, ['#54618b', '#ee8270', '#ffce8c'])
  // Las dos hojas comparten el horizonte. Recortar incluso la última fachada.
  for (let i = 0; i < w; i += 17) {
    const height = 13 + ((i * 7 + x) % 28)
    box(x + i, y + h - height, 16, height, '#63506c')
    for (let j = 5; j < height; j += 9) box(x + i + (j % 2 ? 3 : 8), y + h - j, 4, 3, '#ffba77')
  }
  poly('#fff2c73d', x + 9, y, x + 23, y, x + w - 5, y + h, x + w - 16, y + h)
  c.restore()
  box(x + w / 2 - 2, y, 4, h, '#3f3449')
  box(x, y + h * 0.58, w, 3, '#3f3449')
  box(x - 6, y + h, w + 12, 5, '#cdb39f')
}
function gradientAt(x: number, y: number, w: number, h: number, colors: string[]) {
  const g = c.createLinearGradient(0, y, 0, y + h)
  colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col))
  c.fillStyle = g
  c.fillRect(x, y, w, h)
}
function mug(x: number, y: number, t: number, col = '#ebd9a6') {
  box(x - 6, y + 6, 19, 2, '#86504d')
  box(x, y, 9, 7, col)
  box(x + 9, y + 1, 4, 5, col)
  box(x + 10, y + 2, 2, 3, '#825651')
  box(x + 1, y, 7, 1, '#5d3c36')
  for (let i = 0; i < 3; i++) box(x + 4 + Math.sin(t * 2 - i) * 2, y - 4 - i * 3, 2, 2, '#fbe0bc48')
}
function booth(x: number, y: number, t: number, busy: boolean) {
  box(x, y - 55, 122, 58, N)
  box(x + 3, y - 53, 116, 47, '#a54e57')
  box(x + 3, y - 53, 116, 4, '#d9876a')
  for (let i = 0; i < 7; i++) box(x + 9 + 16 * i, y - 48, 2, 39, '#773d52')
  box(x + 1, y - 11, 120, 20, '#562e46')
  box(x + 3, y - 11, 116, 8, '#c96567')
  box(x + 13, y + 9, 9, 9, N)
  box(x + 98, y + 9, 9, 9, N)
  if (busy) {
    actor('clientes', x + 21, y + 20, 'teresa', 3, t * 2.6, 1.08)
    actor('clientes', x + 102, y + 20, 'rene', 1, 4 + t * 2.2, 1.08)
  }
  box(x + 54, y + 6, 9, 29, '#494450')
  box(x + 31, y + 34, 55, 4, N)
  box(x + 24, y + 1, 72, 9, '#723e3d')
  box(x + 23, y - 3, 74, 7, '#e5bb87')
  mug(x + 39, y - 10, t)
  box(x + 52, y - 5, 16, 3, '#e4d2af')
  if (busy) {
    mug(x + 76, y - 10, t + 1, '#6ebac0')
    box(x + 55, y - 8, 11, 3, '#ab5a34')
    box(x + 56, y - 9, 9, 2, Y)
  }
}
export const cafeName = "Rosita's Cuban Cafe"
export function cafe(t: number, busy = true) {
  walls(640, t, true)
  gradientAt(0, 229, 640, 131, ['#9c7970', '#bc9b83', '#69525e'])
  for (let row = 0; row < 9; row++) {
    for (let i = 0; i < 22; i++)
      if ((row + i) % 2) {
        box(i * 30 - (row % 2) * 15, 231 + row * 16, 29, 15, '#624d5b45')
      }
  }
  box(0, 146, 640, 7, '#dfba87')
  box(0, 153, 640, 48, '#60565a')
  for (let x of [27, 191]) {
    openWindow(x, 62, 145, 86)
    box(x - 5, 57, 155, 6, '#552e40')
    for (let j = 0; j < 3; j++) box(x, 63 + j * 4, 145, 2, '#d6a179')
  }
  box(362, 60, 163, 68, '#2e2237')
  box(366, 64, 155, 60, '#31494c')
  label(cafeName.toUpperCase(), 443, 81, 14, Y, true, 'Title')
  for (let i = 0; i < 3; i++) {
    label(['ESPRESSO', 'TOSTADAS', 'JUGO'][i], 379, 96 + i * 10, 7)
    label(['2.50', '4.00', '3.50'][i], 505, 96 + i * 10, 7, F, true)
  }
  glassDoor(542, 83, 65, 146, '#658187', 'SALIDA')
  booth(36, 213, t, busy)
  // Macetero y hojas frente a la pared, fuera del camino hacia la salida.
  box(297, 224, 33, 5, N)
  poly('#713748', 298, 203, 327, 203, 323, 227, 302, 227)
  box(300, 207, 21, 4, '#d2845e')
  for (let i = -4; i <= 4; i++) {
    const x = 311 + i * 6,
      y = 153 + Math.abs(i) * 7
    poly(i % 2 ? '#244e48' : '#3c7163', 311, 207, x - 5, y + 7, x, y, x + 6, y + 10)
    poly('#80a668', 311, 205, x, y + 2, x + 3, y + 9)
  }
  box(295, 202, 34, 5, '#e5a26f')
  // Banco lateral y mesa anclados al piso durante todo el recuerdo y la salida.
  box(159, 159, 16, 77, N)
  box(162, 160, 11, 60, '#ab4a53')
  box(162, 160, 11, 4, '#ff9972')
  box(163, 211, 43, 18, N)
  box(165, 211, 39, 10, '#c2525c')
  box(165, 211, 39, 3, '#fa8c70')
  for (const x of [166, 197]) box(x, 228, 6, 11, N)
  box(252, 191, 8, 44, N)
  box(234, 234, 43, 5, N)
  box(222, 182, 70, 12, N)
  box(222, 182, 70, 6, '#e6a578')
  mug(239, 175, t)
  box(259, 179, 18, 3, F)
  // Barra, cafetera y vasos de distinta altura.
  // La barista se mueve detrás de la cafetera.
  const travel = Math.sin(t * 0.56)
  actor(
    'coral',
    424 + 39 * travel,
    218,
    Math.abs(travel) > 0.86 ? 'talk' : 'walk',
    Math.abs(travel) > 0.86 ? 0 : Math.cos(t * 0.56) > 0 ? 3 : 1,
    t * 6,
    1.04,
  )
  box(342, 194, 174, 53, '#3a2b40')
  box(345, 200, 168, 46, '#a47759')
  for (let i = 0; i < 8; i++) box(350 + i * 21, 202, 2, 43, '#795748')
  box(335, 184, 186, 13, N)
  box(335, 184, 186, 4, '#e3b78c')
  box(389, 154, 47, 30, '#293043')
  box(392, 157, 41, 11, '#acb6b5')
  box(399, 171, 28, 4, '#899797')
  box(402, 175, 6, 8, '#e3ccb0')
  box(417, 175, 6, 8, '#e3ccb0')
  for (let i = 0; i < 4; i++) mug(456 + i * 13, 177, t + i, '#edb779')
  for (let x of [368, 475]) {
    box(x, 239, 6, 27, N)
    box(x - 9, 266, 24, 3, '#32293e')
    box(x - 12, 234, 30, 8, '#693c4b')
    box(x - 12, 233, 30, 3, '#cc786e')
  }
  if (busy) {
    actor('clientes', 372, 256, 'cesar', 3, t * 2, 1.21)
    mug(382, 178, t + 2)
    actor('clientes', 479, 256, 'ana', 1, t * 1.9, 1.18)
  }
  box(339, 171, 16, 13, N)
  box(341, 173, 12, 8, '#6c7e80')
  box(345, 168, 9, 3, F)
  for (let x of [445, 452]) {
    box(x, 173, 5, 11, x === 445 ? '#ad4744' : '#e3a84d')
    box(x + 1, 170, 3, 4, '#eee3bd')
  }
  poly('#ffdb9a16', 27, 151, 340, 151, 526, 356, 139, 356)
  for (let x of [130, 305, 461]) {
    box(x, 32, 2, 25, N)
    poly('#311f37', x - 9, 51, x + 10, 51, x + 19, 67, x - 19, 67)
    box(x - 15, 67, 30, 3, Y)
    glow(x, 68, 52, '#ffe3a938')
  }
}

export function skyline(camera: number, t: number, chase = false, trees = true) {
  gradient(0, 360, ['#38245c', '#a94e7b', '#ffa17e', '#f6bd8d'])
  const sun = chase ? 478 : 485
  poly(
    '#ffd5a0',
    sun - 28,
    88,
    sun - 18,
    78,
    sun + 18,
    78,
    sun + 28,
    88,
    sun + 28,
    124,
    sun + 18,
    134,
    sun - 18,
    134,
    sun - 28,
    124,
  )
  for (let i = 0; i < 11; i++) {
    const x = ((i * 163 - camera * 0.13 + 960) % 960) - 100
    box(x, 74 + ((i * 29) % 64), 36 + ((i * 17) % 53), 3, '#fbc9a649')
    box(x + 17, 79 + ((i * 29) % 64), 46 + ((i * 13) % 31), 2, '#fbc9a636')
  }
  for (let i = 0; i < 48; i++) {
    const x = i * 38 - r(camera * 0.19) - 70
    const h = 37 + ((i * 47) % 113)
    box(x, 241 - h, 36, h, '#67456c')
    box(x + 3, 244 - h, 29, 4, '#976079')
    for (let j = 8; j < h - 4; j += 12)
      for (let k = 0; k < 3; k++)
        if ((i + j + k) % 4)
          box(x + 5 + k * 9, 241 - h + j, 4, 4, (i + j) % 2 ? '#ffad72' : '#be7b8f')
  }
  // Base continua bajo los edificios, también visible entre fachadas.
  box(0, 241, 640, 119, '#493153')
  if (!trees) return
  box(0, 252, 640, 5, '#30233d')
  for (let i = 0; i < 16; i++) {
    const x = i * 180 - r(camera * 0.43) + 36
    box(x - 8, 250, 22, 5, N)
    palm(x, 254, 100 + ((i * 53) % 66))
  }
}
function pavement(w: number) {
  box(0, 255, w, 105, '#685d6d')
  box(0, 260, w, 5, '#bea18f')
  box(0, 309, w, 8, '#b5a29c')
  box(0, 317, w, 5, N)
  box(0, 322, w, 38, '#352f46')
  for (let i = 0; i < w; i += 53) {
    box(i, 265, 1, 44, '#473e524c')
    box(i + 8, 329, 25, 2, '#bf926d')
  }
  for (let j of [278, 296]) box(0, j, w, 1, '#a58e8940')
  for (let i = 0; i < w / 2; i++)
    box((i * 137) % w, 263 + ((i * 37) % 45), 2 + (i % 6), 1, '#d3ad951e')
}
function facade(x: number, y: number, w: number, name: string, base: string, trim: string) {
  box(x - 3, y - 6, w + 6, 263 - y, '#261c32')
  box(x, y, w, 255 - y, base)
  box(x, y, w, 5, trim)
  box(x, y + 23, w, 3, '#624659')
  box(x + 10, y + 7, w - 20, 39, '#33263b')
  box(x + 13, y + 10, w - 26, 33, '#73445a')
  label(name, x + w / 2, y + 35, Math.min(28, w / 8), '#ffe5b6', true, 'Title')
  for (let j = y + 51; j < 253; j += 13) box(x, j, w, 1, '#2b23321e')
  for (let i = 0; i < w; i += 21) box(x + i, 248, 2, 6, trim)
}
function awning(x: number, y: number, w: number, color: string) {
  for (let i = 0; i < w; i += 18) {
    poly(
      (i / 18) % 2 ? '#e2b493' : color,
      x + i,
      y,
      x + i + 18,
      y,
      x + i + 23,
      y + 19,
      x + i + 5,
      y + 19,
    )
  }
  box(x + 5, y + 19, w + 3, 4, '#603b4c')
}
function streetLamp(x: number, y: number, t: number) {
  box(x, y - 129, 4, 129, '#463747')
  box(x + 1, y - 130, 33, 3, '#64545e')
  box(x + 23, y - 130, 15, 6, '#eed2a2')
  box(x - 4, y - 5, 12, 5, '#514a56')
  glow(x + 30, y - 125, 35, '#ffc77a35')
}
export function avenue(camera: number, t: number) {
  skyline(camera, t)
  c.save()
  c.translate(-camera, 0)
  pavement(1180)
  facade(30, 96, 346, cafeName.toUpperCase(), '#bd8973', '#f0c38c')
  glassDoor(113, 160, 63, 94, '#827c88', 'CAFÉ')
  openWindow(43, 166, 62, 74)
  openWindow(201, 164, 153, 75)
  awning(40, 143, 312, '#b85f68')
  facade(391, 122, 220, 'LAVANDERÍA', '#a0a8a2', '#d6bc9f')
  glassDoor(472, 179, 53, 75, '#687f8c', 'OPEN')
  openWindow(405, 179, 56, 66)
  openWindow(539, 179, 57, 66)
  facade(635, 90, 421, 'PAYDAY LOAN', '#bc9480', '#ffd9a3')
  openWindow(655, 161, 147, 87)
  glassDoor(813, 151, 65, 103, '#536a83', 'OPEN')
  openWindow(898, 161, 138, 87)
  label('CASH', 730, 200, 25, '#ffb0a2', true, 'Title')
  label('LOANS', 967, 199, 25, '#ffe2b3', true, 'Title')
  for (let x of [376, 611, 1103]) streetLamp(x, 259, t)
  for (let x of [390, 602, 1095]) {
    box(x, 248, 17, 15, '#94614f')
    for (let i = 0; i < 14; i++)
      box(x + ((i * 7) % 25) - 4, 222 + ((i * 13) % 24), 5, 7, i % 2 ? '#697d69' : '#86a084')
  }
  c.restore()
}
function roof(x: number, end: number, y: number, color: string) {
  const w = end - x
  box(x, y, w, 360 - y, '#272337')
  gradientAt(x + 2, y + 5, w - 4, 360 - y - 5, [color, '#4d4158'])
  box(x - 2, y, w + 4, 6, '#b9a194')
  box(x, y + 1, w, 1, '#f4c69a')
  for (let i = y + 15; i < 360; i += 12) box(x, i, w, 1, '#2c263e30')
  for (let k = 18; k < w - 48; k += 72) {
    box(x + k, y + 24, 45, 45, '#28253c')
    box(x + k + 3, y + 27, 39, 39, '#9a6277')
    poly('#efb38c36', x + k + 3, y + 27, x + k + 13, y + 27, x + k + 41, y + 53, x + k + 41, y + 63)
    box(x + k + 21, y + 27, 3, 40, '#4d3d56')
    box(x + k + 3, y + 45, 38, 3, '#4d3d56')
    box(x + k - 2, y + 69, 49, 4, '#977a83')
  }
}
function acUnit(x: number, y: number, w: number) {
  box(x - 2, y - 25, w + 4, 27, '#4b4b58')
  box(x, y - 24, w, 22, '#8a8d95')
  box(x, y - 24, w, 2, '#c6b7b0')
  for (let i = 3; i < w - 5; i += 5) box(x + i, y - 20, 2, 16, '#525569')
}
function ladder(x: number, top: number, bottom: number) {
  for (let i = top; i <= bottom; i += 9) box(x, i, 16, 3, '#daab7a')
  for (let dx of [0, 15]) {
    box(x + dx, top - 3, 3, bottom - top + 6, '#a87561')
    box(x + dx, top - 3, 1, bottom - top + 6, Y)
  }
}
export function street(camera: number, t: number) {
  skyline(camera, t, true)
  c.save()
  c.translate(-camera, 0)
  pavement(WORLD)
  // Distrito de comercios, patio de servicio y tejados de alturas distintas.
  for (let i = 0; i < WORLD / 285; i++) {
    const x = i * 285 + 10
    if (x < camera - 280 || x > camera + 645) continue
    box(x, 192 - ((i * 43) % 65), 259, 68 + ((i * 43) % 65), '#7a6079')
    box(x - 3, 190 - ((i * 43) % 65), 265, 5, '#ac8490')
    for (let j = 12; j < 240; j += 46) {
      box(x + j, 211 - ((i * 43) % 65), 30, 34, '#45405a')
      box(x + j + 2, 213 - ((i * 43) % 65), 26, 30, '#a67580')
    }
  }
  box(10, 104, 236, 151, '#b08a7a')
  box(4, 98, 247, 8, '#d3a58e')
  for (let y = 121; y < 254; y += 19) box(10, y, 236, 1, '#6f5b6540')
  box(41, 139, 79, 24, '#563747')
  label('SERVICIO', 80, 155, 13, '#e4be9b', true, 'Title')
  glassDoor(55, 166, 58, 88, '#68737e', 'SALIDA')
  // Conducto de servicio con la rejilla levantada.
  box(163, 187, 71, 73, '#674953')
  box(162, 184, 70, 74, '#343142')
  box(166, 188, 62, 67, '#697383')
  box(169, 191, 56, 35, '#171426')
  poly('#38324a', 169, 191, 225, 191, 216, 200, 178, 200)
  box(169, 227, 56, 26, '#45475f')
  for (let j = 0; j < 4; j++) box(172, 230 + j * 6, 50, 2, '#898892')
  box(160, 223, 74, 5, '#a4a2a1')
  box(159, 181, 76, 6, '#c9b4a7')
  for (const i of [166, 221]) {
    box(i, 176, 8, 8, '#534654')
    box(i + 2, 177, 4, 3, '#baa497')
  }
  box(288, 261, 63, 40, '#3e655f')
  box(284, 254, 72, 9, '#708b78')
  box(299, 277, 40, 3, '#8fa58c')
  for (let [i, b] of ROOFS.entries()) {
    if (b.end < camera || b.start > camera + 645) continue
    roof(b.start, b.end, b.height, ['#9f777f', '#a78d81', '#857f91', '#a78383', '#587186', '#458784', '#427085'][i])
    if (i === 3) {
      box(b.start + 123, b.height + 49, 144, 49, N)
      box(b.start + 127, b.height + 53, 136, 41, '#6c3958')
      label('OCEAN   VIEW', b.start + 195, b.height + 82, 24, '#ffbc97', true, 'Title')
      box(b.start + 137, b.height + 87, 114, 2, T)
    }
  }
  for (const l of LINKS) {
    if (l.kind === 'vault') {
      const x = l.start + 23,
        y = l.from
      if (y === GROUND) {
        for (let k of [0, 36]) {
          box(x + k, y - 33, 5, 33, N)
          box(x + k - 4, y - 3, 14, 3, N)
          box(x + k, y - 35, 5, 5, Y)
          glow(x + k, y - 35, 12, '#ff992c99')
        }
      } else {
        acUnit(x, y - 1, 45)
        for (let j = 0; j < 3; j++) box(x + 15, y - 6 - j * 4, 24, 2, '#424058')
      }
      box(x - 4, y - 30, 54, 12, N)
      for (let i = 0; i < 4; i++)
        poly(
          Y,
          x - 2 + i * 12,
          y - 20,
          x + 3 + i * 12,
          y - 28,
          x + 10 + i * 12,
          y - 28,
          x + 5 + i * 12,
          y - 20,
        )
    } else if (l.kind === 'climb') {
      // La escalera ocupa el muro lateral del siguiente edificio.
      box(l.start + 16, l.to, l.end - l.start - 16, l.from - l.to, '#64546a')
      box(l.start + 18, l.to, l.end - l.start - 18, 4, '#d5a58b')
      ladder(l.start - 5, l.to - 2, l.from - 2)
    } else {
      // Escalera de emergencia, con peldaños que siguen el descenso del jugador.
      for (let i = 0; i <= 13; i++) {
        const xx = l.start + i * 10
        const yy = l.from + (l.to - l.from) * (i / 13)
        box(xx, yy, 14, 4, '#c3a598')
        box(xx + 2, yy + 4, 2, 10, '#584a5d')
        if (i % 3 === 0) box(xx, yy - 22, 3, 22, '#b3a1a0')
        if (i < 13) poly('#827785', xx, yy - 24, xx + 11, yy - 15, xx + 11, yy - 12, xx, yy - 21)
      }
    }
  }
  for (const b of ROOFS) {
    if (GAPS.some((g) => g.start === b.end)) {
      box(b.end - 52, b.height - 3, 52, 3, Y)
      for (let k = 0; k < 3; k++) {
        const xx = b.end - 47 + k * 14,
          yy = b.height + 15
        poly('#39273e', xx - 3, yy - 8, xx + 13, yy, xx - 3, yy + 8)
        poly(Y, xx, yy - 5, xx + 10, yy, xx, yy + 5)
      }
    }
    box(b.start, b.height, 16, 2, '#e9c78c')
    box(b.start + 87, b.height - 6, 62, 6, B)
    box(b.start + 169, b.height - 38, 5, 36, '#474158')
    box(b.start + 150, b.height - 34, 42, 2, '#a9838d')
    box(b.start + 156, b.height - 25, 30, 2, '#776a82')
  }
  streetLamp(3045, GROUND, t)
  // Fachadas del mercado en la salida de la escalera.
  for(let i=0;i<3;i++){
    const x=4456+i*239
    if(x<camera-236 || x>camera+640)continue
    const color=['#357c7d','#ab4a57','#674567'][i]
    box(x,159,234,102,color)
    box(x,156,234,5,'#ffd496')
    box(x+6,163,222,25,N)
    label(['EL SOL   •   FRUTERÍA','LA ESQUINA','FLORES   •   24 H'][i],x+117,182,17,i===1?'#f9a9bd':Y,true,'Title')
    for(let j=0;j<4;j++){
      const dx=x+9+j*54
      box(dx,200,50,52,'#312e49')
      box(dx+3,203,44,41,'#755466')
      box(dx+4,207,43,2,'#fec484')
      for(let k=0;k<7;k++){
        box(dx+4+k*6,230-k%3*5,5,10+k%3*5,k%2?'#bd664d':'#d38a4f')
        box(dx+4+k*6,225-k%3*5,5,5,'#619570')
      }
      box(dx,239,50,10,'#704551')
      box(dx,239,50,3,'#c99068')
    }
    for(let j=0;j<13;j++){
      box(x+j*18,190,18,12,j%2?color:'#ffe0ac')
      box(x+j*18,202,18,5,j%2?N:'#d39173')
    }
  }
  streetLamp(4730, GROUND, t)
  box(3702,263,175,28,N)
  label('MERCADO DEL SOL',3789,283,17,Y,true,'Title')
  for(let i=0;i<16;i++) box(4015+i*18,248,18,14,i%2?F:'#ba5060')
  box(END - 150, 207, 105, 17, '#343149')
  label('AVENIDA   →', END - 97, 219, 10, T, true)
  c.restore()
}
export function alarm(t: number) {
  if (Math.sin(t * 10) > 0) {
    box(601, 50, 9, 5, '#ff5e72')
    glow(604, 53, 74, '#ff2a644c')
  }
}

export function dust(x: number, y: number, k: number) {
  for (let i = 0; i < 10; i++)
    box(
      x + (i % 2 ? 1 : -1) * (7 + i * 3 * k),
      y - 2 - (i + 4) * Math.sin(Math.PI * k),
      4 - k * 3,
      2,
      i % 2 ? '#ffdfae99' : '#eddcc5b3',
    )
}
export function routeMeter(x: number, cop: number, pressure: number) {
  const at = (pos: number) => 228 + Math.max(0, (pos - START) / (END - START)) * 184
  box(216, 14, 208, 14, '#130e20cb')
  box(228, 20, 184, 2, '#514860')
  box(228, 20, at(x) - 228, 2, T)
  for (const gap of GAPS) box(at(gap.start), 18, 3, 6, Y)
  box(411, 16, 2, 10, F)
  box(413, 16, 5, 4, F)
  if (cop >= START) box(at(cop) - 2, 18, 5, 6, pressure > 0 ? '#ff3048' : P)
  const px = at(x)
  poly(T, px - 4, 21, px, 16, px + 4, 21, px, 26)
}

export function portrait(key: string, x: number, y: number, size: number) {
  const im = imageFor(key + 'face')
  if (im) {
    c.drawImage(im, x, y, size, size)
    return
  }
  warnMissing(key + 'face')
  const badge: Record<string, string> = {
    radio0: 'J',
    radio1: 'L',
    radio2: 'C',
    radio3: 'B',
    radio4: 'D',
    radio19: 'R',
    radio32: 'K',
  }
  c.save()
  box(x, y, size, size, '#493659')
  label(
    badge[key] ?? key[0].toUpperCase(),
    x + size / 2,
    y + size * 0.68,
    size * 0.5,
    '#fff2bf',
    true,
  )
  c.restore()
}

// Encuentro frente al motel. El mismo atlas que usa el prólogo jugable.
export function meeting(t: number) {
  pier(t)
  coupe()
  menuActors(t)
}
export function pier(t: number) {
  skyline(65 + Math.sin(t * 0.14) * 28, t, false, false)
  box(0, 0, 640, 258, '#22155058')
  // Luces de los apartamentos y el muelle.
  for (let i = 0; i < 78; i++) {
    const x = (i * 73 + 7) % 640
    const y = 8 + ((i * 31) % 71)
    box(x, y, 1 + (i % 2), 1, Math.sin(t + i) > 0.4 ? '#ffe6d7' : '#91689c')
  }
  box(0, 217, 640, 66, '#282340')
  for (let j = 0; j < 180; j++) {
    const x = (j * 53 + Math.floor(t * 4)) % 640
    box(
      x,
      219 + ((j * 29) % 54),
      3 + (j % 11),
      1,
      ['#71436a', '#e989745c', '#68e3ee69', '#4c416c'][j % 4],
    )
  }

  // Neón del motel.
  box(553, 82, 8, 162, N)
  box(554, 82, 2, 160, '#815073')
  box(517, 62, 78, 47, N)
  box(519, 64, 74, 43, '#ed6093')
  box(521, 66, 70, 39, '#411e46')
  label('MOTEL', 556, 87, 21, '#ffb5b3', true, 'Title')
  label('VACANCY', 556, 99, 8, Math.sin(t * 1.7) > 0.97 ? '#4e485b' : T, true)
  glow(556, 84, 69, '#fb467e52')
  box(0, 244, 640, 5, N)
  for (let i = 0; i < 18; i++) box(i * 40, 245, 4, 29, N)
  gradient(268, 92, ['#4b304c', '#241934', '#130f22'])
  for (let i = 0; i < 190; i++)
    box((i * 103) % 640, 268 + ((i * 43) % 92), 3 + (i % 17), 1, i % 2 ? '#f97f9630' : '#91a6ed26')
  for (const [x, h] of [
    [342, 201],
    [605, 212],
    [38, 169],
  ]) {
    palm(x, 270, h)
    box(x - 12, 266, 30, 6, N)
    box(x - 9, 266, 24, 1, '#995074')
  }
}
export function coupe() {
  lateral(c, 465, 289, 0.95, false, 0)
}
function menuActors(t: number) {
  const beat = t % 12
  actor(
    'p0_0',
    419,
    304,
    beat < 3 ? 'use' : beat < 5 ? 'look' : beat < 8 ? 'talk' : 'listen',
    beat < 3 ? 2 : 3,
    t * 5,
    2,
  )
  actor(
    'p1_0',
    516,
    308,
    beat < 4 ? 'look' : beat < 8 ? 'listen' : beat < 10 ? 'point' : 'talk',
    1,
    t * 5,
    2,
  )
  // Luces de una patrulla que pasa fuera de campo.
  const sweep = (t * 145) % 1760
  glow(sweep - 220, 215, 248, Math.sin(t * 12) > 0 ? '#576eff55' : '#ff265548')
}

// Plano desde el parabrisas. Las luces del tráfico cruzan los asientos.
export function cabin(t: number, speaker: string) {
  // El coche está detenido en el callejón. Solo se ve el tráfico de la calle transversal.
  gradient(0, 250, ['#1b1b37', '#564462', '#242338'])
  for (let i = 0; i < 7; i++) {
    const x = i * 93
    box(x, 36, 89, 132, '#30273d')
    box(x + 8, 85, 72, 45, '#15162d')
    for (let j = 0; j < 5; j++) box(x + 11, 89 + j * 8, 66, 5, i % 3 ? '#594053' : '#aa7052')
    box(x + 46, 87, 4, 42, N)
    box(x, 148, 88, 6, '#453149')
  }
  box(0, 165, 640, 4, '#956272')
  for (const x of [112, 528]) {
    box(x, 28, 18, 171, N)
    box(x - 3, 96, 25, 8, '#524159')
  }
  if (t >= 118 && t < 123.25) lateral(c, 790 - (t - 118) * 180, 186, 0.64, true, t, (t - 118) * 281)
  box(0, 174, 640, 54, '#191932')
  box(0, 173, 640, 3, '#514055')
  poly('#181329', 0, 0, 640, 0, 640, 360, 552, 284, 510, 64, 130, 64, 88, 284, 0, 360)
  box(0, 225, 640, 100, N)
  for (const x of [181, 459]) {
    box(x - 61, 105, 122, 181, '#181328')
    box(x - 57, 101, 114, 86, '#522e48')
    box(x - 53, 106, 106, 82, '#2b2036')
    box(x - 59, 186, 118, 8, '#74405b')
    box(x - 67, 195, 134, 108, '#452741')
    for (let i = 0; i < 6; i++) box(x - 50 + i * 18, 198, 2, 90, '#24182e')
  }
  const duck = ease((t - 117.86) / 0.8) - ease((t - 122.8) / 1.31)
  const low = ease((t - 117.52) / 0.88) - ease((t - 123.62) / 1.09)
  actor(
    'jc',
    204 + 25 * duck,
    408 + duck * 82,
    duck > 0.25 ? 'sneak' : speaker === 'Jason' ? 'talk' : 'listen',
    t < 122 || (t > 141 && t < 145) ? 0 : 3,
    duck > 0.25 ? 2 : t * 4,
    4,
  )
  actor(
    'lc',
    432 - 23 * low,
    399 + low * 87,
    low > 0.25 ? 'sneak' : speaker === 'Lucía' ? 'talk' : 'listen',
    t < 123 || t > 157.8 ? 0 : 1,
    low > 0.25 ? 4 : t * 4,
    4,
  )
  // Espejo y volante.
  box(314, 45, 12, 27, N)
  box(267, 63, 106, 24, N)
  box(273, 68, 94, 12, '#67405c')
  box(281, 69, 32, 2, '#d57979')
  for (const [width, col] of [
    [22, N],
    [11, '#63344a'],
    [8, '#332139'],
  ] as const) {
    c.beginPath()
    c.arc(443, 316, 76, Math.PI, 2 * Math.PI)
    c.strokeStyle = col
    c.lineWidth = width
    c.stroke()
  }
  poly('#180f21', 0, 268, 160, 277, 228, 289, 354, 285, 395, 269, 640, 268, 640, 360, 0, 360)
  poly('#2b1a36', 0, 272, 162, 282, 225, 295, 356, 289, 398, 274, 640, 272, 640, 360, 0, 360)
  box(0, 0, 640, 300, '#53153129')
  if (t > 119 && t < 122.4)
    glow(790 - (t - 118) * 180, 88, 202, Math.sin(t * 15) > 0 ? '#425aff55' : '#f83f5745')
  poly('#ffe5d610', 30, 14, 84, 14, 229, 290, 178, 285)
}

// Amanecer y pista de baile entre las tarjetas de créditos.
export function morning(t: number) {
  const seconds = t - 163
  gradient(0, 190, ['#793e69', '#ff885d', '#ffe098'])
  glow(412, 134, 155, '#fff7abaf')
  for (let i = -43; i <= 43; i += 2) {
    const width = Math.round(Math.sqrt(1849 - i * i))
    box(412 - width, 136 + i, 2 * width, 2, '#fff8ca')
  }
  gradient(179, 181, ['#ca6362', '#fa9966', '#532c51'])
  for (let i = 0; i < 560; i++) {
    const x = ((i * 63 + Math.floor(t * (5 + (i % 8)))) % 680) - 40
    const y = 180 + ((i * 103) % 143)
    const sun = Math.abs(x - 405) < (y - 95) * 0.44
    box(x, y, 3 + (i % 29), 1 + (i % 2), sun ? '#fff495a8' : '#883c5a6e')
  }
  poly('#533049', 0, 176, 102, 180, 171, 197, 0, 205)
  poly('#533049', 640, 171, 592, 180, 545, 201, 640, 208)
  for (const x of [21, 68, 121, 582, 624]) palm(x, 190, 68 + (x % 85))
  for (let x = 0; x < 640; x += 2) {
    const foam =
      223 +
      6 * Math.sin(t * 2 + x * 0.029) +
      2 * Math.cos(x * 0.26) +
      3 * Math.sin(0.12 * x + t * 1.5)
    box(x, foam, 2, 134, '#bf7160')
    box(x, foam - 2, 2, 3, '#ffdb96')
    box(x, foam + 9, 2, 130, '#995064')
  }
  for (let i = 0; i < 202; i++)
    box((i * 251) % 640, 212 + ((i * 87) % 129), 2 + (i % 19), 1, i % 4 ? '#e8ab704f' : '#6a2a446a')
  actor('mara', 113 + seconds * 17, 213, 'walk', 3, seconds * 6 + 2, 0.57)
  actor('jen', 481, 218, 'talk', 3, t * 4, 0.72)
  actor('alex', 520, 219, 'idle', 1, t * 3, 0.77)
  actor('nico', 615 - seconds * 18, 238, 'walk', 1, seconds * 6.7 + 4, 0.88)
  box(0, 160, 640, 81, '#88304935')
  for (let i = 0; i < 5; i++) {
    const x = 145 + i * 21 + seconds * 22,
      y = 82 + Math.sin(i * 2) * 12,
      d = Math.sin(t * 6 + i) * 3
    poly('#4a2744', x - 7, y + d, x, y, x + 7, y + d, x, y + 3)
  }
  glow(426, 156, 200, '#ffad4dac')
  for (const [key, x] of [
    ['p0_0', 263],
    ['p1_0', 361],
  ] as const) {
    const y = 316 - seconds * 11
    const dx = x + (x > 305 ? -1 : 1) * seconds * 4
    poly('#44193080', dx - 17, y, dx + 17, y, dx - 6, 357, dx - 68, 357)
    actor(key, dx, y, 'walk', 2, t * 6 + (x > 305 ? 3 : 0), 2.48 - seconds * 0.125)
  }
  box(0, 20, 640, 320, '#a63e4824')
  glow(401, 172, 113, '#ffd55770')
}
export function club(t: number) {
  gradient(0, 360, ['#270e39', '#75234b', '#21102e'])
  for (let x = 0; x < 640; x += 16) {
    let h = 20 + Math.sin(x * 0.11 + t * 7) * 16 + Math.cos(x * 0.06 - t * 8) * 22
    box(x, 193 - h, 11, h + 20, x % 32 ? P : T)
  }
  label('VICE', 320, 115, 90, '#ff87ad', true, 'Title')
  const crowd = ['jen', 'nico', 'mara', 'coral', 'luis', 'alex', 'guest']
  for (let i = 0; i < crowd.length; i++) {
    const key = crowd[i]
    actor(
      key,
      41 + i * 93,
      266 + ((i * 17) % 40),
      key === 'coral' ? 'drink' : i === 4 || i === 6 ? 'talk' : 'dance',
      i % 2 ? 1 : 3,
      t * (6 + (i % 4)) + i * 3,
      1.45 + (i % 3) * 0.24,
    )
  }
  box(0, 127, 640, 204, '#220e3999')
  for (const x of [59, 535]) {
    const dx = Math.sin(t * 3 + x) * 198
    poly('#ff82da49', x, 20, x + 14, 20, x + dx + 106, 340, x + dx - 90, 340)
  }
  actor('p0_0', t > 200 ? 156 : 232, 349, 'dance', 3, t * 9, 3.3)
  actor('p1_0', t > 200 ? 484 : 410, 345, 'dance', 1, t * 9, 3.3)
  box(0, 20, 640, 320, '#6e15404c')
  glow(265 + Math.sin(t * 4) * 206, 212, 245, '#27bfff8c')
  glow(442, 140, 198, '#ff307ac9')
}
export function apartment(t: number, speaker: string) {
  walls(640, t, true)
  // Persiana de la cocina y luz de la televisión.
  box(22, 50, 182, 134, N)
  gradientAt(29, 58, 168, 116, ['#664574', '#fc8c77'])
  for (let i = 0; i < 14; i++) box(26, 56 + i * 9, 173, 6, '#322238')
  box(36, 52, 2, 129, '#dba382')
  box(190, 52, 2, 129, '#dba382')
  box(280, 46, 145, 91, N)
  gradientAt(287, 53, 131, 76, ['#70447a', '#f99b70'])
  palm(307, 129, 46)
  box(287, 118, 131, 11, '#32253c')
  box(542, 90, 5, 155, N)
  poly('#ffbd6b', 519, 65, 570, 65, 584, 109, 504, 109)
  glow(542, 96, 148, '#ffae58af')
  box(0, 228, 640, 132, '#392137')
  box(82, 155, 426, 122, N)
  for (let x = 86; x < 500; x += 140) {
    box(x, 159, 137, 84, '#884054')
    box(x, 160, 137, 4, '#be6a60')
    box(x, 221, 137, 36, '#682942')
    box(x, 252, 137, 15, '#482039')
    box(x + 3, 225, 131, 4, '#985163')
  }
  box(67, 208, 42, 62, '#5c2840')
  box(484, 208, 42, 62, '#5c2840')
  const lx =
    t < 195
      ? Math.max(362, 598 - (t - 191) * 74) + 28 * ease((t - 194.2) / 0.64)
      : t < 202.62
        ? 390 - 28 * ease((t - 201.9) / 0.64)
        : 390 -
          28 * ease((t - 201.9) / 0.64) +
          Math.min(132, (t - 202.62) * 77) +
          Math.min(70, Math.max(0, t - 220.12) * 32)
  const rising = t >= 222
  // Un sorbo, una mirada y una respuesta. Las poses de diálogo mantienen la cadera en el sofá.
  const sip = t >= 191.38 && t < 193.43
  const jAction = rising
    ? t > 223
      ? 'walk'
      : 'rise'
    : sip
      ? 'drink'
      : speaker === 'Jason'
        ? t > 216.66 && t < 218.52
          ? 'point'
          : 'talk'
        : t > 219
          ? 'idle'
          : 'listen'
  actor(
    rising ? 'jh' : 'sofaJ',
    222 + 30 * ease((t - 222) / 0.88) + Math.max(0, t - 223) * 56,
    288,
    jAction,
    3,
    sip ? 7.99 * ease((t - 191.38) / 2.05) : rising && t <= 223 ? (t - 222) * 7 : t * 4,
    2.8,
  )
  const walking = t < 194.2 || (t > 220.12 && t < 222.3) || (t >= 202.62 && t < 204.35)
  const seated = t >= 195 && t < 201.9
  const action = walking
    ? 'walk'
    : t < 195
      ? 'sit'
      : t >= 201.9 && t <= 202.62
        ? 'rise'
        : speaker === 'Lucía'
          ? 'talk'
          : 'listen'
  actor(
    t < 195 ? 'soda' : seated ? 'sofaL' : 'lh',
    lx,
    288,
    action,
    (t >= 220.12 && t < 222.3) || (t >= 202.62 && t < 204.35) ? 3 : 1,
    action === 'sit'
      ? Math.min(7, (t - 194.2) * 10)
      : action === 'rise'
        ? (t - 201.9) * 10
        : t * (walking ? 7 : 4),
    2.7,
  )
  box(84, 272, 468, 28, N)
  box(84, 272, 468, 6, '#864554')
  box(172, 247, 16, 25, '#b03251')
  box(172, 247, 16, 3, '#fff7cc')
  box(172, 256, 16, 6, '#ffe199')
  if (t >= 195) {
    const v = ease((t - 195) / 0.45)
    box(345, 203 + 44 * v, 17, 25, '#cc3550')
    box(345, 203 + 44 * v, 17, 3, '#ffe6c7')
    box(345, 212 + 44 * v, 17, 5, '#ffe6c7')
  }
  mug(375, 264, t)
  box(0, 14, 640, 286, '#1e134747')
  glow(80, 260, 210, Math.sin(t * 15) > 0.4 ? '#65aafe66' : '#5c90ed46')
  glow(551, 107, 161, '#ffa04550')
}

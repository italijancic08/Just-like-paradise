import { porch } from './pipework/casa'
import { box as b, glow, gradient, exterior, label, poly as p, actor } from './arte'
import { yard } from './unwanted/patio'
import { island } from './costa'
import { type C, disc, line, local, plane, rnd } from './pesca/taller'
import { lot } from './equipate/local'
import { facade as boutique } from './lab/lugares'
import { facade as garage, ganado } from './scratch/taller'

export const titles = {
  prologo: 'Prólogo',
  fishing: 'Día de pesca',
  gear: 'Equípate',
  lab: 'Lab Fees',
  scratch: 'Just a Scratch',
  unwanted: 'Unwanted Attention',
  pipework: 'Pipework',
}
export type Chapter = keyof typeof titles

const { sin, cos, PI } = Math
let reflection: HTMLCanvasElement | undefined

// El viento recorre las hojas desde la corona hasta las puntas. El pie queda fijo.
function palm(c: C, x: number, y: number, height: number, lean: number, t: number) {
  const z = height / 160
  const wind = sin(t * 1.6 + x) + 0.45 * sin(t * 3.1 + y)
  local(c, x, y, z)
  const tip = lean + wind * 1.6
  for (let j = 0; j < 32; j++) {
    const u = j / 32, a = tip * u * (1.6 - 0.6 * u), r = 5 - 3 * u
    b(a - r, -5 * j - 6, 2 * r + 1, 7, '#211b35')
    b(a + r - 2, -5 * j - 5, 2, 4, '#844151')
  }
  c.translate(tip, -160)
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? 1 : -1, k = Math.floor(i / 2)
    const span = [24, 60, 81, 58, 32][k] + 7 * sin(i)
    const drop = [-43, -20, 9, 35, 48][k]
    const hue = ['#215056', '#153d4b', '#11263c', '#111e34', '#13172e'][k]
    let a = 0, d = 0
    for (let j = 1; j <= 16; j++) {
      const u = j / 16, gust = u * u * (wind * 4 + 2 * sin(3 * t + i - u * 4))
      const v = side * span * u + gust, w = drop * u - sin(PI * u) * 17 + side * gust
      const length = (6 + 10 * sin(u * PI)) * (0.72 + rnd(j + i * 3) * 0.56)
      p(hue, a, d - 1, v + side, w - 1, v + 5 * side + gust / 2, w + length, a, d + 5)
      b(v, w - 1, 3, 1, '#80c48266')
      a = v
      d = w
    }
  }
  c.restore()
}

function shower(c: C, t: number, ground: number) {
  c.save()
  for (let i = 0; i < 255; i++) {
    const depth = rnd(i), speed = 126 + depth * 215
    const y = (rnd(i + 67) * 390 + t * speed) % 390 - 14
    const x = (rnd(i + 777) * 730 + 730 - y * 0.16) % 730
    line(c, x, y, x - 0.8 - depth, y + 3 + depth * 10, 0.8, depth > 0.78 ? '#e3f9ff61' : '#b4cdee36')
  }
  for (let i = 0; i < 55; i++) {
    const age = (rnd(i) + t * (1.2 + rnd(i + 36))) % 1
    const x = 177 + rnd(i + 9) * 464, y = ground + (360 - ground) * rnd(i + 103)
    c.globalAlpha = 0.44 * (1 - age)
    c.beginPath()
    c.ellipse(x, y, 1 + age * 9, 0.4 + age * 1.7, 0, 0, PI * 2)
    c.strokeStyle = '#fbe1ff'
    c.stroke()
  }
  c.restore()
}

function hamlet(c: C, t: number) {
  exterior(t)
  gradient(0, 360, ['#160e4055', '#50265b05', '#16184449'])
  const a = 317 + 128 * sin(t * 0.58)
  p('#fff3ad19', 520, 119, 524, 125, a + 45, 271, a - 56, 271)
  glow(a, 265, 54, '#ffcc7d68')
  glow(521, 120, 21, '#ffc36695')
  if (t % 2.4 < 0.28) glow(560, 41, 12, '#ff3b4be0')
  for (const [x,y] of [[278,235], [351,205], [511,185]]) {
    const on = x !== 351 || ![0, 2].includes(Math.floor((t % 6.8) * 9))
    if (!on) b(x - 7, y - 2, 14, 5, '#35223d')
    else glow(x, y, 19 + 2 * sin(6 * t), '#ffc56b92')
  }
  for (let i = 0; i < 65; i++) {
    const u = rnd(i), x = [291, 434, 523][i % 3] + (rnd(i + 97) - 0.5) * (9 + 33 * u)
    b(x + sin(t * 4 + i) * 3, 310 + u * 46, 2 + 8 * rnd(i + 8), 1, '#ffd07878')
  }
  shower(c, t, 313)
}

function sky(c: C, t: number, night: boolean, day = false) {
  gradient(0, 209, night ? ['#131839', '#53325d', '#ef6986'] : day ? ['#165786', '#36b7c1', '#ffebaf'] : ['#333979', '#d25b87', '#ffad6f', '#ffde93'])
  const x = night ? 455 : day ? 545 : 331
  glow(x, 68, 107, night ? '#f2dcff5a' : '#ffb349bb')
  disc(c, x, 68, night ? 21 : day ? 23 : 36, night ? '#ffeece' : '#fff3b8')
  if (night) {
    for (let i = 0; i < 66; i++)
      b(185 + rnd(i) * 454, rnd(i + 68) * 77, 1, 1, sin(t + i) > 0.4 ? '#ffedda' : '#ffdede55')
  }
  for (let i = 0; i < 20; i++) {
    const x = (rnd(i) * 810 + t * (2 + i % 5)) % 810 - 150, y = 18 + rnd(i + 7) * 133
    for (let j = 0; j < 8; j++) {
      const h = 2 + 9 * rnd(i * 8 + j)
      b(x + 12 * j, y - h, 25, h, night ? '#2116344a' : day ? '#fffdeb38' : '#8f426a39')
    }
    b(x - 11, y, 144, 1, night ? '#93769b41' : '#ffecac6d')
  }
}

function keys(c: C, t: number) {
  local(c, 144, 64, 0.84)
  island(c, t + 308)
  c.restore()
  // Cielo de atardecer continuo sobre la línea de costa de la misión.
  c.save()
  c.beginPath()
  c.rect(0, 0, 640, 121)
  c.clip()
  sky(c, t, false)
  c.restore()
  gradient(105, 49, ['#ff9e7200', '#ff9e72', '#ffc47f', '#ffbe8400'])
  // Silueta de la linterna por encima de la bruma.
  b(462, 119, 1, 9, '#262034')
  p('#242034', 449, 133, 462, 125, 475, 133)
  b(454, 133, 17, 12, '#23263c')
  b(456, 135, 13, 9, '#ffdb8c')
  b(462, 135, 2, 9, '#473846')
  gradient(146, 214, ['#ff795d59', '#fc956710', '#17335233'])
  const sun = 0.5 + 0.5 * cos(t * 1.9)
  glow(462, 142, 11 + sun * 25, '#ffe786ae')
  for (let i = 0; i < 5; i++) {
    const x = (t * 15 + i * 14 + 440) % 680 - 20, y = 66 + sin(i * 2) * 8 + sin(t * 2 + i) * 3
    const flap = 3 * sin(t * 5 + i)
    p('#222342', x - 6, y + flap, x, y, x + 6, y + flap, x, y + 2)
  }
  plane(c, (t * 31 + 442) % 760 - 60, 96 - 10 * sin(t * 0.5), 0.46, -0.07, t, true)
  palm(c, 180, 362, 245, 41, t)
  palm(c, 659, 368, 209, -36, t)
  palm(c, 635, 363, 93, -61, t)
}

// Recortar solo la silueta superior permite usar las fachadas originales con
// un cielo y un horizonte propios, sin tocar el dibujo de las misiones.
function street(c: C, id: 'gear' | 'lab' | 'scratch', t: number, color: number) {
  const night = id === 'lab', shop = id === 'gear'
  sky(c, t, night, id === 'scratch')
  for (let i = 0; i < 31; i++) {
    const x = i * 22, y = 115 + rnd(i) * 57
    b(x, y, 24, 215 - y, night ? '#28223c' : shop ? '#89405a' : '#417b81')
    for (let j = 0; j < 15; j++)
      if (rnd(i * 9 + j) > 0.45) b(x + 3 + j % 3 * 6, y + 4 + Math.floor(j / 3) * 7, 3, 3, '#ffdb9182')
  }
  const heights = night ? [185, 128, 160, 100, 114, 218, 155]
    : shop ? [151, 110, 104, 160, 215, 125, 186] : [218, 175, 120, 157, 108, 91, 195]
  heights.forEach((h, i) => palm(c, 176 + 79 * i, 213, h, 23 * sin(i), t))
  for (let k = 0; k < 2; k++) {
    c.beginPath()
    c.moveTo(150, 12 + 6 * k)
    c.quadraticCurveTo(377, 86 + 11 * k + 3 * sin(t), 640, 19 + 6 * k)
    c.strokeStyle = '#24203b'
    c.lineWidth = 1
    c.stroke()
  }
  // Coordenadas de cada local en el lienzo nativo de 640 × 360.
  const scale = shop ? 0.8 : 0.75
  local(c, 640 - 640 * scale, 360 - 360 * scale, scale)
  c.save()
  c.beginPath()
  c.rect(0, 145, 640, 215)
  if (shop) {
    c.rect(134, 22, 372, 66)
    c.rect(81, 52, 478, 105)
    c.rect(68, 79, 512, 42)
  } else if (night) {
    c.rect(55, 29, 530, 57)
    c.rect(69, 47, 502, 114)
    c.rect(60, 80, 520, 32)
  } else {
    c.rect(179, 47, 286, 44)
    c.rect(39, 73, 567, 16)
    c.rect(44, 80, 556, 90)
    c.moveTo(21, 135)
    c.lineTo(86, 103)
    c.lineTo(86, 147)
    c.lineTo(21, 147)
    c.closePath()
  }
  c.clip()
  if (shop) lot(c, t, 0, false)
  else if (night) boutique(c, t, false)
  else garage(c, t, 0.8)
  c.restore()
  gradient(0, 360, night ? ['#1714516b','#120939aa','#160d38da'] : ['#e96c6030','#84275133','#241831ae'])
  if (shop) {
    const flicker = t % 5.8
    if (flicker > 5.37 && flicker < 5.66 && (flicker < 5.45 || flicker > 5.55))
      b(413, 145, 71, 26, '#151d2ee1')
    else {
      glow(447, 160, 58, '#26ffd17a')
      glow(447, 236, 57, '#45ffd039')
    }
    glow(184, 158, 50, '#ff317d72')
    for (let i = 0; i < 28; i++) {
      const x = 77 + i * 18
      b(x, 118, 3, 2, '#fffcc3')
      if ((i + Math.floor(t * 4)) % 4 === 0) glow(x, 119, 14, '#ffce65b8')
    }
    actor('ride', 243, 291, 'park', 3, 0, 1.84)
  } else if (night) {
    const power = t % 7 < 6.74 || sin(t * 57) > 0
    if (power) {
      b(60, 30, 520, 2, '#ffd0e8')
      b(60, 82, 520, 2, '#ff91b6')
      glow(320, 58, 154, '#f8428f66')
      label('M O O N S T O N E', 320, 62, 25, '#ffdbeb', true, 'Title')
      label('B O U T I Q U E     •     K E Y    L E N T O', 320, 75, 8, '#ffb899', true)
    }
    for (const x of [104, 537]) {
      glow(x, 58, 40 + 9 * sin(t * 2), '#ffdf7594')
    }
    for (const x of [103, 405]) {
      b(x, 111, 132, 2, '#ffd7ec')
      glow(x + 66, 134, 88, '#fe54a569')
      glow(x + 66, 222, 62, '#7046ff8a')
    }
    // El pavimento mojado refleja los escaparates en franjas irregulares.
    // Una sola lectura del lienzo antes de desplazar las franjas.
    const mirror = reflection ??= document.createElement('canvas')
    if (mirror.width !== 480) {
      mirror.width = 480
      mirror.height = 114
    }
    mirror.getContext('2d')!.drawImage(c.canvas, 160, 150, 480, 114, 0, 0, 480, 114)
    c.save()
    c.scale(1, -1)
    for (let j = 0; j < 57; j++) {
      c.globalAlpha = 0.12 + rnd(j) * 0.21
      c.drawImage(mirror, 0, 112 - 2 * j, 480, 2, sin(t * 3 + j) * 3, -246 - j * 2, 640, 2.7)
    }
    c.restore()
    for (let j = 0; j < 112; j++) {
      const y = 246 + rnd(j + 1) * 117
      const x = [104, 166, 314, 484, 540][j % 5] + 62 * (rnd(j) - 0.5) + 4 * sin(j + t * 3)
      b(x, y, 2 + 29 * rnd(j + 77), 1 + j % 2, j % 3 ? '#ff7dbe4a' : '#ffd47359')
    }
  } else {
    const arc = (t + 1) % 5.3
    b(382, 142, 150, 3, '#ffe9a0')
    glow(458, 144, 77, '#ffaf5366')
    if (arc < 2.2) {
      glow(486, 185, 42 + 10 * sin(t * 25), '#7fecffba')
      for (let i = 0; i < 31; i++) {
        const u = (arc * 2 + rnd(i)) % 1
        const dx = 120 * (rnd(i + 20) - 0.5), dy = 102 * rnd(i + 12)
        const v = u * (105 * u - dy)
        if (v < 38 && v > -26)
          line(c, 486 + u * dx, 185 + v, 486 + (u - 0.055) * dx,
            185 + v - (210 * u - dy) * 0.055, 1.4, i % 2 ? '#ffbb4c' : '#fffeca')
      }
    }
    ganado(c, 282, 323, 1.08, t, color)
  }
  c.restore()
  if (night) shower(c, t, 275)
  else {
    glow(shop ? 319 : 545, 78, 135, shop ? '#ffad5769' : '#ffffc074')
    for (let i = 0; i < 66; i++) {
      const x = (rnd(i) * 660 + t * (8 + i % 13)) % 660
      b(x, 158 + 168 * rnd(i + 23) + 5 * sin(t + i), 2, 1, '#fff5ab9c')
    }
  }
}

// Esta vista solo lee la misión y pintura guardadas. El tiempo es independiente del juego.
export function cover(c: C, id: Chapter, color = -1, t = 0) {
  c.save()
  b(0, 0, 640, 360, '#1d1d2b')
  if (id === 'prologo') hamlet(c, t)
  else if (id === 'fishing') keys(c, t)
  else if (id === 'unwanted') yard(c, t, undefined, 'puerta', true)
  else if (id === 'pipework') porch(c, t, color)
  else street(c, id, t, color)
  c.restore()
}

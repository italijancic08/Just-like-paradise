import {
  actor,
  box as b,
  poly as p,
  gradient,
  glow,
  label,
  cell,
  hall,
  exterior,
  roommate,
} from './arte'
import { ease } from './vehiculos'
type C = CanvasRenderingContext2D
const ink = '#141226',
  shadow = '#27273e',
  light = '#f6e9c7',
  gold = '#ffbf74',
  steel = '#76869b',
  green = '#70f8c0'
const { min, max, round } = Math
export const INTRO = 16.8,
  GATE = 4.45,
  CONTROL = 4.6,
  OFFICE = 2.45
function focus(c: C, x: number, y: number, z: number, w = 640) {
  c.translate(320, 180)
  c.scale(z, z)
  c.translate(-round(max(320 / z, min(w - 320 / z, x))), -round(min(360 - 180 / z, y)))
}
function subtitle(c: C, who: string, text: string) {
  c.font = '13px Space,sans-serif'
  const w = round(c.measureText(text).width) + 34
  b(320 - w / 2, 273, w, 44, '#110f21ef')
  b(320 - w / 2, 273, 3, 44, gold)
  label(who, 320, 289, 9, gold, true)
  label(text, 320, 307, 13, light, true)
}
// Un último día marcado en la hoja. El lápiz se detiene cuando Wilson llama.
function calendar(c: C, s: number) {
  gradient(0, 360, ['#253650', '#667280', '#373750'])
  for (let j = 0; j < 9; j++) {
    b(0, 43 * j, 640, 2, '#18223794')
    for (let i = 0; i < 6; i++) b(128 * i + 64 * (j % 2), 43 * j, 2, 43, '#22314985')
  }
  c.save()
  c.translate(320, 172)
  c.rotate(-0.044)
  b(-189, -128, 389, 294, '#19223da1')
  b(-196, -134, 384, 289, '#cfb691')
  b(-192, -134, 378, 278, '#e8d1a3')
  b(-193, -134, 380, 50, '#ab4b57')
  label('HAMLET', -168, -99, 32, light, false, 'Title')
  label('BLOQUE  C', 130, -102, 12, light, true)
  for (let i = 0; i < 2; i++) {
    b(-165 + 316 * i, -148, 31, 23, '#ab9383')
    b(-163 + 316 * i, -148, 28, 21, '#e3c995')
  }
  for (let i = 0; i < 31; i++) {
    const x = -170 + (i % 7) * 50,
      y = -71 + 40 * Math.floor(i / 7)
    b(x, y, 45, 35, '#cfb692')
    label('' + (i + 1), x + 11, y + 16, 11, '#5a4652', true)
    if (i < 22) p('#a63845', x + 2, y + 30, x + 40, y + 2, x + 42, y + 6, x + 3, y + 33)
  }
  const u = ease((s - 0.47) / 0.6),
    v = ease((s - 1.66) / 0.97)
  p('#a63845', -118, 79, -118 + 39 * u, 79 - 28 * u, -116 + 39 * u, 82 - 28 * u, -116, 82)
  // La mano acompaña la punta en las coordenadas del papel.
  c.save()
  c.translate(-118 + 39 * u + 125 * v, 80 - 28 * u + 120 * v)
  p('#492338', 21, 21, 93, 4, 169, 51, 197, 132, 66, 134, 21, 71)
  p('#bd603d', 26, 23, 92, 10, 157, 57, 179, 132, 74, 130, 28, 68)
  p('#ee9459', 21, 15, 53, -3, 83, 6, 117, 23, 110, 46, 52, 35, 32, 50)
  p('#4b1c31', 0, 0, 18, -4, 202, 22, 198, 34, 16, 6)
  p('#ffc456', 16, -3, 185, 16, 184, 29, 16, 6)
  p('#ffe5a1', 16, -3, 184, 16, 183, 20, 16, 1)
  p('#e6864d', 50, 1, 80, 5, 101, 54, 86, 74, 60, 64, 42, 20)
  b(50, 8, 21, 14, '#ffb17a')
  c.restore()
  for (let i = 0; i < 4; i++)
    p(
      '#14183335',
      -370 + i * 184,
      -220,
      -333 + i * 184,
      -220,
      -207 + i * 184,
      220,
      -244 + i * 184,
      220,
    )
  c.restore()
  glow(112, 85, 149, '#ffc36e4b')
}
export function arrival(c: C, t: number, s: number) {
  c.save()
  if (s < 3.8) {
    exterior(t, 1.01 + ease(s / 3.8) * 0.16)
    if (s > 0.37) {
      b(32, 227, 310, 62, '#120f22b8')
      b(32, 227, 4, 62, '#ff759b')
      label('HAMLET', 51, 264, 38, light, false, 'Title')
      label('INSTITUCIÓN PENITENCIARIA   /   LEONIDA', 51, 281, 10, gold)
    }
  } else if (s < 7.68) {
    const u = ease((s - 3.8) / 3.88)
    focus(c, 630 - 324 * u, 39 + 138 * u, 1.06 + 0.18 * u, 1280)
    hall(t)
    actor('hamWilson', 632 - 327 * u, 280, 'walk', 1, u * 54, 1.12)
    actor('hamRita', 361 + 150 * u, 303, 'walk', 3, u * 28, 1.1)
    actor('hamBeth', 678 + 97 * u, 298, 'walk', 3, u * 17, 1.15)
    for (let j = 0; j < 5; j++) {
      const x = 48 + j * 285 - 173 * u
      b(x, -121, 19, 497, ink)
      b(x + 3, -120, 2, 496, '#55546a')
    }
  } else if (s < 10.68) {
    calendar(c, s - 7.68)
  } else {
    const u = ease((s - 10.68) / 1.56),
      walk = ease((s - 13.13) / 2.96)
    const z = 2.21 - 0.38 * u - 0.83 * walk
    focus(c, 204 + 54 * u + 62 * walk, 181 + 4 * u - 5 * walk, z)
    cell(t, 0, '', s < 12.2 ? 'talk' : 'idle')
    const rising = ease((s - 11.97) / 1.16)
    actor(
      'hamLucia',
      190 + 14 * rising + 122 * walk,
      242 + 8 * rising + 26 * walk,
      s < 11.97 ? 'sit' : rising < 1 ? 'rise' : walk < 1 ? 'walk' : 'look',
      3,
      s < 11.97 ? 7 : rising < 1 ? 7 * rising : walk < 1 ? walk * 23 : 1,
      1.08 - 0.08 * walk,
    )
  }
  c.restore()
  if (s >= 9.6 && s < 12.15) subtitle(c, 'WILSON', '¡Caminos! Te esperan en orientación.')
  if (s >= 12.55 && s < 14.46) subtitle(c, 'LUCÍA', 'Ya voy.')
}
export function inCell(
  c: C,
  t: number,
  x: number,
  y: number,
  anim: string,
  dir: number,
  frame: number,
  speaker: string,
) {
  const meeting = !!speaker && speaker !== 'Wilson'
  const talkToGuard = speaker === 'Wilson'
  c.save()
  if (meeting) focus(c, roommate + 37, 217, 2.18)
  if (talkToGuard) focus(c, 493, 193, 2.12)
  cell(t, 0, speaker, talkToGuard ? 'talk' : 'idle')
  const px = meeting ? roommate + 59 : talkToGuard ? 501 : x
  actor(
    'p1_1',
    px,
    meeting ? 261 : talkToGuard ? 259 : y,
    speaker === 'Lucía' ? 'talk' : speaker ? 'listen' : anim,
    meeting ? 1 : talkToGuard ? 3 : dir,
    frame,
  )
  c.restore()
}
function lock(c: C, s: number) {
  gradient(0, 360, ['#233044', '#586985', '#182438'])
  for (let j = 0; j < 8; j++) {
    b(70 * j, 0, 27, 360, ink)
    b(70 * j + 3, 0, 6, 360, '#728492')
  }
  b(127, 0, 229, 360, ink)
  b(135, 0, 210, 360, '#3e4960')
  for (let i = 0; i < 5; i++) b(136, 61 + i * 54, 207, 2, '#263149')
  for (const x of [150, 319])
    for (const y of [54, 280]) {
      b(x, y, 14, 14, ink)
      b(x + 2, y + 1, 9, 8, steel)
    }
  b(180, 92, 121, 154, ink)
  b(187, 99, 107, 137, steel)
  b(193, 105, 95, 123, '#50596c')
  b(213, 134, 57, 54, ink)
  b(221, 140, 41, 42, '#c28c50')
  b(235, 151, 12, 25, ink)
  const u = ease((s - 0.05) / 0.54),
    v = ease((s - 0.6) / 0.51)
  c.save()
  c.translate(241 + 158 * (1 - u), 164)
  // El aro describe un arco y deja ver el cerrojo a la izquierda.
  c.rotate(0.13 + v * 0.84)
  b(0, -6, 94, 13, '#c7c2ab')
  b(0, -6, 94, 4, light)
  b(13, 6, 8, 8, steel)
  b(29, 6, 9, 11, steel)
  b(77, -23, 63, 47, ink)
  b(83, -17, 51, 34, '#ccb581')
  b(90, -9, 33, 18, '#45374a')
  p('#87432f', 109, 9, 129, -37, 177, -51, 226, -7, 317, -9, 320, 120, 141, 99)
  p('#c26b45', 86, -35, 149, -27, 170, -3, 155, 23, 100, 13, 81, 0)
  b(92, -24, 20, 18, '#e19768')
  b(218, -45, 263, 197, ink)
  b(235, -44, 249, 187, '#344473')
  c.restore()
  b(483, 48, 82, 118, ink)
  b(491, 56, 66, 101, '#46536d')
  const color = v > 0.82 ? green : '#ff586e'
  b(504, 73, 41, 21, color)
  glow(524, 84, 68, color + '93')
  for (let j = 0; j < 5; j++) b(505, 111 + j * 6, 39, 3, ink)
}
export function gateShot(c: C, t: number, s: number, x: number, y: number) {
  if (s < 1.28) {
    lock(c, s)
    return
  }
  const slide = ease((s - 1.28) / 1.16),
    step = ease((s - 2.42) / 1.64)
  c.save()
  focus(c, 508, 187, 1.6 + 0.5 * step)
  cell(t, slide, '', slide < 0.8 ? 'key' : 'walk', ease((s - 2.25) / 1.1))
  actor(
    'p1_1',
    x + (537 - x) * step,
    y + (212 - y) * step,
    step > 0 && step < 1 ? 'walk' : 'idle',
    step < 0.44 ? 3 : 2,
    step * 11,
    1 - 0.08 * step,
  )
  c.restore()
}
export function security(c: C, t: number, s: number, x: number) {
  c.save()
  const verified = s >= 2.63
  if (s < 2.53) focus(c, 554, 201, 1.92 + 0.16 * ease(s / 2.4), 1280)
  else focus(c, 649, 153, 3.55 + 0.24 * ease((s - 2.53) / 2.01), 1280)
  hall(t, verified)
  if (s < 2.53) {
    actor('hamWilson', 560, 267, 'talk', 3, t * 4)
    actor('p1_1', x, 269, 'idle', 3, t * 3)
  } else {
    actor('hamWilson', 579, 263, 'idle', 2, t * 3, 1.38)
  }
  c.restore()
  if (s < 2.49) subtitle(c, 'WILSON', 'Caminos, de la C–14. Va a ver a Gates.')
  else subtitle(c, 'CONTROL', 'Autorizado. Pueden pasar.')
}
export function officeDoor(c: C, t: number, s: number, x: number, y: number) {
  const open = ease((s - 0.22) / 0.82),
    walk = ease((s - 0.88) / 1.39)
  c.save()
  focus(c, 1145, 186, 1.38 + 0.53 * ease(s / 2.45), 1280)
  hall(t, true, open)
  actor(
    'hamWilson',
    1150 + 76 * ease(s / 1.1),
    272,
    open < 0.78 ? 'walk' : 'point',
    open < 0.78 ? 3 : 1,
    t * 5,
  )
  actor(
    'p1_1',
    x + (1172 - x) * walk,
    y + (212 - y) * walk,
    walk ? 'walk' : 'idle',
    walk > 0.15 ? 2 : 3,
    walk * 12,
  )
  c.restore()
  if (s < 1.82) subtitle(c, 'WILSON', 'Adelante.')
}

export function pencilMarker(t: number) {
  const y = 139 + Math.sin(t * 3) * 2
  b(303, y - 12, 21, 20, ink)
  b(304, y - 11, 19, 18, light)
  for (let j = 0; j < 3; j++) b(307, y - 8 + 4 * j, 12, 1, steel)
  for (let i = 0; i < 14; i++) b(314 + i, y - i, 4, 4, i === 0 ? ink : i > 11 ? '#fa718b' : gold)
}
export function crossword(c: C, choice: number) {
  b(0, 0, 640, 360, '#090c1ca9')
  c.save()
  c.translate(320, 148)
  c.rotate(-0.024)
  b(-150, -109, 307, 229, ink)
  b(-153, -114, 306, 228, '#f6e8c5')
  b(-143, -105, 286, 3, ink)
  label('CRUCIGRAMA', 0, -74, 26, ink, true, 'Title')
  b(-143, -65, 286, 1, ink)
  const rows = ['#S#####', '#O#####', '#L..R.#', '####E##', '####J##', '####A##']
  for (let j = 0; j < rows.length; j++)
    for (let i = 0; i < 7; i++) {
      const ch = rows[j][i],
        x = -91 + i * 26,
        y = -57 + j * 26
      b(x, y, 27, 27, '#312942')
      if (ch === '#') continue
      b(x + 1, y + 1, 25, 25, j === 2 ? '#ffd58c' : '#fff5da')
      if (ch !== '.') label(ch, x + 13, y + 20, 17, '#314c70', true)
    }
  c.restore()
  for (let i = 0; i < 2; i++) {
    const x = 169 + i * 155
    b(x, 273, 146, 36, choice === i ? gold : ink)
    label(i ? 'LIBRE' : 'SUELTA', x + 73, 298, 20, choice === i ? ink : light, true, 'Title')
  }
  b(0, 317, 640, 43, ink)
  label('A / D   Elegir       E   Responder       Esc   Volver', 320, 343, 12, light, true)
}

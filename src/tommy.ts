import { actor, box as b, poly as p, glow, label, cafe, street, gradient, portrait } from './arte'
import { END } from './ruta'
import { ease } from './vehiculos'
type C = CanvasRenderingContext2D
const ink = '#19162b',
  light = '#ffedc5',
  teal = '#42989b'
export const endTime = 35.4
const cues: [number, string, string][] = [
  [5.1, 'LUCÍA', '¡Esperá! Tengo que volver al café.'],
  [7.9, 'POLICÍA', '¿Qué dejaste ahí?'],
  [10.1, 'LUCÍA', 'A mi hijo, Tommy. Es un bebé.'],
  [13.3, 'POLICÍA', 'Central, manden a alguien al Café del Sol.'],
  [16.6, 'ENCARGADA', 'Llamé en cuanto vi que ella no volvía.'],
  [19.7, 'ENCARGADA', 'Lo traje junto a la barra para tenerlo a la vista.'],
  [23.4, 'POLICÍA', 'Lo encontramos. Está bien. Avisen a su mamá.'],
  [26.8, 'POLICÍA', 'Ya viene alguien de protección infantil.'],
  [30.3, 'LUCÍA', '¿Se aseguran de que se lleve el osito?'],
  [32.7, 'LUCÍA', 'Sin él no se duerme.'],
]
export function caption(s: number) {
  const cue = cues.filter(([start]) => s >= start).pop()
  if (!cue || s > endTime - 0.47) return
  const [, who, text] = cue
  b(32, 264, 576, 52, '#100d20f2')
  b(32, 264, 3, 52, '#ff7d92')
  const face = who === 'LUCÍA' ? 'masked' : who === 'POLICÍA' ? 'p38_0' : ''
  if (face) portrait(face, 40, 268, 44)
  else {
    b(40, 268, 44, 44, '#4a2f41')
    b(51, 285, 18, 14, light)
    b(69, 287, 6, 8, light)
    b(69, 289, 4, 4, ink)
    b(48, 301, 26, 2, light)
    for (let i = 0; i < 3; i++) b(54 + 5 * i, 276 + (i % 2) * 2, 2, 6, light)
  }
  label(who, 95, 282, 10, '#ffb984')
  label(text, 95, 303, 13, light)
}
function wheel(x: number, y: number) {
  b(x - 8, y - 6, 16, 13, ink)
  b(x - 5, y - 9, 10, 19, ink)
  b(x - 4, y - 4, 8, 9, '#9ba3ab')
  b(x - 2, y - 2, 4, 5, '#455067')
}
// Repetir el mismo cochecito en el plano general y en el detalle del osito.
function stroller(c: C, t: number) {
  c.save()
  c.translate(289, 281)
  c.scale(0.8, 0.8)
  b(-58, 0, 118, 5, '#40263c88')
  for (const d of [-1, 1]) {
    p(ink, 33 * d, -5, 38 * d, -5, -29 * d, -52, -37 * d, -52)
    wheel(36 * d, -6)
  }
  p(ink, -35, -36, -61, -91, -76, -91, -76, -98, -57, -98, -29, -39)
  p(ink, -54, -62, 51, -62, 43, -32, 29, -25, -35, -25)
  p('#20516b', -49, -58, 47, -58, 39, -34, 26, -29, -34, -29)
  p(ink, -54, -61, -51, -90, -34, -106, -9, -110, 13, -103, 25, -88, 8, -60)
  p(teal, -51, -63, -48, -88, -33, -102, -9, -107, 10, -100, 21, -88, 2, -63)
  p('#82d5bb', -45, -91, -32, -103, -8, -107, 10, -100, 16, -93, -11, -102, -30, -98)
  p('#17384c', -28, -61, -19, -87, -7, -95, 10, -95, 19, -88, 2, -61)
  // Manta y peluche
  const y = -62 + Math.round(Math.sin(t * 3) * 1.2)
  // Tommy duerme bajo la capota.
  c.save()
  c.translate(-10, y - 14)
  b(-11, -8, 22, 18, ink)
  b(-8, -11, 16, 22, ink)
  b(-9, -7, 18, 16, '#bf7055')
  b(-6, -7, 15, 13, '#f5b289')
  b(-10, -1, 4, 5, '#e59870')
  b(-4, 0, 4, 2, ink)
  b(5, 0, 4, 2, ink)
  b(1, 4, 3, 1, '#aa524b')
  b(-5, 2, 4, 2, '#ec8a6a')
  b(-10, -10, 17, 6, '#72b5bf')
  b(-7, -13, 11, 4, '#a3e2dd')
  b(-12, -7, 22, 4, '#d6f4df')
  c.restore()
  p('#ebac77', -24, -56, -18, y - 8, 6, y - 14, 34, y - 7, 46, -55, 32, -42, -12, -45)
  for (let i = 0; i < 4; i++) b(-16 + i * 13, y - 3, 4, 4, light)
  b(-48, -58, 93, 6, '#62bdb6')
  b(-32, -47, 21, 3, light)
  c.translate(26, y - 6)
  for (const d of [-1, 1]) {
    b(8 * d - 4, -12, 8, 8, ink)
    b(8 * d - 3, -11, 6, 6, '#d17c48')
  }
  b(-10, -9, 21, 19, ink)
  b(-9, -8, 19, 16, '#bd6840')
  b(-7, -8, 14, 3, '#ec9e58')
  for (const d of [-1, 1]) {
    b(5 * d - 1, -3, 3, 3, ink)
    b(d * 9 - 3, 5, 7, 6, '#e99c58')
  }
  b(-4, 1, 10, 6, light)
  b(-1, 1, 4, 3, ink)
  b(-5, 8, 12, 3, '#ba3449')
  c.restore()
}
export function aftermath(c: C, t: number, s: number) {
  c.save()
  if (s < 16.6 || s >= 30.3) {
    // Patrulla vista desde el asiento delantero.
    const close = (s >= 10.1 && s < 13.3) || s >= 30.3
    const x = close ? 270 : 218
    gradient(0, 360, ['#110e23', '#393049'])
    street(END - 315, t)
    b(0, 0, 640, 360, '#241a47ba')
    b(0, 0, 640, 59, ink)
    b(0, 186, 640, 174, ink)
    for (let i = 0; i < 3; i++) {
      b(10 + i * 273, 39, 15, 159, ink)
      b(10 + i * 273, 56, 3, 132, '#635679')
    }
    b(38, 155, 516, 145, '#312638')
    b(61, 162, 456, 6, '#55415b')
    for (let i = 0; i < 9; i++) b(77 + i * 51, 177, 3, 109, ink)
    actor('masked', x, close ? 418 : 328, 'idle', 3, t * 3, close ? 4.55 : 3.36)
    // Puerta y mampara
    b(0, 231, 640, 129, ink)
    b(0, 231, 640, 4, '#534962')
    if (!close) {
      actor('p38_0', 505, 413, s >= 13.3 ? 'talk' : 'idle', 1, t * 4, 4.6)
      b(369, 33, 12, 220, ink)
      for (let i = 0; i < 8; i++) b(322 + i * 7, 39, 2, 192, '#8ca2b64a')
    } else p('#f4c4bf13', 14, 58, 136, 58, 41, 230, 0, 230)
    glow(91, 108, 256, Math.sin(t * 5) > 0 ? '#3168f872' : '#c426574c')
    glow(551, 108, 236, Math.sin(t * 5) > 0 ? '#ed2f5444' : '#4059ff46')
  } else {
    const detail = s >= 19.7 && s < 23.4
    const zoom = detail ? 2.71 + ease((s - 19.7) / 3.7) * 0.81 : s < 19.7 ? 1.18 : 1.7
    c.translate(320, 163)
    c.scale(zoom, zoom)
    c.translate(detail ? -296 : s < 19.7 ? -330 : -361, detail ? -221 : -195)
    cafe(t)
    actor('mara', 200, 261, s < 23.4 ? 'talk' : 'idle', 3, t * 4, 1.24)
    const u = ease((s - 16.6) / 2.7)
    actor(
      'p38_0',
      551 - 154 * u,
      257 + 23 * u,
      u < 1 ? 'walk' : s >= 23.4 ? 'talk' : 'idle',
      1,
      u < 1 ? u * 24 : t * 4,
      1.44,
    )
    stroller(c, t)
    glow(166, 111, 182, '#ffb86538')
  }
  c.restore()
  caption(s)
}

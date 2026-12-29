import { actor, box as b, poly as p, glow } from '../arte'
import { type C, disc, local, limit, ink, line, rnd } from './taller'

export function ease(n: number) {
  const t = limit(n)
  return t * t * (3 - 2 * t)
}

type Finish = { body: string; trim: string; light: string; dark: string }
const silver = { body: '#8495a5', trim: '#dec69a', light: '#e2e2cf', dark: '#44526c' }
const teal = { body: '#26636d', trim: '#497f82', light: '#83baba', dark: '#19344b' }

function wheel(c: C, x: number, roll: number) {
  disc(c, x, -24, 30, ink)
  disc(c, x, -24, 24, '#292736')
  disc(c, x, -24, 18, '#101326')
  disc(c, x, -24, 14, '#9eaab1')
  disc(c, x, -24, 11, '#505668')
  for (let i = 0; i < 6; i++) {
    const a = roll / 24 + (i * Math.PI) / 3
    disc(c, x + Math.cos(a) * 8, -24 + Math.sin(a) * 8, 2.5, ink)
  }
  disc(c, x, -24, 4, '#d4d6ce')
  b(x - 7, -37, 12, 2, '#ffffff94')
}

function panel(c: C, f: Finish, open: number) {
  // El borde de la bisagra está fijo. Al girar, el canto libre
  // se acerca a la cámara y el tapizado sustituye a la chapa.
  const angle = open * 1.44
  const width = Math.cos(angle) - 0.86 * Math.sin(angle)
  local(c, 59, -27)
  c.transform(width, -0.31 * Math.sin(angle), 0, 1, 0, 0)
  b(-77, -54, 77, 54, ink)
  b(-77, -93, 50, 6, ink)
  line(c, -29, -91, -2, -53, 7, ink)
  // Ventana recortada en el marco. Un solo panel cubre el hueco inferior.
  b(-75, -52, 73, 50, f.body)
  b(-75, -91, 4, 40, f.body)
  b(-75, -91, 48, 4, f.body)
  line(c, -29, -89, -3, -52, 4, f.body)
  p('#92dbea20', -71, -52, -71, -87, -31, -87, -7, -52)
  p('#c6ffff25', -66, -86, -53, -86, -67, -64)
  if (width < 0) {
    b(-74, -50, 72, 48, '#202639')
    b(-71, -47, 65, 22, '#635358')
    for (let i = 0; i < 8; i++) b(-69 + i * 8, -44, 2, 14, '#826963')
    b(-62, -36, 45, 7, ink)
    b(-56, -36, 37, 4, '#d6c7ab')
    b(-64, -27, 41, 6, '#342937')
    b(-65, -28, 43, 3, '#af8c72')
    b(-69, -18, 38, 10, '#11172a')
    b(-69, -18, 38, 3, '#755452')
    disc(c, -17, -16, 9, ink)
    for (let j = -2; j <= 2; j++) b(-23, -16 + j * 2, 12, 1, '#6a7180')
    b(-74, -12, 4, 6, '#ff7050')
  } else {
    b(-75, -52, 73, 5, f.light)
    b(-75, -29, 73, 16, f.trim)
    b(-75, -28, 73, 2, f.light)
    b(-75, -14, 73, 8, f.dark)
    b(-69, -44, 20, 6, ink)
    b(-68, -44, 17, 2, '#e5e0c6')
    b(-65, -36, 3, 3, ink)
  }
  b(-19, -53, 14, 4, ink)
  b(-12, -63, 17, 12, ink)
  b(-11, -62, 15, 3, f.light)
  c.restore()
  const edge = 59 - 77 * width,
    bottom = -27 + 24 * Math.sin(angle)
  b(edge - 2, bottom - 93, 4, 93, ink)
  if (open > 0.1) {
    b(edge - 1, bottom - 91, 2, 88, f.light)
    b(edge - 2, bottom - 36, 4, 5, '#8c634c')
  }
}

export function pickupSide(
  c: C,
  x: number,
  y: number,
  z: number,
  t: number,
  jason: boolean,
  open: number,
  exit: number,
  walk: number,
  moving: boolean,
  action = 'idle',
  finish?: Finish,
) {
  const f = finish ?? (jason ? teal : silver)
  local(c, x, y, z)
  p('#3626396b', -165, 6, -113, -10, 132, -8, 157, 2, 125, 12, -121, 12)
  b(-142, -37, 281, 19, ink)
  p(ink, -150, -84, -58, -84, -54, -127, 36, -127, 69, -83, 136, -78, 149, -68, 149, -24, -150, -24)
  p(
    f.body,
    -147,
    -81,
    -55,
    -81,
    -51,
    -124,
    34,
    -124,
    66,
    -81,
    135,
    -75,
    146,
    -66,
    146,
    -27,
    -147,
    -27,
  )
  b(-54, -125, 90, 4, f.light)
  b(-147, -80, 210, 5, f.light)
  b(-147, -56, 294, 16, f.trim)
  b(-147, -55, 294, 2, f.light)
  b(-147, -41, 294, 9, f.dark)
  b(-151, -85, 96, 5, ink)
  b(-149, -85, 93, 2, f.light)
  b(-146, -75, 9, 29, '#702d37')
  b(-145, -74, 7, 12, moving ? '#bd3840' : '#ff5a43')
  b(-145, -60, 7, 5, '#fff4bf')
  b(-155, -34, 32, 9, ink)
  b(-154, -34, 27, 4, '#b4b9bb')
  b(122, -36, 31, 11, ink)
  b(123, -35, 29, 5, '#c8d0c7')
  b(120, -70, 27, 14, ink)
  b(122, -69, 15, 10, '#fff2bf')
  b(139, -69, 6, 10, '#ef8a3f')
  b(124, -54, 23, 5, f.dark)
  if (moving) glow(139, -65, 44, '#fff0b660')
  b(-132, -69, 18, 10, f.dark)
  b(-131, -68, 16, 8, f.body)
  for (let i = 0; i < 14; i++) b(-126 + rnd(i) * 63, -41 + rnd(i + 9) * 9, 5, 1, '#3f365448')
  line(c, 68, -81, 134, -76, 3, f.light)
  b(-48, -119, 25, 39, ink)
  b(-46, -117, 21, 35, '#2a465b')
  p('#507283', -46, -117, -25, -117, -46, -91)
  b(-40, -39, 89, 6, ink)
  b(-40, -37, 89, 2, '#859493')
  for (const wx of [-98, 100]) wheel(c, wx, x / z)

  // La abertura permanece vacía salvo por el asiento, tablero y ocupante.
  p(ink, -19, -26, -19, -121, 34, -121, 60, -80, 60, -26)
  p('#334557', -15, -79, -15, -117, 32, -117, 56, -79)
  b(-15, -97, 13, 55, '#504756')
  b(-14, -98, 13, 13, '#807070')
  b(-14, -58, 40, 14, '#685567')
  b(43, -77, 14, 38, '#3a3543')
  line(c, 32, -66, 43, -85, 5, '#151625')
  line(c, 37, -73, 50, -67, 4, '#131728')
  b(-18, -26, 78, 5, ink)
  b(-17, -25, 76, 2, '#afaaa2')

  const outside = exit >= 0.79
  const person = () => {
    if (action === 'empty') return
    c.save()
    const step = exit > 0.24 && exit < 0.97
    const bx = 8 + exit * 11 + walk * (jason ? 115 : 170)
    // La Ganado tiene una ventanilla estrecha. Ajustar al asiento y volver a la
    // escala de pie a medida que sale, sin levantar el cuerpo sobre el techo.
    const seated = finish ? 1 - ease(exit / 0.72) : 0
    const by = 6 + exit * 13 + Math.sin(exit * Math.PI) * 5 - seated * 34
    if (!outside) {
      c.beginPath()
      c.rect(-17, -119, 75, 92 + ease(exit / 0.77) * 52)
      c.clip()
    }
    // El pasajero va sentado, con las rodillas por encima del umbral.
    // Al salir se libera la mano y las piernas pasan delante del estribo.
    const z = 1.45 + exit * 0.2 - seated * 0.36
    const reach = !step && walk === 0 && (exit < 0.25 || open > 0.06)
    if (reach && jason) {
      actor('jfight', bx, by, 'gunidle', 3, 0, z)
      const shoulder = by + seated * 21,
        hx = bx + 26 + open * 15,
        hy = shoulder - 66 + open * 9
      for (const [width, col] of [
        [13, ink],
        [10, '#e49261'],
        [6, '#ffb575'],
      ] as const) {
        line(c, bx + 4, shoulder - 67, bx + 12, shoulder - 47, width, col)
        line(c, bx + 12, shoulder - 47, hx, hy, width, col)
      }
      b(hx - 4, hy - 4, 9, 8, '#ffb575')
    } else {
      const pose =
        (walk > 0 && walk < 1) || step ? 'walk' : reach ? (open > 0.52 ? 'point' : 'talk') : action
      actor(
        jason ? 'duval' : 'brianSun',
        bx,
        by,
        pose,
        3,
        pose === 'walk' ? exit * 4 + walk * 14 : reach ? 3 : t * 4,
        z,
      )
    }
    if (exit < 0.24) {
      const h = by - 38 + exit * 25
      p(
        ink,
        bx - 12,
        h - 5,
        bx + 25,
        h - 4,
        bx + 34,
        h + 6,
        bx + 38,
        h + 21,
        bx + 18,
        h + 20,
        bx + 14,
        h + 10,
        bx - 12,
        h + 9,
      )
      b(bx - 10, h - 3, 35, 10, jason ? '#486b8c' : '#484051')
      b(bx - 8, h - 3, 26, 2, jason ? '#6387ac' : '#605969')
      b(bx + 20, h + 4, 11, 13, jason ? '#375879' : '#362e43')
    }
    c.restore()
  }
  if (!outside) person()
  panel(c, f, open)
  if (outside) person()
  c.restore()
}

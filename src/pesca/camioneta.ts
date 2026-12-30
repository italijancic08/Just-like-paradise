import { actor, box as b, poly as p, glow, label as l } from '../arte'
import { type C, disc, local, limit, ink, line, rnd, ice, truck } from './taller'

export function ease(n: number) {
  const t = limit(n)
  return t * t * (3 - 2 * t)
}

type Finish = { body: string; trim: string; light: string; dark: string }
const silver = { body: '#8495a5', trim: '#dec69a', light: '#e2e2cf', dark: '#44526c' }
export const colors = [
  { name: 'Verde mar', body: '#268f87', light: '#9beac6', trim: '#64c7ab', dark: '#17435a' },
  { name: 'Rojo cereza', body: '#b12e43', light: '#ff9a72', trim: '#ed5348', dark: '#571f34' },
  { name: 'Azul bahía', body: '#2561ab', light: '#80d9ff', trim: '#398ed8', dark: '#192e60' },
  { name: 'Amarillo sol', body: '#ea8d25', light: '#fff59b', trim: '#ffcd42', dark: '#904128' },
  { name: 'Blanco perla', body: '#c7d6db', light: '#ffffec', trim: '#ebeddd', dark: '#60778e' },
  { name: 'Negro grafito', body: '#272940', light: '#8890ab', trim: '#444b64', dark: '#101324' },
]
const old = { body: '#326978', trim: '#598d92', light: '#9dbabe', dark: '#233b51' }

const lengthScale = 1.1, heightScale = 0.86
export function proportions(c: C) {
  c.scale(lengthScale, heightScale)
}
function finishSide(c: C, finish: Finish | undefined, door: number, move: boolean) {
  if (!finish) {
    for (const [cx, cy, w] of [
      [-84, -61, 45],
      [-55, -35, 24],
      [86, -66, 26],
      [117, -46, 13],
      [17, -123, 12],
      ...(door === 0 ? [[15, -42, 32]] : []),
    ]) {
      for (let i = 0; i < w; i++) {
        const dx = Math.floor(rnd(i + cx) * w - w / 2),
          dy = Math.floor(rnd(i + cy) * 10 - 5)
        b(
          cx + dx,
          cy + dy,
          2 + rnd(i) * 5,
          2,
          i % 3 === 0 ? '#bb6741' : i % 3 === 1 ? '#7e483a' : '#673f39',
        )
      }
    }
    for (let i = 0; i < 3; i++)
      line(c, -114, -68 + i * 4, -62 + i * 6, -60 + i * 3, 1, i === 1 ? '#241d2a' : '#efd39f')
    b(70, -80, 23, 3, '#352836')
  } else {
    b(-145, -58, 83, 2, finish.light)
    b(-144, -55, 72, 1, finish.dark)
    l('70', -62, -52, 11, ice, false, 'Title')
    if (move) glow(135, -66, 34, '#ffffb370')
  }
}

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
  reverse = false,
) {
  const f = finish ?? (jason ? old : silver)
  local(c, x, y, z)
  if (jason) proportions(c)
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
  b(-145, -60, 7, 5, reverse ? '#ffffff' : '#a69c91')
  if(reverse) glow(-144,-58,30,'#fffbd496')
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
  for (const wx of [-98, 100]) {
    local(c, wx, 0)
    if (jason) c.scale(heightScale / lengthScale, 1)
    wheel(c, 0, x / z)
    c.restore()
  }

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
    const seated = jason ? 1 - ease(exit / 0.72) : 0
    const by = 6 + exit * 13 + Math.sin(exit * Math.PI) * 5 - seated * 34
    if (!outside) {
      c.beginPath()
      c.rect(-17, -119, 75, 92 + ease(exit / 0.77) * 52)
      c.clip()
    }
    // El pasajero va sentado, con las rodillas por encima del umbral.
    // Al salir se libera la mano y las piernas pasan delante del estribo.
    // Mantener redondas las ruedas y las proporciones naturales del conductor.
    if (jason) {
      c.translate(bx, by)
      c.scale(heightScale / lengthScale, 1)
      c.translate(-bx, -by)
    }
    const z = 1.45 + exit * 0.2 - seated * 0.36
    const reach = !step && walk === 0 && (exit < 0.25 || open > 0.06)
    if (reach && jason) {
      actor('jfight', bx, by, 'gunidle', 3, 0, z)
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
    if (reach && jason) {
      const shoulder = by - 43 * z
      const hx = bx + 26 + open * 13, hy = shoulder + 2 + open * 12
      for (const [width, col] of [[12, ink], [9, '#e49261'], [5, '#ffb575']] as const) {
        line(c, bx - 4, shoulder, bx + 7, shoulder + 17, width, col)
        line(c, bx + 7, shoulder + 17, hx, hy, width, col)
      }
      b(hx - 4, hy - 4, 8, 8, '#ffb575')
    }
    c.restore()
  }
  if (!outside) person()
  panel(c, f, open)
  if (jason) finishSide(c, finish, open, moving)
  if (outside) person()
  c.restore()
}

// Vista trasera compartida entre marina, recorridos, buzón y entrada del taller.
export function rearGanado(
  c: C, x: number, y: number, z: number, t: number, brake = false,
  damage = 0, moving = false, finish?: Finish,
) {
  const f = finish ?? old
  local(c, x, y, z)
  c.scale(1.04, 0.9)
  truck(c, 0, 0, 1, f.body, true, brake)
  b(-32, -65, 64, 3, f.light)
  b(-33, -27, 66, 7, f.trim)
  b(-31, -27, 61, 1, f.light)
  b(-31, -21, 61, 1, f.dark)
  l('V A P I D', 0, -22, 5, ink, true)
  if (!finish) {
    for (let i = 0; i < 42; i++) {
      const cx = i < 20 ? -26 : 23, cy = i % 7 ? -22 : -63
      b(cx + rnd(i) * 16 - 9, cy + (rnd(i + 3) - 0.5) * (cy === -63 ? 2 : 11),
        1 + rnd(10 + i) * 5, 2, ['#9b5136', '#653a36', '#cd7950'][i % 3])
    }
    for (let i = 0; i < 3; i++) line(c, -31, -32 + i * 3, -14 + i, -29 + i * 3, 1, '#fad4a0')
  }
  if (damage >= 1) {
    // Abolladura con metal expuesto y óptica astillada.
    p('#452b37', 9, -31, 31, -29, 33, -17, 21, -20, 15, -18)
    p('#797077', 13, -29, 29, -27, 25, -24, 29, -20, 20, -22)
    line(c, 9, -31, 20, -22, 2, '#cac6b3')
    b(35, -31, 7, 8, ink)
    b(41, -28, 3, 5, '#a99384')
    line(c, 13, -14, 42, -11, 3, '#aeaa9b')
  }
  if (damage >= 2) {
    p(ink, -46, -37, -35, -31, -18, -25, -23, -11, -46, -7)
    p('#625968', -45, -32, -32, -26, -22, -25, -31, -14, -42, -16)
    line(c, -43, -9, -9, -14, 4, '#92878a')
    for (const [u,v] of [[-30,-59],[-28,-45],[-13,-45],[-6,-58],[-24,-52]]) {
      line(c, -20, -51, u, v, 1, '#d3eeee')
    }
    b(-50, -48, 10, 6, ink)
    b(-51, -43, 7, 6, '#767484')
  }
  if (damage >= 3) {
    p(ink, -38, -35, -17, -39, -5, -32, 30, -37, 42, -25, 29, -16, -22, -15)
    for (let i = 0; i < 10; i++) b(-30 + i * 6, -34 + rnd(i) * 7, 5, 9, i % 3 ? f.dark : '#736168')
    b(1, -60, 27, 15, '#0b1020')
    p('#8eacb5', 2, -60, 17, -60, 10, -55, 6, -58, 2, -50)
    line(c, -43, -13, 33, -2, 6, '#767588')
    line(c, -43, -15, 33, -4, 2, '#c4bdac')
    p('#cc964e', -8, -11, 8, -8, 6, -2, -10, -5)
  }
  if (moving && !finish) {
    c.save()
    for (let i = 0; i < 8; i++) {
      const u = (i / 8 + t * 1.1) % 1
      b(-31 - u * 15 + Math.sin(i * 4) * u * 12, -10 + u * 30, 5 + u * 12, 3 + u * 6, '#c8c1b654')
    }
    c.restore()
  }
  if (damage >= 2) {
    c.save()
    const alpha = c.globalAlpha
    for (let i = 0; i < damage * 6; i++) {
      const u = (t * 0.72 + i / (damage * 6)) % 1
      c.globalAlpha = alpha * (1 - u) * (damage === 3 ? 0.8 : 0.47)
      const size = 6 + 21 * u
      b((i % 2 ? 31 : -34) + 14 * Math.sin(t + i) * u, -57 - u * 71, size, size * 0.8,
        damage === 3 ? '#272434' : '#d2ccc9')
    }
    c.restore()
  }
  c.restore()
}

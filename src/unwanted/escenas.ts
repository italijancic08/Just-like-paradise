import { actor, box as b, label as l, glow, gradient, poly as p } from '../arte'
import {
  type C,
  ink,
  gold,
  mint,
  ice,
  pink,
  disc,
  line,
  limit,
  rnd,
  local,
  arrow,
} from '../pesca/taller'
import { homeDay } from '../pesca/casa'
import { warehouse } from '../lab/lugares'
import { palm } from '../costa'
import { lateral } from '../vehiculos'
import { rear, side, paints, pickup } from './autos'
import { yard } from './patio'
import type { Walker } from '../equipate/pelea'

import { ease } from '../pesca/camioneta'
import { clothes, dressed } from './ropa'
export const beats = {
  inicio: [
    [3.4, 'Cal', 'Brian quiere que le traigamos un auto de Hamlet.'],
    [3.4, 'Jason', '¿Y por qué no va él?'],
    [3.8, 'Cal', 'Porque está en el depósito de la policía. Phoenix rojo.'],
    [5.8, 'Jason', 'Entonces vamos en tu camioneta.'],
  ],
  llegada: [
    [3.8, 'Cal', 'La policía guarda autos como si fueran trofeos.'],
    [3.3, 'Jason', 'Hoy vamos a devolverles uno al mundo.'],
    [3.2, 'Cal', '¿Y si nos ven?'],
    [3.6, 'Jason', 'Entonces dejamos de fingir que estamos de visita.'],
    [2.8, 'Cal', 'Ahí está la parte que no me gusta.'],
    [3.2, 'Jason', 'A mí tampoco. Por eso vamos a hacerlo rápido.'],
    [4.1, 'Cal', 'Yo escucho el escáner. El portón se abre desde la oficina.'],
  ],
  alarma: [
    [2.8, 'Central', 'Unidad cuatro, vehículo en movimiento en el lote.'],
    [2.7, 'Cal', '¡Jason, vienen por la entrada!'],
    [2.5, 'Jason', 'Tengo que sacarlos de mi camino.'],
  ],
  libre: [
    [3.6, 'Central', 'Perdimos al Phoenix rojo. Última ubicación conocida, al sur.'],
    [3.1, 'Cal', 'Ya sabes qué color no elegir. Te marqué el taller.'],
  ],
  cabina: [
    [3.2, 'Mecánica', 'Ya quedó la carrocería. Ahora sí, el color.'],
    [3.4, 'Jason', 'Ahora sí. De vuelta al almacén.'],
  ],
  entrega: [
    [3.4, 'Jason', 'Listo. El Phoenix queda aquí.'],
    [3.8, 'Jason', 'Ahí está el pago. Será mejor cambiarme de ropa.'],
  ],
  final: [[3.5, 'Jason', 'A ver si ahora me reconocen.']],
} as const
export type Cut = keyof typeof beats
function zoom(c: C, x: number, y: number, z: number) {
  c.translate(320, 180)
  c.scale(z, z)
  c.translate(-limit(x, 320 / z, 640 - 320 / z), -limit(y, 180 / z, 360 - 180 / z))
}
export function caption(c: C, who: string, text: string) {
  b(0, 303, 640, 57, '#0e0c19fa')
  b(49, 314, 3, 32, gold)
  l(who.toUpperCase(), 63, 324, 10, gold)
  c.font = '13px Space'
  l(text, 63, 343, Math.min(13, (13 * 549) / c.measureText(text).width), ice)
}
export function cinema(
  c: C,
  cut: Cut,
  n: number,
  u: number,
  t: number,
  color: number,
  outfit: number,
  damage: number,
  cleared = false,
) {
  const [, who, text] = beats[cut][n]
  const talk = (name: string) => (who === name ? 'talk' : 'idle')
  const smooth = u * u * (3 - 2 * u)
  c.save()
  if (cut === 'inicio') {
    const a = n === 3 ? u : 0
    zoom(
      c,
      n === 1 ? 335 : n === 2 ? 409 : 320,
      236,
      n === 0 ? 1.02 : n === 3 ? 1 : 1.8 + 0.1 * smooth,
    )
    // Se ve el patio completo, incluidos los pilotes y la escalera, como en Just a Scratch.
    c.save()
    c.translate(0, -40)
    homeDay(c, t)
    c.restore()
    gradient(263, 97, ['#907065', '#50414b', '#302838'])
    b(0, 263, 640, 4, '#584148')
    b(0, 267, 640, 2, '#c79872')
    for (let j = 0; j < 126; j++)
      b(rnd(j) * 640, 271 + rnd(j + 3) * 32, 2 + rnd(j + 7) * 10, 1, '#ffdda635')
    const walk = ease(a / 0.36),
      door = ease((a - 0.28) / 0.12) - ease((a - 0.59) / 0.12)
    const enter = ease((a - 0.4) / 0.2),
      roll = limit((a - 0.71) / 0.29)
    const x = 190 + 635 * roll * roll
    // Cal llega por la acera del fondo. Jason entra por la puerta que mira a cámara.
    if (a < 0.42)
      actor('calKeys', 421 - 234 * ease(a / 0.42), 269, walk ? 'walk' : talk('Cal'), 1, t * 7, 1.06)
    pickup(c, x, 284, 0.88, t, door, 1 - enter, a >= 0.36, roll > 0)
    if (a < 0.36)
      actor(
        'duval',
        339 - 131 * walk,
        295,
        walk ? 'walk' : talk('Jason'),
        walk ? 1 : 3,
        t * 7,
        1.19,
      )
    glow(214, 91, 203, '#ffdd862d')
  } else if (cut === 'llegada') {
    if (n === 0 || n === 6) {
      zoom(c, n === 0 ? 475 : 117, 121, 1 + smooth * 0.56)
      yard(c, t)
    } else {
      zoom(c, n % 2 === 0 ? 404 : 355, 219, (n > 3 ? 1.65 : 1.21) + 0.13 * smooth)
      roadside(c, t)
      pickup(c, 209, 249, 0.89, t)
      actor('calKeys', 436, 273, talk('Cal'), 1, t * 6, 1.21)
      const walk = n === 5 ? ease((u - 0.47) / 0.53) : 0
      actor(
        'duval',
        336 + 185 * walk,
        278 + 15 * Math.sin(Math.PI * walk) - 71 * walk ** 4,
        walk ? 'walk' : talk('Jason'),
        3,
        t * 6,
        1.25 - 0.27 * walk,
      )
    }
  } else if (cut === 'alarma') {
    if (n === 0) {
      zoom(c, 528, 122, 2.1 - 0.55 * smooth)
      yard(c, t, undefined, 'puerta', true, false, cleared)
    } else {
      roadside(c, t, true, cleared)
      const x = n === 1 ? 741 - 455 * ease(u) : 286 - 465 * u * u
      lateral(c, x, 235, 0.72, true, t, -x)
      glow(x, 160, 104, Math.sin(t * 14) > 0 ? '#f8243d7e' : '#2078ff84')
      if (n === 2) {
        const car = -140 + 940 * u * u
        side(c, car, 287, 0.92, -1, car / 22, 0, true)
      }
    }
  } else if (cut === 'libre') {
    zoom(c, 320, 215, 1 + smooth * 0.11 + n * 0.23)
    riverside(c, t)
    side(c, 246 + 18 * t, 278, 1.36, -1, t * 17, damage, true)
    glow(463 + 18 * t, 219, 47, '#fffcc863')
  } else if (cut === 'cabina') {
    workshop(c, t, color, 0, n ? 1 : u)
  } else if (cut === 'entrega') {
    if (!n) {
      dock(c, t, color, 1, 0, damage, ease((u - 0.07) / 0.82))
    } else {
      garage(c, t)
      side(c, 267, 256, 1.08, color, 0, damage)
      const q = ease(u / 0.65)
      actor('duval', 313 + 185 * q, 281 - 5 * q, q < 1 ? 'walk' : 'idle', 3, t * 8, 1.37)
      if (q < 1) {
        b(537, 211, 30, 8, '#589463')
        b(537, 211, 30, 4, '#abe59a')
        b(548, 211, 6, 8, ice)
      }
    }
  } else {
    zoom(c, 435, 225, 1.28 + smooth * 0.19)
    street(c, t)
    dressed(c, 455, 275, 1.42, outfit, t)
    glow(527, 110, 117, '#ffc2524a')
  }
  c.restore()
  b(0, 0, 640, 18, '#0e0c19')
  if (n === 0 && (cut === 'inicio' || cut === 'llegada')) {
    b(21, 38, cut === 'inicio' ? 307 : 209, 48, '#111122e1')
    b(21, 38, 4, 48, pink)
    l(cut === 'inicio' ? 'UNWANTED ATTENTION' : 'HAMLET', 35, 64, 26, ice, false, 'Title')
    l(cut === 'inicio' ? '06     •     LOS CAYOS' : 'DEPÓSITO MUNICIPAL', 36, 79, 10, gold)
  }
  caption(c, who, text)
}
// La radio pierde la señal sobre el río. El guardarraíl y la costa avanzan a velocidades distintas.
function riverside(c: C, t: number) {
  gradient(0, 160, ['#31214a', '#a95074', '#ff965d', '#ffdb8a'])
  disc(c, 451, 91, 38, '#ffdf98')
  glow(451, 92, 111, '#ff9c52b8')
  for (let j = 0; j < 22; j++) {
    const x = ((j * 58 + 904 - t * 9) % 904) - 76,
      h = 23 + rnd(j * 9) * 79
    b(x, 148 - h, 62, h, '#49334e')
    b(x + 6, 144 - h, 38, 6, '#5e3c51')
    if (j % 3 === 0) {
      b(x + 36, 105 - h, 9, 47, '#392b48')
      b(x + 36, 107 - h, 9, 5, '#c45762')
      glow(x + 40, 106 - h, 6, '#fe505da0')
    }
    for (let f = 0; f < 6; f++)
      for (let k = 0; k < 4; k++)
        if (h > 15 * f + 13)
          b(x + k * 13 + 6, 139 - 15 * f, 8, 4, rnd(j + f + k) > 0.54 ? '#ffb966' : '#815372')
  }
  gradient(148, 79, ['#bc6471', '#774360', '#313253'])
  for (let j = 0; j < 146; j++) {
    const x = ((rnd(j) * 742 - t * 21 + 742) % 742) - 36
    b(
      x,
      151 + 62 * rnd(j + 115),
      3 + 15 * rnd(j + 2),
      2,
      Math.abs(x - 450) < 40 ? '#ffc685ae' : '#f6b7794d',
    )
  }
  for (let j = 0; j < 4; j++) {
    const x = ((j * 231 + 1848 - t * 207) % 924) - 100
    b(x, 56, 7, 170, ink)
    p(ink, x, 58, x + 34, 28, x + 81, 28, x + 81, 34, x + 38, 34, x, 66)
    b(x + 57, 34, 24, 4, ice)
    glow(x + 68, 35, 52, '#ffcf749f')
  }
  for (let j = 0; j < 14; j++) b(((j * 61 + 1708 - t * 234) % 854) - 62, 193, 7, 39, ink)
  b(0, 190, 640, 8, '#202039')
  b(0, 190, 640, 2, '#ec9874')
  b(0, 214, 640, 10, '#242039')
  gradient(224, 136, ['#645265', '#40344c', '#282137'])
  for (let j = 0; j < 6; j++) b(((j * 161 + 2898 - t * 317) % 966) - 125, 287, 94, 5, '#f7ca8ead')
}
export function workshop(c: C, t: number, color: number, damage: number, spray = -1) {
  gradient(0, 360, ['#11253c', '#45627a', '#152038'])
  for (let i = 0; i < 17; i++) {
    const x = i * 40
    b(x, 0, 2, 249, '#2a3d56')
    b(x, 208, 40, 29, '#913a57')
    b(x, 211, 40, 5, '#ee7a61')
    line(c, x, 246, x + (x - 320) * 0.48, 360, 1, '#7895aa55')
  }
  for (let y = 250; y < 360; y += 19) b(0, y, 640, 1, '#7f909d66')
  for (const x of [40, 599]) {
    b(x - 10, 0, 20, 255, ink)
    b(x - 4, 5, 8, 208, '#e6ffff')
    glow(x, 92, 95, '#6bcff165')
    for (let i = 0; i < 4; i++) b(x - 25 + i * 13, 233, 7, 18, i % 2 ? gold : ink)
  }
  b(219, 13, 242, 55, ink)
  b(223, 17, 234, 2, '#63efda')
  l('PAY ’N’ SPRAY', 340, 51, 30, pink, true, 'Title')
  glow(321, 55, 117, '#ff4b913f')
  for (let x = 98; x < 620; x += 150) {
    b(x - 47, 96, 92, 6, ice)
    p('#cafaff15', x - 47, 102, x + 45, 102, x + 91, 254, x - 98, 254)
  }
  if (spray >= 0 && spray < 1) {
    const x = 73 + 483 * spray
    side(c, 320, 263, 1.36, -1)
    c.save()
    c.beginPath()
    c.rect(0, 0, x, 360)
    c.clip()
    side(c, 320, 263, 1.36, color)
    c.restore()
    glow(x, 210, 84, paints[color][1] + 'af')
    b(x - 7, 104, 14, 62, ink)
    b(x - 19, 143, 38, 18, '#7896aa')
    for (let j = 0; j < 140; j++) {
      const u = (t * 1.8 + rnd(j)) % 1
      b(x + u * (rnd(j + 11) - 0.5) * 165, 163 + 105 * u, 4 + 9 * u, 5 + 7 * u, '#c2f7ff5c')
    }
  } else if (spray === 1) side(c, 320, 263, 1.36, color)
  else side(c, 418, 260, 1.21, color, 0, damage)
}
// El primer plano es una calle lateral. Todo lo que forma parte del lote queda detrás de la cerca.
function roadside(c: C, t: number, departed = false, cleared = false) {
  c.save()
  c.translate(0, -44)
  yard(c, t, undefined, departed ? 'puerta' : 'acceso', false, departed, cleared)
  c.restore()
  b(0, 148, 640, 46, '#382f46ac')
  for (let x = -56; x < 640; x += 12) {
    if (x > 425 && x < 545) continue
    line(c, x, 192, x + 44, 99, 1, '#bbb4ba99')
    line(c, x, 99, x + 44, 192, 1, '#bbb4ba99')
  }
  for (const x of [8, 113, 221, 331, 454, 555, 635]) b(x, 89, 6, 109, ink)
  for (const y of [98, 184]) {
    b(0, y, 459, 5, ink)
    b(555, y, 85, 5, ink)
  }
  b(42, 103, 219, 58, ink)
  b(46, 107, 211, 50, '#284853')
  l('HAMLET POLICE', 151, 134, 22, ice, true, 'Title')
  l('VEHICLE IMPOUND    /    04', 151, 149, 10, gold, true)
  for (const x of [454, 555]) {
    b(x - 3, 155, 12, 44, ink)
    b(x - 3, 161, 12, 9, gold)
  }
  gradient(196, 164, ['#927570', '#5e515f', '#312635'])
  b(0, 201, 640, 12, '#b59a86')
  b(0, 213, 640, 4, '#463240')
  for (let i = 0; i < 10; i++) {
    b(i * 70, 201, 2, 12, '#604348')
    b(i * 74, 250, 45, 3, '#f8d09290')
  }
  for (let j = 0; j < 300; j++)
    b(rnd(j) * 640, 219 + rnd(j + 60) * 81, 2 + 9 * rnd(j + 3), 1, '#e6c39538')
  b(0, 293, 640, 3, '#ffcc8294')
}
function garage(c: C, t: number) {
  gradient(0, 360, ['#202033', '#4e4854', '#272333'])
  for (let x = 0; x < 640; x += 16) b(x, 4, 3, 188, '#19162966')
  b(0, 165, 640, 22, '#81533a')
  for (const x of [32, 224, 402, 594]) {
    b(x - 5, 0, 10, 192, ink)
    line(c, x, 0, x + 96, 53, 7, ink)
    line(c, x, 0, x - 96, 53, 7, ink)
  }
  for (const x of [135, 318, 505]) {
    b(x - 60, 52, 120, 6, ink)
    b(x - 56, 58, 112, 3, ice)
    p('#ffebc312', x - 56, 61, x + 56, 61, x + 114, 244, x - 114, 244)
    glow(x, 62, 85, '#ffcd7954')
  }
  gradient(188, 172, ['#615868', '#403849', '#292237'])
  for (let i = -6; i <= 6; i++) line(c, 320 + i * 43, 188, 320 + i * 89, 360, 1, '#251e31')
  for (const y of [202, 230, 274, 337]) b(0, y, 640, 1, '#221e31')
  for (const x of [12, 436, 527]) {
    for (let j = 0; j < (x === 527 ? 1 : 2); j++) {
      const y = 187 - 57 * (j + 1)
      b(x, y, 82, 57, ink)
      b(x + 2, y + 2, 78, 53, '#986449')
      for (let k = 0; k < 6; k++) b(x + 3 + k * 13, y + 3, 2, 51, '#553236')
      line(c, x + 4, y + 4, x + 77, y + 53, 6, '#c38a59')
    }
  }
  b(492, 218, 133, 11, ink)
  for (const x of [500, 603]) b(x, 228, 10, 35, ink)
  glow(556, 198, 45 + Math.sin(t) * 2, '#ffbe714f')
}
export function dock(
  c: C,
  t: number,
  color: number,
  depth: number,
  lane: number,
  damage: number,
  shutter = 0,
) {
  garage(c, t)
  for (const x of [0, 480]) {
    b(x, 0, 160, 246, '#35546a')
    for (let k = 0; k < 14; k++) b(x + 12 * k, 0, 3, 246, '#24394e')
    b(x, 186, 160, 60, '#243346')
    b(x, 184, 160, 4, '#cc9457')
  }
  b(0, 0, 640, 65, ink)
  b(0, 4, 640, 55, '#35546a')
  l('KEY LENTO    /    STORAGE  04', 320, 42, 26, ice, true, 'Title')
  b(56, 98, 67, 53, ink)
  l('04', 90, 140, 43, gold, true, 'Title')
  for (const x of [149, 480]) {
    b(x, 62, 12, 186, ink)
    for (let y = 160; y < 244; y += 18) b(x, y, 12, 8, gold)
  }
  gradient(246, 114, ['#897672', '#685967', '#362f41'])
  b(161, 241, 319, 6, '#aba195')
  for (const side of [-1, 1]) line(c, 320 + side * 138, 248, 320 + side * 207, 360, 3, gold)
  for (let k = 0; k < 3; k++) {
    const y = 263 + k * 27
    p('#ffde9077', 287, y, 320, y - 11, 353, y, 353, y + 5, 320, y - 6, 287, y + 5)
  }
  const z = 1.39 - 0.72 * depth
  rear(c, 320 + lane * z, 325 - depth * 117, z, color, depth > 0.96, damage, t)
  if (shutter) {
    const h = Math.ceil(182 * shutter)
    b(160, 64, 320, h, '#35546a')
    for (let j = 1; j < h; j += 9) b(160, 64 + j, 320, 2, '#18253b')
    b(160, 61 + h, 320, 5, ink)
  }
}
export function street(c: C, t: number, h?: Walker) {
  gradient(0, 214, ['#5b3f6b', '#ee9b79', '#ffcf88'])
  c.save()
  c.beginPath()
  c.rect(0, 49, 346, 149)
  c.clip()
  c.translate(0, 35)
  c.scale(0.54, 0.7)
  warehouse(c, t, 0, true)
  c.restore()
  gradient(198, 162, ['#9b8274', '#745d68', '#332c44'])
  b(0, 35, 346, 14, '#37274b')
  b(0, 42, 346, 2, '#f0a781')
  palm(24, 197, 157, 1.5)
  for (let x = 0; x < 640; x += 64) line(c, x, 212, x - 52, 325, 1, '#3a233c49')
  b(0, 246, 640, 3, '#694456')
  b(0, 247, 640, 1, '#d9a581')
  for (let k = 0; k < 55; k++) b(rnd(k) * 640, 251 + 72 * rnd(k + 221), 5, 1, '#a589886c')
  palm(598, 194, 183, 2)
  b(323, 50, 282, 158, ink)
  b(329, 53, 271, 150, '#b67a68')
  for (let i = 0; i < 13; i++) b(329, 61 + i * 11, 272, 3, '#dba17d')
  b(344, 101, 231, 94, ink)
  b(349, 106, 221, 84, '#354056')
  for (const x of [363, 393, 529, 553]) {
    b(x - 10, 136, 20, 36, clothes[x < 455 ? 0 : 1][1])
    line(c, x, 122, x - 10, 137, 2, gold)
    line(c, x, 122, x + 10, 137, 2, gold)
  }
  b(415, 97, 87, 112, ink)
  b(420, 102, 76, 106, '#37596b')
  b(451, 102, 6, 106, ink)
  b(446, 148, 15, 3, gold)
  b(315, 40, 298, 51, '#332038')
  b(321, 45, 286, 3, pink)
  l('BIG  SHOTS', 464, 78, 29, ice, true, 'Title')
  for (let j = 0; j < 20; j++) b(317 + 15 * j, 91, 15, 16, j % 2 ? ice : '#c63956')
  for (let x = 38; x < 640; x += 77) b(x, 224, 44, 2, '#ffc785aa')
  for (const x of [386, 524]) {
    b(x, 184, 26, 15, '#9a4846')
    for (let i = 0; i < 7; i++)
      line(c, x + 12, 184, x - 2 + 5 * i, 155 + rnd(i) * 20, 6, i % 2 ? '#20575a' : '#42906c')
  }
  palm(304, 210, 177, 4)
  glow(455, 100, 103, '#ff9a4966')
  if (h) {
    arrow(455, 201 + 4 * Math.sin(t * 4))
    h.draw(t, 1.05)
  }
}
export function fitting(c: C, t: number, i: number) {
  gradient(0, 360, ['#34253b', '#97585f', '#d09679'])
  for (let x = 0; x < 640; x += 32) b(x, 0, 1, 278, '#512740')
  b(0, 273, 640, 10, ink)
  for (let k = 0; k < 3; k++) {
    const x = 75 + 95 * k
    b(x - 42, 47, 84, 5, gold)
    for (let j = 0; j < 6; j++) b(x - 40 + j * 14, 52, 12, 202, j % 2 ? '#6d3049' : '#813653')
  }
  b(346, 17, 216, 284, ink)
  b(352, 22, 204, 273, '#56677a')
  p('#b1edf72a', 352, 24, 495, 24, 352, 198)
  for (const x of [334, 576])
    for (let j = 0; j < 8; j++) {
      disc(c, x, 32 + j * 36, 5, ice)
      glow(x, 32 + j * 36, 15, '#ffc377a8')
    }
  dressed(c, 452, 286, 2.84, i, t)
}

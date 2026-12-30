import { bag, shutters } from './botin'
import { DYE } from './ruta'
import { pistol } from './pesca/manos'
import { aftermath, caption, endTime } from './tommy'
// Planos del recuerdo. El tiempo de escena controla las acciones que ocurren una única vez.
import {
  actor,
  box as b,
  poly as p,
  glow,
  label,
  gradient,
  cafeName,
  cafe,
  avenue,
  shop,
  counter,
  bills,
  alarm,
  street,
  portrait,
} from './arte'
import { ease, lateral } from './vehiculos'
import { END, WORLD, groundAt, ROOFS, officerAt } from './ruta'
type C = CanvasRenderingContext2D
const { max, min, sin, round } = Math
const ink = '#191529',
  gold = '#ffdea2',
  paper = '#f5e3bd',
  rose = '#fa7789',
  wood = '#874855'
export const SHOCK = 0.86
export const CAFE_CUT = 12,
  CAFE_TIME = CAFE_CUT + 2.74,
  ENTRY_TIME = 5.28,
  HANDOVER = 2.25,
  STRUGGLE = 2.2,
  FREED = 1.26,
  ARREST_TIME = endTime
function focus(c: C, x: number, y: number, z: number) {
  c.translate(320, 180)
  c.scale(z, z)
  c.translate(
    -round(max(320 / z, min(640 - 320 / z, x))),
    -round(max(180 / z, min(360 - 180 / z, y))),
  )
}
function line(c: C, who: string, text: string, y = 297) {
  c.font = '13px Space,sans-serif'
  const w = round(c.measureText(text).width) + 38
  b(320 - w / 2, y - 29, w, 41, '#160f23ee')
  b(320 - w / 2, y - 29, 3, 41, rose)
  const face =
    who === 'LUCÍA' ? 'masked' : who === 'POLICÍA' ? 'p38_0' : who === 'CLIENTE' ? 'p21_0' : 'p20_0'
  b(320 - w / 2 - 41, y - 29, 41, 41, ink)
  portrait(face, 320 - w / 2 - 39, y - 27, 37)
  label(who, 320, y - 15, 9, gold, true)
  label(text, 320, y + 2, 13, paper, true)
}
function officeWall(reverse: boolean) {
  gradient(0, 360, reverse ? ['#58414d', '#917270', '#513c51'] : ['#645166', '#a4806a', '#4e3444'])
  for (let i = 0; i < 13; i++) b(i * 55, 0, 2, 240, '#49344748')
  b(0, 178, 640, 142, '#44354b')
  b(0, 170, 640, 9, '#513643')
  b(0, 170, 640, 2, '#be805e')
  const x = reverse ? 34 : 346
  b(x - 8, 31, 266, 134, ink)
  b(x, 36, 250, 121, reverse ? '#7b8c97' : '#e5b780')
  for (let k = 0; k < 10; k++) {
    b(x, 39 + 12 * k, 250, 5, '#493e55')
    b(x, 39 + 12 * k, 250, 2, '#b9a082')
  }
  b(x + 118, 32, 8, 129, ink)
  p('#ffdc9623', x, 157, x + 250, 157, x + 126, 300, x - 173, 300)
  const cabinet = reverse ? 488 : 33
  b(cabinet - 4, 56, 121, 196, ink)
  for (let k = 0; k < 4; k++) {
    const v = 62 + 46 * k
    b(cabinet, v, 111, 43, '#535569')
    b(cabinet + 1, v, 109, 3, '#75768a')
    b(cabinet + 38, v + 9, 35, 13, ink)
    b(cabinet + 41, v + 11, 29, 8, paper)
    b(cabinet + 39, v + 28, 32, 4, '#303048')
  }
  const u = reverse ? 345 : 194
  b(u, 62, 104, 67, ink)
  b(u + 6, 68, 92, 55, paper)
  label('HAMLET', u + 52, 86, 14, wood, true, 'Title')
  for (let i = 0; i < 3; i++) b(u + 19, 93 + 5 * i, 65 - i * 6, 2, '#927465')
  b(u + 71, 106, 13, 11, '#b77345')
  glow(x + 106, 121, 199, reverse ? '#a3bffd35' : '#ffd08759')
}
function file(x: number, y: number) {
  p('#c08c59', x, y, x + 103, y, x + 132, y + 31, x + 8, y + 31)
  p(paper, x + 3, y - 2, x + 99, y - 2, x + 120, y + 25, x + 17, y + 25)
  for (let i = 0; i < 4; i++) b(x + 14 + i * 3, y + 3 + 5 * i, 64 - i * 6, 2, '#927369')
  b(x + 82, y + 6, 18, 10, wood)
}
export function interview(
  c: C,
  t: number,
  s: number,
  who: string,
  age: number,
  remaining: number,
  back: boolean,
) {
  const wide =
    s < 1.6 ||
    (back && (remaining === 6 || remaining === 1)) ||
    (!back && remaining === 4 && age < 1.75)
  const lucia = who === 'Lucía',
    answer = age > 2.52 && remaining > 1 && age < 3.9
  const reverse = answer ? !lucia : lucia
  c.save()
  if (!wide) focus(c, reverse ? 280 : 377, 158, 1.02 + 0.068 * ease(age / 3))
  officeWall(!wide && reverse)
  const writing = (!lucia && age < 0.67) || (lucia && age > 1.25 && age < 2.91)
  if (wide) {
    for (const x of [155, 472]) {
      b(x - 48, 139, 96, 119, ink)
      b(x - 42, 144, 84, 93, '#594053')
    }
    actor('p1_1', 172, 276, lucia ? 'talk' : 'listen', 3, t * 4, 2.1)
    actor('p12_0', 455, 275, writing ? 'note' : lucia ? 'idle' : 'talk', 1, t * 4, 2.12)
    b(102, 201, 442, 28, wood)
    b(99, 200, 447, 5, '#d1845b')
    b(98, 229, 450, 15, ink)
    b(129, 244, 392, 92, '#522e42')
    file(296, 204)
    b(218, 184, 22, 25, '#427483')
    b(216, 182, 26, 4, paper)
    b(391, 148, 5, 60, ink)
    b(373, 204, 40, 7, ink)
    p('#25515a', 373, 140, 412, 140, 429, 170, 355, 170)
    b(358, 168, 68, 4, gold)
    glow(389, 186, 63, '#ffbc6083')
  } else {
    const center = reverse ? 235 : 407
    b(center - 94, 118, 188, 185, ink)
    b(center - 85, 123, 170, 154, '#47364a')
    const action = reverse
      ? lucia
        ? 'talk'
        : age > 3.3
          ? 'look'
          : 'listen'
      : writing
        ? 'note'
        : lucia
          ? 'idle'
          : 'talk'
    actor(
      reverse ? 'p1_1' : 'p12_0',
      center,
      reverse ? 347 : 343,
      action,
      reverse ? 3 : 1,
      t * (action === 'talk' ? 5 : 3),
      3.58,
    )
    b(0, 231, 640, 98, wood)
    b(0, 231, 640, 5, '#c07959')
    file(reverse ? 305 : 217, 235)
    b(reverse ? 161 : 479, 198, 34, 46, '#355663')
    b(reverse ? 158 : 476, 196, 40, 6, paper)
    // Hombro en primer término y plano inverso, respetando el eje de las miradas.
    actor(reverse ? 'p12_0' : 'p1_1', reverse ? 566 : 73, 459, 'idle', 2, t * 2, 4.98)
    glow(reverse ? 43 : 592, 111, 167, reverse ? '#80bbee30' : '#ffd47f3b')
  }
  c.restore()
}
function dinerTable(t: number) {
  b(0, 235, 640, 102, '#5a303c')
  b(0, 239, 640, 9, '#cc745a')
  b(0, 251, 640, 57, '#9f5251')
  for (let i = 0; i < 30; i++) b((i * 127) % 640, 255 + ((i * 31) % 45), 12 + i, 1, '#68374966')
  b(291, 274, 104, 9, '#48263d')
  b(299, 270, 91, 6, paper)
  b(364, 235, 25, 26, ink)
  b(367, 239, 17, 16, '#9f5251')
  b(315, 224, 52, 46, ink)
  b(319, 229, 44, 39, paper)
  b(351, 229, 12, 39, '#cfaa89')
  b(316, 223, 50, 6, '#fff1c5')
  b(322, 224, 39, 3, '#522d37')
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 12; i++) {
      const a = (t * 19 + i * 4 + j * 14) % 52
      b(326 + j * 11 + 4 * sin(a * 0.19 + j), 219 - a, 3, 5, '#fff4d648')
    }
  p(paper, 425, 249, 477, 249, 498, 294, 437, 294)
  for (let i = 0; i < 5; i++) b(432 + 3 * i, 256 + i * 5, 40 - i * 3, 2, wood)
  b(456, 284, 28, 3, ink)
}
// La mesa se ve desde los ojos de Lucía. Las dos apariciones del recuerdo
// usan el mismo reloj, incluidos los avisos y la mirada al local de enfrente.
function notifications(c: C, t: number) {
  gradient(0, 360, ['#884249', '#bc6956', '#733546'])
  for (let j = 0; j < 11; j++) {
    b(0, 8 + j * 36, 640, 2, '#52223c58')
    for (let k = 0; k < 9; k++)
      b(
        (j * 137 + k * 67) % 640,
        14 + j * 36 + ((k * 13) % 22),
        24 + ((k * 31) % 60),
        2,
        '#64293d35',
      )
  }
  function disc(x: number, y: number, r: number, color: string) {
    for (let j = -r; j <= r; j += 2) {
      const w = round(Math.sqrt(r * r - j * j))
      b(x - w, y + j, 2 * w, 2, color)
    }
  }
  disc(518, 146, 78, '#54263b80')
  disc(523, 135, 76, '#d09573')
  disc(523, 130, 73, paper)
  b(546, 141, 44, 32, '#ad7359')
  b(548, 138, 40, 29, '#fff1cc')
  b(553, 145, 27, 14, '#ce9a78')
  disc(518, 131, 53, '#a46a53')
  disc(518, 123, 52, '#fff4d6')
  disc(518, 123, 44, '#4b2331')
  disc(518, 126, 39, '#784132')
  disc(521, 129, 34, '#452332')
  for (let i = 0; i < 12; i++)
    b(485 + i * 3, 108 + round(6 * sin(t * 1.3 + i * 0.24)), 4, 3, '#ffdfa444')
  p('#f8d5a7', 480, 229, 604, 205, 640, 360, 499, 360)
  for (let i = 0; i < 9; i++)
    p(
      '#9b6459',
      498 + i * 2,
      243 + 10 * i,
      589 + i * 2,
      225 + 10 * i,
      589 + i * 2,
      227 + 10 * i,
      498 + i * 2,
      245 + 10 * i,
    )
  b(0, 0, 640, 360, '#3b142c44')
  // Manga, muñeca y dedos por detrás de la carcasa.
  p(ink, 35, 360, 149, 200, 211, 136, 336, 308, 284, 360)
  p('#9393ad', 43, 360, 130, 229, 263, 310, 244, 360)
  p('#c1c2d1', 56, 360, 132, 243, 152, 258, 120, 308, 142, 306, 103, 360)
  p('#e19a68', 123, 233, 190, 152, 260, 278, 214, 313)
  p('#ffd480', 125, 227, 134, 217, 226, 290, 218, 300)
  c.save()
  c.translate(307 + round(2 * sin(t * 2)), 180 + round(2 * sin(t * 2.6)))
  function panel(x: number, y: number, w: number, h: number, color: string, r = 5) {
    b(x + r, y, w - 2 * r, h, color)
    b(x, y + r, w, h - 2 * r, color)
    b(x + 2, y + 2, w - 4, h - 4, color)
  }
  for (let i = 0; i < 3; i++) {
    panel(69, -42 + 43 * i, 46 - i * 4, 39, ink, 9)
    panel(72, -39 + 43 * i, 40 - i * 4, 32, '#bb694c', 7)
    panel(75, -39 + 43 * i, 36 - i * 4, 21, '#f4aa75', 6)
  }
  panel(-103, -161, 206, 347, ink, 16)
  panel(-100, -158, 200, 338, '#78859a', 14)
  panel(-98, -156, 196, 334, '#151426', 14)
  panel(-93, -150, 186, 320, '#313656', 12)
  c.save()
  c.beginPath()
  c.roundRect(-93, -150, 186, 320, 12)
  c.clip()
  c.save()
  c.translate(-93, 0)
  gradient(-150, 321, ['#23294d', '#a04b75', '#ff936e', '#51375e'], 186)
  c.restore()
  disc(50, 55, 35, '#ffc385')
  for (let i = 0; i < 18; i++) b(-93, 80 + i * 5, 186, 2, '#321a4244')
  for (let i = 0; i < 24; i++) b(8 + ((i * 29) % 64), 83 + i * 3, 8 + (i % 12), 1, '#ffcc8b66')
  p('#30203d', -100, 150, -62, 73, -58, 73, -80, 145)
  for (let i = -3; i <= 3; i++)
    p('#30203d', -60, 75, -60 + i * 10, 48 + Math.abs(i) * 5, -60 + i * 18, 60 + Math.abs(i) * 9)
  c.restore()
  panel(-26, -144, 52, 9, ink, 4)
  b(16, -142, 4, 4, '#3f5067')
  label('5G', -78, -133, 9, '#f7eff0')
  for (let i = 0; i < 4; i++) b(47 + 3 * i, -135 - i * 2, 2, 3 + i * 2, paper)
  b(65, -141, 16, 9, paper)
  b(81, -139, 2, 5, paper)
  b(66, -140, 14, 7, ink)
  b(67, -139, 9, 5, '#90efc0')
  label('9:41', 0, -88, 43, '#fff2e2', true, 'Title')
  label('MIÉRCOLES', 0, -72, 9, '#ffdccc', true)
  const u = ease((t - 5.78) / 0.28)
  function alert(y: number, bank: boolean, title: string, body: string, when: string) {
    panel(-86, y + 2, 172, 57, '#25193160', 8)
    panel(-86, y, 172, 56, '#fff6eafa', 8)
    panel(-79, y + 6, 17, 17, bank ? '#187e79' : '#b63a5a', 4)
    label(bank ? '$' : '!', -71, y + 19, 13, '#fff9dc', true)
    label(bank ? 'BANCO' : 'PAGOS', -56, y + 18, 10, bank ? '#176663' : '#a13051')
    label(when, 57, y + 17, 8, '#774958', true)
    label(title, -77, y + 36, 12, ink)
    label(body, -77, y + 49, 10, '#523648')
  }
  alert(-55 + 62 * u, true, 'Saldo bajo', 'Disponible   $ 12,48', 'ahora')
  alert(7 + 62 * u, false, 'Factura vencida', 'Quedan $ 146 por pagar', 'ayer')
  if (u > 0) {
    c.save()
    c.globalAlpha = u
    alert(-55 - 10 * (1 - u), true, 'Pago rechazado', 'Fondos insuficientes', 'ahora')
    c.restore()
  }
  b(-28, 145, 56, 3, '#fff1ec')
  b(-105, -89, 4, 26, '#8d96ad')
  b(-105, -55, 4, 26, '#8d96ad')
  // Pulgar sobre el borde izquierdo.
  const v = round(4 * sin(t * 2.2))
  p(
    ink,
    -163,
    46,
    -139,
    -12 + v,
    -110,
    -37 + v,
    -96,
    -34 + v,
    -89,
    -23 + v,
    -103,
    21,
    -108,
    72,
    -124,
    104,
  )
  p(
    '#ef9d6a',
    -160,
    46,
    -135,
    -9 + v,
    -109,
    -33 + v,
    -98,
    -30 + v,
    -93,
    -22 + v,
    -107,
    19,
    -112,
    72,
    -125,
    103,
  )
  p('#ffbf8a', -155, 45, -132, -8 + v, -109, -27 + v, -104, -8 + v, -128, 20)
  panel(-114, -29 + v, 18, 24, '#efb39a', 5)
  b(-112, -26 + v, 13, 3, '#ffd4b6')
  c.restore()
}
export function diner(c: C, s: number) {
  const t = s
  c.save()
  if (s < 2.6) {
    focus(c, 226, 178, 1.07 + 0.34 * ease(s / 2.7))
    cafe(t)
    actor('gray', 185, 233, 'read', 3, s * 1.1, 1.36)
    c.restore()
    c.save()
    c.translate(0, 39)
    const shade = c.createLinearGradient(0, 0, 438, 0)
    shade.addColorStop(0, '#190f22e6')
    shade.addColorStop(0.75, '#190f22bb')
    shade.addColorStop(1, '#190f2200')
    c.fillStyle = shade
    c.fillRect(0, 225, 438, 60)
    portrait('gray', 22, 232, 46)
    b(70, 235, 3, 42, rose)
    label(cafeName.toUpperCase(), 84, 259, 28, paper, false, 'Title')
    label('LEONIDA    /    ANTES DEL ARRESTO', 84, 275, 9, gold)
    c.restore()
    return
  }
  if (s >= 3.95 && s < 8.15) {
    notifications(c, t)
  } else if (s < 9.52) {
    focus(c, 305, 180, 1 + 0.13 * ease((s - 2.6) / 1.35))
    gradient(0, 360, ['#573048', '#ce7863', '#622f4c'])
    avenue(395, t)
    b(0, 0, 640, 235, '#68244242')
    b(0, 235, 640, 125, '#513343')
    b(0, 232, 640, 7, '#bb795b')
    p('#fff1cc24', 442, 0, 482, 0, 375, 232, 341, 232)
    for (const x of [22, 327, 572]) {
      b(x, 0, 14, 235, ink)
      b(x + 3, 0, 4, 235, '#a66051')
    }
    b(0, 149, 640, 11, ink)
    b(0, 180, 279, 91, '#713342')
    b(0, 175, 279, 11, '#e77b60')
    const u = ease((s - 8.15) / 1.05)
    actor('gray', 180, 335, 'read', 3, s < 4 ? (s - 2.6) * 2 : 2 + 5 * u, 4.01)
    dinerTable(t)
    glow(531, 66, 168, '#ffe88b59')
  } else if (s < CAFE_CUT) {
    focus(c, 344, 151, 1.18 + 0.19 * ease((s - 9.52) / 2.48))
    avenue(434, t)
    b(0, 0, 640, 249, '#fcbc721c')
    b(0, 256, 640, 104, '#553348')
    p('#fff4df33', 315, 40, 356, 40, 232, 285, 191, 285)
    b(179, 0, 14, 340, ink)
    b(0, 249, 640, 12, ink)
    actor('gray', 156, 404, 'idle', 2, t * 3, 4.22)
  } else {
    const u = ease((s - CAFE_CUT) / 1.16),
      walk = ease((s - CAFE_CUT - 1.17) / 1.51)
    focus(c, 193 + 127 * walk, 198 - 18 * walk, 1.86 - 0.86 * walk)
    cafe(t)
    actor(
      'gray',
      185 + 16 * u - 3 * walk,
      233 + 53 * walk,
      walk ? 'walk' : 'rise',
      walk > 0.86 ? 3 : walk ? 0 : 3,
      walk ? walk * 9 : 7 * u,
      1.36 - 0.36 * walk,
    )
  }
  c.restore()
}
export function enterShop(c: C, t: number, s: number) {
  c.save()
  const inside = s >= 2.7
  if (s < 2) {
    focus(c, 411, 228, 2.12 + ease(s / 2) * 0.32)
    avenue(432, t)
    hoodUp(c, s)
    bag(c,411,304,0,t,-1,0,1.64)
  } else if (s < 2.7) {
    focus(c, 408, 184, 1.54)
    avenue(432, t)
    actor('masked', 411, 288 - 37 * ease((s - 2) / 0.7), s < 2.48 ? 'walk' : 'use', 2, t * 9, 1.13)
    bag(c,411,288-37*ease((s-2)/.7),2,t,-1,0,1.13)
  } else {
    s -= 0.78
    const wide = s < 3.28
    focus(c, wide ? 211 : 254, wide ? 190 : 197, wide ? 1.31 : 1.92)
    shop(t)
    actor('clerk', 211, 238, 'idle', 0, t * 3)
    counter()
    actor('client', 388, 296, 'idle', 1, t * 4)
    if (wide)
      actor(
        'masked',
        37 + 56 * ease((s - 1.92) / 1.08),
        253 + 35 * ease((s - 1.92) / 1.08),
        s < 3 ? 'walk' : 'idle',
        3,
        t * 8,
      )
    if(wide)bag(c,37+56*ease((s-1.92)/1.08),253+35*ease((s-1.92)/1.08),3,t)
    if (!wide) actor('masked', 144, 358, 'idle', 2, t * 2, 2.3)
    if(!wide) bag(c,144,358,2,t,-1,0,2.3)
  }
  c.restore()
  if (inside && s > 2) line(c, 'EMPLEADO', 'Buenas. ¿En qué puedo ayudarte?')
}
function register(c: C, t: number, s: number) {
  // Inserto de la bandeja y la mano del empleado.
  gradient(0, 360, ['#291e37', '#744355', '#302139'])
  b(82, 35, 473, 134, ink)
  b(89, 40, 459, 127, '#4d4158')
  for (let i = 0; i < 4; i++) {
    const x = 98 + i * 112
    b(x, 57, 101, 92, ink)
    b(x + 7, 63, 87, 80, '#609377')
    b(x + 11, 66, 79, 72, '#94ba83')
    b(x + 32, 88, 35, 30, '#39716b')
    b(x + 42, 54, 15, 46, '#656079')
    b(x + 46, 55, 4, 42, '#b9bcc0')
  }
  b(0, 155, 640, 180, '#925157')
  b(0, 155, 640, 6, '#f2a671')
  for (let i = 0; i < 100; i++)
    b((i * 277) % 640, 169 + ((i * 31) % 160), 24 + (i % 28), 2, '#542f453b')
  const u = ease((s - 0.12) / 1.14),
    lift = ease((s - 1.28) / 0.78)
  const x = 239 + 69 * u,
    y = 98 + 112 * u
  c.save()
  c.translate(x, y)
  c.rotate(0.18 - 0.28 * u)
  for (let i = 0; i < 3; i++) {
    const h = 6 - i * 11
    b(-72, h - 15, 153, 55, ink)
    b(-70, h - 12, 149, 49, '#40645e')
    b(-69, h - 12, 148, 40, '#a8c78c')
    b(-60, h - 7, 129, 29, '#659677')
    b(-31, h - 5, 70, 24, '#355a51')
    b(-7, h - 12, 21, 50, paper)
    b(-2, h - 12, 9, 40, '#dda969')
  }
  c.restore()
  const hx = x + 95 * lift,
    hy = y - 20 - 253 * lift
  b(hx - 16, 0, 76, hy - 33, '#2b9388')
  b(hx - 23, hy - 73, 87, 22, '#756681')
  b(hx - 18, hy - 51, 75, 60, '#b66a50')
  for (let i = 0; i < 4; i++) {
    b(hx - 23 + i * 19, hy - 26, 18, 42 + (i % 3) * 5, ink)
    b(hx - 22 + i * 19, hy - 29, 15, 40 + (i % 3) * 5, '#df915f')
  }
  b(hx - 49, hy - 29, 42, 18, '#e59869')
  if (s < 2.13) line(c, 'EMPLEADO', 'Está bien. Aquí tienes. Llévatelo.', 293)
}
// Desde la ventanilla se ve a Lucía levantar el arma y al cliente volverse.
function reverseCounter(c: C, t: number, fill: number) {
  gradient(0, 360, ['#473452', '#ba876b', '#52374b'])
  b(0, 171, 640, 179, '#684550')
  for (let j = 0; j < 32; j++) b(j * 21, 176, 3, 149, '#7d4f52')
  b(30, 36, 337, 164, ink)
  for (let i = 0; i < 6; i++) {
    const x = 37 + i * 54
    b(x, 42, 51, 149, '#aa7680')
    b(x, 122 - (i % 3) * 21, 51, 69 + (i % 3) * 21, '#574766')
    for (let j = 0; j < 4; j++) b(x + j * 12 + 3, 139, 7, 19, '#ffb872')
  }
  b(33, 160, 331, 6, ink)
  p('#ffe6b329', 94, 43, 134, 43, 53, 192, 34, 192)
  b(439, 58, 114, 196, ink)
  b(445, 63, 102, 186, '#35576a')
  b(455, 73, 82, 134, '#8b8396')
  b(450, 176, 90, 9, ink)
  b(467, 37, 56, 20, '#356358')
  label('SALIDA', 495, 52, 11, paper, true)
  actor('alex', 31, 241, 'idle', 3, t * 3, 1.36)
  actor('jen', 192, 249, 'talk', 3, t * 4, 1.43)
  actor('client', 116, 269, 'idle', fill > 0.78 ? 3 : 0, t * 3, 1.75)
  actor('masked', 282, 343, 'aim', 0, 2, 3.58 + 0.26 * fill)
  bag(c,282,343,0,t,-1,0,3.58+.26*fill)
  b(0, 240, 640, 120, '#5a3444')
  b(0, 244, 640, 6, '#ac7354')
  b(46, 212, 116, 43, ink)
  b(55, 218, 97, 27, '#516779')
  b(61, 222, 84, 16, '#82d7ae')
  label('0.00', 99, 235, 12, ink, true)
  b(0, 306, 640, 54, '#40263b')
  b(0, 307, 640, 4, '#271f2f')
  for (let i = 0; i < 4; i++) b(35 + 11 * i, 259 + i * 2, 81, 10, i % 2 ? '#936043' : '#d2a675')
  b(370, 256, 17, 29, ink)
  b(373, 259, 11, 22, '#427376')
  for (let j = 0; j < 3; j++) b(373 + 4 * j, 245 + j * 3, 2, 14, gold)
  actor('clerk', 527, 436, 'panic', 2, 3 + 2 * fill, 4.8)
  glow(122, 94, 86, '#ffbc7c38')
  line(c, 'LUCÍA', 'Dame el dinero de la caja. ¡Ya!', 284)
}
export function robbery(
  c: C,
  t: number,
  s: number,
  phase: string,
  x: number,
  y: number,
  anim: string,
  dir: number,
  frame: number,
  fill: number,
  push: number,
) {
  const taking = phase === 'grab',
    release = phase === 'escape',
    paid = phase === 'money',
    aim = phase === 'shop' && anim === 'aim'
  if (aim && fill > 0.46) {
    reverseCounter(c, t, fill)
    return
  }
  if (paid && s < HANDOVER) {
    register(c, t, s)
    return
  }
  c.save()
  if (aim) focus(c, 212, 203, 1 + 1.38 * ease(fill * 2))
  if (taking)
    focus(
      c,
      229,
      221,
      s < 0.83 ? 2.24 : 1.48 + 0.55 * ease((s - 0.83) / 1.22) + 0.55 * ease(fill) + 0.035 * push,
    )
  if (release) focus(c, 244, 228, 1 + 1.03 * (1 - ease(s / FREED)))
  const panic = paid || taking || release || aim
  shop(t, panic, aim ? ease(fill / 0.38) : 1)
  actor(
    'clerk',
    211,
    238,
    panic ? 'panic' : 'idle',
    0,
    aim ? ease(fill / 0.3) * 5 : panic ? 5 + sin(t * 2) : t * 4,
  )
  if(taking || release) shutters(release?1:ease((s-0.45)/0.78))
  counter()
  if (paid || (taking && s < 0.45)) bills()
  if (aim || taking) {
    p('#b6e1de1c', 165, 134, 191, 134, 152, 220, 126, 220)
    b(171, 127, 3, 99, '#385367')
    b(251, 127, 3, 99, '#385367')
  }
  const u = ease((s - 0.49) / 1.45)
  const jolt = taking && s >= 1.89 ? sin(s * 5) * 1.7 + 4 * push - 2 * fill : 0
  const manX = taking ? 388 - 145 * u + jolt : release ? 243 + 67 * ease((s - 0.23) / 0.85) : 388
  const manMove = taking
    ? s < 0.49
      ? 'idle'
      : s < 1.89
        ? 'walk'
        : 'grab'
    : release
      ? s < 0.24
        ? 'hit'
        : 'fall'
      : 'idle'
  actor(
    manMove === 'grab' ? 'struggleC' : 'client',
    manX,
    release ? 292 : 287,
    manMove,
    release ? 3 : 1,
    release ? max(0, 7 * ease((s - 0.24) / 0.76)) : taking && u === 1 ? s * 3.8 + fill * 13 : t * 8,
  )
  if (taking) {
    const reach = ease(s / 0.86)
    actor(
      s >= 1.89 ? 'struggleL' : 'masked',
      212 + u * 5 + jolt - 2 * push,
      284,
      s < 0.83 ? 'pick' : s < 1.89 ? 'look' : 'trapped',
      s < 0.83 ? 2 : 3,
      s < 0.83 ? reach * 7 : s < 1.89 ? 2 : s * 3.8 + fill * 13,
    )
    if (s >= 0.45 && s < 1.12) {
      const q = ease((s - 0.45) / 0.67)
      b(214 + 16 * q, 228 + 29 * q, 14, 6, '#93bc86')
      b(219 + 16 * q, 228 + 29 * q, 3, 6, paper)
    }
  } else if (release && s < FREED) {
    const f = ease(s / 0.62)
    actor('masked', 217 + 11 * f, 284 - 2 * f, s < 0.62 ? 'punch' : 'idle', 3, 7 * f)
  } else actor('masked', x, y, anim, dir, frame)
  if(taking)bag(c,212+u*5+jolt-2*push,284,s<.83?2:3,t)
  else if(release && s<FREED)bag(c,217+11*ease(s/.62),284-2*ease(s/.62),3,t)
  else bag(c,x,y,dir,t)
  if (taking && push > 0) {
    c.save()
    c.globalAlpha = push
    for (let k = 0; k < 3; k++) b(198 + 8 * k - 4 * (1 - push), 203 - 4 * k, 2, 5, '#ffe5ba')
    c.restore()
  }
  if (taking || release) alarm(t)
  c.restore()
  if (aim && fill > 0.11) line(c, 'LUCÍA', 'Dame el dinero de la caja. ¡Ya!', 284)
  if (taking && s >= 0.81 && s < STRUGGLE) line(c, 'CLIENTE', '¡Eh! ¡Suéltalo!')
  if (release && s < FREED) line(c, 'LUCÍA', '¡Suéltame!')
}
function detainedInside(c: C, t: number, s: number) {
  const enter = ease(s / 1.58),
    free = ease((s - 1.39) / 0.73)
  c.save()
  focus(c, 212, 221, 2.03 - 0.57 * Math.sin((Math.PI * s) / 2.35))
  shop(t, true)
  shutters(1)
  actor('clerk', 211, 238, 'panic', 0, 5)
  counter()
  actor(
    free ? 'client' : 'struggleC',
    243 + 63 * free,
    287,
    free ? 'walk' : 'grab',
    free ? 3 : 1,
    free ? free * 7 : t * 3,
  )
  actor(
    free ? 'masked' : 'struggleL',
    217,
    284,
    free ? 'cuffs' : 'trapped',
    free ? 1 : 3,
    free ? 0 : t * 3,
  )
  bag(c,217,284,free?1:3,t)
  actor('p38_0', 39 + 143 * enter, 251 + 38 * enter, enter < 1 ? 'run' : 'aim', 3, enter * 14)
  alarm(t)
  c.restore()
  line(c, 'POLICÍA', s < 1.4 ? '¡Policía! ¡Quietos!' : '¡Manos atrás!')
}
export function custody(c: C, t: number, s: number, x: number, from: number, inShop = false) {
  if (inShop && s < 2.35) return detainedInside(c, t, s)
  if (s >= 7.8) return aftermath(c, t, s)
  const cam = round(max(0, min(WORLD - 640, x - 220))),
    px = x - cam,
    y = groundAt(x)
  c.save()
  if (s < 2.35) {
    const roof = ROOFS.find((r) => x >= r.start && x <= r.end)
    const target = roof ? max(roof.start + 92, min(x + 44, roof.end - 45)) : x + 44
    const u = ease(s / SHOCK),
      hit = s >= SHOCK,
      fall = ease((s - SHOCK - 0.32) / 0.62)
    const lx = px + (target - x) * u + fall * 13
    const ox = from - cam + (target - 96 - from) * ease(s / 0.72)
    const pos = officerAt(ox + cam)
    const ready = s >= 0.72
    focus(c, lx - 37, y - 38, 1.13 + 1.12 * ease(s / 1.96))
    street(cam, t)
    actor(
      ready ? 'shockCop' : 'p38_0',
      ox,
      ready ? y : pos.y,
      ready ? 'aim' : pos.anim,
      ready ? 3 : pos.dir,
      ready ? 0 : t * 9,
    )
    const shake = hit && fall === 0 ? round(2 * sin(s * 82)) : 0
    actor(
      'masked',
      lx + shake,
      y,
      !hit ? 'run' : fall === 0 ? 'panic' : 'fall',
      3,
      !hit ? t * 10 : fall === 0 ? s * 19 : 7 * fall,
      1, x>=DYE,
    )
    bag(c,lx+shake,y,3,t,x>=DYE?2:-1,fall)
    if (hit && s < 2.35) {
      const ex = lx - 7 + fall * 20,
        ey = y - 43 + fall * 31
      for (const d of [-1, 1]) {
        const sx = ox + 30,
          sy = y - 51 + d * 2
        const bend = (sx + ex) / 2,
          mid = (sy + ey) / 2 + 4 + fall * 8
        p(
          '#d8cdab',
          sx,
          sy,
          bend,
          mid,
          ex,
          ey + 4 * d,
          ex,
          ey + 4 * d + 1,
          bend,
          mid + 1,
          sx,
          sy + 1,
        )
      }
      if (s < 1.28) {
        glow(ex, ey, 25, '#66dfff99')
        for (let k = 0; k < 4; k++) {
          const a = k * 1.57 + Math.floor(s * 23)
          const dx = sin(a),
            dy = sin(a + 1.57)
          p(
            '#c4fcff',
            ex,
            ey,
            ex + dx * 6 + dy * 3,
            ey + dy * 6,
            ex + dx * 14,
            ey + dy * 14,
            ex + dx * 6,
            ey + dy * 6,
          )
        }
      }
    }
  } else if (s < 4.18) {
    // Corte a la espalda y las esposas, independientemente de dónde terminó la carrera.
    gradient(0, 360, ['#28213d', '#62415b', '#2b233e'])
    for (let i = 0; i < 20; i++) b(i * 33, 0, 12, 340, '#22192a50')
    const u = ease((s - 2.37) / 0.72),
      release = ease((s - 3.24) / 0.87)
    actor(s < 3.05 ? 'masked' : 'gray', 343, 369, 'cuffs', 2, 1, 6.1, !inShop && x>=DYE)
    if(s<3.05) {
      // Las muñecas permanecen libres hasta el cierre con sonido.
      b(294,198,104,25,'#202138')
      b(298,198,96,11,'#d57b50')
      b(309,206,77,14,'#cc7349')
      b(321,212,54,11,'#e9945f')
      for(let i=0;i<3;i++) b(329,203+6*i,35,3,'#924638')
    }
    const dx = 332 * (1 - u + release)
    for (const d of [-1, 1]) {
      c.save()
      c.translate(343, 208)
      c.scale(d, 1)
      c.translate(dx, 0)
      p(ink, 26, -19, 95, -46, 232, -18, 393, 56, 388, 123, 201, 61, 52, 27)
      p('#343b5e', 40, -14, 95, -39, 232, -11, 389, 64, 388, 116, 201, 53, 58, 21)
      b(87, -40, 13, 83, ink)
      b(90, -38, 3, 78, '#757c9e')
      b(18, -24, 69, 46, '#b96440')
      b(22, -28, 57, 26, '#cf8154')
      for (let j = 0; j < 3; j++) {
        b(19, -17 + j * 13, 34 - j * 4, 12, ink)
        b(23, -18 + j * 13, 31 - j * 4, 10, '#e78e5e')
      }
      c.restore()
    }
    glow(57, 72, 265, '#3a76fd6b')
    glow(585, 173, 168, '#ff3b595a')
  } else {
    const a = ease((s - 4.17) / 3.4)
    street(END - 320, t)
    b(0, 0, 640, 360, '#27173683')
    lateral(c, 416, 296, 1.25, true, t)
    actor('p38_0', 104 + 143 * a, 318, 'walk', 3, a * 13, 2.35)
    // Conservar la marcha esposada y reemplazar la cabeza con la variante sin gafas.
    const lx = 186 + 143 * a
    c.save()
    c.beginPath()
    c.rect(0, 211, 640, 149)
    c.clip()
    actor('escort', lx, 319, 'cuffs', 3, a * 13, 2.35, !inShop && x>=DYE)
    c.restore()
    c.save()
    c.beginPath()
    c.rect(0, 0, 640, 211)
    c.clip()
    actor('gray', lx, 319, 'cuffs', 3, a * 13, 2.35, !inShop && x>=DYE)
    c.restore()
    glow(410, 164, 239, sin(t * 15) > 0 ? '#4579ff6c' : '#fb324f61')
  }
  c.restore()
  if (s < SHOCK) line(c, 'POLICÍA', '¡Alto!')
  else if (s > 1.8 && s < 2.78) line(c, 'POLICÍA', '¡No te muevas!')
  else caption(s)
}
// La persecución empieza en la salida de servicio. La cámara vuelve al plano
// jugable mientras el arma cae por la boca del conducto.
export const RELEASE = 0.48
export const DROP = RELEASE + 0.49
export const RUN = 1.36
export function discard(c: C, t: number, s: number) {
  c.save()
  focus(c, 145, 235, 1 + 1.32 * (1 - ease((s - DROP + 0.12) / (RUN - DROP + 0.12))))
  street(0, t)
  const frame =
    s < RELEASE ? 3 * ease((s - 0.16) / (RELEASE - 0.16)) : 3 + 4 * ease((s - RELEASE) / 0.43)
  actor('masked', 90, 302, s < 0.95 ? 'punch' : 'idle', 3, frame)
  bag(c,90,302,3,t)
  if (s < DROP) {
    const k = max(0, (s - RELEASE) / (DROP - RELEASE))
    const hand = [10, 12, 17, 26][Math.min(3, Math.floor(frame))]
    c.save()
    c.translate(
      round(k > 0 ? 119 + 78 * k : 93 + hand),
      round(249 + (2 * Math.min(3, frame)) / 3 - 36 * k - 96 * k * (1 - k)),
    )
    c.rotate(k * 5.8 - 0.25)
    c.scale(1 - 0.46 * k, 1 - 0.46 * k)
    pistol(k === 0)
    c.restore()
  } else if (s < DROP + 0.24) {
    const k = (s - DROP) / 0.24
    for (let i = 0; i < 6; i++)
      b(197 + (i - 2.5) * 9 * k, 219 - ((i % 3) + 1) * 6 * Math.sin(k * Math.PI), 2, 2, gold)
  }
  c.restore()
}

// Las gafas se apoyan primero. Los puños tiran del tejido desde la nuca,
// dejando la cara fija en el mismo pivote hasta la bajada de las manos.
function hoodUp(c: C, s: number) {
  c.save()
  c.translate(411, 304)
  c.scale(1.64, 1.64)
  const layer = (key: string, top: number, bottom: number, width = 48) => {
    c.save()
    c.beginPath()
    c.rect(-width, top, width * 2, bottom - top)
    c.clip()
    actor(key, 0, 0, 'idle', 0, 0)
    c.restore()
  }
  const glasses = ease((s - 0.04) / 0.45),
    reach = ease((s - 0.54) / 0.25),
    lift = ease((s - 0.79) / 0.54),
    pull = ease((s - 1.28) / 0.24),
    down = ease((s - 1.47) / 0.41)
  if (s >= 1.88) actor('masked', 0, 0, 'idle', 0, 0)
  else {
    layer('masked', -49, -32, 10)
    layer('masked', -32, -21, 9)
    layer('masked', -21, 8, 18)
    const edge = round(-54 - 29 * lift)
    // El borde sube detrás del cabello antes de cubrir la coronilla.
    if (lift > 0) {
      b(-16, edge + 4, 32, -53 - edge, ink)
      b(-15, edge + 5, 30, -53 - edge, '#8b849f')
    }
    const front = round(-84 + 35 * pull)
    if (front < -49) layer('gray', front, -49, 14)
    if (pull > 0) layer('masked', -85, front)
    if (front < -62) {
      const gy = round(-39 - 21 * glasses)
      b(-11, gy - 3, 22, 2, ink)
      for (const side of [-1, 1]) {
        const gx = side * 6
        b(gx - 5, gy - 3, 10, 7, ink)
        b(gx - 4, gy - 2, 8, 5, '#2e203b')
        b(gx - 3, gy - 2, 3, 1, '#a6bad9')
      }
    }
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      const x = round(10 + 5 * reach - 2 * down),
        y = round(-39 - 21 * glasses + 4 * reach - 21 * lift + 7 * pull + 44 * down)
      const ex = round(19 + 4 * reach - 10 * down),
        ey = round(-39 - 5 * glasses - 13 * lift + 18 * down)
      const sleeve = (x1: number, y1: number, x2: number, y2: number) => {
        for (let i = 0; i <= 24; i++) {
          const px = round(x1 + ((x2 - x1) * i) / 24),
            py = round(y1 + ((y2 - y1) * i) / 24)
          b(px - 5, py - 5, 10, 10, ink)
        }
        for (let i = 0; i <= 24; i++) {
          const px = round(x1 + ((x2 - x1) * i) / 24),
            py = round(y1 + ((y2 - y1) * i) / 24)
          b(px - 4, py - 4, 8, 8, '#89849c')
        }
        for (let i = 0; i <= 24; i++) {
          const px = round(x1 + ((x2 - x1) * i) / 24),
            py = round(y1 + ((y2 - y1) * i) / 24)
          b(px - 4, py - 4, 6, 6, '#b9b8c7')
        }
      }
      sleeve(10, -49, ex, ey)
      sleeve(ex, ey, x, y + Math.sign(ey - y) * 3)
      b(x - 4, y - 4, 8, 8, ink)
      b(x - 3, y - 3, 6, 6, '#cb724b')
      b(x - 3, y - 3, 5, 4, '#f8aa6c')
      if (down < 0.38) b(x - 3, y + 3, 7, 2, '#ede4d8')
      c.restore()
    }
  }
  c.restore()
}

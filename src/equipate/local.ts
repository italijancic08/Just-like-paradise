import { actor, box as b, poly as p, label as l, gradient, glow, portrait } from '../arte'
import { palm } from '../costa'
import {
  type C,
  local,
  disc,
  line,
  ink,
  gold,
  ice,
  mint,
  pink,
  rnd,
  limit,
  weather,
} from '../pesca/taller'
import { objective } from '../pesca/hud'
import { pickupSide, ease } from '../pesca/camioneta'

const red = '#b73039',
  cream = '#ffe6ac',
  teal = '#214951',
  dark = '#201929'
function title(text: string, x: number, y: number, size: number, col = cream) {
  l(text, x + 2, y + 2, size, dark, true, 'Title')
  l(text, x, y, size, col, true, 'Title')
}
function fish(c: C, x: number, y: number, z: number) {
  local(c, x, y, z)
  p(ink, -31, 0, -17, -9, 1, -12, 20, -5, 34, -12, 30, 0, 34, 10, 18, 5, 0, 11, -16, 8)
  p('#48a49f', -28, 0, -15, -7, 0, -10, 18, -3, 30, -9, 26, 0, 30, 7, 18, 3, 1, 8, -15, 6)
  p('#e8cf93', -26, 1, -10, -1, 18, 2, 0, 8, -15, 6)
  p('#22717a', -7, -8, 5, -17, 11, -7)
  disc(c, -16, -2, 2, ink)
  c.restore()
}
export function rifle(c:C,x:number,y:number,z:number,extended=false,angle=0){
  local(c,x,y,z,angle)
  const steel='#59677a', brass='#bd9365'
  b(0,0,47,8,ink)
  p(ink,0,-1,26,-1,30,6,9,16,0,16)
  p(steel,3,2,23,2,23,5,8,12,3,12)
  b(9,4,7,2,ink)
  b(37,-4,46,16,ink)
  b(39,-2,43,10,steel)
  b(39,-2,43,2,'#94a8bd')
  b(52,-10,15,7,ink)
  b(55,-8,9,3,'#699ca5')
  b(56,2,19,4,ink)
  b(58,3,13,1,brass)
  p(ink,43,9,54,9,48,25,38,25)
  b(50,14,11,2,ink)
  b(59,10,2,5,ink)
  const h=extended?29:23
  p(ink,64,8,76,8,81,h-1,68,h)
  p('#8d6847',66,11,75,11,78,h-3,70,h-2)
  b(81,-3,40,12,ink)
  b(82,-1,37,8,brass)
  for(let j=0;j<7;j++)b(84+j*5,1,3,4,'#634a40')
  b(120,0,33,5,ink)
  b(120,0,30,1,'#9cabbc')
  b(144,-2,10,8,ink)
  b(126,-6,3,7,ink)
  c.restore()
}
export function shotgun(c: C, x: number, y: number, z: number, extended = false, angle = 0) {
  local(c, x, y, z, angle)
  p('#130f19', 0, 0, 22, 0, 35, 3, 49, 0, 55, 8, 46, 12, 35, 10, 24, 12, 1, 19)
  p('#985036', 2, 2, 19, 2, 32, 5, 48, 2, 47, 9, 32, 8, 21, 11, 3, 16)
  b(0, 0, 3, 19, dark)
  b(4, 2, 16, 2, '#de9560')
  for (let i = 0; i < 4; i++) b(6 + i * 4, 6 + (i % 2), 3, 2, '#653536')
  b(42, -2, 35, 12, ink)
  b(44, 0, 30, 7, '#475062')
  b(45, 0, 29, 1, '#aabec1')
  b(54, 2, 16, 4, dark)
  b(56, 3, 12, 1, '#8c949d')
  b(72, -2, 82, 6, ink)
  b(73, -1, 79, 1, '#8196a4')
  b(148, -4, 3, 2, '#eb8550')
  b(75, 4, extended ? 76 : 47, 5, ink)
  b(76, 4, extended ? 72 : 44, 1, '#607480')
  b(78, 2, 35, 10, dark)
  b(79, 3, 33, 7, '#ab6140')
  b(80, 3, 31, 2, '#e49965')
  for (let i = 0; i < 8; i++) b(84 + i * 3, 5, 1, 5, '#633335')
  b(48, 9, 2, 6, dark)
  b(50, 14, 11, 2, dark)
  b(60, 9, 2, 6, dark)
  b(54, 9, 2, 4, dark)
  c.restore()
}



function shrub(c: C, x: number, y: number, z: number) {
  local(c, x, y, z)
  for (let i = 0; i < 27; i++) {
    const u = rnd(i) * 65 - 32,
      v = rnd(i + 4) * 25
    p(i % 3 ? '#23715c' : '#284449', u - 8, 1, u - 9, v - 49, u + 1, v - 41, u + 6, 2)
    b(u - 8, v - 48, 6, 4, i % 2 ? '#7eac52' : '#51954a')
    if (i % 7 === 0) b(u, v - 38, 5, 4, pink)
  }
  c.restore()
}
export function lot(c: C, t: number, truck: number, bike = true) {
  weather(c, t, 146)
  for (let i = 0; i < 10; i++) palm(4 + i * 74, 200, 110 + rnd(i) * 104, 1 + i * 0.34)
  gradient(174, 186, ['#c3936e', '#8b7380', '#645a6d'])
  for (let i = 0; i < 740; i++)
    b(
      rnd(i) * 640,
      185 + rnd(i + 5) * 176,
      1 + rnd(i + 12) * 7,
      i % 3 ? 1 : 2,
      i % 2 ? '#402f432c' : '#f3bc8a38',
    )
  for (let i = 0; i < 8; i++) {
    const x = 10 + 90 * i,
      d = (x - 320) * 0.23
    p('#f4d9a18f', x, 245, x + 3, 245, x + d + 6, 344, x + d, 344)
    b(x + 14, 249, 64, 3, '#f3d5a583')
  }
  b(0, 206, 640, 14, '#d8b291')
  b(0, 218, 640, 5, '#554252')
  p('#3928424a', 39, 219, 579, 217, 605, 237, 21, 241)
  b(81, 52, 478, 161, dark)
  b(85, 56, 470, 153, '#c77e51')
  for (let j = 0; j < 16; j++) {
    b(85, 67 + 9 * j, 470, 3, '#975747')
    b(85, 66 + 9 * j, 470, 1, '#e7a66b')
  }
  for (let x of [107, 376]) {
    b(x, 115, 157, 80, '#ffe0ab')
    b(x + 4, 119, 149, 72, teal)
    for (let i = 0; i < 3; i++) {
      b(x + 8 + i * 48, 125, 41, 57, '#315a6a')
      p('#91c8bd47', x + 8 + i * 48, 125, x + 48 + i * 48, 125, x + 8 + i * 48, 162)
    }
    b(x + 3, 159, 151, 3, ink)
    for (let i = 0; i < 12; i++) b(x + 8 + i * 12, 120, 2, 71, '#1c2638')
    b(x - 3, 190, 163, 7, '#764031')
  }
  b(275, 103, 90, 111, cream)
  b(280, 108, 80, 106, ink)
  for (let i = 0; i < 2; i++) {
    b(283 + 38 * i, 119, 36, 93, '#31535b')
    b(286 + 38 * i, 126, 30, 54, '#152c3c')
    p('#51918e', 286 + 38 * i, 126, 316 + 38 * i, 126, 286 + 38 * i, 155)
    b(313 + i * 10, 166, 3, 17, gold)
  }
  b(275, 211, 90, 5, '#755049')
  b(68, 79, 504, 42, '#532738')
  for (let i = 0; i < 28; i++) {
    const x = 68 + i * 18
    p(i % 2 ? cream : '#d0473f', x + 8, 82, x + 26, 82, x + 18, 110, x, 110)
    b(x, 110, 18, 8, i % 2 ? '#d4a36a' : red)
  }
  for (let x of [88, 545]) {
    b(x, 114, 9, 101, teal)
    b(x, 114, 3, 101, '#76a091')
  }
  b(134, 22, 372, 66, dark)
  b(137, 25, 366, 59, cream)
  b(140, 28, 360, 53, teal)
  b(148, 36, 2, 36, '#63a79a')
  b(490, 36, 2, 36, '#63a79a')
  title('CHUCK’S', 254, 66, 39)
  fish(c, 369, 52, 0.81)
  l('TACKLE', 448, 50, 14, ice, true)
  l('& SHOT', 448, 68, 14, gold, true)
  b(290,88,60,32,ink)
  b(292,90,56,26,cream)
  for(let j=0;j<7;j++) b(292,90+j*4,56,2,red)
  b(292,90,24,14,'#223863')
  for(let j=0;j<4;j++)for(let i=0;i<5;i++) b(293+i*4+j%2*2,91+j*3,2,1,ice)
  b(138, 146, 92, 24, '#151d2e')
  l('AMMU-NATION', 184, 162, 11, pink, true)
  b(413, 145, 71, 26, '#151d2e')
  l('ABIERTO', 449, 163, 13, mint, true)
  glow(447, 153, 57, '#48ffbd49')
  shrub(c, 43, 212, 1.35)
  shrub(c, 587, 212, 1.55)
  for (let i = 0; i < 3; i++) {
    b(240 + i * 5, 187 - i * 7, 2, 30 + i * 7, ink)
    b(239 + i * 5, 186 - i * 7, 4, 3, gold)
  }
  b(232, 196, 32, 19, '#b74332')
  b(230, 193, 36, 6, ice)
  if (bike) actor('ride', 115, 245, 'park', 3, 0, 1.18)
  if (truck > 0) {
    const x = 802 - 290 * ease(truck)
    c.save()
    c.translate(x, 244)
    c.scale(-1, 1)
    pickupSide(c, 0, 0, 0.76, t, false, 0, 1, 1, truck < 1, 'empty')
    c.restore()
    if (truck < 1)
      for (let j = 0; j < 20; j++)
        b(x + 72 + rnd(j) * 66, 225 + rnd(j + 4) * 22, 14, 4, '#f6d7a591')
  }
}
function rack(c: C, x: number) {
  b(x - 6, 66, 175, 119, ink)
  b(x, 70, 163, 111, '#7f4635')
  for (let i = 0; i < 19; i++) b(x + 3 + i * 8.5, 71, 2, 108, '#60372f')
  b(x + 5, 105, 152, 9, '#392736')
  b(x + 4, 161, 153, 7, '#382735')
  for (let i = 0; i < 7; i++)
    shotgun(c, x + 12 + i * 22, 170, 0.61, i % 2 === 0, -1.51 + (i % 2) * 0.07)
  b(x - 6, 179, 175, 7, '#c78954')
}
export function storeRoom(c: C, t: number, talk: boolean) {
  gradient(0, 360, ['#352037', '#ac6532', '#704433'])
  for (let i = 0; i < 24; i++) {
    b(0, 11 * i, 640, 2, '#2a182879')
    b(0, 11 * i + 2, 640, 1, '#ffcc7120')
  }
  p('#976146', 0, 219, 640, 219, 640, 360, 0, 360)
  for (let j = 0; j < 8; j++) {
    const y = 220 + j * 19
    b(0, y, 640, 2, '#512f2d')
    b(0, y + 2, 640, 1, '#d4975f')
    for (let i = 0; i < 6; i++) b(i * 124 + (j % 2) * 62, y, 2, 19, '#6d4238')
  }
  for (let i = 0; i < 250; i++)
    b(rnd(i) * 640, 224 + rnd(i + 8) * 136, 8 + rnd(i + 2) * 23, 1, '#39253b40')
  rack(c, 41)
  rack(c, 436)
  b(218, 40, 204, 131, ink)
  b(223, 45, 194, 120, teal)
  title('CHUCK’S', 320, 80, 32)
  l('T A C K L E    &    S H O T', 320, 98, 10, cream, true)
  fish(c, 258, 127, 0.85)
  for (let x of [40, 225, 408, 592]) {
    b(x, 0, 8, 219, '#331f27')
    b(x, 0, 3, 212, '#bd7545')
  }
  for (let x of [112, 323, 525]) {
    b(x - 2, 0, 4, 29, ink)
    p(ink, x - 11, 24, x + 11, 24, x + 31, 46, x - 31, 46)
    b(x - 24, 45, 48, 4, cream)
    glow(x, 51, 90, '#ffc96f76')
  }
  b(0, 0, 640, 9, dark)
  actor('andrew', 335, 219, talk ? 'talk' : 'idle', 0, t * 5, 1.43)
  for (let side of [0, 1]) {
    const x = side ? 486 : 8
    b(x, 167, 146, 71, dark)
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 8; i++) {
        const xx = x + 5 + i * 17,
          yy = 172 + j * 20
        b(xx, yy, 15, 14, ['#963644', '#417176', '#bd7642'][Math.floor(rnd(i + 9 * j) * 3)])
        b(xx + 2, yy + 3, 11, 4, cream)
        b(xx + 3, yy + 9, 6, 2, ink)
      }
      b(x, 187 + j * 20, 146, 5, '#bc8554')
    }
  }
  b(149, 166, 343, 74, ink)
  b(153, 175, 335, 56, '#305062')
  for (let j = 0; j < 10; j++) b(156 + 33 * j, 179, 31, 48, '#477070')
  for (let i = 0; i < 3; i++) {
    shotgun(c, 166 + i * 109, 201, 0.57, false, -0.13)
    p('#adfff029', 163 + i * 109, 176, 206 + i * 109, 176, 171 + i * 109, 226, 160 + i * 109, 226)
    b(151 + 112 * i, 173, 5, 57, '#422b2b')
  }
  b(145, 165, 350, 10, '#b67745')
  b(146, 165, 347, 3, '#ffcf88')
  b(149, 227, 343, 9, '#573036')
  b(178, 133, 51, 32, ink)
  b(181, 136, 45, 17, '#376465')
  l('0.00', 214, 148, 10, mint, true)
  b(176, 158, 56, 7, '#946b5c')
  for (let i = 0; i < 10; i++) {
    b(432 + i * 4, 154, 3, 11, red)
    b(432 + i * 4, 162, 3, 3, gold)
  }
  b(24, 290, 142, 49, ink)
  b(28, 294, 134, 41, red)
  title('SALIDA', 95, 321, 20)
  glow(312, 183, 156, '#ffba6828')
}
export function catalog(c: C, cash: number, plus: boolean, carbine=false) {
  const base=carbine?430:350
  b(0, 0, 640, 360, '#0d0a19b9')
  b(57, 30, 526, 304, ink)
  b(60, 33, 520, 298, '#242333')
  b(60, 33, 520, 49, '#b93636')
  title('CHUCK’S', 145, 66, 28)
  l('TACKLE & SHOT', 267, 63, 13, cream, true)
  l('EFECTIVO', 474, 53, 9, cream, true)
  l('$' + cash, 532, 65, 22, ice, true, 'Title')
  b(60, 82, 520, 24, '#121320')
  l(carbine?'ARMAS LARGAS    /    FUSILES':'ARMAS LARGAS    /    ESCOPETAS', 76, 98, 11, ice)
  l(carbine?'02  /  02':'01  /  02', 530, 98, 10, pink, true)
  for (let i = 0; i < 21; i++) b(60 + i * 25, 110, 1, 119, '#fcdda30a')
  for (let i = 0; i < 5; i++) b(60, 110 + 25 * i, 520, 1, '#fcdda30a')
  glow(296, 177, 216, '#d49d5735')
  if(carbine) rifle(c,111,163,2.65,plus,-0.06)
  else shotgun(c, 104, 178, 2.78, plus, -0.07)
  l('FORTUNE & SON', 76, 127, 11, gold)
  title(carbine?'FUSIL C-20':'MORELAND 850', 167, 151, 24, ice)
  l('$'+base, 528, 140, 23, mint, true, 'Title')
  b(76, 231, 488, 34, '#38394a')
  b(76, 231, 3, 34, gold)
  l('‹   ' + (carbine?'Cargador':'Depósito') + (plus?' ampliado':' estándar') + '   ›', 164, 252, 13, ice, true)
  l(carbine?(plus?'30 balas':'20 balas'):(plus ? '8' : '6') + ' cartuchos', 366, 252, 11, gold, true)
  l(plus ? '+ $60' : 'Incluido', 519, 252, 11, mint, true)
  l('W / S   Arma      A / D   Capacidad', 76, 283, 11, ice)
  l('Saldo final    $' + (cash - base - (plus ? 60 : 0)), 491, 283, 12, mint, true)
  b(60, 296, 520, 35, red)
  l('E    COMPRAR Y EQUIPAR     $' + (base+(plus?60:0)), 213, 318, 13, ice, true)
  l('RETROCESO   Volver', 501, 318, 10, cream, true)
}
export function dialogue(c: C, who: string, text: string) {
  b(0, 0, 640, 17, '#0a0914')
  b(0, 302, 640, 58, '#0a0914')
  const key =
    who === 'Andrew'
      ? 'andrew'
      : who === 'Donnie'
        ? 'radio4'
        : who === 'Jason'
          ? 'radio0'
          : 'radio32'
  portrait(key, 12, 309, 44)
  b(59, 309, 2, 44, gold)
  l(who.toUpperCase(), 70, 323, 11, gold)
  c.font = '11px Space,sans-serif'
  l(text, 70, 342, Math.min(11, 5300 / c.measureText(text).width), ice)
  b(565, 309, 22, 17, '#3b344a')
  l('E', 576, 321, 11, ice, true)
}
export function goal(c: C, text: string) {
  objective(c, text)
}
export function marker(x: number, y: number, t: number) {
  y += Math.sin(t * 5) * 3
  p(ink, x - 12, y - 10, x + 12, y - 10, x, y + 4)
  p(gold, x - 8, y - 8, x + 8, y - 8, x, y + 1)
}

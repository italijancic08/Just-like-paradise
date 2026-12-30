import { shotgun } from '../equipate/local'
import { actor, ctx, box as b, poly as p, gradient, glow, label as l } from '../arte'
import { type C, gold, ink, ice, mint, pink, line, rnd, arrow } from '../pesca/taller'
import type { Walker } from '../equipate/pelea'

export const clothes = [
  ['Hinterland · Trabajo', '#a04432', 59],
  ['Big Shots · Táctico', '#48564f', 96],
] as const
// Cada fotograma conserva el contorno, los brazos y la sombra del atlas original.
const cache = new Map<string, HTMLCanvasElement>()
export function dressed(c: C, x: number, y: number, z: number, i: number, t: number, h?: Walker, still = 'idle') {
  const dir = h?.dir ?? 0,
    pose = h?.move ? 'walk' : still,
    frame = Math.floor((h?.move ? h.cycle : t * 4) % 8)
  const key = [i, dir, pose, frame].join('/')
  let tile = cache.get(key)
  if (!tile) {
    tile = document.createElement('canvas')
    tile.width = tile.height = 96
    const g = tile.getContext('2d')!
    ctx(g)
    try {
      actor('duval', 48, 88, pose, dir, frame)
    } finally {
      ctx(c)
    }
    const data = g.getImageData(0, 0, 96, 96),
      pixels = data.data
    const shirt = i ? [0x728074, 0x48564f, 0x283534] : [0xcf6746, 0xa04432, 0x622934]
    const pants = i ? [0x4d535b, 0x303741, 0x1c212e] : [0xab9973, 0x847554, 0x534533]
    const skin = [0xed9969, 0xc57752, 0xffb179, 0xc0734f, 0xffba7f, 0xe39b65, 0xe99361, 0xaf7050, 0xed9a63, 0xbc704a, 0xffc188]
    let top = 40
    // Los hombros suben y bajan durante la caminata.
    findShirt: for (let v = 32; v <= 43; v++)
      for (let u = 37; u <= 58; u++) {
        const k = (v * 96 + u) * 4
        const rgb = pixels[k] * 65536 + pixels[k + 1] * 256 + pixels[k + 2]
        if (rgb === 0xf6eedc || rgb === 0xc3c3bf || rgb === 0xf6efd7) {
          top = v
          break findShirt
        }
      }
    for (let v = 4; v < 85; v++)
      for (let u = 21; u < 75; u++) {
        const k = (v * 96 + u) * 4
        if (pixels[k + 3] < 245) continue
        const rgb = pixels[k] * 65536 + pixels[k + 1] * 256 + pixels[k + 2]
        const dy = v - top
        let color = rgb
        // El brillo naranja del mechón se confunde con el cuero cabelludo al ampliar.
        if (v < 18 && (rgb === 0xe39b65 || rgb === 0xe99361))
          color = rgb === 0xe39b65 ? 0x65484d : 0x81605d
        if (dy >= -3 && v < 66) {
          const light = rgb === 0xf6efd7 || rgb === 0xf6eedc || rgb === 0xfffff2 || rgb === 0xfff5de
          const sleeve =
            skin.includes(rgb) &&
            dy < 11 &&
            (dir % 2 ? dy >= 0 || (dy >= -1 && Math.abs(u - 48) < 6) : Math.abs(u - 48) >= 9)
          if (light || rgb === 0xc3c3bf || rgb === 0xc8c1ba || sleeve) {
            color = shirt[light ? 1 : rgb === 0xed9969 || rgb === 0xffb179 || rgb === 0xed9a63 ? 0 : 2]
            if (sleeve && (dy >= 9 || dy < 0)) color = shirt[2]
            if (dir === 0 && dy > 9 && dy < 14 && u > 50 && u < 56)
              color = dy === 10 ? 0xe1c595 : shirt[2]
            if (i && dir % 2 === 0 && (u === 40 || u === 55 || dy === 17)) color = shirt[2]
            if (!i && dir === 2 && dy > 5 && dy < 10 && Math.abs(u - 48) < 7) color = 0xf6d8a4
          }
        }
        if (v > 54) {
          if (rgb === 0x56719c || rgb === 0x4a6795) color = pants[1]
          if (rgb === 0x2e4f85 || rgb === 0x0c2d6e) color = pants[2]
          if (rgb === 0x788eb0 || rgb === 0x7289ac) color = pants[0]
          if (color !== rgb && v === 68 && Math.abs(u - 48) > 5) color = pants[2]
        }
        pixels[k] = color >> 16
        pixels[k + 1] = (color >> 8) & 255
        pixels[k + 2] = color & 255
      }
    g.putImageData(data, 0, 0)
    cache.set(key, tile)
  }
  c.drawImage(
    tile,
    Math.round(x - 48 * z),
    Math.round(y - 88 * z),
    Math.round(z * 96),
    Math.round(z * 96),
  )
}
function shirt(c: C, x: number, y: number, i: number) {
  const main = clothes[i][1],
    shadow = i ? '#283534' : '#622934',
    trim = i ? '#768571' : '#d66e4c'
  line(c, x, y - 8, x - 14, y + 5, 2, '#cd9e6a')
  line(c, x, y - 8, x + 14, y + 5, 2, '#cd9e6a')
  b(x - 1, y - 11, 3, 5, gold)
  p(
    ink,
    x - 19,
    y + 5,
    x - 7,
    y,
    x + 7,
    y,
    x + 19,
    y + 5,
    x + 24,
    y + 22,
    x + 15,
    y + 25,
    x + 15,
    y + 54,
    x - 15,
    y + 54,
    x - 15,
    y + 25,
    x - 24,
    y + 22,
  )
  p(
    main,
    x - 18,
    y + 6,
    x - 7,
    y + 2,
    x,
    y + 8,
    x + 7,
    y + 2,
    x + 18,
    y + 6,
    x + 21,
    y + 21,
    x + 12,
    y + 22,
    x + 12,
    y + 51,
    x - 12,
    y + 51,
    x - 12,
    y + 22,
    x - 21,
    y + 21,
  )
  line(c, x - 17, y + 7, x - 9, y + 4, 2, trim)
  b(x - 11, y + 47, 23, 3, shadow)
  for (const d of [-1, 1]) {
    b(x + d * 9 - 1, y + 17, 2, 25, shadow)
    b(x + d * 6 - 3, y + 18, 6, 7, shadow)
    b(x + d * 6 - 3, y + 18, 6, 2, trim)
    if (i) b(x + d * 7 - 2, y + 4, 4, 14, shadow)
  }
  if (i) for (let j = 0; j < 3; j++) b(x - 9, y + 28 + j * 5, 18, 3, shadow)
  else for (let j = 0; j < 5; j++) b(x, y + 13 + j * 6, 1, 2, '#ffd59d')
}

export function interior(c: C, t: number, h: Walker, outfit?: number) {
  gradient(0, 215, ['#291e30', '#865143', '#583537'])
  for (let y = 0; y < 215; y += 10) {
    b(0, y, 640, 2, '#21142680')
    b(0, y + 2, 640, 1, '#df946041')
  }
  gradient(210, 150, ['#a16c51', '#69423c', '#322436'])
  for (let i = -13; i <= 13; i++) line(c, 320 + i * 25, 210, 320 + i * 51, 360, 1, '#382231ae')
  for (let j = 0; j < 10; j++) {
    const y = 211 + j * 10 + j * j * 1.15
    b(0, y, 640, 1, '#301f2c91')
    for (let k = 0; k < 20; k++)
      b(rnd(j * 20 + k) * 640, y + 4 + rnd(k) * 6, 5 + rnd(k + j) * 26, 1, '#ffc57b36')
  }
  b(0, 203, 640, 9, '#211c28')
  // Entrada acristalada con las luces de la calle y un tapete de goma.
  b(16, 49, 121, 165, ink)
  b(21, 54, 111, 153, '#87553a')
  b(26, 59, 101, 142, '#3c4a59')
  b(30, 62, 93, 80, '#bc7d69')
  b(30, 86, 93, 56, '#d69e77')
  for (let k = 0; k < 7; k++) b(30 + k * 14, 115 - rnd(k) * 20, 13, 39, '#584259')
  b(30, 141, 93, 7, '#d99675')
  p('#bdecff40', 34, 62, 64, 62, 34, 137)
  p('#ffffff29', 72, 62, 79, 62, 34, 160, 34, 144)
  b(27, 148, 98, 6, ink)
  b(108, 125, 5, 27, gold)
  b(35, 30, 84, 22, ink)
  b(38, 33, 78, 16, '#196155')
  l('SALIDA', 77, 46, 14, ice, true, 'Title')
  glow(78, 41, 47, '#82ffda32')
  p('#251e2c', 31, 216, 138, 216, 154, 265, 9, 265)
  for (let i = 0; i < 7; i++) b(31 - 2 * i, 220 + i * 6, 104 + 4 * i, 2, '#53333b')
  l('BIG  SHOTS', 81, 248, 17, '#c59366', true, 'Title')
  // Panel de exhibición y mostrador.
  b(144, 50, 247, 111, ink)
  b(149, 55, 237, 100, '#51383b')
  for (let i = 0; i < 29; i++)
    for (let j = 0; j < 12; j++) b(152 + i * 8, 58 + 8 * j, 2, 2, '#211727')
  for (let i = 0; i < 3; i++) shotgun(c, 158, 71 + i * 26, 0.73, i === 1, -0.062)
  for (let i = 0; i < 3; i++) {
    b(161 + i * 37, 138, 34, 16, '#242733')
    b(163 + i * 37, 140, 30, 12, ['#7d493e', '#46503f', '#70563f'][i])
    b(167 + i * 37, 144, 9, 4, gold)
  }
  b(158, 14, 208, 37, ink)
  b(161, 17, 202, 31, '#872d3d')
  b(163, 19, 198, 2, '#f3a468')
  b(163, 44, 198, 2, '#f3a468')
  l('★   BIG  SHOTS   ★', 263, 41, 24, '#fff2c9', true, 'Title')
  actor('andrew', 319, 192, 'idle', 0, t * 4, 1.12)
  b(141, 155, 249, 63, ink)
  b(144, 158, 242, 56, '#80523b')
  b(151, 165, 229, 40, '#283343')
  b(154, 167, 223, 34, '#477075')
  for (let i = 0; i < 3; i++) {
    shotgun(c, 156 + i * 75, 188, 0.425, i === 2, -0.15)
    p('#c5ffff40', 166 + i * 75, 167, 184 + i * 75, 167, 164 + i * 75, 201, 154 + i * 75, 201)
    b(172 + i * 75, 196, 16, 5, '#eedaa4')
    b(175 + i * 75, 198, 10, 1, ink)
    b(150 + i * 76, 165, 4, 40, '#472b2a')
  }
  b(137, 153, 257, 7, ink)
  b(139, 153, 253, 3, '#d5935e')
  b(345, 127, 29, 25, ink)
  b(348, 130, 23, 12, '#38716b')
  l('$ 0.00', 359, 139, 7, mint, true)
  b(340, 147, 40, 6, '#968275')
  // Ropa, estantes y probador.
  b(399, 42, 154, 169, ink)
  b(405, 48, 142, 156, '#433441')
  for (let i = 0; i < 18; i++) b(407 + i * 8, 48, 2, 156, '#342738')
  b(401, 43, 150, 24, '#233940')
  l('ROPA DE CAMPO', 476, 61, 16, '#ffe4a9', true, 'Title')
  b(410, 81, 131, 4, '#b7aba2')
  for (let i = 0; i < 4; i++) shirt(c, 433 + i * 29, 93, +(i > 1))
  for (let k = 0; k < 3; k++)
    for (let j = 0; j < 3; j++) {
      const x = 411 + k * 46,
        y = 152 + j * 6
      b(x, y, 37, 6, ink)
      b(x + 2, y + 1, 34, 4, ['#98523b', '#576079', '#617361'][k])
      b(x + 25, y + 1, 5, 3, '#d4b574')
    }
  b(403, 171, 146, 6, '#ae7048')
  for (let j = 0; j < 4; j++) {
    const x = 409 + j * 34
    b(x, 181, 31, 21, '#986345')
    b(x + 10, 181, 7, 21, '#d0a272')
    b(x + 16, 189, 12, 6, ice)
  }
  b(555, 42, 79, 171, ink)
  b(559, 49, 71, 6, '#dcaf73')
  for (let j = 0; j < 8; j++) {
    b(560 + j * 8, 59, 8, 143 + (j % 3) * 2, j % 2 ? '#592039' : '#8c3645')
    b(560 + j * 8, 59, 2, 140, '#e7746044')
    b(561 + j * 8, 54, 4, 6, gold)
  }
  b(565, 107, 57, 18, ink)
  l('PROBADOR', 593, 120, 10, ice, true, 'Title')
  b(0, 0, 640, 10, ink)
  for (const x of [135, 393, 556]) {
    b(x - 2, 8, 4, 14, ink)
    p(ink, x - 10, 21, x + 10, 21, x + 21, 36, x - 21, 36)
    b(x - 15, 36, 30, 3, '#ffda94')
    p('#ffdb9220', x - 14, 39, x + 14, 39, x + 79, 210, x - 79, 210)
    glow(x, 45, 69, '#ffbb6264')
  }
  if (outfit === undefined) arrow(506, 219 + 3 * Math.sin(t * 4), gold)
  else arrow(88, 223 + 3 * Math.sin(t * 4), mint)
  if (outfit === undefined) h.draw(t, 1.09)
  else dressed(c, h.x, h.y, 1.09, outfit, t, h)
}
export function choices(i: number, cash: number) {
  b(25, 49, 284, 219, '#111125f7')
  b(25, 49, 284, 4, pink)
  l('BIG SHOTS', 41, 87, 29, ice, false, 'Title')
  l('$' + cash, 260, 84, 13, mint, true)
  l('ATUENDOS', 42, 111, 11, gold)
  clothes.forEach(([name, col, cost], k) => {
    const y = 122 + k * 45,
      active = i === k
    b(36, y, 262, 40, active ? ice : '#343045')
    b(44, y + 8, 17, 24, col)
    l(name, 71, y + 25, 12, active ? ink : ice)
    l('$' + cost, 271, y + 25, 12, active ? ink : gold, true)
  })
  b(36, 219, 262, 36, '#204a49')
  l(
    cash >= clothes[i][2] ? 'E    Comprar y equipar' : 'Saldo insuficiente',
    167,
    242,
    13,
    mint,
    true,
  )
}

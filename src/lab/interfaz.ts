import { actor, box as b, label as l, portrait } from '../arte'
import {
  type C,
  ink,
  mint,
  ice,
  pink,
  gold,
  line,
  local,
  limit,
  roundedPath,
} from '../pesca/taller'
import { ease } from '../pesca/camioneta'
import { fx } from '../audio'
import type { Keys } from '../equipate/pelea'

export type Speech = ['Jason' | 'Brian' | 'Empleado', string]
export function caption(c: C, [name, text]: Speech) {
  b(0, 0, 640, 17, '#080918')
  b(0, 302, 640, 58, '#080918')
  portrait(name === 'Jason' ? 'radio0' : name === 'Brian' ? 'radio3' : 'moon', 12, 309, 44)
  b(60, 309, 2, 44, gold)
  l(name.toUpperCase(), 72, 323, 11, gold)
  c.font = '11px Space'
  l(text, 72, 342, Math.min(11, 5200 / c.measureText(text).width), ice)
  b(588, 310, 30, 17, '#35314a')
  l('E', 603, 322, 11, ice, true)
}
// La misma geometría sirve para el dibujo, el ratón y las pantallas táctiles.
const menu = { left: 467, right: 621, top: 199, row: 28 }
const labels = ['Calmar', 'Amenazar', 'Golpear']
export function optionAt(x: number, y: number) {
  const i = Math.floor((y - menu.top) / menu.row)
  return x >= menu.left && x <= menu.right && i >= 0 && i < labels.length ? i : -1
}
export function interaction(c: C, choice: number) {
  const { left, right, top, row } = menu
  const width = right - left
  const shade = c.createLinearGradient(left - 38, 0, right, 0)
  shade.addColorStop(0, '#06081600')
  shade.addColorStop(1, '#060816bd')
  c.fillStyle = shade
  c.fillRect(left - 38, top - 5, 640 - left + 38, 126)
  labels.forEach((text, i) => {
    const y = top + row * i
    const active = i === choice
    const color = active ? ink : ice
    c.fillStyle = active ? '#fff7e8' : '#101020cd'
    roundedPath(c, left, y, width, row - 3, 5)
    c.fill()
    if (active) {
      b(right - 5, y + 4, 3, 17, pink)
      line(c, left + 11, y + 8, left + 16, y + 12, 2, color)
      line(c, left + 16, y + 12, left + 11, y + 17, 2, color)
    }
    c.font = '13px Space,sans-serif'
    l(text, right - 14 - c.measureText(text).width, y + 17, 13, color)
  })
  const base = top + row * labels.length
  b(left, base + 3, width, 1, ice)
  b(right - 28, base + 3, 28, 2, pink)
  const title = 'EMPLEADO'
  c.font = '17px Title,sans-serif'
  l(title, right - c.measureText(title).width, base + 23, 17, ice, false, 'Title')
}
export function chestStrap(c: C, x: number, y: number, z: number) {
  local(c, x, y, z)
  line(c, 10, -52, -11, -33, 4, '#151124')
  line(c, 10, -52, -11, -33, 1, '#615257')
  c.restore()
}
export function bag(c: C, x: number, y: number, dir = 2, z = 1, lift = 0) {
  local(c, x, y, z)
  if (dir === 1) c.scale(-1, 1)
  const u = dir % 2 ? -11 : 0
  if (dir !== 0) {
    line(c, 11, -54, u - 6, -30, 4, '#151124')
    line(c, 11, -54, u - 6, -30, 1, '#615257')
  }
  if (dir === 2) line(c, -10, -54, 8, -30, 3, ink)
  c.translate(0, -lift)
  b(u - 16, -39, 32, 19, '#100f20')
  b(u - 13, -42, 26, 22, '#161426')
  b(u - 14, -37, 28, 14, '#493b50')
  b(u - 12, -40, 24, 5, '#645466')
  for (let a of [-9, 6]) b(u + a, -40, 4, 18, '#201e30')
  b(u - 4, -34, 8, 3, '#e09654')
  c.restore()
}
export function dismount(c: C, t: number, loaded: boolean) {
  if (t < 1.12) {
    actor('ride', 115, 259, 'bajar', 3, limit(t / 1.12) * 7.99, 1.18)
    if (loaded) bag(c, 115 + 5 * ease(t), 256, 3, 1.02)
  } else {
    actor('ride', 115, 259, 'park', 3, 0, 1.18)
    const k = limit((t - 1.12) / 0.56)
    actor('duval', 120 + 38 * k, 260 + 14 * k, k < 1 ? 'walk' : 'idle', 3, k * 8, 1.18 - 0.15 * k)
    if (loaded) bag(c, 120 + 38 * k, 260 + 14 * k, 3, 1.18 - 0.15 * k)
  }
}
// Centro del puño en cada celda de forcejeo.png, relativo al anclaje de los pies.
const grips = {
  clerk: [
    [12, -42],
    [13, -47],
    [15, -53],
    [16, -56],
    [18, -56],
    [21, -54],
    [25, -52],
    [29, -49],
  ],
  jason: [
    [22, -61],
    [20, -58],
    [17, -57],
    [20, -59],
    [24, -58],
    [24, -53],
    [21, -46],
    [17, -38],
  ],
}
export function bat(
  c: C,
  owner: keyof typeof grips,
  frame: number,
  px: number,
  py: number,
  z: number,
  r: number,
) {
  const [dx, dy] = grips[owner][frame]
  const x = px + (owner === 'clerk' ? -dx : dx) * z,
    y = py + dy * z
  local(c, x, y, 1, r)
  b(-3, -48, 7, 36, '#2a1625')
  b(-2, -47, 5, 34, '#e79852')
  b(-1, -46, 2, 32, '#ffda89')
  b(-2, -15, 4, 23, '#713b33')
  b(-3, 5, 6, 3, ink)
  b(-4, -3, 8, 7, '#512131')
  b(-3, -3, 6, 6, '#ed9969')
  b(-3, -3, 5, 2, '#ffbe8e')
  b(-3, 1, 5, 1, '#c37054')
  c.restore()
}

const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '←', '0', 'C']
export class Keypad {
  input = ''
  cursor = 0
  error = 0
  unlocked = false
  constructor(public code: string) {}
  hit(x: number, y: number) {
    const u = x - 224,
      v = y - 108
    if (u < 0 || u >= 198 || v < 0 || v >= 180 || u % 66 > 59 || v % 45 > 38) return
    this.cursor = Math.floor(u / 66) + 3 * Math.floor(v / 45)
    this.add(digits[this.cursor])
  }
  add(key: string) {
    if (this.unlocked) return
    if (this.error > 0) {
      this.input = ''
      this.error = 0
    }
    if (key === '←' || key === 'backspace') this.input = this.input.slice(0, -1)
    else if (key === 'C') this.input = ''
    else if (/^[0-9]$/.test(key)) this.input += key
    else return
    fx('ui')
    if (this.input.length === 4) {
      this.unlocked = this.input === this.code
      this.error = this.unlocked ? 0 : 0.78
      fx(this.unlocked ? 'access' : 'radio')
    }
  }
  step(dt: number, tap: Keys) {
    if (this.unlocked) return
    if (this.error > 0 && (this.error -= dt) <= 0) this.input = ''
    const dx = +tap('d', 'arrowright') - +tap('a', 'arrowleft'),
      dy = +tap('s', 'arrowdown') - +tap('w', 'arrowup')
    this.cursor =
      ((Math.floor(this.cursor / 3) + dy + 4) % 4) * 3 + (((this.cursor % 3) + dx + 3) % 3)
    if (tap('e', 'enter', ' ')) this.add(digits[this.cursor])
  }
  draw() {
    b(0, 0, 640, 360, '#060a19ce')
    b(205, 21, 230, 282, '#111424')
    b(209, 24, 222, 275, '#52576b')
    b(213, 28, 214, 267, '#343949')
    for (const x of [218, 420]) for (const y of [35, 287]) b(x, y, 4, 4, '#929a9d')
    b(224, 42, 192, 55, '#111325')
    const col = this.unlocked ? mint : this.error > 0 ? pink : gold
    l(
      this.unlocked
        ? 'ACCESO AUTORIZADO'
        : this.error > 0
          ? 'CÓDIGO INCORRECTO'
          : 'CONTROL DE ACCESO',
      320,
      57,
      10,
      col,
      true,
    )
    l(this.input.padEnd(4, '–').split('').join('  '), 320, 86, 23, col, true)
    digits.forEach((k, i) => {
      const x = 224 + 66 * (i % 3),
        y = 108 + 45 * Math.floor(i / 3)
      b(x, y + 3, 59, 38, '#141523')
      b(x, y, 59, 38, i === this.cursor ? gold : '#60687a')
      l(k, x + 29, y + 26, 20, i === this.cursor ? ink : ice, true)
    })
    b(458, 208, 151, 80, '#ffdf90')
    b(458, 208, 151, 6, '#e69350')
    l('NOTAS', 472, 234, 10, ink)
    l(this.code === '0420' ? 'Laboratorio' : 'Depósito de Brian', 472, 251, 11, ink)
    l(this.code, 472, 277, 21, ink)
    l(
      '0 – 9   Escribir    /    Flechas + E o clic    /    Retroceso   Borrar',
      320,
      330,
      11,
      ice,
      true,
    )
  }
}

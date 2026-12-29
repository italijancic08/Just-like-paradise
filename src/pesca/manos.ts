import { actor, glow, box as b, poly as p } from '../arte'
import { type C, ink, gold, local, limit } from './taller'

const outline = '#311d30'
function arm(
  c: C,
  x: number,
  y: number,
  ex: number,
  ey: number,
  hx: number,
  hy: number,
  dark: boolean,
) {
  // Un solo contorno continuo desde el hombro hasta la muñeca.
  c.lineCap = c.lineJoin = 'round'
  for (const [w, color] of [
    [10, outline],
    [8, dark ? '#b66c49' : '#e89561'],
    [5, dark ? '#d98b5a' : '#f6af73'],
  ] as const) {
    const dy = w === 5 ? -1 : 0
    c.strokeStyle = color
    c.lineWidth = w
    c.beginPath()
    c.moveTo(x, y + dy)
    c.lineTo(ex, ey + dy)
    c.lineTo(hx, hy + dy)
    c.stroke()
  }
}

// Estos atlas sólo llevan el hombro. El agarre se dibuja una vez para
// el combate y los primeros planos, también al desenfundar y retroceder.
export function armed(
  c: C,
  key: string,
  x: number,
  y: number,
  z: number,
  dir: number,
  frame: number,
  moving = false,
  angle = 0,
  flash = false,
  draw = 1,
) {
  actor(key, x, y, moving ? 'gunwalk' : 'gunidle', dir > 0 ? 3 : 1, frame, z)
  local(c, x, y, z)
  c.scale(dir, 1)
  const bounce = moving ? Math.abs(Math.cos((Math.floor(frame) * Math.PI) / 4)) * 2 : 0
  const lift = 1 - draw
  const sx = 4,
    sy = -46 - bounce
  const a = angle + 0.81 * lift
  const length = 26 - 14 * lift - (flash ? 5 : 0)
  const hx = sx + Math.cos(a) * length,
    hy = sy + Math.sin(a) * length + 10 * lift - (flash ? 2 : 0)
  const bend = 4 + 4 * lift + (flash ? 3 : 0)
  arm(
    c,
    sx,
    sy,
    (sx + hx) / 2 - bend * Math.sin(a),
    (sy + hy) / 2 + bend * Math.cos(a),
    hx,
    hy,
    key !== 'jfight',
  )
  local(c, hx, hy, 1, a - (flash ? 0.1 : 0))
  p(ink, -3, -5, 5, -5, 2, 6, -5, 6)
  b(-4, -9, 19, 7, ink)
  b(-2, -8, 16, 3, '#536178')
  b(-2, -8, 15, 1, '#adb8bc')
  b(12, -10, 2, 2, ink)
  b(9, -5, 5, 2, '#292739')
  b(-4, -3, 7, 6, '#d98754')
  b(-4, -3, 10, 2, '#ffc187')
  b(-3, 0, 5, 1, '#f3aa70')
  if (flash) {
    glow(16, -6, 28, '#ff963a')
    p(gold, 15, -6, 26, -15, 23, -8, 37, -5, 22, -2, 24, 5)
  }
  c.restore()
  c.restore()
}

export function binoculars(c: C, x: number, y: number, u: number) {
  const z = 4.55
  actor('jfight', x, y, 'gunidle', 3, 0, z)
  local(c, x, y, z)
  const r = limit((u - 0.16) / 0.43)
  const k = 1 - r * r * (3 - 2 * r)
  // El ocular termina sobre el ojo del perfil, sin depender del reloj del diálogo.
  const ox = 9 + k * 6 + Math.sin(k * Math.PI) * 4,
    oy = -59 + k * 23
  const angle = k * 0.43
  const hx = ox + 10 * Math.cos(angle) - 4 * Math.sin(angle)
  const hy = oy + 10 * Math.sin(angle) + 4 * Math.cos(angle)
  local(c, ox, oy, 1, angle)
  b(9, -8, 15, 12, ink)
  b(11, -7, 11, 4, '#546776')
  b(22, -6, 2, 8, '#62c9ce')
  b(0, -4, 8, 9, outline)
  b(1, -3, 5, 2, '#685467')
  b(5, -6, 11, 13, ink)
  b(7, -5, 10, 9, '#364759')
  b(7, -5, 8, 2, '#82919c')
  b(11, -7, 6, 3, ink)
  b(14, -7, 8, 15, ink)
  b(15, -6, 4, 12, '#334154')
  b(16, -5, 3, 2, '#83989e')
  b(20, -5, 1, 10, '#54cace')
  c.restore()
  arm(c, 4, -46, 14 - 5 * k, -33 + k * 5, hx, hy, false)
  local(c, hx, hy, 1, angle)
  b(-5, -4, 10, 6, '#a35641')
  for (let i = 0; i < 3; i++) {
    b(-4 + i * 3, -5 + Math.abs(i - 1), 2, 6, '#ffbb80')
    b(-4 + i * 3, -1, 2, 1, '#d9895c')
  }
  c.restore()
  c.restore()
}

export function lenses(c: C) {
  // La unión de dos campos circulares evita la franja negra del solapamiento.
  const r = 137,
    dx = 105,
    y = 165
  const a = Math.acos(dx / r)
  c.save()
  c.beginPath()
  c.rect(0, 0, 640, 360)
  c.moveTo(320, y - Math.sqrt(r * r - dx * dx))
  c.arc(320 + dx, y, r, Math.PI + a, 3 * Math.PI - a)
  c.arc(320 - dx, y, r, a, 2 * Math.PI - a)
  c.closePath()
  c.fillStyle = '#050611'
  c.fill('evenodd')
  c.globalAlpha = 0.66
  for (const side of [-1, 1]) {
    for (let i = 1; i <= 8; i++) b(320 + side * i * 12, 163, 1, i % 4 === 0 ? 9 : 5, ink)
    for (let i = 1; i <= 4; i++) b(317, 165 + side * i * 12, 7, 1, ink)
  }
  b(315, 165, 11, 1, ink)
  b(320, 160, 1, 11, ink)
  c.restore()
}

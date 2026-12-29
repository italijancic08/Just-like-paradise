import type { C } from './pesca/taller'

// Se mantiene libre el centro para ver el punto de impacto incluso sobre fondos claros.
export function sightMark(
  c: C,
  mouse: { x: number; y: number },
  weapon: 'pistol' | 'shotgun',
  kick = 0,
) {
  c.save()
  c.translate(Math.round(mouse.x) + 0.5, Math.round(mouse.y) + 0.5)
  c.lineCap = 'round'
  c.beginPath()
  if (weapon === 'pistol') {
    for (const side of [-1, 1]) {
      c.moveTo(3 * side, 0)
      c.lineTo(10 * side, 0)
    }
    c.moveTo(0, 3)
    c.lineTo(0, 10)
  } else {
    const r = 11 + kick * 5
    for (const a of [0, Math.PI]) {
      c.moveTo(Math.cos(a - 0.83) * r, Math.sin(a - 0.83) * r)
      c.arc(0, 0, r, a - 0.83, a + 0.83)
    }
  }
  c.lineWidth = 3.5
  c.strokeStyle = '#110d1bd9'
  c.stroke()
  c.lineWidth = 1.6
  c.strokeStyle = '#fffef6'
  c.stroke()
  if (weapon === 'pistol') {
    c.fillStyle = '#110d1bd9'
    c.fillRect(-1.5, -1.5, 3, 3)
    c.fillStyle = '#fffef6'
    c.fillRect(-0.9, -0.9, 1.8, 1.8)
  }
  c.restore()
}

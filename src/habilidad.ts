import { ctx } from './arte'
import type { C } from './pesca/taller'

function buffer(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return canvas.getContext('2d')!
}

export class Focus {
  energy = 1
  active = false
  private spent = false
  private delay = 0
  private mask?: C
  private shade?: CanvasGradient

  // Ambos contadores usan segundos reales, antes de aplicar la cámara lenta.
  tick(dt: number, pressed: boolean, combat: boolean) {
    if (!pressed) this.spent = false
    this.active = combat && pressed && !this.spent && this.energy > 0
    if (this.active) {
      this.energy = Math.max(0, this.energy - dt / 5)
      this.delay = 1
      if (this.energy <= 0.00001) {
        this.energy = 0
        this.spent = true
        this.active = false
      }
    } else {
      this.delay = Math.max(0, this.delay - dt)
      if (!this.delay) this.energy = Math.min(1, this.energy + dt / 10)
    }
    return this.active ? dt * 0.3 : dt
  }
  // Aislar el sprite completo, incluidos brazos y arma, sin teñir el fondo ni los aliados.
  enemy(c: C, x: number, y: number, paint: (layer: C) => void) {
    if (!this.active) {
      paint(c)
      return
    }
    const m = (this.mask ??= buffer(128, 104))
    const left = Math.round(x) - 64,
      top = Math.round(y) - 94
    m.save()
    m.clearRect(0, 0, 128, 104)
    m.translate(-left, -top)
    ctx(m)
    try {
      paint(m)
    } finally {
      ctx(c)
      m.restore()
    }
    m.save()
    m.globalCompositeOperation = 'source-atop'
    m.fillStyle = 'rgba(255,8,32,.64)'
    m.fillRect(0, 0, 128, 104)
    m.restore()
    c.save()
    c.shadowColor = '#ff0b28'
    c.shadowBlur = 6
    c.drawImage(m.canvas, left, top)
    c.restore()
  }
  filter(c: C) {
    if (!this.active) return
    c.save()
    // Dar un tono violeta a la escena antes de dibujar la interfaz.
    c.globalCompositeOperation = 'soft-light'
    c.fillStyle = '#d8a6ff'
    c.fillRect(0, 0, 640, 360)
    c.globalCompositeOperation = 'source-over'
    if (!this.shade) {
      const g = c.createRadialGradient(320, 180, 68, 320, 180, 370)
      g.addColorStop(0, '#f1ceff1a')
      g.addColorStop(0.64, '#ca7cff45')
      g.addColorStop(1, '#631aa1ae')
      this.shade = g
    }
    c.fillStyle = this.shade
    c.fillRect(0, 0, 640, 360)
    c.restore()
  }
}

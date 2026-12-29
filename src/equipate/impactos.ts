import { actor, box } from '../arte'
import { type C, limit, local, rnd } from '../pesca/taller'

export type Injury = {
  bruises: number
  pellets: number
  loss?: 'head' | 'arm' | 'leg'
}
export type Fallen = {
  x: number
  y: number
  dir: number
  injury?: Injury
}
export type Impact = 'punch' | 'spread' | 'arm' | 'head' | 'leg'
type Target = Fallen & {
  key: string
  id: number
  age: number
  injury: Injury
  origin?: { x: number; y: number }
}
const reds = ['#550f26', '#8d0e2a', '#bc1434', '#e5313f']
const side = (e: Fallen) => (e.dir === 1 ? -1 : 1)

// Las partículas se quedan en el lugar del impacto aunque el rival salga despedido.
export class Burst {
  age = 0
  constructor(
    private x: number,
    private y: number,
    private sign: number,
    private type: Impact,
    private seed: number,
  ) {}
  draw() {
    const punch = this.type === 'punch',
      close = !punch && this.type !== 'spread'
    const count = punch ? 5 : close ? 40 : 21
    const height = punch || this.type === 'head' ? 59 : this.type === 'leg' ? 19 : 43
    for (let i = 0; i < count; i++) {
      const k = i + this.seed * 89,
        r = rnd(k)
      const q = this.age / (0.19 + r * 0.29)
      if (q >= 1) continue
      const horizontal = (punch ? 18 : close ? 66 : 43) * (0.2 + r * 0.8)
      const x = this.x + this.sign * q * horizontal + (rnd(k + 71) - 0.5) * 10
      const y =
        this.y - height + q * q * (height + 8) - (punch ? 9 : 33) * 4 * q * (1 - q) * rnd(k + 43)
      const w = punch ? 1 : 1 + Math.floor(rnd(k + 31) * (close ? 4 : 2))
      box(x, y, w + (q < 0.4 && !punch ? 3 : 0), w, reds[i % 4])
    }
  }
}

// Puntos separados en el chaleco. La segunda descarga se intercala con la primera.
const pattern = [
  [-5, -46],
  [4, -43],
  [-3, -37],
  [1, -48],
  [5, -34],
  [0, -41],
  [-5, -32],
  [5, -49],
  [1, -34],
  [-4, -41],
]
export function marks(c: C, e: Target, pose: string, frame: number) {
  const { bruises, pellets, loss } = e.injury
  if (!bruises && !pellets) return
  const f = Math.floor(frame) % 8,
    wave = Math.cos((f * Math.PI) / 4)
  const bob =
    pose === 'run'
      ? -Math.round(Math.abs(wave) * 3)
      : pose === 'walk'
        ? -Math.round(Math.abs(wave) * 2)
        : Math.round((1 - wave) / 2)
  const shift =
    pose === 'run' ? 6 : pose === 'hit' ? -6 : pose === 'punch' ? Math.round((1 - wave) * 3) : 0
  local(c, e.x, e.y, 0.98)
  c.scale(side(e), 1)
  // Mismo pivote y compensación de suelo que las ocho celdas de caída del atlas.
  if (pose === 'fall') {
    const a = [0, 0.12, 0.34, 0.68, 1.05, 1.38, Math.PI / 2, Math.PI / 2][f]
    c.translate(
      -Math.round(26 * Math.sin(a)),
      [0, 1, 1, 2, 6, 11, 10, 10][f] - Math.round(16 + 7 * Math.sin(a)),
    )
    c.rotate(a)
    c.translate(0, 16)
  }
  c.translate(0, bob)
  for (let i = 0; i < pellets; i++) {
    const [px, y] = pattern[i]
    const x = px + shift * 0.6
    box(x - 2, y - 1, 5, 3, '#89132a')
    box(x - 1, y - 2, 3, 4, '#b31931')
    box(x - 1, y - 1, 2, 2, '#290b18')
    box(x - 1, y - 2, 1, 1, '#ff8264')
    if (i % 3 === 0) box(x, y + 1, 1, 3, '#9d1224')
  }
  if (bruises && loss !== 'head') {
    c.translate(shift, 0)
    box(2, -60, 6, 3, '#702849')
    box(3, -60, 4, 2, '#a55364')
    box(6, -60, 2, 1, '#d58079')
    if (bruises >= 2) {
      box(-3, -57, 5, 3, '#86364c')
      box(-2, -57, 3, 1, '#b45a5d')
      box(6, -56, 3, 1, '#66162a')
      box(7, -55, 1, 3, '#bf2231')
    }
    if (bruises >= 3) {
      box(1, -64, 4, 1, '#751633')
      box(2, -63, 1, 2, '#c4313c')
    }
  }
  c.restore()
}

function stain(x: number, y: number, size: number, seed: number) {
  if (size <= 0) return
  for (let i = 0; i < 19; i++) {
    const dist = (rnd(i + seed) - 0.5) * size
    const depth = (rnd(i + seed + 31) - 0.5) * size * 0.29
    const w = (0.15 + 0.28 * rnd(i + seed + 17)) * size
    box(x + dist - w * 0.5, y + depth, w, Math.max(1, w * 0.31), reds[i < 9 ? 0 : 1])
  }
  box(x - size * 0.16, y, size * 0.34, 2, '#be1532')
  box(x + size * 0.18, y + 2, size * 0.09, 1, '#e93c40')
}

// La trayectoria, el rebote y la posición final dependen de la edad de la caída.
// Al cargar una partida se reconstruye el mismo estado sin repetir el impacto.
export function fallen(c: C, e: Target, layer: 'floor' | 'body' | 'piece') {
  const origin = e.origin ?? e
  if (layer === 'body') {
    const f = Math.min(7, e.age * 14),
      k = (1 - limit(e.age / 0.46)) ** 2
    const loss = e.injury.loss
    local(c, (origin.x - e.x) * k, (origin.y - e.y) * k)
    actor(
      e.key,
      e.x,
      e.y,
      loss === 'leg' ? 'fallLeg' : loss === 'head' ? 'fallHead' : loss ? 'fallArm' : 'fall',
      e.dir,
      f,
      0.98,
    )
    marks(c, e, 'fall', f)
    c.restore()
    return
  }
  if (layer === 'piece' && !e.injury.loss) return
  const { loss, pellets, bruises } = e.injury
  const sign = side(e),
    t = e.age,
    seed = 43 * e.id + 12
  const head = loss === 'head',
    leg = loss === 'leg',
    height = head ? 62 : leg ? 12 : 36
  const flight = limit(t / 0.53),
    bounce = limit((t - 0.53) / 0.21)
  const start = origin.x
  const end = limit(e.x + sign * (head ? 84 : leg ? 57 : 74), 15, 625)
  const px = start + (end - start) * (0.89 * flight + 0.11 * bounce)
  const ground = limit(e.y + (e.id % 2 === 0 ? 12 : -11), 242, 332)
  const py =
    origin.y -
    height +
    (ground - origin.y + height - (head ? 13 : 5)) * flight * flight -
    4 * flight * (1 - flight) * (head ? 26 : leg ? 9 : 17) -
    4 * bounce * (1 - bounce) * 8
  if (layer === 'floor') {
    const spread = Math.sqrt(limit((t - 0.32) / 1.05))
    if (pellets || loss) {
      stain(e.x + sign * (head ? 23 : leg ? -21 : 11), e.y - 3, (loss ? 47 : 29) * spread, seed)
      for (let i = 0; i < (loss ? 28 : 14); i++) {
        const r = rnd(i + seed)
        if (t < 0.19 + r * 0.29) continue
        box(
          e.x + sign * (r * 65 - 15),
          e.y + rnd(i + seed + 39) * 24 - 12,
          2 + Math.floor(r * 3),
          1 + (i % 2),
          reds[i % 3],
        )
      }
      if (loss) stain(end, ground - 2, 17 * Math.sqrt(limit((t - 0.54) / 0.56)), seed + 18)
    } else if (bruises >= 2 && t > 0.46) {
      for (let i = 0; i < 4; i++)
        box(
          e.x + sign * (29 + rnd(seed + i) * 13),
          e.y - 5 + rnd(seed + 9 + i) * 7,
          2,
          1,
          reds[i % 3],
        )
    }
    if (loss && t > 0.37) box(px - 11, ground - 1, 22, 3, '#180b256b')
    return
  }
  if (loss) {
    local(c, px, py, 1, sign * ((head ? 4.2 : 3.9) * flight + (head ? 0.46 : 0.9) * bounce))
    actor(e.key, 0, 40, 'piece', e.dir, head ? 1 : leg ? 2 : 0, 1)
    c.restore()
  }
}

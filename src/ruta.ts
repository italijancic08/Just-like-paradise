// Coordenadas en píxeles. El dibujo, los controles y el perseguidor comparten la ruta.
export const GROUND = 302
export const LOST = 3638
export const DYE = 4558
export const END = 5340
export const WORLD = END + 320
export const ROOFS = [
  { start: 420, end: 960, height: 245 },
  { start: 1022, end: 1350, height: 245 },
  { start: 1395, end: 1950, height: 181 },
  { start: 2022, end: 2400, height: 181 },
  { start: 2465, end: 2810, height: 181 },
  { start: 3630, end: 3930, height: 238 },
  { start: 4000, end: 4320, height: 238 },
]
export const GAPS = ROOFS.slice(1).flatMap((next, i) =>
  next.height === ROOFS[i].height ? [{ start: ROOFS[i].end, end: next.start }] : [],
)
export const LINKS = [
  { start: 380, end: 420, from: GROUND, to: 245, duration: 0.78, kind: 'climb' },
  { start: 625, end: 720, from: 245, to: 245, duration: 0.6, kind: 'vault' },
  { start: 1350, end: 1395, from: 245, to: 181, duration: 0.86, kind: 'climb' },
  { start: 1640, end: 1735, from: 181, to: 181, duration: 0.6, kind: 'vault' },
  { start: 2810, end: 2940, from: 181, to: GROUND, duration: 1.16, kind: 'down' },
  { start: 3178, end: 3273, from: GROUND, to: GROUND, duration: 0.6, kind: 'vault' },
  { start: 3585, end: 3630, from: GROUND, to: 238, duration: 0.81, kind: 'climb' },
  { start: 4320, end: 4450, from: 238, to: GROUND, duration: 1.05, kind: 'down' },
  { start: 4860, end: 4955, from: GROUND, to: GROUND, duration: 0.62, kind: 'vault' },
] as const
export type Link = (typeof LINKS)[number]
export const START = 90
export const SAFE = [START, DYE, ...LINKS.map((l) => l.end + 8), ...GAPS.map((g) => g.end + 18)]
export function groundAt(x: number): number {
  let y = GROUND
  for (const link of LINKS) {
    if (x < link.start) break
    if (link.kind === 'down' && x < link.end)
      return link.from + (link.to - link.from) * ((x - link.start) / (link.end - link.start))
    if (x >= link.end) y = link.to
  }
  return y
}

export function pointAlong(link: Link, k: number, fromX: number = link.start) {
  if (link.kind === 'vault') {
    return { x: fromX + (link.end - fromX) * k, y: link.from - 56 * Math.sin(k * Math.PI) }
  }
  if (link.kind === 'down') {
    return { x: fromX + (link.end - fromX) * k, y: link.from + (link.to - link.from) * k }
  }
  const v = Math.min(1, k / 0.88)
  const h = Math.max(0, (k - 0.65) / 0.35)
  return {
    x: fromX + (link.start - fromX) * Math.min(1, k * 5) + (link.end - link.start) * h,
    y: link.from + (link.to - link.from) * v,
  }
}
export function officerAt(x: number) {
  const link = LINKS.find((l) => x >= l.start && x < l.end)
  if (link) {
    const k = (x - link.start) / (link.end - link.start)
    return {
      ...pointAlong(link, k),
      anim: link.kind === 'down' ? 'run' : link.kind === 'vault' ? 'jump' : 'climb',
      dir: link.kind === 'climb' ? 2 : 3,
    }
  }
  const gap = GAPS.find((g) => x > g.start - 40 && x < g.end + 30)
  const lift = gap
    ? 49 * Math.sin((Math.PI * (x - gap.start + 40)) / (gap.end - gap.start + 70))
    : 0
  return { x, y: groundAt(x) - lift, anim: lift > 1 ? 'jump' : 'run', dir: 3 }
}

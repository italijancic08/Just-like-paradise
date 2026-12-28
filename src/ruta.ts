// Geometría compartida por el dibujo, las colisiones y la persecución.
export const GROUND = 302
export const END = 2308
export const WORLD = 2600
export const ROOFS = [
  { start: 420, end: 790, height: 245 },
  { start: 845, end: 1130, height: 245 },
  { start: 1175, end: 1510, height: 181 },
  { start: 1575, end: 1890, height: 181 },
]
export const GAPS = [
  { start: 790, end: 845 },
  { start: 1510, end: 1575 },
]
export const LINKS = [
  { start: 380, end: 420, from: GROUND, to: 245, duration: 0.78, kind: 'climb' },
  { start: 1130, end: 1175, from: 245, to: 181, duration: 0.86, kind: 'climb' },
  { start: 1890, end: 2020, from: 181, to: GROUND, duration: 1.16, kind: 'down' },
] as const
export type Link = (typeof LINKS)[number]
export function groundAt(x: number): number {
  if (x < 420) return GROUND
  if (x < 1175) return 245
  if (x < 1890) return 181
  if (x < 2020) return 181 + (GROUND - 181) * ((x - 1890) / 130)
  return GROUND
}

export function pointAlong(link: Link, k: number, fromX: number = link.start) {
  if (link.kind === 'down') {
    return { x: fromX + (link.end - fromX) * k, y: link.from + (link.to - link.from) * k }
  }
  // Las manos suben primero por la escalera, después se supera el borde.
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
      anim: link.kind === 'down' ? 'run' : 'climb',
      dir: link.kind === 'down' ? 3 : 2,
    }
  }
  const gap = GAPS.find((g) => x > g.start - 40 && x < g.end + 30)
  const lift = gap ? 49 * Math.sin((Math.PI * (x - gap.start + 40)) / (gap.end - gap.start + 70)) : 0
  return { x, y: groundAt(x) - lift, anim: lift > 1 ? 'jump' : 'run', dir: 3 }
}

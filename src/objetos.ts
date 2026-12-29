// Avisos temporales del jugador. El inventario y el guardado pertenecen a cada misión.
type Change = { text: string; sign: 1 | -1; age: number }
const recent: Change[] = []
const lifetime = 2.15
export function itemChange(text: string, sign: 1 | -1 = 1) {
  recent.unshift({ text, sign, age: 0 })
  if (recent.length > 4) recent.pop()
}
export function clearChanges() {
  recent.length = 0
}
export function tickChanges(dt: number) {
  for (const entry of recent) entry.age += dt
  while (recent.length && recent[recent.length - 1].age >= lifetime) recent.pop()
}
export function drawChanges(c: CanvasRenderingContext2D) {
  if (!recent.length) return
  c.save()
  c.textAlign = 'right'
  c.textBaseline = 'middle'
  c.lineJoin = 'round'
  c.lineWidth = 3
  c.strokeStyle = '#100e20e8'
  c.shadowColor = '#070612'
  c.shadowOffsetY = 1
  const write = (s: string, x: number, y: number, col: string) => {
    c.strokeText(s, x, y)
    c.fillStyle = col
    c.fillText(s, x, y)
  }
  recent.forEach(({ text, sign, age }, i) => {
    const x = 621 + Math.round(15 * Math.max(0, 1 - age / 0.18) ** 2)
    const y = 180 - i * 21
    c.globalAlpha = Math.min(1, (lifetime - age) / 0.42)
    c.font = '13px Space,sans-serif'
    write(text, x, y, '#fff7e9')
    const left = x - Math.ceil(c.measureText(text).width) - 6
    c.font = 'bold 17px Space,sans-serif'
    write(sign === 1 ? '+' : '−', left, y, sign === 1 ? '#64ffd1' : '#ff8097')
  })
  c.restore()
}

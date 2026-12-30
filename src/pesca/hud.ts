import { box as b, label, poly as p } from '../arte'
import { type C, limit, ink, ice, gold, mint, pink } from './taller'
export function vitals(hp = 100, stamina = 1, ability = 1, active = false) {
  const colors = [hp < 35 ? pink : mint, '#67beff', active ? '#f2dcff' : '#a961ff']
  ;[hp / 100, stamina, ability].forEach((v, i) => {
    const y = 13 + i * 11,
      w = [109, 92, 76][i],
      col = colors[i]
    p('#0a0c1fea', 11, y, 30 + w, y, 26 + w, y + 10, 11, y + 10)
    b(25, y + 3, w, 4, '#454059')
    b(25, y + 3, w * limit(v), 4, col)
    if (!i) {
      b(14, y + 4, 7, 2, col)
      b(16, y + 2, 3, 6, col)
    } else if (i === 1) p(col, 18, y + 1, 14, y + 6, 17, y + 6, 16, y + 9, 21, y + 4, 18, y + 4)
    else {
      p(col, 13, y + 5, 17, y + 2, 22, y + 5, 17, y + 8)
      b(16, y + 4, 3, 2, ink)
    }
  })
}

// El objetivo ocupa la última fila. Las indicaciones y las voces comparten la fila superior.
const objectiveTop = 326
const aboveObjective = objectiveTop - 4

export function tip(c: C, text: string, col = ice, bottom = aboveObjective) {
  c.save()
  c.font = '10px Space,sans-serif'
  const rows: string[] = []
  for (const part of text.split('\n')) {
    let row = ''
    for (const word of part.trim().split(/\s+/)) {
      const next = row ? row + ' ' + word : word
      if (c.measureText(next).width > 325) {
        rows.push(row)
        row = word
      } else row = next
    }
    rows.push(row)
  }
  const width = Math.ceil(Math.max(...rows.map((s) => c.measureText(s).width))) + 17
  const step = Math.min(14, 30 / rows.length)
  const top = bottom - 6 - rows.length * step
  b(320 - width / 2, top, width, bottom - top, '#090b12df')
  rows.forEach((row, i) => label(row, 320, top + 1 + (i + 1) * step, Math.min(10, step), col, true))
  c.restore()
}
export function objective(c: C, str: string) {
  c.font = '11px Space,sans-serif'
  const w = Math.min(302, c.measureText(str).width + 24)
  b(320 - w / 2, objectiveTop, w, 20, '#130e24e6')
  label(str, 320, objectiveTop + 14, Math.min(11, (11 * (w - 18)) / c.measureText(str).width), '#d9a0ff', true)
}

export function routeDialogue(c: C, speech: string, hasObjective: boolean) {
  const [who, text] = speech.split(/\s+[·•]\s+/, 2)
  const color = who === 'Jason' ? '#7be5ff' : who === 'Cal' ? '#ffd47a' : '#ff92bf'
  const bottom = hasObjective ? aboveObjective : 356
  // Dejar libres el radar, el altímetro y los controles táctiles.
  c.save()
  c.font = '10px Space,sans-serif'
  const name = who.toUpperCase()
  const nameWidth = Math.ceil(c.measureText(name).width)
  c.font = '11px Space,sans-serif'
  const natural = c.measureText(text).width
  const width = Math.min(302, nameWidth + 32 + Math.ceil(natural))
  const x = Math.round(320 - width / 2)
  b(x, bottom - 22, width, 22, '#111123ef')
  b(x, bottom - 22, 3, 22, color)
  label(name, x + 10, bottom - 7, 10, color)
  b(x + 16 + nameWidth, bottom - 16, 1, 11, color)
  label(text, x + 23 + nameWidth, bottom - 7, Math.min(11, 11 * (width - nameWidth - 32) / natural), ice)
  c.restore()
}

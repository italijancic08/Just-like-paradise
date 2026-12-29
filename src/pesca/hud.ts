import { box as b, label, poly as p } from '../arte'
import { type C, limit, ink, gold, mint, pink } from './taller'
export function vitals(hp = 100, stamina = 1, ability = 1) {
  const colors = [hp < 35 ? pink : mint, '#67beff', gold]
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
export function objective(c: C, str: string) {
  c.font = '11px Space'
  const w = Math.min(302, c.measureText(str).width + 24)
  b(320 - w / 2, 299, w, 20, '#130e24e6')
  label(str, 320, 313, Math.min(11, (11 * (w - 18)) / c.measureText(str).width), '#d9a0ff', true)
}

// Siluetas en una cuadrícula de 200 × 128. Cada una actúa como máscara de
// una segunda escena o de un estampado. No se usan textos ni imágenes externas.
const shapes = {
  sun: 'M43 65 A57 57 0 1 0 157 65 A57 57 0 1 0 43 65',
  vi: 'M14 15H52L83 80L112 15H182V113H148V29L102 114H65Z',
  flamenco:
    'M7 91Q23 34 80 43Q104 44 124 67Q144 88 135 53C130 36 114 9 134 4Q157 -1 161 21L155 39L148 23L136 19Q126 23 144 58Q156 88 106 87L101 115L137 120L141 125L39 113L41 109L74 82Q40 67 7 91ZM52 109L96 114L99 88L79 86Z',
  bisonte:
    'M20 35L4 14L30 26Q61 5 102 18L92 7Q154 21 188 51L188 121H136L122 84L104 111L89 87L55 103L39 78L24 82L12 61Z',
  delfines:
    'M10 49Q29 64 51 44L47 63Q75 57 101 73L112 61L117 78Q173 74 190 105L177 106Q150 110 119 101L95 116L102 99Q70 95 43 69L24 67ZM44 8L73 21Q127 6 153 20L161 10L161 25L178 42L142 52L147 40L117 43L125 34Q97 23 74 28L59 44L60 26Z',
  pantera:
    'M13 55L28 43L31 29L45 16L62 19Q96 1 127 20L142 14L137 32L188 64L184 122H110Q97 88 70 88L54 105L38 99L34 79L46 86Q73 53 47 57L40 74L36 60L28 73L22 60Z',
  serpiente:
    'M12 12Q86 14 51 47C6 81 97 28 134 39Q167 45 141 77L171 91L193 115L172 115L159 107Q89 95 116 61C102 51 9 114 11 66Q14 50 32 36L12 36Z',
  caiman:
    'M33 128L62 77L115 8L128 4L123 18L118 17L118 26L112 24L112 36L106 33L106 44L99 43L98 52L92 51L88 71L107 65L108 55L114 58L119 48L122 52L127 42L130 46L151 31L151 44L105 119L104 128Z',
  pez: 'M5 100L29 67L8 28L52 51Q92 18 130 44L194 5L149 51L169 67L133 68L140 99L114 82L64 120L70 88L49 75Z',
  pelicano: 'M14 66L75 19Q100 -1 117 13Q136 25 108 53Q74 77 127 84L177 99L161 118H59Q31 101 71 54Z',
  ciervo:
    'M19 125L23 99Q27 83 95 84L88 66L68 72L51 60L82 41L50 37Q29 35 20 9L34 25L39 13L44 29L59 32L49 4L58 6L70 33L83 35L75 12L84 17L93 34L101 19L98 3L110 13L113 32L131 16L150 19L118 45Q166 78 150 125Z',
  tiburon:
    'M8 87Q18 64 71 42L87 6L96 41L149 54L187 6L175 64L191 94L152 75L114 79L146 108L82 89L38 105L24 99L45 87Z',
  lobo: 'M29 83L9 66L48 49L64 25L56 1L87 18L106 3L105 25L146 40L180 87L170 79L183 126H69L84 98L57 82L41 100L22 94L51 77Z',
  bolso:
    'M19 98L37 37L78 30L89 12H129L147 32L174 43L193 98L161 115L44 106ZM93 30L100 19H122L132 30Z',
  gorra: 'M4 98L34 73Q49 7 116 19Q168 21 164 72L198 89L152 106L91 105L43 116Z',
  auto: 'M6 94L8 53L56 44L78 20H143L161 46L184 52L197 94H183A21 21 0 0 1 141 94H59A21 21 0 0 1 17 94ZM66 44H106V26H82ZM114 44H151L140 26H114Z',
  lancha: 'M7 26L30 18L74 23L119 45L176 85L194 112L149 105L70 79L26 49ZM47 37L68 57L133 83L105 58Z',
  helice:
    'M12 21Q49 -7 92 37L162 4Q191 2 182 24L119 60L152 77L125 111L91 86L51 108L35 97L68 64L41 52L35 68L15 51L25 39Z',
  placa:
    'M58 10L91 12L101 3L112 12L145 10L163 39L150 79L128 110L101 125L72 110L48 78L39 40ZM101 25L94 46L71 46L89 59L82 82L101 68L121 82L114 59L132 46L109 46Z',
  moto: 'M4 92A27 27 0 1 1 57 100L80 86L42 51L18 39L66 35L90 50L121 39L141 16L134 9L150 10L139 39L161 68A28 28 0 1 1 134 97L134 86L105 110L55 104A27 27 0 0 1 4 92ZM14 95A17 17 0 1 0 48 95A17 17 0 1 0 14 95ZM144 95A18 18 0 1 0 180 95A18 18 0 1 0 144 95Z',
  avion:
    'M5 82L87 43L175 14L178 24L137 52L178 73L195 61L186 91L122 77L142 106L102 100L85 75L17 93Z',
  caballito:
    'M10 36A23 23 0 1 0 56 36A23 23 0 1 0 10 36ZM44 58L81 18L85 30L113 12L129 16L123 35L117 49L143 69L163 51L171 56L152 84A23 23 0 1 1 114 95L82 76L62 83Z',
  vaso: 'M54 125L69 100L60 85L49 73L32 56L37 49L59 63L55 37L63 40L74 57L85 38L91 40L88 67L110 50L125 55L138 28Q118 20 131 4L159 16Q154 34 142 29L133 54L144 65L127 62L104 87L92 125Z',
  pesas:
    'M49 128L65 79L43 65L34 39L22 41L15 21L33 15L37 24L53 18L51 7L69 4L74 27L57 32L53 27L45 33L60 49L80 40L75 24L84 9L106 8L116 24L112 45L139 56L151 84L170 82L171 69L187 70L189 100L172 102L171 94L147 99L148 111L134 112L127 92L120 128Z',
  bate: 'M43 125L43 76L30 59L37 41L54 37L45 23L51 9L72 5L88 22L79 30L76 38L109 66L121 63L171 7L184 15L128 73L117 89L84 76L103 125Z',
  balon:
    'M8 26L45 35L88 17L132 25L151 7L174 14L185 32L168 40L164 49L142 39L128 58L163 69L172 57L191 69L177 88L134 92L86 123H29L50 72L74 45L38 49L9 39Z',
  casco:
    'M70 122L35 89L27 59L8 48L20 34L60 16L107 8L142 28L167 65L165 76L125 58L135 90L178 84L180 98L123 115ZM102 56L112 94L123 95L116 61Z',
  torre:
    'M47 128V65L29 58V42L23 38L49 19H92V3H97V20H142L174 39L167 41V59L150 66V128ZM42 43V56L64 62V43ZM71 43V63H126V43ZM133 43V61L157 55V43Z',
  hombre:
    'M27 128L41 76L78 58L80 46L71 37L69 17L78 6L101 4L115 16L113 43L101 51L103 63L138 75L150 91L165 47L160 41L166 28L177 35L181 52L172 112L152 117L123 104L129 128Z',
  mujer:
    'M55 128Q35 101 59 73L69 54L63 24L74 5L94 3L107 14L101 40L98 49L130 53L165 93L135 128ZM122 73L113 109L128 124L149 94Z',
  telefono:
    'M42 128L37 79L48 62L78 52L67 37L64 19L81 3L104 5L120 22L105 42L107 52L138 74L140 104L156 94L149 80L173 71L180 90L174 93L179 113L157 126Z',
  magnate:
    'M24 128L30 80L67 59L77 47L71 26L75 10L91 2L110 6L118 20L117 39L103 59L128 70L124 53L155 29L163 33L144 54L156 72L180 68L167 104L134 111L116 100L116 128ZM74 61L94 73L87 85L111 99L93 79L104 65L89 70Z',
  guarda:
    'M33 127L44 80L28 66L23 44L42 24L62 22L84 7L118 7L128 16L145 9L163 15L181 53L154 76L148 128L126 128L123 78L91 69L68 81L64 128ZM112 21L107 47L134 50L143 35L132 21ZM50 42L43 56L69 58L77 38Z',
  piloto:
    'M54 128L45 89L67 51L67 28L73 17L79 5L98 4L112 14L116 38L108 47L135 59L160 94L148 121L114 108L124 128ZM123 78L129 97L144 99L137 83Z',
  arma: 'M20 72L38 34L58 37L57 15L78 9L97 33L108 29L111 12L130 4L148 27L179 22L179 32L156 41L143 56L154 99L144 111L120 83L113 92L83 74L59 85L44 117L22 120Z M106 45L127 44L128 58L104 65Z M7 17L41 5L45 15L10 27Z M155 72L185 63L190 81L160 90Z',
}
type Key = keyof typeof shapes
// Entrada, salida, silueta, paleta y desplazamiento lateral.
const timeline: [number, number, Key, number, number][] = [
  [17.74, 20.43, 'sun', 0, 0],
  [33.2, 37.6, 'vi', 1, 0],
  [56.85, 57.9, 'flamenco', 1, -1],
  [57.9, 58.85, 'bisonte', 1, 1],
  [105.28, 107.44, 'delfines', 2, -1],
  [107.44, 109.41, 'pantera', 1, 1],
  [109.41, 111.34, 'serpiente', 3, -1],
  [111.34, 113.34, 'caiman', 2, 1],
  [158.64, 160.72, 'pez', 0, -1],
  [160.72, 162.87, 'pelicano', 2, 1],
  [166.5, 168.41, 'ciervo', 0, -1],
  [168.41, 170.42, 'tiburon', 3, 1],
  [173.97, 175.48, 'lobo', 2, -1],
  [175.48, 176.92, 'arma', 3, 1],
  [176.92, 178.31, 'bolso', 1, -1],
  [178.31, 179.69, 'gorra', 0, 1],
  [227.35, 229.2, 'auto', 3, -1],
  [229.2, 231.16, 'lancha', 1, 1],
  [231.16, 233.13, 'helice', 3, -1],
  [233.13, 234.99, 'placa', 0, 1],
  [234.99, 236.93, 'moto', 2, -1],
  [236.93, 238.88, 'avion', 0, 1],
  [238.88, 240.82, 'caballito', 1, -1],
  [240.82, 242.75, 'vaso', 0, 1],
  [242.75, 244.7, 'pesas', 3, -1],
  [244.7, 246.65, 'bate', 0, 1],
  [246.65, 248.59, 'balon', 2, -1],
  [248.59, 250.54, 'casco', 1, 1],
  [250.54, 254.07, 'torre', 0, 0],
  [257.16, 259.93, 'hombre', 3, -1],
  [262.93, 265, 'mujer', 3, 1],
  [268.84, 270.93, 'magnate', 2, -1],
  [274.86, 277.93, 'guarda', 2, 1],
  [283.84, 286.94, 'telefono', 1, -1],
  [290.91, 293.89, 'piloto', 0, 1],
]
const inks = [
  ['#f97587', '#ffba64', '#fff3ac', '#d85575', '#6e3360', '#422956'],
  ['#7c58d5', '#fa7ebf', '#ffd6a2', '#cf58ad', '#873a95', '#442663'],
  ['#668dd0', '#75e1c8', '#fff7b0', '#3daba8', '#5063a2', '#2e335b'],
  ['#7867d1', '#8cc9f3', '#ffe6c3', '#bd99e5', '#6562bb', '#392c68'],
]
const surface = document.createElement('canvas')
surface.width = 320
surface.height = 160
const g = surface.getContext('2d')!
const masks = new Map<Key, Path2D>()
function block(x: number, y: number, w: number, h: number, color: string) {
  g.fillStyle = color
  g.fillRect(Math.round(x), Math.round(y), w, h)
}
function disc(x: number, y: number, r: number, color: string) {
  for (let i = -r; i <= r; i++) {
    const w = Math.round(Math.sqrt(r * r - i * i))
    block(x - w, y + i, 2 * w + 1, 1, color)
  }
}
function tropic(x: number, y: number, size: number, col: string) {
  for (let j = 0; j < size; j++) block(x + 5 * Math.sin((j / size) * 1.64), y - j, 3, 1, col)
  for (const d of [-1, 1])
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 25 - i * 2; j++)
        block(x + 5 + d * j, y - size + j * (j / 29 - 0.94 + i * 0.3), 2, 1 + (j % 4), col)
}
const wave = (x: number) => Math.sin(x * 0.12)
function texture(colors: string[], progress: number, pattern: boolean, idx: number) {
  const [top, base, light, mid, dark, deep] = colors
  for (let i = -10; i < 140; i += 3) {
    const p = i < 62 ? (i + 10) / 72 : (i - 62) / 78
    const a = i < 62 ? top : base,
      b = i < 62 ? base : mid
    const rgb = [1, 3, 5].map((k) =>
      Math.round(parseInt(a.slice(k, k + 2), 16) * (1 - p) + parseInt(b.slice(k, k + 2), 16) * p),
    )
    block(-5, i, 210, 3, 'rgb(' + rgb.join(',') + ')')
  }
  if (pattern) {
    for (let j = -2; j < 14; j++)
      for (let i = -2; i < 19; i++) {
        const x = i * 14 + 7 * (j % 2) + Math.floor(progress * 11),
          y = j * 12
        for (let k = 0; k < 6; k++) {
          const w =
            idx % 3 === 0
              ? k
              : idx % 3 === 1
                ? Math.floor(Math.sqrt(36 - k * k))
                : Math.floor(5 * Math.sin(k * 0.69))
          block(x - w, y + k, 1, 2, light + 'bb')
          block(x + w, y + k, 1, 2, dark + '99')
          block(x + w, y + 12 - k, 1, 2, light + 'aa')
          block(x - w, y + 12 - k, 1, 2, dark + 'aa')
        }
        block(x, y + 6, 2, 2, light)
        if (idx % 2 === 0) block(x - 1, y + 3, 3, 2, dark + '93')
      }
    return
  }
  const shift = progress * 13
  const sx = idx % 2 ? 78 : 120
  disc(sx, 54, 33, light)
  for (let i = 0; i < 7; i++) block(sx - 35, 58 + i * 4, 70, 1 + (i >> 2), base)
  for (let i = 0; i < 23; i++) {
    const x = ((i * 73 + Math.floor(shift)) % 220) - 20,
      y = 9 + ((i * 19) % 48)
    block(x, y, 5 + (i % 24), 1, light + '91')
  }
  // Alternar el paisaje de cada recorte para que el motivo interior
  // también cuente la transición entre la costa, la ciudad y la cárcel.
  if ([8, 11, 19, 26, 31].includes(idx)) {
    // Océano, velas y reflejos.
    for (let i = 0; i < 8; i++) {
      const y = 68 + i * 8
      for (let x = 0; x < 202; x += 2) {
        const w = 3 * wave(x + i * 16 + shift * 2)
        block(x, y + w, 2, 9, i % 2 ? mid : dark)
        if ((x + i * 9) % 26 < 12) block(x, y + w, 2, 1, light)
      }
    }
    const x = 95 + shift
    for (let h = 0; h < 49; h++) {
      block(x - h * 0.68, 33 + h, Math.floor(h * 0.68), 1, deep)
      block(x + 3, 40 + h * 0.86, Math.floor(h * 0.4), 1, light)
    }
    for (let i = 0; i < 9; i++) block(x - 47 + 2 * i, 84 + i, 94 - 4 * i, 1, deep)
    for (let i = 0; i < 6; i++) {
      block(47 + i * 16, 36 + 7 * wave(i * 22), 5, 1, deep)
      block(52 + i * 16, 35 + 7 * wave(i * 22), 5, 1, deep)
    }
    return
  }
  if ([9, 12, 13, 18, 21, 24, 28].includes(idx)) {
    // Manglar con hojas a contraluz.
    for (let j = 0; j < 7; j++) {
      const x = 14 + j * 28 - shift
      tropic(x, 125, 62 + ((j * 13) % 52), j % 2 ? dark : mid)
    }
    for (let j = 0; j < 22; j++) {
      const x = j * 10 - 3
      for (let k = 0; k < 30; k++) {
        const w = Math.round(Math.sin(k / 9.6) * 4)
        block(x - w + Math.sin(j) * k * 0.72, 123 - k + ((j * 13) % 21), 2 * w + 1, 2, deep)
      }
    }
    return
  }
  if ([10, 16, 22, 25, 30].includes(idx)) {
    // Cimas y carretera al atardecer.
    for (let y = 0; y < 3; y++)
      for (let x = -5; x < 205; x++) {
        const h = 16 + y * 15 + Math.sin((x + shift) * 0.075) * 8 + Math.cos(x * 0.047 + y) * 12
        block(x, h + 42, 1, 82, [mid, dark, deep][y])
      }
    for (let i = 0; i < 53; i++) {
      const x = 95 + 17 * Math.sin(i * 0.128 + progress)
      block(x - i * 0.74, 78 + i, Math.floor(i * 1.49) + 2, 1, base)
      if (i % 12 < 6) block(x, 78 + i, 2, 1, light)
    }
    for (let i = 0; i < 3; i++) {
      const x = 34 + 14 * i
      block(x, 43 + i * 11, 2, 85, deep)
      block(x - 9, 48 + i * 11, 19, 3, deep)
    }
    return
  }
  for (let i = -1; i < 23; i++) {
    const h = 9 + (((i + 26) * 37 + idx * 23) % 33),
      x = i * 10 - shift / 2
    block(x, 90 - h, 9, h, mid)
    block(x + 1, 87 - h, 5, 3, mid)
    for (let j = 4; j < h; j += 4) block(x + 1, 90 - h + j, 5, 1, light + 'cc')
  }
  block(0, 89, 200, 2, deep)
  for (let i = 0; i < 125; i++) {
    const x = (i * 47 + shift) % 200,
      y = 92 + ((i * 37) % 40)
    block(x, y, 2 + (i % 8), 1, Math.abs(sx - x) < 24 ? light : dark + '9b')
  }
  for (let i = 0; i < 3; i++)
    tropic([48, 131, 166][i] - shift, 112, 48 + ((idx * 41 + i * 17) % 49), i === 0 ? deep : dark)
  for (let x = 0; x < 200; x += 2) block(x, 117 + Math.sin(x * 0.04) * 7, 2, 30, deep)
  // Trama de impresión de dos píxeles.
  for (let y = 0; y < 132; y += 4)
    for (let x = y % 8; x < 200; x += 8) block(x, y, 1, 1, light + '80')
}
export function lamina(c: CanvasRenderingContext2D, t: number) {
  const i = timeline.findIndex(([a, b]) => t >= a && t < b)
  if (i < 0) return false
  const [a, b, key, n, d] = timeline[i],
    p = (t - a) / (b - a)
  const colors = inks[n]
  if (!masks.has(key)) masks.set(key, new Path2D(shapes[key]))
  const path = masks.get(key)!
  const back = g.createLinearGradient(0, 0, 320, 150)
  back.addColorStop(0, '#232039')
  back.addColorStop(0.6, '#423b62')
  back.addColorStop(1, '#302945')
  g.fillStyle = back
  g.fillRect(0, 0, 320, 160)
  const x = 160 + d * (35 - 21 * p),
    z = 1.07 + 0.12 * p
  for (let j = 0; j < 122; j++) {
    const xx = (j * 107 + Math.floor(9 * p)) % 320,
      yy = (j * 91) % 160
    block(xx, yy, 1, 1, colors[2] + (j % 3 ? '30' : '68'))
  }
  g.save()
  g.translate(Math.round(x), 80)
  g.scale(z, z)
  g.translate(-100, -64)
  g.lineJoin = 'round'
  g.strokeStyle = '#160f32'
  g.lineWidth = 4
  g.stroke(path)
  g.strokeStyle = colors[2]
  g.lineWidth = 1.45
  g.stroke(path)
  g.clip(path, 'evenodd')
  texture(colors, p, i >= 2 && i <= 7, i)
  if (key === 'vi' && p < 0.43) block(-5, -10, 220, 150, 'rgba(45,38,72,' + (1 - p / 0.43) + ')')
  if (key === 'torre' && p > 0.57)
    block(0, 0, 200, 130, 'rgba(16,12,32,' + Math.min(1, (p - 0.57) * 4) + ')')
  g.restore()
  // Pequeños destellos al cambiar de lámina.
  for (const [dx, dy] of [
    [-108, 38],
    [109, -42],
    [88, 60],
  ]) {
    const h = Math.round(3 + 2 * Math.sin(p * 7 + dy))
    block(x + dx - h, 80 + dy, 2 * h + 1, 1, colors[2])
    block(x + dx, 80 + dy - h, 1, 2 * h + 1, colors[2])
  }
  c.imageSmoothingEnabled = false
  const small = t < 158.64 || (t >= 179.69 && t < 227.35)
  c.drawImage(surface, 0, small ? 14 : 20, 640, small ? 286 : 320)
  return true
}

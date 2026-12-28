// Contorno cerrado en una mesa de 200 × 128 y líneas de detalle independientes.
// Los huecos quedan transparentes incluso con el paisaje de fondo en movimiento.
const shapes = {
  sun: 'M44 64a56 56 0 1 0 112 0a56 56 0 1 0-112 0',
  vi: 'M18 12H51L80 75L109 12H183V116H151V28L104 116H57Z',
  flamenco:
    'M16 77Q27 49 52 38Q81 24 111 46L126 58Q143 63 133 43C119 18 135 3 152 6Q173 7 172 21L181 28L175 45L168 31L158 23Q149 15 143 23C136 34 164 57 143 72Q134 79 103 80L100 116L119 119L121 122H91L97 79L83 77L60 98L91 105L90 109L50 101L50 97L74 76Q53 63 16 77Z',
  bisonte:
    'M13 73L19 56L31 41Q11 40 13 19Q25 36 44 26Q59 9 84 9Q111 11 122 29L151 37Q181 41 183 64L186 88L179 85L173 68L167 85L170 116L156 116L144 87L109 91L105 116H89L84 93L74 102L67 92L55 106L50 94L40 100L37 84L20 85Z',
  delfines:
    'M22 39Q46 24 71 21Q78 12 92 7L90 19C103 15 135 19 149 32L165 34Q167 40 149 41Q141 49 116 43L126 55Q114 55 103 43Q75 28 37 42L30 53L29 43L12 41L8 29Z M44 78C68 56 114 56 143 67Q162 68 172 81L193 87Q193 93 169 91Q153 99 128 92L140 109Q121 108 108 92Q83 79 51 87L44 107L38 90Q19 92 7 78L31 79L42 65Z',
  pantera:
    'M189 118L146 118L108 83L91 79L73 100L62 105L43 101L36 90L52 93L60 78L53 62L44 61L39 75L34 63L27 62L15 51L13 43L36 36L45 24L63 17L85 16L111 10Q124 15 121 32L144 41L165 63L181 72L174 74L190 102Z',
  serpiente:
    'M16 37C-1 4 89 6 76 36C69 52 31 53 40 69C49 85 100 33 130 39C157 42 149 66 142 77L152 85L166 83L184 99L187 111L177 116L153 109L143 97L126 91C100 80 136 58 119 58C102 58 45 119 19 88C-5 58 54 37 55 28C57 18 12 20 16 37Z',
  caiman:
    'M37 120L49 101L55 78L65 72L66 62L78 61Q94 36 138 9L150 9L151 16L144 23L143 30L137 28L136 37L130 34L130 43L123 40L121 51L115 49L112 59L106 57L102 67L95 68L92 78L88 88L103 81L104 75L109 78L115 68L119 71L126 59L129 63L135 53L139 56L147 45L151 48L159 39L164 45Q161 65 135 89L110 119Z',
  pez: 'M7 49Q25 51 40 60L61 48Q71 25 64 13Q88 18 105 43L125 46L190 13L139 52L158 54L147 60L123 66L92 80L105 102L75 82L48 75L38 71Q22 89 7 93Q19 71 17 64Z',
  pelicano:
    'M19 72L76 34Q79 13 103 9Q124 8 126 26Q126 42 110 56Q100 69 133 74Q160 78 177 97L190 105L167 105Q147 120 110 117Q70 116 65 95Q60 82 81 64Q57 74 19 72Z',
  ciervo:
    'M49 119L67 98L101 83L109 69L98 61L68 65L58 56L63 48L84 44L99 31L79 31L51 21L34 13L29 4L38 7L49 13L46 4L53 6L61 18L73 22L69 8L75 10L84 25L98 25L93 8L100 9L109 28L116 29L128 17L132 4L137 6L135 18L144 14L151 5L154 11L148 21L125 34Q147 24 160 30Q152 46 134 46Q151 75 151 119Z',
  tiburon:
    'M12 79Q16 64 62 48L87 41Q100 19 120 9L113 40Q145 47 161 53L189 22L181 59L190 86L159 66L141 70L149 79L128 74L103 83L120 108Q95 104 77 85L44 85L29 80L45 77L19 80Z',
  lobo: 'M67 119L83 85L66 94L69 83L40 82L24 66L20 55L45 50L55 38L77 31L73 8L94 19L102 26L123 11L120 38L149 52L140 54L165 77L152 75L176 109L161 104L165 119L96 119L85 88L67 93L90 97L85 119Z',
  arma: 'M18 37L134 23L138 17L148 16L150 24L162 26L163 39L148 47L178 92L175 101L148 107L116 63L111 61Q90 86 72 68L65 54L22 59Z M74 54L88 53L87 59L94 63L92 52L111 49Q84 81 74 54Z M23 79L64 87L62 98L21 90Z M65 102L79 105L78 111L63 109Z',
  bolso:
    'M11 101L14 69L22 48L46 43L62 22Q66 17 81 16L117 16Q130 16 139 29L149 42L175 47L186 66L189 101L176 111L30 111Z M60 41L137 41L125 27L114 24L77 25L70 27Z',
  gorra:
    'M15 91L32 77Q35 37 73 26L82 19L95 19L100 24Q137 23 151 74L184 91Q193 99 174 100L137 96L97 104L40 97Z',
  auto: 'M6 87L9 67L23 61L61 54L88 32L100 29L133 30L165 53L190 57L194 83L183 91L173 91A18 18 0 0 1 137 91H67A18 18 0 0 1 31 91Z M74 54L94 36H111V54Z M117 36L132 37L154 54H117Z M39 91A10 10 0 1 0 59 91A10 10 0 1 0 39 91 M145 91A10 10 0 1 0 165 91A10 10 0 1 0 145 91',
  lancha:
    'M11 64L43 63L53 42L87 42L77 20H89L113 42L126 62L190 52Q171 86 137 102L32 103L24 91L17 103H8V70Z M96 43L118 61H53L60 48Z',
  helice:
    'M96 49L101 14Q124 0 147 9L149 17L122 32L111 49L124 56L172 64Q178 88 160 109L149 106L142 84L120 73L106 79L77 118Q56 115 46 91L50 83L73 88L91 73L82 62L32 55Q24 36 38 13L48 13L62 34L84 48Z M94 63a10 10 0 1 0 20 0a10 10 0 1 0-20 0',
  placa:
    'M42 27Q63 27 66 12Q87 19 100 6Q114 19 134 12Q141 29 158 27L155 63Q151 99 100 121Q49 99 45 63Z M100 33L107 52H128L112 65L118 86L100 74L82 86L88 65L72 52H93Z',
  moto: 'M15 40L61 46L74 58L84 40Q101 32 121 45L136 26L131 17L146 17L159 38L154 51L141 51L149 65A27 27 0 1 1 137 76L125 58L113 95L64 95A27 27 0 1 1 52 70L63 63L29 54Z M23 91A15 15 0 1 0 53 91A15 15 0 1 0 23 91 M137 91A15 15 0 1 0 167 91A15 15 0 1 0 137 91',
  avion:
    'M8 65Q9 55 32 53L74 51L114 10L133 9L110 51L162 58L181 37L190 37L181 64L190 91L181 91L162 70L110 77L133 119L114 118L74 77L32 76Q9 75 8 65Z',
  caballito:
    'M11 37A24 24 0 1 1 58 45L76 58L83 47L78 38L65 31L67 24L81 28L89 22L96 27L93 35L112 39L119 32L109 29L107 19Q106 6 122 5Q138 5 139 19L134 31L142 40L143 60L155 78L175 87L170 93L152 87A24 24 0 1 1 111 101L91 85L68 86L63 79L69 70L43 59A24 24 0 0 1 11 37Z M21 37a14 14 0 1 0 28 0a14 14 0 1 0-28 0 M121 99a14 14 0 1 0 28 0a14 14 0 1 0-28 0',
  vaso: 'M42 27H139L136 21A17 17 0 1 1 159 38L156 49L153 33L107 74V107L136 115V119H66V115L95 107L95 74L73 55L62 33L72 42Z',
  pesas:
    'M53 120L55 85L43 81L31 66L20 62L12 44L22 40L30 34L21 29L27 11L42 13L43 25L63 32L70 27L77 33L72 50L58 49L55 41L45 38L49 58L66 51L83 47L87 42Q79 14 104 12Q126 12 120 38L114 44L119 51L135 54Q152 67 149 90L161 92L164 80L177 81L179 108L163 111L159 101L141 102L139 112L128 113L125 89L137 86L136 76L121 78L117 120Z',
  bate: 'M45 119L49 88L30 68Q23 58 40 52L60 42Q52 18 68 14Q85 8 95 21L105 27L91 27L92 34L85 41L78 42L80 48L99 67L113 65L163 10Q169 5 175 11L179 17L123 75L127 82L116 88L103 81L85 83L84 118Z M47 63L54 69L64 55Z',
  balon:
    'M20 80L37 56L69 40L85 39Q78 19 95 12Q116 10 119 26L119 40L110 45L112 50L131 58L146 43Q173 26 186 55Q184 81 156 80L145 68L130 86L116 80L100 94L94 118H29L49 90L63 74L58 62L45 67L37 88L30 94Z',
  casco:
    'M31 75Q17 33 56 18Q105 -1 138 35L178 45L179 52L145 53L143 69L167 72L172 94L156 108L97 121L56 112Z M96 55L135 53L135 72L149 78L155 91L126 88L110 74L94 75Z',
  torre:
    'M32 54L31 45L88 20L94 20V7H100V19H108L165 44V54H152V74L163 78V86L132 94V120H68V95L37 86V78L48 74V54Z M56 55V73H80V55Z M87 55V73H113V55Z M120 55V73H144V55Z',
  hombre:
    'M25 118L30 91Q32 78 46 74L74 65L78 55L73 42L68 38L67 29L70 28Q65 5 89 6Q115 5 114 29L117 33L115 43L110 44L107 58L103 62L108 69L123 74L142 95L153 65L148 49L151 42L150 30Q140 16 156 10Q175 8 172 26L167 34L169 39L175 44L175 57L169 67L165 106L155 115L136 114L117 101L118 118Z',
  mujer:
    'M53 121Q43 99 52 84L67 65L72 56L64 54L61 41L56 39L63 30Q66 13 86 12Q117 7 117 36Q137 42 130 65L146 78L162 100L145 120L115 120L109 100L103 81L86 105L85 121Z M119 73L128 102L139 108L148 99L136 83Z',
  magnate:
    'M27 118L29 85Q32 72 59 68L72 60L73 51L65 48L60 37L55 32L59 24Q55 7 80 7Q106 2 114 22L109 32L111 43L104 51L103 62L129 71L138 80L146 72L143 64L153 57L151 40L157 33L170 35L175 43L172 57L166 59L166 71L171 77L165 91L149 108L137 110L118 96L117 118Z',
  guarda:
    'M23 119L34 74Q33 59 55 54L72 51L76 46L70 37L63 34L64 24L68 23L70 16L62 14L65 9L100 8L113 13L113 19L105 22L106 31L110 34L104 36L100 46L94 47L96 52L121 58L139 75L144 64L137 52L140 41L146 42L147 32L162 34L168 49L166 61L160 66L160 89L151 105L138 109L118 96L120 119Z',
  telefono:
    'M36 119L39 83Q44 70 66 67L79 57L76 48L68 44L61 28L64 17L74 12Q88 1 105 9Q124 16 120 29L126 37L118 39L117 45L111 48L109 54L101 55L104 65L118 70L129 90L132 72L123 52L119 35L127 23L137 24L136 38L141 43L144 60L151 97L144 111L120 116L111 104L112 119Z',
  piloto:
    'M23 119L33 83Q37 70 67 65L76 55L73 48L63 43L61 32L55 30Q47 31 41 25L60 20Q70 4 95 9L112 15L119 27L116 39L120 47L109 50L102 59L105 68L128 75L151 93L158 80L149 71L156 58L168 60L180 70L175 96L164 114L139 115L120 107L118 119Z',
}
type Key = keyof typeof shapes
// Separar las uniones del dibujo de los huecos de la máscara.
const details: Partial<Record<Key, string>> = {
  vi: 'M59 104L23 17M117 17H175V108',
  flamenco: 'M152 15h2 M165 23L175 23 M41 61Q71 33 112 64Q83 60 70 69M98 79L103 73',
  bisonte: 'M29 41Q51 44 60 18M29 51L37 52M21 68L24 67M64 29Q54 48 69 72L76 57L85 66M119 31L128 52',
  delfines: 'M127 31h1M148 82h2 M52 77Q84 68 111 78M96 33L107 38',
  pantera:
    'M42 39L56 34L51 40Z M99 22Q111 14 112 29M15 44L25 45L19 50Z M53 62Q86 62 84 79M73 51L84 44M37 49L42 48M41 54L46 53',
  serpiente: 'M151 88L157 101L171 109M166 94L170 98M132 64L143 68M40 34L47 42',
  caiman: 'M73 72L84 68L80 74Z M139 17L142 15 M73 79L63 95M90 95L121 87L145 66',
  pez: 'M118 52h2 M104 48Q97 56 107 62M89 57L62 63L75 54M78 32L88 44',
  pelicano: 'M87 31h2M78 36L97 45L62 63L29 70M104 86Q120 80 163 100Q120 112 104 86',
  ciervo: 'M88 47L93 48M64 55L66 55M116 43L126 58L121 82M130 37L143 32',
  tiburon: 'M39 68h2M58 58L56 70M65 57L63 69M72 56L70 68M77 85L97 80',
  lobo: 'M54 51L66 48L61 53Z M22 57L33 58L26 66M41 77L62 74L84 62L74 81M103 38L115 23L113 35M103 66L118 67L114 78L136 91',
  arma: 'M21 51L152 35M103 29L98 39M111 28L106 38M119 27L114 37M126 47L143 45L169 92L151 97Z M32 41L83 35',
  bolso: 'M29 49L32 105M155 45L162 105M45 74H143V104H46Z M57 44V79M133 44V79M89 87H101',
  gorra: 'M32 78Q99 53 151 75M88 26Q117 40 110 69M87 26Q64 34 53 69M48 83Q125 71 163 94',
  auto: 'M10 72L45 68L188 67M74 57L75 82L126 82L128 56M104 60H113M174 62H188',
  lancha: 'M17 72L179 62L153 82L33 95M64 80H92M99 77H112M117 75H130',
  helice: 'M94 48L126 21M124 63L159 85M94 83L71 103M76 49L43 28',
  placa: 'M51 34Q66 34 71 23L100 15L128 23Q133 34 149 34Q145 93 100 111Q54 93 51 34Z',
  moto: 'M39 91L90 85L124 47L151 91M56 58L80 66L93 90M77 56H104L94 72L80 73ZM138 26L149 39',
  avion: 'M35 56L31 64L35 72 M92 56L119 50M92 73L119 79M151 62H177',
  caballito:
    'M36 36L84 66L136 101M87 45L114 53L123 41M109 19L123 20L115 27M132 65L98 58L86 67L108 83',
  vaso: 'M79 44H133L101 70ZM142 30Q148 12 165 22',
  pesas: 'M89 44L100 52L114 45M63 56Q70 78 99 76L109 52M60 92L109 98M37 31L51 36M87 26L94 27',
  bate: 'M55 50L86 71L110 72M62 26L91 24M67 38L78 43M108 69L117 78',
  balon: 'M152 47Q169 50 174 75M150 69L178 46 M166 52L173 60M62 52L105 62L135 76M90 29H113',
  casco: 'M34 56L132 43L144 49M55 70a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M103 83L127 99L165 95',
  torre: 'M33 46H163M46 80H155M76 96H124M88 117V101H103V117M52 53V75M148 52V75',
  hombre:
    'M77 55Q98 74 107 52M73 30L109 29L105 39L95 38L92 32L86 39L77 37ZM65 72L90 94L114 74M150 65L166 69M150 30L167 34M151 44L168 43M150 21L169 25M86 46L97 47',
  mujer:
    'M64 31L72 29M66 46L74 44M85 22Q73 44 92 56L88 80M102 37Q124 52 111 67M58 78L83 85L103 70M76 54L84 55',
  magnate:
    'M61 25L103 23L99 33L88 34L82 27L76 34L65 34ZM72 49L87 53L101 45M60 68L91 108L103 62M78 69L92 78L100 66M154 49L170 48',
  guarda:
    'M70 23L102 20M80 28L105 26L99 34L88 34ZM71 53L88 72L100 56M55 81H76V97H56ZM100 79L112 80L106 91ZM143 62L158 57',
  telefono:
    'M77 49L93 60L104 56M87 26Q99 23 101 37L105 46M108 28L118 30M110 42L116 42M126 28L134 50M125 65L141 59M65 70L84 92L103 65',
  piloto:
    'M60 27L110 21M68 31L95 29L92 39L74 40ZM74 49L85 61L97 61M64 69L87 89L103 67M153 81L171 87',
}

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
const lines = new Map<Key, Path2D>()
const paint = document.createElement('canvas')
paint.width = 200
paint.height = 128
const brush = paint.getContext('2d')!
function block(x: number, y: number, w: number, h: number, color: string) {
  brush.fillStyle = color
  brush.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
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
    const shift = progress * 9
    for (let j = -1; j < 10; j++)
      for (let i = -2; i < 13; i++) {
        const x = i * 20 + (j % 2) * 10 + shift,
          y = j * 17
        for (let k = 0; k < 8; k++) {
          const h = idx % 2 ? Math.round(Math.sqrt(64 - k * k)) : 8 - k
          block(x - h, y + k, 1, 2, light + '75')
          block(x + h, y + k, 1, 2, light + '75')
          block(x - h, y + k + 4, 1, 2, dark + '60')
          block(x + h, y + k + 4, 1, 2, dark + '60')
        }
        block(x - 1, y + 11, 3, 2, light + '89')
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

  if (!lines.has(key)) lines.set(key, new Path2D(details[key] ?? ''))
  const strokes = lines.get(key)!
  const small = t < 158.64 || (t >= 179.69 && t < 227.35)
  // Márgenes comunes. El formato de las láminas se conserva bajo ambas bandas.
  const sweep = p * p * (3 - 2 * p)
  const x = 160 + d * (12 - 11 * sweep),
    z = 1.072 + 0.066 * sweep
  const back = g.createRadialGradient(x, 75, 18, 160, 80, 195)
  back.addColorStop(0, ['#553450', '#472953', '#253956', '#332e58'][n])
  back.addColorStop(1, '#0d0d23')
  g.fillStyle = back
  g.fillRect(0, 0, 320, 160)
  g.fillStyle = colors[2] + '66'
  for (let j = 0; j < 91; j++) g.fillRect((j * 107 + Math.floor(6 * p)) % 320, (j * 91) % 160, 1, 1)
  g.save()
  g.translate(Math.round(x), 80)
  g.scale(z * (small ? 0.9 : 1), z)
  g.translate(-100, -64)
  g.lineJoin = 'round'
  g.lineCap = 'round'
  g.save()
  g.translate(0, 2)
  g.lineWidth = 5
  g.strokeStyle = '#0b0a22'
  g.stroke(path)
  g.restore()
  g.lineWidth = 2.55
  g.strokeStyle = colors[2]
  g.stroke(path)
  g.save()
  g.clip(path, 'evenodd')
  brush.globalAlpha = 1
  texture(colors, p, i >= 2 && i <= 7, i)
  g.imageSmoothingEnabled = false
  g.drawImage(paint, 0, 0)
  g.fillStyle = colors[1] + '2a'
  g.fillRect(0, 0, 200, 128)
  g.translate(0, 1)
  g.strokeStyle = colors[2] + 'a8'
  g.lineWidth = 2
  g.stroke(strokes)
  g.translate(0, -1)
  g.strokeStyle = '#191333ed'
  g.lineWidth = 1.95
  g.stroke(strokes)
  g.restore()
  g.restore()
  for (const [dx, dy] of [
    [-122, 27],
    [116, -38],
    [112, 46],
    [-112, -49],
  ]) {
    const k = Math.round(2 + Math.sin(p * 6 + dy))
    g.fillStyle = colors[2]
    g.fillRect(Math.round(x) + dx - k, 80 + dy, k * 2 + 1, 1)
    g.fillRect(Math.round(x) + dx, 80 + dy - k, 1, k * 2 + 1)
  }
  c.imageSmoothingEnabled = false
  c.drawImage(surface, 0, small ? 14 : 20, 640, small ? 286 : 320)
  return true
}

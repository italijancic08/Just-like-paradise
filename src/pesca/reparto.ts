import { box as b, poly as p, actor } from '../arte'
import { type C, local, rnd, ink, ice, gold } from './taller'
export type Role = 'Jason' | 'Cal' | 'Donnie' | 'Brian' | 'Lucía' | 'Kingfisher' | 'Vecina'
export type Pose =
  | 'quieto'
  | 'habla'
  | 'anda'
  | 'apunta'
  | 'llama'
  | 'mira'
  | 'cara'
  | 'pilota'
  | 'bolso'
  | 'bebe'
  | 'paga'
  | 'arma'
  | 'saluda'
  | 'sueño'
function stroke(x: number, y: number, u: number, v: number, w: number, color: string) {
  const n = Math.max(1, Math.ceil(Math.hypot(x - u, y - v)))
  for (let i = 0; i <= n; i++)
    b(x + ((u - x) * i) / n - w / 2, y + ((v - y) * i) / n - w / 2, w, w, color)
}
// Unidades de píxel. El pivote está en la suela, incluso al inclinar la cabeza.
export function person(
  c: C,
  who: Role,
  x: number,
  feet: number,
  z: number,
  dir: number,
  t: number,
  pose: Pose = 'quieto',
  speaking = false,
  variant = '',
) {
  if (['Brian', 'Kingfisher'].includes(who)) {
    const brian = who === 'Brian',
      thin = variant === 'pañuelo'
    const key = brian ? (variant === 'sol' ? 'brianSun' : 'brian') : thin ? 'skipper' : 'hunter'
    const action =
      pose === 'anda'
        ? 'walk'
        : pose === 'apunta' || pose === 'arma'
          ? brian
            ? 'point'
            : 'aim'
          : pose === 'habla' || speaking
            ? 'talk'
            : 'idle'
    local(c, x, feet, z)
    c.scale(brian ? 1.12 : thin ? 0.94 : 1.28, 1)
    actor(key, 0, 0, action, dir > 0 ? 3 : 1, t * (action === 'walk' ? 8 : 5), 1)
    c.restore()
    return
  }
  if (['Jason', 'Lucía'].includes(who)) {
    const girl = who === 'Lucía',
      phone = pose === 'llama'
    const action =
      pose === 'anda'
        ? 'walk'
        : phone && !girl
          ? 'phone'
          : phone
            ? 'idle'
            : pose === 'bebe'
              ? 'drink'
              : pose === 'habla' || speaking
                ? 'talk'
                : pose === 'apunta' || pose === 'saluda'
                  ? 'point'
                  : pose === 'pilota'
                    ? 'drive'
                    : pose === 'arma' || pose === 'mira' || pose === 'paga'
                      ? 'use'
                      : 'idle'
    const atlas = girl ? 'hamLucia' : phone ? 'jh' : 'p0_0'
    actor(atlas, x, feet, action, dir > 0 ? 3 : 1, t * (pose === 'anda' ? 8 : 5), z * 1.06)
    local(c, x, feet, z)
    c.scale(dir, 1)
    if (pose === 'mira') {
      stroke(-7, -50, 6, -44, 8, '#d27f58')
      stroke(6, -44, 17, -63, 7, '#f3ae76')
      b(10, -70, 21, 11, ink)
      b(26, -73, 8, 16, '#304a57')
      b(32, -71, 3, 11, '#7faeaf')
      b(14, -65, 7, 7, '#eeac75')
    }
    if (phone && girl) {
      stroke(-8, -49, -12, -38, 8, '#bf4b29')
      stroke(-12, -39, 2, -60, 7, '#f3ac74')
      b(0, -71, 6, 17, ink)
      b(0, -69, 2, 12, '#468894')
      b(-3, -62, 7, 5, '#ffc88d')
    }
    if (pose === 'arma') {
      b(12, -48, 21, 6, ink)
      b(28, -47, 5, 2, '#889296')
    }
    if (pose === 'paga') b(16, -49, 14, 7, '#83c38a')
    if (variant === 'gafas') {
      b(1, -67, 15, 5, ink)
      b(5, -66, 6, 1, '#7ecace')
    }
    c.restore()
    return
  }
  local(c, x, feet, z)
  c.scale(
    dir * (who === 'Cal' ? 1.09 : who === 'Kingfisher' ? (variant === 'pañuelo' ? 0.84 : 1.31) : 1),
    1,
  )
  const don = who === 'Donnie',
    cal = who === 'Cal',
    j = who === 'Jason',
    brian = who === 'Brian',
    girl = who === 'Lucía' || who === 'Vecina',
    rough = who === 'Kingfisher',
    morning = variant === 'sol',
    tank = variant === 'casa',
    run = pose === 'anda'
  const skin = don
      ? '#dd925c'
      : cal
        ? '#ce8454'
        : who === 'Vecina'
          ? '#9a573c'
          : girl
            ? '#e79c6a'
            : brian
              ? '#f1ac74'
              : '#e4a06e',
    shade = don ? '#a85747' : cal ? '#884439' : who === 'Vecina' ? '#613636' : '#ac614d',
    lit = cal ? '#f3ae69' : '#ffd495'
  const hair = don ? '#352131' : brian ? '#786050' : cal ? '#3d2530' : girl ? '#422639' : '#57312c',
    hi = don ? '#6b3e36' : brian ? '#b99575' : '#8b553e'
  const cloth = girl
      ? '#ed773b'
      : don
        ? '#aa74bf'
        : cal
          ? '#763d54'
          : brian
            ? morning
              ? '#fff1d6'
              : '#438371'
            : rough
              ? variant === 'pañuelo'
                ? '#427879'
                : '#942f40'
              : morning
                ? skin
                : '#ecf0de',
    dark = girl
      ? '#b54536'
      : don
        ? '#73477e'
        : cal
          ? '#472b46'
          : brian
            ? morning
              ? '#b5b197'
              : '#225561'
            : rough
              ? '#55293d'
              : morning
                ? shade
                : '#82a4ae'
  const pants = girl
    ? '#ba4b30'
    : don
      ? '#40909e'
      : brian
        ? morning
          ? '#352539'
          : '#caa169'
        : morning || tank
          ? '#75704c'
          : '#494963'
  const step = run ? Math.sin(t * 10) : 0,
    breath = Math.round(Math.sin(t * 2.9) * 0.6 + Math.abs(step) * 1.65)
  for (const s of [-1, 1]) {
    const u = 6 * s + step * 6 * s,
      v = -4 - (run ? Math.max(0, step * s) * 3 : 0)
    stroke(6 * s, -30, u, v, 10, ink)
    stroke(6 * s, -29, u, v, 8, girl || rough ? pants : skin)
    stroke(6 * s, -30, u - 1, v, 4, girl ? cloth : shade)
    stroke(5 * s, -31, u * 0.8, -19, 12, ink)
    stroke(5 * s, -31, u * 0.8, -19, 10, pants)
    b(u - 5, v - 2, 14, 6, ink)
    b(u - 4, v, 11, 2, girl ? '#ea8442' : '#6b7380')
    b(u - 4, v + 2, 12, 1, ice)
  }
  c.translate(0, breath)
  b(-12, -36, 24, 8, ink)
  b(-11, -36, 22, 6, pants)
  b(-13, -54, 26, 22, ink)
  b(-10, -57, 20, 26, ink)
  b(-12, -52, 24, 18, dark)
  b(-9, -56, 18, 20, cloth)
  b(-6, -50, 18, 14, cloth)
  b(-4, -60, 11, 11, shade)
  b(0, -56, 7, 6, skin)
  b(-3, -50, 10, 2, lit)
  if (cal || brian) {
    if (cal) b(1, -49, 7, 15, ice)
    else {
      b(2, -48, 2, 14, dark)
      for (let i = 0; i < 3; i++) b(2, -46 + 5 * i, 1, 1, ice)
    }
    for (let i = 0; i < 10; i++) {
      const u = i < 6 ? -10 + ((i * 5) % 8) : 9,
        v = -52 + ((i * 7) % 16)
      b(u, v, 3, 2, cal ? ['#ef9e72', gold, '#89bd8a'][i % 3] : morning ? '#79998b' : '#81b18e')
      b(u + 1, v - 1, 1, 4, cal ? ice : dark)
    }
  }
  if (don || morning || cal) {
    b(-3, -49, 2, 4, gold)
    b(-1, -45, 6, 1, gold)
    b(5, -49, 1, 4, gold)
    b(1, -44, 2, 3, '#fde58e')
  }
  if (j && !morning && !tank) {
    b(7, -47, 4, 4, '#75919b')
    b(8, -46, 2, 2, '#a8c7bf')
  }
  function arm(s: number) {
    const near = s < 0,
      reach = near && (pose === 'apunta' || pose === 'saluda' || pose === 'paga'),
      phone = near && pose === 'llama',
      both = pose === 'mira' || pose === 'cara' || pose === 'arma' || pose === 'pilota',
      drink = near && pose === 'bebe',
      gesture = near && pose === 'habla'
    const ex = phone ? -15 : both || reach ? 7 + s * 7 : s * 13 - step * s * 4,
      ey = both || phone || reach ? -45 : -39
    const ux = reach
        ? 27
        : pose === 'cara'
          ? 8 + s * 3
          : both
            ? 18 + s * 2
            : phone
              ? -7
              : drink
                ? 11
                : gesture
                  ? 12
                  : s * 12 - step * s * 9,
      uy = phone
        ? -63
        : drink
          ? -61
          : both
            ? pose === 'mira' || pose === 'cara'
              ? -64
              : pose === 'arma'
                ? -48
                : -45
            : reach
              ? pose === 'saluda'
                ? -62
                : -48
              : gesture
                ? -41 + Math.sin(t * 5) * 3
                : -29
    stroke(s * 10, -50, ex, ey, 10, ink)
    stroke(ex, ey, ux, uy, 9, ink)
    const sleeves = j && !morning && !tank
    stroke(s * 10, -50, ex, ey, 8, sleeves ? cloth : shade)
    stroke(ex, ey, ux, uy, 7, sleeves ? dark : skin)
    stroke(ex + 1, ey - 1, ux, uy - 1, 4, sleeves ? cloth : lit)
    if (!don && !morning && !tank) {
      stroke(s * 10, -50, ex * 0.6 + s * 4, -45, 9, near ? dark : cloth)
      b(s * 10 - 3, -51, 6, 5, cloth)
      if (cal) b(s * 10, -48, 3, 3, gold)
    }
    if (near && don) {
      b(-14, -52, 6, 6, '#653649')
      b(-13, -51, 4, 4, shade)
      b(-12, -49, 2, 3, '#422944')
      b(-11, -47, 2, 3, '#653649')
    }
    if (phone) {
      b(-11, -71, 7, 16, ink)
      b(-10, -69, 1, 12, '#607f94')
    }
    if (drink) {
      b(10, -65, 10, 13, ink)
      b(11, -64, 8, 11, '#62adbb')
      b(11, -60, 8, 4, ice)
      b(13, -68, 5, 4, '#fff9d1')
    }
    if (near && pose === 'bolso') {
      b(ux - 13, uy + 1, 26, 17, ink)
      b(ux - 12, uy + 2, 24, 14, '#b14034')
      b(ux - 10, uy + 3, 20, 5, '#df6340')
      b(ux - 7, uy + 2, 3, 14, '#dba971')
      b(ux + 6, uy + 2, 3, 14, '#dba971')
    }
    if (near && pose === 'arma') {
      b(11, -55, 23, 6, ink)
      b(13, -55, 19, 2, '#80929e')
      b(16, -50, 5, 7, ink)
    }
    if (near && pose === 'paga') {
      b(22, -51, 17, 8, ink)
      b(23, -50, 15, 6, '#6ea46d')
      b(29, -50, 3, 6, ice)
    }
    if (near && pose === 'mira') {
      b(9, -70, 20, 9, ink)
      b(22, -72, 8, 13, ink)
      b(25, -70, 3, 8, '#326d7a')
    }
    b(ux - 3, uy - 3, 7, 7, shade)
    b(ux - 2, uy - 3, 6, 5, skin)
    b(ux - 1, uy - 3, 4, 2, lit)
    if (reach) b(ux + 2, uy - 3, 6, 2, lit)
  }
  if (cal || (rough && variant !== 'pañuelo')) {
    b(7, -47, 9, 14, ink)
    b(9, -46, 6, 12, cloth)
    b(9, -37, 6, 3, dark)
    if (cal) b(12, -43, 3, 3, gold)
  }
  arm(1)
  c.save()
  c.translate(0, -56)
  local(
    c,
    0,
    speaking ? Math.round(0.65 * Math.sin(t * 6)) : 0,
    1,
    pose === 'sueño' ? 0.16 : 0.018 * Math.sin(t * 2),
  )
  c.translate(0, 56)
  if (girl) {
    b(-18, -74, 12, 17, ink)
    b(-16, -72, 9, 15, hair)
    b(-17, -60, 6, 9, hair)
    b(-14, -68, 5, 3, gold)
  }
  b(-12, -75, 26, 17, ink)
  b(-9, -79, 20, 24, ink)
  b(-6, -76, 18, 23, ink)
  b(-9, -73, 21, 16, shade)
  b(-5, -71, 17, 14, skin)
  b(0, -61, 11, 6, skin)
  b(9, -66, 5, 4, shade)
  b(10, -65, 4, 2, lit)
  b(-12, -73, 8, 13, hair)
  b(-9, -66, 5, 6, skin)
  b(-8, -65, 3, 3, shade)
  if (!girl) {
    if (j || brian) {
      b(-4, -61, 5, 6, hair)
      b(-1, -58, 13, 4, hair)
      b(1, -56, 9, 2, hi)
    }
    b(1, -61, 11, 3, hair)
    b(0, -60, 3, 4, hair)
    b(10, -60, 3, 4, hair)
    if (don || cal) b(4, -55, 5, 2, hair)
  }
  b(4, -58, 6, 1, girl ? '#9a3a42' : ink)
  if (speaking && Math.sin(t * 18) > 0.02) {
    b(4, -58, 6, 3, ink)
    b(5, -58, 4, 1, ice)
  }
  const shades = cal || (brian && morning) || rough || variant === 'gafas'
  for (const u of [0, 9]) {
    b(u - 1, -70, 5, 2, hair)
    if (shades) {
      b(u - 2, -68, 8, 6, ink)
      b(u - 1, -67, 6, 3, '#694440')
      b(u - 1, -67, 4, 1, gold)
      b(-6, -68, 18, 1, ink)
    } else if ((t + (j ? 2 : 0)) % 3.6 > 0.13) {
      b(u, -67, 4, 3, ice)
      b(u + 2, -67, 2, 3, ink)
      b(u, -68, 4, 1, ink)
    } else b(u, -66, 4, 1, hair)
  }
  b(-12, -76, 25, 5, hair)
  b(-9, -79, 20, 6, hair)
  if (don || cal || brian || girl) {
    for (let i = 0; i < 15; i++) {
      const u = Math.floor(rnd(i) * 23) - 13,
        v = -75 - Math.round(6 * rnd(i + 36))
      b(u - 1, v - 1, 7, 7, ink)
      b(u, v, 6, 6, hair)
      b(u, v, 4, 1, hi)
    }
    if (don) {
      b(-14, -73, 6, 9, hair)
      b(-14, -65, 3, 7, hair)
      b(-9, -79, 2, 3, hi)
      b(3, -74, 3, 4, hair)
    }
  }
  if (variant === 'pañuelo') {
    b(-14, -77, 27, 6, '#bd3637')
    b(-18, -74, 6, 10, '#e4513d')
    b(-10, -76, 7, 1, '#ffa95e')
  }
  if (j || cal) {
    b(-13, -80, 27, 9, ink)
    b(-10, -83, 20, 4, ink)
    b(-21, -76, 20, 5, ink)
    b(-12, -79, 25, 7, cal ? '#d99137' : '#313c52')
    b(-9, -82, 18, 5, cal ? gold : '#54637a')
    b(-20, -75, 15, 3, cal ? gold : '#8c9ca3')
    b(2, -75, 8, 3, hair)
    b(-10, -79, 5, 6, cal ? '#ffe386' : '#ece0bf')
  }
  if (don && variant === 'herido') {
    b(-6, -70, 4, 6, '#963839')
    b(-5, -65, 2, 6, '#bf3b33')
    b(8, -62, 7, 3, ice)
    b(7, -61, 3, 4, '#fff9e6')
    b(12, -59, 2, 4, '#ae282a')
    for (let i = 0; i < 21; i++) b(-5 + rnd(i) * 18, -62 + rnd(38 + i) * 6, 1, 1, ice)
  }
  if (rough && variant !== 'pañuelo') {
    b(-11, -62, 25, 8, '#3b292e')
    b(2, -61, 10, 2, '#b4735a')
    b(-7, -68, 22, 4, ink)
  }
  c.restore()
  c.restore()
  if (don && variant === 'herido') {
    for (let i = 0; i < 23; i++)
      b(-8 + rnd(i) * 17, -54 + rnd(i + 32) * 13, 2, 2, i % 6 ? ice : '#902939')
  }
  arm(-1)
  c.restore()
}

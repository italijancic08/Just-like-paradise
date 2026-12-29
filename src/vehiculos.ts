import { actor, box as b, poly as p, glow, label } from './arte'
type C = CanvasRenderingContext2D
const ink = '#100f23',
  rim = '#bac7dd',
  warm = '#fff2bd',
  ruby = '#fa5874',
  red = '#b93256',
  wine = '#64213f'
const { cos, sin, round, max, min } = Math
export const ease = (n: number) => {
  const u = max(0, min(1, n))
  return u * u * (3 - 2 * u)
}
function beacon(x: number, y: number, t: number) {
  b(x - 43, y - 5, 86, 10, ink)
  for (const s of [-1, 1]) {
    const k = s === 1 ? '#489bff' : '#ff365c',
      on = sin(t * 15) * s > 0
    b(x + s * 21 - 18, y - 3, 36, 6, on ? k : '#52476c')
    if (on) {
      b(x + s * 21 - 14, y - 2, 27, 2, '#ffffff')
      glow(x + s * 21, y, 86, k + 'de')
    }
  }
}
function disc(x: number, y: number, r: number, color: string) {
  for (let j = -r; j <= r; j += 2) {
    const w = round(Math.sqrt(r * r - j * j))
    b(x - w, y + j, 2 * w + 1, 2, color)
  }
}
// El modelo lateral se usa tanto en el muelle como durante la marcha.
// Las dos carrocerías comparten distancia entre ejes y radios de las ruedas.
function wheel(x: number, distance: number, police: boolean) {
  const y = -26,
    metal = police ? '#707994' : '#dfaeb3'
  disc(x, y, 29, ink)
  disc(x, y, 25, '#282337')
  disc(x, y, 21, '#100e20')
  disc(x, y, 18, metal)
  disc(x, y, 15, '#2e293e')
  disc(x, y, 13, ink)
  const count = police ? 8 : 5
  for (let i = 0; i < count; i++) {
    const a = (i * 2 * Math.PI) / count - distance / 26
    const point = (r: number, angle: number) => [x + r * cos(angle), y + r * sin(angle)]
    p(
      metal,
      ...point(4, a - 0.43),
      ...point(17, a - 0.12),
      ...point(17, a + 0.14),
      ...point(5, a + 0.37),
    )
  }
  disc(x, y, 6, '#514964')
  disc(x, y, 3, rim)
  b(x - 10, y - 16, 18, 2, '#fff2cf')
}
export const trunkAngle = (lift: number) => -0.92 * lift
export function lateral(
  c: C,
  x: number,
  y: number,
  z: number,
  police: boolean,
  t: number,
  distance = 0,
  trunk = 0,
) {
  c.save()
  c.translate(round(x), round(y))
  c.scale(z, z)
  const base = police ? '#343951' : '#be3555',
    light = police ? '#889abd' : '#f66f75',
    shade = police ? '#191d32' : '#712446'
  const deck = police ? 78 : 54
  b(-159, -6, 315, 9, '#100f23bc')
  // Cristales y marco. Los ocupantes comparten la ventanilla delantera.
  p(ink, -112, -62, -55, -108, -37, -115, deck - 13, -115, deck + 7, -108, 123, -70, 127, -54)
  p(base, -108, -61, -50, -106, -36, -111, deck - 14, -111, deck + 5, -105, 118, -69)
  p(ink, -94, -65, -46, -104, deck - 8, -104, deck + 3, -101, 109, -69)
  p('#435376', -84, -68, -42, -100, deck - 9, -100, deck + 2, -97, 100, -72)
  p('#252039', -76, -68, -41, -95, deck - 9, -95, 92, -71)
  if (distance !== 0) {
    c.save()
    c.beginPath()
    c.rect(-55, -100, 84, 36)
    c.clip()
    actor(police ? 'copMate' : 'jc', 4, -45, 'idle', 1, t * 2, 0.67)
    actor(police ? 'cop' : 'lc', -22, -47, 'idle', 1, t * 2, 0.67)
    c.restore()
  }
  p('#8dd6ec41', -84, -68, -43, -100, -28, -100, -56, -68)
  p('#9a9cd446', 43, -100, 65, -100, 45, -70, 23, -70)
  p(ink, 22, -105, 31, -105, 17, -66, 8, -66)
  p(light, -81, -84, -49, -108, -32, -114, deck - 10, -114, deck, -110, -37, -110, -51, -104)
  // Capó, guardabarros y paragolpes.
  p(
    ink,
    -177,
    -22,
    -178,
    -47,
    -166,
    -61,
    -137,
    -65,
    -98,
    -68,
    105,
    -76,
    167,
    -73,
    174,
    -61,
    178,
    -28,
    153,
    -19,
    -155,
    -15,
  )
  p(
    base,
    -173,
    -26,
    -173,
    -46,
    -162,
    -58,
    -139,
    -62,
    -82,
    -65,
    109,
    -73,
    163,
    -70,
    170,
    -60,
    173,
    -30,
    147,
    -22,
    -155,
    -20,
  )
  p(shade, -173, -35, -108, -42, 79, -48, 171, -53, 173, -31, 138, -23, -158, -19)
  p(light, -166, -56, -130, -63, 115, -73, 162, -71, 73, -66, -78, -60)
  b(-76, -21, 154, 5, ink)
  p(ink, -73, -61, -70, -21, 52, -21, police ? 81 : 64, -66)
  p(police ? '#dedcd7' : base, -71, -59, -68, -25, 50, -25, police ? 77 : 61, -64)
  p(police ? '#9eabc2' : shade, -69, -35, 54, -41, 50, -24, -69, -24)
  p('#fdb98991', -76, -57, 74, -63, 74, -61, -76, -55)
  p(ink, -74, -68, -63, -75, -49, -75, -45, -67, -56, -61, -72, -61)
  b(-66, -73, 17, 3, light)
  b(33, -57, 19, 5, ink)
  b(34, -57, 15, 2, rim)
  b(-70, -28, 126, 2, light)
  if (police) {
    p('#485472', 5, -61, 8, -61, 2, -27, -1, -27)
    b(-65, -35, 122, 3, '#c69858')
    b(-17, -110, 60, 6, ink)
    beacon(12, -119, t)
    b(-181, -54, 6, 38, ink)
    b(-181, -49, 3, 29, '#737791')
    label('POLICE', -5, -39, 20, '#172039', true, 'Title')
    b(27, -57, 13, 4, ink)
    b(-19, -55, 13, 3, ink)
  } else {
    if (trunk > 0) {
      p(ink, 114, -73, 166, -70, 171, -64, 120, -66)
      b(125, -71, 23, 2, '#f5af73')
    }
    c.save()
    c.translate(112, -73)
    c.rotate(trunkAngle(trunk))
    if (trunk > 0) {
      b(0, -5, 59, 8, ink)
      b(0, -6, 57, 3, base)
      b(1, -6, 54, 1, light)
      b(52, 1, 4, 6, ink)
    }
    b(27, -8, 8, 9, ink)
    b(7, -10, 50, 5, ink)
    b(6, -12, 53, 3, light)
    c.restore()
    for (let j = 0; j < 3; j++)
      p(ink, 64 + j * 7, -57, 69 + j * 7, -57, 65 + j * 7, -46, 60 + j * 7, -46)
  }
  // Aletas siguiendo el arco del neumático, con un brillo en el borde superior.
  for (const u of [-110, 109]) {
    for (let i = -32; i <= 32; i++) {
      const h = round(Math.sqrt(32 * 32 - i * i))
      b(u + i, -26 - h, 1, h + 6, ink)
      b(u + i, -28 - h, 1, 2, i < 13 ? light : shade)
    }
    wheel(u, distance, police)
  }
  p(ink, -175, -51, -146, -54, -152, -40, -175, -40)
  p(warm, -173, -49, -150, -51, -155, -44, -173, -43)
  b(-178, -35, 31, 6, ink)
  b(-176, -35, 21, 2, rim)
  b(-169, -27, 10, 4, '#ff995a')
  b(142, -64, 31, 14, ink)
  b(146, -62, 25, 8, '#ed2749')
  b(147, -62, 22, 2, '#ffce82')
  b(148, -38, 29, 5, ink)
  b(148, -38, 27, 2, rim)
  b(144, -21, 15, 4, '#a59aad')
  if (distance !== 0) p('#fff3c422', -174, -48, -357, -40, -357, -1, -174, -43)
  glow(-171, -48, 51, '#ffdf919c')
  glow(164, -60, 39, '#fd21467a')
  c.restore()
}
// La escala de los actores es uniforme. La anchura de la cabina fija los asientos,
// las bisagras y el recorrido de cada puerta.
export function front(c: C, x: number, y: number, z: number, t: number, police = false) {
  c.save()
  c.translate(round(x), round(y))
  c.scale(z, z)
  const base = police ? '#3a4560' : red,
    light = police ? '#b2c4dc' : ruby,
    shade = police ? '#24283e' : wine
  const lamps = police || t > 104.52
  b(-133, -7, 266, 11, '#0e0b1fbf')
  p(ink, -124, -76, -94, -155, -79, -164, -53, -168, 53, -168, 79, -164, 94, -155, 124, -76)
  p('#272139', -106, -84, -83, -151, 83, -151, 106, -84)
  for (const s of [-1, 1]) {
    const elapsed = t - 101.75 - (s === 1 ? 0 : 0.25)
    const swing = ease((elapsed - 0.13) / 0.58) - ease((elapsed - 1.96) / 0.52)
    const sit = ease((elapsed - 0.67) / 1.28)
    const step = ease(elapsed / 0.69)
    b(s * 49 - 31, -131, 62, 58, '#56344f')
    b(s * 49 - 27, -127, 54, 58, '#30243a')
    b(s * 100 - 17, -51, 34, 50, ink)
    for (let j = 0; j < 3; j++) b(s * 100 - 10 + 9 * j, -19, 3, 17, '#272237')
    if (police) {
      // Mantener ambos rostros dentro de los montantes, detrás de las luces del vidrio.
      c.save()
      c.beginPath()
      c.rect(-83, -151, 166, 63)
      c.clip()
      actor(s === 1 ? 'cop' : 'copMate', s * 48, -46, 'idle', 0, t * 3 + s + 1, 1.28)
      c.restore()
    } else {
      const f = 7 * ease((elapsed - 0.54) / 1.36)
      const key = s === 1 ? 'lc' : 'jc',
        dir = s === 1 ? 1 : 3
      const px = s * (197 - 46 * step - 102 * sit)
      actor(
        f > 0 ? (s === 1 ? 'seatL' : 'seatJ') : key,
        px,
        -6 - 50 * sit,
        f > 0 ? 'enter' : elapsed > 0 ? 'walk' : 'idle',
        sit > 0.72 ? 0 : dir,
        f > 0 ? f : t * 9,
        2.13 - 0.71 * sit,
      )
    }
    c.save()
    c.scale(s, 1)
    const edge = 113 + 109 * swing
    if (swing > 0.04) {
      p(ink, 99, -90, 109, -140, edge - 8, -145, edge - 8, -140, 114, -135, 105, -90)
      p(
        ink,
        edge - 13,
        -143,
        edge - 8,
        -145,
        edge,
        -90,
        edge,
        -22,
        105,
        -21,
        105,
        -92,
        edge - 6,
        -93,
      )
      p('#87bed541', 105, -93, 114, -135, edge - 13, -140, edge - 6, -94)
      if (swing > 0.56)
        p('#ffdec12a', edge - 49, -135, edge - 27, -136, edge - 49, -97, edge - 69, -97)
      p(base, 107, -89, edge - 4, -90, edge - 4, -27, 107, -26)
      p(shade, 107, -50, edge - 4, -63, edge - 4, -27, 107, -26)
      b(109, -89, edge - 113, 3, light)
      b(108, -34, edge - 112, 4, ink)
      if (swing > 0.32) {
        b(edge - 32, -79, 21, 6, ink)
        b(edge - 30, -79, 17, 3, rim)
      }
    }
    p(ink, 81, -159, 92, -156, 121, -88, 100, -88)
    p(base, 79, -160, 91, -156, 118, -90, 108, -90)
    p(light, 86, -159, 92, -154, 116, -94, 112, -94)
    b(105, -98, 29, 8, ink)
    b(117, -109, 25, 16, ink)
    b(118, -107, 22, 9, base)
    b(119, -107, 19, 3, light)
    c.restore()
  }
  p(base, -92, -155, -78, -163, -55, -166, 55, -166, 78, -163, 92, -155)
  b(-63, -166, 126, 3, light)
  if (police || t > 103.22) {
    for (let j = 0; j < 32; j++) {
      const a = Math.PI + (j * Math.PI) / 31
      b(48 + 22 * cos(a), -86 + 20 * sin(a), 4, 5, ink)
    }
    if (police || t > 103.64)
      for (const d of [-1, 1]) {
        b(48 + 20 * d, -102, 7, 9, '#c66043')
        b(48 + 20 * d, -102, 7, 5, '#e49357')
      }
  }
  p('#789ddb30', -103, -93, -80, -153, 80, -153, 103, -93)
  p('#edeeff26', -56, -153, -30, -153, -63, -94, -90, -94)
  b(-4, -155, 8, 8, ink)
  b(-18, -149, 36, 7, ink)
  if (police) beacon(0, -173, t)
  p(
    ink,
    -115,
    -16,
    -125,
    -23,
    -128,
    -70,
    -114,
    -94,
    -88,
    -97,
    88,
    -97,
    114,
    -94,
    128,
    -70,
    125,
    -23,
    115,
    -16,
  )
  p(base, -124, -62, -123, -73, -111, -91, -76, -94, 76, -94, 111, -91, 123, -73, 124, -62)
  p(shade, -122, -72, -101, -90, -67, -90, -55, -72, 55, -72, 67, -90, 101, -90, 122, -72)
  b(-121, -72, 242, 6, light)
  b(-118, -68, 236, 3, base)
  p(shade, -122, -40, 122, -40, 119, -23, 87, -19, -87, -19, -119, -23)
  b(-121, -39, 242, 4, base)
  for (const s of [-1, 1]) {
    c.save()
    c.scale(s, 1)
    p(light, 38, -74, 58, -92, 68, -92, 56, -74)
    b(55, -63, 66, 22, shade)
    for (const k of [57, 89]) {
      b(k, -62, 29, 19, '#9d93a7')
      b(k + 2, -60, 25, 15, lamps ? warm : '#48465b')
      b(k + 4, -60, 20, 3, lamps ? '#ffffff' : '#ad8d95')
      if (lamps) glow(k + 14, -53, 62, '#fff0a3b8')
    }
    b(88, -33, 27, 6, '#fa8f3e')
    b(92, -33, 18, 2, warm)
    b(44, -25, 70, 3, rim)
    c.restore()
  }
  for (let j = 0; j < 4; j++) b(-50, -60 + j * 5, 100, 2, '#48526b')
  b(-9, -56, 18, 7, rim)
  b(-6, -54, 12, 4, base)
  b(-26, -38, 52, 21, ink)
  b(-23, -36, 46, 16, '#efe6cb')
  label(police ? 'VCPD' : 'LEONIDA', 0, -24, 10, ink, true)
  if (police)
    for (const d of [-1, 1]) {
      b(d * 49 - 6, -67, 12, 52, ink)
      b(d * 49 - 4, -65, 4, 46, rim)
    }
  c.restore()
}
function rear(c: C, x: number, y: number, z: number, t: number, paint: string, police = false) {
  c.save()
  c.translate(round(x), round(y))
  c.scale(z, z)
  const trim = police ? '#c5d3db' : '#ff8280'
  p('#110e25b3', -72, -8, 72, -8, 90, 6, -90, 6)
  for (const d of [-1, 1]) {
    b(d * 54 - 11, -34, 22, 34, ink)
    for (let k = -8; k < 9; k += 5) b(d * 54 + k, -16, 2, 14, '#30283a')
    p('#ff4e681b', d * 39, -14, d * 61, -14, d * 77, 58, d * 44, 58)
  }
  p(
    ink,
    -62,
    -10,
    -71,
    -17,
    -72,
    -46,
    -62,
    -57,
    -50,
    -83,
    -40,
    -91,
    40,
    -91,
    50,
    -83,
    62,
    -57,
    72,
    -46,
    71,
    -17,
    62,
    -10,
  )
  p(
    paint,
    -65,
    -16,
    -69,
    -43,
    -60,
    -55,
    -47,
    -82,
    -37,
    -88,
    37,
    -88,
    47,
    -82,
    60,
    -55,
    69,
    -43,
    65,
    -16,
  )
  p(ink, -55, -54, -43, -82, 43, -82, 55, -54)
  p('#494867', -50, -57, -40, -80, 40, -80, 50, -57)
  for (let i = 0; i < 5; i++) b(-39 - i * 2, -78 + i * 4, 78 + i * 4, 1, '#837595')
  for (const d of [-1, 1]) {
    b(d * 25 - 9, -70, 18, 14, '#232039')
    b(d * 63 - 8, -61, 15, 8, ink)
    b(d * 63 - 7, -60, 13, 3, paint)
  }
  p('#9bd1ed45', -43, -58, -26, -79, -14, -79, -30, -58)
  b(-36, -89, 72, 2, trim)
  b(-65, -48, 130, 3, trim)
  b(-67, -42, 134, 18, ink)
  b(-66, -18, 132, 6, '#2e2944')
  if (!police) {
    b(-59, -55, 118, 4, ink)
    b(-58, -55, 116, 1, trim)
    b(-50, -53, 6, 6, ink)
    b(44, -53, 6, 6, ink)
  } else {
    beacon(0, -95, t)
    b(-56, -53, 112, 9, '#c4cbcd')
    label('POLICE', 0, -45, 9, ink, true, 'Title')
  }
  for (const d of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const u = d * (29 + 13 * k)
      b(u - 6, -40, 12, 13, '#91173a')
      b(u - 5, -39, 10, 8, '#ff3049')
      b(u - 5, -39, 10, 3, '#ffb895')
    }
    glow(47 * d, -34, 27, '#ff324887')
    b(d * 43 - 7, -16, 14, 8, rim)
    b(d * 43 - 5, -15, 10, 5, ink)
  }
  b(-16, -33, 32, 15, '#392d43')
  b(-14, -32, 28, 12, warm)
  label(police ? 'VCPD' : 'LEONIDA', 0, -23, 6, ink, true)
  b(-6, -40, 12, 3, rim)
  c.restore()
}
export function bridge(c: C, t: number) {
  const second = t > 270,
    elapsed = t - (second ? 279.64 : 255.04)
  const vx = second ? 348 : 294,
    vy = 146
  const colors = second
    ? ['#170f32', '#34255b', '#925579', '#ed916d']
    : ['#101834', '#233465', '#615488', '#fb9780']
  // Horizonte y luces sobre la bahía.
  for (let y = 0; y < vy; y += 3) {
    const n = (y * 2.99) / vy,
      i = Math.floor(n)
    b(0, y, 640, 3, colors[i])
    c.globalAlpha = n - i
    b(0, y, 640, 3, colors[i + 1])
    c.globalAlpha = 1
  }
  for (let i = 0; i < 100; i++) b((i * 113) % 641, (i * 71) % 111, 1 + (i % 2), 1, '#fffce08c')
  b(0, vy, 640, 214, '#3c426b')
  for (let i = 0; i < 78; i++) {
    const x = i * 9 - 26 + elapsed * 2,
      h = ((i * 31) % 23) + 6 + Math.floor((0.5 + 0.5 * cos(i * 0.42)) ** 3 * 39)
    b(x, vy - h, 13, h, i % 3 ? '#262446' : '#44365a')
    b(x + 3, vy - h - 4, 6, 5, '#262446')
    const k = [warm, '#ff7897', '#86edff'][i % 3]
    if (i % 6 === 0) b(x, vy - h, 11, 2, k)
    for (let j = 4; j < h; j += 5) {
      if ((j + i) % 3) b(x + 2, vy - h + j, 3, 2, k + 'ac')
      if ((j * i) % 5) b(x + 7, vy - h + j, 2, 2, k + '91')
      b(x + 4 * sin(j + t * 3), vy + j, 5 + (j % 6), 1, k + '51')
    }
  }
  for (const s of [-1, 1]) {
    const side = (a: number, y1: number, d: number, y2: number, w: number, k: string) =>
      p(
        k,
        vx + s * a,
        vy + y1,
        vx + s * d,
        vy + y2,
        vx + s * (d + w),
        vy + y2,
        vx + s * (a + 1),
        vy + y1,
      )
    side(0, 0, 525, 218, 103, '#15172b')
    // Dos pilonos, tirantes y balizas.
    for (const start of [12, 4.3]) {
      const q = 1 / (start - elapsed * 1.05)
      const x = vx + s * 543 * q
      if (q <= 0 || q > 1.2) continue
      b(x - 34 * q, vy - 507 * q, 68 * q, 750 * q, '#1b1934')
      b(x - 17 * q, vy - 493 * q, 24 * q, 699 * q, '#494568')
      b(x - 23 * q, vy - 498 * q, 6 * q, 701 * q, second ? '#f39692' : '#86dbef')
      b(x - 9 * q, vy - 518 * q, 18 * q, 12 * q, ruby)
      glow(x, vy - 510 * q, 36 * q, '#ff3766ab')
      for (let j = -5; j <= 7; j++) {
        const u = 1 / (1 / q + j * 0.47)
        if (u < 0 || u > 2) continue
        p(
          '#a6b6e49d',
          x,
          vy - 455 * q,
          x + 2,
          vy - 455 * q,
          vx + s * 511 * u + 2,
          vy + 158 * u,
          vx + s * 511 * u,
          vy + 158 * u,
        )
      }
    }
  }
  p('#26253f', vx, vy, 920, 360, -275, 360)
  for (const s of [-1, 1]) {
    const stripe = (a: number, d: number, k: string) =>
      p(k, vx, vy, vx + s * d, 360, vx + s * a, 360)
    stripe(478, 550, '#353551')
    stripe(450, 459, '#ffbc76')
    stripe(100, 123, '#2b2b46')
    stripe(285, 313, '#2d2b46')
    // Cada objeto recorre la misma proyección en profundidad.
    const phase = (elapsed * 2.3) % 1
    for (let i = 32; i >= 1; i--) {
      const z = 1 / (i - phase),
        u = 1 / (i + 0.48 - phase)
      if (z > 1.9) continue
      p(
        '#eac8ad',
        vx + s * 150 * z,
        vy + 214 * z,
        vx + s * 162 * z,
        vy + 214 * z,
        vx + s * 162 * u,
        vy + 214 * u,
        vx + s * 150 * u,
        vy + 214 * u,
      )
      const x = vx + s * 503 * z
      b(x - 11 * z, vy + 100 * z, 22 * z, 102 * z, '#13172f')
      b(x - 8 * z, vy + 123 * z, 16 * z, 12 * z, '#ffa85a')
      if ((i + Math.floor(elapsed * 2.3)) % 2 === 0) {
        b(x - 6 * z, vy - 263 * z, 12 * z, 371 * z, ink)
        b(x, vy - 263 * z, 3 * z, 365 * z, '#89758d')
        p(
          ink,
          x,
          vy - 263 * z,
          x - s * 80 * z,
          vy - 292 * z,
          x - s * 80 * z,
          vy - 277 * z,
          x,
          vy - 249 * z,
        )
        const a = x - s * 87 * z
        b(a - 33 * z, vy - 285 * z, 66 * z, 11 * z, warm)
        glow(a, vy - 281 * z, 118 * z, '#ffa445be')
        p(
          '#ffb65d16',
          a - 26 * z,
          vy - 272 * z,
          a + 26 * z,
          vy - 272 * z,
          a + 138 * z,
          vy + 186 * z,
          a - 138 * z,
          vy + 186 * z,
        )
      }
    }
    for (const [h, w, k] of [
      [95, 19, '#14162b'],
      [95, 4, '#ed967c'],
      [157, 21, '#11162c'],
      [157, 4, '#bfa5bb'],
    ] as const)
      p(k, vx, vy, vx + s * 670, vy + h * 1.33, vx + s * 670, vy + (h + w) * 1.33)
  }
  for (const [lane, q, col] of [
    [-1, 0.13, '#558fae'],
    [1, 0.22, '#ed9c5c'],
    [-1, 0.32, '#897795'],
  ] as const) {
    const u = q / (1 - elapsed * q * 0.32)
    rear(c, vx + lane * 310 * u, vy + 213 * u, u, t, col)
  }
  if (second) rear(c, vx - 49 + elapsed * 16, 221, 0.46, t, red)
  rear(
    c,
    second ? 437 - elapsed * 36 : 263 + elapsed * 29,
    298 + 2 * sin(elapsed * 7),
    second ? 1.25 : 1.17,
    t,
    second ? '#35425e' : red,
    second,
  )
}

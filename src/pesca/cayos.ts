import { actor, box as b, glow, label, poly as p } from '../arte'
import { palm } from '../costa'
import { type C, line, disc, ice, ink, gold, pink, mint, limit, local, rnd, truck } from './taller'

// Las distancias se comparten entre perspectiva, radar y audio.
export const roadScale = 1.55
const stops = {
  mandy: [[0, 'Depósito de Brian'], [3, 'Key Lento'], [8, 'Canal Norte'], [12, 'Barrio del Faro']],
  hamlet: [[0,'Los Cayos'], [6,'Manglar Sur'], [11,'Viaducto'], [21,'Bosque costero'],
    [26,'Hamlet Sur'], [33,'Old Hamlet'], [40,'Distrito industrial'], [46,'Depósito H.P.D.']],
  fuga: [[0,'Depósito H.P.D.'], [4,'Old Hamlet'], [11,'Riverside'], [16,'Distrito industrial']],
  pintura: [[0,'Distrito industrial'], [5,'Hamlet Sur'], [10,'Pay ’n’ Spray']],
  almacen: [[0,'Hamlet Sur'], [5,'Bosque costero'], [8,'Viaducto'], [15,'Key Lento'],
    [20,'Marina de Brian'], [23,'Depósito de Brian']],
  taller: [
    [0, 'Barrio del Faro'],
    [4, 'Manglar Sur'],
    [8, 'Viaducto'],
    [12, 'Key Lento'],
    [17, 'Coastal Auto Care'],
  ],
  boutique: [
    [0, 'Chuck’s Tackle & Shot'],
    [5, 'Key Lento'],
    [11, 'Bahía Coral'],
    [19, 'Moonstone'],
  ],
  deposito: [
    [0, 'Moonstone'],
    [4, 'Bahía Coral'],
    [8, 'Canal Norte'],
    [13, 'Key Lento'],
    [16, 'Depósito de Brian'],
  ],
  moto: [
    [0, 'Barrio del Faro'],
    [4, 'Manglar Sur'],
    [10, 'Viaducto'],
    [20, 'Isla Mangle'],
    [26, 'Key Lento'],
    [32, 'Chuck’s Tackle & Shot'],
  ],
  cal: [
    [0, 'Marina de Brian'],
    [6, 'Bahía Coral'],
    [14, 'Manglar Sur'],
    [21, 'Puente del Cayo'],
    [32, 'Los Cayos'],
    [44, 'Bosque costero'],
    [53, 'Casa de Cal'],
  ],
  casa: [
    [0, 'Los Cayos'],
    [8, 'Manglar Sur'],
    [15, 'Viaducto'],
    [31, 'Isla Mangle'],
    [39, 'Canal Norte'],
    [46, 'Key Lento'],
    [55, 'Barrio del Faro'],
  ],
} as const
export function zone(mode: string, distance: number) {
  const d = distance / roadScale
  const route = stops[mode as keyof typeof stops] ?? stops.casa
  let name: string = route[0][1]
  for (const [start, place] of route) if (d >= start) name = place
  const bridge = ['Puente del Cayo', 'Viaducto', 'Canal Norte'].includes(name)
  const woods = ['Manglar Sur', 'Bosque costero', 'Isla Mangle'].includes(name)
  const suburb = ['Casa de Cal', 'Barrio del Faro'].includes(name)
  const marina = name === 'Marina de Brian'
  const street = !bridge && !woods && !marina
  const downtown = ['Key Lento', 'Bahía Coral', 'Los Cayos', 'Moonstone'].includes(name)
  const hamlet = ['Hamlet Sur','Old Hamlet','Distrito industrial','Depósito H.P.D.','Riverside','Pay ’n’ Spray'].includes(name)
  return { name, bridge, woods, suburb, marina, street, downtown, hamlet }
}
// Semiancho en píxeles en el plano del jugador. La transición también desplaza
// vehículos, bordillos y señales, que se proyectan desde las mismas coordenadas.
const section = (mode: string, d: number) => {
  const area = zone(mode, d)
  if (area.hamlet && mode !== 'fuga' && area.name !== 'Hamlet Sur') return 159
  if (area.suburb || area.name === 'Depósito de Brian') return 134
  if (area.woods || area.name === 'Canal Norte' || area.name === 'Moonstone' || area.name.startsWith('Chuck')) return 159
  return 241
}
export function roadWidth(mode: string, d: number) {
  const a = section(mode, d - 1.6), z = section(mode, d + 1.6)
  if (a === z) return a
  const change = stops[mode as keyof typeof stops]?.find(([n]) =>
    n * roadScale > d - 1.6 && n * roadScale <= d + 1.6)
  if (!change) return section(mode, d)
  const u = limit(0.5 + (d - change[0] * roadScale) / 3.2)
  return a + (z - a) * u * u * (3 - 2 * u)
}
export function trafficLane(mode: string, d: number, outside: boolean) {
  const width = roadWidth(mode, d)
  const split = limit((width - 159) / 82)
  return (width * 0.5 + (outside ? 1 : -1) * 0.25 * width * split) / 185
}
const junction = (d: number) => Math.abs(d - 1 - 5 * Math.round((d - 1) / 5))
const colors = ['#ad4254', '#c99445', '#448e94', '#76628d', '#94a6b8', '#dbccad']
function facade(c: C, n: number, home: boolean, far: boolean) {
  const k = Math.abs(n),
    neon = [mint, pink, '#ffb35e', '#92bffe'][k % 4]
  const floors = home ? 1 : far ? 3 + (k % 5) : 1 + (k % 3)
  const height = 56 * floors + 46
  b(-107, -height, 214, height, ink)
  b(
    -104,
    -height + 4,
    208,
    height - 6,
    far ? '#29233f' : ['#335060', '#653955', '#34425a', '#725451'][k % 4],
  )
  b(65, -height + 4, 39, height - 4, '#160f2a50')
  if (home) {
    p('#48273b', -118, -height + 4, -61, -height - 35, 56, -height - 35, 118, -height + 4)
    b(-118, -height, 236, 6, '#be806f')
    for (let i = -96; i < 100; i += 46) b(i, -29, 8, 29, '#302536')
    b(-104, -32, 209, 6, '#ce8661')
  } else {
    b(-70, -height - 14, 51, 14, ink)
    b(45, -height - 39, 3, 39, ink)
    b(44, -height - 41, 5, 4, pink)
    b(-107, -height, 214, 4, far ? '#724762' : neon)
  }
  for (let j = 0; j < floors; j++) {
    for (let i = -89; i < 85; i += 40) {
      const y = -height + 14 + j * 56
      b(i, y, 26, 31, ink)
      b(
        i + 3,
        y + 3,
        20,
        24,
        rnd(i * j + i + n + j) > 0.4 ? (j % 2 ? '#ffc989' : '#f09b68') : '#375875',
      )
      b(i + 12, y + 2, 2, 26, ink)
      b(i, y + 10, 26, 2, ink)
    }
  }
  if (!home && !far) {
    const sign = [
      'CORAL BAR',
      'KEYS GAS',
      'DIVE SHOP',
      'SUNSET INN',
      'BAIT & TACKLE',
      'PALM DINER',
    ][k % 6]
    b(-109, -89, 218, 36, ink)
    b(-109, -89, 218, 3, neon)
    label(sign, 0, -62, 23, neon, true, 'Title')
    glow(0, -68, 93, neon + '36')
    for (let i = -99; i < 95; i += 33) {
      b(i, -48, 29, 43, ink)
      b(i + 3, -45, 23, 31, i % 2 ? '#ffa565' : '#75bfc9')
    }
    for (let i = -108; i < 108; i += 18) b(i, -54, 18, 9, i % 36 ? neon : '#803850')
  }
}
const lagoon = (s: number, side: number) => Math.sin(s * 1.22 + side * 1.7) > -0.17
function mangrove(c: C, seed: number) {
  for (let i = 0; i < 7; i++) {
    const x = i * 30 - 94,
      y = -35 - rnd(i + seed) * 72
    b(x, y, 9, 2 - y, '#221f32')
    p('#33293b', x, y / 2, x - 18, 0, x - 12, 0, x + 4, y / 4, x + 18, 0, x + 21, 0, x + 6, y / 2)
    for (let j = 0; j < 4; j++) {
      const a = x + Math.sin(seed + j * 3) * 21,
        h = y + j * 13
      b(a - 33, h - 18, 62, 46, '#102937')
      b(a - 26, h - 23, 49, 20, j % 2 ? '#20504e' : '#164044')
      b(a - 19, h - 26, 28, 5, '#346256')
      b(a - 13, h - 15, 14, 5, '#28615b')
    }
  }
}
function sail(c: C, n: number, t: number) {
  const y = 3 * Math.sin(t + n)
  b(-2, y - 148, 4, 134, '#9aa1af')
  p('#e6c9ae', 5, y - 139, 5, y - 33, 48, y - 33)
  p('#6798ad', -6, y - 112, -43, y - 33, -6, y - 33)
  p('#186377', -61, y - 26, 62, y - 26, 43, y, -42, y)
  b(-62, y - 29, 126, 6, ice)
  b(-38, y + 6, 86, 3, '#8bb8cd65')
  glow(0, y - 148, 10, pink)
}
function light(c: C, side: number, signal: boolean, t: number) {
  const u = -side * 45
  b(-3, -200, 7, 202, ink)
  b(-2, -200, 2, 202, '#68738c')
  b(Math.min(0, u), -200, 48, 5, ink)
  b(u - 13, -197, 26, 5, '#fff4c4')
  glow(u, -192, 73, '#ffc5729f')
  if (signal) {
    // Semáforo principal y señal peatonal transversal.
    const arm = -side * 117
    b(Math.min(0, arm), -183, 120, 6, '#344154')
    b(arm - 16, -188, 32, 73, gold)
    b(arm - 14, -186, 28, 69, ink)
    const lamp = t % 10 > 8.6 ? 1 : 2
    for (let i = 0; i < 3; i++) {
      const col = i === lamp ? (i === 2 ? mint : gold) : ['#632d3b', '#68503b', '#1d4c4b'][i]
      disc(c, arm, -174 + 22 * i, 8, col)
      if (i === lamp) glow(arm, -174 + 22 * i, 25, col + 'ac')
    }
    b(-14, -104, 29, 30, ink)
    b(-5, -97, 11, 16, '#ff674a')
    b(-9, -91, 5, 6, '#ff674a')
    for (let j = 0; j < 3; j++) b(j * 4 - 5, -101, 2, 5, '#ff674a')
  }
}
type Car = { d: number; x: number; id: number; done: boolean; velocity: number; warnAt?: number }

function horizon(c: C, mode: string, d: number, night: boolean, curve: number) {
  // Mezclar perfiles al entrar en otra zona. La deriva del fondo es menor que la de la calzada.
  const at = Math.floor(d / 3) * 3 + 2
  const here = zone(mode, at), next = zone(mode, at + 3)
  const mix = here.name === next.name ? 0 : (d / 3) % 1
  for (let j = 0; j < (mix > 0 ? 2 : 1); j++) {
    const area = j ? next : here
    c.save()
    c.globalAlpha = j ? mix : 1 - mix
    const shift = curve * 0.31 - d * 1.6
    for (let i = -4; i < 47; i++) {
      const x = (i * 21 + shift + 924) % 924 - 68
      const h = Math.floor((area.downtown ? 77 : area.suburb ? 19 : area.woods ? 20 : 33) * rnd(i)) + 7
      if (area.woods) {
        b(x - 4, 121 - h, 32, h, night ? '#123743' : '#4c8982')
        b(x, 118 - h, 18, 5, night ? '#225254' : '#67a87e')
      } else if (area.suburb) {
        b(x, 121 - h, 22, h, night ? '#342e46' : '#b9948c')
        p(night ? '#2a233b' : '#95575a', x - 3, 122 - h, x + 10, 113 - h, x + 24, 122 - h)
        b(x + 4, 125 - h, 5, 5, night ? gold : '#4b7080')
      } else {
        const col = area.hamlet ? i % 2 ? '#7d4a60' : '#543d54' : night ? i % 2 ? '#262643' : '#363253' : i % 2 ? '#789cb2' : '#83b9c0'
        b(x, 121 - h, 23, h, col)
        b(x + 3, 118 - h, 13, 4, col)
        b(x, 121 - h, 3, h, '#e6e2cc50')
        if (h > 45 && i % 3 === 1) {
          b(x + 8, 109 - h, 2, 11, col)
          b(x + 8, 108 - h, 2, 2, pink)
        }
        for (let u = 6; u < h; u += 7)
          b(x + 5, 121 - h + u, i % 3 ? 13 : 6, 2, night ? u % 3 ? '#fdc27d99' : '#a8d8ed75' : '#dbe5db8a')
      }
    }
    c.restore()
  }
}

function roadside(c: C, seed: number, side: number, home: boolean) {
  if (home) {
    b(-2, -41, 5, 42, '#633948')
    b(-12, -46, 24, 14, ink)
    b(-10, -45, 20, 11, '#7f99a3')
    b(1, -56, 3, 16, '#b73439')
    b(1, -56, 8, 5, pink)
    return
  }
  if (seed % 2) {
    // Marquesina de colectivo, asiento y cuadro de horarios.
    b(-46, -93, 92, 92, '#1433498f')
    b(-44, -92, 89, 5, mint)
    for (const x of [-47, 40]) b(x, -97, 6, 98, ink)
    b(-52, -107, 104, 13, ink)
    b(-51, -106, 102, 4, '#48bbbc')
    b(-37, -80, 33, 39, ice)
    for (let j = 0; j < 6; j++) b(-34, -76 + j * 5, 25, 2, j % 3 ? '#548695' : '#cc5357')
    b(-42, -25, 81, 7, '#aa6347')
    for (const x of [-38, 32]) b(x, -18, 5, 19, ink)
    actor('guest', 14, 2, 'talk', side > 0 ? 1 : 3, 3, 0.81)
  } else {
    b(-10, -33, 20, 33, '#b73040')
    b(-12, -35, 24, 6, '#fc8758')
    b(-15, -22, 31, 7, '#c24b3e')
    b(-6, -39, 12, 4, '#ead6a5')
    b(-12, -4, 24, 4, ink)
  }
}
export function highway(
  c: C,
  mode: string,
  d: number,
  t: number,
  center: (q: number) => number,
  cars: Car[],
  player: number,
  curvature: (s: number) => number,
  checkpoint?: { next: number; side: number; heading: number; junction:number; branch:number },
) {
  const daylight = mode !== 'cal' && mode !== 'casa'
  const inland = mode === 'hamlet' ? limit((d / roadScale - 19) / 8)
    : mode === 'almacen' ? limit(1 - d / (8 * roadScale)) : +(mode === 'pintura' || mode === 'fuga')
  if (inland) {
    c.save()
    // Desplazar un único sol entre costa y ciudad sin superponer los dos cielos.
    const tint = (from: number[], to: number[]) =>
      'rgb(' + from.map((v,i) => Math.round(v + (to[i]-v)*inland)).join(',') + ')'
    const sunset = c.createLinearGradient(0, 0, 0, 124)
    sunset.addColorStop(0, tint([39,85,148],[80,59,106]))
    sunset.addColorStop(0.5+inland*0.18, tint([91,189,227],[238,124,117]))
    sunset.addColorStop(1, tint([255,237,193],[255,214,151]))
    c.fillStyle = sunset
    c.fillRect(0, 0, 640, 124)
    const x = 457 - 36*inland + (checkpoint ? -330 * checkpoint.heading : (center(0.1) - 320) * 0.24)
    const y = 55 + 24*inland
    disc(c, x, y, 23 + 2*inland, tint([255,249,223],[255,221,161]))
    glow(x, y, 110 - 35*inland, '#ffd47594')
    c.globalAlpha = inland
    // El horizonte cambia de silueta al pasar del centro a los muelles.
    const district=zone(mode,d).name
    const industrial=district==='Distrito industrial'||district==='Depósito H.P.D.'
    for(let j=0;j<16;j++){
      const u=(j*61+x*0.42-d*3+1952)%976-140
      const h=20+rnd(j*17)*54
      if(industrial && j%5===1){
        b(u,39,9,85,'#54334b')
        b(u,44,9,5,'#e5ad91')
        for(let k=0;k<10;k++) b(u+k*4,33-k*2+2*Math.sin(t+k),13,8,'#62264836')
      }else if(district==='Riverside' && j%4===0){
        line(c,u,121,u,57,5,'#654159')
        line(c,u-24,68,u+84,68,5,'#654159')
        line(c,u,57,u+68,68,2,'#654159')
        b(u+70,68,2,24,'#654159')
      }else{
        b(u,124-h,28+17*rnd(j),h,'#794859')
        if(j%3===1)b(u+8,116-h,12,8,'#673d55')
        for(let k=0;k<h-9;k+=8)b(u+3,128-h+k,20,2,'#d6927877')
      }
    }
    c.restore()
  }
  horizon(c, mode, d, !daylight, checkpoint ? -760*checkpoint.heading : center(0.08) - 320)
  // Distancia inversa de la misma proyección que usan coches y objetos.
  for (let y = 122; y < 360; y++) {
    const q = (y - 121) / 173,
      s = d + (1 / q - 1) / 1.26,
      x = center(q),
      width = roadWidth(mode, s),
      w = width * q
    const { bridge, woods, street, marina, suburb } = zone(mode, s)
    const band = Math.floor(s * 5) % 2
    const cross = street && junction(s) < 0.43
    const pavement = daylight ? (band ? '#676073' : '#686376') : band ? '#35364d' : '#34354b'
    b(
      0,
      y,
      640,
      1,
      bridge
        ? band
          ? '#163552'
          : '#183758'
        : woods
          ? band
            ? '#113133'
            : '#122e34'
          : cross
            ? pavement
            : suburb
              ? daylight ? '#65985f' : '#28434b'
              : daylight ? band ? '#baab9c' : '#c4b39c' : band ? '#56526a' : '#535067',
    )
    if (woods) {
      for (const side of [-1, 1]) {
        const wave = Math.sin(s * 1.22 + side * 1.7)
        const edge = x + side * q * (315 + 295 * (1 - wave) ** 2 + 8 * Math.sin(s * 15))
        const span = side > 0 ? 640 - edge : edge
        if (span <= 0) continue
        b(side > 0 ? edge : 0, y, span, 1, band ? '#16425a' : '#19485e')
        b(edge - 5 * q, y, 10 * q, 1, '#76937d')
        for (let k = 1; k < 6; k++) {
          const pos = edge + side * (rnd(Math.floor(s * 25) + k * 34) * span + 20 * q)
          b(pos - 8 * q, y, 3 + q * 16, 1, k === 3 ? '#b0d6d388' : '#5595aa66')
        }
      }
    }
    if (marina)
      b(
        0,
        y,
        x - w - 14 * q,
        1,
        daylight ? (band ? '#177e93' : '#22869b') : band ? '#163552' : '#183758',
      )
    if (bridge || marina) {
      for (let i = 0; i < 7; i++) {
        const u = (rnd(Math.floor(s * 15) * 7 + i) * 640 + t * 3) % 640
        if (bridge || u < x - w - 55 * q)
          b(u, y, 3 + q * 22, 1, Math.abs(u - 460) < q * 65 ? '#b0cdee88' : '#538bb754')
      }
    }
    b(x - w - 23 * q, y, 2 * w + 46 * q, 1, cross ? pavement : woods ? '#504449' : '#898292')
    b(
      x - w,
      y,
      2 * w,
      1,
      pavement,
    )
    if (q > 0.13) {
      const n = Math.floor(s * 13)
      for (let j = 0; j < 3; j++)
        b(
          x + (rnd(n + j * 19) - 0.5) * w * 1.86,
          y,
          (5 + rnd(n + 6) * 19) * q,
          1,
          mode === 'casa' ? '#94b7dd25' : '#9498ae17',
        )
      if (mode === 'casa' && band) b(x + q * (Math.sin(n) * 12 + 57), y, q * 31, 1, '#fbbdb72d')
    }
    // Bocacalle en el mundo, sin indicador de distancia ni flechas flotantes.
    if(checkpoint?.branch && Math.abs(s-checkpoint.junction)<0.57){
      const side=checkpoint.branch
      b(x+side*(w-2),y,side*640,1,pavement)
      if(Math.abs(s-checkpoint.junction)>0.54)b(x+side*w,y,side*640,1,ice)
      if(Math.abs(s-checkpoint.junction)<0.017)b(x+side*w,y,side*640,1,gold)
      b(x-side*w,y,3*q,1,ice)
      continue
    }
    if (cross) {
      for (const side of [-1, 1]) {
        const start = x + side * (w + q * 38)
        if (junction(s) < 0.025) b(start, y, side * 640, 1, gold)
        if (junction(s) > 0.393) b(start, y, side * 640, 1, ice)
        if (Math.floor(junction(s) * 26) % 2 === 0) b(start, y, side * 33 * q, 1, '#e2dec9')
        b(x + side * (w - q * 6), y, 3 * q, 1, '#fffcf84a')
      }
      continue
    }
    if (street && junction(s) < 0.65 && junction(s) > 0.43) {
      const count = Math.floor(width / 26)
      for (let i = -count; i < count; i++) b(x + i * 26 * q, y, 17 * q, 1, '#f3ead2')
      continue
    }
    if (street && junction(s) > 0.68 && junction(s) < 0.72)
      b(x - w + 5 * q, y, w * 2 - 10 * q, 1, ice)
    for (const side of [-1, 1]) {
      b(x + side * (w - 6 * q), y, Math.max(1, 3 * q), 1, ice)
      if (width > 179 && band) b(x + side * 0.5 * w, y, Math.max(1, 4 * q), 1, '#ebe5d6')
      if (width > 145) b(x + side * 5 * q, y, Math.max(1, 3 * q), 1, gold)
      else if (band && side === 1) b(x - 2 * q, y, Math.max(1, 4 * q), 1, '#ffe08c')
      if (street) {
        b(x + side * (w + 28 * q), y, 48 * q * side, 1, daylight ? '#ddd0bb' : '#706777')
        b(x + side * (w + 22 * q), y, 7 * q * side, 1, band ? gold : ice)
      }
      if (bridge) {
        const u = x + side * (width + 17) * q
        b(u - 9 * q, y - 21 * q, 18 * q + 1, 2, '#adbed3')
        b(u - 9 * q, y - 8 * q, 18 * q + 1, 9 * q + 1, '#565e78')
      }
    }
  }
  // La huella de cada faro se estrecha y sigue el asfalto en las curvas.
  for (let y = 155; y < 263; y++) {
    const q = (y - 121) / 173,
      dist = (263 - y) / 108
    const axis = center(q) + (player - center(1)) * q
    const alpha = 0.28 * Math.sin(dist * Math.PI) * (1 - dist * 0.86)
    for (const side of [-1, 1]) {
      const x = axis + side * (42 * q + dist * 24),
        r = 23 + dist * 44
      const beam = c.createLinearGradient(x - r, 0, x + r, 0)
      beam.addColorStop(0, '#ffe7ac00')
      beam.addColorStop(0.5, '#fff2c4')
      beam.addColorStop(1, '#ffe7ac00')
      c.fillStyle = beam
      c.globalAlpha = alpha
      c.fillRect(x - r, y, r * 2, 1)
    }
  }
  c.globalAlpha = 1
  // Profundidad común para fachadas, arboleda, peatones y vehículos.
  const list: { s: number; draw: (q: number) => void }[] = []
  function add(s: number, offset: number, draw: () => void) {
    if (s < d - 0.26 || s > d + 20) return
    list.push({
      s,
      draw(q) {
        const x = center(q) + q * offset
        if (x < -q * 160 || x > 640 + q * 160) return
        local(c, x, 121 + 173 * q, q)
        draw()
        c.restore()
      },
    })
  }
  // La salida usa la misma distancia y perspectiva que el tráfico y el eje de la ruta.
  if (checkpoint && checkpoint.side) {
    const { next, side } = checkpoint
    const street = next < 10 ? 'RIVER RD' : next < 15 ? 'BAY ST' : next < 20 ? '3RD AVE' : next < 25 ? 'OAK ST' : 'PIER RD'
    add(next+0.48,side*249,()=>{
      b(-4,-145,8,146,'#383047')
      b(-93,-160,186,60,ice)
      b(-90,-157,180,54,'#14645f')
      label(side<0?'←  '+street:street+'  →',0,-120,28,ice,true,'Title')
      b(-34,-97,68,11,ink)
      for(const k of [-1,0,1])b(k*20-7,-95,14,6,gold)
    })
  }
  for (let i = Math.floor(d) - 1; i <= d + 20; i++) {
    const { bridge, woods, marina, suburb, street, hamlet, name } = zone(mode, i)
    for (const side of [-1, 1]) {
      if(checkpoint?.branch===side && Math.abs(i-checkpoint.junction)<1)continue
      const edge = roadWidth(mode, i)
      const seed = i * 17 + side * 5 + (mode === 'cal' ? 8 : 0)
      const r = rnd(seed)
      const turn = curvature(i + 1.4)
      if (Math.abs(turn) > 0.48 && turn * side < 0) {
        add(i, side * (edge + 13), () => {
          b(-3, -67, 6, 68, '#aeaabe')
          b(-20, -81, 40, 39, ink)
          b(-18, -79, 36, 35, '#ffc847')
          const k = Math.sign(turn)
          p(ink, -12 * k, -76, 0, -76, 14 * k, -62, 0, -47, -12 * k, -47, 2 * k, -62)
        })
      }

      if (bridge) {
        add(i, side * (edge + 17), () => {
          b(-4, -23, 9, 24, '#7c8da4')
          b(-4, -21, 9, 6, i % 2 ? pink : ice)
        })
        if (i % 3 === 0) add(i, side * (485 + r * 360), () => sail(c, i, t))
        if (i % 5 === 0) add(i, side * (edge + 19), () => {
          b(-9, -292, 18, 294, ink)
          b(-6, -287, 8, 287, '#7c91aa')
          for (let j = 0; j < 6; j++) line(c, 0, -282 + j * 29, side * 105, -15, 2, '#a8b4c6')
          b(-9, -293, 18, 4, pink)
          glow(0, -290, 18, '#ff516499')
        })
      } else if (woods) {
        // Abrir claros hacia el agua en orillas alternadas.
        const open = lagoon(i, side)
        add(i, side * (open ? 980 : 570), () => mangrove(c, seed))
        if (!open) add(i + 0.38, side * 406, () => mangrove(c, seed + 3))
        if (!open || r > 0.47)
          add(i + 0.18, side * (edge + 57 + r * 47), () => palm(0, 0, 124 + r * 124, seed))
        if (r < 0.46) add(i + 0.57, side * 337, () => palm(0, 0, 96 + r * 100, seed + 1))
        add(i, side * (edge + 22), () => {
          b(-3, -29, 6, 29, ice)
          b(-3, -27, 6, 9, gold)
        })
      } else if (marina && side === -1) {
        add(i, side * 417, () => sail(c, seed, t))
        add(i, side * 285, () => {
          b(-5, -44, 10, 44, '#81534a')
          b(-6, -44, 12, 6, ice)
        })
      } else if (hamlet && junction(i) > 0.6) {
        const park=name==='Riverside'&&side===-1||r<0.16
        const freight=name==='Distrito industrial'||name==='Depósito H.P.D.'
        if(park){
          add(i,side*(edge+186),()=>{
            if(name==='Riverside'){
              b(-104,-33,208,32,'#46899b')
              for(let k=0;k<12;k++)b(rnd(seed+k)*187-101,-30+k*2,17,1,'#ffc897')
              for(const x of [-95,-40,15,70])b(x,-31,5,31,ink)
              b(-105,-26,210,4,ink)
            }else{
              b(-103,-21,206,21,'#384856')
              for(let k=0;k<19;k++)disc(c,k*11-99,-24,12+rnd(k)*11,k%2?'#386353':'#274654')
            }
            palm(-58,0,157+r*170,seed)
            palm(66,0,124+r*103,seed+1)
            for(const x of [-28,27])b(x,-26,5,26,ink)
            for(const y of [-27,-20,-12])b(-34,y,70,5,'#ad6745')
          })
        }else if(freight&&r<0.53){
          add(i,side*(edge+184),()=>{
            for(let n=0;n<(seed%2?2:3);n++){
              const y=-68*(n+1),x=-105+n*9
              b(x,y,207,68,ink)
              b(x+3,y+3,201,62,['#346270','#ad513e','#846956'][Math.abs(seed+n)%3])
              for(let j=0;j<27;j++)b(x+7+j*7,y+6,3,55,'#17143451')
              b(x+7,y+19,104,29,'#30263c')
              label(n?'PORT 04':'ATLANTIC',x+58,y+41,22,ice,true,'Title')
            }
          })
        }else add(i,side*(edge+177),()=>block(c,seed,name,t))
        if(!park && i%3!==0)add(i+0.46,side*(edge+410+r*130),()=>{
          const h=190+rnd(seed+99)*280,w=170+r*201
          b(-w/2,-h,w,h,['#534055','#67485a','#40445b'][Math.abs(seed)%3])
          for(let y=15;y<h-24;y+=34){
            b(-w/2,-h+y,w,23,'#382e48')
            for(let j=4;j<w-20;j+=25)b(j-w/2,3-h+y,20,15,rnd(j+seed+y)<0.28?'#efb268':'#71546b')
          }
          if(side===1 && i===({hamlet:55,fuga:14,pintura:7,almacen:4} as Record<string,number>)[mode]){
            for(const x of [-46,40])b(x,-h-47,6,47,ink)
            b(-57,-h-118,114,71,'#754155')
            for(const y of [60,107])b(-58,-h-y,116,5,ink)
            p(ink,-67,-h-118,0,-h-150,67,-h-118)
            label('HAMLET',0,-h-76,25,gold,true,'Title')
          }else if(seed%2===0){
            b(-34,-h-27,66,27,'#44364e')
            b(6,-h-79,3,55,ink)
            b(5,-h-79,5,4,pink)
          }
        })
        if (i % 3 === 0) add(i + 0.22, side * (edge + 67), () => {
          b(-4,-162,8,162,'#372b41')
          for (let j=0; j<3; j++) {
            b(-34,-148+j*12,68,4,'#422738')
            line(c, -29,-148+j*12, side*145,-173+j*12,2,ink)
          }
          b(-14,-95,28,37,'#5f5364')
          b(-14,-95,28,4,'#bab5a0')
        })
        if (r < 0.52) add(i + 0.16, side * (edge + 40), () =>
          actor(i%2 ? 'nico' : 'jen', 0,0,'walk',side>0 ? 2:0,t*6,0.92))
      } else if (!street || junction(i) > 0.6) {
        add(i, side * (edge + 218), () => facade(c, seed, suburb, false))
        if (i % 3 === 1 || suburb) add(i - 0.23, side * (edge + 80), () => roadside(c, seed, side, suburb))
        add(i + 0.34, side * (edge + 464), () => facade(c, seed + 1, suburb, true))
        if (r > 0.51 || suburb) add(i + 0.12, side * (edge + 119), () => palm(0, 0, 133 + r * 85, seed))
        if (r > 0.64)
          add(i + 0.31, side * (edge + 55), () =>
            truck(c, 0, 0, 0.75, colors[Math.abs(seed) % 6], false, false, side < 0),
          )
        if (r <= 0.64) {
          const direction = seed % 3 ? 1 : -1
          add(i + 0.23 + 0.19 * Math.sin(t * 0.8 + seed), side * (edge + 46), () => {
            actor(
              ['nico', 'coral', 'mara', 'jen'][Math.abs(seed) % 4],
              0,
              0,
              'walk',
              direction === 1 ? 2 : 0,
              t * 6 + Math.abs(seed),
              0.91,
            )
            if (r < 0.34) actor('alex', side * 27, 1, 'idle', side > 0 ? 1 : 3, t * 4, 0.92)
          })
        }
      }
      if (street && junction(i) > 0.6) {
        if (i % 3 === 0)
          add(i + 0.34, side * (edge + 37), () => {
            b(-10, -35, 20, 34, ink)
            b(-8, -32, 16, 28, '#467878')
            b(-12, -34, 24, 4, '#92aaa3')
            b(-9, -18, 18, 3, gold)
          })
        else
          add(i + 0.41, side * (edge + 93), () => {
            for (let j = -4; j < 5; j++) {
              b(j * 14, -38, 9, 38, '#c6a081')
              b(j * 14, -38, 9, 5, '#f5c78e')
            }
            b(-59, -25, 123, 5, '#ac7a67')
            for (let k = 0; k < 16; k++) {
              let x = rnd(seed + k) * 91 - 52,
                y = -rnd(k) * 26
              b(x, y, 14, 7, '#286557')
              b(x, y, 8, 3, k % 3 ? '#77ae63' : pink)
            }
          })
      }
      if (!woods && (i % 2 === 0 || (street && junction(i) === 0)))
        add(i, side * (edge + 32), () => light(c, side, street && junction(i) === 0, t + i))
      if (street && junction(i) === 0) {
        add(i + 0.63, side * (edge + 48), () => {
          actor(side > 0 ? 'mara' : 'alex', 0, 0, 'idle', side > 0 ? 1 : 3, t * 3, 0.93)
          b(-12, -111, 24, 24, '#15607c')
          b(-2, -87, 4, 87, '#58627a')
          label('P', 0, -92, 20, ice, true, 'Title')
        })
      }
    }
  }
  for (const car of cars) {
    if (car.done) continue
    add(car.d, 185 * car.x, () => {
      const front = car.velocity < 0
      if (front)
        for (const side of [-1, 1]) {
          local(c, side * 34, -5)
          c.scale(0.79, 1.5)
          glow(0, 0, 34, '#fff2be69')
          c.restore()
        }
      truck(c, 0, 0, 0.96, colors[car.id % colors.length], car.id % 3 === 0, false, front)
      const elapsed = t - (car.warnAt ?? -10)
      if (front && (elapsed < 0.16 || (elapsed > 0.26 && elapsed < 0.48))) {
        for (const side of [-1, 1]) {
          const x = side * 38
          p('#fcffc849', x - 5, -29, x + 6, -29, x + 40, 32, x - 40, 32)
          glow(x, -26, 64, '#fff8cced')
          b(x - 7, -31, 14, 11, '#ffffff')
          b(x - 25, -27, 50, 2, '#ffffffdf')
        }
      }
      if (car.id % 5 === 3) {
        b(-33, -79, 66, 17, ink)
        b(-31, -77, 62, 14, colors[car.id % colors.length])
        b(-29, -74, 58, 4, '#bdcad6')
      }
    })
  }
  list.sort((a, b) => b.s - a.s)
  for (const item of list) {
    const q = 1 / (1 + 1.26 * (item.s - d))
    c.globalAlpha = limit((20 - item.s + d) / 13)
    item.draw(q)
  }
  c.globalAlpha = 1
}

// La lancha y el hidroavión comparten los hitos del canal.
export function channel(
  c: C,
  mode: string,
  d: number,
  goal: number,
  t: number,
  center: (q: number) => number,
) {
  const water = mode === 'lancha',
    land = mode === 'vuelo'
  const horizon = water ? 117 : 88
  const approach = limit(1 - (goal - d) / 18)
  if (land && approach > 0) {
    c.save()
    c.globalAlpha = approach
    // La aproximación termina con las mismas luces del hangar del amerizaje.
    const x = center(0.09)
    b(0, horizon - 2, 640, 12, '#162638')
    b(0, horizon + 8, 640, 2, '#537284')
    for (let i = -8; i <= 8; i++) {
      const u = x + i * 49
      b(u, horizon, 37, 4, '#152033')
      const h = 6 + rnd(i + 93) * 12
      b(u, horizon - h, 26, h, '#1e2137')
      for (let j = 0; j < 3; j++) b(u + j * 8 + 2, horizon - h + 3, 3, 3, j === 1 ? mint : gold)
      b(u, horizon + 6, 3, 2, '#ffce7188')
    }
    local(c, x + 114, horizon + 9 + 19 * approach, 0.23 + 0.73 * approach ** 2)
    p('#263444', -116, 0, -86, -29, 180, -29, 234, 1)
    b(-97, 0, 231, 13, '#191e33')
    for (let k = 0; k < 17; k++) b(-92 + k * 13, 1, 11, 5, '#ae795e')
    for (const side of [-1, 1]) {
      const x = side * 82
      b(x, -46, 3, 65, ink)
      b(x - 2, -47, 7, 5, gold)
      for (let j = 0; j < 9; j++) b(x - 5 + Math.sin(j + t * 4) * 4, 17 + j * 4, 11, 2, '#ffc57784')
      p('#775546', x, 5, x + 11, 5, x + 30, 48, x + 11, 48)
      for (let j = 0; j < 4; j++) b(x + 4 * j, 11 * j, 4, 19, ink)
    }

    b(-93, 0, 186, 8, '#974f45')
    for (let j = -3; j <= 3; j++) b(j * 27, 8, 6, 14, '#382d39')
    b(-66, -73, 132, 74, '#546479')
    p(ink, -80, -69, 0, -98, 80, -69)
    b(-54, -48, 108, 48, ink)
    for (let j = 0; j < 7; j++) b(-53, -47 + j * 4, 106, 3, '#455971')
    b(-66, -72, 132, 3, '#9fbabc')
    b(-67, -68, 134, 20, '#152039')
    label('BRIAN’S MARINA', 0, -54, 16, gold, true, 'Title')
    glow(-54, -49, 29, '#ffb354a3')
    c.restore()
    c.restore()
  }
  // El tráfico marítimo va por fuera del canal de los paquetes.
  for (const dir of [-1, 1]) {
    const rel = ((dir > 0 ? 18 : 11) + t * (dir > 0 ? 0.32 : -0.52) - d + 2400) % 12
    const q = 1 / (1 + rel * (water ? 1.02 : 0.8))
    const y = horizon + q * (water ? 169 : 191)
    local(c, center(q) + dir * (266 + 22 * Math.sin(t * 0.62)) * q, y + q * 3 * Math.sin(t * 4), q)
    if (dir > 0) p('#ccf8ff66', -17, 0, 18, 0, 56, 65, -49, 65)
    else p('#ccf8ff66', -19, -9, 18, -9, 44, -38, -43, -38)
    for (let i = 0; i < 13; i++)
      b(-31 + rnd(i) * 61, dir > 0 ? (i * 13 + t * 87) % 60 : -rnd(i) * 20, 11, 2, ice)
    p(ink, -37, -26, 37, -26, 22, 3, -23, 3)
    p(dir > 0 ? '#ad4146' : '#2281a1', -33, -22, 33, -22, 20, -1, -20, -1)
    b(-34, -26, 68, 6, ice)
    b(-19, -49, 38, 22, '#2a4e68')
    b(-15, -45, 30, 15, '#7ecacf')
    b(-24, -53, 48, 6, ice)
    b(7, -67, 3, 15, ink)
    b(6, -69, 5, 5, gold)
    b(-2, -46, 4, 18, ink)
    p('#dcffffaa', -15, -44, -3, -44, -15, -32)
    b(-29, -21, 58, 3, ice)
    for (const s of [-1, 1]) {
      line(c, 19 * s, -47, 31 * s, -25, 2, ice)
      b(27 * s - 2, -37, 3, 12, ink)
      b(27 * s - 3, -38, 6, 4, s > 0 ? mint : pink)
      line(c, 18 * s, -54, 27 * s, -80, 1, ink)
      b(12 * s - 3, -14, 6, 4, ink)
      for (let j = 0; j < 16; j++) {
        const v = (t * 1.7 + rnd(j)) % 1
        b(s * (22 + v * 25), -3 - Math.sin(Math.PI * v) * rnd(j + 5) * 10, 4, 2, ice)
      }
    }
    if (dir > 0) {
      b(-10, -20, 20, 24, ink)
      b(-8, -18, 16, 8, '#77899c')
      b(-7, -13, 14, 2, ice)
      b(-17, -60, 29, 6, ink)
      b(-13, -63, 21, 4, ice)
    } else {
      p('#fdf3c9', -29, -23, 29, -23, 0, -6)
      b(-2, -24, 4, 20, '#a3b9c0')
      b(-9, -61, 16, 7, ice)
    }
    c.restore()
  }
}

// Hamlet sustituye los comercios costeros por ladrillo, portones y escaleras exteriores.
function block(c: C, seed: number, name: string, t: number) {
  const old = name === 'Old Hamlet' || name === 'Riverside'
  const variant = Math.abs(seed) % 6
  if((old && variant===1)||(!old&&variant===5)){
    const col=old?'#c65065':'#147675'
    b(-119,-121,238,121,ink)
    b(-115,-116,230,111,'#e4a373')
    b(-103,-79,206,68,'#31435a')
    for(let j=0;j<6;j++){
      b(-100+34*j,-76,30,56,j%2?'#dd9277':'#8ab4b3')
      b(-98+34*j,-66,23,3,ice)
    }
    b(-132,-113,264,38,col)
    b(-132,-113,264,3,gold)
    label(old?'MOONLIGHT   •   MOTEL':'HAMLET   •   FUEL',0,-85,25,ice,true,'Title')
    b(-93,-185,7,74,ink)
    disc(c,-89,-186,38,ink)
    disc(c,-89,-186,35,col)
    label(old?'VACANCY':'24 H',-89,-179,old?16:23,gold,true,'Title')
    return
  }
  const shops = old
    ? ['THE MARLIN','HAMLET HOTEL','LA LUNA','RIVER BAR','DINER 24H','SOUTH BANK']
    : ['AUTO PARTS','IRON WORKS','FREIGHT 04','HARDWARE','TIRE CO.','HAMLET GAS']
  const title = name === 'Depósito H.P.D.' && seed % 3 === 0 ? 'H.P.D.  •  LOT 04'
    : name === 'Pay ’n’ Spray' && seed % 2 === 0 ? 'PAY ’N’ SPRAY' : shops[variant]
  const walls = old ? ['#954e49','#a67462','#81495b'] : ['#62475a','#4b5261','#795352']
  const h = 164 + Math.floor(rnd(seed) * (old ? 175 : 82))
  b(-123,-h,246,h,ink)
  b(-119,-h+5,238,h-6,walls[variant%3])
  for (let j=0; j<75; j++) b(rnd(seed+j)*216-115,-rnd(j)*h,19,4,'#e9987239')
  b(-126,-h,252,11,'#332334')
  b(-126,-h,252,3,'#dfac82')
  for (let y=-h+24;y<-119;y+=49) for (let k=-97;k<100;k+=54) {
    b(k,y,36,36,ink)
    b(k+3,y+3,30,30,rnd(seed+k+y)>0.52 ? '#ffbd71' : '#506076')
    b(k+16,y,3,35,ink)
    b(k,y+14,35,4,ink)
  }
  b(-100,-115,200,32,ink)
  label(title,0,-92,21,variant%3===0 ? mint : gold,true,'Title')
  b(-96,-79,192,79,'#392c43')
  for(let i=0;i<10;i++) b(-93,-75+i*7,186,5,old?'#834545':'#555263')
  if (old) {
    for (let k=0;k<5;k++) {
      b(-91+k*37,-68,33,61,ink)
      b(-88+k*37,-63,27,44,k===2?'#345475':'#d28a68')
      b(-87+k*37,-49,26,4,ink)
    }
    for(let k=0;k<13;k++)b(-104+k*16,-82,16,19,k%2 ? ice : '#be5559')
    for(let j=0;j<3 && -h+91+j*51<0;j++) {
      b(-113,-h+40+j*51,79,6,ink)
      line(c,-110,-h+40+j*51,-41,-h+91+j*51,5,ink)
    }
  } else {
    b(-94,-123,188,3,'#f7a952')
    glow(0,-121,52+3*Math.sin(t*5),'#ff88397a')
  }
}

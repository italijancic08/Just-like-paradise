import {
  actor as pose,
  box as rect,
  poly,
  glow,
  gradient,
  palm,
  skyline,
  pier,
  coupe,
  cabin,
  apartment,
  club,
  morning,
  exterior,
  car,
} from './arte'
import { montaje } from './montaje'

const dark = '#141025',
  pink = '#ff6685',
  blue = '#6c91ff',
  cream = '#ffe3a9'
const { min, max, sin, cos, round } = Math
const ramp = (x: number) => min(1, max(0, x))
const ease = (x: number) => ramp(x) ** 2 * (3 - 2 * ramp(x))
type Ctx = CanvasRenderingContext2D
// La referencia del encuadre es el centro óptico de cada plano.
function focus(c: Ctx, x: number, y: number, z: number) {
  c.translate(320, 157)
  c.scale(z, z)
  c.translate(-max(320 / z, min(x, 640 - 320 / z)), -max(157 / z, min(y, 360 - 157 / z)))
}
function sirens(t: number, x: number) {
  const flash = sin(t * 15) > 0
  for (const [i, k] of [flash ? pink : blue, flash ? blue : pink].entries()) {
    rect(x + 18 * i, 167, 16, 5, k)
    glow(x + 18 * i, 169, 109, k + 'e0')
    glow(85 + i * 456, 176, 280, k + '58')
  }
}
function avenue(t: number) {
  skyline(0, t)
  rect(0, 0, 640, 360, '#120f32b5')
  rect(0, 184, 640, 176, '#2c253e')
  poly('#50425a', 0, 360, 281, 178, 360, 178, 640, 360)
  for (let i = 0; i < 7; i++)
    for (const side of [-1, 1]) {
      const k = i * i * 6
      const x = 320 + side * (72 + k)
      const h = 35 + k * 0.68
      rect(
        x - 23 - k * 0.15,
        182 - h,
        46 + k * 0.3,
        h + 10 + k * 0.25,
        i % 2 ? '#251c39' : '#392442',
      )
      rect(x - 20 - k * 0.14, 182 - h, 44 + k * 0.25, 2, i % 2 ? pink : blue)
      for (let j = 0; j < 5; j++)
        rect(x - 16 + j * 7, 191 - h, 4, 12, (i + j) % 3 ? '#87516c' : cream)
      rect(x, 157 - k * 0.32, 3, 41 + k * 0.64, dark)
      glow(x, 156 - k * 0.32, 25 + k * 0.2, '#ffad6299')
      rect(x - 4, 154 - k * 0.32, 10, 3, cream)
    }
  poly('#fbb687', 308, 182, 309, 182, 285, 360, 278, 360)
  poly('#fbb687', 332, 182, 333, 182, 359, 360, 352, 360)
  for (let i = 0; i < 150; i++)
    rect((i * 41) % 640, 192 + ((i * 47) % 163), 2 + (i % 12), 1, i % 2 ? '#ff906630' : '#a2a1fe41')
  for (let i = 0; i < 3; i++) {
    const x = 260 + i * 53
    rect(x, 166, 4, 28, dark)
    rect(x - 5, 159, 14, 19, dark)
    rect(x, 161, 4, 4, pink)
  }
}
function spark(x: number, y: number, u: number) {
  if (u < 0 || u >= 1) return
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4,
      r = 10 + u * 42
    const w = 2 + 6 * (1 - u)
    rect(x + r * cos(a), y + r * sin(a) + u * u * 21, w, 3, i % 2 ? cream : '#fff')
  }
}
function intrusion(c: Ctx, t: number) {
  if (t < 7.1) {
    // A ras del suelo, siguiendo los pasos hasta la puerta.
    const p = ease((t - 4.35) / 2.75)
    focus(c, 210 + 183 * p, 249 - 41 * p, 1.65 + p * 0.44)
    pier(t)
    coupe()
    pose('jc', 203 + (t - 4.35) * 75, 312, 'walk', 3, t * 9, 2.25)
  } else if (t < 10.27) {
    const p = ease((t - 7.1) / 3.17)
    focus(c, 392 + p * 43, 201 + p * 20, 2.28 + p * 1.02)
    pier(t)
    coupe()
    pose('jc', 399, 308, 'use', 2, t * 6, 2.1)
    glow(462, 219, 76, '#5cfce546')
  } else if (t < 12.68) {
    // Inserto de la ganzúa. Pulgar y nudillos giran con la muñeca.
    const a = t - 10.27
    gradient(0, 360, ['#223650', '#844063', '#461e39'])
    rect(0, 55, 640, 13, dark)
    rect(0, 74, 640, 3, '#ff9a88')
    rect(184, 116, 280, 72, '#461e3b')
    rect(188, 119, 269, 24, '#eb836f')
    rect(195, 119, 250, 5, cream)
    rect(191, 148, 258, 31, '#602441')
    rect(356, 150, 27, 24, '#ccafa0')
    rect(366, 154, 6, 16, dark)
    c.translate(369, 163)
    c.rotate(0.14 * sin(a * 9) - 0.1)
    rect(-226, -3, 226, 7, '#cdcee0')
    rect(-130, -10, 81, 19, '#252440')
    poly(
      '#ac5747',
      -425,
      80,
      -210,
      -13,
      -143,
      -25,
      -82,
      -17,
      -73,
      14,
      -116,
      45,
      -182,
      53,
      -247,
      130,
      -425,
      154,
    )
    for (let i = 0; i < 4; i++) {
      rect(-164 + i * 19, -21 + i * 3, 17, 38, '#f79866')
      rect(-162 + i * 19, -19 + i * 3, 11, 5, '#ffbf85')
    }
    rect(-196, -3, 70, 22, '#e37c54')
    glow(-14, -23, 213, '#43eada48')
    spark(0, 0, (a - 1.52) * 3)
  } else if (t < 15.04) {
    const p = ease((t - 12.68) / 0.96),
      u = ramp((t - 13.37) / 0.73)
    focus(c, 449, 191, 2.43 + 0.23 * p)
    pier(t)
    coupe()
    pose('jc', 414 - u * 32, 307, u > 0 ? 'hit' : 'use', u > 0 ? 3 : 2, u * 6, 2.15)
    pose('lc', 608 - p * 132, 311, p < 0.9 ? 'run' : 'punch', 1, p < 0.9 ? t * 12 : u * 7, 2.18)
    spark(431, 174, (t - 13.73) * 2.75)
  } else {
    focus(c, 433, 173, 2.65 + ease((t - 15) / 2.74) * 0.4)
    pier(t)
    coupe()
    pose('jc', 347, 338, 'wound', 2, t * 5, 2.65)
    pose('lc', 475, 305, t < 16 ? 'grab' : 'point', 1, t * 6, 2.13)
    glow(492, 180, 130, '#fa28574a')
  }
}
function firstFight(c: Ctx, t: number) {
  if (t < 24.4) {
    const hit = ease((t - 22.3) / 0.41)
    focus(c, 438, 207, 2.1 - 0.37 * hit)
    pier(t)
    coupe()
    pose('jc', 394 + hit * 32, 302, t < 22.38 ? 'talk' : 'grab', 3, t * 7, 2.05)
    pose(
      'lc',
      486 - hit * 23,
      308,
      t < 22.35 ? 'point' : 'punch',
      1,
      t < 22.35 ? t * 6 : (t - 22.35) * 8,
      2,
    )
    spark(425, 179, (t - 22.8) * 3)
  } else {
    const p = ease((t - 24.4) / 4.5)
    focus(c, 320, 188, 1.03 + 0.27 * p)
    avenue(t)
    rect(274, 177, 126, 32, dark)
    rect(295, 169, 84, 16, '#313352')
    rect(279, 187, 29, 7, cream)
    rect(368, 187, 29, 7, cream)
    glow(292, 189, 68, '#fff3be95')
    glow(382, 189, 68, '#fff3be95')
    sirens(t, 312)
    const lift = ease((t - 26.9) / 1.15)
    pose('jc', 165 - 38 * lift, 410, 'panic', 2, t * 3, 4.7)
    pose('lc', 462 + 41 * lift, 389, 'panic', 2, t * 3 + 4, 4.1)
    glow(320, 164, 330, sin(t * 13) > 0 ? '#5060ff64' : '#fe26474d')
  }
}
function alibi(c: Ctx, t: number, s: string) {
  const close = t >= 42.12 && t < 49.85
  const side = t >= 49.85 && t < 53.5
  const z = close ? 2.31 + (t - 42.12) * 0.035 : side ? 1.77 : 1.5 + (t - 39) * 0.015
  focus(c, close ? 333 : side ? 365 : 320, close ? 130 : 175, z)
  pier(t)
  coupe()
  const l = side ? 269 : 271,
    j = side ? 460 : 411
  pose('jc', j, 313, 'panic', side ? 1 : 0, 2 + (Math.floor(t * 2) % 2), 2.76)
  pose('lc', l, 328, 'panic', side ? 3 : 0, 6 + (Math.floor(t * 2) % 2), 2.7)
  const active = s === 'Lucía' ? l : j
  glow(active, 159, 80, '#ffc79d29')
  glow(177 + sin(t * 2) * 102, 180, 250, sin(t * 11) > 0 ? '#4750ff67' : '#ff44574e')
}
function patrol(c: Ctx, t: number, s: string) {
  const closeJ = (t >= 64.47 && t < 66.06) || (t >= 69.92 && t < 72.42) || (t >= 76 && t < 77.9)
  const closeL = (t >= 66.06 && t < 69.92) || (t >= 72.42 && t < 76) || (t >= 77.9 && t < 80.2)
  const scuffle = t >= 80.2
  const u = ease((t - 80.18) / 2.1)
  const left = closeJ ? 287 : closeL ? 471 : scuffle ? 401 : 382
  focus(
    c,
    left,
    closeL || closeJ ? 180 : 208,
    closeL || closeJ ? 2.63 + 0.15 * sin(t) : scuffle ? 1.46 : 1.23,
  )
  pier(t)
  coupe()
  const j = 260 + 54 * u,
    l = 509 - 44 * u
  const face = t < 64.47 ? 2 : 3
  if (!scuffle && !closeJ && !closeL) pose('cop', 382, 283, t < 62 ? 'aim' : 'talk', 0, t * 5, 1.93)
  pose(
    'jc',
    j,
    320,
    scuffle ? 'point' : s === 'Jason' ? 'talk' : t < 65 ? 'panic' : 'listen',
    face,
    t * 5,
    2.35,
  )
  pose('lc', l, 314, s === 'Lucía' ? (t > 72 ? 'point' : 'talk') : 'listen', 1, t * 6, 2.26)
  if (scuffle) {
    pose('cop', j - 69, 327, 'grab', 3, t * 5, 2.33)
    pose('cop', l + 71, 318, 'grab', 1, t * 6, 2.22)
  }
  if (closeJ) pose('lc', 404, 371, 'idle', 2, t * 4, 3.55)
  if (closeL) pose('jc', 335, 384, 'idle', 2, t * 4, 3.64)
  glow(214, 200, 260, sin(t * 10) > 0 ? '#2978ff52' : '#ff486453')
}
function takedown(c: Ctx, t: number, s: string) {
  const left = t < 87.9 || (t >= 89.9 && t < 91.1)
  const fall = ramp((t - 91.04) / 0.83)
  const punch = ramp((t - 91.77) / 0.63)
  const drop = ramp((t - 92.11) / 0.82)
  const overhead = t >= 92.73 && t < 95.33
  if (overhead) {
    gradient(0, 360, ['#533750', '#241934'])
    for (let i = 0; i < 122; i++)
      rect((i * 79) % 640, (i * 127) % 360, 2 + (i % 15), 2, '#ac9da22c')
    rect(0, 233, 640, 6, '#e0a85c')
    c.translate(320, 157)
    c.rotate(-0.42 + (t - 92.73) * 0.13)
    pose('cop', -49, 21, 'fall', 3, 7, 3)
    pose(
      'lc',
      -98 + ease((t - 93.45) / 1.87) * 87,
      63,
      t < 93.64 ? 'punch' : 'walk',
      3,
      (t - 92.73) * 9,
      2.46,
    )
    spark(-58, -16, (t - 93.13) * 3.4)
    glow(-108, 31, 183, '#eb46865d')
    return
  }
  const after = t >= 95.33
  focus(
    c,
    after ? 368 : left ? 302 : 476,
    after ? 238 : t > 91 ? 216 : 169,
    after ? 1.38 : t > 91 ? 1.79 : 2.36,
  )
  pier(t)
  coupe()
  if (after) {
    pose('cop', 239, 313, 'fall', 1, 7, 1.95)
    pose('cop', 480, 323, 'fall', 3, 7, 2)
    pose('jc', 353, 306, t < 96.42 ? 'wound' : 'look', 3, t * 6, 2.13)
    pose('lc', 525 - (t - 95.33) * 36, 311, 'walk', 1, t * 8, 2)
  } else {
    pose('cop', 216 - 17 * fall, 313, fall ? 'fall' : 'grab', fall ? 1 : 3, fall * 7, 2.23)
    pose(
      'jc',
      282 + 36 * fall,
      310,
      fall ? 'hit' : s === 'Jason' ? 'talk' : 'listen',
      3,
      t * 6,
      2.23,
    )
    pose('cop', 543 + drop * 14, 313, drop ? 'fall' : 'grab', drop ? 3 : 1, drop * 7, 2.24)
    pose(
      'lc',
      478 + 20 * punch,
      311,
      punch ? 'punch' : s === 'Lucía' ? 'point' : 'listen',
      punch ? 3 : 1,
      punch ? punch * 7 : t * 6,
      2.25,
    )
    spark(536, 179, (t - 92.1) * 2.53)
  }
  glow(463, 171, 302, sin(t * 11) > 0 ? '#3f47fd49' : '#ff406445')
}
function getaway(c: Ctx, t: number, s: string) {
  const p = ease((t - 102.35) / 2.38)
  focus(c, 435, 196, t < 99 ? 1.52 : t < 100.5 ? 2.8 : t < 103 ? 2.24 : 1.78)
  pier(t)
  coupe()
  pose('cop', 264, 305, 'fall', 1, 7, 1.73)
  pose('cop', 551, 318, 'fall', 3, 7, 1.73)
  if (p < 1)
    pose(
      'jc',
      373 - 36 * p,
      312 - 18 * p,
      p > 0.62 ? 'enter' : p ? 'walk' : s === 'Jason' ? 'talk' : 'listen',
      p ? 1 : 3,
      p > 0.62 ? (7 * (p - 0.62)) / 0.38 : t * 6,
      2.07,
    )
  if (p < 1)
    pose(
      'lc',
      490 + 22 * p,
      311 - 20 * p,
      p > 0.56 ? 'enter' : p ? 'walk' : s === 'Lucía' ? 'point' : 'listen',
      p ? 2 : 1,
      p > 0.56 ? (p - 0.56) * 15 : t * 6,
      2,
    )
  glow(497, 183, 162, '#ff6e6b47')
}
function hideout(c: Ctx, t: number) {
  avenue(t)
  rect(0, 23, 277, 192, '#5d2c46')
  rect(0, 40, 272, 20, pink)
  for (let i = 0; i < 6; i++) {
    rect(i * 44, 85, 38, 77, '#322039')
    rect(i * 44, 88, 38, 3, cream)
  }
  rect(201, 40, 7, 175, dark)
  const p = ease((t - 113.34) / 3.45)
  c.save()
  c.translate(651 - p * 422, 242 + p * 46)
  c.scale(0.4 + p * 0.31, 0.4 + p * 0.31)
  c.translate(-464, -264)
  coupe()
  c.restore()
  glow(465, 192, 269, '#fc477655')
  if (t > 115.2) car(611 - (t - 115.2) * 265, 211, t)
}
function kitchen(c: Ctx, t: number) {
  const p = ease((t - 179.68) / 11.78)
  focus(c, 188 + 238 * p, 173, 1.25 + p * 0.36)
  gradient(0, 360, ['#38203b', '#a26061', '#361e37'])
  rect(5, 34, 139, 255, dark)
  rect(17, 45, 116, 231, '#8586a4')
  rect(20, 48, 109, 221, '#514760')
  for (let i = 0; i < 4; i++) {
    rect(21, 85 + i * 47, 103, 5, '#dfccca')
    for (let k = 0; k < 5; k++)
      rect(26 + k * 19, 62 + i * 47, 12, 23, [pink, cream, '#81cab2'][(k + i) % 3])
  }
  const shut = ease((t - 184.28) / 1.19)
  rect(9, 39, 12 + shut * 126, 246, '#a893a6')
  rect(9 + shut * 110, 141, 5, 36, dark)
  glow(59, 139, 162, 'rgba(171,219,255,' + 0.6 * (1 - shut) + ')')
  rect(200, 42, 210, 104, dark)
  for (let i = 0; i < 11; i++) rect(204, 45 + i * 9, 201, 4, '#895375')
  rect(160, 188, 263, 92, '#39203a')
  rect(150, 186, 280, 6, '#db9988')
  rect(455, 120, 147, 102, dark)
  rect(462, 127, 133, 84, '#727ec1')
  rect(462, 184, 133, 27, '#bc557a')
  rect(450, 222, 157, 57, dark)
  for (let i = 0; i < 16; i++) rect(463, 128 + i * 5, 131, 1, '#452e6355')
  glow(537, 169, 149, sin(t * 21) > 0 ? '#7887ff65' : '#6bf7ff44')
  // Presentadora en la pantalla del televisor.
  pose('p12_0', 518, 201, 'talk', 0, t * 6, 0.83)
  rect(462, 182, 133, 28, '#893765')
  for (let i = 0; i < 5; i++) rect(470 + i * 21, 191, 17, 4, cream)
  const x = 156 + 297 * p
  pose('lh', x, 304, t < 183.71 ? 'pick' : 'walk', t < 183.71 ? 1 : 3, t * 7, 2.57)
  if (t > 183.8) {
    const y = 208 + sin(t * 6) * 4
    rect(x + 26, y, 20, 25, '#b32d4b')
    rect(x + 27, y, 18, 4, cream)
    rect(x + 27, y + 8, 18, 6, '#ff916e')
  }
}
export function plano(c: Ctx, t: number, s: string) {
  if (t < 17.74) intrusion(c, t)
  else if (t < 33.2) firstFight(c, t)
  else if (t < 56.85) alibi(c, t, s)
  else if (t < 85.12) patrol(c, t, s)
  else if (t < 97.64) takedown(c, t, s)
  else if (t < 105.28) getaway(c, t, s)
  else if (t < 116.71) hideout(c, t)
  else if (t < 158.64) {
    const wide = t < 122.97 || (t >= 140.7 && t < 147.9)
    const j =
      (t >= 124 && t < 129.81) ||
      (t >= 135.12 && t < 139.08) ||
      (t >= 147.9 && t < 149.22) ||
      (t >= 151.77 && t < 154.6)
    const z = wide ? 1.01 : 1.77 + sin(t * 0.9) * 0.049
    focus(c, wide ? 320 : j ? 203 : 431, t < 125 ? 213 : 157, z)
    cabin(t, s)
  } else if (t < 166.5) morning(t)
  else if (t < 173.97) {
    focus(c, 320 + 32 * sin(t * 2), 174, t > 172.2 ? 1.43 : 1.08)
    club(t)
  } else if (t < 191.38) kitchen(c, t)
  else if (t < 227.35) {
    const wide = (t >= 196.6 && t < 206) || (t >= 221 && t < 223.6)
    const l =
      t < 193.43 ||
      (t >= 195 && t < 197) ||
      (t >= 213.4 && t < 221) ||
      (t >= 205.97 && t < 207.33) ||
      t >= 224.9
    const x = t > 222 ? 278 + (t - 222) * 62 : l ? (t < 197 ? 404 : 492) : 240
    focus(c, wide ? 320 : x, wide ? 180 : 148, wide ? 1.1 : 1.78 + sin(t) * 0.08)
    apartment(t, s)
    if (t > 213.4 && t < 221) {
      pose('jh', 316, 432, 'listen', 2, t * 4, 4.6)
    }
  } else if (t < 313.55) montaje(c, t)
  else {
    exterior(t, 1.07 + (t - 313.55) * 0.055)
    // Patio delante del alambrado. Dos grupos descansan junto a la cancha.
    gradient(219, 141, ['#ce876a', '#744051'])
    rect(0, 215, 640, 5, dark)
    poly('#f1b681', 0, 261, 640, 261, 640, 264, 0, 264)
    poly('#f1b681', 146, 219, 149, 219, 42, 340, 35, 340)
    rect(40, 178, 5, 89, dark)
    rect(25, 162, 52, 31, '#b17566')
    rect(33, 166, 37, 19, '#ddd09e')
    rect(44, 187, 43, 4, '#b73754')
    for (let i = 0; i < 4; i++)
      pose(
        i % 2 ? 'p1_1' : 'p19_0',
        70 + i * 83 + (t - 314) * (i % 2 ? -11 : 10),
        241 + (i % 2) * 21,
        i % 2 ? 'walk' : 'idle',
        i % 2 ? 1 : 2,
        t * 6 + i,
        0.92,
      )
    rect(413, 299, 169, 12, dark)
    rect(427, 310, 7, 18, dark)
    rect(559, 310, 7, 18, dark)
    pose('p19_0', 525, 319, 'talk', 1, t * 4, 1.41)
    pose('p1_1', 448, 322, 'sit', 3, 7, 1.52)
    pose('p1_1', 260 + (t - 314) * 36, 338, 'walk', 3, t * 7, 1.97)
    glow(493, 150, 270, '#ffaf5f9d')
    rect(0, 0, 640, 360, 'rgba(28,19,39,' + (1 - ramp((t - 313.55) * 1.6)) + ')')
  }
}

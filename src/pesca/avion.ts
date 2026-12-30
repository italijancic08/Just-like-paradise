import { actor, box as b, glow, gradient, poly as p } from '../arte'
import { type C, disc, line, ink, mint, rnd, rain, local } from './taller'

// Vista a través del parabrisas. Los huecos de la mampara son las únicas
// ventanas traseras. Los dos encuadres cortos usan la misma cabina.
export function cockpit(c: C, id: string, t: number, speaker?: string) {
  const clear = id === 'nervios',
    close = id !== 'cabina'
  const shake = clear ? 0 : Math.sin(t * 16) * 1.5
  local(c, 320, 177 + shake, close ? 1.24 : 1, clear ? 0 : 0.014 * Math.sin(t * 3))
  c.translate(close ? (id === 'mando' ? -454 : -183) : -320, close ? -161 : -177)
  b(-90, -45, 850, 470, ink)
  c.save()
  c.translate(-96,0)
  gradient(-32, 448, ['#11192b', '#58606b', '#1f263a'], 840)
  c.restore()
  for (let i = 0; i < 6; i++) {
    const x = i * 114
    b(x, 35, 3, 260, '#2d3647')
    for (let j = 0; j < 10; j++) b(x + 4, 42 + j * 25, 3, 3, '#818b90')
  }
  p(ink, 0, 0, 640, 0, 640, 49, 562, 75, 78, 75, 0, 49)
  b(96, 49, 448, 6, '#536279')
  for (const x of [62, 242, 428]) {
    b(x, 89, 151, 120, ink)
    b(x + 4, 93, 143, 112, '#8996a3')
    b(x + 9, 98, 133, 102, clear ? '#332d51' : '#66819c')
    for (let i = 0; i < 11; i++) {
      b(
        x + 10,
        109 + i * 8,
        132,
        8,
        clear ? (i < 7 ? '#393157' : '#163955') : i < 6 ? '#657690' : '#909eb0',
      )
      b(x + 11 + ((rnd(i) * 79 + t * 15) % 76), 110 + i * 8, 54, 3, '#cedce833')
    }
    b(x + 72, 97, 5, 105, ink)
  }
  // Red de carga y mampara entre los dos asientos.
  b(248, 184, 140, 106, '#553a3a')
  for (const x of [260, 311, 362]) b(x, 184, 10, 102, '#b98b63')
  for (let i = 0; i < 4; i++) b(248, 195 + i * 23, 140, 4, '#201a2c')
  for (const x of [179, 458]) {
    b(x - 87, 121, 174, 194, ink)
    b(x - 80, 128, 160, 181, '#514354')
    b(x - 61, 90, 122, 74, ink)
    b(x - 57, 94, 114, 67, '#775956')
    for (let i = 0; i < 6; i++) b(x - 75, 144 + i * 24, 150, 3, '#996e61')
  }
  actor('donHurt', 179, 391, speaker==='Donnie'?'talk':'idle', 0, t*4, 3.84)
  line(c, 132, 184, 201, 265, 12, '#302d40')
  line(c, 132, 184, 201, 265, 3, '#595361')
  actor('duval', 458, 375, 'fly', 0, t * 6, 4.34)
  // El puente del mando une los dos puños y queda delante del piloto.
  line(c,458,286,458,257,14,ink)
  line(c,412,257,504,257,12,ink)
  for (const x of [411,505]){
    line(c,x,259,x,230,12,ink)
    b(x-9,231,18,16,'#c77c50')
    for(let i=0;i<3;i++)b(x-8,232+i*5,16,3,'#ffbc7f')
  }
  b(-90, 282, 830, 97, ink)
  b(0, 282, 640, 7, '#8e9ea9')
  for (let i = 0; i < 18; i++) b(i * 39, 292, 4, 3, '#43586b')
  for (const x of [33, 292, 565]) {
    b(x, 267, 51, 15, ink)
    for (let i = 0; i < 4; i++) b(x + 7 + i * 10, 272, 6, 3, i === 2 ? '#ff9254' : mint)
  }
  c.restore()
  // Junta exterior, reflejos y limpiaparabrisas.
  p('#badcfa16', 12, 38, 628, 38, 608, 298, 32, 298)
  p('#d4eafa12', 123, 38, 210, 38, 81, 298, 25, 298)
  for (let side of [-1, 1]) {
    const x = 320 + side * 306
    line(c, x, 17, x - side * 29, 316, 31, ink)
    line(c, x - side * 10, 17, x - side * 39, 316, 6, '#718799')
  }
  b(0, 16, 640, 20, ink)
  b(0, 33, 640, 5, '#8b9da5')
  if (!close) {
    b(308, 36, 24, 276, ink)
    b(312, 38, 14, 270, '#61737e')
    for (let i = 0; i < 9; i++) b(317, 52 + 30 * i, 4, 4, '#21283a')
  }
  if (!clear) {
    rain(c, t, 0.62)
    const a = -0.81 + Math.sin(t * 4) * 0.61
    const x = close ? 520 : 580
    line(c, x, 306, x + 142 * Math.sin(a), 306 - 142 * Math.cos(a), 5, ink)
    line(
      c,
      x + 69 * Math.sin(a),
      306 - 69 * Math.cos(a),
      x + 169 * Math.sin(a),
      306 - 169 * Math.cos(a),
      7,
      '#182237',
    )
    disc(c, x, 303, 9, ink)
  } else glow(87, 47, 163, '#ffad5c64')
  b(0, 300, 640, 16, '#142133')
}

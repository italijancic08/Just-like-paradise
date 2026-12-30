import { actor, box as b, poly as p, glow, label as l, portrait } from '../arte'
import { type C, line, ice, gold, mint, ink, pink, local, limit } from '../pesca/taller'
import { ease } from '../pesca/camioneta'
import { message, outgoing } from '../pesca/telefono'
import { Walker } from '../equipate/pelea'
import { street } from '../unwanted/escenas'
import { dressed } from '../unwanted/ropa'
import { porch, house } from './casa'
import { spanner, underSink } from './arreglo'

export const beats = {
  inicio: [
    [3.8, 'Brian', '¿Sigues en Big Shots? Tengo otro alquiler para ti.'],
    [2.9, 'Jason', 'Que no sea la del número diecisiete.'],
    [3.2, 'Brian', 'Mandy. Lleva dos semanas sin pagar.'],
    [2.3, 'Jason', '¿Por qué no mandas a Cal?'],
    [4.1, 'Brian', 'Ya lo mandé. Le cerró la puerta. Por ti, en cambio, preguntó dos veces.'],
    [2.8, 'Jason', 'La próxima vez voy a dejar que suene.'],
  ],
  alquiler: [
    [3.4, 'Mandy', 'Si vienes por el alquiler, ya sabes la respuesta.'],
    [2.7, 'Jason', '¿Sigue igual el fregadero?'],
    [3.7, 'Mandy', 'Peor. Esta mañana lavé la cafetera en el baño.'],
    [2.4, 'Jason', 'Pensé que Brian había mandado a alguien.'],
    [3.2, 'Mandy', 'Y aquí estás. Si baja el agua, le hago la transferencia.'],
    [2.6, 'Jason', 'A ver qué puedo hacer.'],
  ],
  cuarto: [
    [4.1, 'Mandy', '¿Te gusta el color? Pinté toda la habitación yo sola.'],
    [4.0, 'Mandy', 'Quería enseñártela cuando terminé, pero nunca contestas.'],
    [3.7, 'Mandy', 'Hasta dejé el otro lado del armario vacío, por si acaso.'],
    [2.9, 'Jason', 'Mandy… ¿tienes un desatascador?'],
    [3.4, 'Mandy', 'En el baño, al otro lado del pasillo. Junto al inodoro.'],
  ],
  herramienta: [
    [3.2, 'Jason', '¡Puaj! Lo que está ahí dentro no se va a mover.'],
    [2.8, 'Jason', '¿Te importa si uso esta llave?'],
    [3.3, 'Mandy', 'Adelante. Voy a cambiarme, tengo la camisa empapada.'],
    [2.8, 'Jason', 'Voy a abrir el sifón. ¿Se te cayó algo ahí?'],
    [2.7, 'Mandy', '¿A mí? No se me ocurre nada.'],
  ],
  regreso: [
    [3.5, 'Mandy', '¿Sabes que me ascendieron? Ahora tengo los viernes libres.'],
    [4.3, 'Mandy', 'Por tus fotos sé que tú también. Siempre sales a pescar los viernes.'],
    [3.9, 'Jason', '¿También miraste a qué hora se me termina la paciencia?'],
    [2.9, 'Mandy', 'Bueno, avísame si necesitas otra mano.'],
  ],
  desague: [
    [2.8, 'Jason', 'Espera… ¿qué demonios es esto?'],
    [2.6, 'Mandy', 'Ah. De eso sí que me había olvidado.'],
    [2.8, 'Jason', 'Ya está. Prueba el grifo.'],
  ],
  pago: [
    [3.5, 'Mandy', 'Funciona. Listo, ya le envié el dinero a Brian.'],
    [3.8, 'Mandy', 'Mi papá se dejó esta caja de puros. Te la ganaste.'],
    [2.8, 'Jason', 'Gracias, pero me tengo que ir.'],
    [3.7, 'Mandy', 'Un momento. ¿Qué es lo que no te gusta de mí?'],
    [4.2, 'Mandy', 'Vi tu foto con esa chica. ¿Todavía vas a verla a la cárcel?'],
    [4.0, 'Mandy', 'Yo hasta había elegido la playa para nuestra boda.'],
    [3.3, 'Jason', 'Estoy con Lucía, Mandy. Y vine por el alquiler.'],
    [2.6, 'Mandy', '¡Pues ahí tienes tu propina!'],
  ],
  caja: [
    [2.4, 'Vecina', '¡Eh! ¡Cuidado con el auto!'],
    [2.6, 'Mandy', '¡Y no vuelvas a tocar mi puerta!'],
  ],
  mensaje: [
    [4.1, 'Jason', 'La próxima vez, llama a un fontanero.'],
  ],
} as const
export type Cut = keyof typeof beats
export function isCut(stage: string): stage is Cut { return Object.hasOwn(beats, stage) }
export function interrupt(s: Cut, i: number) {
  if (s === 'cuarto' && i < 3) return { line: 3, prompt: 'Preguntar por el desatascador' }
  if (s === 'pago' && i >= 3 && i < 6) return { line: 6, prompt: 'Interrumpir a Mandy' }
}

export function cigarBox(c: C, x: number, y: number, angle = 0, z = 1) {
  local(c, x, y, z, angle)
  b(-17, -7, 34, 14, ink); b(-16, -6, 32, 12, '#aa5336'); b(-15, -5, 30, 8, '#6e2f35')
  for (const x of [-13, 10]) b(x, -6, 3, 12, gold)
  b(-5, -4, 10, 6, '#cc3444'); b(-4, -2, 8, 2, gold)
  c.restore()
}

const dummy = new Walker()
export function jason(c: C, x: number, y: number, z: number, outfit: number, t: number, dir: number, pose = 'idle') {
  dummy.dir = dir
  dressed(c, x, y, z, outfit, t, dummy, pose)
}
export function view(c: C, x: number, y: number, z: number, w = 640) {
  c.save()
  c.translate(320, 180)
  c.scale(z, z)
  c.translate(-limit(x, 320 / z, w - 320 / z), -limit(y, 180 / z, 360 - 180 / z))
}

export function subtitle(c: C, who: string, text: string, choice = '') {
  const col = who === 'Mandy' ? pink : who === 'Jason' ? mint : gold
  b(0, 304, 640, 56, '#110e20fc')
  const face = who === 'Mandy' ? 'mandy' : who === 'Jason' ? 'radio0' : who === 'Brian' ? 'radio3' : ''
  if (face) portrait(face, 15, 310, 44)
  b(64, 313, 2, 36, col)
  l(who.toUpperCase(), 76, 325, 10, col)
  c.font = '13px Space,sans-serif'
  l(text, 76, 344, Math.min(13, 13 * 477 / c.measureText(text).width), ice)
  if (choice) {
    c.font = '11px Space,sans-serif'
    const w = c.measureText(choice).width + 47
    b(618 - w, 267, w, 28, '#100e20ea')
    b(624 - w, 272, 18, 18, gold)
    l('E', 633 - w, 285, 12, ink, true)
    l(choice, 650 - w, 285, 11, ice)
  }
}
export function cutscene(c: C, s: Cut, i: number, age: number, time: number, t: number, color: number, outfit: number) {
  const [duration, who, text] = beats[s][i], q = ease(age / duration)
  const talk = who === 'Jason' ? 'talk' : 'idle', say = who === 'Mandy' ? 'talk' : 'look'
  if (s === 'inicio') {
    view(c, 410, 204, 1.46 + ease(time / 15) * .45)
    street(c, t)
    jason(c, 455, 275, 1.42, outfit, t, 1, 'phone')
    c.restore()
    outgoing(c, 'Brian', time, i === beats.inicio.length - 1 ? duration - age : 12, true)
    if (!i) {
      b(19, 37, 215, 55, '#151126f0'); b(19, 37, 4, 55, pink)
      l('PIPEWORK', 32, 67, 29, ice, false, 'Title')
      l('07    •    EL ALQUILER DE MANDY', 33, 84, 10, gold)
    }
  } else if (s === 'alquiler') {
    view(c, i === 0 ? 326 + 16 * q : who === 'Jason' ? 313 : 369, 179, i === 0 ? 1.2 + .6 * q : 2.08 + .08 * q)
    porch(c, t, color, true)
    jason(c, 291, 253, 1.32, outfit, t, 3, talk)
    actor('mandy', 385, 244, i === 4 ? 'point' : say, 1, t * 5, 1.26)
    c.restore()
  } else if (s === 'cuarto') {
    view(c, i === 0 ? 278 - 42 * q : who === 'Mandy' ? 208 : 280, 184, i === 0 ? 1.43 + .42 * q : 1.98, 1280)
    house(c, t)
    actor('mandy', 188, 247, i === 4 ? 'point' : say, 3, t * 5, 1.26)
    jason(c, 282, 256, 1.35, outfit, t, 1, talk)
    c.restore()
  } else if (s === 'herramienta') {
    view(c, 1019, 174, 1.75 + .13 * q, 1280)
    house(c, t)
    spanner(c, 1080, 145, 0, .21)
    jason(c, 986, 246, 1.31, outfit, t, i < 2 ? 2 : 1, talk)
    c.restore()
  } else if (s === 'regreso') {
    const u = ease(time / 3)
    view(c, 881 + 101 * u, 191, 1.56 + .32 * u, 1280)
    house(c, t)
    actor('mandyBeach', 736 + 153 * u, 252, u < 1 ? 'walk' : say, 3, t * 7, 1.24)
    repair(c, t, outfit)
    c.restore()
  } else if (s === 'desague' && i === 0) {
    underSink(c, t, 1, age)
  } else if (s === 'desague' || s === 'pago') {
    const paying = s === 'pago', end = paying && i === 7
    view(c, who === 'Jason' ? 1000 : 1067, 192, !paying ? 1.62 : 1.88 + .05 * q, 1280)
    house(c, t, true)
    if (!paying) {
      b(1010, 130, 3, 17, '#96e9ee')
      for (let j = 0; j < 8; j++)b(1003 + 2 * j, 146 - 3 * Math.abs(Math.sin(t * 7 + j)), 2, 2, ice)
    }
    jason(c, 974, 256, 1.34, outfit, t, 3, talk)
    actor('mandyBeach', 1085, 248, paying && i === 0 ? 'phone' : end ? 'point' : say, 1, t * 5, 1.28)
    if (paying && i > 0) {
      const a = end ? ease(age / .82) : 0
      cigarBox(c, 1059 - a * 140, 198 - 105 * a, -a * 4, .87)
    }
    c.restore()
  } else if (s === 'caja') {
    view(c, 416, 202, 1.1 + .12 * ease(time / 5))
    porch(c, t, color, true, true)
    actor('mandyBeach', 356, 211, 'point', 3, t * 5, 1.13)
    const u = limit(time / 1.15)
    const bounce = Math.max(0, 1 - (time - 1.15) * 1.8)
    const y = 155 + 135 * u - 97 * Math.sin(Math.PI * u) - (u === 1 ? 22 * Math.abs(Math.sin(6 * bounce)) * bounce : 0)
    cigarBox(c, 383 + 82 * u, y, 6.3 * u, .93)
    if (u === 1) cigar(c, 478 + 24 * ease((time - 1.15) * 1.6), 293)
    c.restore()
  } else {
    view(c, 200, 213, 1.45 + .09 * q)
    porch(c, t, color)
    jason(c, 193, 270, 1.32, outfit, t, 3, 'talk')
    c.restore()
    message(c, 'Brian', 'Me llegó el alquiler de Mandy. ¿Ves qué fácil era?', age, duration, true)
  }
  b(0, 0, 640, 17, '#110e20')
  subtitle(c, who, text, interrupt(s, i)?.prompt)
}
export function cigar(c: C, x: number, y: number) {
  glow(x, y, 14, '#ffdf7e8c')
  local(c, x, y, 1, -.27)
  b(-11, -3, 22, 6, ink); b(-10, -2, 20, 4, '#9d4d38'); b(-9, -2, 18, 1, '#f7ae68')
  b(3, -2, 4, 4, gold); b(4, -1, 2, 2, '#d83243')
  c.restore()
}

// Vista lateral de la reparación. El extremo de la llave manda sobre la
// muñeca, el codo se flexiona al subir y las piernas se apoyan en el suelo.
function repair(c: C, t: number, outfit: number) {
  b(973, 156, 97, 61, ink)
  b(977, 159, 88, 55, '#413048')
  for (const x of [985, 1042]) {
    b(x, 159, 6, 42, '#7f93a3')
    b(x, 159, 2, 40, '#d9ded6')
    b(x - 2, 195, 10, 4, '#adc7c5')
  }
  b(1010, 159, 10, 27, '#93a6ae')
  b(1011, 159, 3, 24, ice)
  b(1006, 172, 18, 7, '#65818c')
  b(1010, 184, 31, 6, '#7f93a3')
  for (const j of [-1, 1]) {
    const a = 1021 + j * 48, d = a + j * 27
    p('#164354', a, 156, d, 146, d, 225, a, 216)
    p('#368385', a + j * 3, 159, d - j * 3, 151, d - j * 3, 219, a + j * 3, 213)
    b(d - 3, 173, 6, 4, gold)
  }
  const shirt = outfit ? '#48564f' : '#a04432', trim = outfit ? '#283534' : '#622934'
  const pants = outfit ? '#303741' : '#847554', shadow = outfit ? '#1c212e' : '#534533'
  b(983, 231, 152, 6, '#25182d70')
  function limb(x: number, y: number, x1: number, y1: number, w: number, col: string) {
    const dx = x1 - x, dy = y1 - y
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy)))
    for (let layer = 0; layer < 3; layer++) {
      const width = layer === 0 ? w + 3 : layer === 1 ? w : 2
      for (let j = 0; j <= n; j++) {
        const px = x + dx * j / n, py = y + dy * j / n
        b(px - width / 2, py - (layer === 2 ? w : width) / 2, width, width, layer === 0 ? ink : layer === 1 ? col : '#ffe9ce35')
      }
    }
  }
  c.save()
  c.lineCap = 'round'
  for (const j of [0, 1]) {
    const k = 1081 + 6 * j, u = 1102 + 12 * j, h = 196 + 10 * j + Math.round(Math.sin(3 * t))
    limb(1058, 220, k, h, 13, j ? pants : shadow)
    limb(k, h, u, 225 + j * 3, 10, j ? pants : shadow)
    limb(u - 1, 227 + j * 3, u + 7, 212 + j * 3, 9, '#633f3e')
    line(c, u + 3, 231 + j * 3, u + 12, 213 + j * 3, 3, ink)
  }
  b(1016, 207, 44, 26, ink); b(1016, 209, 41, 22, trim); b(1017, 209, 36, 16, shirt)
  b(1039, 210, 11, 2, outfit ? '#728074' : '#cf6746')
  b(1046, 214, 3, 15, trim)
  b(1052, 208, 5, 23, '#39273a'); b(1053, 210, 4, 5, gold)
  b(1006, 210, 17, 11, '#e99164')
  // El corte deja la cabeza y la expresión del atlas de Jason.
  c.save()
  c.beginPath(); c.rect(979, 193, 40, 40); c.clip()
  c.translate(1085, 218); c.rotate(-Math.PI / 2)
  jason(c, 0, 0, 1.25, outfit, t, 3, 'idle')
  c.restore()
  const a = .37 + .43 * Math.sin(t * 4.3)
  spanner(c, 1015, 177, a, .178)
  const x = 1015 + 27 * Math.cos(a), y = 177 + 27 * Math.sin(a)
  const elbowX = 1050 + 5 * Math.sin(a), elbowY = 199 + 11 * a
  limb(1027, 218, elbowX, elbowY, 9, '#d97a52')
  limb(elbowX, elbowY, x, y, 7, '#ef9868')
  limb(1026, 218, 1039, 211 + 4 * a, 11, shirt)
  b(x - 5, y - 4, 10, 9, '#ffc087'); b(x - 4, y + 3, 9, 2, '#b9634b')
  c.restore()
}

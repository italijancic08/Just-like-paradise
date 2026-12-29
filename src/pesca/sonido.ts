import { type Place, atmosphere, fx, motor } from '../audio'
import { zone } from './cayos'
import type { Course } from './recorrido'
import type { Camp } from './campamento'
function environment(part: string, id: string): Place {
  const is = (...keys: string[]) => keys.includes(id)
  if (part === 'inicio') {
    if (is('cajas', 'flete', 'carga', 'polvo')) return 'hold'
    if (is('desierto', 'titulo')) return 'flight'
    if (is('ruta', 'perro', 'copiloto', 'ballena')) return 'street'
    return 'sea'
  }
  if (part === 'vigilia') return 'marsh'
  if (part === 'rescate') return 'camp'
  if (part === 'pista' || part === 'tormenta') return 'storm'
  if (part === 'marina') {
    if (is('amariza', 'bajan', 'pantalan', 'nervios', 'pasarela', 'impactos')) return 'dock'
    if (is('camioneta', 'parking', 'parking2', 'espera', 'pickup')) return 'street'
    return 'hangar'
  }
  if (part === 'despedida') return 'street'
  if (part === 'llamada') {
    if (is('hamlet', 'lu', 'vecina', 'cola', 'central')) return 'prison'
    if (is('pecera', 'cocina', 'techo', 'sonrisa')) return 'kitchen'
    return 'night'
  }
  if (is('chuck', 'cuelgam')) return 'phone'
  if (is('leche', 'ropa')) return 'kitchen'
  return 'dawn'
}
// Tiempo local para acciones, reloj del capítulo para sonido continuo.
export function soundscape(
  part: string,
  id: string,
  s: number,
  t: number,
  dt: number,
  course?: Course,
  camp?: Camp,
) {
  const crossed = (at: number) => s >= at && s - dt < at
  const beat = (period: number) => Math.floor(s / period) > Math.floor((s - dt) / period)
  if (course) {
    if (course.road) {
      const place = zone(part, course.distance)
      atmosphere(
        place.woods ? 'forest' : place.bridge ? 'bridge' : place.marina ? 'dock' : 'street',
        t,
      )
      if (part === 'casa' && beat(0.42)) fx('drizzle', Math.sin(t * 3) * 0.4)
      if ((place.bridge || place.marina) && beat(1.49)) fx('surf', -0.55)
      if (place.street && beat(6.31)) fx('horn', Math.cos(t))
      if (place.bridge && beat(0.94)) fx('plank')
    } else if (course.air) {
      atmosphere(part === 'vuelo' && course.final < 0.71 ? 'storm' : 'flight', t)
      if (part === 'despegue' && s < 4 && beat(0.75)) fx('enemy', -0.56)
      if (part === 'despegue' && course.h < 0.13 && beat(0.98)) fx('splash')
    } else {
      atmosphere(course.final > 0.7 ? 'marsh' : 'sea', t)
      if ([16.45, 36.45, 56.45].some(crossed)) fx('splash')
    }
    return
  }
  if (camp) {
    atmosphere(camp.hero.y < 211 ? 'dock' : 'camp', t)
    if (camp.walk && camp.hp > 0 && beat(0.32)) fx(camp.hero.y < 151 ? 'plank' : 'gravel')
    return
  }
  atmosphere(environment(part, id), t)
  const is = (...keys: string[]) => keys.includes(id)
  if (
    part === 'tormenta' ||
    is('desierto', 'pasada', 'bulto', 'motor', 'carga', 'polvo', 'amariza')
  )
    motor(
      'aire',
      id === 'motor' ? 0.3 + s * 0.22 : id === 'amariza' ? Math.max(0, 1 - s * 0.31) : 0.68,
    )
  else if (is('cayos', 'arranque', 'bahia')) motor('agua', 0.55)
  else if (is('perro', 'copiloto', 'calle') || (id === 'casa' && s < 1.9))
    motor('ruta', id === 'casa' ? Math.max(0.02, 1 - s * 0.65) : 0.5)
  else motor('')
  if (
    (is('espuma', 'salto') && crossed(id === 'salto' ? 2.32 : 0.35)) ||
    (id === 'amariza' && crossed(1.84))
  )
    fx('splash')
  if (id === 'llegadaBrian') {
    if (s < 2.58) motor('ruta', Math.max(0, 0.7 - 0.27 * s))
    if (crossed(2.47)) fx('door')
    if (crossed(4.25)) fx('shut')
  }
  if (id === 'carga' && crossed(0.7)) fx('paper')
  if (id === 'bino3' && crossed(1.68)) fx('cloth')
  if (id === 'perro' && crossed(0.55)) fx('bark')
  if (id === 'brinda' && crossed(0.58)) fx('metal')
  if (id === 'escalones' && crossed(2.95)) fx('pickup')
  if (id === 'casa' && crossed(1.81)) fx('unlatch')
  if (id === 'casa' && crossed(3.62)) fx('shut')
  if (id === 'puerta' && crossed(1.56)) fx('unlatch')
  if ((id === 'cuelga' && crossed(2.47)) || (id === 'cuelgam' && crossed(3.55))) fx('hangup')
  if (
    is('suben', 'bajan', 'escalones', 'sale', 'entra', 'pasarela', 'bino2', 'bino6') &&
    beat(0.33) &&
    !(id === 'escalones' && s > 2.27)
  )
    fx('plank')
  if (is('camp', 'trailer', 'baja', 'pickup') && beat(0.39)) fx('gravel')
  if (id === 'motor' && beat(0.76)) fx('enemy', -0.53)
  if (id === 'arriba' && crossed(0.9)) fx('knock')
}

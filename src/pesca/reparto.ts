import { box as b, actor } from '../arte'
import { type C, local, ink } from './taller'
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
  if (who === 'Jason' && pose === 'arma') {
    actor('duval', x, feet, 'aim', dir > 0 ? 3 : 1, t * 5, z * 1.06)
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

  if (who === 'Vecina') {
    actor('hamRae', x, feet, 'talk', dir > 0 ? 3 : 1, t * 6, z)
    return
  }
  const cal = who === 'Cal'
  const atlas = cal
    ? 'calKeys'
    : variant === 'herido'
      ? 'donHurt'
      : variant === 'polvo'
        ? 'donDust'
        : 'donKeys'
  const action =
    pose === 'anda'
      ? 'walk'
      : pose === 'pilota'
        ? 'helm'
        : pose === 'bebe'
          ? 'drink'
          : pose === 'cara'
            ? 'wipe'
            : pose === 'sueño'
              ? 'wound'
              : pose === 'paga' || pose === 'apunta'
                ? 'point'
                : pose === 'habla' || speaking
                  ? 'talk'
                  : 'idle'
  actor(
    atlas,
    x,
    feet,
    action,
    variant === 'frente' ? 0 : dir > 0 ? 3 : 1,
    t * (action === 'walk' ? 9 : action === 'idle' ? 3 : 5),
    z,
  )
}

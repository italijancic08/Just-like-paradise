import { armed, pistol } from './manos'
import { box as b, actor } from '../arte'
import { type C, local, ink } from './taller'
export type Role = 'Jason' | 'Cal' | 'Donnie' | 'Brian' | 'Lucía' | 'Kingfisher' | 'Vecina'
export type Pose =
  | 'quieto'
  | 'habla'
  | 'anda'
  | 'corre'
  | 'apunta'
  | 'llama'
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
  if (pose === 'corre' && (who === 'Donnie' || who === 'Jason')) {
    actor(
      who === 'Jason' ? 'duval' : 'donHurt',
      x,
      feet,
      'run',
      dir > 0 ? 3 : 1,
      t * 11,
      z * (who === 'Jason' ? 1.06 : 1),
    )
    return
  }
  if (pose === 'arma' && (who === 'Jason' || who === 'Kingfisher')) {
    const key = who === 'Jason' ? 'jfight' : variant === 'pañuelo' ? 'skipper' : 'hunter'
    armed(c, key, x, feet, z * (who === 'Jason' ? 1.06 : 1), dir, t * 5)
    return
  }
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
                    : pose === 'arma' || pose === 'paga'
                      ? 'use'
                      : 'idle'
    const atlas = girl ? 'hamLucia' : phone ? 'jh' : 'p0_0'
    actor(atlas, x, feet, action, dir > 0 ? 3 : 1, t * (pose === 'anda' ? 8 : 5), z * 1.06)
    local(c, x, feet, z)
    c.scale(dir, 1)
    if (phone && girl) {
      stroke(-8, -49, -12, -38, 8, '#bf4b29')
      stroke(-12, -39, 2, -60, 7, '#f3ac74')
      b(-1, -70, 8, 15, ink)
      b(0, -69, 6, 13, '#63768b')
      b(0, -69, 5, 6, '#343049')
      for (const [x, y] of [
        [0, -69],
        [0, -66],
        [3, -67],
      ]) {
        b(x, y, 2, 2, ink)
        b(x, y, 1, 1, '#b7d4e8')
      }
      b(3, -69, 1, 1, '#ffed9b')
      b(2, -62, 2, 2, '#98a5b6')
      b(-3, -62, 7, 5, '#ffc88d')
    }
    if (pose === 'arma') {
      local(c, 17, -45)
      pistol(true)
      c.restore()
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

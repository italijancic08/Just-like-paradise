import { actor, box as b, label, glow, poly as p } from '../arte'
import { fx } from '../audio'
import { type C, limit, ink, pink, gold, ice, mint, disc, line, rnd } from '../pesca/taller'
import { tip, vitals } from '../pesca/hud'
import { marker, goal } from './local'

export type Keys = (...keys: string[]) => boolean
type Point = { x: number; y: number }
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export class Walker {
  x = 318
  y = 254
  dir = 3
  move = false
  cycle = 0
  place(x: number, y: number) {
    this.x = x
    this.y = y
    this.move = false
  }
  step(dt: number, down: Keys, minY: number, maxY: number, speed = 112) {
    const dx = +down('d', 'arrowright') - +down('a', 'arrowleft'),
      dy = +down('s', 'arrowdown') - +down('w', 'arrowup')
    const length = Math.hypot(dx, dy)
    this.move = length > 0
    if (!length) return
    this.dir = dx > 0 ? 3 : dx < 0 ? 1 : dy < 0 ? 2 : 0
    this.cycle += dt * speed * 0.078
    this.x = limit(this.x + (dx * dt * speed) / length, 24, 616)
    this.y = limit(this.y + (dy * dt * speed * 0.77) / length, minY, maxY)
  }
  draw(t: number, z = 1.03, pose = 'idle') {
    actor(
      'duval',
      this.x,
      this.y,
      this.move ? 'walk' : pose,
      this.dir,
      this.move ? this.cycle : t * 5,
      z,
    )
  }
}
class Rival {
  hp = 3
  wind = 0
  cool = 0
  hurt = 0
  hit = 0
  age = 0
  dir = 1
  taken = false
  constructor(
    public x: number,
    public y: number,
    public key: string,
    public id: number,
  ) {
    this.cool = 0.43 + id * 0.3
  }
  draw(c: C, t: number, hero: Walker) {
    const alive = this.hp > 0
    if (!alive) {
      actor(this.key, this.x, this.y, 'fall', this.dir, Math.min(7, this.age * 14), 0.98)
      return
    }
    const walk = distance(this, hero) > 36
    const pose =
      this.hurt > 0 ? 'hit' : this.wind > 0 || this.hit > 0 ? 'punch' : walk ? 'walk' : 'idle'
    const f =
      this.hurt > 0
        ? 4
        : this.wind > 0
          ? 1
          : this.hit > 0
            ? 4 + (1 - this.hit / 0.23) * 3
            : walk
              ? t * 8
              : t * 3
    actor(this.key, this.x, this.y, pose, this.dir, f, 0.98)
    b(this.x - 16, this.y - 88, 32, 5, ink)
    b(this.x - 15, this.y - 87, this.hp * 10, 3, pink)
    if (this.wind > 0) {
      const k = 1 - this.wind / 0.57
      b(this.x - 15, this.y - 81, 30 * k, 2, gold)
      label('!', this.x, this.y - 93, 16, gold, true, 'Title')
    }
  }
}
export class Fight {
  foes = [
    new Rival(417, 261, 'kgreen', 0),
    new Rival(498, 291, 'kblue', 1),
    new Rival(553, 256, 'krust', 2),
  ]
  hp = 100
  stamina = 1
  gun = false
  ammo = 6
  reserve = 18
  attack = 0
  hurt = 0
  reload = 0
  dodge = 0
  dx = 0
  dy = 0
  guard = false
  clock = 0
  face = 3
  delay = 0
  notice = ''
  until = 0
  looted = 0
  cash = 0
  trace?: Point
  constructor(
    public hero: Walker,
    public capacity: number,
  ) {
    this.ammo = capacity
    hero.place(304, 257)
  }
  get alive() {
    return this.foes.filter((e) => e.hp > 0)
  }
  tell(text: string) {
    this.notice = text
    this.until = this.clock + 1.4
  }
  nearest(list: Rival[]) {
    return list.sort((a, b) => distance(this.hero, a) - distance(this.hero, b))[0]
  }
  damage(e: Rival, n: number, dir: number) {
    e.hp = Math.max(0, e.hp - n)
    e.hurt = 0.38
    e.cool = 0.67
    e.wind = e.hit = 0
    e.x = limit(e.x + dir * (n > 1 ? 21 : 10), 30, 610)
    fx(e.hp ? 'hit' : 'land')
    if (!e.hp) e.age = 0
  }
  step(dt: number, down: Keys, tap: Keys, mouse: Point) {
    this.clock += dt
    const h = this.hero
    this.hurt -= dt
    this.attack -= dt
    this.delay -= dt
    this.dodge -= dt
    if (this.hp <= 0) return
    const enemies = this.alive.sort((a, b) => distance(h, a) - distance(h, b)),
      nearest = enemies[0]
    if (!nearest) {
      this.gun = false
      this.guard = false
      this.attack = 0
      this.stamina = limit(this.stamina + dt * 0.17)
      for (const e of this.foes) e.age += dt
      h.step(dt, down, 245, 321, down('shift') ? 170 : 110)
      const target = this.nearest(this.foes.filter((e) => !e.taken))
      if (tap('e', 'enter')) {
        if (target && distance(h, target) < 48) {
          target.taken = true
          const amount = [14, 23, 18][target.id]
          this.looted += amount
          this.cash += amount
          fx('register')
          this.tell('Recogiste $' + amount)
        } else if (distance(h, { x: 115, y: 245 }) < 63) return 'leave'
      }
      return
    }
    if (tap('q') && this.attack <= 0) {
      this.gun = !this.gun
      this.reload = 0
      fx('metal')
    }
    this.guard = !this.gun && down('mouse', 'b') && this.attack <= 0 && this.stamina > 0.06
    if (tap(' ') && this.stamina > 0.2 && this.dodge <= 0) {
      const x = +down('d', 'arrowright') - +down('a', 'arrowleft')
      const y = +down('s', 'arrowdown') - +down('w', 'arrowup')
      const mag = Math.hypot(x, y) || 1
      this.dx = x || y ? x / mag : Math.sign(h.x - nearest.x) || 1
      this.dy = y / mag
      if (!x && !y && (h.x < 68 || h.x > 572)) {
        this.dx = 0
        this.dy = h.y < 284 ? 1 : -1
      }
      this.dodge = 0.48
      this.stamina -= 0.2
      fx('cloth')
    }
    if (this.dodge > 0.22) {
      h.x = limit(h.x + this.dx * 225 * dt, 24, 616)
      h.y = limit(h.y + this.dy * 176 * dt, 245, 321)
    } else if (this.hurt < 0.14)
      h.step(dt, down, 245, 321, this.guard ? 56 : down('shift') ? 150 : 101)
    this.stamina = limit(this.stamina + dt * (this.guard ? 0.04 : 0.17))
    if (this.attack <= 0) this.face = (this.gun ? mouse.x : nearest.x) < h.x ? 1 : 3
    const sign = this.face === 1 ? -1 : 1
    if (this.reload > 0) {
      this.reload -= dt
      if (this.reload <= 0) {
        const n = Math.min(this.capacity - this.ammo, this.reserve)
        this.ammo += n
        this.reserve -= n
        fx('metal')
      }
    }
    if (
      tap('fire', 'j') &&
      this.attack <= 0 &&
      this.reload <= 0 &&
      this.hurt <= 0 &&
      this.dodge < 0.25
    ) {
      if (this.gun) {
        if (!this.ammo) {
          fx('metal')
          this.tell(this.reserve ? 'R   Recargar' : 'Q   Volver a los puños')
        } else {
          this.ammo--
          this.attack = 0.74
          fx('shot')
          this.trace = { ...mouse }
          const angle = Math.atan2(mouse.y - h.y + 47, mouse.x - h.x)
          // El rival más cercano en el cono absorbe el impacto principal.
          let direct = true
          for (const e of enemies) {
            const delta = Math.atan2(e.y - h.y + 4, e.x - h.x) - angle
            const range = distance(h, e)
            if (
              (Math.cos(delta) > 0 && Math.abs(Math.sin(delta)) * range < 21 + range * 0.12) ||
              (range < 46 && sign * (e.x - h.x) > 0)
            ) {
              this.damage(e, direct ? (range < 241 ? 3 : 2) : 1, sign)
              direct = false
            }
          }
        }
      } else {
        this.attack = 0.36
        this.guard = false
        fx('cloth')
        if (distance(h, nearest) < 60) {
          if (distance(h, nearest) > 36) h.x = limit(h.x + sign * 10, 24, 616)
          this.damage(nearest, nearest.wind > 0 ? 2 : 1, sign)
        }
      }
    }
    // Procesar la recarga después del disparo si llegan en el mismo cuadro.
    if (this.gun && tap('r') && this.reload <= 0 && this.ammo < this.capacity && this.reserve > 0) {
      this.reload = 1.23
      fx('reload')
    }
    for (const e of this.foes) {
      if (e.hp === 0) {
        e.age += dt
        continue
      }
      e.dir = h.x < e.x ? 1 : 3
      e.cool -= dt
      e.hurt -= dt
      e.hit -= dt
      if (e.hurt > 0 || e.hit > 0) continue
      const d = distance(h, e)
      if (e.wind > 0) {
        e.wind -= dt
        if (e.wind <= 0) {
          e.hit = 0.23
          e.cool = 1.3
          if (d < 54 && this.dodge <= 0.2 && this.hurt <= 0) {
            if (this.guard) {
              e.hurt = 0.38
              this.stamina = Math.max(0, this.stamina - 0.16)
              fx('metal')
            } else {
              this.hp = Math.max(0, this.hp - 20)
              this.hurt = 0.48
              fx('damage')
              h.x = limit(h.x + (e.dir === 1 ? -10 : 10), 24, 616)
            }
          } else fx('cloth')
        }
      } else if (d < 41 && e.cool < 0 && this.delay <= 0) {
        e.wind = 0.57
        this.delay = 0.89
        fx('tug')
      } else if (d > 34) {
        const speed = (57 + e.id * 6) * dt
        e.x += ((h.x - e.x) * speed) / d
        e.y += ((h.y - e.y) * speed) / d
      }
      for (const other of this.foes) {
        if (other === e || other.hp <= 0) continue
        const gap = distance(e, other)
        if (gap < 33) {
          const f = ((33 - gap) * 0.23) / Math.max(1, gap)
          e.x += (e.x - other.x) * f
          e.y += (e.y - other.y) * f
        }
      }
      e.x = limit(e.x, 21, 619)
      e.y = limit(e.y, 245, 321)
    }
  }
  draw(c: C, t: number, mouse: Point) {
    const h = this.hero,
      alive = this.alive
    const out = !alive.length
    const renderHero = () => {
      if (!this.hp) actor('ride', h.x, h.y, 'fall', this.face, 7, 1)
      else if (out) h.draw(t)
      else if (this.hurt > 0.18) actor('ride', h.x, h.y, 'hit', this.face, 4, 1.04)
      else if (this.reload > 0)
        actor('jfight', h.x, h.y, 'reload', this.face, (1 - this.reload / 1.23) * 7, 1.04)
      else if (this.gun) {
        const flash = this.attack > 0.62
        actor('ride', h.x, h.y, 'shotgun', this.face, flash ? 2 : 0, 1.04)
        if (flash && this.trace) {
          const x = h.x + (this.face === 1 ? -46 : 46),
            y = h.y - 53
          glow(x, y, 37, '#ffac49')
          for (let i = 0; i < 5; i++)
            line(
              c,
              x,
              y,
              this.trace.x + rnd(i) * 16 - 8,
              this.trace.y + rnd(2 + i) * 16 - 8,
              1,
              '#ffdd885e',
            )
        }
      } else if (this.guard || this.dodge > 0.19 || this.attack > 0)
        actor(
          'ride',
          h.x,
          h.y,
          this.attack > 0 ? 'punch' : 'guard',
          this.face,
          this.attack > 0 ? (1 - this.attack / 0.36) * 7.99 : t * 4,
          1.05,
        )
      else {
        h.dir = this.face
        h.draw(t)
      }
    }
    for (const e of this.foes) if (!e.hp) e.draw(c, t, h)
    const people = alive.map((e) => ({ y: e.y, draw: () => e.draw(c, t, h) }))
    people.push({ y: h.y, draw: renderHero })
    people.sort((a, b) => a.y - b.y).forEach((a) => a.draw())
    if (this.hurt > 0.29) b(0, 0, 640, 360, '#ef174635')
    vitals(this.hp, this.stamina)
    if (!this.hp) return
    if (out) {
      const near = this.foes.some((e) => !e.taken && distance(e, h) < 48)
      const home = distance(h, { x: 115, y: 245 }) < 63
      marker(115, 173, t)
      for (const e of this.foes)
        if (!e.taken && e.age > 0.6) {
          glow(e.x, e.y - 25, 17, '#ffc65d64')
          label('$', e.x, e.y - 25, 14, gold, true)
        }
      b(401, 12, 135, 22, ink)
      label('Recogido    $' + this.cash, 468, 27, 11, mint, true)
      tip(
        c,
        near
          ? 'E   Registrar al Kingfisher'
          : home
            ? 'E   Volver a la moto'
            : this.looted === 3
              ? 'E   Usar la moto'
              : 'Acercate a los caídos para recoger dinero.',
        gold,
      )
      goal(c, 'VOLVÉ A LA MOTO')
    } else {
      b(384, 12, 154, 22, ink)
      label(
        this.gun
          ? this.reload > 0
            ? 'Recargando…'
            : 'Moreland 850    ' + this.ammo + ' / ' + this.reserve
          : 'Puños    ·    Q  Escopeta',
        461,
        27,
        11,
        gold,
        true,
      )
      if (this.gun) {
        for (const side of [-1, 1]) {
          b(mouse.x + side * 9 - 2, mouse.y, 5, 1, ice)
          b(mouse.x, mouse.y + side * 9 - 2, 1, 5, ice)
        }
        disc(c, mouse.x, mouse.y, 1.6, pink)
      }
      if (this.clock < 8 || this.gun)
        tip(
          c,
          this.gun
            ? 'Clic   Disparar    R   Recargar\nQ   Guardar escopeta'
            : 'Clic   Golpear    Clic der.   Bloquear\nEspacio   Esquivar    Q   Escopeta',
        )
      else if (this.foes.some((e) => e.wind > 0)) tip(c, '¡Bloqueá o esquivá el cuchillo!', gold)
      goal(c, 'DEFENDETE DE LOS KINGFISHERS    /    ' + alive.length)
    }
    if (this.until > this.clock) {
      b(241, 17, 158, 23, ink)
      label(this.notice, 320, 32, 11, mint, true)
    }
  }
}

import { Focus } from '../habilidad'
import { type Injury, type Impact, Burst, fallen, marks } from './impactos'
import { sightMark } from '../miras'
import { actor, box as b, label, glow } from '../arte'
import { fx } from '../audio'
import { type C, limit, ink, pink, gold, mint, line, rnd } from '../pesca/taller'
import { tip, vitals } from '../pesca/hud'
import { marker, goal, rifle, shotgun } from './local'

export type Keys = (...keys: string[]) => boolean
type Point = { x: number; y: number }
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export class Walker {
  x = 318
  y = 254
  dir = 3
  move = false
  running = false
  cycle = 0
  place(x: number, y: number) {
    this.x = x
    this.y = y
    this.move = this.running = false
  }
  step(dt: number, down: Keys, minY: number, maxY: number, speed = 112) {
    const dx = +down('d', 'arrowright') - +down('a', 'arrowleft'),
      dy = +down('s', 'arrowdown') - +down('w', 'arrowup')
    const length = Math.hypot(dx, dy)
    this.move = length > 0
    this.running = this.move && speed >= 145
    if (!length) return
    this.dir = dx > 0 ? 3 : dx < 0 ? 1 : dy < 0 ? 2 : 0
    this.cycle += dt * speed * (this.running ? 0.065 : 0.078)
    this.x = limit(this.x + (dx * dt * speed) / length, 24, 616)
    this.y = limit(this.y + (dy * dt * speed * 0.77) / length, minY, maxY)
  }
  draw(t: number, z = 1.03, pose = 'idle') {
    actor(
      'duval',
      this.x,
      this.y,
      this.move ? (this.running ? 'run' : 'walk') : pose,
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
  origin?: Point
  dir = 1
  injury: Injury = { bruises: 0, pellets: 0 }
  constructor(
    public x: number,
    public y: number,
    public key: string,
    public id: number,
  ) {
    this.cool = 0.43 + id * 0.3
  }
  draw(c: C, t: number, hero: Walker, focus: Focus) {
    const gap = distance(this, hero)
    const walk = gap > 36
    const pose =
      this.hurt > 0
        ? 'hit'
        : this.wind > 0 || this.hit > 0
          ? 'punch'
          : walk
            ? gap > 120
              ? 'run'
              : 'walk'
            : 'idle'
    const f =
      this.hurt > 0
        ? 4
        : this.wind > 0
          ? 1
          : this.hit > 0
            ? 4 + (1 - this.hit / 0.23) * 3
            : walk
              ? t * (pose === 'run' ? 10 : 8)
              : t * 3
    focus.enemy(c, this.x, this.y, () => actor(this.key, this.x, this.y, pose, this.dir, f, 0.98))
    marks(c, this, pose, f)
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
  focus = new Focus()
  foes = [
    new Rival(417, 261, 'kgreen', 0),
    new Rival(498, 291, 'kblue', 1),
    new Rival(553, 256, 'krust', 2),
  ]
  hp = 100
  stamina = 1
  gun = false
  wheel=false
  private choice=false
  private origin: Point={x:0,y:0}
  get rifle(){return this.capacity>=20}
  get cycle(){return this.rifle?0.155:0.74}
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
  bursts: Burst[] = []
  trace?: Point
  constructor(
    public hero: Walker,
    public capacity: number,
  ) {
    if(this.rifle) this.reserve=60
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
  drawFallen(c: C) {
    const down = this.foes.filter((e) => !e.hp).sort((a, b) => a.y - b.y)
    for (const layer of ['floor', 'body', 'piece'] as const)
      for (const e of down) fallen(c, e, layer)
  }
  private land(e: Rival, dir: number) {
    e.age = 0
    e.origin = { x: e.x, y: e.y }
    // Reservar espacio en el asfalto cuando varios rivales caen en el mismo sitio.
    const others = this.foes.filter((r) => r !== e && !r.hp)
    let best = Infinity,
      x = e.x,
      y = e.y
    for (const slide of [0, 20, 42, 64]) {
      const px = limit(e.x + dir * (slide + (e.injury.loss ? 30 : 14)), 42, 598)
      for (let py = 245; py <= 321; py += 2) {
        const cost = slide * 1.25 + Math.abs(py - e.y)
        if (cost >= best || others.some((r) => Math.abs(px - r.x) < 76 && Math.abs(py - r.y) < 26))
          continue
        best = cost
        x = px
        y = py
      }
    }
    e.x = x
    e.y = y
  }
  damage(e: Rival, n: number, dir: number, impact: Impact) {
    this.bursts.push(new Burst(e.x, e.y, dir, impact, Math.floor(this.clock * 60) + e.id))
    e.hp = Math.max(0, e.hp - n)
    const injury = e.injury
    if (impact === 'punch') injury.bruises++
    else if (impact === 'spread') injury.pellets = Math.min(10, injury.pellets + 5)
    else injury.loss = impact
    if (!e.hp) e.dir = dir > 0 ? 3 : 1
    e.hurt = 0.38
    e.cool = 0.67
    e.wind = e.hit = 0
    if (e.hp) e.x = limit(e.x + dir * (n > 1 ? 21 : 10), 30, 610)
    else this.land(e, dir)
    fx(e.hp ? 'hit' : 'land')
  }
  step(dt: number, down: Keys, tap: Keys, mouse: Point) {
    if(this.hp>0 && this.alive.length && (this.wheel || tap('q'))){
      if(!this.wheel){
        this.wheel=true
        this.choice=!this.gun
        this.origin={...mouse}
        fx('ui')
      }
      if(Math.abs(mouse.x-this.origin.x)>3){
        this.choice=mouse.x>320
        this.origin={...mouse}
      }
      if(down('a','arrowleft'))this.choice=false
      if(down('d','arrowright'))this.choice=true
      if(down('q')) return
      this.wheel=false
      if(this.gun!==this.choice){
        this.gun=this.choice
        this.attack=this.reload=0
        if(!this.gun)this.focus.active=false
        fx('metal')
      }
      return
    }
    this.clock += dt
    for (const burst of this.bursts) burst.age += dt
    while (this.bursts.length && this.bursts[0].age > 0.5) this.bursts.shift()
    const h = this.hero
    this.hurt -= dt
    this.attack -= dt
    this.delay -= dt
    this.dodge -= dt
    if (this.hp <= 0) return
    const enemies = this.alive.sort((a, b) => distance(h, a) - distance(h, b)),
      nearest = enemies[0]
    if (!nearest) {
      // Dejar terminar el retroceso o el último golpe antes de guardar el arma.
      if (this.attack <= 0) this.gun = false
      this.guard = false
      this.stamina = limit(this.stamina + dt * 0.17)
      for (const e of this.foes) e.age += dt
      h.step(dt, down, 245, 321, down('shift') ? 170 : 110)
      if (tap('e', 'enter') && distance(h, { x: 115, y: 245 }) < 63) return 'leave'
      return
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
      (tap('fire','j') || (this.rifle && this.gun && this.ammo>0 && down('fire','j'))) &&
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
          this.attack = this.cycle
          fx('shot')
          this.trace = { ...mouse }
          // Proyectar la mira sobre la silueta, de la gorra hasta las piernas.
          // Los perdigones secundarios dejan marcas en los rivales que siguen de pie.
          const aimX = Math.max(1, Math.abs(mouse.x - h.x)),
            muzzle = h.y - 47
          let direct = true
          for (const e of enemies) {
            const dx = (e.x - h.x) * sign
            if (dx <= 0) continue
            const range = distance(h, e)
            const height = e.y - (muzzle + ((mouse.y - muzzle) * dx) / aimX)
            const spread = this.rifle?2:6 + 0.12 * range
            const overTarget = Math.abs(mouse.x - e.x) < 16 && mouse.y >= e.y - 82 && mouse.y <= e.y
            if (overTarget || (height >= 10 - spread && height <= 76 + spread) || range < 46) {
              const close = (direct || e.hp === 1) && range <= 100
              const zone = overTarget ? e.y - mouse.y : height
              const impact = !close ? 'spread' : zone >= 55 ? 'head' : zone <= 25 ? 'leg' : 'arm'
              if(this.rifle){
                this.damage(e,2,sign,'spread')
                break
              }
              this.damage(e, direct ? (range < 241 ? 3 : 2) : 1, sign, impact)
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
          this.damage(nearest, nearest.wind > 0 ? 2 : 1, sign, 'punch')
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
      else if (out && this.attack <= 0) h.draw(t)
      else if (this.hurt > 0.18) actor('ride', h.x, h.y, 'hit', this.face, 4, 1.04)
      else if (this.reload > 0)
        actor('ride', h.x, h.y, 'loadShell', this.face, (1 - this.reload / 1.23) * 7.99, 1.04)
      else if (this.gun) {
        const flash = this.attack > this.cycle*0.78
        const firing = this.attack > 0
        actor(
          'ride',
          h.x,
          h.y,
          firing ? 'shotgun' : h.move ? 'carryWalk' : 'carryIdle',
          this.face,
          firing ? (1 - this.attack / this.cycle) * 7.99 : h.move ? h.cycle : t * 3,
          1.04,
        )
        if(this.rifle){
          // La culata, el cajón y el cargador acompañan la postura de ambas manos.
          const sign=this.face===1?-1:1
          const kick=firing && this.attack/this.cycle>0.45 && this.attack/this.cycle<0.88
          c.save()
          c.translate(Math.round(h.x),Math.round(h.y))
          c.scale(sign,1)
          c.translate(firing?(kick?-11:-9):-12, firing?-49:-47)
          c.rotate(firing?(kick?-0.1:0):0.39)
          b(0,0,16,6,ink)
          b(1,1,13,3,'#546174')
          b(2,2,6,1,'#a1b3b9')
          b(16,-1,14,3,ink)
          b(17,0,10,1,'#93a6bc')
          b(18,-4,6,4,ink)
          b(19,-3,4,2,'#6e94a8')
          b(24,5,5,this.capacity===30?10:8,ink)
          b(25,6,3,this.capacity===30?8:6,'#a07855')
          b(38,0,8,3,'#c89b5d')
          for(let i=0;i<3;i++)b(39+2*i,1,1,2,ink)
          c.restore()
        }
        if (flash && this.trace) {
          const recoil = this.attack < this.cycle*0.88 ? 2 : 0,
            x = h.x + (this.face === 1 ? -1 : 1) * (46 - recoil),
            y = h.y - 49 - recoil
          glow(x, y, 37, '#ffac49')
          for (let i = 0; i < (this.rifle?1:5); i++)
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
    this.drawFallen(c)
    const people = alive.map((e) => ({ y: e.y, draw: () => e.draw(c, t, h, this.focus) }))
    people.push({ y: h.y, draw: renderHero })
    people.sort((a, b) => a.y - b.y).forEach((a) => a.draw())
    for (const burst of this.bursts) burst.draw()
    if (this.hurt > 0.29) b(0, 0, 640, 360, '#ef174635')
    if (!out) this.focus.filter(c)
    vitals(this.hp, this.stamina, this.focus.energy, this.focus.active)
    if (!this.hp) return
    if (out) {
      const home = distance(h, { x: 115, y: 245 }) < 63
      marker(115, 173, t)
      if (home) tip(c, 'E   Volver a la moto', gold)
      goal(c, 'VUELVE A LA MOTO')
    } else {
      b(384, 12, 154, 22, ink)
      label(
        this.gun
          ? this.reload > 0
            ? 'Recargando…'
            : (this.rifle?'Fusil C-20    ':'Moreland 850    ') + this.ammo + ' / ' + this.reserve
          : 'Puños    ·    Q  Armas',
        461,
        27,
        11,
        gold,
        true,
      )
      if (this.gun) sightMark(c, mouse, this.rifle?'pistol':'shotgun', limit((this.attack/this.cycle - 0.65) / 0.35))
      if (this.focus.active) tip(c, 'Habilidad especial activa', '#efd8ff')
      else if (this.clock < 8 || this.gun)
        tip(
          c,
          this.gun
            ? 'Clic   Disparar    R   Recargar\nMantén Q   Rueda de armas\nMantén el clic derecho o X para ralentizar el tiempo.'
            : 'Clic   Golpear    Clic der.   Bloquear\nEspacio   Esquivar    Q   Rueda de armas',
        )
      else if (this.foes.some((e) => e.wind > 0)) tip(c, '¡Bloquea o esquiva el cuchillo!', gold)
      goal(c, 'DEFIÉNDETE DE LOS KINGFISHERS    /    ' + alive.length)
    }
    if (this.until > this.clock) {
      b(241, 17, 158, 23, ink)
      label(this.notice, 320, 32, 11, mint, true)
    }
    if(this.wheel){
      b(0,0,640,360,'#110e234f')
      for(const sign of [-1,1]){
        const a=sign===1?0:Math.PI, selected=this.choice===(sign===1)
        c.beginPath()
        c.arc(320,175,130,a-1.54,a+1.54)
        c.arc(320,175,48,a+1.54,a-1.54,true)
        c.closePath()
        c.fillStyle=selected?'#523a6bf5':'#101427ee'
        c.fill()
        if(selected){c.strokeStyle='#e1abff';c.lineWidth=3;c.stroke()}
      }
      for(let i=0;i<4;i++){
        b(211+i*10,153+Math.abs(1-i)*2,9,15,'#ffdfbb')
        b(211+i*10,166,9,6,'#d49065')
      }
      b(213,172,35,10,'#ffca96')
      b(223,169,27,6,'#ffdfbb')
      b(218,182,25,5,'#cb825a')
      if(this.rifle)rifle(c,371,162,0.46,this.capacity===30)
      else shotgun(c,370,162,0.46,this.capacity===8)
      label('A   Puños',230,206,12,'#fff3e6',true)
      label(this.rifle?'Fusil C-20   D':'Moreland   D',411,206,12,'#fff3e6',true)
      label(this.ammo+' / '+this.reserve,411,222,11,gold,true)
      b(277,157,86,37,ink)
      label('SUELTA Q',320,180,14,'#fff3e6',true,'Title')
    }
  }
}

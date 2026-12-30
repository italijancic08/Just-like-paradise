import { script, type Shot } from './guion'
import { box as b, label } from '../arte'
import { type C, roundedPath, gold, mint, ice, pink, disc, limit, local, line } from './taller'

// El reloj pertenece al montaje y se congela con la pausa. Sin controles.
export function phone(c: C, group: string, shot: Shot, s: number, t: number) {
  const [dur, id] = shot
  const sms = id === 'sms',
    morning = group === 'manana'
  if (group !== 'llamada' && !(morning && ['chuck', 'cuelgam', 'sms'].includes(id))) return
  if (id === 'casa') return
  const ring = id === 'escalones' && s < 2.95
  const dial = id === 'chuck' && s < 0.94
  const end = (id === 'cuelga' && s > dur - 0.93) || (id === 'cuelgam' && s > dur - 0.56)
  const entrance = id === 'escalones' || id === 'chuck' || sms ? limit(s / 0.32) : 1
  const exit = end || sms ? limit((dur - s) / 0.32) : 1
  const known = !['escalones', 'puerta', 'central'].includes(id)
  if (sms) return message(c, 'Donnie', shot[3] || '', s, dur)
  const name = morning ? 'Chuck' : known ? 'Lucía' : 'Hamlet'
  const shots = script[group]
  const start = shots.findIndex((q) => q[1] === (morning ? 'chuck' : 'escalones'))
  const now = shots.indexOf(shot)
  const sec = Math.max(
    0,
    Math.floor(
      shots.slice(start, now).reduce((total, q) => total + q[0], s) - (morning ? 0.94 : 2.95),
    ),
  )
  const clock =
    String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0')
  card(c, name, clock, ring, dial, end, t, Math.min(entrance, exit), !morning)
}

export function message(
  c: C,
  name: string,
  text: string,
  s: number,
  dur: number,
  incoming = false,
) {
  if (s < 0 || s >= dur) return
  const exit = limit((dur - s) / 0.32)

  local(c, 616, 299 + 92 * (1 - Math.min(limit(s / 0.22), exit)) ** 3)
  const pill = (w: number, y: number, h: number, col: string) => {
    c.fillStyle = col
    roundedPath(c, -w, y, w, h, 10)
    c.fill()
  }
  pill(223, -75, 46, '#3b302ce6')
  const words = text.split(' ')
  let row = '',
    y = -57
  c.font = '10px Space'
  for (const word of words) {
    if (c.measureText(row + word).width > 202) {
      label(row, -212, y, 10, ice)
      row = ''
      y += 14
    }
    row += word + ' '
  }
  label(row, -212, y, 10, ice)
  pill(87, -25, 21, '#fff8ed')
  label((incoming ? '←  ' : '➜  ') + name, -44, -10, 11, '#3b302c', true)
  c.restore()
}
export function outgoing(c: C, name: string, elapsed: number, remaining: number, answered=false) {
  const sec = Math.max(0, Math.floor(elapsed - (answered?0:0.94)))
  const clock =
    String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0')
  card(
    c,
    name,
    clock,
    false,
    !answered && elapsed < 0.94,
    remaining < 0.56,
    elapsed,
    limit(Math.min(elapsed, remaining) / 0.32),
    false,
  )
}
export function incoming(c:C,name:string,t:number){
  card(c,name,'',true,false,false,t,limit(t/0.25),false)
}
function avatar(c:C, name:string, t:number){
  const lucia=name==='Lucía', brian=name==='Brian', chuck=name==='Chuck'
  const hair=lucia?'#372135':brian?'#d6ccc1':chuck?'#935137':'#4b2c39'
  const skin=lucia?'#df9569':brian?'#e5ad82':'#ffc395'
  const accent=lucia?'#ff82af':brian?'#86ddd0':chuck?'#ffb65a':'#b8a1ff'
  local(c,27,28)
  disc(c,0,0,16,'#373457')
  b(-7,10,14,5,accent)
  b(-10,-8,20,lucia?19:12,hair)
  b(-7,-12,14,8,hair)
  b(-8,-6,16,12,skin)
  b(-6,5,12,4,skin)
  b(-9,-8,18,3,hair)
  if(lucia){
    b(-8,-6,4,4,hair)
    b(-6,-7,5,3,hair)
    for(const dx of [-10,8])b(dx,4,2,4,gold)
  }else if(brian || chuck){
    b(-7,4,14,4,hair)
    b(-5,7,10,3,hair)
    if(chuck){b(-10,-10,19,5,'#d55542'); b(-12,-6,20,2,'#841d34')}
  }else{
    b(-5,-13,5,5,hair); b(2,-11,7,4,hair)
    b(-6,3,3,1,'#b16659')
  }
  for(const dx of [-5,3]){
    b(dx-1,-4,4,1,'#633943')
    b(dx,-2,2,t%3.6<0.14?1:3,'#2e1e33')
    if(brian){b(dx-2,-2,6,4,'#221e36');b(dx-1,-2,2,1,ice)}
  }
  b(-1,1,2,2,'#bc785a')
  b(-2,5,5,1,lucia?'#b53959':'#692a33')
  c.restore()
}
function card(
  c: C,
  name: string,
  clock: string,
  ring: boolean,
  dial: boolean,
  end: boolean,
  t: number,
  slide: number,
  hamlet: boolean,
) {
  const accent = end ? pink : mint
  local(c, 454 + 190 * (1 - slide) ** 2, 248 + (ring ? Math.sin(t * 38) : 0))
  roundedPath(c, 0, 0, 174, 55, 10)
  c.fillStyle = '#090e20f5'
  c.fill()
  c.strokeStyle = '#a6c1d889'
  c.lineWidth = 1
  c.stroke()
  if (ring) disc(c, 27, 28, 18 + 3 * Math.sin(t * 9), '#50ffc645')
  disc(c, 27, 28, 16, end ? '#a73154' : '#196555')
  if (!end) {
    disc(c, 27, 28, 18, accent)
    disc(c, 27, 28, 16, '#35425d')
    if (hamlet && name==='Hamlet') {
      c.save()
      c.beginPath()
      c.arc(27, 28, 16, 0, Math.PI * 2)
      c.clip()
      b(10, 11, 34, 26, '#e4ac80')
      disc(c, 35, 20, 5, '#ffe095')
      b(10, 26, 34, 21, '#4d4954')
      b(16, 20, 9, 17, '#7a6b66')
      b(14, 17, 13, 6, '#35324a')
      b(16, 19, 9, 2, gold)
      for (let i = 0; i < 7; i++) b(12 + i * 5, 28, 3, 3, '#dfc29a')
      b(10, 33, 34, 12, '#191e34')
      label('H', 27, 42, 9, ice, true)
      c.restore()
    } else avatar(c,name,t)
  } else {
    local(c, 27, 28, 1, end ? -0.8 : 0)
    line(c, -6, -6, -4, 1, 4, ice)
    line(c, -4, 1, 1, 6, 4, ice)
    line(c, 1, 6, 7, 7, 4, ice)
    b(-8, -9, 7, 7, ice)
    b(3, 3, 7, 7, ice)
    c.restore()
  }
  label(name, 51, 23, 14, ice)
  label(
    end ? 'Finalizada' : ring ? 'Llamada entrante' : dial ? 'Llamando…' : 'En línea   ' + clock,
    51,
    41,
    10,
    accent,
  )
  if (!end)
    for (let i = 0; i < 4; i++) {
      const h = 4 + i * 2 + Math.sin(t * 8 + i) * 3
      b(149 + i * 4, 23 - h, 2, h, accent)
    }
  c.restore()
}

export function donnieCall(c: C, name: string, ringing: boolean, t: number) {
  const seconds = Math.floor(t)
  const clock = [Math.floor(seconds / 60), seconds % 60]
    .map((v) => String(v).padStart(2, '0'))
    .join(':')
  c.save()
  c.translate(-2, -9)
  card(c, name, clock, ringing, false, false, t, ringing ? limit(t / 0.22) : 1, false)
  c.restore()
}

import { box as b, label as l, glow, poly as p } from '../arte'
import { fx } from '../audio'
import { front } from '../vehiculos'
import { type C, ice, gold, mint, pink, ink, limit } from '../pesca/taller'
import type { Course } from '../pesca/recorrido'

const exits=5
export class Escape {
  passed=0
  score=0
  notice=''
  until=0
  // Si se pierde una salida, la señal siguiente vuelve a pedir el mismo lado.
  get side(){return this.passed>=exits ? 0 : this.score%2 ? 1 : -1}
  get next(){return 5.5+5*this.passed}
  get free(){return this.score>=3}
  get caught(){return this.score+exits-this.passed<3}
  step(r:Course) {
    if(this.free || !this.side || r.distance<this.next || r.wrecked) return
    const ok=r.x*this.side>0.09 && r.speed*76>=60
    if(ok) this.score++
    this.notice=ok?'Patrulla perdida':r.speed*76<60?'Demasiado lento':'Salida perdida'
    this.passed++
    this.until=r.time+1.08
    fx(ok?'access':'notice')
  }
  draw(c:C,r:Course) {
    const t=r.time, s=this.side
    const flick=Math.sin(t*11)>0
    glow(0,270,152,flick?'#fd375b91':'#2668ff99')
    glow(640,270,152,flick?'#2668ff99':'#fd375b91')
    b(228,9,184,52,ink)
    c.save()
    c.beginPath()
    c.rect(231,12,178,46)
    c.clip()
    b(231,12,178,46,'#915e66')
    b(231,29,178,31,'#484359')
    p('#bbb5a6',302,29,305,29,271,59,262,59)
    p('#bbb5a6',340,29,343,29,376,59,367,59)
    for(let i=2;i>=this.score;i--){
      const x=320+(i-1)*53+Math.sin(t*1.6+i)*10-r.x*14
      front(c,x,52,0.15+0.06*(1.4-r.speed),t+i,true)
    }
    c.restore()
    b(235,62,170,17,'#0d1427ee')
    l('PATRULLAS  '+(3-this.score)+'    /    SALIDA  '+Math.min(5,this.passed+1)+' DE 5',320,74,9,ice,true)
    if(!s) return
    const x=320+s*157, q=limit(1-(this.next-r.distance)/5)
    const color=r.x*s>0.09 && r.speed*76>=60?mint:gold
    const u=1-q
    b(x-58,152,116,32,'#110e22e6')
    l((s<0?'← IZQUIERDA':'DERECHA →')+'  '+Math.ceil((this.next-r.distance)*20)+' m',x,169,11,color,true)
    b(x-52,175,104,4,'#51374a')
    b(x-52,175,q*104,4,color)
    const y=198+16*q
    p(color,x-22*s,y-4,x+5*s,y-4,x+5*s,y-11,x+23*s,y,x+5*s,y+11,x+5*s,y+4,x-22*s,y+4)
    b(151,324,338,25,'#101328e6')
    l(t<this.until && u>0.42?this.notice:'Toma 3 salidas por el lado indicado a 60 km/h o más',320,341,11,ice,true)
  }
}

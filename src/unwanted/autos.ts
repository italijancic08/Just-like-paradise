import { box as b, poly as p, label, glow } from '../arte'
import { type C, ice, gold, ink, line, local, disc, rnd } from '../pesca/taller'

export const paints = [
  ['Azul laguna', '#2879ae', '#6fd6e8', '#1e4069'],
  ['Verde menta', '#24a68a', '#92ecc9', '#165065'],
  ['Ciruela', '#824291', '#df8dd3', '#4b2c64'],
  ['Amarillo solar', '#e19a21', '#ffdf6e', '#92462a'],
]
const finish = (i: number) => paints[i] ?? (i === -3
  ? ['Lote', '#678b8e','#a6b6ab','#344954']
  : i === -2
  ? ['Cal', '#c6a374','#f9e3af','#824e41']
  : ['Phoenix', '#bf3439','#ff8558','#771d35'])

function wheel(c: C,x: number,t: number) {
  disc(c,x,-21,24,ink)
  disc(c,x,-21,17,'#b8b5b0')
  disc(c,x,-21,14,'#39384b')
  for(let k=0;k<5;k++) {
    const a=t+1.257*k
    line(c,x,-21,x+Math.sin(a)*14,-21+Math.cos(a)*14,3,ice)
  }
  disc(c,x,-21,5,'#878697')
}

// El -2 identifica el sedán de Cal, el -1 la pintura de incautación.
export function side(c:C,x:number,y:number,z:number,i:number,travel=0,damage=0) {
  local(c,x,y,z)
  const [,base,light,dark]=finish(i), cal=i<=-2
  b(-146,-5,294,9,'#110d22b3')
  p(ink,-151,-19,-149,-55,-89,-62,-56,-95,18,-95,66,-65,138,-56,151,-45,148,-17)
  p(base,-147,-22,-145,-52,-86,-59,-54,-92,17,-92,66,-61,137,-53,147,-44,144,-21)
  p(ink,-77,-60,-51,-89,15,-89,57,-61)
  p('#365170',-70,-63,-48,-86,13,-86,48,-63)
  p('#8bc3cb',-45,-85,0,-85,-32,-63,-58,-63)
  b(cal?-20:-37,-89,5,31,base)
  p(light,-143,-52,-83,-60,65,-61,137,-53,138,-49,64,-55,-79,-54)
  b(-144,-39,290,12,dark)
  b(-144,-40,290,2,cal?ice:gold)
  b(-148,-50,13,9,'#ff5047')
  b(132,-49,14,9,ice)
  b(-153,-32,18,9,'#b3acb2')
  b(132,-32,18,9,'#b3acb2')
  b(-29,-52,13,3,ink)
  b(35,-59,13,6,dark)
  if(cal) b(-68,-52,12,3,ink)
  else {
    b(-144,-66,9,14,ink)
    b(-157,-69,51,6,ink)
    b(-157,-70,49,2,light)
    label('PHOENIX',0,-30,9,ice,true,'Title')
    for(let j=0;j<3;j++) b(51+j*6,-49,4,7,dark)
  }
  for(const a of [-97,96]) wheel(c,a,travel)
  scars(c,damage)
  c.restore()
}
function scars(c:C,level:number) {
  for(let j=0;j<level*7;j++){
    const x=70*rnd(j+2)-39,y=-23-rnd(j+8)*20
    line(c,x,y,x+3+rnd(j)*9,y-4,2,'#231929')
    b(x,y+1,6,1,'#c79571')
  }
}
export function rear(c:C,x:number,y:number,z:number,i:number,brake=false,damage=0) {
  local(c,x,y,z)
  const [,base,light,dark]=finish(i), cal=i<=-2
  b(-60,-6,120,9,'#14112499')
  for (const u of [-52,33]) b(u,-29,19,29,ink)
  p(ink,-57,-15,-59,-43,-47,-52,-35,-68,35,-68,47,-52,59,-43,57,-15)
  p(base,-54,-18,-56,-43,-44,-50,-34,-66,34,-66,44,-50,56,-43,54,-18)
  p('#1b2238',-40,-46,-32,-63,32,-63,40,-46)
  p('#608996',-36,-48,-30,-61,28,-61,7,-48)
  b(-54,-43,108,4,light)
  b(-53,-35,106,18,dark)
  b(-55,-18,110,5,'#aca8a0')
  b(-51,-32,102,12,ink)
  b(-12,-30,24,9,ice)
  label(cal?'C4L':'PHX',0,-23,7,ink,true)
  if(!cal) {
    b(-55,-49,110,5,ink)
    for(const k of [-42,36]) b(k,-45,6,9,ink)
    b(-53,-49,106,1,light)
  }
  for(const k of [-1,1]){
    b(k*25-5,-13,10,5,ink)
    b(k*54-6,-53,12,6,dark)
    for(let j=0;j<3;j++) {
      b(k*(22+j*10)-4,-30,8,7,damage>=2 && k<0?'#543847':brake?'#ff994f':'#ee3c3d')
    }
    if(brake) glow(k*32,-26,24,'#ff352bab')
  }
  scars(c,damage)
  if(damage>0) {
    line(c,29,-61,18,-55,1,ice)
    line(c,18,-55,26,-49,1,ice)
    if(damage>=2) line(c,18,-55,-9,-60,1,ice)
    if(damage>=3) b(-54,-18,107,6,ink)
  }
  c.restore()
}

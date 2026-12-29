import { actor, box as b, label as l, gradient, glow, poly as p } from '../arte'
import { type C, disc, line, rnd, limit, gold, ice, mint, ink, pink, arrow } from '../pesca/taller'
import { Walker, type Keys } from '../equipate/pelea'
import { lateral } from '../vehiculos'
import { fx } from '../audio'
import { side } from './autos'

type Rect = [number,number,number,number]
type Guard = {x:number;y:number;angle:number;reach:number}
const cover: Rect[] = [
  [62,190,115,25], [212,135,90,24], [252,230,118,28], [358,172,63,29],
  [472,232,114,25], [460,108,139,25],
]
const solid = (x:number,y:number,pad=0) => cover.some(([a,b,w,h]) =>
  x>a-pad && x<a+w+pad && y>b-pad && y<b+h+pad)
const guards = (t:number): Guard[] => [
  { x:134+Math.sin(t*0.78)*64,y:169,angle:1.57+Math.sin(t*1.04-0.56)*1.52,reach:147 },
  { x:329+Math.sin(t*0.69)*20,y:202,angle:-1.57+Math.sin(t*0.95)*1.03,reach:148 },
  { x:451+Math.cos(t*0.85)*29,y:274,angle:-1.92+Math.sin(t*1.18)*1.05,reach:161 },
]
// El abanico visible y la prueba de detección se cortan contra los mismos obstáculos.
function ray(g:Guard,a:number) {
  const dx=Math.cos(a),dy=Math.sin(a)
  for(let i=2;i<g.reach;i+=2){
    const x=g.x+dx*i,y=g.y+dy*i
    if(y<99||y>307||solid(x,y)) return i
  }
  return g.reach
}
function sees(g:Guard,h:Walker) {
  const dx=h.x-g.x,dy=h.y-g.y, a=Math.atan2(dy,dx)
  const d=Math.hypot(dx,dy)
  return (d<19 || Math.cos(a-g.angle)>Math.cos(0.43) || (h.running && d<69)) && d<ray(g,a)
}
export const tasks={
  acceso:[128,122,'Activa el interruptor de la oficina'],
  gancho:[449,141,'Suelta el gancho del remolque'],
  puerta:[535,152,'Entra en el Phoenix rojo'],
} as const
export type Task=keyof typeof tasks
export class Yard {
  hero=new Walker()
  alert=0
  spotted=false
  tick=0
  constructor(s:Task) {
    const [x,y]=s==='acceso'?[38,280]:s==='gancho'?[128,122]:[438,110]
    this.hero.place(x,y)
  }
  near(s:Task){
    const [x,y]=tasks[s]
    return Math.hypot(this.hero.x-x,this.hero.y-y)<27
  }
  step(dt:number,down:Keys) {
    this.tick+=dt
    const h=this.hero, x=h.x,y=h.y
    h.step(dt,down,106,298,down('shift')?156:83)
    if(solid(h.x,y,6)) h.x=x
    if(solid(h.x,h.y,6)) h.y=y
    const seen=guards(this.tick).some(g=>sees(g,h))
    if(seen && !this.spotted && this.alert<0.4) fx('notice')
    this.spotted=seen
    this.alert=limit(this.alert+dt*(seen?(h.running?1.55:1.07):-0.53))
    if(h.move && Math.floor(this.tick*3)!==Math.floor((this.tick-dt)*3)) fx('step')
  }
}

function backlot(c:C,t:number,open:boolean) {
  gradient(0,114,['#342043','#ee746d','#ffb967'])
  disc(c,389,54,25,'#ffda98')
  glow(389,55,80,'#ffa2447d')
  for(let i=0;i<35;i++){
    const x=i*19, h=12+rnd(i)*48
    b(x,88-h,22,h,'#58354c')
    b(x+5,84-h,10,5,'#61394f')
    for(let j=0;j<3;j++) b(x+4,93-h+j*8,12,2,'#e5805d')
  }
  for(const x of [196,287,580]){
    b(x,25,4,67,ink)
    b(x-10,20,24,8,ink)
    b(x-8,22,20,4,ice)
    glow(x,23,32,'#ffd07eb3')
    p('#ffe9ae18',x-10,26,x+10,26,x+84,109,x-84,109)
  }
  b(0,72,640,35,'#302740')
  for(let x=0;x<640;x+=11) {
    line(c,x,96,x+18,62,1,'#896b78')
    line(c,x,62,x+18,96,1,'#896b78')
    if(x%55===0)b(x,56,4,42,'#221d34')
  }
  b(0,62,640,2,ink)
  gradient(97,263,['#7c5e65','#544758','#302941'])
  for(let i=0;i<410;i++)b(rnd(i)*640,98+rnd(i+2)*260,2+9*rnd(i+82),1,i%2?'#e8be9b33':'#251a363b')
  for(let x=20;x<620;x+=72){
    b(x,111,2,42,'#f3c28276')
    b(x,222,2,42,'#f3c2825e')
    b(x,272,30,2,'#f3c28254')
  }
  b(17,25,151,78,ink)
  b(20,29,145,70,'#976957')
  for(let i=0;i<9;i++) b(21,33+7*i,141,2,'#73464c')
  b(13,21,159,12,'#302333')
  b(13,21,159,2,'#ffbf78')
  b(29,38,124,17,ink)
  l('HAMLET   •   IMPOUND',91,50,10,ice,true)
  b(34,61,62,30,ink)
  for(let i=0;i<5;i++)b(37+i*11,64,9,23,i%2?'#ffb54f':'#facd89')
  b(106,59,37,42,ink)
  b(110,61,29,39,'#58606e')
  b(117,74,15,20,ink)
  b(120,78,9,7,open?mint:pink)
  glow(124,81,16,open?'#61f8c191':'#ff426d89')
  for(let i=0;i<8;i++)b(184+i*15,92,9,6,i%2?gold:ink)
  b(310,62,119,26,ink)
  l('LOTE  •  04',369,80,15,gold,true,'Title')
  // El portón lateral se eleva al accionar el tablero.
  b(617,89,9,58,ink)
  line(c,622,98,open?623:546,open?27:98,6,ice)
  for(let i=0;i<5;i++) b(open?620:552+14*i,open?30+14*i:95,open?6:8,open?8:6,'#d23e47')
  for(let i=0;i<23;i++)b(0+i*30,314,22,5,'#ddb06062')
  for(const x of [40,574]) {
    b(x,304,31,20,ink)
    b(x+2,306,26,6,gold)
    glow(x+15,309,23,'#ff9f3266')
  }
}
function obstacle(c:C,r:Rect,i:number,t:number,hook:boolean) {
  const [x,y,w,h]=r, u=x+w/2,v=y+h
  b(x-4,v-6,w+11,10,'#160e275f')
  if(i===5) {
    side(c,u,v,0.46,-1)
    if(hook) {
      line(c,461,123,433,126,4,ink)
      b(429,121,9,11,gold)
      b(433,129,17,4,'#55352e')
    }
  } else if(i===0||i===4) lateral(c,u,v,0.34,true,t)
  else if(i===2) side(c,u,v,0.38,-3)
  else {
    b(x,y-17,w,h+17,ink)
    b(x+2,y-15,w-4,h+12,'#23626b')
    for(let j=6;j<w-5;j+=8)b(x+j,y-13,4,h+8,'#347a7c')
    b(x,y-17,w,5,'#6f9e93')
    b(x+8,y,w-16,12,'#284558')
    l('H P D',u,y+9,8,ice,true)
  }
}
export function yard(c:C,t:number,state?:Yard,s:Task='acceso',alarm=false,departed=false) {
  backlot(c,t,s!=='acceso')
  const watch=guards(state?.tick??t)
  if(state) for(const g of watch) {
    c.beginPath()
    c.moveTo(g.x,g.y)
    for(let j=0;j<=50;j++){
      const a=g.angle+0.43*(j/25-1), r=ray(g,a)
      c.lineTo(g.x+r*Math.cos(a),g.y+r*Math.sin(a))
    }
    c.closePath()
    c.fillStyle=sees(g,state.hero)?'#fc475b8a':'#ffe68a48'
    c.fill()
  }
  const layers=cover.slice(0,departed?5:cover.length).map((r,i)=>({y:r[1]+r[3],draw:()=>obstacle(c,r,i,t,s!=='puerta')}))
  for(const g of watch) layers.push({y:g.y,draw:()=>{
    const dir=Math.abs(Math.cos(g.angle))>0.71?Math.cos(g.angle)>0?3:1:g.angle>0?0:2
    actor('cop',g.x,g.y,'walk',dir,t*6,0.57)
    glow(g.x+Math.cos(g.angle)*11,g.y-18,10,'#fffbc484')
  }})
  if(state) layers.push({y:state.hero.y,draw:()=>state.hero.draw(t,0.61)})
  layers.sort((a,b)=>a.y-b.y).forEach(q=>q.draw())
  if(alarm) {
    const flip=Math.sin(t*13)>0
    glow(485,137,170,flip?'#ff243e87':'#2294ffb0')
    glow(109,205,135,flip?'#2382ffa1':'#ff244280')
  }
  if(!state) return
  const [x,y,text]=tasks[s],near=state.near(s)
  disc(c,x,y,12,'#f5cd6b55')
  arrow(x,y-18+Math.sin(t*4)*3,near?mint:gold)
  const h=state.hero
  b(h.x-10,h.y+2,20,2,mint)
  b(419,10,128,32,'#161327eb')
  l(state.spotted?'TE ESTÁN VIENDO':state.alert>0?'SOSPECHA':'OCULTO',483,24,10,state.spotted?pink:ice,true)
  b(430,30,106,5,'#514155')
  b(430,30,106*state.alert,5,state.spotted?pink:gold)
  b(0,326,640,34,'#0d1022ed')
  l((near?'[ E ]  ':'')+text,320,342,12,near?mint:gold,true)
  l('Evita los conos de luz. Los autos y las cajas te cubren. Correr hace ruido.',320,354,9,ice,true)
}

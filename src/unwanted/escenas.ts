import { actor, box as b, label as l, glow, gradient, poly as p } from '../arte'
import { type C, ink, gold, mint, ice, pink, disc, line, limit, rnd, local, arrow } from '../pesca/taller'
import { homeDay } from '../pesca/casa'
import { warehouse } from '../lab/lugares'
import { palm } from '../costa'
import { front } from '../vehiculos'
import { rear, side, paints } from './autos'
import { yard } from './patio'
import type { Walker } from '../equipate/pelea'

export const clothes=[
  ['Camisa coral','#d64b43','#96334b','#fff1b8'],
  ['Polo de marina','#206471','#143957','#ffa955'],
  ['Chaqueta de noche','#403955','#211b35','#cd94bf'],
]
export const beats={
  inicio:[
    [3.4,'Cal','Brian quiere que le traigamos un auto de Hamlet.'],
    [3.4,'Jason','¿Y por qué no va él?'],
    [3.8,'Cal','Porque está en el depósito de la policía. Phoenix rojo.'],
    [3.2,'Jason','Entonces vamos en tu auto.'],
  ],
  llegada:[
    [3.8,'Cal','La policía guarda autos como si fueran trofeos.'],
    [3.3,'Jason','Hoy vamos a devolverles uno al mundo.'],
    [3.2,'Cal','¿Y si nos ven?'],
    [3.6,'Jason','Entonces dejamos de fingir que estamos de visita.'],
    [2.8,'Cal','Ahí está la parte que no me gusta.'],
    [3.2,'Jason','A mí tampoco. Por eso vamos a hacerlo rápido.'],
    [4.1,'Cal','Yo escucho el escáner. El portón se abre desde la oficina.'],
  ],
  alarma:[
    [2.8,'Central','Unidad cuatro, vehículo en movimiento en el lote.'],
    [2.7,'Cal','¡Jason, vienen por la entrada!'],
    [2.5,'Jason','Nos vemos en el almacén.'],
  ],
  libre:[
    [3.6,'Central','Perdimos al Phoenix rojo. Última ubicación conocida, al sur.'],
    [3.1,'Cal','Ya sabes qué color no elegir. Te marqué el taller.'],
  ],
  cabina:[
    [3.2,'Mecánica','Ya quedó la carrocería. Ahora sí, el color.'],
    [3.4,'Jason','Brian, abre el almacén. Ya voy de vuelta.'],
  ],
  entrega:[
    [3.6,'Brian','Dejalo ahí, junto al portón. ¿Dónde está Cal?'],
    [3.2,'Cal','Acá. La próxima vez voy a buscar un auto de alquiler.'],
    [3.3,'Brian','Quinientos. Y un consejo gratis.'],
    [3.8,'Brian','Describieron tu ropa por la radio. Cruzá a la tienda.'],
    [2.9,'Jason','Y yo que pensaba comprarme algo lindo con esto.'],
  ],
  final:[
    [3.2,'Cal','Si preguntan, nunca te vi con esa ropa.'],
    [3.5,'Jason','Si preguntan, nunca me viste.'],
  ],
} as const
export type Cut=keyof typeof beats
function zoom(c:C,x:number,y:number,z:number) {
  c.translate(320,180)
  c.scale(z,z)
  c.translate(-limit(x,320/z,640-320/z),-limit(y,180/z,360-180/z))
}
export function caption(c:C,who:string,text:string) {
  b(0,303,640,57,'#0e0c19fa')
  b(49,314,3,32,gold)
  l(who.toUpperCase(),63,324,10,gold)
  c.font='13px Space'
  l(text,63,343,Math.min(13,13*549/c.measureText(text).width),ice)
}
export function cinema(c:C,cut:Cut,n:number,u:number,t:number,color:number,outfit:number,damage:number){
  const [,who,text]=beats[cut][n]
  const talk=(name:string)=>who===name?'talk':'idle'
  const smooth=u*u*(3-2*u)
  c.save()
  if(cut==='inicio') {
    zoom(c,n===1?329:n===2?435:361,n===0?192:222,[1.04,2.45,2.56,1.34][n]+0.09*smooth)
    homeDay(c,t)
    const go=n===3?limit((u-0.12)*1.56):0
    const drive=n===3?limit((u-0.8)*5):0
    // Cal rodea el auto por detrás. Jason queda en primer plano hasta abrir la puerta.
    if(go<1)actor('calKeys',424-219*go,282-26*go,go?'walk':talk('Cal'),1,t*7,1.16)
    side(c,177+119*drive*drive,278,0.91,-2,drive*6)
    if(go>0.77 && drive===0){
      p(ink,172,225,223,236,220,276,170,260)
      p('#c6a374',174,229,220,238,218,273,173,258)
      b(198,240,16,3,ink)
    }
    if(go<1)actor('duval',335-157*go,279+11*go,go?'walk':talk('Jason'),go?1:3,t*7,1.16)
    glow(214,91,203,'#ffdd862d')
  } else if(cut==='llegada') {
    if(n===0||n===6) {
      zoom(c,n===0?475:117,121,1+smooth*0.66)
      yard(c,t)
    } else {
      zoom(c,n%2===0?426:269,240,(n>3?1.89:1.5)+0.33*smooth)
      yard(c,t)
      side(c,324,325,1.04,-2)
      actor('calKeys',438,303,talk('Cal'),1,t*6,1.65)
      actor('duval',238,309,talk('Jason'),3,t*6,1.65)
    }
  } else if(cut==='alarma'){
    if(n===0) {
      zoom(c,528,122,2.1-0.55*smooth)
      yard(c,t,undefined,'puerta',true)
    } else {
      yard(c,t,undefined,'puerta',true,true)
      front(c,n===1?322:107,277,n===1?0.7+0.45*smooth:0.54,t,true)
      if(n===2) side(c,125+705*smooth,299,0.98,-1,u*21)
    }
  } else if(cut==='libre'){
    zoom(c,320,215,1+smooth*0.11+n*0.23)
    riverside(c,t)
    side(c,246+18*t,278+1.2*Math.sin(t*12),1.36,-1,t*17,damage)
    glow(463+18*t,219,47,'#fffcc863')
  } else if(cut==='cabina') {
    workshop(c,t,color,0,n?1:u)
  } else if(cut==='entrega') {
    zoom(c,n===0?320:n===1?447:n===4?275:360,223,n===0?1+0.21*smooth:1.94+0.18*smooth)
    warehouse(c,t,1,true)
    side(c,164,264,0.8,color,0,damage)
    actor('duval',278,286,talk('Jason'),3,t*5,1.26)
    actor('brian',372,287,talk('Brian'),1,t*5,1.31)
    actor('calKeys',463,265,talk('Cal'),1,t*6,1.25)
    if(n===2) {
      const x=347-43*smooth
      b(x,222,15,9,'#43735a')
      b(x+1,222,13,6,'#a6e092')
      b(x+6,221,3,9,ice)
    }
  } else {
    zoom(c,422,227,1.23+smooth*0.21+n*0.29)
    street(c,t)
    actor('calKeys',362,281,talk('Cal'),3,t*5,1.27)
    dressed(c,478,281,1.48,outfit,t)
    glow(527,110,117,'#ffc2524a')
  }
  c.restore()
  b(0,0,640,18,'#0e0c19')
  if(n===0 && (cut==='inicio'||cut==='llegada')){
    b(21,38,cut==='inicio'?250:209,48,'#111122e1')
    b(21,38,4,48,pink)
    l(cut==='inicio'?'UNWANTED ATTENTION':'HAMLET',35,64,26,ice,false,'Title')
    l(cut==='inicio'?'06     •     LOS CAYOS':'DEPÓSITO MUNICIPAL',36,79,10,gold)
  }
  caption(c,who,text)
}
// La radio pierde la señal sobre el río. El guardarraíl y la costa avanzan a velocidades distintas.
function riverside(c:C,t:number){
  gradient(0,160,['#31214a','#a95074','#ff965d','#ffdb8a'])
  disc(c,451,91,38,'#ffdf98')
  glow(451,92,111,'#ff9c52b8')
  for(let j=0;j<22;j++) {
    const x=(j*58+904-t*9)%904-76,h=23+rnd(j*9)*79
    b(x,148-h,62,h,'#49334e')
    b(x+6,144-h,38,6,'#5e3c51')
    if(j%3===0) {
      b(x+36,105-h,9,47,'#392b48')
      b(x+36,107-h,9,5,'#c45762')
      glow(x+40,106-h,6,'#fe505da0')
    }
    for(let f=0;f<6;f++)for(let k=0;k<4;k++)
      if(h>15*f+13)b(x+k*13+6,139-15*f,8,4,rnd(j+f+k)>0.54?'#ffb966':'#815372')
  }
  gradient(148,79,['#bc6471','#774360','#313253'])
  for(let j=0;j<146;j++) {
    const x=(rnd(j)*742-t*21+742)%742-36
    b(x,151+62*rnd(j+115),3+15*rnd(j+2),2,Math.abs(x-450)<40?'#ffc685ae':'#f6b7794d')
  }
  for(let j=0;j<4;j++){
    const x=(j*231+1848-t*207)%924-100
    b(x,56,7,170,ink)
    p(ink,x,58,x+34,28,x+81,28,x+81,34,x+38,34,x,66)
    b(x+57,34,24,4,ice)
    glow(x+68,35,52,'#ffcf749f')
  }
  for(let j=0;j<14;j++)b((j*61+1708-t*234)%854-62,193,7,39,ink)
  b(0,190,640,8,'#202039')
  b(0,190,640,2,'#ec9874')
  b(0,214,640,10,'#242039')
  gradient(224,136,['#645265','#40344c','#282137'])
  for(let j=0;j<6;j++)b((j*161+2898-t*317)%966-125,287,94,5,'#f7ca8ead')
}
export function workshop(c:C,t:number,color:number,damage:number,spray=-1){
  gradient(0,360,['#11253c','#45627a','#152038'])
  for(let i=0;i<17;i++) {
    const x=i*40
    b(x,0,2,249,'#2a3d56')
    b(x,208,40,29,'#913a57')
    b(x,211,40,5,'#ee7a61')
    line(c,x,246,x+(x-320)*0.48,360,1,'#7895aa55')
  }
  for(let y=250;y<360;y+=19)b(0,y,640,1,'#7f909d66')
  for(const x of [40,599]){
    b(x-10,0,20,255,ink)
    b(x-4,5,8,208,'#e6ffff')
    glow(x,92,95,'#6bcff165')
    for(let i=0;i<4;i++) b(x-25+i*13,233,7,18,i%2?gold:ink)
  }
  b(176,22,288,51,ink)
  b(181,26,278,2,'#63efda')
  l('PAY ’N’ SPRAY',320,61,34,pink,true,'Title')
  glow(321,55,117,'#ff4b913f')
  for(let x=98;x<620;x+=150){
    b(x-47,96,92,6,ice)
    p('#cafaff15',x-47,102,x+45,102,x+91,254,x-98,254)
  }
  if(spray>=0 && spray<1){
    const x=73+483*spray
    side(c,320,263,1.36,-1)
    c.save()
    c.beginPath()
    c.rect(0,0,x,360)
    c.clip()
    side(c,320,263,1.36,color)
    c.restore()
    glow(x,210,84,paints[color][1]+'af')
    b(x-7,104,14,62,ink)
    b(x-19,143,38,18,'#7896aa')
    for(let j=0;j<140;j++){
      const u=(t*1.8+rnd(j))%1
      b(x+u*(rnd(j+11)-0.5)*165,163+105*u,4+9*u,5+7*u,'#c2f7ff5c')
    }
  } else side(c,320,263,1.36,color,0,damage)
}
export function dock(c:C,t:number,color:number,depth:number,x:number,damage:number) {
  warehouse(c,t,1,true)
  p('#7fffb253',400,244,535,244,573,298,363,298)
  for(const k of [-1,1]) line(c,468+67*k,244,468+105*k,298,3,mint)
  arrow(468,211+4*Math.sin(t*5),mint)
  rear(c,x,338-66*depth,1.24-depth*0.32,color,true,damage)
}
export function street(c:C,t:number,h?:Walker) {
  gradient(0,214,['#5b3f6b','#ee9b79','#ffcf88'])
  c.save()
  c.beginPath()
  c.rect(0,49,346,149)
  c.clip()
  c.translate(0,35)
  c.scale(0.54,0.70)
  warehouse(c,t,0,true)
  c.restore()
  gradient(198,162,['#9b8274','#745d68','#332c44'])
  b(0,35,346,14,'#37274b')
  b(0,42,346,2,'#f0a781')
  palm(24,197,157,1.5)
  for(let x=0;x<640;x+=64)line(c,x,212,x-52,325,1,'#3a233c49')
  b(0,246,640,3,'#694456')
  b(0,247,640,1,'#d9a581')
  for(let k=0;k<55;k++)b(rnd(k)*640,251+72*rnd(k+221),5,1,'#a589886c')
  palm(598,194,183,2)
  b(323,50,282,158,ink)
  b(329,53,271,150,'#b67a68')
  for(let i=0;i<13;i++) b(329,61+i*11,272,3,'#dba17d')
  b(344,101,231,94,ink)
  b(349,106,221,84,'#354056')
  for(const x of [363,393,529,553]){
    b(x-10,136,20,36,clothes[(x+1)%3][1])
    line(c,x,122,x-10,137,2,gold)
    line(c,x,122,x+10,137,2,gold)
  }
  b(415,97,87,112,ink)
  b(420,102,76,106,'#37596b')
  b(451,102,6,106,ink)
  b(446,148,15,3,gold)
  b(315,40,298,51,'#332038')
  b(321,45,286,3,pink)
  l('COAST  THREADS',464,78,29,ice,true,'Title')
  for(let j=0;j<20;j++) b(317+15*j,91,15,16,j%2?ice:'#c63956')
  for(let x=38;x<640;x+=77)b(x,224,44,2,'#ffc785aa')
  for(const x of [386,524]) {
    b(x,184,26,15,'#9a4846')
    for(let i=0;i<7;i++)line(c,x+12,184,x-2+5*i,155+rnd(i)*20,6,i%2?'#20575a':'#42906c')
  }
  palm(304,210,177,4)
  glow(455,100,103,'#ff9a4966')
  if(h) {
    arrow(455,201+4*Math.sin(t*4))
    h.draw(t,1.05)
  }
}
export function dressed(c:C,x:number,y:number,z:number,i:number,t:number){
  local(c,x,y,z)
  actor('duval',0,0,'idle',0,t*4)
  const [,main,dark,trim]=clothes[i]
  p(dark,-12,-51,-5,-52,0,-47,5,-52,12,-51,17,-39,11,-36,9,-41,10,-28,-10,-28,-9,-41,-11,-36,-17,-39)
  p(main,-11,-50,-5,-51,0,-46,5,-51,11,-50,15,-40,11,-39,8,-44,8,-30,-9,-30,-8,-43,-11,-39,-15,-40)
  if(i===2)b(-4,-46,8,16,ice)
  b(-1,-45,2,15,dark)
  b(3,-43,5,4,trim)
  if(i===0)for(let k=0;k<8;k++)b((k%2?4:-7)+k%3,-40+k,2,2,trim)
  if(i===1)b(-9,-38,18,3,trim)
  c.restore()
}
export function fitting(c:C,t:number,i:number){
  gradient(0,360,['#34253b','#97585f','#d09679'])
  for(let x=0;x<640;x+=32)b(x,0,1,278,'#512740')
  b(0,273,640,10,ink)
  for(let k=0;k<3;k++) {
    const x=75+95*k
    b(x-42,47,84,5,gold)
    for(let j=0;j<6;j++) b(x-40+j*14,52,12,202,j%2?'#6d3049':'#813653')
  }
  b(346,17,216,284,ink)
  b(352,22,204,273,'#56677a')
  p('#b1edf72a',352,24,495,24,352,198)
  for(const x of [334,576]) for(let j=0;j<8;j++){
    disc(c,x,32+j*36,5,ice)
    glow(x,32+j*36,15,'#ffc377a8')
  }
  dressed(c,452,286,2.91,i,t)
}

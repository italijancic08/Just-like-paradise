import { box, label, poly } from './arte'
import { musicMuted, muted, fx } from './audio'
import { disc, ice, ink, local, type C } from './pesca/taller'

const root = location.protocol === 'file:' || /\/JUGAR\.html$/i.test(location.pathname)
  ? './public/radio/' : './radio/'
const stations = [
  ['Sin radio', '', '#b7bdca'],
  ['Emotion 98.3', 'emotion', '#ff78ae'],
  ['Cocoteo FM', 'cocoteo', '#56e5bc'],
  ['Flash FM', 'flash', '#ffcc58'],
] as const
type Key = (...keys:string[])=>boolean
type Point = {x:number,y:number}

// La posición depende del tiempo transcurrido, incluso con el reproductor detenido.
export class Broadcast {
  private epoch = performance.now()
  private offset = Math.random()
  position(duration:number, now=performance.now()) {
    return (duration*this.offset+(now-this.epoch)/1000)%duration
  }
}
const clocks = stations.map(()=>new Broadcast())
const player = new Audio()
player.preload = 'metadata'
player.loop = true
player.volume = 0.38
let selected = 1, preview = 1, active = 0, open = false, available = false
let origin:Point={x:0,y:0}, showFor=0, hold=0, blocked=false, revision=0
function start() {
  if (!active || !Number.isFinite(player.duration) || !player.duration) return
  player.currentTime = clocks[active].position(player.duration)
  const token=revision
  void player.play().catch(()=>{ if(token===revision) blocked=true })
}
player.addEventListener('loadedmetadata',start)
export function stopRadio(){
  revision++
  player.pause()
  active=0
  available=open=false
  hold=showFor=0
}
export function choosingRadio(){return open}
export function tune(dt:number, road:boolean, down:Key, tap:Key, pointer:Point) {
  if(!road) {
    if(available) stopRadio()
    return
  }
  if(!available){ available=true;showFor=3 }
  showFor=Math.max(0,showFor-dt)
  if(tap('r')){
    open=true
    hold=0
    origin={...pointer}
    preview=selected
  }
  const direct=[0,1,2,3].find(i=>tap(String(i)))
  if(direct!==undefined){
    preview=direct
    open=false
  } else if(open){
    hold+=dt
    if(tap('arrowleft','arrowright')){
      preview=(preview+(tap('arrowleft')?3:1))%4
      hold=1
      origin={...pointer}
    }
    if(Math.hypot(pointer.x-origin.x,pointer.y-origin.y)>4 && Math.hypot(pointer.x-320,pointer.y-171)>32){
      preview=(Math.round(Math.atan2(pointer.y-171,pointer.x-320)*2/Math.PI)+6)%4
      hold=1
    }
    if(!down('r')){
      if(hold<0.23) preview=(selected+1)%4
      open=false
    }
  } else preview=selected
  if(!open && (preview!==selected || direct!==undefined)){
    selected=preview
    showFor=2.6
    fx('ui')
    if(blocked || player.error) active=0
  }
  player.muted=muted||musicMuted
  if(active!==selected){
    revision++
    player.pause()
    active=selected
    blocked=false
    if(active){
      player.src=root+stations[active][1]+'.mp3'
      player.load()
    }
  }
}

function logo(c:C,i:number,x:number,y:number,z=1){
  local(c,x,y,z)
  const accent=stations[i][2]
  if(i===1){
    for(const [j,row] of ['01100110','11111111','11111111','01111110','00111100','00011000'].entries())
      for(let k=0;k<8;k++) if(row[k]==='1')box(-16+k*4,-22+j*4,4,4,j<2?'#ffb3da':accent)
    box(-24,-6,48,12,'#662659')
    label('EMOTION',0,4,11,ice,true,'Title')
    label('98.3',0,16,11,accent,true)
  } else if(i===2){
    for(let j=0;j<6;j++)box(-16+Math.abs(2-j)*2,-20+j*4,32-Math.abs(2-j)*4,4,j<3?'#ffca58':'#ff7857')
    for(let j=0;j<5;j++)box(6+j,-15+j*4,3,5,ink)
    for(const dx of [-1,1])for(let j=0;j<5;j++)box(7+dx*j*3,-18+Math.abs(j-2)*2,4,3,accent)
    box(-26,-3,52,13,'#135247')
    label('COCOTEO',0,7,12,ice,true,'Title')
    label('• FM •',0,18,10,accent,true)
  } else if(i===3){
    poly(accent,1,-22,18,-22,4,-6,14,-6,-10,22,-4,4,-16,4)
    c.transform(1,0,-0.2,1,0,0)
    box(-23,-9,47,17,'#d8346e')
    label('FLASH',0,5,17,ice,true,'Title')
    label('FM',13,17,10,accent,true)
  }else{
    c.strokeStyle=accent;c.lineWidth=3
    c.beginPath();c.arc(0,0,14,0,Math.PI*2);c.moveTo(-10,10);c.lineTo(10,-10);c.stroke()
  }
  c.restore()
}
export function radioHUD(c:C){
  if(!available)return
  const status=selected===0?'Apagada':player.error?'Audio no disponible':blocked?'Pulsa 1, 2 o 3':player.muted?'Silenciada':player.readyState<2?'Sintonizando…':'En vivo'
  c.save()
  if(open){
    box(0,0,640,360,'#100d216e')
    for(let i=0;i<4;i++){
      const angle=(i-2)*Math.PI/2
      c.beginPath()
      c.arc(320,171,134,angle-0.76,angle+0.76)
      c.arc(320,171,64,angle+0.76,angle-0.76,true)
      c.closePath()
      c.fillStyle=i===preview?'#443453f5':'#101425eb'
      c.fill()
      if(i===preview){c.lineWidth=3;c.strokeStyle=stations[i][2];c.stroke()}
      logo(c,i,320+98*Math.cos(angle),171+98*Math.sin(angle),1.22)
    }
    disc(c,320,171,59,'#0e0c1df7')
    label('RADIO',320,155,11,stations[preview][2],true)
    label(stations[preview][0],320,177,15,ice,true,'Title')
    label('Suelta R',320,195,10,'#dedced',true)
    label('←  →    Cambiar estación',320,321,11,ice,true)
  }else if(showFor>0){
    c.globalAlpha=Math.min(1,showFor*4)
    const color=stations[selected][2]
    box(445,49,183,53,'#101125ed')
    box(445,49,3,53,color)
    logo(c,selected,475,76,0.88)
    label(stations[selected][0],504,67,15,ice,false,'Title')
    label(status,504,81,10,color)
    label('Mantén R   •   Radio',504,95,10,ice)
  }
  c.restore()
}

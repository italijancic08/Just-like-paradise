import { box as b, label } from '../arte'
import { type C, ice, ink } from '../pesca/taller'
import { pistol } from '../pesca/manos'
import { rifle, shotgun } from './local'
import type { Keys } from './pelea'

type Weapon='pistol'|'fists'|'shotgun'|'rifle'
type Load={capacity:number,ammo:number,reserve:number}
const names={pistol:'PISTOLA',fists:'PUÑOS',shotgun:'MORELAND 850',rifle:'FUSIL C-20'}
const load=(capacity:number,reserve:number)=>({capacity,ammo:capacity,reserve})
function fist(c:C){
  c.save()
  c.rotate(.21)
  b(-14,-10,25,20,ink)
  b(-9,0,26,13,ink)
  b(-11,-7,20,15,'#c97356')
  b(8,-1,7,11,'#ed9871')
  for(let i=0;i<4;i++){
    const x=i*6-14,y=-12+Math.abs(i-1)*2
    b(x,y,7,12,ink)
    b(x+1,y+1,5,9,'#e78c72')
    b(x+1,y+1,4,5,'#ffc4a0')
  }
  b(-11,0,15,7,ink)
  b(-10,1,13,4,'#ffb695')
  b(-6,7,14,3,'#f69b77')
  c.restore()
}
export class Arsenal {
  active:Weapon='fists'
  choice:Weapon='fists'
  slots:(Weapon|null)[]
  primary:Weapon
  loads:Record<Weapon,Load>
  constructor(cap:number,both:boolean){
    const carbine=cap>=20
    this.primary=carbine?'rifle':'shotgun'
    this.slots=['pistol',null,'fists',null,both?'rifle':null,null,both?'shotgun':this.primary,null]
    this.loads={pistol:load(12,48),fists:load(0,0),shotgun:load(carbine?6:cap,18),rifle:load(carbine?cap:20,60)}
  }
  get current(){return this.loads[this.active==='fists'?this.primary:this.active]}
  choose(down:Keys,x:number,y:number){
    let slot=-1
    if(Math.hypot(x-320,y-178)>46)slot=(Math.round(Math.atan2(x-320,178-y)*2/Math.PI)+4)%4*2
    if(down('w','arrowup'))slot=0
    if(down('d','arrowright'))slot=2
    if(down('s','arrowdown'))slot=4
    if(down('a','arrowleft'))slot=6
    this.choice=this.slots[slot]??this.choice
  }
  draw(c:C){
    c.save()
    c.filter='blur(3px)'
    c.drawImage(c.canvas,0,0)
    c.restore()
    b(0,0,640,360,'#10101c69')
    for(let i=0;i<8;i++){
      const w=this.slots[i], a=i*Math.PI/4
      const x=Math.round(320+171*Math.sin(a)),y=Math.round(178-128*Math.cos(a))
      const selected=w===this.choice
      c.save()
      c.translate(x,y)
      if(selected){
        b(-57,-37,114,74,ice)
        const g=c.createLinearGradient(0,-34,0,34)
        g.addColorStop(0,'#ffe9dbd9');g.addColorStop(.65,'#ab777478');g.addColorStop(1,'#2f1d28c9')
        c.fillStyle=g;c.fillRect(-54,-34,108,68)
      }else b(-54,-34,108,68,w?'#191925a3':'#0c0b165c')
      if(!w){
        b(-5,0,11,1,'#ffffff70');b(0,-5,1,11,'#ffffff70')
      } else {
        if(w==='fists')fist(c)
        else {
          const l=this.loads[w]
          if(w==='pistol'){c.save();c.translate(-10,-4);c.scale(1.94,1.94);pistol(false);c.restore()}
          if(w==='shotgun')shotgun(c,-46,-10,.6,l.capacity===8)
          if(w==='rifle')rifle(c,-44,-11,.56,l.capacity===30)
          b(-54,15,108,19,'#0f1019bb')
          b(-53,13,106*l.ammo/l.capacity,2,'#67efd3')
          label(String(l.ammo),-11,30,14,ice,true,'Title')
          label(String(l.reserve),11,29,12,'#cccdd4',true,'Title')
        }
      }
      c.restore()
    }
    c.save()
    c.shadowColor='#000';c.shadowBlur=4;c.shadowOffsetY=2
    label(names[this.choice],320,175,21,ice,true,'Title')
    label(this.choice==='fists'?'CUERPO A CUERPO':this.choice==='pistol'?'ARMA CORTA':'ARMA LARGA',320,193,11,ice,true,'Title')
    label('SUELTA Q',320,214,10,'#ffe2b7',true)
    c.restore()
  }
}

import * as saves from '../partidas'
import { box as b, gradient, label as l } from '../arte'
import { atmosphere, fx, menuSound, motor, cutEffects } from '../audio'
import { type C, ice, mint, ink, gold, pink, limit } from '../pesca/taller'
import { Course } from '../pesca/recorrido'
import { roadScale } from '../pesca/cayos'
import { tip } from '../pesca/hud'
import { Walker, type Keys } from '../equipate/pelea'
import { beats, type Cut, cinema, clothes, workshop, fitting, dock, street } from './escenas'
import { Yard, yard, tasks, type Task } from './patio'
import { paints, side, rear } from './autos'
import { Escape } from './fuga'

export const names={
  inicio:'El encargo de Cal', ruta:'Los Cayos a Hamlet', llegada:'El depósito policial',
  acceso:'Sigilo · Oficina', gancho:'Sigilo · Remolque', puerta:'Sigilo · Phoenix',
  encendido:'Arranca el Phoenix', alarma:'La alarma', fuga:'Pierde a la policía',
  libre:'Fuera del radar', taller:'Camino a Pay ’n’ Spray', reparar:'Repara la carrocería',
  color:'Elige la pintura', cabina:'Repintado', almacen:'Regreso a Los Cayos',
  aparcar:'Estaciona en el almacén', entrega:'El pago de Brian', tienda:'Ve a la tienda',
  ropa:'Cambia de ropa', final:'Nueva apariencia', fin:'Completada',
}
export type Point=keyof typeof names
const order=Object.keys(names) as Point[]
const index=(s:Point)=>order.indexOf(s)
const reward=500
const roads={ruta:'hamlet',fuga:'fuga',taller:'pintura',almacen:'almacen'} as const
type Save={stage:Point;color:number;outfit:number;damage:number;cash:number;paid:boolean}
function read():Save|undefined {
  try{
    const s=JSON.parse(saves.checkpoint('unwanted')??'null')
    if(s && Object.hasOwn(names,s.stage) && Number.isInteger(s.color) && paints[s.color] &&
       Number.isInteger(s.outfit) && clothes[s.outfit] && Number.isFinite(s.cash) &&
       Number.isInteger(s.damage) && s.damage>=0 && s.damage<3 && typeof s.paid==='boolean') return s
  }catch{}
}
let saved=read()
export function refreshSave(){saved=read()}
export const progress=()=>saved?.stage
export function summary(){
  return saved ? paints[saved.color][0]+'   /   '+clothes[saved.outfit][0]+'   /   $'+saved.cash : ''
}
const initial=(stage:Point):Save=>{
  let cash=223
  try{
    const q=JSON.parse(saves.checkpoint('lab')??'null')
    if(Number.isFinite(q?.cash)) cash=q.cash
  }catch{}
  const paid=index(stage)>=index('tienda')
  return {stage,cash:cash+(paid?reward:0),paid,damage:0,color:0,outfit:0}
}
const isCut=(s:Point):s is Cut=>Object.hasOwn(beats,s)
const isTask=(s:Point):s is Task=>Object.hasOwn(tasks,s)

export class Unwanted {
  save:Save
  stage:Point
  time=0
  clock=0
  shot=0
  age=0
  failure=''
  choice=0
  ignition=0
  private delay=0
  private flash=0
  route?:Course
  yard=new Yard('acceso')
  escape=new Escape()
  hero=new Walker()
  depth=0
  lane=254
  constructor(public test=false,at?:Point){
    this.save=!at && saved?{...saved}:initial(at??'inicio')
    this.stage=this.save.stage
    this.enter(this.stage)
  }
  get name(){return names[this.stage]}
  get finished(){return this.stage==='fin'}
  get cinematic(){return isCut(this.stage)}
  get menu(){return !this.failure && (this.stage==='color'||this.stage==='ropa')}
  get wanted(){return !this.failure && (this.stage==='alarma'||this.stage==='fuga')}
  pause(){motor('');atmosphere('');cutEffects()}
  retry(){this.pause();this.enter(this.stage)}
  skip(){if(this.cinematic)this.next()}
  private next(){
    const s=this.stage
    if(s==='entrega'&&!this.save.paid){
      this.save.cash+=reward
      this.save.paid=true
    }
    this.enter(order[index(s)+1],true)
  }
  private enter(s:Point,flow=false){
    const previous=this.stage
    this.stage=this.save.stage=s
    this.failure=''
    this.time=this.shot=this.age=this.delay=this.ignition=0
    this.route=undefined
    this.flash=flow && !(isTask(previous)&&isTask(s))?0.28:0
    motor('')
    if(Object.hasOwn(roads,s)){
      const r=this.route=new Course('ganado',roads[s as keyof typeof roads])
      const i=s==='ruta'?-2:s==='almacen'?this.save.color:-1
      r.rear=(c,x,y,brake,level)=>rear(c,x,y-4,1,i,brake,level)
      r.speed=0.84
      if(s==='fuga')r.checkpoint=this.escape=new Escape()
      if(s==='taller')r.damage=this.save.damage
    }
    if(isTask(s) && !(flow&&isTask(previous)))this.yard=new Yard(s)
    if(s==='aparcar'){this.depth=0;this.lane=254}
    if(s==='tienda')this.hero.place(174,276)
    this.choice=s==='ropa'?this.save.outfit:this.save.color
    if(s==='alarma'||s==='llegada')fx('radio')
    if(s==='inicio'||s==='libre')fx('notice')
    if(s==='cabina')fx('spray')
    if(this.finished)this.pause()
    if(!this.test) {
      saved={...this.save}
      saves.write('unwanted',JSON.stringify(this.save))
    }
  }
  private fail(text:string){
    this.failure=text
    this.time=0
    this.pause()
    fx('notice')
  }
  private get entries(){return this.stage==='color'?paints:clothes}
  private accept(){
    if(this.stage==='color') this.save.color=this.choice
    else this.save.outfit=this.choice
    fx('access')
    this.next()
  }
  click(x:number,y:number){
    if(!this.menu)return
    if(this.stage==='color' && y>=284 && y<=326 && x>=24 && x<616)
      this.choice=Math.floor((x-24)/148)
    else if(this.stage==='ropa' && x>=42 && x<295 && y>=108 && y<234)
      this.choice=Math.floor((y-108)/42)
    else if(y>=326 && x>176 && x<466)return this.accept()
    else return
    menuSound('move')
  }
  get needle(){return 0.5+0.49*Math.sin(this.time*2.64-1.57)}
  get zone(){return [0.34,0.69,0.48][this.ignition]}
  step(dt:number,down:Keys,tap:Keys,advance:boolean){
    if(this.finished)return
    this.time+=dt
    this.clock+=dt
    this.age+=dt
    this.delay-=dt
    this.flash-=dt
    const s=this.stage, action=tap('e','enter',' '), t=this.time
    if(this.failure){
      if(t>0.32 && (action||tap('r')))this.retry()
      return
    }
    if(this.route){
      const r=this.route
      const result=r.step(dt,down)
      atmosphere(r.roadPlace,this.clock)
      motor(r.wrecked?'':'ruta',r.speed)
      if(result==='fail')return this.fail('El auto quedó destruido.')
      if(s==='fuga'){
        this.escape.step(r)
        if(this.escape.free){
          this.save.damage=r.damage
          return this.next()
        }
        if(this.escape.caught || result==='done')this.fail('La policía cerró la salida. Necesitas tres desvíos.')
        return
      }
      if(result==='done'){
        if(s!=='ruta')this.save.damage=r.damage
        this.next()
      }
      return
    }
    atmosphere(isTask(s)||s==='llegada'||s==='alarma'||s==='encendido'?'prison':
      s==='inicio'?'suburb':s==='entrega'||s==='aparcar'?'dock':s==='tienda'?'street':'hangar',this.clock)
    if(isCut(s)){
      const beat=beats[s][this.shot]
      if(s==='cabina' && !this.shot && Math.floor(t*1.5)!==Math.floor((t-dt)*1.5))fx('spray')
      if(s==='alarma' && this.shot===2)motor('ruta',limit(this.age))
      if(s==='libre')motor('ruta',0.7)
      if(s==='inicio' && this.shot===3 && this.age>beat[0]*0.8)motor('ruta',0.42)
      if(advance||this.age>=beat[0]){
        this.age=0
        if(++this.shot>=beats[s].length) return this.next()
        if(s==='entrega' && this.shot===2)fx('access')
        if(s==='inicio' && this.shot===3)fx('unlatch')
      }
      return
    }
    if(isTask(s)){
      this.yard.step(dt,down)
      if(this.yard.alert>=1)return this.fail('Te descubrieron en el depósito.')
      if(action && this.yard.near(s)){
        fx(s==='acceso'?'lift':s==='gancho'?'metal':'unlatch')
        this.next()
      }
      return
    }
    if(s==='encendido' && action && this.delay<=0){
      if(Math.abs(this.zone-this.needle)<=0.145){
        fx('access')
        if(++this.ignition===3){fx('starter');this.next()}
      }else{fx('metal');this.delay=0.32}
      return
    }
    if(s==='aparcar'){
      this.lane=limit(this.lane+dt*178*(+down('d','arrowright')-+down('a','arrowleft')),104,545)
      const aligned=Math.abs(this.lane-468)<=43
      const drive=+down('w','arrowup')-+down('s','arrowdown')
      this.depth=limit(this.depth+dt*drive*0.83,0,aligned?1:0.34)
      motor('ruta',Math.abs(drive)*0.4)
      if(aligned && this.depth>=1){fx('shut');this.next()}
      return
    }
    if(s==='tienda'){
      this.hero.step(dt,down,209,294,down('shift')?163:109)
      if(this.hero.move && Math.floor(t*3)!==Math.floor((t-dt)*3))fx('step')
      if(this.atShop && action){fx('unlatch');this.next()}
      return
    }
    if(s==='reparar' && action){
      this.save.damage=0;fx('lift');this.next();return
    }
    if(this.menu){
      const dir=+tap('arrowright','d','arrowdown','s')-+tap('arrowleft','a','arrowup','w')
      const n=this.entries.length
      if(dir){this.choice=(this.choice+dir+n)%n;menuSound('move')}
      if(action)this.accept()
    }
  }
  private get atShop(){return Math.hypot(this.hero.x-455,this.hero.y-213)<51}
  private drive(c:C,r:Course){
    r.draw(c)
    if(r.wrecked)return
    if(this.stage==='fuga')return this.escape.draw(c,r)
    const d=r.distance/roadScale
    if(this.stage==='ruta'){
      const lines:[number,string][]=[
        [1,'Cal   •   Esta vez el puente lo cruzamos por arriba.'],
        [12,'Jason   •   ¿Y el Phoenix de quién es?'],
        [16,'Cal   •   De Brian, si le preguntas a Brian.'],
        [26,'Cal   •   Dejamos atrás los Cayos. Bienvenido a Hamlet.'],
        [38,'Cal   •   Ya tengo la frecuencia de la policía.'],
      ]
      const line=lines.find(([a])=>d>=a && d<a+3.35)
      if(line)bottom(line[1])
      if(d>26 && d<30){
        b(439,231,189,51,'#111224de')
        l('HAMLET',531,259,27,ice,true,'Title')
        l('DISTRITO SUR',531,273,9,gold,true)
      }
    }
    if(this.stage==='almacen' && d>13 && d<17)bottom('Cal   •   Te espero en el muelle de Key Lento.')
  }
  draw(c:C){
    const s=this.stage,t=this.time
    c.save()
    if(this.route)this.drive(c,this.route)
    else if(isCut(s))cinema(c,s,this.shot,limit(this.age/beats[s][this.shot][0]),t,this.save.color,this.save.outfit,this.save.damage)
    else if(isTask(s))yard(c,this.clock,this.yard,s)
    else if(s==='encendido'){
      gradient(0,360,['#302038','#5e3c4f','#0f1021'])
      side(c,320,172,1.28,-1)
      b(110,193,420,100,ink)
      l('ENCENDIDO   /   '+(this.ignition+1)+' DE 3',320,219,17,ice,true,'Title')
      b(140,237,360,12,'#68556a')
      b(140+360*(this.zone-0.145),237,105,12,mint)
      b(137+360*this.needle,230,6,26,this.delay>0?pink:ice)
      l('Pulsa E cuando la aguja esté en la franja verde',320,278,12,gold,true)
    } else if(s==='reparar'||s==='color'){
      workshop(c,t,s==='color'?this.choice:-1,this.save.damage)
      if(s==='reparar')bottom('E   •   Reparar el Phoenix antes de pintarlo')
      else {
        paints.forEach(([name,col],i)=>{
          const x=24+148*i
          b(x,284,143,39,this.choice===i?ice:ink)
          b(x+6,291,130,7,col)
          l(name,x+71,314,11,this.choice===i?ink:ice,true)
        })
        bottom('← / →   Elegir pintura      E   Repintar')
      }
    } else if(s==='aparcar'){
      dock(c,t,this.save.color,this.depth,this.lane,this.save.damage)
      tip(c,'A / D   Alinea el auto con la marca verde\nW   Avanza     S   Retrocede')
    } else if(s==='tienda'){
      street(c,t,this.hero)
      tip(c,'Pago de Brian    +$'+reward+'\nSaldo    $'+this.save.cash,mint)
      bottom(this.atShop?'E   •   Entrar en Coast Threads':'Camina hasta la tienda de ropa')
    } else if(s==='ropa'){
      fitting(c,t,this.choice)
      b(33,54,271,209,'#111125ef')
      l('COAST THREADS',54,90,25,gold,false,'Title')
      clothes.forEach(([name,col],i)=>{
        const y=108+42*i
        b(42,y,253,39,this.choice===i?ice:'#343045')
        b(51,y+8,21,23,col)
        l(name,85,y+25,13,this.choice===i?ink:ice)
      })
      bottom('↑ / ↓   Elegir conjunto      E   Cambiarse')
    } else fitting(c,t,this.save.outfit)
    if(this.flash>0){
      c.globalAlpha=limit(this.flash/0.28)*0.84
      b(0,0,640,360,ink)
      c.globalAlpha=1
    }
    if(this.failure){
      b(0,0,640,360,'#1a081baf')
      b(0,115,640,130,'#130d21ed')
      l('MISIÓN FALLIDA',320,164,37,pink,true,'Title')
      l(this.failure,320,193,13,ice,true)
      l('E   /   Reintentar desde el último punto',320,223,12,gold,true)
    }
    c.restore()
  }
}
function bottom(text:string){
  b(0,326,640,34,'#111125ee')
  l(text,320,347,12,ice,true)
}

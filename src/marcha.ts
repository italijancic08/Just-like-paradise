import { box as b, poly as p } from './arte'
import type { C } from './pesca/taller'

// En el perfil del atlas el codo estaba fijo. Conservar cabeza, piernas y
// calzado, y girar ambos segmentos del brazo desde el hombro en contrafase.
const shirts:Record<string,string[]> = {
  duval:['#f6efd7','#c8c1ba'],p0_0:['#f6efd7','#c8c1ba'],
  donHurt:['#bb6bb7','#804478'],donDust:['#bb6bb7','#804478'],donKeys:['#bb6bb7','#804478'],
  brian:['#44877b','#286357'],brianSun:['#44877b','#286357'],calKeys:['#793e54','#57283c'],
}
export function stride(c:C,key:string,im:HTMLImageElement,x:number,y:number,z:number,
  row:number,frame:number,d:number){
  if(!(key in shirts))return false
  if(d%2===0){
    // Frente y espalda: inclinar las mangas con el paso y acortar el brazo que se aleja.
    const x0=frame*96, side=key==='calKeys'?15:12
    const swing=Math.sin(frame*Math.PI/4)*(d===2?-1:1)
    c.save()
    c.translate(Math.round(x),Math.round(y))
    c.scale(z,z)
    c.drawImage(im,x0,row,96,34,-48,-88,96,34)
    c.drawImage(im,x0+48-side,row+34,side*2,34,-side,-54,side*2,34)
    c.drawImage(im,x0,row+68,96,28,-48,-20,96,28)
    for(const sign of [-1,1]){
      const phase=sign*swing, width=48-side
      c.save()
      c.translate(sign*side,-51)
      c.rotate(-sign*(0.065+phase*0.065))
      c.scale(1,1+phase*0.09)
      const left=sign===1?0:-width
      c.drawImage(im,x0+48+left+sign*side,row+34,width,34,left,-3,width,34)
      c.restore()
    }
    c.restore()
    return true
  }
  const [shirt,shade]=shirts[key], cal=key==='calKeys', don=key.startsWith('don')
  const swing=-Math.sin(frame*Math.PI/4)
  const lift=2*Math.abs(swing), width=cal?12:don?6:8
  const outline='#271827'
  c.save()
  c.translate(Math.round(x),Math.round(y))
  c.scale(z,z)
  // La silueta original aporta los pies y la cabeza en sus posiciones animadas.
  c.drawImage(im,96*frame,row+64,96,32,-48,-24,96,32)
  c.scale(d===1?-1:1,1)
  function arm(back:boolean){
    c.save()
    c.translate(back?-2:2,-46+lift)
    c.rotate((back?-1:1)*swing*-0.52)
    const w=don?2:3
    const skin=back?'#bc704a':'#ed9a63'
    b(-w-1,-3,2*w+2,16,outline)
    b(-w,-2,2*w,15,skin)
    if(cal || key.startsWith('brian')){
      b(-w-1,-3,2*w+2,12,shade)
      b(-w,-2,2*w,10,shirt)
      b(-w,0,1,6,'#ffffff35')
    }else b(-w,0,1,11,'#ffc188')
    c.translate(0,11)
    c.rotate(-0.22-0.12*swing)
    b(-w-1,1,2*w+2,11,outline)
    b(-w,0,2*w,11,skin)
    b(-w,1,1,8,'#ffc188')
    b(-w-1,10,w*2+2,6,outline)
    b(-w,10,w*2,5,skin)
    b(-w+1,10,w,2,'#ffbd80')
    c.restore()
  }
  arm(true)
  b(-4,-55+lift,9,8,'#d98957')
  const top=-50+lift
  b(-width-1,top,2*width+2,-23-top,outline)
  b(-width,top+1,2*width,-25-top,shirt)
  b(-width,top+4,3,-28-top,shade)
  b(-width,-31,width*2,1,shade)
  b(-width,-26,2*width,3,'#493749')
  b(2,-26,4,3,'#edc071')
  if(cal) b(4,top+3,7,-29-top,'#d6cbd4')
  if(don) for(let i=0;i<3;i++)b(-5,top+4+i*6,8,2,'#e99ce1')
  else if(key.startsWith('brian'))for(let i=0;i<4;i++)b(i*4-7,top+5+(i%2)*10,3,3,'#a8bc78')
  else if(!cal)p('#e49560',-2,top+1,7,top+1,5,top+9)
  arm(false)
  c.scale(d===1?-1:1,1)
  const h=Math.round(36+lift)
  c.drawImage(im,96*frame,row,96,h,-48,-88,96,h)
  c.restore()
  return true
}

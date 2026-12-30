import { box, glow, poly } from './arte'
import type { C } from './pesca/taller'

// Correa cruzada al frente. El bolso sigue el torso en los giros y las caídas.
export function bag(c:C,x:number,y:number,dir:number,t:number,burst=-1,fall=0,z=1) {
  c.save()
  c.translate(Math.round(x+fall*19),Math.round(y-39*z+fall*19))
  c.scale(dir===1?-z:z,z)
  if (fall) c.rotate(fall*1.4)
  const swing = Math.round(Math.sin(t*9))
  if(dir===0){
    poly('#291e28',-10,-13,-5,-13,12,9,9,13)
    poly('#a57048',-9,-13,-7,-13,11,10,10,11)
    box(-4,-5,6,4,'#ebba73')
    box(-3,-4,4,2,'#513331')
    box(11,4,5,11,'#492535')
    box(12,6,3,7,'#af6b43')
    c.restore()
    return
  }
  if(dir===2){
    for(const a of [-9,6]){
      box(a,-13,5,16,'#241827')
      box(a+1,-12,2,15,'#a76d46')
    }
    c.translate(swing,-6)
  }else{
    poly('#281f27',-17,0,-5,-13,3,-12,-12,5)
    poly('#a66d45',-15,1,-5,-12,-1,-12,-13,4)
    c.translate(-14+swing,Math.abs(swing)-4)
    c.scale(.79,1)
  }
  const torn=burst>=0
  box(-12,-3,25,17,'#21192a')
  box(-10,-5,19,21,'#21192a')
  box(-10,-2,21,15,torn?'#761c61':'#82543f')
  box(-9,-3,18,8,torn?'#c52b71':'#ca915d')
  box(-8,-2,16,2,torn?'#481834':'#efbd7f')
  box(-2,3,4,5,'#342339')
  box(-1,4,2,2,'#f2c980')
  for(const u of [-9,6]){
    box(u,-3,3,17,'#432438')
    box(u,-1,2,3,'#d1975f')
    box(u,6,3,2,'#edba72')
  }
  if(torn && burst<1.35){
    const u=burst/1.35
    c.globalAlpha=1-u
    glow(0,0,92,'#ff005aac')
    for(let i=0;i<68;i++){
      const k=1-(1-u)**4, a=i*2.4, r=(i*29%82+9)*k
      box(Math.cos(a)*r,Math.sin(a)*r-31*k+102*u*u,2+i%6,3+i%5,i%3?'#ad074c':'#ff3781')
    }
  }
  c.restore()
}

export function shutters(k:number) {
  for(const [x,y,w,h] of [[14,109,52,121],[426,91,113,97],[94,128,270,69]]){
    box(x-3,y-5,w+6,7,'#272239')
    const bottom=Math.round(h*k)
    for(let i=0;i<bottom;i+=7){
      box(x,y+i,w,Math.min(7,bottom-i),'#4f5669')
      box(x,y+i,w,2,'#8791a0')
      box(x,y+i+2,w,1,'#b1b5b8')
    }
    box(x,y+bottom,w,4,'#211f31')
    box(x+3,y+bottom,w-6,1,'#f4b569')
  }
}

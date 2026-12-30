import { box, glow, poly } from './arte'
import type { C } from './pesca/taller'

// El bolso cuelga de la cadera, incluso cuando las dos manos se usan para trepar.
export function bag(c:C,x:number,y:number,dir:number,t:number,burst=-1,fall=0) {
  c.save()
  c.translate(Math.round(x+fall*19),Math.round(y-31+fall*19))
  if(dir===1)c.scale(-1,1)
  if (fall) c.rotate(fall*1.4)
  const swing = Math.sin(t*9)*2
  c.translate(-9+swing,Math.round(Math.abs(swing)))
  poly('#271926',0,0,12-swing,-17,15-swing,-17,4,2)
  poly('#9f7556',1,0,13-swing,-17,14-swing,-17,3,0)
  const torn=burst>=0
  box(-12,-3,25,17,'#21192a')
  box(-10,-5,19,21,'#21192a')
  box(-10,-2,21,15,torn?'#761c61':'#82543f')
  box(-9,-3,18,8,torn?'#c52b71':'#ca915d')
  box(-8,-2,16,2,torn?'#481834':'#efbd7f')
  box(-2,3,4,5,'#342339')
  box(-1,4,2,2,'#f2c980')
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

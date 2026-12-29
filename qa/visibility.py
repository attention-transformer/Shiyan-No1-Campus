"""Compare the delivered view with a full scene in the same WebGL context.

This uses layer 0 as the unculled reference, alternating A/B/A so any
unrelated fluctuation in the renderer can be distinguished from culling.
Does not overwrite the game's animation state or require a debug build.
"""
import argparse, json
from pathlib import Path
from playwright.sync_api import sync_playwright

script = """async ([stride,sun])=>{
 const {renderer:r,nav,draw,climate,tour,stops,trails,camera}=campus
 const gl=r.getContext(),render=r.render
 campus.freeze()
 let full=false
 r.render=function(scene,cam){
   if(!full||cam!==camera)return render.call(this,scene,cam)
   const prev=cam.layers.mask
   cam.layers.set(0)
   try{return render.call(this,scene,cam)}
   finally{cam.layers.mask=prev}
 }
 const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
 const pixels=Array.from({length:3},()=>new Uint32Array(w*h))
 const records=[]
 function frame(k){
  full=k===1
  if(sun)r.shadowMap.needsUpdate=true
  draw(0)
  const {calls,triangles}=r.info.render
  gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(pixels[k].buffer))
  full=false
  return {calls,triangles}
 }
 function sample(key){
  draw(0);draw(0)
  const a=frame(0),b=frame(1),c=frame(2)
  const [x,y,z]=pixels
  let changed=0,noise=0
  for(let i=0;i<x.length;i++){
    if(x[i]!==z[i])noise++
    else if(x[i]!==y[i])changed++
  }
  if(gl.getError())throw Error('WebGL error')
  records.push({key,a,b,c,changed,noise})
 }
 try{
  nav.home();sample('home')
  for(let i=0;i<stops.length;i++){
    if(!nav.visit(i))throw Error('Invalid landing '+i)
    sample('place'+i)
  }
  for(const [kind,count] of [['walk',trails.length],['shot',tour.length]]){
   for(let i=0;i<count;i++){
    if(kind==='walk')nav.follow(i);else nav.guide(i)
    nav.s.paused=true
    for(let k=0;k<stride;k++){
     nav.s.progress=(k+.5)/stride
     sample(kind+i+'-'+k)
    }
   }
  }
  for(const [season,time,weather] of [['winter','night','snow'],['autumn','dusk','rain'],['spring','morning','partly']]){
    climate.set({season,time,weather})
    for(const i of [0,2,9,28,41,47,51,52,66,67,74,75]){
     nav.visit(i)
     campus.tick(1/30)
     sample(season+i)
    }
  }
 }finally{r.render=render}
 return {w,h,sun,records}
}"""

def main():
    cli=argparse.ArgumentParser()
    cli.add_argument('path',type=Path)
    cli.add_argument('report',type=Path)
    cli.add_argument('--channel',default='chrome')
    cli.add_argument('--steps',type=int,default=3,choices=range(1,20))
    cli.add_argument('--portrait',action='store_true')
    cli.add_argument('--sun',action='store_true',help='Recompute the directional shadow on every compared frame')
    args=cli.parse_args()
    with sync_playwright() as p:
        b=p.chromium.launch(channel=args.channel,args=['--enable-webgl','--ignore-gpu-blocklist'])
        w,h=(390,844) if args.portrait else (1280,720)
        g=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce')
        errors=[]
        g.on('pageerror',lambda e:errors.append(str(e)))
        g.goto(args.path.resolve().as_uri())
        g.wait_for_function('!!window.campus',timeout=120000)
        data=g.evaluate(script,[args.steps,args.sun])
        b.close()
    data['errors']=errors
    rows=data['records']
    changed=[(t['key'],t['changed']) for t in rows if t['changed']]
    jitter=[(t['key'],t['noise']) for t in rows if t['noise']]
    active=sum(t['a']['calls']<t['b']['calls'] for t in rows)
    print(len(rows),'positions,',active,'with savings, differences',changed[:12],'unsteady',jitter[:12])
    args.report.parent.mkdir(exist_ok=True,parents=True)
    args.report.write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n',encoding='utf8')
    assert active>0 and not changed and not jitter and not errors

if __name__=='__main__':main()

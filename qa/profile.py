"""Time from opening HTML, draws and real frame pacing on visible page."""
from harness import *
with sync_playwright() as p:
 started=time.time()
 b,g=start(p,int(os.getenv('WIDTH','1440')),int(os.getenv('HEIGHT','810')))
 g.evaluate('campus.freeze()')
 print('load seconds',round(time.time()-started,2),g.evaluate('campus.loadTimes'),flush=True)
 g.set_default_timeout(200000)
 for name in sys.argv[1:] or ['home','13','41','0','20']:
  result=g.evaluate("""async n=>{
   const {nav,renderer,scene,camera}=campus
   if(n==='home')nav.home();else nav.visit(+n)
   campus.draw(0)
   const counts={},single=[]
   const gl=renderer.getContext(),pixel=new Uint8Array(4)
   const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
   sync()
   const fun=renderer.renderBufferDirect
   renderer.renderBufferDirect=function(c,s,g,m,o,w){
      if(s===scene&&g&&o.isMesh){
        const k=[o.name||g.type,(m.userData.finish||m.name||m.type),c===camera?'eye':'aux'].join(' ')
        const v=(g.index||g.attributes.position).count*(o.isInstancedMesh?o.count:1)/3
        counts[k]??=[0,0];counts[k][0]++;counts[k][1]+=v
        single.push([k,Math.round(v),o.isInstancedMesh?o.count:0])
      }
      return fun.call(this,c,s,g,m,o,w)
   }
   campus.draw(0)
   renderer.renderBufferDirect=fun
   sync()
   let last=performance.now(),ts=[],cs=[]
   for(let i=0;i<60;i++){
    await new Promise(r=>requestAnimationFrame(r))
    let t=performance.now()
    if(i>=4)ts.push(t-last)
    last=t
    if(n!=='home')nav.turn(.00031,0)
    campus.tick(.01667)
    if(i>=4)cs.push(performance.now()-t)
   }
   const avg=a=>Math.round(a.reduce((x,y)=>x+y)/a.length*10)/10
   return {mean:avg(ts),p90:ts.sort((a,b)=>a-b)[Math.floor(ts.length*.9)],cpu:avg(cs),meta:campus.metrics(),stats:Object.entries(counts).sort((a,b)=>b[1][1]-a[1][1]).slice(0,18),single:single.sort((a,b)=>b[1]-a[1]).slice(0,8)}
  }""",name)
  print(name, json.dumps(result,ensure_ascii=False),flush=True)
 b.close()

"""Per-stage load budget, including first GPU work in a fresh browser."""
from harness import *
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True,args=["--enable-webgl","--ignore-gpu-blocklist","--enable-unsafe-swiftshader","--no-first-run"])
 g=b.new_page(viewport=dict(width=1280,height=720))
 g.on('pageerror',lambda m:print('ERROR',m))
 g.on('console',lambda m:print(m.type,m.text[:450]) if m.type in ('error','warning') else None)
 g.add_init_script("""(()=>{
  window.TOT={}
  window.SEG=[]
  window.PROG=new WeakMap()
  window.FIRST=0
  const proto=WebGL2RenderingContext.prototype
  for(let k of ['createProgram','getParameter','attachShader','getActiveAttrib','getActiveUniform','getShaderInfoLog','getProgramInfoLog','getProgramParameter','getUniformLocation','texSubImage2D','texImage2D','bufferData','bufferSubData','shaderSource','compileShader','linkProgram','useProgram','generateMipmap','drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced','pixelStorei','clear','bindTexture','createTexture']){
   const fn=proto[k]
   proto[k]=function(...a){
    const t=performance.now(),res=fn.apply(this,a),d=performance.now()-t
    if(!window.TOT)return res
    if(k==='shaderSource')PROG.set(a[0],a[1].length+':'+(a[1].match(/#define SHADER_NAME (.*)/)?.[1]||a[1].slice(0,20)))
    if(k==='attachShader')PROG.set(a[0],PROG.get(a[1]))
    let rec=TOT[k]??={n:0,t:0}
    rec.n++;rec.t+=d
    if(d>33)SEG.push([Math.round(t),k,Math.round(d),PROG.get(a[0])])
    return res
   }
  }
 })()""")
 t=time.time();g.goto(target)
 g.wait_for_function('!!window.campus',timeout=120000)
 g.evaluate('campus.freeze()')
 print(round(time.time()-t,2),g.evaluate('campus.loadTimes'),flush=True)
 d=g.evaluate("()=>({tot:TOT,seg:SEG,programs:campus.renderer.info.programs.map(p=>[p.name,p.usedTimes])})")
 print('programs',len(d['programs']),d['programs'],flush=True)
 print('methods',sorted([(round(v['t']),k,v['n']) for k,v in d['tot'].items()],reverse=True)[:13])
 for i in sorted(d['seg'],key=lambda a:a[2],reverse=True)[:18]:print(*i)
 b.close()

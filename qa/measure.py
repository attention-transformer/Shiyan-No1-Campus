"""Paired replay on the actual distributed pages. Requires installed browsers and Playwright.
python -X utf8 qa/measure.py startup before.html after.html result.json --rounds 10
See DEVELOPMENT.md for timing boundaries. No browser flags change the image quality.
"""
from pathlib import Path
from base64 import b64decode
from playwright.sync_api import sync_playwright
import argparse, json, statistics, platform, hashlib, math

parser=argparse.ArgumentParser()
parser.add_argument('kind',choices=['startup','switch','routes','idle','views','same','gallery','pixels','controls'])
parser.add_argument('before')
parser.add_argument('after')
parser.add_argument('out',type=Path)
parser.add_argument('--frames',type=Path,help='Save pixel-test frames and poses for local inspection')
parser.add_argument('--match-cameras',action='store_true',
    help='Match the old point and tour camera settings in both builds')
parser.add_argument('--channel',default='chrome')
parser.add_argument('--rounds',default=1,type=int)
parser.add_argument('--seconds',default=60,type=float)
args=parser.parse_args()
if args.match_cameras and (args.before=='-' or args.kind not in ['pixels','views','switch','routes']):
    parser.error('--match-cameras requires both pages and a camera replay')
results=[]
def address(value):
    return value if '://' in value else Path(value).resolve().as_uri()
def digest(value):
    return hashlib.sha256(Path(value).read_bytes()).hexdigest() if '://' not in value and value!='-' else value

report={'experiment':args.kind,'system':platform.system(),'channel':args.channel,'seconds':args.seconds,
        'inputs':[digest(v) for v in (args.before,args.after)],'rows':results}

def save():
    args.out.parent.mkdir(parents=True,exist_ok=True)
    args.out.write_text(json.dumps(report,ensure_ascii=False,indent=1),encoding='utf8',newline='\n')
def quantile(values,f):
    return round(sorted(values)[math.ceil(f*len(values))-1],3)
def timing(dt):
    return dict(frames=len(dt),elapsed=round(sum(dt),1),fps=round(1000*len(dt)/sum(dt),2),
                p50=quantile(dt,.5),p95=quantile(dt,.95),p99=quantile(dt,.99),peak=round(max(dt),2),
                over50=sum(x>50 for x in dt),over100=sum(x>100 for x in dt),over240=sum(x>240 for x in dt))
def browser(p):
    b=p.chromium.launch(channel=args.channel,headless=True,args=['--enable-webgl','--ignore-gpu-blocklist','--no-first-run','--enable-precise-memory-info'])
    report['browser']=b.version
    return b

observe="""(()=>{
 window.stat={long:[],when:0,peakJS:0}
 const heapTimer=setInterval(()=>{
  stat.peakJS=Math.max(stat.peakJS,performance.memory?.usedJSHeapSize||0)
  if(stat.when)clearInterval(heapTimer)
 },40)
 new PerformanceObserver(list=>{for(const e of list.getEntries())stat.long.push([Math.round(e.startTime),Math.round(e.duration)])}).observe({type:'longtask',buffered:true})
 new MutationObserver(()=>{
  if(!stat.when&&document.getElementById('loading')?.hidden){
    stat.when=performance.now()
    stat.bootHeap=performance.memory?.usedJSHeapSize
  }
 }).observe(document,{subtree:true,attributes:true,attributeFilter:['hidden']})
})()"""
summary="""()=>{
 const n=performance.getEntriesByType('navigation')[0],r=campus.renderer
 return {ready:stat.when,received:n.responseEnd,bytes:n.encodedBodySize,transfer:n.transferSize,
     dcl:n.domContentLoadedEventEnd,load:campus.loadTimes,heap:stat.bootHeap,peakJS:Math.max(stat.bootHeap,stat.peakJS),programs:r.info.programs.length,
     ...r.info.memory,dpr:r.getPixelRatio(),long:stat.long.filter(([at])=>at<stat.when)}
}"""
input_sample="""()=>{
 window.inputs=[];window.gaps=[]
 let last=0
 function tick(t){
   if(last&&t>last)gaps.push([t,t-last])
   last=t;requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
 addEventListener('click',e=>{
  const c=campus, b=e.target.closest('button')
  if(!b)return
  const rec={button:b.id||b.dataset.mode,at:e.timeStamp,callbacks:[]}
  inputs.push(rec)
  function snap(){
   const r=c.renderer
   rec.callbacks.push({gap:performance.now()-e.timeStamp,step:c.nav.s.step,mode:c.nav.s.mode,
    frame:r.info.render.frame,calls:r.info.render.calls, ...r.info.memory,programs:r.info.programs.length})
   if(rec.callbacks.length<3)requestAnimationFrame(snap)
  }
  requestAnimationFrame(snap)
 },true)
}"""
def open_scene(p,source,fragment='',width=1440,height=900,reduce=False):
    b=browser(p)
    g=b.new_page(viewport={'width':width,'height':height},device_scale_factor=1,
        reduced_motion='reduce' if reduce else 'no-preference')
    errors=[]
    g.on('pageerror',lambda e:errors.append(str(e)[:350]))
    g.on('console',lambda m:errors.append(m.text[:350]) if m.type=='error' or 'INVALID_' in m.text else None)
    g.add_init_script(observe)
    g.set_default_timeout(120000)
    g.goto(source+fragment)
    ready(g)
    report.setdefault('gpu',g.evaluate("""()=>{const gl=campus.renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
     return info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)}"""))
    return b,g,errors
def ready(g):
    g.wait_for_function('window.campus&&stat.when||document.querySelector("#loading progress")?.hidden')
    if not g.evaluate('!!window.campus'):raise RuntimeError(g.locator('#loading').inner_text())
    g.wait_for_timeout(350)

def startup(g,rec,switch=False):
    rec['cold']=g.evaluate(summary)
    g.evaluate(input_sample)
    g.wait_for_timeout(870 if switch else 50)
    if switch:
        g.locator('#modes [data-mode=tour]').click()
        g.wait_for_timeout(360)
        g.locator('#pause').click()
        g.wait_for_timeout(340)
        g.locator('#next').click()
        g.wait_for_timeout(490)
        assert g.evaluate('campus.nav.s.step===1&&campus.nav.s.mode==="tour"')
    else:
        g.locator('#weather').click()
        g.wait_for_timeout(180)
        assert g.locator('#climate').is_visible()
    rec['events']=g.evaluate('inputs')
    rec['gaps']=g.evaluate('gaps.filter(v=>v[1]>30)')
    if switch:
        first=rec['events'][0]['at']
        last=rec['events'][-1]['at']
        prev=g.evaluate('([a,b])=>gaps.filter(v=>v[0]>a&&v[0]<b).map(v=>v[1])',[first,last])
        if prev:rec['previous']=timing(prev)
        rec['firstNext']=rec['events'][-1]['callbacks'][0]['gap']
    else:
        g.reload()
        ready(g)
        rec['warm']=g.evaluate(summary)

run_segment="""async ([kind,ms])=>{
 const {nav,climate,ui,renderer}=campus, clock=document.getElementById('clock')
 climate.set({season:'summer',time:'noon',weather:'clear'})
 nav.home()
 if(kind==='slope')nav.follow(9)
 if(kind==='pond')nav.visit(66)
 if(kind==='garage')nav.visit(75)
 if(kind==='statue')nav.guide(0)
 ui.update()
 await new Promise(done=>setTimeout(done,1300))
 let first=0,last=0,slot=0,dt=[],calls=[],factors=[],heap=0
 return await new Promise(resolve=>{
 function run(now){
  if(!first)first=now
  if(last){
   dt.push(now-last);calls.push(renderer.info.render.calls)
   if(dt.length%30===0){
    heap=Math.max(heap,performance.memory?.usedJSHeapSize||0)
    factors.push(campus.metrics().factor)
   }
  }
  last=now
  const elapsed=now-first
  if(kind==='pond'){
   clock.value=Math.round(720+420*Math.sin(elapsed*Math.PI/8400))
   clock.dispatchEvent(new Event('input',{bubbles:true}))
  }
  if(kind==='statue'&&Math.floor(elapsed/5300)!==slot){
   slot=Math.floor(elapsed/5300)
   document.getElementById(slot%2?'next':'prev').click()
  }
  if(kind==='slope'&&nav.s.progress===1)nav.follow(9)
  if(elapsed<ms)return requestAnimationFrame(run)
  resolve({dt,calls,heap,factors,dpr:renderer.getPixelRatio(),...renderer.info.memory,programs:renderer.info.programs.length})
 }
 requestAnimationFrame(run)
 })
}"""
def routes(g,entry,idx):
    cases=['home','slope','pond','statue','garage']
    cases=cases[idx%5:]+cases[:idx%5]
    entry['cases']={}
    for name in cases:
        data=g.evaluate(run_segment,[name,args.seconds*1000])
        dt=data.pop('dt')
        data.update(timing(dt))
        data['calls']=statistics.median(data['calls'])
        data['minFactor']=min(data['factors'] or [1])
        data['maxFactor']=max(data.pop('factors') or [1])
        entry['cases'][name]=data
        print(name,data['fps'],data['p95'],data['minFactor'],flush=True)
        save()

def controls(g,entry):
    # User clicks, timed from the browser event to the next frame callbacks. The event
    # timer complements rAF. It can omit fast events below its threshold.
    g.evaluate(input_sample)
    g.evaluate("""()=>{
      window.eventDurations=[]
      if(PerformanceObserver.supportedEntryTypes.includes('event'))
        new PerformanceObserver(list=>{
          for(const e of list.getEntries())if(e.interactionId)
            eventDurations.push([e.name,e.duration,e.processingStart-e.startTime])
        }).observe({type:'event',durationThreshold:16})
    }""")
    for i in range(3):
        for key in ['weather','mini','help']:
            g.click('#'+key)
            g.wait_for_timeout(255)
            assert g.locator('dialog[open]').count()==1
            g.locator('dialog[open] [data-close]').first.click()
            g.wait_for_timeout(211)
            assert not g.locator('dialog[open]').count()
    entry['events']=g.evaluate('inputs')
    assert len(entry['events'])==18 and all(r['callbacks'] for r in entry['events'])
    entry['duration']=g.evaluate('eventDurations')

def idle(g,entry):
    g.locator('#mini').click()
    g.wait_for_timeout(500)
    g.evaluate("""()=>{
      const r=campus.renderer, original=r.render
      window.log={calls:0,frames:0,text:0}
      r.render=function(...a){
       const display=this.getRenderTarget()===null
       const out=original.apply(this,a)
       if(display){log.frames++;log.calls+=this.info.render.calls}
       return out
      }
      new MutationObserver(()=>log.text++).observe(document.getElementById('place'),{childList:true})
    }""")
    for mode,ms in [('reduce',12500),('no-preference',3300),('reduce',3300)]:
        g.emulate_media(reduced_motion=mode)
        g.wait_for_timeout(400)
        data=g.evaluate("""async ms=>{
         const zero=performance.now(),start=campus.drawLib.uniforms.clock.value
         Object.assign(log,{calls:0,frames:0,text:0})
         await new Promise(resolve=>setTimeout(resolve,ms))
         return {...log,elapsed:performance.now()-zero,start,end:campus.drawLib.uniforms.clock.value}
        }""",ms)
        entry.setdefault('idle',[]).append(data)
    g.keyboard.press('Escape')
    g.wait_for_timeout(400)
    g.keyboard.down('w')
    g.wait_for_timeout(450)
    g.keyboard.up('w')
    g.wait_for_timeout(470)
    entry['wake']=g.evaluate('log.frames')
    assert entry['wake']>0

gpu_replay="""async mode=>{
 const {renderer:r,nav,climate,draw,stops,tour,trails}=campus
 const gl=r.getContext(),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
 if(!ext)throw Error('GPU 查询不可用')
 campus.freeze()
 const next=()=>new Promise(ok=>requestAnimationFrame(ok))
 let rows=[]
 const pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
 async function read(){
  gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
  const a=new Uint8Array(await crypto.subtle.digest('SHA-256',pixels))
  return Array.from(a,n=>n.toString(16).padStart(2,'0')).join('')
 }
 async function batch(key,warm,n,repeat,check){
  const queries=[],calls=[],cpu=[]
  for(let i=0;i<warm;i++)draw(0)
  for(let i=0;i<n;i++){
   const q=gl.createQuery()
   gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
   const start=performance.now()
   if(repeat)climate.set({minute:710})
   draw(0)
   cpu.push(performance.now()-start)
   gl.endQuery(ext.TIME_ELAPSED_EXT)
   queries.push(q)
   calls.push(r.info.render.calls)
  }
  const hash=check?await read():null
  while(!gl.getQueryParameter(queries.at(-1),gl.QUERY_RESULT_AVAILABLE))await next()
  if(gl.getParameter(ext.GPU_DISJOINT_EXT))throw Error('计时被打断')
  const gpu=queries.map(q=>{const a=gl.getQueryParameter(q,gl.QUERY_RESULT);gl.deleteQuery(q);return a*1e-6})
  rows.push({key,cpu,calls,gpu,hash})
 }
 if(mode==='same'){
  nav.visit(66);climate.set({minute:710})
  for(const repeated of [true,false,false,true,true,false,false,true])
   await batch(repeated?'repeat':'hold',12,70,repeated,true)
 }else{
  const all=[...stops.map((p,i)=>['place',i]),...trails.map((p,i)=>['walk',i]),...tour.map((p,i)=>['shot',i])]
  for(const [m,i] of all.concat(all.slice().reverse())){
   if(m==='place')nav.visit(i)
   else {m==='walk'?nav.follow(i):nav.guide(i);nav.s.paused=true;nav.s.progress=.5}
   await batch(m+i,2,5,false,false)
  }
 }
 if(gl.getError())throw Error('WebGL 错误')
 return rows
}"""
def gallery(p,source,entry):
    b=browser(p)
    page=b.new_page(viewport=dict(width=1440,height=900),reduced_motion='reduce')
    page.add_init_script("""(()=>{
     window.pair=0
     function probe(){
       const pictures=['old','new'].map(id=>document.getElementById(id))
       if(pictures.every(x=>x?.complete&&x.naturalWidth)&&document.querySelector('#scene')?.getAttribute('aria-busy')!=='true'){
        pair=performance.now();return
       }
       requestAnimationFrame(probe)
     }
     requestAnimationFrame(probe)
    })()""")
    page.goto(source,timeout=120000)
    page.wait_for_function('window.pair>0')
    entry.update(page.evaluate("""()=>{const n=performance.getEntriesByType('navigation')[0]
     return {pair:window.pair,received:n.responseEnd,encoded:n.encodedBodySize,transfer:n.transferSize}}"""))
    b.close()
def materials(g):
    # Only scene material maps. Attachments and global shader uniforms
    # cannot be translated to hardware VRAM from these counts.
    return g.evaluate('''()=>{
      const {scene,renderer:r}=campus
      const textures=new Set(),geometry=new Set()
      let meshes=0,instances=0,triangles=0,vertices=0
      scene.traverse(o=>{
        if(o.isMesh){
          const g=o.geometry,n=o.isInstancedMesh?o.count:1
          meshes++;instances+=n;geometry.add(g)
          vertices+=g.attributes.position.count*n
          triangles+=Math.floor((g.index??g.attributes.position).count/3)*n
        }
        const m=o.material
        if(!m)return
        for(const t of [m.map,m.normalMap,m.bumpMap,m.alphaMap,m.emissiveMap])
          if(t?.image?.width)textures.add(t)
      })
      let pixels=0
      for(const t of textures)pixels+=t.image.width*t.image.height
      return {scene:{meshes,instances,triangles,vertices,geometries:geometry.size},maps:textures.size,pixels,programs:r.info.programs.length,...r.info.memory}
    }''')
def pixels(g,entry):
    g.evaluate('campus.freeze()')
    entry['hashes']={}
    for kind,points in [('place',[28,51,52,54,41,45,47,55,57,66,67,70,72,74,75,2,0,3,9]),('walk',[9,23,28]),('shot',[1,6,7,13,15]),('winter',[66,75]),('rain',[28,41]),('motion',[9,23,28])]:
        for i in points:
            for step in range(3 if kind=='motion' else 1):
              key=kind+str(i)+('-'+str(step) if kind=='motion' else '')
              info=g.evaluate("""async ([kind,i,save,step])=>{
              const {renderer,nav,climate,draw}=campus
              if(kind==='winter')climate.set({season:'winter',time:'night',weather:'snow'})
              if(kind==='rain')climate.set({season:'autumn',time:'dusk',weather:'rain'})
              if(kind==='motion'){
               if(step===0){
                climate.set(i===9?{season:'spring',time:'morning',weather:'partly'}:
                 i===23?{season:'summer',time:'afternoon',weather:'rain'}:
                        {season:'winter',time:'night',weather:'snow'})
                nav.follow(i)
                nav.s.progress=.45
               }
               for(let j=0;j<8;j++)campus.tick(1/30)
              }else if(['walk','shot'].includes(kind)){
               if(kind==='walk')nav.follow(i);else nav.guide(i)
               nav.s.paused=true;nav.s.progress=.5
              }else nav.visit(i)
              draw(0);draw(0)
              const gl=renderer.getContext()
              const a=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
              gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,a)
              const extra=save?{png:renderer.domElement.toDataURL(),view:campus.camera.matrixWorld.elements,projection:campus.camera.projectionMatrix.elements,mode:nav.s.mode}:null
              const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',a))
              return {hash:Array.from(digest,n=>n.toString(16).padStart(2,'0')).join(''),
                 ...extra,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,clock:campus.drawLib.uniforms.clock.value}
            }""",[kind,i,bool(args.frames),step])
              if args.frames:
                  args.frames.mkdir(parents=True,exist_ok=True)
                  name=f"{entry['version']}-{entry['round']}-{key}.png"
                  (args.frames/name).write_bytes(b64decode(info.pop('png').split(',')[1]))
              entry['hashes'][key]=info
    entry['materials']=materials(g)
with sync_playwright() as p:
 for idx in range(args.rounds):
    order=[('before',args.before),('after',args.after)]
    if idx%2:order.reverse()
    for version,source in order:
        if source=='-':continue
        entry={'version':version,'round':idx+1}
        results.append(entry)
        if args.kind=='gallery':
            gallery(p,address(source),entry)
            print(version,entry,flush=True);save()
            continue
        reduced=args.kind in ('views','same','pixels','idle')
        w,h=(1920,1080) if args.kind in ('views','same') else (1280,720) if args.kind=='idle' else (1440,900)
        frag='#place=66' if args.kind in ['idle','switch','controls'] else ''
        b,g,errors=open_scene(p,address(source),frag,w,h,reduced)
        try:
            entry['errors']=errors
            entry['title']=g.title()
            if args.match_cameras:
                # Match both aim points and paths. Actual guided views are checked
                # separately by shots.py, switch, routes and the release suite.
                for key,field in [('tour','matchedShots'),('stops','matchedPlaces')]:
                    current=g.evaluate('JSON.parse(JSON.stringify(campus.'+key+'))')
                    original=report.setdefault('reference_'+key,current)
                    def name(x):return x['name'] if isinstance(x,dict) else x[0]
                    assert [name(x) for x in current]==[name(x) for x in original]
                    entry[field]=[i for i,v in enumerate(current) if v!=original[i]]
                    if entry[field]:
                        g.evaluate('([k,a])=>campus[k].splice(0,campus[k].length,...a)',[key,original])
            if args.kind in ('startup','switch'):startup(g,entry,args.kind=='switch')
            if args.kind=='routes':routes(g,entry,idx)
            if args.kind=='idle':idle(g,entry)
            if args.kind=='controls':controls(g,entry)
            if args.kind=='pixels':pixels(g,entry)
            if args.kind in ['views','same']:entry['gpu']=g.evaluate(gpu_replay,args.kind)
            print(idx+1,version,entry.get('cold',{}).get('ready'),entry.get('warm',{}).get('ready'),entry.get('firstNext'),errors[:1],flush=True)
            assert not errors,errors[:2]
        finally:
            save()
            b.close()

"""Repeat all 124 viewpoints with weather and real screenshots, 20 min by default.
Usage: python -X utf8 qa/endurance.py path-or-url result.json [seconds]
"""
import sys, json, time, hashlib
from base64 import b64encode
from pathlib import Path
from playwright.sync_api import sync_playwright

address, out = sys.argv[1:3]
if '://' not in address:
    address = Path(address).resolve().as_uri()
seconds = float(sys.argv[3]) if len(sys.argv)>3 else 1200
report = dict(seconds=seconds, samples=[], photos=[], errors=[], input=address if address.startswith('http') else hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest())
script = """i=>{
 const {nav,climate,ui,stops,tour,trails}=campus
 const n=stops.length+tour.length+trails.length
 const index=i%n
 const $=id=>document.getElementById(id)
 if(index<stops.length) nav.visit(index)
 else {
   if(index<stops.length+trails.length)nav.follow(index-stops.length)
   else nav.guide(index-stops.length-trails.length)
   nav.s.progress=.5
 }
 if(index%8===0){
   const k=Math.floor(index/8)
   climate.set({season:['summer','winter','spring','autumn'][k%4],
     time:['noon','night','morning','dusk'][k%4],
     weather:['clear','snow','partly','rain','fog','cloudy'][k%6]})
   ui.refresh()
 }
 ui.update()
 if(index===66)$('shoot').click()
}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--enable-webgl','--ignore-gpu-blocklist','--no-first-run','--enable-precise-memory-info'])
    g=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True)
    g.on('pageerror',lambda e:report['errors'].append(str(e)[:300]))
    g.on('console',lambda m: report['errors'].append(m.text[:250]) if m.type=='error' or 'INVALID_' in m.text else None)
    g.on('download',lambda d:report['photos'].append(d.suggested_filename))
    g.goto(address)
    g.wait_for_function('!!window.campus',timeout=120000)
    report.update(browser=b.version,title=g.title(),views=g.evaluate('campus.stops.length+campus.trails.length+campus.tour.length'))
    count=report['views']*3
    g.evaluate("""()=>{
      window.probe={last:performance.now(),dt:[]}
      function frame(t){if(t>probe.last)probe.dt.push(t-probe.last);probe.last=t;requestAnimationFrame(frame)}
      requestAnimationFrame(frame)
    }""")
    start=time.monotonic()
    def log():
        Path(out).write_text(json.dumps(report,ensure_ascii=False,indent=1),encoding='utf8',newline='\n')
    for i in range(count):
        g.evaluate(script,i)
        until=start+(i+1)*seconds/count
        if until>time.monotonic():
            g.wait_for_timeout(max(0,until-time.monotonic())*1000)
        # Check the browser's composited central patch, without forcing
        # WebGL to preserve or synchronously read back every normal frame.
        image=g.screenshot(clip=dict(x=512,y=348,width=416,height=204),type='jpeg',quality=63)
        brightest=g.evaluate('''async data=>{
          const im=new Image()
          im.src='data:image/jpeg;base64,'+data
          await im.decode()
          const c=document.createElement('canvas');c.width=64;c.height=32
          const ctx=c.getContext('2d',{willReadFrequently:true})
          ctx.drawImage(im,0,0,64,32)
          const a=ctx.getImageData(0,0,64,32).data
          let brightest=0
          for(let i=0;i<a.length;i+=4)brightest=Math.max(brightest,a[i],a[i+1],a[i+2])
          return brightest
        }''',b64encode(image).decode())
        rec=g.evaluate("""()=>{
          const r=campus.renderer,gl=r.getContext(),s=campus.nav.s
          return {geom:r.info.memory.geometries,textures:r.info.memory.textures,
           programs:r.info.programs?.length,factor:campus.metrics().factor,
           jsMiB:Math.round((performance.memory?.usedJSHeapSize||0)/1048576),
           lost:gl.isContextLost(),error:gl.getError(),dt:probe.dt.splice(0),
           finite:[s.x,s.y,s.z,s.fov].every(Number.isFinite),calls:r.info.render.calls,
           active: !document.hidden && document.querySelector('#loading').hidden}
        }""")
        dt=sorted(rec.pop('dt'))
        rec.update(i=i,peakChannel=brightest,sec=round(time.monotonic()-start,2),frames=len(dt),
            slow=sum(x>50 for x in dt),max=round(max(dt or [0]),1),
            p95=round(dt[round(.95*(len(dt)-1))],1) if dt else None)
        report['samples'].append(rec)
        if brightest<=1 or not dt or rec['lost'] or rec['error'] or not rec['finite'] or not rec['active'] or not rec['calls']:
            report['errors'].append(i)
        if (i+1)%12==0 or i+1==count:
            print(i+1,rec['sec'],rec['textures'],rec['geom'],rec['programs'],len(report['errors']),flush=True)
            log()
    report['elapsed']=round(time.monotonic()-start,2)
    for d in list(report['photos']):print(d)
    log()
    b.close()
assert not report['errors'] and len(report['photos'])==3, report['errors']

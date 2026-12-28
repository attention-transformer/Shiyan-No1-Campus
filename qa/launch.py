from harness import *
import re
from urllib.parse import urlsplit
with sync_playwright() as v:
    edge='edge' in sys.argv
    b=v.chromium.launch(channel='msedge' if edge else 'chrome',headless=True,args=['--enable-webgl','--ignore-gpu-blocklist','--no-first-run','--enable-unsafe-swiftshader'])
    where=os.getenv('CAMPUS_URL') or target
    mode='http' if where.startswith('http') else 'file'
    c=b.new_context(viewport={'width':1366,'height':768})
    if mode=='file':c.set_offline(True)
    pg=c.new_page()
    errors=[]; local=[]
    pg.on('request',lambda r:local.append(r.url[:136]))
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.on('console',lambda m:errors.append(m.text[:340]) if m.type=='error' or 'INVALID_' in m.text else None)
    t=time.perf_counter()
    pg.goto(where,wait_until='commit')
    pg.locator('#loading').wait_for(state='visible')
    pg.screenshot(path=out/'review'/('arrival-'+mode+'.jpg'),quality=91)
    pg.wait_for_function("window.campus || document.querySelector('progress').hidden",timeout=110000)
    assert pg.evaluate('!!window.campus'),[errors,pg.locator('#loading').inner_text()]
    pg.evaluate("campus.freeze();campus.tick(0)")
    print('seconds',round(time.perf_counter()-t,2),pg.evaluate('campus.loadTimes'),flush=True)
    def pos():
        return pg.evaluate("()=>[campus.nav.s.mode,campus.nav.s.x,campus.nav.s.y,campus.nav.s.z,document.getElementById('place').innerText]")
    print(mode,pos())
    pg.screenshot(path=out/'review'/('launch-'+mode+'.jpg'),quality=94)
    for k in [13,41,45,46,47,48,0]:
        pg.evaluate("k=>{window.location.hash='place='+k}",k)
        pg.wait_for_function("k=>campus.nav.s.mode==='walk'&&Math.abs(campus.nav.s.x-campus.stops[k].x)<.05&&Math.abs(campus.nav.s.z-campus.stops[k].z)<.05",arg=k,timeout=6000)
        pg.evaluate('campus.tick(0)')
        print(k,pos()[-1])
    for route in ('walk=3','walk=15','shot=12'):
        pg.evaluate("k=>{location.hash=k}",route)
        prop='route' if route.startswith('walk') else 'step'
        pg.wait_for_function("campus.nav.s.mode==='tour'&&campus.nav.s."+prop+"==="+route.split('=')[1])
        print(route,pos())
        pg.evaluate("campus.tick(.1)")
    pg.keyboard.press('0')
    for w,h in [(1440,900),(1366,768),(1280,720),(1024,640),(390,844),(320,568),(844,390)]:
        pg.set_viewport_size(dict(width=w,height=h))
        pg.evaluate('campus.nav.home(); campus.resize();campus.tick(0)')
        pg.wait_for_timeout(80)
        def size(el):
            return pg.locator(el).evaluate('e=>[e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]')
        print('viewport',w,h,end=' ')
        for selector,dialog in [('#weather','#climate'),('#help','#manual'),('#mini','#atlas')]:
            pg.locator(selector).click()
            pg.wait_for_timeout(60)
            print(dialog,size(dialog),end=' ')
            if w in [320,1366,844]:
                pg.screenshot(path=out/'review'/('launch-'+str(w)+dialog[1:]+'.jpg'),quality=90)
            pg.locator(dialog+' [data-close]').click()
        print('',flush=True)
    print('net',local[:4], 'errors',errors[:3])
    assert not [a for a in local if urlsplit(a).scheme in ('http','https') and urlsplit(a).hostname!='127.0.0.1']
    assert not errors,errors[:4]
    print('PASS',mode)
    b.close()

"""Check the actual pair of pages, with desktop and emulated touch viewports."""
from version import game_file
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re,hashlib,sys,os,base64
from urllib.parse import urlsplit
home=Path(__file__).resolve().parents[1]
report=home/'qa'/'review'
report.mkdir(parents=True,exist_ok=True)
dist=Path(os.environ.get('CAMPUS_DIST') or home/'dist').resolve()
file=dist/'十堰一中·逐项对照.html'
game=dist/game_file
data=json.loads((home/'compare'/'guide.json').read_text(encoding='utf8'))
target=os.environ.get('CHECK_URL') or file.as_uri()
summary={'sha256':hashlib.sha256(file.read_bytes()).hexdigest(),'game':hashlib.sha256(game.read_bytes()).hexdigest(),'pages':[],'errors':[]}
errors=summary['errors']
def mark(page):
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text[:150]) if m.type=='error' else None)
    page.on('request',lambda r:errors.append('External resource '+r.url[:128]) if r.url.startswith('http') and urlsplit(r.url).netloc!=urlsplit(target).netloc else None)
def ready(p):
    p.wait_for_function("document.querySelector('#scene').getAttribute('aria-busy')==='false'")
    assert p.locator('#no-image').is_hidden()
def checks(p):
    ready(p)
    p.wait_for_function("""()=>[...document.querySelectorAll('img')].every(x=> x.hidden||x.parentElement.hidden||x.complete&&x.naturalWidth>0)""")
    assert p.evaluate("document.getElementById('no-image').hidden")
    failures=p.evaluate("""()=>{
      const bad=[]
      if(document.documentElement.scrollWidth>innerWidth||document.body.scrollWidth>innerWidth)bad.push('horizontal overflow')
      for(const s of ['.heading','header','.actions','.modes','#scene','figcaption','.trip-switch','.axis','.sources','nav .active']){
         const g=document.querySelector(s)
         if(!g||!g.getClientRects().length)continue
         const rects=[...g.children].map(c=>c.getBoundingClientRect()).filter(c=>c.width)
         for(const [i,a] of rects.entries()){
           if(a.left<-.6||a.right>innerWidth+.6)bad.push(s+' x '+[a.left,a.right])
           if(s!=='#scene')for(const b of rects.slice(i+1))if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1.1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1.1)bad.push(s+' overlap')
         }
      }
      const active=document.querySelector('nav [aria-current]').getBoundingClientRect(),nav=document.querySelector('nav').getBoundingClientRect()
      if(nav.width&&active.width&&(active.bottom>nav.bottom+.1||active.top<nav.top-.1))bad.push('navigation scrolled wrong')
      return bad
    }""")
    assert not failures,(p.url,failures)
def show(p,v):
    btn=p.locator('button[data-mode="'+v+'"]')
    btn.click();ready(p)
    assert btn.get_attribute('aria-pressed')=='true'
    checks(p)
def open_item(p,i,mini):
    if mini:p.select_option('#picker',str(i))
    else:p.locator('nav a').nth(i-1).click()
    p.wait_for_function("n=>document.querySelector('[aria-current]').getAttribute('href')==='#'+n",arg=i)
def sequence(p,mini):
    # UX-06. Start with no fragment. Exercise the real history and a bad URL.
    def committed(n):
        key=f'{n:02d}'
        p.wait_for_function("""key=>document.querySelector('#scene').getAttribute('aria-busy')==='false'&&
            document.querySelector('#new').dataset.image===key+'-b'&&document.querySelector('#old').dataset.image===key+'-a'""",arg=key)
        assert p.locator('#topic').inner_text()==data[n-1]['name']
        assert p.locator('#match').get_attribute('href').endswith('#match='+str(n))
        assert p.locator('#picker').input_value()==str(n)
        assert p.locator('#no-image').is_hidden()
    committed(1)
    open_item(p,2,mini);committed(2)
    p.go_back();committed(1)
    assert not urlsplit(p.url).fragment
    p.go_forward();committed(2)
    p.evaluate("location.hash='99'");committed(1)
    assert p.locator('#notice').is_visible()
    p.evaluate("location.hash='1'")
    p.wait_for_function("document.querySelector('#notice').hidden")
    # UX-25. Delay 16, force it to fail AFTER 23 is ready. Observe complete
    # pairs in animation frames, then fail one new selection and retry it.
    p.evaluate("""names=>{
       const decode=HTMLImageElement.prototype.decode
       let unblock
       const stalled=new Promise(resolve=>unblock=resolve)
       window.race={unblock,bad:[],late:false,fail:false}
       HTMLImageElement.prototype.decode=async function(){
         if(this.dataset.image==='16-b'){
           race.late=true;await stalled
           throw new Error('controlled stale decode')
         }
         if(this.dataset.image==='02-a'&&race.fail){
           race.fail=false;throw new Error('controlled failure')
         }
         return decode.call(this)
       }
       const el=id=>document.getElementById(id)
       function sample(){
         const n=names.indexOf(el('topic').textContent)+1
         const expected=String(n).padStart(2,'0')
         const a=el('old'),b=el('new')
         if(a.dataset.image!==expected+'-a'||b.dataset.image!==expected+'-b'||!a.naturalWidth||!b.naturalWidth||!a.width||!b.width)
           race.bad.push([n,a.dataset.image,b.dataset.image])
         race.frame=requestAnimationFrame(sample)
       }
       race.restore=()=>{cancelAnimationFrame(race.frame);HTMLImageElement.prototype.decode=decode}
       sample()
       location.hash='16'
    }""",[r['name'] for r in data])
    p.wait_for_function('race.late')
    p.wait_for_function("!document.querySelector('#pending').hidden")
    assert p.locator('#topic').inner_text()==data[0]['name']
    p.evaluate("location.hash='23'");committed(23)
    p.evaluate('race.unblock()');p.wait_for_timeout(85)
    committed(23)
    p.evaluate("race.fail=true;location.hash='2'")
    p.wait_for_selector('#tryAgain')
    assert p.locator('#topic').inner_text()==data[22]['name']
    p.click('#tryAgain');committed(2)
    p.evaluate("location.hash='1'");committed(1)
    assert not p.evaluate('race.restore();race.bad'),p.evaluate('race.bad')
    print('history, delayed decode and retry passed',flush=True)
def snap(p,label):
    p.screenshot(path=report/f'comp-{label}.jpg',quality=93,full_page=True)
with sync_playwright() as pw:
  b=pw.chromium.launch(channel='msedge' if 'edge' in sys.argv else 'chrome',headless=True,args=['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
  for ismobile in [False,True]:
    w,h=(390,844) if ismobile else (1440,900)
    ctx=b.new_context(viewport=dict(width=w,height=h),device_scale_factor=1,has_touch=ismobile,is_mobile=ismobile,reduced_motion='reduce')
    if target.startswith('file:'):ctx.set_offline(True)
    ctx.on('page',mark)
    p=ctx.new_page()
    p.set_default_timeout(10000)
    # Chromium normally evicts this 28 MB document from its inspector cache.
    # Keep just this navigation in a separate recorder. Do not fetch it twice
    # or intercept it, either would hide mistakes in the streamed response.
    if target.startswith('http'):
        recorder=ctx.new_cdp_session(p)
        recorder.send('Network.enable',{'maxTotalBufferSize':96<<20,'maxResourceBufferSize':64<<20})
        documents=[]
        recorder.on('Network.responseReceived',lambda r: documents.append(r['requestId']) if r['type']=='Document' else None)
    response=p.goto(target,wait_until='load',timeout=105000)
    if target.startswith('http'):
        assert response.ok,response.status
        assert len(documents)==1
        raw=recorder.send('Network.getResponseBody',{'requestId':documents[0]})
        content=base64.b64decode(raw['body']) if raw['base64Encoded'] else raw['body'].encode('utf8')
        received=hashlib.sha256(content).hexdigest()
        assert received in (hashlib.sha256(file.read_bytes()).hexdigest(),hashlib.sha256((dist/'pages/compare/index.html').read_bytes()).hexdigest())
        recorder.detach()
        del raw,content
        if ismobile:assert received==summary['sha256']
        summary['sha256']=received
    p.wait_for_selector('nav [aria-current]' if not ismobile else '#picker')
    ready(p)
    assert p.locator('nav a').count()==23
    sequence(p,ismobile)
    refs=p.locator('button[data-mode="ref"]').is_visible()
    reportRow={'touch':ismobile,'items':0,'references':refs,'history':True,'delayed_decode':True,'retry':True}
    for i,r in enumerate(data,1):
      if i!=1:open_item(p,i,ismobile)
      assert p.locator('#topic').text_content()==r['name']
      before='3.1' if i==23 else '3.0'
      assert p.locator('.tag-a').text_content()==p.locator('button[data-mode="a"]').text_content()==before
      assert before in p.locator('#slider').get_attribute('aria-valuetext')
      assert p.locator('.tag-b').text_content()=='3.2.1'
      assert p.locator('#how').text_content()==('本次调整' if not r['figure'] else '本次调整　图 '+str(r['figure']))
      assert p.locator('#match').get_attribute('href').endswith('#match='+str(i))
      assert p.locator('#land').get_attribute('href').endswith('#place='+str(r['stops'][0]))
      assert p.locator('#tour').is_visible()==(r['walk'] is not None)
      if r['walk'] is not None:assert p.locator('#tour').get_attribute('href').endswith('#walk='+str(r['walk']))
      assert p.locator('#old').get_attribute('data-image')==f'{i:02d}-a'
      assert p.locator('#new').get_attribute('data-image')==f'{i:02d}-b'
      checks(p)
      if i in [1,10,16,23]:
        slider=p.locator('#slider')
        box=slider.bounding_box()
        x=box['x']+.63*box['width'];y=box['y']+.5*box['height']
        if ismobile:p.touchscreen.tap(x,y)
        else:
          p.mouse.move(box['x']+box['width']*.22,y)
          p.mouse.down();p.mouse.move(x,y,steps=6);p.mouse.up()
        assert 57<float(slider.input_value())<69,(box,slider.input_value())
        slider.press('Home')
        assert slider.input_value()=='0'
        slider.press('End')
        assert slider.input_value()=='100'
        if i==10:p.locator('#ink').click()
        snap(p,f'{w}-{i}')
        show(p,'a');show(p,'b')
      if not ismobile or i in [1,10,13,14,15,16,17,19,21,23]:
        show(p,'foot')
        for j,s in enumerate(r['stops']):
          if j:p.locator('#variants button').nth(j).click();ready(p)
          assert p.locator('#land').get_attribute('href').endswith('#place='+str(s))
          assert p.locator('#new').get_attribute('data-image')=='p'+str(s)
          checks(p)
        if refs:
          show(p,'ref')
          if i==1:p.locator('#pair').click()
          assert p.locator('#old').is_visible()
          checks(p)
          if i in [1,13,16]:snap(p,f'pair-{w}-{i}')
          variants=p.locator('#variants button')
          for j in range(1,variants.count()):
            variants.nth(j).click();checks(p)
            if i==16:
               expected=['view-x245j','view-x245f','view-d7d','view-m356d','p67'][j]
               assert p.locator('#old').get_attribute('data-image')==expected
               if j in (1,2,3):snap(p,f'pair-{w}-16-{j}')
        if i<=8:
          show(p,'grade')
          scrub=p.locator('#scrub')
          for d in ['in','out']:
            p.locator('[data-trip="'+d+'"]').click()
            for k in ['Home','ArrowRight','End']:
              scrub.press(k);checks(p)
            assert scrub.input_value()==scrub.get_attribute('max')
        show(p,'split')
      reportRow['items']+=1
    p.locator('#prev').click()
    p.wait_for_function("location.hash==='#22'")
    p.locator('#next').click()
    p.wait_for_function("location.hash==='#23'")
    for w,h in ([(320,640),(375,667),(428,926),(667,375),(844,390)] if ismobile else [(945,706),(1024,768),(1248,927),(1250,729),(1280,720),(1536,864),(1920,1080)]):
      p.set_viewport_size(dict(width=w,height=h))
      p.evaluate("location.hash='5'")
      p.wait_for_function("document.querySelector('#picker').value==='5'")
      checks(p);show(p,'grade');show(p,'split')
    if not ismobile and 'no-webgl' not in sys.argv:
      for anchor,expected in [('#match', 'match'),('#land','place'),('#tour','walk')]:
        open_item(p,23,False)
        with ctx.expect_page(timeout=20000) as ev:
          p.locator(anchor).click()
        g=ev.value
        g.wait_for_function('window.campus',timeout=105000)
        g.evaluate('campus.freeze(true);campus.tick(0)')
        mode=g.evaluate('campus.nav.s.mode')
        assert mode==dict(match='fly',place='walk',walk='tour')[expected],(expected,g.url,mode)
        assert g.url.endswith(dict(match='#match=23',place='#place=75',walk='#walk=28')[expected])
        if expected!='walk':
          label=g.locator('#place').inner_text()
          assert ('车库旁坡道' if expected=='match' else '体育中心地下车库') in label,label
        print(anchor,mode,g.url.split('#')[-1],flush=True)
        g.close()
    summary['pages'].append(reportRow)
    print(reportRow,flush=True)
    ctx.close()
  b.close()
print('errors',errors,flush=True)
assert not errors
path=os.environ.get('RECEIPT') or ('compare-local' if target.startswith('file:') else 'compare-web')
(report/(path+'.json')).write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n',encoding='utf8',newline='\n')


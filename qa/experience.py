"""Replay actions on the actual offline or hosted player, including interrupted states.

python -X utf8 qa/experience.py output_folder [--url ...] [--channel msedge]
Optional --only desktop touch fallback recovery stress share startup to repeat a subset.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from version import game_file
import argparse, json, math, struct

tool=argparse.ArgumentParser(description=__doc__)
tool.add_argument('directory',type=Path)
tool.add_argument('--url',default=(Path(__file__).resolve().parents[1]/'dist'/game_file).as_uri())
tool.add_argument('--channel',default='chrome')
tool.add_argument('--only',nargs='+',default=['desktop','touch','fallback','recovery','stress','share','startup'])
args=tool.parse_args()
folder=args.directory
folder.mkdir(parents=True,exist_ok=True)
checks={}
def passed(name,observed=True):
    print('OK',name,str(observed)[:135],flush=True)
    checks[name]=observed
    (folder/'checks.json').write_text(json.dumps(checks,indent=2,ensure_ascii=False),encoding='utf8',newline='\n')
def state(page):
    return page.evaluate("""()=>{const {nav,climate,metrics}=campus
      const {x,y,z,mode,yaw,pitch,progress,step,route,paused,speed,fov}=nav.s
      return {x,y,z,mode,yaw,pitch,progress,route,step,paused,speed,fov,hash:location.hash,
        lock:!!document.pointerLockElement,quality:metrics().quality,env:{...climate.state}}}""")
def same_position(a,b,tolerance=.00001):
    for key in ('x','y','z','yaw','pitch','fov'):
        assert math.isclose(a[key],b[key],abs_tol=tolerance),(key,a,b)
def ready(page):
    page.wait_for_function("window.campus && document.querySelector('#loading').hidden || document.querySelector('#recovery:not([hidden])')",timeout=100000)
    assert page.evaluate("!!window.campus"),page.locator('#loading').inner_text()
    page.wait_for_timeout(420)
def close(page,id,focus=None):
    page.keyboard.press('Escape')
    page.locator('#'+id).wait_for(state='hidden')
    if focus:page.wait_for_function("id=>document.activeElement.id===id",arg=focus)
def go(page,index):
    page.keyboard.press('m')
    page.locator(f'#list [data-id="{index}"]').click()
    page.locator('#land').click()
    page.wait_for_function("i=>location.hash==='#place='+i && !document.querySelector('#atlas').open",arg=index)
    page.wait_for_function("document.activeElement.id==='world'")
def contrast(page,selectors):
    # Computed foreground over the actual opaque panel. Convert oklch to sRGB
    # in the browser so this check also works with the system's dark scheme.
    pairs=page.evaluate('''list=>{
        const canvas=document.createElement('canvas')
        const ctx=canvas.getContext('2d',{willReadFrequently:true})
        function rgba(css){
           ctx.clearRect(0,0,1,1)
           ctx.fillStyle=css
           ctx.fillRect(0,0,1,1)
           return [...ctx.getImageData(0,0,1,1).data]
        }
        const result={}
        for(const selector of list){
           const el=document.querySelector(selector)
           const fg=rgba(getComputedStyle(el).color)
           let bg
           for(let p=el;p;p=p.parentElement){
              bg=rgba(getComputedStyle(p).backgroundColor)
              if(bg[3])break
           }
           result[selector]=[fg,bg]
        }
        return result
    }''',selectors)
    def lum(color):
        assert color[3]==255,color
        channels=[i/255 for i in color[:3]]
        return sum((v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4)*w
                   for v,w in zip(channels,(.2126,.7152,.0722)))
    ratios={}
    for selector,(fg,bg) in pairs.items():
        a,b=sorted([lum(fg),lum(bg)])
        score=(b+.05)/(a+.05)
        assert score>=4.5,(selector,score,fg,bg)
        ratios[selector]=round(score,2)
    return ratios
def desktop(g):
    click=g.click
    key=g.keyboard.press
    click('#pause')
    pos=state(g)
    assert pos['route']==9 and pos['paused']
    click('#mini')
    click('#list [data-id="28"]')
    assert not g.is_disabled('#land')
    g.fill('#query','ZZZ无此地点')
    assert g.is_disabled('#land') and not g.locator('#list [aria-pressed=true]').count()
    g.fill('#query','北校门')
    assert g.is_disabled('#land')
    g.evaluate("""()=>document.getElementById('query').dispatchEvent(
      new KeyboardEvent('keydown',{key:'Enter',bubbles:true,isComposing:true}))""")
    assert g.is_disabled('#land')
    g.press('#query','Escape')
    assert g.input_value('#query')=='' and g.is_visible('#atlas')
    assert g.locator('#list button').count()==77 and g.is_disabled('#land')
    g.fill('#query','北校门')
    g.press('#query','Enter')
    assert not g.is_disabled('#land')
    close(g,'atlas','mini')
    assert state(g)==pos
    passed('04-search-clear-and-ime')
    click('button[data-mode=tour]')
    g.wait_for_timeout(170)
    key('g')
    resumed=state(g)
    assert resumed['paused'] and resumed['route']==9 and resumed['progress']>pos['progress']
    g.evaluate("for(let i=0;i<20;i++)document.getElementById('tourMode').click()")
    assert state(g)==resumed
    key('g')
    click('#mini')
    progress=state(g)['progress']
    g.wait_for_timeout(370)
    assert state(g)['progress']==progress
    close(g,'atlas','mini')
    g.wait_for_function("v=>campus.nav.s.progress>v",arg=progress)
    key('g')
    passed('17-modal-suspends-active-and-paused-tour')
    current=state(g)
    key('3')
    assert '回到' in g.get_attribute('#tourMode','aria-label')
    key('g')
    assert state(g)['route']==9 and state(g)['progress']>=current['progress']
    key('g')
    key('w')
    g.wait_for_timeout(200)
    g.keyboard.down('w')
    g.wait_for_timeout(130)
    assert g.evaluate("campus.nav.keys.has('KeyW')&&campus.nav.s.mode==='fly'")
    g.keyboard.up('w')
    key('g')
    key('g')
    assert state(g)['route']==9
    passed('05-tour-resume-toggle-20x-and-manual-takeover')
    base=state(g)
    go(g,66)
    key('z')
    restored=state(g)
    assert restored['paused'] and restored['route']==9
    same_position(restored,base)
    assert g.is_hidden('#returnSpot')
    passed('undo-view-not-footsteps')
    go(g,66)
    assert g.get_attribute('#plus','aria-label')=='减小视野'
    key('3')
    assert g.get_attribute('#plus','aria-label')=='向前飞'
    key('1')
    assert g.get_attribute('#plus','aria-label')=='拉近'
    assert g.evaluate("document.querySelector('#hint').hidden")
    passed('11-mode-names-and-stale-tips')
    go(g,66)
    click('#weather')
    close(g,'climate','weather')
    click('#weather')
    click('#climate [data-close]')
    g.wait_for_function("document.activeElement.id==='weather'")
    click('#help')
    close(g,'manual','help')
    passed('12-return-focus-and-commit')
    click('#weather')
    revision=g.evaluate("""async ()=>{
      const {climate:c}=campus, el=document.querySelector('#clock')
      for(let i=0;i<20;i++){
       el.value=1211;el.dispatchEvent(new Event('input',{bubbles:true}))
       document.querySelector('#reference').click()
      }
      const revision=c.revision
      for(let i=0;i<50;i++)c.set({minute:763})
      document.querySelector('#reference').click()
      if(c.revision!==revision)throw Error('重复计算')
      const fine=()=>!c.state.manual&&c.state.minute===763&&c.state.time==='noon'&&c.state.weather==='clear'
      for(const step of [0,1,2]){
       if(!fine())throw Error('旧输入覆盖恢复')
       await new Promise(requestAnimationFrame)
      }
      return revision
    }""")
    passed('07-clock-reset-and-repeat',revision)
    click('[data-weather=rain]')
    close(g,'climate','weather')
    initial=state(g)
    with g.expect_download(timeout=50000) as save:
        g.evaluate("""()=>{
          document.querySelector('#shoot').click()
          document.querySelector('#shoot').click()
          campus.set({season:'winter',weather:'snow'})
        }""")
    name=save.value.suggested_filename
    assert '夏天_正午_雨天' in name,name
    assert state(g)['env']['weather']=='snow'
    same_position(initial,state(g))
    with save.value.path().open('rb') as f:
        w,h=struct.unpack('>II',f.read(24)[16:24])
    assert max(w,h)>=3000,(w,h)
    g.evaluate("""()=>{
      const canvas=document.querySelector('#world')
      canvas.toBlob=cb=>cb(null)
      document.querySelector('#shoot').click()
      delete canvas.toBlob
    }""")
    assert '失败' in g.inner_text('#message') and not g.is_disabled('#shoot')
    with g.expect_download(timeout=50000) as save:
        g.evaluate("campus.set({minute:1211});document.querySelector('#shoot').click()")
    assert '冬天_20时11分_雪天' in save.value.suggested_filename
    passed('08-shutter-and-retry',[w,h])
    g.emulate_media(reduced_motion='reduce')
    g.wait_for_function("campus.nav.preferences.reduced")
    g.wait_for_timeout(330)
    a=g.evaluate('campus.metrics().loop.frames')
    g.wait_for_timeout(410)
    assert a==g.evaluate('campus.metrics().loop.frames')
    g.emulate_media(reduced_motion='no-preference')
    g.wait_for_function('n=>campus.metrics().loop.frames>n+3',arg=a)
    passed('13-live-motion-switch')
    g.emulate_media(reduced_motion='reduce')
    g.wait_for_function("campus.nav.preferences.reduced")
    key('v')
    g.wait_for_function('!!document.pointerLockElement')
    before=state(g)
    g.mouse.move(690,410)
    g.mouse.move(780,474,steps=5)
    g.wait_for_function("v=>v!==campus.nav.s.yaw && Math.abs(campus.camera.rotation.y+campus.nav.s.yaw)<1e-7",arg=before['yaw'])
    key('m')
    g.wait_for_function('!document.pointerLockElement')
    close(g,'atlas','mini')
    assert not state(g)['lock']
    passed('18-release-pointer-and-mouse-wake')
    key('t')
    click('[data-time=night]')
    theme=[]
    for color in ['dark','light']:
        g.emulate_media(color_scheme=color)
        g.wait_for_timeout(400)
        assert state(g)['env']['time']=='night'
        theme.append(g.locator('#climate').evaluate("d=>getComputedStyle(d).backgroundColor"))
        passed('14-contrast-'+color,contrast(g,['#skyTitle','#clockBox label','#hour','#reference',
           '#options strong','.choices button[aria-pressed=true]','.choices button[aria-pressed=false]']))
        g.screenshot(path=folder/f'{color}-night.jpg',quality=93)
    assert theme[0]!=theme[1]
    passed('14-independent-scheme',theme)
    click('#reference')
    close(g,'climate','weather')
    key('f')
    if g.evaluate('document.fullscreenEnabled'):
        g.wait_for_function("!!document.fullscreenElement")
        g.evaluate('document.exitFullscreen()')
        g.wait_for_function("!document.fullscreenElement && document.querySelector('#full').title==='全屏 (F)'")
    g.evaluate("""()=>{
      document.querySelector('#world').requestPointerLock=()=>Promise.reject(new Error('denied'))
      document.documentElement.requestFullscreen=()=>Promise.reject(new Error('denied'))
    }""")
    key('f')
    g.wait_for_function("document.querySelector('#message').textContent.includes('全屏')")
    key('v')
    g.wait_for_function("document.querySelector('#message').textContent.includes('拖动')")
    start=state(g)
    g.mouse.move(560,346);g.mouse.down();g.mouse.move(760,328,steps=6);g.mouse.up()
    assert abs(state(g)['yaw']-start['yaw'])>.05
    passed('22-fullscreen-refusal-and-drag')
    g.evaluate("location.hash='#place=94'")
    g.wait_for_function("document.querySelector('#message').textContent.includes('无效')")
    passed('invalid-link')
def recovery(g):
    go(g,66)
    g.evaluate("campus.set({season:'autumn',minute:1171,weather:'rain'})")
    g.keyboard.down('w');g.wait_for_timeout(275);g.keyboard.up('w')
    g.wait_for_timeout(380)
    expected=state(g)
    g.reload()
    ready(g)
    now=state(g)
    assert now['hash']=='#place=66' and now['env']==expected['env'] and not now['lock'],now
    same_position(now,expected,.04)
    passed('09-reload-location-heading-and-manual-time',now['env'])
    go(g,75)
    g.click('#help')
    g.select_option('#quality','high')
    g.focus('#sensitivity');g.keyboard.press('ArrowRight')
    g.focus('#fov');g.keyboard.press('ArrowLeft')
    g.check('#bob');g.check('#footsteps')
    close(g,'manual','help')
    g.evaluate("campus.set({season:'autumn',time:'night',weather:'rain'})")
    def lose():
        before=state(g)
        g.evaluate("""()=>{
         const gl=campus.renderer.getContext()
         window.testLoss=gl.getExtension('WEBGL_lose_context')
         if(!window.testLoss)throw Error('WEBGL_lose_context unavailable')
         testLoss.loseContext()
        }""")
        g.wait_for_function("!document.querySelector('#recovery').hidden")
        assert '中断' in g.inner_text('#loading') and g.is_visible('#compareLink')
        assert g.evaluate("document.querySelector('#ui').inert && document.querySelector('#world').inert")
        g.wait_for_timeout(550)
        with g.expect_navigation(timeout=42000):
            g.evaluate('testLoss.restoreContext()')
        ready(g)
        after=state(g)
        assert after['mode']==before['mode'] and after['quality']=='high'
        assert after['env']==before['env'] and after['hash']==before['hash']
        assert g.evaluate('''()=>{
          const p=campus.nav.preferences,$=id=>document.getElementById(id)
          return p.sensitivity===105&&p.fov===64&&p.bob&&p.footsteps&&
           $('sensitivityValue').textContent==='105%'&&$('fovValue').textContent==='64°'&&
           $('fov').value==='64'&&$('sensitivity').value==='105'&&$('bob').checked&&$('footsteps').checked
        }''')
        assert not after['lock']
        if after['mode']=='tour':
            assert after['route']==before['route'] and after['paused']
            assert abs(after['progress']-before['progress'])<.025
        else:same_position(before,after)
        return after
    a=lose()
    assert a['hash']=='#place=75'
    g.evaluate("location.hash='#walk=28'")
    g.wait_for_function('campus.nav.s.route===28&&campus.nav.s.progress>.01')
    b=lose()
    passed('10-context-loss-at-garage-and-on-moving-tour',[a['hash'],b['hash'],b['paused']])
    g.keyboard.press('z')
    g.wait_for_function("location.hash==='#place=75'&&campus.nav.s.mode==='walk'")
    assert not state(g)['lock']
    passed('10-settings-and-undo-after-recovery')
def share(g):
    g.click('#help')
    if args.url.startswith('file:'):
        assert g.is_hidden('#share')
        passed('09-offline-no-file-sharing')
        return
    assert g.is_visible('#share')
    # Do not read or alter the user's clipboard. Reject copying, then
    # capture the proposed URL in this isolated page.
    g.evaluate('''()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
       writeText:()=>Promise.reject(new Error('refused'))}})''')
    g.click('#share')
    g.wait_for_selector('#shareURL')
    assert g.input_value('#shareURL')==g.evaluate("location.origin+location.pathname+'#walk=9'")
    close(g,'manual','help')
    go(g,66)
    g.click('#help')
    g.evaluate('''()=>{navigator.clipboard.writeText=async s=>window.proposed=s}''')
    g.click('#share')
    g.wait_for_function("document.querySelector('#copyStatus').textContent.includes('已复制')")
    assert g.evaluate("proposed===location.origin+location.pathname+'#place=66'")
    assert g.is_hidden('#shareURL')
    passed('09-hosted-copy-and-manual-fallback')
def center(g,selector):
    box=g.locator(selector).bounding_box()
    return [round(box['x']+box['width']/2),round(box['y']+box['height']/2)]
def touch(g):
    c=g.context.new_cdp_session(g)
    def send(kind,*pts):
        c.send("Input.dispatchTouchEvent",dict(type="touch"+kind,touchPoints=[dict(x=x,y=y,id=i) for i,(x,y) in enumerate(pts)]))
    def tap(selector):g.touchscreen.tap(*center(g,selector))
    def release():send('End')
    def stopped():
        assert g.evaluate("""()=>{
          const s=campus.nav.stick
          return !s.run&&!s.lift&&!s.x&&!s.y&&!document.querySelector('.held')&&
           !document.querySelector('#pad span').style.transform
        }""")
    a=state(g)
    tap('#mini')
    g.wait_for_function('document.querySelector("#atlas").open')
    stopped()
    g.wait_for_timeout(290)
    assert g.evaluate("getComputedStyle(document.querySelector('#ui')).opacity==='0'")
    mx,my=center(g,'#map')
    scale=lambda:g.evaluate("document.querySelector('#map').toDataURL('image/png').length")
    first=scale()
    send('Start',[mx-45,my],[mx+45,my])
    for delta in [60,72,92]:
        send('Move',[mx-delta,my-10],[mx+delta,my+4])
    # Lift the right finger and pan with the left. Neither action lands.
    send('Move',[mx-92,my-10])
    send('Move',[mx-120,my-17])
    release()
    g.wait_for_timeout(160)
    assert scale()!=first and g.is_disabled('#land')
    tap('#mapreset')
    g.wait_for_timeout(130)
    assert scale()==first
    for w,h in [(320,500),(360,480),(640,480)]:
        g.set_viewport_size(dict(width=w,height=h))
        g.wait_for_timeout(120)
        assert g.locator('#query').bounding_box()['width']>=125
        assert g.locator('#land').bounding_box()['y']<h-40
    passed('01-pinch-pan-restore-and-query-width')
    tap('#atlas [data-close]')
    g.wait_for_timeout(280)
    same_position(a,state(g))
    passed('01-narrow-map-tap')
    tap('button[data-mode=fly]')
    g.wait_for_timeout(260)
    start=state(g)
    send('Start',center(g,'#up'))
    g.wait_for_timeout(380)
    release()
    end=state(g)
    assert end['y']>start['y']+1 and end['yaw']==start['yaw']
    g.wait_for_timeout(150)
    stopped()
    same_position(end,state(g))
    passed('02-lift-and-stop')
    tap('button[data-mode=walk]')
    g.wait_for_timeout(270)
    x,y=center(g,'#jump')
    for dx,dy in [(0,0),(-11,0),(11,0),(0,-11),(0,11)]:
        g.wait_for_function('campus.nav.s.grounded')
        send('Start',[x+dx,y+dy])
        g.wait_for_function('!campus.nav.s.grounded')
        send('Cancel')
        stopped()
    g.wait_for_function('campus.nav.s.grounded')
    passed('03-jump-5-targets-and-cancel')
    tap('#help')
    g.locator('#hide').tap()
    g.locator('#ui').wait_for(state='hidden')
    before=state(g)
    g.touchscreen.tap(205,158)
    g.locator('#ui').wait_for(state='visible')
    same_position(before,state(g))
    passed('19-tap-to-restore')
    g.evaluate("location.hash='#walk=22'")
    g.wait_for_function("campus.nav.s.route===22")
    g.wait_for_timeout(360)
    tap('button[data-mode=walk]')
    g.wait_for_timeout(390)
    assert state(g)['mode']=='walk'
    x,y=center(g,'#pad')
    run=center(g,'#run')
    start=state(g)
    send('Start',[x,y],run,[345,146])
    send('Move',[x,y-29],run,[392,152])
    g.wait_for_function("campus.nav.stick.run&&campus.nav.stick.y>.7")
    g.wait_for_timeout(340)
    assert abs(state(g)['yaw']-start['yaw'])>.03
    g.set_viewport_size({'width':390,'height':844})
    g.wait_for_timeout(330)
    stopped()
    before=state(g)
    release()
    g.wait_for_timeout(350)
    same_position(before,state(g))
    x,y=center(g,'#pad')
    send('Start',[x,y-30])
    g.wait_for_function("campus.nav.stick.y>.7")
    # Move focus to another page in this disposable browser. Headless
    # Chromium can keep both pages visible. Check the blur itself.
    c.send('Emulation.setFocusEmulationEnabled',{'enabled':False})
    g.evaluate('''()=>{
      window.observed=[]
      for(const event of ['visibilitychange','freeze','resume','pagehide','blur']){
        window.addEventListener(event,()=>observed.push(event),true)
      }
    }''')
    other=g.context.new_page()
    other.bring_to_front()
    g.wait_for_function("observed.includes('blur')||observed.includes('visibilitychange')")
    stopped()
    other.close()
    g.bring_to_front()
    c.send('Emulation.setFocusEmulationEnabled',{'enabled':True})
    g.wait_for_timeout(300)
    release()
    stopped()
    g.emulate_media(color_scheme='dark')
    g.wait_for_timeout(250)
    g.screenshot(path=folder/'touch-dark.jpg',quality=94)
    passed('21-multitouch-resize-and-background-tab',g.evaluate('observed'))
def stress(g):
    # Long work in the page's event loop, with actual GPU rendering left on.
    def load():
        g.evaluate("""()=>{
          const end=performance.now()+5200
          function delay(){
            const until=performance.now()+65
            while(performance.now()<until){}
            if(performance.now()<end)requestAnimationFrame(delay)
          }
          requestAnimationFrame(delay)
        }""")
    load()
    g.wait_for_function('campus.metrics().factor<1')
    low=g.evaluate('campus.metrics()')
    g.wait_for_function('campus.metrics().recoveries>0&&campus.metrics().factor===1',timeout=35000)
    g.keyboard.down('w')
    g.wait_for_timeout(480);g.keyboard.up('w')
    high=g.evaluate('campus.metrics()')
    assert high['dpr']>low['dpr'] and high['drops']==high['recoveries']==1
    g.click('#help');g.select_option('#quality','high');close(g,'manual','help')
    load()
    g.wait_for_timeout(5500)
    h=g.evaluate('campus.metrics()')
    assert h['quality']=='high' and h['factor']==1 and h['drops']==1
    passed('15-auto-protect-recover-and-high-hold',[low['factor'],high['factor'],h['factor']])
# Simulate three driver behaviours on real WebGL pages. Override only the
# presentation marker while the HUD and canvas are both inert. Leave normal
# rendering and any unrelated client waits in Three.js unchanged.
first_frame_script="""(()=>{
 const driver=WebGL2RenderingContext.prototype
 const {fenceSync,clientWaitSync,deleteSync}=driver
 const mode=['late','lost','absent'][Number(sessionStorage.bootPass||0)]
 sessionStorage.bootPass=String(Number(sessionStorage.bootPass||0)+1)
 let marker
 const state=window.initialDraw={mode,polls:0,deleted:0,ticks:0}
 driver.fenceSync=function(...args){
   const ui=document.getElementById('ui')
   if(marker||!ui?.inert||ui.hidden||!document.getElementById('world').inert)
    return fenceSync.apply(this,args)
   state.at=performance.now()
   if(mode==='absent')return null
   marker=fenceSync.apply(this,args)
   if(mode==='lost'){
    window.bootLoss=this.getExtension('WEBGL_lose_context')
    bootLoss.loseContext()
   }
   function tick(){
    state.ticks++
    if(!state.deleted)requestAnimationFrame(tick)
   }
   requestAnimationFrame(tick)
   return marker
 }
 driver.clientWaitSync=function(item,...args){
   if(marker&&item===marker&&mode==='late'){
    state.polls++
    return this.TIMEOUT_EXPIRED
   }
   return clientWaitSync.call(this,item,...args)
 }
 driver.deleteSync=function(item){
   if(marker&&item===marker){
    state.deleted++
    state.elapsed=performance.now()-state.at
   }
   return deleteSync.call(this,item)
 }
})()"""

def startup(g):
    late=g.evaluate('initialDraw')
    assert late['mode']=='late' and late['polls']>1 and late['ticks']>1,late
    assert late['deleted']==1 and 1550<=late['elapsed']<6000,late
    assert g.evaluate("!document.querySelector('#ui').inert && !document.querySelector('#world').inert")
    g.click('#mini')
    close(g,'atlas','mini')
    g.reload(timeout=115000)
    g.wait_for_function("!document.getElementById('recovery').hidden",timeout=65000)
    # At the first recovery event the HUD can be in its exit transition.
    # It must already be noninteractive, then finish leaving the layout.
    assert g.evaluate("document.querySelector('#ui').inert && document.querySelector('#world').inert")
    assert '中断' in g.inner_text('#loading') and g.is_visible('#retry')
    g.locator('#ui').wait_for(state='hidden',timeout=2000)
    assert g.evaluate("initialDraw.mode==='lost' && !window.campus && !!window.bootLoss")
    g.wait_for_timeout(400)
    with g.expect_navigation(timeout=60000):
        g.evaluate('bootLoss.restoreContext()')
    ready(g)
    assert g.evaluate("initialDraw.mode==='absent' && initialDraw.at>0 && !initialDraw.deleted")
    assert g.evaluate("!document.querySelector('#ui').inert && !document.querySelector('#world').inert")
    assert state(g)['hash']=='#place=75'
    passed('first-frame-timeout-loss-and-unavailable',late)

def fallback(g):
    g.wait_for_function("!document.getElementById('recovery').hidden",timeout=25000)
    assert g.is_visible('#retry') and 'WebGL 2' in g.inner_text('#loading')
    assert g.is_hidden('#ui')
    g.screenshot(path=folder/'fallback.jpg')
    g.click('#compareLink',timeout=60000)
    g.wait_for_function("document.querySelector('#new')?.naturalWidth>0&&document.querySelector('#old')?.naturalWidth>0",timeout=60000)
    passed('24-no-webgl-to-pictures')
with sync_playwright() as p:
    for kind in args.only:
        disabled=kind=='fallback'
        phone=kind=='touch'
        browser=p.chromium.launch(channel=args.channel,headless=True,
            args=['--disable-webgl'] if disabled else ['--enable-webgl','--ignore-gpu-blocklist','--no-first-run'])
        checks['browser']=args.channel+' '+browser.version
        context=browser.new_context(viewport=dict(width=640,height=480) if phone else dict(width=1280,height=800),
                           has_touch=phone,is_mobile=phone,accept_downloads=True)
        g=context.new_page()
        errors=[]
        g.on('pageerror',lambda e:errors.append(str(e)[:280]))
        g.on('console',lambda m:errors.append(m.text[:280]) if not disabled and (m.type=='error' or 'INVALID_' in m.text) else None)
        g.set_default_timeout(14000)
        fragment={'desktop':'#walk=9','touch':'#place=75','recovery':'#walk=9','fallback':'','stress':'#place=66','share':'#walk=9','startup':'#place=75'}[kind]
        if kind=='startup':g.add_init_script(first_frame_script)
        try:
            g.goto(args.url+fragment,timeout=115000)
            if not disabled:ready(g)
            globals()[kind](g)
            if not disabled:assert g.evaluate('campus.renderer.getContext().getError()')==0
            assert not errors,errors[:3]
        except Exception:
            print('Errors',errors[:3])
            g.screenshot(path=folder/f'failed-{kind}.jpg')
            raise
        finally:
            browser.close()

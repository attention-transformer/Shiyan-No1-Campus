"""Real desktop events and deterministic walks in the distributable HTML."""
from harness import *
import math,harness
if os.getenv('CAMPUS_URL'):harness.target=os.environ['CAMPUS_URL']
with sync_playwright() as runner:
 b,pg=start(runner,1366,768,False,'msedge' if 'edge' in sys.argv else 'chrome')
 pg.set_default_timeout(13000)
 errors=[]
 pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.on('console',lambda m:errors.append(m.text[:220]) if m.type=='error' or 'INVALID_' in m.text else None)
 def state():return pg.evaluate('({...campus.nav.s,lock:!!document.pointerLockElement})')
 def tap(k):
  pg.keyboard.press(k);pg.wait_for_timeout(105)
 def capture(n):
  t=time.time()
  pg.evaluate('campus.tick(0)')
  pg.wait_for_timeout(170)
  pg.screenshot(path=out/'review'/('ui-'+n+'.jpg'),quality=94,timeout=60000)
  print('capture',n,round(time.time()-t,3),flush=True)
 def ticks(count):pg.evaluate("n=>{for(let j=0;j<n;j++)campus.nav.update(1/90);campus.tick(0)}",count)
 def no_lock():
  pg.wait_for_function('!document.pointerLockElement')
 def has_lock():
  pg.wait_for_function("document.pointerLockElement===document.getElementById('world')",timeout=4700)
 pg.evaluate('campus.freeze()')
 pg.evaluate('campus.nav.home()')
 capture('home')
 pg.locator('[data-start="13"]').click()
 print('clicked slope',state())
 has_lock();pg.wait_for_timeout(403)
 capture('slope')
 before=state()
 pg.mouse.move(754,433,steps=6);pg.wait_for_timeout(33)
 mid=state()
 pg.mouse.move(871,414,steps=4);pg.wait_for_timeout(77)
 after=state()
 print('mouse turns',[(x['yaw'],x['pitch']) for x in [before,mid,after]])
 assert after['yaw']>mid['yaw'] and after['pitch']>mid['pitch']
 pg.mouse.move(684,384,steps=7)
 pg.keyboard.down('w');ticks(120);pg.keyboard.up('w');ticks(40)
 stopped=state()
 print('walk slope',before['y'],stopped['y'])
 assert stopped['y']>before['y']+.12
 tap('Space');ticks(24)
 jump=state()['y'];ticks(47)
 print('jump',jump-stopped['y'])
 assert .33<jump-stopped['y']<.64 and state()['grounded']
 pg.keyboard.down('c');ticks(27);low=state()['y'];pg.keyboard.up('c');ticks(47)
 assert .47<jump-low-.49<.62
 print('crouch',low-stopped['y'])
 tap('i');pg.locator('#ui').wait_for(state='hidden',timeout=2000)
 tap('i');assert pg.locator('#ui').is_visible()
 tap('m');no_lock()
 assert pg.locator('#atlas').is_visible()
 capture('map')
 pg.fill('#query','小池塘')
 pg.locator('#list [data-id="41"]').click()
 pg.locator('#land').click()
 no_lock()
 print('land pond',state())
 capture('pond')
 pg.locator('#world').click(position={'x':666,'y':311})
 has_lock();pg.wait_for_timeout(300)
 capture('playpond')
 tap('Escape');no_lock();print('Esc released')
 tap('h');assert pg.locator('#manual').is_visible()
 pg.locator('#sensitivity').fill('145')
 pg.locator('#fov').fill('72')
 pg.locator('#bob').check();pg.locator('#footsteps').check()
 print('prefs',pg.evaluate('campus.nav.preferences'))
 assert pg.evaluate("campus.nav.preferences.sensitivity===145&&campus.nav.preferences.fov===72&&campus.nav.preferences.bob&&campus.nav.preferences.footsteps")
 capture('manual')
 tap('Escape');tap('v');has_lock()
 pg.keyboard.down('Shift');pg.keyboard.down('a');ticks(49)
 pg.keyboard.up('a');pg.keyboard.up('Shift');ticks(50)
 print('after run',state())
 tap('t');no_lock()
 assert pg.locator('#climate').is_visible()
 pg.locator('[data-season="spring"]').click()
 pg.fill('#clock','987')
 pg.wait_for_timeout(330)
 capture('climate');tap('Escape')
 tap('v');has_lock()
 tap('g');no_lock()
 assert state()['mode']=='tour'
 tap('Space');assert state()['paused']
 tap('0');assert state()['home']
 pg.locator('[data-start="41"]').click();has_lock()
 tap('r')
 tap('3');no_lock();assert state()['mode']=='fly'
 tap('1');assert state()['mode']=='orbit'
 tap('0');tap('v');has_lock()
 assert state()['mode']=='walk'
 tap('Escape');no_lock()
 print('all stops',pg.evaluate("""()=>campus.stops.map((d,i)=>{campus.nav.visit(i);let p=campus.nav.s;return [i,d.name,Math.hypot(p.x-d.x,p.z-d.z)]}).filter(p=>p[2]>.001)"""))
 assert not errors,errors
 print('PASS',pg.evaluate('campus.renderer.getContext().getError()'))
 b.close()

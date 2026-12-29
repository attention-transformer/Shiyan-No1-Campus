from harness import *
import struct
def tests(p,mob=False,channel='chrome'):
 width,height=(390,844) if mob else (1470,878)
 browser,page=start(p,width,height,mob,channel,1.65 if mob else 1)
 page.set_default_timeout(11500)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda m:errors.append(m.text[:220]) if m.type=='error' or 'INVALID_' in m.text else None)
 prefix='mobile' if mob else 'ui'
 nm=channel+'-'+prefix
 page.wait_for_timeout(450)
 page.evaluate('campus.freeze()')
 def capture(n):
  page.wait_for_timeout(166)
  shot(page,nm+'-'+n,'campus.tick(0);',True)
 def click(selector):
  b=page.locator(selector).first
  b.tap() if mob else b.click()
  page.wait_for_timeout(80)
 def mode(m):
  a=page.evaluate('campus.nav.s.mode')
  assert a==m,(a,m)
  assert page.locator('#modes button[aria-pressed=true]').get_attribute('data-mode')==m
 def exit_first_person():
  if not mob and page.evaluate('!!document.pointerLockElement'):
   page.keyboard.press('Escape')
   page.wait_for_function("!document.pointerLockElement && !document.querySelector('#ui').classList.contains('playing')")
 def valid():
  return page.evaluate('campus.renderer.getContext().getError()')
 mode('orbit')
 capture('home')
 click('#weather');assert page.locator('#climate').is_visible()
 click('button[data-season=autumn]');click('button[data-weather=rain]');click('button[data-time=dusk]')
 assert page.evaluate("campus.climate.state.weather==='rain'&&campus.climate.state.time==='dusk'&&campus.climate.state.season==='autumn'")
 capture('weather')
 page.locator('#clock').fill('1032');page.wait_for_function("campus.climate.state.minute===1032")
 click('#reference');click('#climate [data-close]')
 assert page.evaluate("campus.climate.state.minute===763 && !campus.climate.state.manual")
 print('weather ok',flush=True)
 click('#mini')
 page.wait_for_timeout(160)
 capture('map')
 click('#mapin');click('#mapreset')
 if not mob:
  a=page.locator('#map').bounding_box()
  page.mouse.move(a['x']+a['width']*.55,a['y']+a['height']*.42)
  page.mouse.click(a['x']+a['width']*.55,a['y']+a['height']*.42)
  page.locator('#map').press('ArrowDown')
  page.locator('#map').press('=')
  page.locator('#map').press('-')
  assert not page.locator('#land').is_disabled()
 page.fill('#query','不会有此地')
 assert '没有匹配地点' in page.locator('#list').inner_text()
 page.fill('#query','球场');click('#list button[data-id="21"]')
 assert '屋顶' in page.locator('#selection').inner_text()
 click('#land');mode('walk')
 assert page.evaluate('Math.abs(campus.nav.s.y-12.06)<.05')
 print('map ok',flush=True)
 click('#home') if not mob else click('#modes button[data-mode=orbit]')
 if mob:click('#home')
 click('#modes button[data-mode=walk]');mode('walk')
 page.wait_for_timeout(350)
 capture('walk')
 def state():return page.evaluate('({x:campus.nav.s.x,y:campus.nav.s.y,z:campus.nav.s.z,yaw:campus.nav.s.yaw})')
 def tick(n=4):page.evaluate("for(let i=0;i<"+str(n)+";i++)campus.nav.update(.1);campus.tick(0)")
 a=state()
 if mob:
  pad=page.locator('#pad').bounding_box()
  assert pad
  c=page.context.new_cdp_session(page)
  x=pad['x']+pad['width']/2;y=pad['y']+pad['height']/2
  def touch(action,pts):
   c.send("Input.dispatchTouchEvent",{"type":"touch"+action,"touchPoints":[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
  touch('Start',[(x,y)])
  touch('Move',[(x,y-31)])
  page.wait_for_timeout(110);tick(18)
  touch('End',[])
  page.wait_for_timeout(180)
  assert page.evaluate('Math.abs(campus.nav.stick.y)<.001')
  touch('Start',[(265,365)]);touch('Move',[(200,377)]);touch('End',[])
  assert abs(state()['yaw']-a['yaw'])>.03
 else:
  page.wait_for_function("document.pointerLockElement===document.querySelector('#world')")
  page.keyboard.down('w');tick(18);page.keyboard.up('w')
  page.mouse.move(700,420);page.mouse.move(794,470,steps=5)
  assert abs(state()['yaw']-a['yaw'])>.03
  exit_first_person()
 b=state()
 assert abs(a['z']-b['z'])>2,(a,b)
 page.wait_for_timeout(420)
 click('#undo')
 page.wait_for_timeout(550)
 assert abs(state()['z']-b['z'])>1,(a,b,state(),page.locator('#undo').bounding_box())
 print('walking ok',flush=True)
 click('#modes button[data-mode=fly]');mode('fly')
 low=state()['y']
 if mob:
  up=page.locator('#up').bounding_box()
  touch('Start',[(up['x']+15,up['y']+16)]);page.wait_for_timeout(85);tick(6);touch('End',[])
 else:page.keyboard.down('e');tick(6);page.keyboard.up('e')
 assert state()['y']>low+6
 capture('fly')
 click('#modes button[data-mode=tour]');mode('tour')
 click('#next');assert page.evaluate('campus.nav.s.step===1')
 page.select_option('#guideTitle','w5')
 tick(18);assert page.evaluate('campus.nav.s.route===5&&campus.nav.s.walked>0')
 click('#pace');assert page.evaluate('campus.nav.s.speed===1.5')
 click('#pause');assert page.evaluate('campus.nav.s.paused')
 pos=state();tick();assert pos==state()
 capture('tour')
 click('#pause');tick();assert state()!=pos
 click('#modes button[data-mode=walk]');mode('walk')
 page.wait_for_timeout(135)
 exit_first_person()
 click('#help');capture('guide')
 page.select_option('#quality','eco');assert page.evaluate('campus.metrics().quality')=='eco'
 click('#hide');page.locator('#ui').wait_for(state='hidden',timeout=2000)
 if mob:page.touchscreen.tap(184,380)
 else:page.keyboard.press('i')
 assert page.locator('#ui').is_visible()
 print('guide ok',flush=True)
 if not mob:
  page.keyboard.press('0');mode('orbit')
  page.keyboard.press('m');assert page.locator('#atlas').is_visible()
  page.keyboard.press('Escape')
  page.wait_for_timeout(300)
  page.keyboard.press('v');mode('walk')
  page.keyboard.press('3');mode('fly')
  page.keyboard.press('1');mode('orbit')
  page.keyboard.press('g');mode('tour')
  if page.locator('#full').is_visible():
   click('#full')
   page.wait_for_function('document.fullscreenElement!==null')
   click('#full')
   page.wait_for_function('document.fullscreenElement===null')
  with page.expect_download(timeout=32000) as result:page.keyboard.press('p')
  imagepath=out/'savedPhoto.png'
  result.value.save_as(imagepath)
  with imagepath.open('rb') as f:
   h=f.read(24)
   assert h[1:4]==b'PNG'
   res=struct.unpack('>II',h[16:24]);print('photo',res,flush=True)
   assert max(res)>3000
 else:
  page.set_viewport_size({'width':844,'height':390})
  page.wait_for_timeout(280)
  capture('landscape')
  click('#mini');capture('landscape-map');click('#atlas [data-close]')
  page.set_viewport_size({'width':320,'height':568})
  click('#modes button[data-mode=tour]');capture('small-tour')
  click('#weather');capture('small-weather');click('#climate [data-close]')
 assert valid()==0
 assert not errors,errors[:2]
 browser.close()
 print(channel,prefix,'PASSED',flush=True)
if __name__=='__main__':
 with sync_playwright() as p:
  for t in sys.argv[1:] or ['desktop','mobile']:tests(p,'mobile' in t,'msedge' if t.startswith('edge') else 'chrome')

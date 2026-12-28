"""Use the built HTML with all off-machine network requests blocked."""
from harness import *
dest=root/'dist'/'实测画面'
dest.mkdir(exist_ok=True)
with sync_playwright() as p:
 b,pg=start(p,1920,1080)
 ext=[];errors=[]
 pg.on('pageerror',lambda exc:errors.append(str(exc)))
 pg.on('console',lambda msg:errors.append(msg.text[:180]) if msg.type=='error' or 'INVALID_' in msg.text else None)
 def reject(route):
  ext.append(route.request.url[:140]);route.abort()
 import re
 pg.route(re.compile('^https?://'),reject)
 pg.context.set_offline(True)
 pg.goto(target+'#place=41')
 pg.reload(wait_until='load')
 pg.wait_for_function('window.campus',timeout=95000)
 pg.evaluate('campus.freeze()')
 assert pg.evaluate('campus.nav.s.mode==="walk"&&Math.abs(campus.nav.s.x-campus.stops[41].x)<.01')
 pg.evaluate("campus.set({season:'summer',time:'noon',weather:'clear'})")
 (out/'review').mkdir(exist_ok=True)
 pg.evaluate("document.querySelector('#quality').value='high';campus.resize()")
 ids=[28,49,53,50,51,52,54,56,55,57,58,59,23,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76]
 stops=pg.evaluate("campus.stops.map(o=>o.name)")
 poses=[(f'{j+1:02d} '+stops[i],f'campus.visit({i})') for j,i in enumerate(ids)]
 poses.extend([
  ('31 林荫坡道','campus.visit(13)'),
  ('32 坡下转弯处','campus.visit(48)'),
  ('33 天道酬勤石','campus.visit(47)'),
  ('34 高三部鱼池','campus.visit(41)'),
  ('35 池畔题石','campus.visit(45)'),
  ('36 鱼池花阶','campus.visit(46)'),
  ('37 鱼池上空','campus.view([-217.38,34.37,-38.55],[-247.71,12.18,-31.544],42)'),
  ('38 北区与运动场','campus.nav.home()'),
  ('39 南校门','campus.visit(0)'),
  ('40 秋日银杏园',"campus.set({season:'autumn',minute:937});campus.visit(42)"),
  ('41 林荫坡道雨景',"campus.set({season:'summer',weather:'rain',time:'morning'});campus.visit(13);campus.tick(.06)"),
  ('42 冬雪中的鱼池',"campus.set({season:'winter',weather:'snow',time:'afternoon'});campus.visit(41);campus.tick(.06)"),
  ('43 黄昏的运动场',"campus.set({season:'autumn',weather:'clear',time:'dusk'});campus.nav.home()"),
  ('44 夜间坡道',"campus.set({season:'summer',weather:'clear',time:'night'});campus.visit(48)"),
 ])
 # Extra camera angles are saved from the same offline HTML. A source
 # photograph never appears in the render or in a reflection.
 refs=json.loads((root/'compare'/'sources.json').read_text(encoding='utf8'))
 views=json.loads((out/'views.json').read_text(encoding='utf8'))
 pairs={v['viewKey']:v['title'] for v in refs.values() if 'viewKey' in v}
 pg.evaluate("campus.set({season:'summer',time:'noon',weather:'clear'})")
 cameraShots={'pos8a':'图8 池岸与收窄后的楼梯',**pairs}
 for j,(key,caption) in enumerate(cameraShots.items(),45):
    command='campus.view(...'+json.dumps(views[key])+')'
    if j==45:command="campus.set({season:'summer',time:'noon',weather:'clear'});"+command
    poses.append((f'{j:02d} '+caption,command))
 poses.append(('52 智苑雪景',"campus.set({season:'winter',time:'afternoon',weather:'snow'});campus.visit(66);campus.tick(.08)"))
 poses.extend([
   ('53 坡道护栏看地下车库',"campus.set({season:'summer',time:'noon',weather:'clear'});campus.view(..."+json.dumps(views['pos14b'])+")"),
   ('54 车库入口近景','campus.view([-112.86,5.957,35.3],[-112.875,6.22,19.46],72)'),
   ('55 车库夜景',"campus.set({season:'summer',time:'night',weather:'clear'});campus.visit(75)")
 ])
 for k,cmd in poses:
  data=pg.evaluate("()=>{"+cmd+";campus.draw(0);return document.getElementById('world').toDataURL('image/jpeg',.951).split(',')[1]}")
  raw=base64.b64decode(data)
  assert len(raw)>55000
  (dest/(k+'.jpg')).write_bytes(raw)
  n=int(k[:2])-1
  if n<len(ids):
   (out/'review'/f'near-{ids[n]}.jpg').write_bytes(raw)
  if 44<=n<44+len(cameraShots):
   poseKey=list(cameraShots)[n-44]
   (out/'review'/f'view-{poseKey}.jpg').write_bytes(raw)
  print(k,len(raw),flush=True)
 for key,idx in [('小池塘',41),('银杏',42),('环形仪器',43),('日晷',44),('林荫坡道',13),('北校门',28),('外卖室',49),('倒计时',55),('玻璃连廊',60),('乒乓球台',63),('智苑小鱼塘',66),('推拉门',67),('小棚子',72),('体育中心地下车库',75),('停车场',75)]:
  pg.keyboard.press('m')
  pg.wait_for_selector('#query',state='visible',timeout=6000)
  pg.fill('#query',key)
  pg.locator('#list button[data-id="'+str(idx)+'"]').click(timeout=5700)
  pg.locator('#land').click()
  assert pg.evaluate('i=>campus.nav.s.mode==="walk"&&Math.hypot(campus.stops[i].x-campus.nav.s.x,campus.stops[i].z-campus.nav.s.z)<.03',idx)
 print('external',ext,'errors',errors,flush=True)
 assert not ext+errors
 b.close()

"""Open published local anchors and capture their actual rendered canvases."""
import harness as kit
from harness import *
host=os.getenv("CAMPUS_URL") or target
poses=json.loads((root/'assets'/'stations.json').read_text(encoding='utf-8'))
kit.target=host+'#place=28'
mobile='mobile' in sys.argv
with sync_playwright() as pc:
    b,p=start(pc,390 if mobile else 1440,844 if mobile else 810,mobile)
    p.set_default_timeout(32000)
    errors=[]
    p.on("pageerror",lambda e: errors.append(str(e)))
    p.evaluate('campus.freeze(true);campus.tick(0)')
    def capture(name):
        p.screenshot(path=out/'review'/(name+'.jpg'),quality=95)
    capture('north-mobile' if mobile else 'north-online')
    print('north',p.locator('#place').inner_text(),p.evaluate("campus.nav.s.mode"),flush=True)
    assert p.locator('#place').inner_text()=='北校门'
    def go(where,id):
        p.evaluate("(v)=>location.hash=v",where+'='+str(id))
        p.wait_for_function("([where,id])=>{const s=campus.nav.s;return where==='walk'?s.route===id:where==='place'?s.mode==='walk'&&Math.hypot(s.x-campus.stops[id].x,s.z-campus.stops[id].z)<.06:s.mode==='fly'}",arg=[where,id])
        p.evaluate("campus.tick(0)")
    if not mobile:
        p.locator('#world').click(position=dict(x=732,y=402))
        p.wait_for_function("document.pointerLockElement===document.querySelector('#world')")
        state=p.evaluate("campus.nav.s.yaw")
        p.mouse.move(744,361)
        p.mouse.move(790,432)
        p.wait_for_timeout(130)
        print('mouse',state,p.evaluate("campus.nav.s.yaw"),flush=True)
        p.evaluate("document.exitPointerLock()")
        p.wait_for_function("!document.pointerLockElement")
        for k in [49,50,52,54,55,57,58,59,23,60,62,65,66,67,68,70,72,73,75,76]:
            go('place',k)
            assert p.evaluate("k=>document.querySelector('#place').innerText===campus.stops[k].name",k),(k,p.locator('#place').inner_text())
        for i in [9,16,17,18,19,20,21,22,23,24,25,26,27,28,29]:
            go('walk',i)
            if i==9:capture('north-tour')
        print('routes ok',flush=True)
        p.evaluate("document.querySelector('#quality').value='high';campus.resize()")
        for i,(key,pose) in enumerate(poses.items(),1):
            p.evaluate("i=>location.hash='match='+i",i)
            p.wait_for_function("a=>campus.nav.s.mode==='fly'&&campus.camera.position.distanceTo(campus.camera.position.clone().fromArray(a))<.05",arg=pose[0])
            data=p.evaluate("""()=>{campus.draw(0);return document.querySelector('#world').toDataURL('image/jpeg',.935).split(',')[1]}""")
            (out/'review'/('after-'+key+'.jpg')).write_bytes(base64.b64decode(data))
            print('frame',i,key,len(data),flush=True)
    for w,h in [(320,640),(390,844),(480,720),(568,320),(667,375),(740,412),(820,510),(881,600),(1280,720),(1440,810)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate('campus.resize();campus.nav.home();campus.tick(0)')
        p.wait_for_timeout(100)
        collisions=p.evaluate("""()=>{
          const items=['#side','#shortcuts','#mini','#modes','.identity','.tools'].map(s=>[s,document.querySelector(s).getBoundingClientRect()]).filter(t=>t[1].width>0)
          const bad=[]
          for(const [i,[a,b]] of items.entries()){
            if(b.left<-.01||b.top<-.01||b.right>innerWidth+.01||b.bottom>innerHeight+.01)bad.push([a,'bounds'])
            for(const [c,d] of items.slice(i+1)){
               if(Math.min(b.right,d.right)-Math.max(b.left,d.left)>1&&Math.min(b.bottom,d.bottom)-Math.max(b.top,d.top)>1)bad.push([a,c])
            }
          }
          return bad
        }""")
        if collisions:errors.append((w,h,collisions))
        if w in [320,390,667,1280]:capture('fresh-home-'+str(w))
    print('layout',errors,flush=True)
    assert not errors
    b.close()
    print('PASS new version',flush=True)


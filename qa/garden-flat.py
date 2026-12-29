"""Walk through the corrected garden entrance in both directions."""
from harness import *
import hashlib,math
run=out/'review';run.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pc:
 b,p=start(pc,1248,702)
 p.set_default_timeout(30000)
 errors=[]
 p.on('pageerror',lambda ex:errors.append(str(ex)))
 p.evaluate('campus.freeze(true);campus.visit(67)')
 constraints=p.evaluate((out/'changes.js').read_text(encoding='utf8'))
 print('constraints',constraints['flat'],constraints['bad'],flush=True)
 assert not constraints['bad']
 geometry=p.evaluate((out/'garden-geometry.js').read_text(encoding='utf8'))
 print('rendered geometry',geometry,flush=True)
 assert not geometry['issues']
 walks=p.evaluate((out/'garden-walk.js').read_text(encoding='utf8'))
 print('first person',sum(c['pass'] for c in walks),'/',len(walks),flush=True)
 assert len(walks)==30 and all(c['pass'] for c in walks),[c for c in walks if not c['pass']][:2]
 p.evaluate('campus.visit(67);campus.tick(0)')
 # Start from the named gate, face the opening, and actually press W/S.
 p.locator('#world').click(position=dict(x=625,y=336))
 p.wait_for_function("document.pointerLockElement===document.getElementById('world')")
 p.evaluate('campus.visit(67);campus.tick(0)')
 original=p.evaluate('()=>{const s=campus.nav.s;return [s.x,s.y,s.z,s.pitch,s.yaw]}')
 print('start',original,flush=True)
 cases=[]
 for direction in ['w','s']:
    p.keyboard.down(direction)
    series=[]
    for j in range(10):
      series+=p.evaluate("""()=>{
        const {nav,site,scene}=campus,gate=scene.getObjectByName('智苑 · 沿轨滑动铁栅门')
        let result=[]
        for(let i=0;i<38;i++){
          nav.update(1/90)
          const {x,y,z,grounded}=nav.s
          result.push([x,y,z,site.levelAt(x,z)-site.S,+grounded])
        }
        campus.tick(0)
        return result
      }""")
      if j in [1,4,6,9]:
        raw=p.evaluate("campus.draw(0);document.getElementById('world').toDataURL('image/jpeg',.927).split(',')[1]")
        assert len(raw)>45000,'unexpected blank walk capture'
        (run/f'entry-{direction}{j}.jpg').write_bytes(base64.b64decode(raw))
    p.keyboard.up(direction)
    p.evaluate('()=>{for(let j=0;j<45;j++)campus.nav.update(1/90);campus.tick(0)}')
    peak=max(abs(a[1]-original[1]) for a in series)
    rise=max(abs(a[3]) for a in series)
    result=dict(key=direction,count=len(series),first=series[0][:3],last=series[-1][:3],eyeChange=peak,heightError=rise)
    print(result,flush=True)
    assert peak<.00005 and rise<.00001 and all(v[4]==1 for v in series)
    if direction=='w':assert series[-1][0]>21.3
    else:assert abs(series[-1][0]-original[0])<.6
    cases.append(result)
 for index,times in [(23,[0,.2,.39,.46,.51,.56,.6,.64,.7,.76,.84,1]),(22,[0,.18,.29,.46,.5,.579,.63,.663,.67,.72,.8,.88,.91,.94,.96,.98,1]),(24,[0,.08,.18,.41,.64,.82,1])]:
    for i,value in enumerate(times):
      raw=p.evaluate("""([k,t])=>{const {nav}=campus;nav.follow(k);nav.s.paused=true;nav.s.progress=t;campus.tick(0);
        return document.getElementById('world').toDataURL('image/jpeg',.92).split(',')[1]}""",[index,value])
      assert len(raw)>45000
      (run/f'g-{index}-{i}.jpg').write_bytes(base64.b64decode(raw))
 assert not errors
 b.close()
(run/'garden-flat.json').write_text(json.dumps({'tests':cases,'flat':constraints['flat'],'geometry':geometry,'walks':walks,'errors':errors},ensure_ascii=False,indent=1),encoding='utf8',newline='\n')


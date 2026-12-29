"""Inspect the actual single-file release, including independent floor samples."""
from version import game_file
from harness import *
from hashlib import sha256
target_file=root/'dist'/game_file
summary={'sha256':sha256(target_file.read_bytes()).hexdigest(),'length':target_file.stat().st_size}
with sync_playwright() as v:
 b,pg=start(v,960,540)
 pg.set_default_timeout(115000)
 pg.evaluate('campus.freeze(true)')
 errors=[]
 pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.on('console',lambda m:errors.append(m.text[:250]) if m.type=='error' or 'INVALID_' in m.text else None)
 def test(name, opts=None):
  return pg.evaluate((out/name).read_text(encoding='utf-8'),opts)
 summary['load']=pg.evaluate('campus.loadTimes')
 summary['model']=pg.evaluate("""()=>{
 const {site,nav,stops}=campus
 return {trajectories:nav.trails.map(t=>({name:t.name,length:t.length,failed:t.check().length})),
   displaced:stops.flatMap(({name,x,z})=>{const q=site.safePoint(x,z);return !q||Math.hypot(x-q[0],z-q[1])>.01?[name]:[]}),
   obstacles:site.walls.length,trees:site.trees.length,roadTrees:site.trees.filter(([x,z])=>site.onRoad(x,z,-.21,true)).length}
 }""")
 print('trajectories',len(summary['model']['trajectories']),flush=True)
 summary['stairs']=test('steps.js')
 summary['pond']=test('pond-check.js')
 summary['clearance']=test('water-clearance.js')
 assert not summary['clearance']['failure'],summary['clearance']
 summary['landmarks']=test('changes.js')
 summary['garden']=test('garden-geometry.js')
 summary['garage']=test('garage-check.js')
 print('garage',summary['garage'],flush=True)
 assert not summary['garage']['bad'],summary['garage']['bad'][:2]
 print('entrances, gallery, lot',summary['landmarks'],flush=True)
 summary['water']=test('water-compare.js',dict(stops=[41,10,66,67,65,42,74,52,54,28,57]))
 print('reflection peak',max(x['max'] for x in summary['water']),flush=True)
 print('steps','|'.join(n for n,d in summary['stairs'].items() if d['fails']),'pond gap',summary['pond']['maxGap'],summary['pond']['bad'][:2], flush=True)
 # independent barycentric measurements on the rendered Float32BufferGeometry
 data=test('grades.js',{})
 r={}
 for i in [0,1,2,6,7,8]:
  pp=[t for d in data if d[0]==i for t in d[3]]
  a=[v for p in pp for v in p[4:]]
  r[str(i)]=dict(count=len(a),peakGap=max(abs(g[1]) for g in a),geometryGap=max(abs(g[2]) for g in a),peakProfileError=max(abs(g[0]) for g in a),peakAxisError=max(abs(p[8][0]) for p in pp))
 summary['roads']=r
 print('road',r,flush=True)
 data=None
 path=test('routes.js',dict(delta=.5))
 summary['connections']=path
 (out/'paths.json').write_text(json.dumps(path,ensure_ascii=False,indent=1),encoding='utf8',newline='\n')
 print('reach',path['samples'],len(path['result']),flush=True)
 result=test('validation.js',dict(combos=True,checkFrames=True,views=True))
 result['steps']=summary['stairs']
 result['errors']+=errors
 summary['changes']=dict(climates=len(result['climates']),minutes=len(result['minutes']),stops=len(result['stops']),tourSamples=len(result['tour']),frames=len(result['frames']),peakStill=max(f['still']['max'] for f in result['frames']),movingRatio=max(f['moving']['ratio'] for f in result['frames']))
 summary['errors']=result['errors']
 (out/'validation.json').write_text(json.dumps(result,ensure_ascii=False,indent=1),encoding='utf8',newline='\n')
 (out/'release.json').write_text(json.dumps(summary,ensure_ascii=False,indent=1),encoding='utf8',newline='\n')
 print('frames',summary['changes'],'errors',summary['errors'][:2],flush=True)
 b.close()
 assert len(path['result'])==len(result['stops'])==77 and all(not x['checks'] and x['adjust']<.01 and x['toReached']<.21 for x in path['result'])
 assert all(not d['fails'] for d in summary['stairs'].values()) and not summary['pond']['bad']
 assert not summary['landmarks']['bad']
 assert not summary['garden']['issues'],summary['garden']
 for name in ('sliding','wisdom'):
    assert summary['stairs'][name]['steps']==0 and summary['stairs'][name]['worst']==0
 assert all(x['max']<=2 for x in summary['water'])
 assert max(x['peakGap'] for x in r.values())<.001
 assert max(x['geometryGap'] for x in r.values())<.001
 assert len(summary['model']['trajectories'])==30
 assert all(not p['failed'] for p in summary['model']['trajectories'])
 assert not summary['model']['roadTrees'] and not summary['model']['displaced']
 assert not summary['errors']
 assert len(result['climates'])==144 and len(result['tour'])==51
 assert len(result['frames'])==22 and summary['changes']['peakStill']==0
 assert sha256(target_file.read_bytes()).hexdigest()==summary['sha256']
 print("PASS",summary['sha256'],flush=True)

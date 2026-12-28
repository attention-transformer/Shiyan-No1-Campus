from harness import *
with sync_playwright() as p:
 flags=sys.argv[1:]
 browser,page=start(p,int(os.environ.get('CW','678')),int(os.environ.get('CH','420')))
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda m:errors.append(m.text[:200]) if m.type=='error' or 'INVALID_' in m.text else None)
 options={key:(not flags or key in flags) for key in ['combos','checkFrames','views']}
 stamp=time.perf_counter()
 data=page.evaluate((out/'validation.js').read_text(encoding='utf8'),options)
 data['errors']+=errors
 data['steps']=page.evaluate((out/'steps.js').read_text(encoding='utf8'))
 for k,item in data['steps'].items():
  if item['fails']:data['errors'].append('stair:'+k+repr(item))
 data['elapsedSec']=round(time.perf_counter()-stamp,2)
 (out/('validation'+('-'+'-'.join(flags) if flags else '')+'.json')).write_text(json.dumps(data,indent=1,ensure_ascii=False),encoding='utf8')
 print('time',data['elapsedSec'],'s')
 print({k:len(v) for k,v in data.items() if isinstance(v,(list,dict))})
 if 'climates' in data:
    print('min max',min(v[2]['mean'] for v in data['climates']),max(v[2]['mean'] for v in data['climates']))
 if 'frames' in data:
    print('peak still',max(f['still']['max'] for f in data['frames']),'max motion 27+',max(f['moving']['ratio'] for f in data['frames']),'%')
 print(data['errors'][:8])
 browser.close()
 if data['errors']:raise SystemExit(1)

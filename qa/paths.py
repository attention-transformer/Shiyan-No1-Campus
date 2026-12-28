from harness import *
with sync_playwright() as runner:
 b,pg=start(runner,896,600)
 pg.evaluate("campus.freeze()")
 data=pg.evaluate((out/'routes.js').read_text(encoding='utf-8'),dict(delta=float(sys.argv[1]) if len(sys.argv)>1 else .5))
 print('points connected',data['samples'])
 (out/'paths.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
 for a in data['result']:
  print(a['k'],a['name'],a['adjust'],a['y'],a['toReached'],a['end'] if a['toReached']>.5 else '',a['distance'],a['checks'][:3])
 b.close()

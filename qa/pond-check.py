from harness import *
with sync_playwright() as runner:
 browser, pg=start(runner,923,530)
 pg.evaluate('campus.freeze(true)')
 data=pg.evaluate((out/'pond-check.js').read_text(encoding='utf8'))
 (out/'pond-check.json').write_text(json.dumps(data,indent=1,ensure_ascii=False),encoding='utf8')
 print('mesh, triangles, samples, maximum gap',*[data[k] for k in ('meshes','faces','count','maxGap')])
 print('walk tests',len(data['stepTests']),'camera peak',max(v['peakRise'] for v in data['stepTests']))
 print('problems',len(data['bad']),data['bad'][:5])
 print('rim sprint',data['trace'][0],data['trace'][-1])
 browser.close()
 assert not data['bad']

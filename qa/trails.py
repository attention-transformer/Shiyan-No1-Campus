from harness import *
with sync_playwright() as v:
 browser,pg=start(v,1224,688)
 pg.evaluate('campus.freeze()')
 data=pg.evaluate("""campus.nav.trails.map((t,i)=>({i,name:t.name,dist:+t.length.toFixed(2),issues:t.check()}))""")
 (out/'trails.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8',newline='\n')
 for item in data:
  i=item["i"];print(i,item['name'],item['dist'],len(item['issues']),item['issues'][:1],item['issues'][-1:] if item['issues'] else "",flush=True)
  if "shots" in sys.argv:shot(pg,"walk"+str(i),'campus.nav.follow('+str(i)+');campus.nav.s.progress=.58;campus.tick(0);',True)
 browser.close()
 if any(o['issues'] for o in data):sys.exit(1)

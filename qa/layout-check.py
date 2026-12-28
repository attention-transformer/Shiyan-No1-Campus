"""Capture the rendered scene's collision volumes for offline plan review."""
from harness import *
with sync_playwright() as p:
 browser,pg=start(p,900,600)
 pg.evaluate('campus.freeze(true)')
 record=pg.evaluate("""()=>{
   let {walls,trees,platforms}=campus.site
   return {walls:walls.map(({f,w,d,y0,y1,type})=>[f.x,f.z,f.a,w,d,y0,y1,type]),
     trees:trees.filter(a=>a[0]>-355&&a[0]<315&&a[1]>-185&&a[1]<370),
     platforms:platforms.map(({f,w,d,level,kind})=>[f.x,f.z,f.a,w,d,typeof level==='number'?level:null,kind])}
 }""")
 file=out/'review'/('layout-'+sys.argv[1]+'.json')
 file.write_text(json.dumps(record),encoding='utf8')
 print(pg.evaluate("""()=>{
  const {levelAt,obstacle}=campus.site, result={}
  for (const trail of campus.trails) {
    const points=trail.check()
    if (!points.length)continue
    result[trail.name]=points.filter((_,i)=>i%3===0||i===points.length-1).slice(0,18).map(([d,x,z])=>{
      const y=levelAt(x,z),w=obstacle(x,z),b=levelAt(...trail.at(d-.068))
      const p=w?[w.type,w.f.x,w.f.z,w.w,w.d,w.y0,w.y1]:['step',b]
      return [x,z,y,...p].map(v=>typeof v==='number'?+v.toFixed(3):v)
    })
  }
  return result
 }"""))
 browser.close()


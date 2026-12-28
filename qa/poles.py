from harness import *
with sync_playwright() as runner:
 b,pg=start(runner,1058,640)
 pg.evaluate("campus.freeze(true)")
 data=pg.evaluate("""()=>{
 const {roads,levelAt,obstacle,base,onRoad,south,walls}=campus.site
 const poles=walls.filter(w=>w.w===.18&&w.d===.18&&w.y1>=53)
 const out=[]
 const rn=(a)=>+a.toFixed(2)
 for(let p of poles){
  const {x,z}=p.f
  const l=south.back(x,z)
  const hits=[]
  for(let k=0;k<10;k++){
   const {pts,w,sectionWidths}=roads[k]
   let nearby
   for(let j=1;j<pts.length;j++){
    const [a,b]=pts[j-1],[c,d]=pts[j]
    const X=c-a,Z=d-b,T=Math.max(0,Math.min(1,((x-a)*X+(z-b)*Z)/(X*X+Z*Z)))
    const u=x-a-X*T,v=z-b-Z*T
    const g=Math.hypot(u,v),m=g-.5*(sectionWidths?.[j-1]??w)
    if(m<.3&&(!nearby||nearby[1]>m))nearby=[k,rn(m),j,rn(T),rn(u),rn(v)]
   }
   if(nearby)hits.push(nearby)
  }
  if(hits.length)out.push([rn(x),rn(z),...l.map(rn),hits])
 }
 return {n:poles.length,out}
 }""")
 print(data['n'],len(data['out']))
 for x in data['out']:print(x)
 (out/'review'/'poles.json').write_text(json.dumps(data),encoding='utf8')
 b.close()
 assert not data['out'],data['out']

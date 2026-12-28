"""Extract the longitudinal section and matching first-person frames from the real HTML."""
from harness import *
import hashlib
folder=out/'review'
folder.mkdir(exist_ok=True)
section={}
with sync_playwright() as pc:
 b,p=start(pc,960,540)
 p.evaluate("campus.freeze(true);document.querySelector('#quality').value='high';campus.resize()")
 for k,i,start,end,samples in [
    ('in',9,0,240,[*range(0,20,4),*range(20,45,2),*range(46,240,6),240]),
    ('out',16,196,241,[*range(196,241,3)])]:
    section[k]=q=p.evaluate("""([i,start,end,marks])=>{
      const {site,nav}=campus,road=nav.trails[i],track=[],frames=[]
      const y=d=>site.levelAt(...road.at(d))-site.H
      const fixed=n=>+n.toFixed(4)
      for(let n=start*10;n<=end*10;n++)track.push(fixed(y(n/10)))
      for(const d of marks){
        const t=(1+(road.duration-3)*d/road.length)/road.duration
        const v=road.pose(t)
        if(Math.abs(v[5]-d)>.001)throw Error('镜头与路程有差异')
        const [u,z]=site.northGate.back(...road.at(d))
        frames.push({d:d-start,t,y:fixed(y(d)),grade:fixed((y(Math.min(end,d+.65))-y(Math.max(start,d-.65)))/(Math.min(end,d+.65)-Math.max(start,d-.65))),v:fixed(z)})
      }
      nav.follow(i);nav.s.paused=true
      return {track,frames,route:i}
    }""",[i,start,end,samples])
    a=q['track']
    crest=a.index(max(a))
    assert all(b<=a+.0002 for a,b in zip(a[crest:],a[crest+1:]))
    if k=='in':assert all(b+.0002>=a for a,b in zip(a[:crest],a[1:crest+1]))
    # Keep the physical dimension separate from the screen plot's exaggeration.
    q['gate']=min(range(len(q['frames'])),key=lambda j:abs(q['frames'][j]['v']))
    q['crest']=round(crest/10,1)
    print(k,'gate',q['frames'][q['gate']],'top',q['crest'],max(a),'end',a[-1],flush=True)
    for n,s in enumerate(q['frames']):
      picture=p.evaluate("""t=>{const {nav}=campus;nav.s.progress=t;campus.tick(0);campus.draw(0);return document.querySelector('#world').toDataURL('image/jpeg',.906).split(',')[1]}""",s.pop('t'))
      raw=base64.b64decode(picture)
      assert len(raw)>18000
      (folder/f'path-{k}{n:02d}.jpg').write_bytes(raw)
    print('photos',len(q['frames']),flush=True)
 b.close()
(folder/'section.json').write_text(json.dumps(section,separators=(',',':')),encoding='utf8')


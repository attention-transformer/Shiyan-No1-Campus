"""Road checks. Compare intended profile, visible triangulation and foot height.
The old check only validated passability on the centre line.
"""
from harness import *
which=sys.argv[1] if len(sys.argv)>1 else 'v31'
path=out/('grade-'+which+'.json')
data=None
if 'read' not in sys.argv:
 with sync_playwright() as v:
  b,p=start(v,1110,627)
  p.evaluate('campus.freeze()')
  data=p.evaluate((out/'grades.js').read_text(encoding='utf8'),{})
  path.write_text(json.dumps(data,separators=(',',':')),encoding='utf8')
  if 'images' in sys.argv:
   for i in list(range(0,100,5))+[7,12,18,36,39,41,44,46,52,66,71,74,76,82,86,89,98]:
    shot(p,'slope-'+which+'-'+str(i),"campus.nav.follow(3);campus.nav.s.progress="+str(i/100)+";campus.tick(0)")
   for i in [20,40,50,57,69,76,79,82,86,94]:
    shot(p,'climb-'+which+'-'+str(i),"campus.nav.follow(9);campus.nav.s.progress="+str(i/100)+";campus.tick(0)")
  b.close()
else:data=json.loads(path.read_text())
def worst(v):
 return max(v,key=abs)
def scan(r):
 i,j,l,d=r
 worstD=max(((abs(a[0]),a[0],t[0],t[1],t[2],k) for t in d for k,a in enumerate(t[4:])))
 h=max(abs(a[1]) for t in d for a in t[4:])
 g=max(abs(a[2]) for t in d for a in t[4:])
 grad=(d[-1][3]-d[0][3])/l
 s=max(((abs((t[k][3]-p[k][3])/(t[0]-p[0])),t[0],k-4) for p,t in zip(d,d[1:]) for k in range(4,len(t))))
 center=worst(t[8][0] for t in d)
 if abs(worstD[0])>.052 or h>.04 or g>.003 or s[0]>.20 or 'full' in sys.argv:
  print(i,j,'center %.3f worst %.3f @%.1fm x%.1f z%.1f k%i'%(center,*worstD[1:]),'vs level %.3f mesh %.3f'%(h,g),'max %.2f at %.1f k%i'%s)
 return [abs(center),worstD[0],h,g,s[0]]
for i in sorted(set(v[0] for v in data)):
 d=[scan(r) for r in data if r[0]==i]
 print('max',i,' '.join('%.4f'%max(v) for v in zip(*d)),flush=True)

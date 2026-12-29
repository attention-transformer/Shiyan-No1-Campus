"""Bundle the stand-alone offline companion. --reference appends local source crops.
The distributable source build always supports the matching article links."""
from version import game_file, version
from pathlib import Path
import re,json,base64,sys,html,hashlib
from urllib.parse import quote
root=Path(__file__).resolve().parents[1]
cmp=root/'compare'
dist=root/'dist'
def get(file):return file.read_text(encoding='utf8')
def load(file):return json.loads(get(file))
def data(file):
    raw=file.read_bytes()
    assert raw[8:12]==b'WEBP'
    return base64.b64encode(raw).decode('ascii')
rows=load(cmp/'guide.json')
sources=load(cmp/'sources.json')
trips=load(cmp/'section.json')
poses=load(root/'assets'/'stations.json')
assert [r['key'] for r in rows]==list(poses) and [r['id'] for r in rows]==list(range(1,24))
assert [r['figure'] for r in rows]==[None]*8+[1,2,3,4,5,6,7,8,8,9,10,11,12,13,14]
import subprocess
stops=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {stops} from './src/navigation.js';console.log(JSON.stringify(stops.map(s=>s.name)))"],cwd=root))
assert len(stops)==77 and stops[28]=='北校门' and stops[66]=='智苑小鱼塘',stops
images={f.stem:data(f) for f in sorted((cmp/'frames').glob('*.webp'))}
for r in rows:
    assert all(f"{r['id']:02d}-{k}" in images for k in 'ab')
    assert all(f'p{i}' in images for i in r['stops'])
    assert all(k in sources for k in r['refs'])
for k,t in trips.items():
    assert all(k+f'{j:02d}' in images for j in range(len(t['frames'])))
if '--reference' in sys.argv:
    for k,s in sources.items():
        if 'file' in s:images['r-'+k]=data(root/'qa'/'review'/'references'/(k+'.webp'))
for k,s in sources.items():
    if 'viewKey' in s:assert 'view-'+s['viewKey'] in images
    s.pop('crop',None);s.pop('file',None)
main=game_file
out=dist/'十堰一中·逐项对照.html'
if '--links-only' in sys.argv:out=root/'qa'/'review'/out.name
if '--pages' in sys.argv:
    assert '--reference' not in sys.argv and '--links-only' not in sys.argv
    out=dist/'pages'/'compare'/'index.html'
page=get(cmp/'index.html').replace('{{VERSION}}',version)
mark=re.search('<div class="identity">(<svg.*?</svg>)',get(root/'index.html')).group(1)
fallback='<ul>'+''.join(f'<li><a href="./{quote(main)}#match={i}">{i} {html.escape(r["name"])}</a>　<a href="{html.escape(sources[r["refs"][0]]["url"])}">公开资料</a></li>' for i,r in enumerate(rows,1))+'</ul>'
if '--pages' in sys.argv:
    fallback=fallback.replace('./'+quote(main)+'#match=', '../#match=')
    assert fallback.count('../#match=')==23
style=get(cmp/'review.css').replace('/*TOKENS*/',get(root/'tokens.css'))
app=get(cmp/'review.js').replace('{{VERSION}}',version)
page=page.replace('<!--TOWER-->',mark).replace('/*STYLE*/',style).replace('/*SCRIPT*/',app).replace('<!--FALLBACK-->',fallback)
# All images still travel in one file. The parser can display the first
# pairs while the remaining positions and grade samples are arriving.
stream=[]
if '--pages' in sys.argv:
    ordered=[1,16,23]+[n for n in range(2,24) if n not in (16,23)]
    keys=[f'{n:02d}-{k}' for n in ordered for k in 'ab']
    keys.extend(k for k in images if k not in keys)
    for j in range(0,len(keys),2):
        block=json.dumps({k:images[k] for k in keys[j:j+2]},separators=(',',':'))
        stream.append('<script>window.campusImages?.('+block+');document.currentScript.remove()</script>')
bundle=dict(rows=rows,sources=sources,stops=stops,trips=trips,images=dict.fromkeys(images) if stream else images)
page=page.replace('<!--STREAM-->',''.join(stream))
page=page.replace('<!--DATA-->',json.dumps(bundle,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c'))
assert page.count('</script>')==2+len(stream)
out.parent.mkdir(exist_ok=True,parents=True)
temp=out.with_suffix('.html.pending')
temp.write_text(page,encoding='utf8',newline='\n')
temp.replace(out)
print(out.name,out.stat().st_size,'bytes',len(rows),'locations',len(images),'pictures',hashlib.sha256(out.read_bytes()).hexdigest())


"""Make offline previews from actual game renders. Historical and private reference
material never enters the playable page. Source-only builds use links to public articles.
No network calls; optionally include local research thumbnails with --reference.
"""
from pathlib import Path
import json,sys,shutil,subprocess,hashlib
from concurrent.futures import ThreadPoolExecutor
root=Path(__file__).resolve().parents[1]
cmp=root/'compare'
run=root/'qa'/'review'
rendered=cmp/'frames'
aux=run/'references'
for folder in (rendered,aux):folder.mkdir(exist_ok=True,parents=True)
def read(p):return json.loads(p.read_text(encoding='utf8'))
jobs=[]
def queue(src,folder,name,width=1440,quality=87,crop=None):
    output=folder/f'{name}.webp'
    filename=run/src
    if not filename.exists():
        if output.exists():return
        raise FileNotFoundError(filename)
    uid=hashlib.sha256(filename.read_bytes()+repr((width,quality,crop)).encode()).hexdigest()
    checksum=run/(output.name+'.hash')
    if output.exists() and checksum.is_file() and checksum.read_text()==uid:return
    filters=[]
    if crop:
        x,y,x2,y2=crop
        filters.append(f'crop={x2-x}:{y2-y}:{x}:{y}:exact=1')
    filters.append(f"scale='min({width},iw)':-2:flags=lanczos")
    jobs.append((filename,','.join(filters),quality,output,checksum,uid))
def encode(job):
    fn,vf,q,dest,checksum,uid=job
    cmd=['ffmpeg','-loglevel','error','-nostdin','-y','-threads','2','-filter_threads','1','-i',str(fn),'-vf',vf,'-frames:v','1','-c:v','libwebp','-threads','2','-quality',str(q),'-compression_level','4',str(dest)]
    subprocess.run(cmd,check=True)
    assert dest.read_bytes()[8:12]==b'WEBP'
    checksum.write_text(uid)
if 'reference' in ' '.join(sys.argv):
    for key,s in read(cmp/'sources.json').items():
        if 'file' in s:queue(s['file'],aux,key,960,83,s.get('crop'))
if '--reference-only' not in sys.argv:
    for s in read(cmp/'sources.json').values():
        if 'viewKey' in s:
            view='view-'+s['viewKey']
            queue(view+'.jpg',rendered,view,1440,88)
    for i,k in enumerate(read(root/'assets'/'stations.json'),1):
        prefix='b-pre_' if i<9 else 'b-'
        queue(f'{prefix}{k}.jpg',rendered,f'{i:02d}-a')
        queue(f'after-{k}.jpg',rendered,f'{i:02d}-b')
    for i in (28,23,*range(49,77)):
        queue('near-%d.jpg'%i,rendered,'p%d'%i,1280,84)
    if (run/'section.json').is_file():shutil.copyfile(run/'section.json',cmp/'section.json')
    for k,trip in read(cmp/'section.json').items():
        for j,frame in enumerate(trip['frames']):
            queue(f'path-{k}{j:02d}.jpg',rendered,f'{k}{j:02d}',800,73)
print('encoding',len(jobs),flush=True)
with ThreadPoolExecutor(max_workers=4) as pool:
    list(pool.map(encode,jobs))
for dr in (rendered,aux):
    a=list(dr.glob('*.webp'))
    print(dr.name,len(a),sum(f.stat().st_size for f in a))


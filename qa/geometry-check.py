"""Check the actual mesh buffers on two built pages in the same browser.

The optional surface control is 3.2.1 rebuilt with just the two documented
surface corrections. The height samples use a regular 2 m × 1 m grid
and a second deterministic set of off-grid positions.
"""
from pathlib import Path
from collections import Counter
import argparse, hashlib, json
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
parser.add_argument('before',type=Path)
parser.add_argument('after',type=Path)
parser.add_argument('out',type=Path)
parser.add_argument('--channel',default='chrome')
args=parser.parse_args()
script="""async ()=>{
 const {scene,nav,renderer,climate,draw,site}=campus
 campus.freeze()
 climate.set({season:'summer',weather:'clear',time:'noon'})
 nav.home()
 draw(0);draw(0)
 const hash=async v=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',v)),n=>n.toString(16).padStart(2,'0')).join('')
 const arrays=new WeakMap(),text=new TextEncoder()
 let bytes=0,count=0
 async function digest(a){
   if(!a)return null
   const data=a.isInterleavedBufferAttribute?a.data.array:a.array
   if(!arrays.has(data)){
     ++count;bytes+=data.byteLength
     arrays.set(data,await hash(data))
   }
   return [data.constructor.name,a.count,a.itemSize,a.normalized,a.offset,a.data?.stride,arrays.get(data)]
 }
 const meshes=[],records=[]
 scene.traverse(o=>{if(o.isMesh)meshes.push(o)})
 for(const m of meshes){
   const g=m.geometry
   const fields={}
   for(const k of Object.keys(g.attributes).sort())fields[k]=await digest(g.attributes[k])
   fields.index=await digest(g.index)
   fields.groups=g.groups
   fields.draw=[g.drawRange.start,g.drawRange.count]
   fields.transform=m.matrixWorld.toArray()
   fields.cast=m.castShadow
   fields.receive=m.receiveShadow
   if(m.isInstancedMesh){
     fields.amount=m.count
     fields.matrix=await digest(m.instanceMatrix)
     fields.pigment=await digest(m.instanceColor)
   }
   const key=await hash(text.encode(JSON.stringify(fields)))
   records.push({name:m.name,key,n:fields.amount||1})
 }
 const ground=new Float64Array(361*641+100000)
 let at=0
 for(let x=-360;x<=360;x+=2)for(let z=-240;z<=400;z++)ground[at++]=site.topography(x,z)
 let a=17
 const random=()=>(a=(Math.imul(1664525,a)+1013904223)>>>0)/4294967296
 for(let i=0;i<100000;i++)ground[at++]=site.topography(random()*720-360,random()*640-240)
 if(!ground.every(Number.isFinite)||at!==ground.length)throw Error('invalid heights')
 if(renderer.getContext().getError())throw Error('GL error')
 return {records,bytes,arrays:count,samples:at,terrain:await hash(ground),clock:campus.drawLib.uniforms.clock.value}
}"""
def tab(b,page):
    g=b.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce')
    errors=[]
    g.on('pageerror',lambda e:errors.append(str(e)))
    g.goto(page.resolve().as_uri())
    g.wait_for_function('!!window.campus',timeout=120000)
    data=g.evaluate(script)
    assert not errors and data['clock']==0
    g.close()
    return data
def key(x):
    return x['name'],x['key'],x['n']
def inventory(obj):
    return Counter(key(r)for r in obj['records'])
def saved(rows):
    return sorted([[*k,n]for k,n in rows.items()])
def fingerprint(x):
    return hashlib.sha256(json.dumps(saved(x),separators=(',',':')).encode()).hexdigest()
def file(f):return hashlib.sha256(f.read_bytes()).hexdigest()
with sync_playwright()as p:
    b=p.chromium.launch(channel=args.channel,args=['--enable-webgl','--ignore-gpu-blocklist'])
    before=tab(b,args.before)
    after=tab(b,args.after)
    version=b.version
    b.close()
a,c=inventory(before),inventory(after)
def summary(o,items):
    return {**{k:v for k,v in o.items()if k!='records'},'meshes':items.total(),
        'parts':sum(k[2]*n for k,n in items.items()),'digest':fingerprint(items)}
out=dict(inputs=[file(args.before),file(args.after)],browser=version,channel=args.channel,
    before=summary(before,a),after=summary(after,c),matched=(a&c).total(),
    removed=saved(a-c),added=saved(c-a))
args.out.parent.mkdir(exist_ok=True,parents=True)
args.out.write_text(json.dumps(out,ensure_ascii=False,indent=1)+'\n',encoding='utf8',newline='\n')
print(out['matched'],a.total(),c.total(),'unmatched',dict(Counter(k[0]for k in c-a).most_common(12)),before['terrain']==after['terrain'])
assert a==c and before['terrain']==after['terrain']

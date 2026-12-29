"""Quantify every nonmatching 3D frame in a qa/measure.py pixels run.
Usage: python -X utf8 qa/diff-frames.py pixels.json frames summary.json
"""
import json, sys
from base64 import b64encode
from pathlib import Path
from playwright.sync_api import sync_playwright

raw,folder,out=map(Path,sys.argv[1:4])
rows=json.loads(raw.read_text(encoding='utf8'))['rows']
def uri(row,key):
    path=folder/f"{row['version']}-{row['round']}-{key}.png"
    return 'data:image/png;base64,'+b64encode(path.read_bytes()).decode()
def pairs():
    groups={v:[r for r in rows if r['version']==v] for v in ['before','after']}
    for version,group in groups.items():
        for row in group[1:]:
            yield version,group[0],row
    assert len(groups['before'])==len(groups['after'])>0
    for a,b in zip(groups['before'],groups['after']):
        assert a['round']==b['round']
        yield 'paired',a,b

summary=[]
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page()
    for group,left,right in pairs():
        record=dict(comparison=group,round=right['round'],equal=0,changed={},submissions={})
        assert left['hashes'].keys()==right['hashes'].keys()
        for key,l in left['hashes'].items():
            r=right['hashes'][key]
            for name in ('mode','view','projection','clock'):
                assert l[name]==r[name],(key,name,l[name],r[name])
            record['submissions'][key]={field:[l[field],r[field]] for field in ('calls','triangles')}
            if l['hash']==r['hash']:
                record['equal']+=1
                continue
            record['changed'][key]=page.evaluate("""async paths=>{
              const load=async src=>{
                const im=new Image();im.src=src;await im.decode()
                const canvas=document.createElement('canvas')
                canvas.width=im.naturalWidth;canvas.height=im.naturalHeight
                const g=canvas.getContext('2d',{willReadFrequently:true})
                g.drawImage(im,0,0)
                return g.getImageData(0,0,canvas.width,canvas.height)
              }
              const [a,b]=await Promise.all(paths.map(load))
              if(a.width!==b.width||a.height!==b.height)throw Error('画布尺寸不同')
              let n=0,peak=0,total=0,x0=a.width,y0=a.height,x1=-1,y1=-1
              for(let i=0;i<a.data.length;i+=4){
                let d=0
                for(let j=i;j<i+4;j++){
                  const delta=Math.abs(a.data[j]-b.data[j])
                  total+=delta;d=Math.max(d,delta)
                }
                if(!d)continue
                const x=i/4%a.width,y=Math.floor(i/4/a.width)
                n++;peak=Math.max(peak,d)
                x0=Math.min(x,x0);y0=Math.min(y,y0)
                x1=Math.max(x1,x);y1=Math.max(y1,y)
              }
              return {pixels:n,area:a.width*a.height,maxChannel:peak,absoluteError:total,bounds:n?[x0,y0,x1,y1]:null}
            }""",[uri(left,key),uri(right,key)])
        print(group,record['round'],record['equal'],{key:v['pixels'] for key,v in record['changed'].items()})
        summary.append(record)
    browser.close()
out.write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n',encoding='utf8',newline='\n')

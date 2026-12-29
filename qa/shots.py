"""Sample real mid-flight views, not just their endpoints. Open the resulting JPGs to review occlusion."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from base64 import b64decode
import argparse,json

def capture(page,folder,portrait,indices,steps):
    w,h=(390,844) if portrait else (960,540)
    page.set_viewport_size({'width':w,'height':h})
    page.evaluate('campus.resize();campus.freeze()')
    for i in indices:
        result=page.evaluate("""([id,count,portrait])=>{
          const {renderer:r,nav,draw,camera,tour}=campus
          const rows=portrait?1:Math.ceil(count/3),cols=Math.ceil(count/rows)
          const w=portrait?180:384, h=Math.round(w*innerHeight/innerWidth)
          const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
          canvas.width=w*cols;canvas.height=h*rows
          const samples=[]
          nav.guide(id);nav.s.paused=true
          for(let j=0;j<count;j++){
            nav.s.progress=Math.min(.999999,j/(count-1))
            draw(0)
            const x=j%cols*w,y=Math.floor(j/cols)*h
            g.drawImage(r.domElement,x,y,w,h)
            samples.push([nav.s.progress,...camera.position.toArray(),camera.fov])
          }
          if(r.getContext().getError())throw Error('WebGL error')
          return {name:tour[id][0],samples,jpeg:canvas.toDataURL('image/jpeg',.93)}
        }""",[i,steps,portrait])
        filename=f'{"vertical" if portrait else "wide"}-{i:02d}'
        (folder/(filename+'.jpg')).write_bytes(b64decode(result.pop('jpeg').split(',')[1]))
        yield filename,result

def main():
    cli=argparse.ArgumentParser()
    cli.add_argument('page',type=Path)
    cli.add_argument('folder',type=Path)
    cli.add_argument('--only',type=int,nargs='+')
    cli.add_argument('--steps',type=int,default=9,choices=range(3,19))
    cli.add_argument('--wide-only',action='store_true')
    args=cli.parse_args()
    args.folder.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome',args=['--enable-webgl','--ignore-gpu-blocklist'])
        page=b.new_page(viewport={'width':960,'height':540},device_scale_factor=1,reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda exc:errors.append(str(exc)))
        page.goto(args.page.resolve().as_uri())
        page.wait_for_function('!!window.campus',timeout=120000)
        page.wait_for_timeout(400)
        count=page.evaluate('campus.tour.length')
        records={}
        for vertical in [False,True] if not args.wide_only else [False]:
            for name,item in capture(page,args.folder,vertical,args.only or range(count),args.steps):
                records[name]=item
                print(name,item['name'],flush=True)
        b.close()
        assert not errors,errors
        (args.folder/'samples.json').write_text(json.dumps(records,ensure_ascii=False,indent=1)+'\n',encoding='utf8')
if __name__=='__main__':
    main()

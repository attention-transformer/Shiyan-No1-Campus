"""Check all six raw cubemap faces before filtering, independently of the main camera."""
from pathlib import Path
import argparse, hashlib, json
from playwright.sync_api import sync_playwright

script = """()=>{
 const {renderer:r,climate,nav,draw}=campus
 const gl=r.getContext(),render=r.render,records=[]
 campus.freeze()
 let sky
 r.render=function(scene,cam){
  const target=r.getRenderTarget()
  if(!target?.isWebGLCubeRenderTarget)return render.call(this,scene,cam)
  const mask=cam.layers.mask,face=r.getActiveCubeFace()
  function frame(layer){
   cam.layers.mask=layer
   const start=r.info.render.calls
   render.call(r,scene,cam)
   const calls=r.info.render.calls-start
   const {width:w,height:h}=target
   const type=gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_TYPE)
   const ArrayType=type===gl.FLOAT?Float32Array:type===gl.HALF_FLOAT?Uint16Array:
    type===gl.UNSIGNED_BYTE?Uint8Array:null
   if(!ArrayType)throw Error('Unsupported read type '+type)
   const data=new ArrayType(w*h*4)
   gl.readPixels(0,0,w,h,gl.RGBA,type,data)
   if(gl.getError())throw Error('Cubemap read failed')
   return {calls,pixels:new Uint8Array(data.buffer)}
  }
  try{
   const a=frame(mask),b=frame(1),c=frame(mask)
   let changed=0,noise=0
   for(let i=0;i<a.pixels.length;i++){
    if(a.pixels[i]!==c.pixels[i])noise++
    else if(a.pixels[i]!==b.pixels[i])changed++
   }
   records.push({sky,face,mask,calls:[a.calls,b.calls,c.calls],size:target.width,
    bytes:a.pixels.length,changed,noise})
  }finally{cam.layers.mask=mask}
 }
 try{
  for(const [season,time,weather] of [['summer','noon','clear'],['winter','night','snow'],
    ['spring','morning','partly'],['autumn','dusk','rain']]){
   sky=season
   nav.home()
   climate.set({season,time,weather})
   draw(0);draw(0)
   nav.visit(2);draw(0)
  }
 }finally{r.render=render}
 return records
}"""

def main():
    cli=argparse.ArgumentParser()
    cli.add_argument('page',type=Path)
    cli.add_argument('report',type=Path)
    cli.add_argument('--channel',default='chrome')
    args=cli.parse_args()
    with sync_playwright() as p:
        b=p.chromium.launch(channel=args.channel,args=['--enable-webgl','--ignore-gpu-blocklist'])
        g=b.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce')
        errors=[]
        g.on('pageerror',lambda e:errors.append(str(e)))
        g.goto(args.page.resolve().as_uri())
        g.wait_for_function('!!window.campus',timeout=120000)
        records=g.evaluate(script)
        data=dict(browser=b.version,errors=errors,records=records,
                  sha256=hashlib.sha256(args.page.read_bytes()).hexdigest())
        b.close()
    args.report.parent.mkdir(exist_ok=True,parents=True)
    args.report.write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n',encoding='utf8')
    changed=[r for r in records if r['changed'] or r['noise']]
    savings=sum(r['calls'][0]<r['calls'][1] for r in records)
    print(len(records),'cubemap faces,',savings,'with savings, differences',changed[:4])
    assert len(records)==len({(r['sky'],r['face']) for r in records})==24
    assert all(r['mask']==4 for r in records)
    assert not errors and not changed and savings>0
if __name__=='__main__':main()

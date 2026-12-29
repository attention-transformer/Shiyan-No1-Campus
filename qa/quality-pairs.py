"""Replay the same camera positions on two HTML builds, including manual quality and DPR.

Use a surface-corrected reference when isolating performance changes. The second
input provides camera poses so improvements to framing do not affect the checks.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse, hashlib, json
from base64 import b64decode

script="""async ([quality,reference,inspect])=>{
 const {nav,camera,climate,renderer:r,draw}=campus
 const level=document.getElementById('quality')
 campus.freeze(true)
 level.value=quality
 level.dispatchEvent(new Event('change',{bubbles:true}))
 if(campus.metrics().quality!==quality)throw Error('quality was not applied')
 const config=[]
 for(const station of [0,2,3,9,28,40,41,42,45,47,51,54,55,57,62,66,67,70,72,74,75]){
   if(!nav.visit(station))throw Error('failed to land at '+station)
   nav.update(0)
   const e=[...camera.position.toArray()],target=camera.position.clone()
   target.set(0,0,-9).applyMatrix4(camera.matrixWorld)
   config.push({station,from:e,to:target.toArray(),fov:camera.fov})
 }
 const poses=reference||config,rows=[],gl=r.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
 const pixels=new Uint8Array(w*h*4)
 async function shot(s,environment){
   nav.view(s.from,s.to,s.fov)
   draw(0);draw(0)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
   if(gl.getError())throw Error('readPixels')
   const key=environment[0]+'-'+s.station
   if(inspect.includes(key)){
    const data=await new Promise((ok,fail)=>{
      const file=new FileReader()
      file.onload=()=>ok(file.result.split(',')[1]);file.onerror=fail
      file.readAsDataURL(new Blob([pixels]))
    })
    await window.retain(key,data)
   }
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',pixels)),n=>n.toString(16).padStart(2,'0')).join('')
   rows.push({key,hash:digest,clock:campus.drawLib.uniforms.clock.value,
     view:camera.matrixWorld.toArray(),projection:camera.projectionMatrix.toArray()})
 }
 for(const scene of [['summer','noon','clear'],['autumn','dusk','rain'],['winter','night','snow'],['spring','morning','partly']]){
    const [season,time,weather]=scene
    climate.set({season,time,weather})
    for(const s of poses)if(season==='summer'||[2,28,41,51,66,75].includes(s.station))await shot(s,scene)
 }
 return {w,h,quality,poses,rows,ratio:r.getPixelRatio()}
}"""

def check(p,channel,source,size,ratio,quality,reference,inspect):
    b=p.chromium.launch(channel=channel,args=['--enable-webgl','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':size[0],'height':size[1]},device_scale_factor=ratio,reduced_motion='reduce')
    errors=[]
    g.on('pageerror',lambda exc:errors.append(str(exc)))
    g.on('console',lambda m:errors.append(m.text[:110]) if m.type=='error' or 'INVALID_' in m.text else None)
    g.goto(source.resolve().as_uri())
    g.wait_for_function('!!window.campus',timeout=120000)
    saved={}
    g.expose_function('retain',lambda key,data:saved.update({key:b64decode(data)}))
    data=g.evaluate(script,[quality,reference,inspect])
    b.close()
    assert not errors,errors
    return data,saved

def compare(x,y,w,h):
 if x==y:return {'pixels':0,'absolute':0,'max':0,'bounds':None}
 n=total=peak=0
 left=w;right=-1;top=h;bottom=-1
 for i in range(0,len(x),4):
  if x[i:i+4]==y[i:i+4]:continue
  diff=[abs(a-b)for a,b in zip(x[i:i+4],y[i:i+4])]
  total+=sum(diff);peak=max(peak,max(diff))
  tx=i//4%w;ty=h-1-i//(4*w)
  n+=1;left=min(left,tx);right=max(right,tx);top=min(top,ty);bottom=max(bottom,ty)
 return dict(pixels=n,absolute=total,max=peak,bounds=[left,top,right,bottom])

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('before',type=Path)
    parser.add_argument('after',type=Path)
    parser.add_argument('out',type=Path)
    parser.add_argument('--channel',default='chrome')
    parser.add_argument('--inspect',action='append',default=['summer-0','summer-2','summer-47','summer-55',
                        'autumn-2','winter-2','winter-51','spring-2'],
                        help='Also compare exact colour values for this frame, e.g. winter-28')
    args=parser.parse_args()
    args.out.parent.mkdir(exist_ok=True,parents=True)
    report=dict(channel=args.channel,inputs=[hashlib.sha256(f.read_bytes()).hexdigest()for f in (args.before,args.after)],tests=[])
    with sync_playwright()as p:
        for w,h,dpr,q in [(390,844,2,'high'),(844,390,2,'eco'),(1280,720,1.75,'high')]:
            new,after=check(p,args.channel,args.after,(w,h),dpr,q,None,args.inspect)
            ref,before=check(p,args.channel,args.before,(w,h),dpr,q,new['poses'],args.inspect)
            assert all(new[k]==ref[k]for k in ['w','h','quality','ratio'])
            changes=[];difference={}
            for a,b in zip(new['rows'],ref['rows'],strict=True):
                assert all(a[k]==b[k]for k in ['key','view','clock','projection']),a['key']
                k=a['key']
                if a['hash']!=b['hash']:
                    changes.append(k)
                    if k in before:
                        assert a['hash']==hashlib.sha256(after[k]).hexdigest()
                        assert b['hash']==hashlib.sha256(before[k]).hexdigest()
                        difference[k]=compare(before[k],after[k],ref['w'],ref['h'])
            print(w,h,q,len(new['rows']),'changed',changes,flush=True)
            report['tests'].append(dict(width=w,height=h,dpr=dpr,reference=ref,current=new,changes=changes,difference=difference))
            args.out.write_text(json.dumps(report,indent=1)+'\n',encoding='utf8',newline='\n')

    missing={k for s in report['tests']for k in s['changes']if k not in s['difference']}
    if missing:
        raise RuntimeError('Check the additional changes using '+' '.join('--inspect '+k for k in sorted(missing)))

if __name__=='__main__':main()

"""The polished statue must not remember which route the presenter used.

Compare actual drawing-buffer bytes. Keep the 3.2.1 failures in a separate
baseline receipt. A daylight refresh is forced once as an independent control.
"""
from pathlib import Path
import argparse, hashlib, json
from playwright.sync_api import sync_playwright

script="""async ()=>{
 const {renderer:r,camera,nav,climate,draw}=campus
 campus.freeze()
 const level=document.getElementById('quality')
 level.value='high';level.dispatchEvent(new Event('change',{bubbles:true}))
 const gl=r.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
 const ref=new Uint32Array(w*h),current=new Uint32Array(w*h)
 const hash=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),n=>n.toString(16).padStart(2,'0')).join('')
 const rows=[]
 let pose
 function destination(i){
  if(!nav.visit(i))throw Error('Unreachable place '+i)
  draw(0);draw(0)
 }
 async function sample(sky,route){
  destination(2)
  const matrix=[...camera.matrixWorld.elements,...camera.projectionMatrix.elements]
  if(!pose)pose=matrix
  if(pose.some((v,i)=>v!==matrix[i])||campus.drawLib.uniforms.clock.value!==0)
   throw Error('Clock or pose differs')
  gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(current.buffer))
  if(gl.getError())throw Error('Drawing buffer')
  if(route==='direct')ref.set(current)
  let changed=0
  for(let i=0;i<ref.length;i++)if(ref[i]!==current[i])changed++
  rows.push({sky,route,changed,digest:await hash(current)})
 }
 for(const [season,time,weather] of [['summer','noon','clear'],['winter','night','snow'],
   ['spring','morning','partly'],['autumn','dusk','rain']]){
  const light={season,time,weather}
  function reset(){
   climate.set({season:season==='summer'?'winter':'summer',time:'morning',weather:'cloudy'})
   destination(2)
   nav.home();draw(0)
   climate.set(light)
  }
  reset();draw(0)
  await sample(season,'direct')
  reset();draw(0);destination(0)
  await sample(season,'gate')
  reset();destination(0)
  await sample(season,'change-at-gate')
  reset()
  await sample(season,'change-at-plaza')
  r.shadowMap.needsUpdate=true
  await sample(season,'force-shadow')
 }
 return {w,h,pose,rows}
}"""

def main():
    cli=argparse.ArgumentParser()
    cli.add_argument('file',type=Path)
    cli.add_argument('out',type=Path)
    cli.add_argument('--channel',default='chrome')
    cli.add_argument('--baseline',action='store_true',help='Record historical differences in the unmodified 3.2.1 release')
    args=cli.parse_args()
    digest=hashlib.sha256(args.file.read_bytes()).hexdigest()
    if args.baseline:
        from reference import expected
        assert digest==expected
    errors=[]
    with sync_playwright() as p:
        b=p.chromium.launch(channel=args.channel,args=['--enable-webgl','--ignore-gpu-blocklist'])
        g=b.new_page(viewport={'width':1280,'height':720},device_scale_factor=1.75,reduced_motion='reduce')
        g.on('pageerror',lambda e:errors.append(str(e)))
        g.goto(args.file.resolve().as_uri())
        g.wait_for_function('!!window.campus',timeout=120000)
        data=g.evaluate(script)
        data.update(sha256=digest,channel=args.channel,browser=b.version,errors=errors)
        b.close()
    args.out.parent.mkdir(exist_ok=True,parents=True)
    args.out.write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n',encoding='utf8',newline='\n')
    differences=[(r['sky'],r['route'],r['changed']) for r in data['rows']if r['changed']]
    print('Plaza',len(data['rows']),'frames, differences',differences)
    assert not errors and len(data['rows'])==20
    assert len({r['digest']for r in data['rows']if r['route']=='direct'})==4
    assert args.baseline or not differences

if __name__=='__main__':
    main()

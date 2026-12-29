"""Compare short adjacent samples in the same browser to complement full one-minute replays.

Each group of four pairs uses a new browser. Both pages are resident. Only
one is visible to the test driver and rendering per sample. Between samples
we freeze both scenes and check that the idle renderer did not submit a frame.
"""
from pathlib import Path
import argparse, hashlib, json
from playwright.sync_api import sync_playwright
from segments import play_segment

options=argparse.ArgumentParser(description=__doc__)
options.add_argument('before',type=Path)
options.add_argument('after',type=Path)
options.add_argument('out',type=Path)
options.add_argument('--channel',default='chrome')
options.add_argument('--seconds',type=int,default=8)
options.add_argument('--groups',type=int,default=2)
args=options.parse_args()
if not __debug__ or args.seconds<6 or args.groups<1:
    options.error('Use assertions, at least six seconds and at least one group')
args.out.parent.mkdir(exist_ok=True,parents=True)
files=[args.before.resolve(),args.after.resolve()]
scenes=['home','slope','pond','statue','garage']
rows=[]
errors=[]
report=dict(inputs=[hashlib.sha256(f.read_bytes()).hexdigest()for f in files],
            channel=args.channel,viewport=[1440,900],seconds=args.seconds,groups=args.groups,rows=rows,errors=errors)
def save():
    args.out.write_text(json.dumps(report,ensure_ascii=False,indent=1)+'\n',encoding='utf8',newline='\n')

def prepare(browser,page_file):
    g=browser.new_page(viewport={'width':1440,'height':900},device_scale_factor=1,reduced_motion='no-preference')
    g.on('pageerror',lambda e:errors.append(str(e)))
    g.goto(page_file.as_uri(),timeout=120000)
    g.wait_for_function('window.campus && document.getElementById("loading").hidden',timeout=120000)
    g.evaluate('campus.freeze(true)')
    return g

def sample(pages,which,name):
    current,idle=pages[which],pages[1-which]
    frame='campus.renderer.info.render.frame'
    current.bring_to_front()
    current.wait_for_function('!document.hidden',timeout=5000)
    parked=idle.evaluate(frame)
    assert isinstance(parked,int)
    current.evaluate('campus.freeze(false)')
    try:
        data=play_segment(current,name,args.seconds)
    finally:
        current.evaluate('campus.freeze(true)')
    data['idleDraws']=idle.evaluate(frame)-parked
    data['buffer']=current.evaluate("""()=>{
        const gl=campus.renderer.getContext()
        if(document.hidden||gl.isContextLost()||gl.getError())throw Error('Inactive or invalid WebGL2 context')
        return [gl.drawingBufferWidth,gl.drawingBufferHeight]
    }""")
    assert not errors,errors[:2]
    assert data['idleDraws']==0 and data['frames']>0,data
    return data

with sync_playwright()as p:
    for batch in range(args.groups):
        b=p.chromium.launch(channel=args.channel,args=['--enable-webgl','--ignore-gpu-blocklist','--no-first-run','--enable-precise-memory-info'])
        report['browser']=b.version
        try:
            order=[0,1]if batch%2==0 else[1,0]
            pages={i:prepare(b,files[i])for i in order}
            for turn in range(4):
                cycle=batch*4+turn
                k=cycle%len(scenes)
                for name in scenes[k:]+scenes[:k]:
                    # At each location alternate the leading version in
                    # an ABBA or BAAB pattern, then reverse it in group two.
                    lead=(batch+scenes.index(name)+int(turn in (1,2)))%2
                    pair=dict(round=cycle+1,scene=name,first=['before','after'][lead])
                    for which in [lead,1-lead]:
                        pair[['before','after'][which]]=sample(pages,which,name)
                    rows.append(pair)
                    save()
                    print(cycle+1,name,pair['first'],pair['before']['fps'],pair['after']['fps'],flush=True)
        finally:
            b.close()
            save()
assert len(rows)==args.groups*4*len(scenes)

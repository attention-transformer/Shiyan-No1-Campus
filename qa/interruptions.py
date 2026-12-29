"""Exercise a full browser freeze and recovery, plus three automatic load cycles."""
from pathlib import Path
from threading import Thread
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import argparse, json, hashlib
from playwright.sync_api import sync_playwright

def examine(g):
    # A foreground tab can ignore a command to freeze. Back/forward
    # cache restoration gives us the browser's real lifecycle events.
    g.evaluate("""()=> {
      window.activity=[]
      for(const type of ['pagehide','visibilitychange','freeze','resume','pageshow'])
        window.addEventListener(type,e=>activity.push({
          type,persisted:e.persisted,hidden:document.hidden,frames:campus.metrics().loop.frames,progress:campus.nav.s.progress
        }),true)
    }""")
    def cycle():
        n=g.evaluate('activity.length')
        current=g.url
        g.goto(current.split('#')[0]+'away')
        g.wait_for_timeout(850)
        g.evaluate('history.back()')
        g.wait_for_url(current,wait_until='commit',timeout=12000)
        g.wait_for_function('!document.hidden')
        g.wait_for_timeout(290)
        assert g.evaluate('!!window.activity'),g.evaluate("JSON.stringify(performance.getEntriesByType('navigation')[0].notRestoredReasons)")
        log=g.evaluate('n=>activity.slice(n)',n)
        print(log,flush=True)
        assert any(x['type']=='pageshow' and x['persisted'] for x in log)
        assert any(x['type']=='visibilitychange' and x['hidden']for x in log)
        freeze=next(x for x in log if x['type']=='freeze')
        resume=next(x for x in log if x['type']=='resume')
        assert freeze['hidden'] and freeze['frames']==resume['frames'],log
        assert freeze['progress']==resume['progress'],log
        return log
    active=cycle()
    g.wait_for_function('campus.nav.s.mode==="tour"&&campus.nav.s.progress>0')
    g.locator('#pause').click()
    assert g.evaluate('campus.nav.s.paused')
    progress=g.evaluate('campus.nav.s.progress')
    paused=cycle()
    assert g.evaluate('campus.nav.s.paused&&campus.nav.s.progress')==progress
    g.evaluate('location.hash="#place=66"')
    g.wait_for_function('campus.nav.s.mode==="walk"')
    g.keyboard.down('w')
    g.wait_for_timeout(210)
    assert g.evaluate("campus.nav.keys.has('KeyW')")
    held=cycle()
    assert g.evaluate("!campus.nav.keys.size&&!document.pointerLockElement")
    g.wait_for_timeout(460)
    def pose():return g.evaluate('[campus.nav.s.x,campus.nav.s.z,campus.nav.s.yaw]')
    a=pose()
    g.wait_for_timeout(400)
    assert pose()==a
    g.keyboard.up('w')
    g.evaluate("""async ()=>{
      for(let i=0;i<20;i++){
        const btn=document.querySelector('#weather'),dlg=document.querySelector('#climate')
        btn.click();if(!dlg.open)throw Error('did not open')
        dlg.querySelector('[data-close]').click();if(dlg.open)throw Error('did not close')
        await new Promise(requestAnimationFrame)
      }
    }""")
    g.wait_for_function("document.querySelector('#weather').getAttribute('aria-expanded')==='false'")
    assert g.evaluate("document.activeElement.id==='weather'&&!document.querySelector('dialog[open]')")
    g.evaluate("campus.visit(66);document.querySelector('#world').focus()")
    return dict(active=active,paused=paused,held=held,dialogs=20)

def repeat_load(g):
    # Artificial stalls in the main event loop only. No resolution or
    # rendering settings are substituted by this test.
    steps=[]
    for i in range(3):
        if i:g.wait_for_timeout(6450)
        sample=g.evaluate("""async ()=>{
          const start=performance.now(),r=[]
          let stop=0
          await new Promise(resolve=>{
           function step(){
            const t=performance.now()
            const {dpr,factor,drops,recoveries,quality}=campus.metrics()
            if(!r.length||r.at(-1).factor!==factor){
             r.push({ms:Math.round(t-start),factor,dpr,drops,recoveries,quality})
             if(factor<1)stop=t
             if(r.length>=3)return resolve()
            }
            if(t-start>26000)return resolve()
            if(!stop){const until=t+66;while(performance.now()<until){}}
            requestAnimationFrame(step)
           }
           requestAnimationFrame(step)
          })
          return r
        }""")
        print('cycle',i+1,sample,flush=True)
        assert [s['factor'] for s in sample]==[1,.74,1]
        assert sample[0]['dpr']==sample[2]['dpr']>sample[1]['dpr']
        assert sample[-1]['drops']==sample[-1]['recoveries']
        steps.append(sample)
    return steps

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('file',type=Path)
    parser.add_argument('out',type=Path)
    parser.add_argument('--channel',default='chrome')
    args=parser.parse_args()
    errors=[]
    page=args.file.read_bytes()
    class Viewer(BaseHTTPRequestHandler):
        def do_GET(self):
            body=page if self.path=='/' else b'<!doctype html><title>Paused</title>'
            self.send_response(200)
            self.send_header('Content-Type','text/html;charset=utf-8')
            self.send_header('Content-Length',str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        def log_message(self,*args):pass
    with ThreadingHTTPServer(('127.0.0.1',0),Viewer)as host,sync_playwright()as p:
        Thread(target=host.serve_forever,daemon=True).start()
        b=p.chromium.launch(channel=args.channel,args=['--enable-webgl','--ignore-gpu-blocklist'],
            ignore_default_args=['--disable-back-forward-cache'])
        g=b.new_page(viewport=dict(width=1366,height=768),reduced_motion='no-preference')
        g.on('pageerror',lambda m:errors.append(str(m)))
        g.on('console',lambda m:errors.append(m.text[:150]) if m.type=='error' or 'INVALID_' in m.text else None)
        g.goto('http://127.0.0.1:'+str(host.server_port)+'/#walk=9')
        g.wait_for_function('!!window.campus',timeout=120000)
        g.wait_for_timeout(740)
        result=examine(g)
        result.update(channel=args.channel,browser=b.version,sha256=hashlib.sha256(args.file.read_bytes()).hexdigest(),
          cycles=repeat_load(g),errors=errors)
        assert not errors and not g.evaluate('campus.renderer.getContext().getError()')
        b.close();host.shutdown()
    args.out.parent.mkdir(exist_ok=True,parents=True)
    args.out.write_text(json.dumps(result,indent=1)+'\n',encoding='utf8',newline='\n')

if __name__=='__main__':main()

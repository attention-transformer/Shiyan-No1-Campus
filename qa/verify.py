"""Exercise the actual release, offline and on loopback. Nothing is published."""
from pathlib import Path
from threading import Thread
from http.server import ThreadingHTTPServer
import hashlib, json, os, subprocess, sys, time
from version import game_file, version

root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root))
from serve import Viewer

log=root/'qa/review'/('check-'+version)
log.mkdir(parents=True,exist_ok=True)
env=os.environ.copy()
for name in ('CAMPUS_DIST','CAMPUS_URL','SY_VERSION','CHECK_URL','RECEIPT'):
    env.pop(name,None)
runs={}
def run(name,*cmd,**extra):
    print('>>>',name,flush=True)
    start=time.monotonic()
    subprocess.run(cmd,check=True,cwd=root,env={**env,**extra})
    runs[name]=round(time.monotonic()-start,2)
    print('OK',name,runs[name],'s',flush=True)
def check(name,script,*args,**extra):
    run(name,sys.executable,'-X','utf8','qa/'+script+'.py',*args,**extra)
def read(path):
    return json.loads(path.read_text(encoding='utf8'))
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

class PublishedViewer(Viewer):
    companion=root/'dist/pages/compare/index.html'

def check_pair(viewer,streamed=False):
    with ThreadingHTTPServer(('127.0.0.1',0),viewer) as server:
        thread=Thread(target=server.serve_forever,daemon=True)
        thread.start()
        try:
            url='http://127.0.0.1:'+str(server.server_port)+'/'
            if streamed:
                check('compare-stream','compare-check',CHECK_URL=url+'compare/',RECEIPT='compare-stream')
            else:
                check('share','experience',log/'share','--url',url,'--only','share')
                check('compare-loopback','compare-check',CHECK_URL=url+'compare/')
        finally:
            server.shutdown()
            thread.join()

def verify():
    if not __debug__:
        raise RuntimeError('请关闭 Python 的 -O 优化，让断言生效')
    run('unit','node','--test')
    run('build','node','build.mjs')
    check('compare-build','compare')
    check('pages-build','compare','--pages')
    game=root/'dist'/game_file
    companion=game.with_name('十堰一中·逐项对照.html')
    pages=root/'dist/pages/compare/index.html'
    original=[digest(p) for p in (game,companion,pages)]
    check('geometry-climate','release')
    check('garden','garden-flat')
    check('paths','trails')
    assert len(read(root/'qa/trails.json'))==30 and not any(r['issues'] for r in read(root/'qa/trails.json'))
    check('offline-photos','verify_saved')
    check('hit-test','hud-check',game,log/'hits.json')
    check('landscape-culling','visibility',game,log/'visibility.json')
    check('portrait-culling','visibility',game,log/'visibility-portrait.json','--portrait')
    check('sun-culling','visibility',game,log/'visibility-sun.json','--sun','--steps','1')
    check('tour-frames','shots',game,log/'shots')
    check('hud','interface','desktop','mobile','edge','edgemobile')
    for channel in ['chrome','msedge']:
        check(channel+'-plaza','plaza',game,log/channel/'plaza.json','--channel',channel)
        check(channel+'-reflections','probe',game,log/channel/'probe.json','--channel',channel)
        check(channel+'-mouse','firstperson',*(['edge'] if channel=='msedge' else []))
        check(channel+'-states','experience',log/channel,'--channel',channel)
    check('compare-files','compare-check')
    check_pair(Viewer)
    check_pair(PublishedViewer,streamed=True)
    for i,name in enumerate(('local','web','stream')):
        report=read(root/'qa/review'/('compare-'+name+'.json'))
        assert report['sha256']==original[2 if i==2 else 1] and report['game']==original[0]
    assert original==[digest(p) for p in (game,companion,pages)]
    receipt={'version':version,'sha256':original[0],'offlineGallery':original[1],
             'pagesGallery':original[2],'passedSeconds':runs}
    (log/'receipt.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n',encoding='utf8',newline='\n')
    print('PASS',version,original[0],flush=True)

if __name__=='__main__':
    verify()

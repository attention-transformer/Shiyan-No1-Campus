from version import game_file
from pathlib import Path
from playwright.sync_api import sync_playwright
import time,sys,os,json,base64
root=Path(__file__).resolve().parents[1]
target=os.getenv('CAMPUS_URL') or (root/'dist'/os.environ['SY_VERSION'] if os.getenv('SY_VERSION') else root/'dist'/game_file).as_uri()
out=root/'qa'
(out/'review').mkdir(exist_ok=True)
def start(p,width=1440,height=900,mobile=False,channel='chrome',factor=1):
    browser=p.chromium.launch(channel=channel,headless=True,args=["--enable-webgl","--ignore-gpu-blocklist","--enable-unsafe-swiftshader","--disable-background-timer-throttling","--no-first-run"])
    page=browser.new_page(viewport=dict(width=width,height=height),is_mobile=mobile,has_touch=mobile,device_scale_factor=factor,accept_downloads=True)
    page.on("console",lambda m:print('console:',m.type,m.text[:2100],flush=True) if m.type not in ['debug','log'] else None)
    page.on("pageerror",lambda e:print('ERROR:',e,flush=True))
    page.goto(target,wait_until='load')
    page.wait_for_function("window.campus || document.querySelector('progress').hidden",timeout=85000)
    if not page.evaluate("!!window.campus"):raise ValueError(page.locator('#loading').inner_text())
    print(page.evaluate("""()=>{const gl=campus.renderer.getContext();return [gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),campus.metrics(),campus.scene.children.length]}"""),flush=True)
    return browser,page
def shot(pg,name,js=None,ui=False):
    if ui:
        if js:pg.evaluate("()=>{"+js+"}")
        pg.screenshot(path=out/(name+'.png'),timeout=60000)
    else:
        data=pg.evaluate("""()=>{"""+(js or '')+""";campus.draw(0);return document.getElementById("world").toDataURL('image/png').split(',')[1]}""")
        (out/(name+'.png')).write_bytes(base64.b64decode(data))
    print(name,flush=True)
if __name__=='__main__':
    with sync_playwright() as p:
        b,pg=start(p)
        shot(pg,'opening',ui=True)
        print(pg.evaluate('campus.metrics()'),flush=True)
        pg.evaluate('campus.freeze(true)')
        for i in [0,5,16,19,20,21,24,2,14,12,3,27,13,26,6,8,22,10]:
            shot(pg,'site'+str(i),'campus.visit('+str(i)+');')
        b.close()

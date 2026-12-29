"""Check real HUD hit targets. Optional --css mode uses static markup for fast layout iteration only."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json
from version import game_file
root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1]) if len(sys.argv)>1 else root/'dist'/game_file
out=Path(sys.argv[2]) if len(sys.argv)>2 else root/'qa/review/hits.json'
prototype='--css' in sys.argv
baseline='--baseline' in sys.argv
pressure=[(640,480),(640,360),(568,320),(659,390),(660,480),(661,480),(720,480),
          (800,450),(820,480),(821,480),(1024,480),(1024,520),(1024,521)]
extra=[(320,568),(320,640),(375,667),(390,844),(428,926),(480,320),(360,480),
       (544,320),(545,320),(568,376),(600,768),(660,521),(710,520),(740,360),
       (770,570),(771,521),(780,695),(820,685),(844,390),(912,623),(954,710),(955,535),
       (1024,768),(1180,820),(1366,768),(1440,900),(1920,1080),(2560,1080)]
probe="""()=>{
 const result={center:[],edges:[],outside:[],overlap:[],clip:[]},named=b=>b?.id||b?.dataset?.mode||b?.dataset?.start||b?.nodeName
 const controls=[...document.querySelectorAll('#ui button,#guideTitle,#pad')].filter(b=>!b.disabled&&b.clientWidth&&getComputedStyle(b).visibility==='visible'&&!b.closest('[hidden]'))
 const guide=document.getElementById('guideTitle')
 if(!document.getElementById('journey').hidden && guide.clientWidth<94)result.clip.push('route picker < 94px')
 const rects=controls.map(b=>b.getBoundingClientRect())
 for(const [i,b] of controls.entries()){
   const a=rects[i],name=named(b)
   if(b.scrollWidth>b.clientWidth+2&&b.id!=='guideTitle'&&b.id!=='compass')result.clip.push(name)
   if(a.left<-.2||a.right>innerWidth+.2||a.top<-.2||a.bottom>innerHeight+.2)result.outside.push(name)
   for(const [x,y] of [[.5,.5],[.25,.25],[.75,.25],[.25,.75],[.75,.75]]){
    const hit=document.elementFromPoint(a.left+a.width*x,a.top+a.height*y)
    if(!hit||!b.contains(hit))result[x===.5?'center':'edges'].push([name,named(hit?.closest('button,#pad')||hit)])
   }
   for(let j=0;j<i;j++){
    const c=rects[j]
    if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>1&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>1)result.overlap.push([name,named(controls[j])])
   }
 }
 return result
}"""
change_mode="""m=>{
 const $=id=>document.getElementById(id)
 if(window.campus){
  const {nav}=campus
  nav.home()
  if(m==='walk'||m==='fly'){nav.visit(75);if(m==='fly')nav.mode(m)}
  if(m==='tour')nav.guide(0)
  campus.ui.update()
  // Exercise the back button even if the walker has no saved steps yet.
  $('undo').hidden=m!=='walk'
 }else{
  $('ui').dataset.mode=m
  for(const [id,active] of Object.entries({undo:'walk',shortcuts:'orbit',journey:'tour',touchMotion:'walk',lift:'fly',pad:'walkfly',engage:'walk'}))$(id).hidden=!active.includes(m)
 }
}"""
result=[]
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--ignore-gpu-blocklist','--enable-webgl'])
 for coarse in (False,True):
  g=b.new_page(viewport=dict(width=640,height=480),is_mobile=coarse,has_touch=coarse,reduced_motion='reduce')
  if prototype:
   html=source.read_text('utf8').split('<script>')[0].replace('<div id="ui" hidden>','<div id="ui">').replace('<div id="loading"','<div hidden id="loading"')
   g.set_content(html+'</body></html>')
   g.evaluate("""()=>{for(const i of document.querySelectorAll('i[data-icon]'))i.innerHTML='<svg></svg>'
    document.getElementById('weatherLabel').innerHTML='<span>夏天</span><span>15:38</span><span>晴天</span>'
    document.getElementById('guideTitle').innerHTML='<option>从乒乓球馆侧道下楼去智苑</option>'
   }""")
  else:
   g.goto(source.resolve().as_uri()+'#place=75')
   g.wait_for_function('!!window.campus',timeout=120000)
   g.evaluate("campus.freeze();campus.climate.set({minute:938});campus.ui.refresh()")
  g.add_style_tag(content='*{transition:none!important;animation:none!important}')
  for w,h in pressure+extra:
   g.set_viewport_size(dict(width=w,height=h))
   for mode in ['walk','fly','tour','orbit']:
    g.evaluate(change_mode,mode)
    row=g.evaluate(probe)
    row.update(width=w,height=h,touch=coarse,mode=mode,pressure=(w,h) in pressure and mode in ('walk','fly'))
    result.append(row)
  g.close()
 b.close()
out.parent.mkdir(exist_ok=True,parents=True)
out.write_text(json.dumps(result,ensure_ascii=False,indent=1),encoding='utf8',newline='\n')
for subset in ([r for r in result if r['pressure']],result):
 print(len(subset),{k:sum(bool(r[k]) for r in subset)for k in ['center','edges','outside','overlap','clip']})
bad=[r for r in result if r['center'] or r['edges'] or r['outside'] or r['overlap'] or r['clip']]
for r in bad[:10]:print({k:v for k,v in r.items() if v})
if not baseline:assert not bad,len(bad)

from harness import *
import argparse,math
parser=argparse.ArgumentParser()
parser.add_argument("points",nargs="*",default=['41','pond','edge','front','upper','grove','back','poolrise'])
parser.add_argument('-w','--width',type=int,default=1184)
parser.add_argument('-r','--height',type=int,default=666)
parser.add_argument('-s','--season',default='summer')
parser.add_argument('-m','--moment',default='noon')
parser.add_argument('-c','--weather',default='clear')
parser.add_argument('-q','--quality',default='auto')
parser.add_argument('-i','--ui',action='store_true')
parser.add_argument('-p','--prefix',default='')
parser.add_argument('--mobile',action='store_true')
parser.add_argument('--cover',action='store_true')
parser.add_argument('--start',default='')
args=parser.parse_args()
A=lambda x,y,z:[x,y,z]
P=lambda u,h,v:[-244+v,10.4+h,-31-u]
poses={
 "main":'campus.nav.home()',
 "pond":[P(5.97,1.705,10.78),P(6.42,2.1,-4.674),26.854],
 "edge":[P(2.132,2.04,1.02),P(1.81,1.019,-3.616),42],
 "front":[P(-6.23,1.687,17.71),P(3.27,2.429,-3.231),25.46],
 "steps":[P(-3.05,1.633,20.45),P(4.36,2.285,-2.351),24.84],
 "stairsL":[P(-8.37,1.66,26.16),P(4.92,2.824,-3.267),19.45],
 "stairsM":[P(-5.564,1.66,23.77),P(4.634,2.657,-3.412),23.32],
 "stairsR":[P(-.953,1.66,26.15),P(4.76,2.491,-2.416),21.72],
 "stairsFar":[P(-11.82,1.66,29.565),P(3.886,2.59,-3.274),18.26],
 "stairsIn":[P(-9.46,1.66,18.976),P(2.928,2.442,-1.624),31.298],
 "landing":[P(-2.117,2.038,7.531),P(3.77,1.956,-4.66),51.71],
 "landing2":[P(.346,2.038,5.613),P(3.71,2.12,-4.443),50.11],
 "doorstep":[P(6.283,1.66,15.451),P(4.422,1.77,-4.562),41.723],
 "d63":[P(-1.905,1.676,19.345),P(4.801,2.378,-3.025),25.191],
 "d63fit":[P(-8.2747,1.738,28.555),P(2.985,3.195,-6.707),19.652],
 "m2614fit":[P(11.616,1.729,11.775),P(2.361,1.263,-7.53),31.07],
 "fountain":[P(-1.285,2.038,7.991),P(-3.688,1.184,-4.881),25.641],
 "froml":[P(-3.491,2.038,9.761),P(.872,2.37,-7.374),35.747],
 "fromr":[P(7.992,2.038,3.616),P(.522,2.64,-6.343),46.32],
 "fishview":[P(4.454,2.038,5.404),P(.89,2.446,-6.726),49.37],
 "letter":[P(.747,2.038,3.981),P(-3.19,1.365,-4.471),37.033],
 "lateral":[P(-2.921,2.043,7.587),P(3.261,2.382,-4.539),40.51],
 "drop":[P(2.336,2.044,4.459),P(4.47,1.97,-4.769),57.11],
 "upper":[P(7.55,23.97,26.62),P(.544,1.78,-3.71),42],
 "grove":[P(-12.124,2.039,13.19),P(-3.46,1.58,-1.51),49.77],
 "back":[P(4.18,2.02,2.25),P(5.462,1.68,17.59),53],
 "poolrise":[P(3.02,8.069,-21.91),P(5.04,1.8,-1.307),46],
 "cross":[P(-3.01,2.038,7.976),P(14.846,1.991,-5.915),46],
 "athletic":[P(10.269,2.01,1.814),P(16.61,1.991,-2.72),55],
 "downhill":[[9.61,.88,63],[10.47,-2.869,103],52],
 "uphill":[[9.78,-6.08,119.1],[9.442,-2.13,82],56],
 "branch":[[15.61,-9.2,160.2],[10.213,-6.43,119.612],58],
 "road":[[12,-.21,72],[12.14,1.78,46.8],52],
 "meeting":[[2.257,1.727,55.85],[-39,2.298,55.718],42.5],
 "rock":[[-19.37,1.698,55.785],[-35.036,1.796,51.338],43.361],
 "boards":[[-37.681,1.965,57.163],[-58.674,2.951,56.186],46.227],
 "rise":[[8.457,-1.332,79.648],[4.54,1.71,56.403],49.456],
 "corner":[[25.43,23.73,4.64],[-2.21,.187,57.68],53],
 "base":[[45.774,1.628,45.84],[-.212,2.084,56.011],46.65],
 "reverse":[[9.794,1.685,55.99],[9.363,-3.761,88.14],52.15],
 "gymcross":[[17.838,-9.951,173.117],[9.336,-7.55,134.29],45.43],
 "wall":[[11.992,-7.961,139.019],[5.52,-6.584,116.83],54.71],
 "crossing":[[16.278,-8.734,158.116],[10.23,-6.797,119.19],57.16],
 "crest":[[9.92,.06,68.149],[-15.284,2.419,53.21],58],
}
extra_views=out/'views.json'
if extra_views.is_file():
    poses.update(json.loads(extra_views.read_text(encoding='utf-8')))
def capture(pg,name):
    what=poses.get(name)
    get='campus.visit('+name+');' if name.isdigit() else (what+';' if isinstance(what,str) else 'campus.view(...'+json.dumps(what)+');') if what else name+';'
    kind=out/'review'/(args.prefix+name+'.jpg')
    if args.ui:
        pg.evaluate("()=>{"+get+"campus.draw(0);campus.ui.update()}")
        pg.wait_for_timeout(230)
        pg.screenshot(path=kind,quality=94,timeout=40000)
    else:
        data=pg.evaluate("()=>{"+get+"campus.draw(0);return document.getElementById('world').toDataURL('image/jpeg',.935).split(',')[1]}")
        kind.write_bytes(base64.b64decode(data))
    print(kind.name,pg.evaluate("[campus.metrics().calls,campus.metrics().triangles]"),flush=True)
with sync_playwright() as p:
    browser,pg=start(p,args.width,args.height,args.mobile)
    pg.set_default_timeout(95000)
    pg.evaluate("campus.freeze(true)")
    report=pg.evaluate("""()=>{
     const {site,stops,nav}=campus
     const inRoad=site.trees.filter(([x,z])=>site.onRoad(x,z,-.21,true)).map(a=>a.map(v=>+v.toFixed(2)))
     const detours=stops.flatMap(p=>{
       const {x,z}=p,pt=site.safePoint(x,z)
       return !pt||Math.hypot(x-pt[0],z-pt[1])>.01?[[p.name,x,z,pt]]:[]
     })
     const paths=nav.trails||campus.trails||[]
     const routes=paths.map(p=>{const fails=p.check();return [p.name,fails.length,fails.slice(0,1),fails.slice(-1)]})
     return {detours,inRoad,routes}
    }""")
    (out/'review'/(args.prefix+'observations.json')).write_text(json.dumps(report,ensure_ascii=False,indent=1),encoding='utf8')
    if args.quality!='auto':
        pg.evaluate("v=>{document.getElementById('quality').value=v;campus.resize()}",args.quality)
    pg.evaluate("c=>campus.set(c)",dict(season=args.season,time=args.moment,weather=args.weather))
    if args.start:pg.evaluate(args.start)
    for point in args.points:
        capture(pg,point)
    if args.cover:
        pg.evaluate('campus.nav.home()')
        data=pg.evaluate("""()=>{campus.draw(0);return document.getElementById('world').toDataURL('image/webp',.836).split(',')[1]}""")
        (root/'assets'/'overview.webp').write_bytes(base64.b64decode(data))
    browser.close()

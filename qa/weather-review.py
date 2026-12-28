from harness import *
with sync_playwright() as runner:
 b,pg=start(runner,1080,630)
 pg.evaluate("campus.freeze()")
 pg.set_default_timeout(65000)
 name=sys.argv[1] if len(sys.argv)>1 else 'climate'
 for key,season,t,w,points in [
 ('spring','spring','morning','clear',[13,41,10,46,2]),
 ('dawn','summer','dawn','clear',[0,13,41,17,21]),
 ('fall','autumn','afternoon','clear',[0,13,41,42,48,47,'home']),
 ('sunset','autumn','dusk','clear',[0,13,41,25,17,29,'home']),
 ('night','summer','night','clear',[0,13,41,47,5,29,'home']),
 ('snow','winter','afternoon','snow',[0,13,41,45,16,8]),
 ('rain','summer','morning','rain',[2,13,41,46,47,16]),
 ('over','winter','noon','cloudy',[13,41,42]),
 ('clouds','summer','noon','partly',[13,41,'home']),
 ('mist','spring','morning','fog',[13,41,'home'])]:
  if w not in pg.evaluate("Object.keys(campus.choices.weather)"):continue
  pg.evaluate('s=>{campus.set(s);campus.tick(.056)}',dict(season=season,time=t,weather=w))
  for i in points:
    data=pg.evaluate("""n=>{if(n==='home')campus.nav.home();else campus.nav.visit(n);campus.draw(0);return document.getElementById('world').toDataURL('image/jpeg',.939).split(',')[1]}""",i)
    (out/'review'/f'{name}-{key}-{i}.jpg').write_bytes(base64.b64decode(data))
  print(key,'done',pg.evaluate("campus.renderer.getContext().getError()"),flush=True)
 b.close()

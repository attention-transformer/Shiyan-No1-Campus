"""Contact sheets are generated from the production build in an actual browser."""
from harness import *
with sync_playwright() as runner:
 b,pg=start(runner,864,486)
 pg.evaluate("campus.freeze(true)")
 pg.set_default_timeout(80000)
 seqs={3:[0,12,19,23,26,31,35,38,42,46,50,55,60,65,70,75,80,85,88,90,93,96,99,100],7:[3,6,9,13,16,19,21,24,27,30,34,38,42,45,49,52,56,59,65,71,80,90,95,99],15:[0,11,18,22,28,33,39,46,52,57,62,68,74,80,92,100],9:[5,14,19,24,28,35,43,49,57,62,73,84]}
 for idx,marks in seqs.items():
   pg.evaluate("i=>campus.nav.follow(i)",idx)
   for mark in marks:
    data=pg.evaluate("""n=>{const s=campus.nav.s;s.progress=n/100;campus.draw(0);return document.getElementById('world').toDataURL('image/jpeg',.90).split(',')[1]}""",mark)
    (out/'review'/f'walk-{idx}-{mark}.jpg').write_bytes(base64.b64decode(data))
   print(idx, marks, pg.evaluate('campus.renderer.getContext().getError()'),flush=True)
 b.close()

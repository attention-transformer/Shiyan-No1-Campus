"""Update in-scene display prints with UI-free views of this model."""
from harness import *
with sync_playwright() as v:
    browser,p=start(v,1536,864)
    p.evaluate("""() => {
      campus.freeze(true)
      document.querySelector('#quality').value='high'
      campus.resize()
      campus.set({season:'summer',time:'noon',weather:'clear'})
    }""")
    for key in [3,6,10,15,17,20,21,25,26,28,41,43,44,'main']:
        frame=p.evaluate("""key=>{
          if(key==='main')campus.nav.home()
          else campus.nav.visit(key)
          campus.draw(0)
          const world=document.querySelector('#world'),img=document.createElement('canvas')
          img.width=508;img.height=294
          const ctx=img.getContext('2d')
          ctx.imageSmoothingQuality='high'
          const width=world.height*508/294
          ctx.drawImage(world,(world.width-width)/2,0,width,world.height,0,0,img.width,img.height)
          return [img.toDataURL('image/jpeg',.845).split(',')[1],key==='main'?world.toDataURL('image/webp',.846).split(',')[1]:null]
        }""",key)
        data=base64.b64decode(frame[0])
        assert len(data)>8000
        (root/'assets'/'prints'/(str(key)+'.jpg')).write_bytes(data)
        if frame[1]:(root/'assets'/'overview.webp').write_bytes(base64.b64decode(frame[1]))
    print('PASS prints')
    browser.close()


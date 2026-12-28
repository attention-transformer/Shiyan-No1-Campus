from harness import *
with sync_playwright() as p:
 b,pg=start(p,int(os.environ.get('CW',790)),int(os.environ.get('CH',480)))
 pg.evaluate("""()=>{const a=campus;a.freeze();a.nav.follow(3);a.nav.s.progress=.41
 for(let i=0;i<16;i++)a.draw(0)}""")
 stat=pg.evaluate("""()=>{
 const {renderer,scene,camera,nav}=campus
 const gl=renderer.getContext(),{width:w,height:h}=renderer.domElement
 const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});ctx.canvas.width=w;ctx.canvas.height=h
 const out={}
 function pic(draw,viaCanvas){
   draw()
   if(viaCanvas){ctx.drawImage(renderer.domElement,0,0);return ctx.getImageData(0,0,w,h).data}
   const p=new Uint8Array(w*h*4)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,p);return p
 }
 function compare(draw,viaCanvas,save){
    const x=pic(draw,viaCanvas)
    const row=[]
    for(let i=0;i<6;i++){
     const y=pic(draw,viaCanvas)
     const d=ctx.createImageData(w,h)
     let total=0,peak=0
     for(let j=0;j<w*h;j++){
      let v=0
      for(let k=0;k<3;k++)v=Math.max(v,Math.abs(x[j*4+k]-y[j*4+k]))
      if(v>3)total++
      peak=Math.max(v,peak)
      if(save&&i===1){
        let dest=viaCanvas?j:(h-1-~~(j/w))*w+j%w
        d.data.set([v*9,x[j*4+1]*.32,v*2,255],dest*4)
      }
     }
     if(i===1&&save){ctx.putImageData(d,0,0);window.diffImg=ctx.canvas.toDataURL().split(',')[1]}
     row.push([total,peak])
    }
    return row
 }
 out.direct=compare(()=>renderer.render(scene,camera),false,false)
 out.app=compare(()=>campus.draw(0),false,true)
 out.canvas=compare(()=>campus.draw(0),true,false)
 for(const [tag,pat] of [['far',/周边林地/],['trees',/庭院树冠|山林|林荫道细枝/],['ground',/主地形/],['clouds',/云层/],['water',/水|池/],['all',/.*/]]){
   const nodes=scene.children.filter(o=>o.isMesh&&o.visible&&pat.test(o.name))
   for(let n of nodes)n.visible=false
   out[tag]=compare(()=>renderer.render(scene,camera),false,false)
   for(let n of nodes)n.visible=true
 }
 return out
 }""")
 print(stat)
 (out/'stability.png').write_bytes(base64.b64decode(pg.evaluate('diffImg')))
 shot(pg,'still')
 b.close()

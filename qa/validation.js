async ({combos,views,checkFrames})=>{
 const a=campus,{renderer,nav,site,camera,choices,climate,stops,tour}=a
 a.freeze()
 const gl=renderer.getContext(),errors=[],results={}
 const canvas=document.createElement('canvas')
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 const sample=(w=64,h=40)=>{
  if(canvas.width!==w){canvas.width=w;canvas.height=h}
  let d
  if(w===renderer.domElement.width&&h===renderer.domElement.height){
   d=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d)
  }else{
   ctx.globalCompositeOperation='copy'
   ctx.drawImage(renderer.domElement,0,0,w,h)
   d=ctx.getImageData(0,0,w,h).data
  }
  const e=gl.getError()
  if(e)errors.push('WebGL '+e)
  return d
 }
 const metrics=()=>{
  const v=sample()
  let lum=0,sq=0,max=0
  for(let i=0;i<v.length;i+=4){
   let g=(v[i]*.213+v[i+1]*.715+v[i+2]*.072)
   lum+=g;sq+=g*g;max=Math.max(g,max)
  }
  lum/=v.length/4;sq/=v.length/4
  const sd=Math.sqrt(Math.max(0,sq-lum*lum))
  return {mean:+lum.toFixed(1),sd:+sd.toFixed(1),peak:Math.round(max)}
 }
 const diff=(x,y)=>{
  let k=0,m=0,n=0,tot=0
  for(let i=0;i<x.length;i+=4){
   let d=Math.max(Math.abs(x[i]-y[i]),Math.abs(x[i+1]-y[i+1]),Math.abs(x[i+2]-y[i+2]))
   if(d>0)k++
   if(d>27)n++
   m=Math.max(m,d);tot+=d
  }
  return {changed:k,max:m,over27:n,ratio:+(400*n/x.length).toFixed(5),avg:+(4*tot/x.length).toFixed(5)}
 }
 function checkPose(label){
  const p=camera.position
  if(!p.toArray().every(Number.isFinite)||!camera.projectionMatrix.elements.every(Number.isFinite))errors.push(label+' invalid')
  const pix=metrics()
  if(pix.sd<2||pix.peak<12)errors.push(label+' low contrast '+JSON.stringify(pix))
  return pix
 }
 const next=()=>new Promise(res=>requestAnimationFrame(res))
 if(combos){
  const climates=[],minutes=[]
  nav.home()
  for(const season of Object.keys(choices.season))for(const time of Object.keys(choices.time))for(const weather of Object.keys(choices.weather)){
    const opt={season,time,weather}
    a.set(opt)
    const label=season+'_'+time+'_'+weather
    if(!Object.keys(opt).every(k=>climate.state[k]===opt[k])||climate.state.manual)errors.push('state '+label)
    climates.push([label,climate.state.minute,checkPose(label)])
    await next()
  }
  for(const minute of [0,1,296,333,435,672,760,1094,1136,1158,1439]){
   a.set({minute,weather:'clear'})
   if(!climate.state.manual||minute!==climate.state.minute)errors.push('minute '+minute)
   minutes.push([minute,checkPose('minute '+minute)])
  }
  results.climates=climates;results.minutes=minutes
 }
 a.set({time:'noon',season:'summer',weather:'clear'})
 if(views){
  results.stops=[];results.tour=[]
  for(let i=0;i<stops.length;i++){
    a.visit(i)
    const {x,y,z}=nav.s
    let offset=Math.hypot(stops[i].x-x,stops[i].z-z)
    if(!site.walkable(x,z)||Math.abs(y-site.levelAt(x,z)-1.66)>.01||offset>.035)errors.push(stops[i].name+' moved '+offset)
    results.stops.push([stops[i].name,checkPose('stop '+i)])
    await next()
  }
  for(let i=0;i<tour.length;i++){
    nav.guide(i)
    for(let phase of [0,.5,.995]){
     nav.s.progress=phase;a.tick(0)
     results.tour.push([tour[i][0],phase,checkPose('guide '+i)])
    }
    await next()
  }
 }
 if(checkFrames){
   const frames=[],w=renderer.domElement.width,h=renderer.domElement.height
   const samples=[[1,.4],[2,.49],[3,.2],[3,.41],[3,.467],[3,.52],[3,.62],[3,.95],[4,.27],[4,.51],[4,.82],[5,.22],[5,.49],[5,.68],[6,.6],[7,.53],[9,.13],[9,.71],[15,.121],[15,.469],[15,.745],[15,.922]]
   for(let [j,p] of samples){
    nav.follow(j)
    const trail=nav.trails[j]
    nav.s.progress=p
    for(let t=0;t<3;t++)a.draw(0)
    const v=sample(w,h)
    a.draw(0);a.draw(0)
    const still=diff(v,sample(w,h))
    nav.s.progress=p+.0005/trail.length
    a.draw(0)
    let moving=diff(v,sample(w,h))
    if(!isFinite(camera.position.y)||still.over27>0||moving.ratio>3)errors.push(trail.name+' @'+p+' instability '+JSON.stringify({still,moving}))
    frames.push({path:trail.name,progress:p,still,moving})
    await next()
   }
   results.frames=frames;results.screen=[w,h]
 }
 return {errors,...results}
}

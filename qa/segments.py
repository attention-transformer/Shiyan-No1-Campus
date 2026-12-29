"""One motion script and the same frame statistics for both replay schedules."""
import math,statistics

def quantile(values,f):
    return round(sorted(values)[math.ceil(f*len(values))-1],3)
def timing(dt):
    return dict(frames=len(dt),elapsed=round(sum(dt),1),fps=round(1000*len(dt)/sum(dt),2),
                p50=quantile(dt,.5),p95=quantile(dt,.95),p99=quantile(dt,.99),peak=round(max(dt),2),
                over50=sum(x>50 for x in dt),over100=sum(x>100 for x in dt),over240=sum(x>240 for x in dt))

run_segment="""async ([kind,ms])=>{
 const {nav,climate,ui,renderer}=campus, clock=document.getElementById('clock')
 climate.set({season:'summer',time:'noon',weather:'clear'})
 nav.home()
 if(kind==='slope')nav.follow(9)
 if(kind==='pond')nav.visit(66)
 if(kind==='garage')nav.visit(75)
 if(kind==='statue')nav.guide(0)
 ui.update()
 await new Promise(done=>setTimeout(done,1300))
 let first=0,last=0,slot=0,dt=[],calls=[],factors=[],heap=0
 return await new Promise(resolve=>{
 function run(now){
  if(!first)first=now
  if(last){
   dt.push(now-last);calls.push(renderer.info.render.calls)
   if(dt.length%30===0){
    heap=Math.max(heap,performance.memory?.usedJSHeapSize||0)
    factors.push(campus.metrics().factor)
   }
  }
  last=now
  const elapsed=now-first
  if(kind==='pond'){
   clock.value=Math.round(720+420*Math.sin(elapsed*Math.PI/8400))
   clock.dispatchEvent(new Event('input',{bubbles:true}))
  }
  if(kind==='statue'&&Math.floor(elapsed/5300)!==slot){
   slot=Math.floor(elapsed/5300)
   document.getElementById(slot%2?'next':'prev').click()
  }
  if(kind==='slope'&&nav.s.progress===1)nav.follow(9)
  if(elapsed<ms)return requestAnimationFrame(run)
  resolve({dt,calls,heap,factors,dpr:renderer.getPixelRatio(),...renderer.info.memory,programs:renderer.info.programs.length})
 }
 requestAnimationFrame(run)
 })
}"""

def play_segment(page,name,seconds):
    data=page.evaluate(run_segment,[name,seconds*1000])
    dt=data.pop('dt')
    data.update(timing(dt))
    data['calls']=statistics.median(data['calls'])
    data['minFactor']=min(data['factors'] or [1])
    data['maxFactor']=max(data.pop('factors') or [1])
    return data

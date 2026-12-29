// Normal skies, wildlife, precipitation and water always run. Only the
// system's reduced-motion mode has a static environmental clock. Wake on
// real input, the China date boundary (exam board), and explicit changes.
export function frameLoop(nav,ui,advance,display,auto,resize,quality){
 const preference=matchMedia('(prefers-reduced-motion: reduce)')
 let previous=0,uiAt=0,raf=0,midnight=0,frozen=false,lost=false,started=false
 const stats={frames:0,over50:0,over100:0,over240:0}
 function wake(){
  if(started&&!raf&&!document.hidden&&!frozen&&!lost)raf=requestAnimationFrame(frame)
 }
 function invalidate(){
  previous=0
  wake()
 }
 function stop(){
  cancelAnimationFrame(raf);raf=previous=0
 }
 function moving(){
  const {s,keys,stick,walker}=nav
  return keys.size||stick.run||stick.x||stick.y||stick.lift||s.mode==='tour'&&!s.paused||s.mode==='walk'&&walker.settling()
 }
 function frame(now){
  raf=0
  if(document.hidden||frozen||lost){previous=0;return}
  const gap=previous?(now-previous)*.001:0
  const dt=Math.min(.1,gap)
  previous=now
  if(gap>.05)stats.over50++
  if(gap>.1)stats.over100++
  if(gap>.24)stats.over240++
  const reduced=preference.matches
  if(!reduced)advance(dt)
  const pending=display(dt)
  stats.frames++
  const rest=reduced&&!pending&&(!moving()||!!document.querySelector('dialog[open]'))
  if(now-uiAt>90||rest){uiAt=now;ui.update()}
  if(auto.sample(gap,quality()==='auto'))resize()
  if(rest){
   previous=0
   if(auto.output.factor<1){auto.reset();resize()}
  }else wake()
 }
 function dateChange(){
  wake()
  midnight=setTimeout(dateChange,86400000-(Date.now()+28800000)%86400000+50)
 }
 function motion(){
  nav.preferences.reduced=preference.matches
  if(preference.matches)document.getElementById('arrivalShade').getAnimations().forEach(a=>a.cancel())
  invalidate()
 }
 function input(e){
  if(!preference.matches)return
  if(e.type==='mousemove'&&!document.pointerLockElement)return
  if(e.type==='pointermove'&&!e.buttons)return
  if(e.target?.closest?.('#atlas')&&e.type!=='click')return
  wake()
 }
 function start(){
  started=true
  preference.addEventListener('change',motion)
  for(const event of ['keydown','keyup','pointerdown','pointermove','mousemove','pointerup','pointercancel',
    'lostpointercapture','click','wheel','input','change','close','blur','focus','pointerlockchange'])
    window.addEventListener(event,input,{capture:true,passive:true})
  document.addEventListener('visibilitychange',()=>document.hidden?stop():invalidate())
  motion();dateChange()
 }
 return {stats,wake,start,invalidate,freeze(value=true){frozen=value;if(value)stop();else invalidate()},
   lost(){lost=true;stop();clearTimeout(midnight)}}
}

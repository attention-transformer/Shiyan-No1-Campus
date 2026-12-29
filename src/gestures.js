import {clamp,PI} from './site.js'

const $=id=>document.getElementById(id)
export function gestures(nav,camera,fp,hide){
 const canvas=$('world'),s=nav.s
 const pointers=new Map()
 let pinch=0,gesture=false,start
 canvas.oncontextmenu=e=>e.preventDefault()
 function pair(){
  const [[a,b],[x,z]]=[...pointers.values()]
  return Math.hypot(x-a,z-b)
 }
 canvas.onpointerdown=e=>{
  if(fp.locked()||pointers.size>=2)return
  fp.activate()
  canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])
  if(pointers.size>1){pinch=pair();gesture=true}else{gesture=false;start=[e.clientX,e.clientY]}
 }
 canvas.onpointermove=e=>{
  if(fp.locked())return
  if(!pointers.has(e.pointerId))return
  const [a,b]=pointers.get(e.pointerId),x=e.clientX,y=e.clientY
  pointers.set(e.pointerId,[x,y])
  if(!gesture&&Math.hypot(x-start[0],y-start[1])<3)return
  gesture=true
  const scale=2*Math.tan(camera.fov*PI/360)/canvas.clientHeight
  if(pointers.size>1){
   const d=pair()
   if(d>4&&pinch>4)nav.zoom(Math.log(pinch/d))
   pinch=d
   if(s.mode==='orbit')nav.shift((a-x)*s.distance*scale*.5,(y-b)*s.distance*scale*.5)
  }else if((e.buttons&6)&&s.mode==='orbit')nav.shift((a-x)*s.distance*scale,(y-b)*s.distance*scale)
  else{
   let v=(s.mode==='orbit'?1.95:1.34)*scale*(s.mode==='walk'?nav.preferences.sensitivity/100:1)
   nav.turn((a-x)*v,(y-b)*v)
  }
 }
 canvas.onpointerup=e=>{
  if(!pointers.delete(e.pointerId)||gesture||fp.locked())return
  if($('ui').hidden){hide();return}
  if(e.pointerType==='mouse'&&e.button===0&&s.mode==='walk')fp.request()
 }
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(pointers.delete(e.pointerId))gesture=true}
 canvas.onwheel=e=>{e.preventDefault();nav.zoom(clamp(e.deltaY*(e.deltaMode===1?.035:.00155),-.4,.4))}
 // Chrome may swallow the next synthetic click after a rapid touch pan.
 // Activate a stationary tap on the HUD as soon as it ends. Keep native
 // click handling for keyboard, mouse and all scrollable dialog contents.
 for(const button of document.querySelectorAll('#ui button:not(#jump):not(#run):not(#up):not(#descend),#restore')){
   let tap
   button.addEventListener('touchstart',e=>{
    const p=e.changedTouches[0];tap=[p.identifier,p.clientX,p.clientY]
   },{passive:true})
   button.addEventListener('touchcancel',()=>{tap=null},{passive:true})
   button.addEventListener('touchend',e=>{
    const p=e.changedTouches[0]
    if(!tap||tap[0]!==p.identifier||!e.cancelable)return
    if(Math.hypot(tap[1]-p.clientX,tap[2]-p.clientY)<12&&button.contains(document.elementFromPoint(p.clientX,p.clientY))){
      e.preventDefault();button.click()
    }
    tap=null
   },{passive:false})
 }
 const pad=$('pad'),knob=pad.firstElementChild
 function joystick(e){
  let rect=pad.getBoundingClientRect(),x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
  const d=Math.max(30,Math.hypot(x,y));nav.stick.x=x/d;nav.stick.y=-y/d
  knob.style.transform='translate('+x/d*30+'px,'+y/d*30+'px)'
 }
 const holds=new Map()
 function hold(el,begin,end,move){
  let id=null
  const stop=e=>{
   if(id===null||e&&id!==e.pointerId)return
   const previous=id
   id=null;holds.delete(el)
   if(el.hasPointerCapture(previous))el.releasePointerCapture(previous)
   el.classList.remove('held')
   end()
  }
  el.onpointerdown=e=>{
   if(id!==null||e.button!==0)return
   e.preventDefault()
   if(s.mode==='walk')fp.activate()
   id=e.pointerId;holds.set(el,stop)
   el.setPointerCapture(id);el.classList.add('held')
   begin(e)
  }
  el.onpointermove=e=>{if(e.pointerId===id)move?.(e)}
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=stop
 }
 hold(pad,joystick,()=>{nav.stick.x=nav.stick.y=0;knob.style.transform=''},joystick)
 for(const id of ['up','descend']){
  const lift=id==='up'?1:-1
  hold($(id),()=>nav.stick.lift=lift,()=>{if(nav.stick.lift===lift)nav.stick.lift=0})
  $(id).onclick=e=>{if(!e.detail&&s.mode==='fly')nav.shift(0,0,lift*2)}
 }
 hold($('jump'),nav.walker.jump,()=>{})
 $('jump').onclick=e=>{if(!e.detail)nav.walker.jump()}
 hold($('run'),()=>nav.stick.run=true,()=>nav.stick.run=false)
 $('run').onkeydown=e=>{
  if(e.key===' '||e.key==='Enter'){e.preventDefault();nav.stick.run=true}
 }
 $('run').onblur=$('run').onkeyup=()=>nav.stick.run=false
 nav.stick.cancel=()=>{for(const stop of holds.values())stop()}
 function cancel(){
  nav.clear()
  pointers.clear()
  gesture=true;pinch=0
 }
 for(const name of ['blur','resize','pagehide'])window.addEventListener(name,cancel)
 for(const name of ['visibilitychange','freeze','resume'])document.addEventListener(name,cancel)
 return cancel
}

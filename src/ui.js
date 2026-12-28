import {clockText} from './sun.js'
import {firstPerson} from './first-person.js'
import {choices} from './weather.js'
import {trails} from './trails.js'
import {northAngle,tour,area} from './navigation.js'
import {clamp,PI} from './site.js'
const $=id=>document.getElementById(id)
const paths={
 gate:'M2 21h20M4 21V8h4v13m8 0V8h4v13M2 8V5h20v3H2Zm7-3V3h6v2M9 12h6',
 fish:'M2 11Q9 2 18 11L22 6v10l-4-5Q9 20 2 11ZM7 10v.5M3 20q2-2 5 0t5 0 5 0 4 0',
 mouse:'M12 2a7 7 0 0 1 7 7v6a7 7 0 0 1-14 0V9a7 7 0 0 1 7-7Zm0 4v4',
 slope:'m2 19 4-7 3 3 6-10 7 14H2Zm10-9 3 2 2.7-2',
 pond:'M2 16c4-3 6 3 10 0s6 3 10 0M2 20c4-3 6 3 10 0s6 3 10 0M12 13C12 6 9 4 4 4c0 5 2 8 8 9ZM12 13c0-5 3-8 8-9 0 5-2 8-8 9Z',
 jump:'M4 21h16M12 17V3m-6 6 6-6 6 6',
 run:'M15.5 3.9a1.45 1.45 0 1 1-2.9 0 1.45 1.45 0 0 1 2.9 0ZM4 13l3-5 5-1 4 5h4M12 8l-2.7 6 5.7 2 1.6 5M10 14l-3 5H3',
 sun:'M16.5 12a4.5 4.5 0 1 0-9 0 4.5 4.5 0 1 0 9 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 cloudy:'M6 18a4.5 4.5 0 1 1-.1-9A7 7 0 0 1 19 11a3.5 3.5 0 0 1-.5 7Z',
 partly:'M7 20a4 4 0 1 1 0-8 6 6 0 0 1 11 1 3.5 3.5 0 0 1 0 7ZM6 9a4 4 0 0 1 7-2M2 7h1M5 3l1 1M10 2v1M15 4l1-1',
 fog:'M2 7h6m3 0h10M5 12h14M2 17h12m3 0h5',
 rain:'M5 15a4 4 0 0 1 .9-7A6.5 6.5 0 0 1 18 9a3.5 3.5 0 0 1 .8 6 M9 15l-2 4m6-4-3 6m7-6-2 4',
 snow:'M12 2v20M4 7l16 10M4 17 20 7M9 4l3 3 3-3M9 20l3-3 3 3M4 11l4-1-1-4m10 12-1-4 4-1M4 13l4 1-1 4M17 6l-1 4 4 1',
 moon:'M21 14A9 9 0 0 1 10 3a9.3 9.3 0 1 0 11 11Z',
 down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',left:'m14 6-6 6 6 6',right:'m10 6 6 6-6 6',
 camera:'M3 7h4l2-3h6l2 3h4v13H3Z M16 13a4 4 0 1 0-8 0 4 4 0 0 0 8 0',
 expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',shrink:'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6',
 help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M9.4 9a2.7 2.7 0 1 1 4.1 2.7q-1.5 1-1.5 2.3m0 3v.1',
 undo:'M9 5 3 11 9 17M3 11h11a6 6 0 0 1 6 6v2',
 pause:'M9 6v12m6-12v12',play:'M7 4l12 8-12 8Z',
 map:'m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Zm6-3v15m6 3V6',open:'M5 19 19 5M7 5h12v12',
 orbit:'m2 10 10-6 10 6-10 6Zm0 5 10 6 10-6',
 walk:'M15 4a1.6 1.6 0 1 1-3.2 0A1.6 1.6 0 0 1 15 4 M5 13l2-4 5-1 4 5h3M12 8l-2 6 5 3 1 5M10 14l-1 4-4 4',
 fly:'m2 10 20-8-8 20-3-9Zm9 3L22 2',tour:'M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0Zm7-4 6 4-6 4Z',
 home:'m3 11 9-8 9 8M5 10v11h5v-7h4v7h5V10',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 close:'M6 6l12 12M6 18 18 6',focus:'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5m-6-4a3 3 0 1 0-6 0 3 3 0 0 0 6 0'
}
function icon(el,name){
 el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>'
}
let timer
export function notify(msg){
 clearTimeout(timer);$('hint').textContent=msg;$('hint').hidden=false
 timer=setTimeout(()=>$('hint').hidden=true,2400)
}
export function modeUI(s){
 const m=s.mode
 $('ui').dataset.mode=m
 $('touchMotion').hidden=m!=='walk'
 for(const b of document.querySelectorAll('button[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===m)
 $('undo').hidden=m!=='walk';$('journey').hidden=m!=='tour';$('pad').hidden=m!=='walk'&&m!=='fly';$('lift').hidden=m!=='fly'
 if(m==='tour'){
  $('guideTitle').value=s.route>=0?'w'+s.route:'t'+s.step
  $('pace').textContent=s.speed+'×'
  icon($('pause').firstElementChild,s.paused?'play':'pause');$('pause').setAttribute('aria-label',s.paused?'继续导览':'暂停导览')
 }
 $('plus').title=m==='walk'?'减小视野':m==='fly'?'向前飞':'拉近'
 $('minus').title=m==='walk'?'增大视野':m==='fly'?'向后飞':'拉远'
}
export function controls(nav,climate,atlas,camera,resize,shoot){
 const canvas=$('world'),s=nav.s
 const fp=firstPerson(nav,climate,notify,canvas)
 for(const el of document.querySelectorAll('i[data-icon]'))icon(el,el.dataset.icon)
 for(const [tag,label,all] of [['t','定点运镜',tour],['w','连续步行',trails]]){
   const group=document.createElement('optgroup')
   group.label=label
   all.forEach((p,i)=>{
    const option=document.createElement('option')
    option.value=tag+i;option.textContent=tag==='t'?String(i+1).padStart(2,'0')+'　'+p[0]:'走 · '+p.name
    group.append(option)
   })
   $('guideTitle').append(group)
 }
 $('guideTitle').onchange=()=>{
   const [tag,...num]=$('guideTitle').value
   tag==='t'?nav.guide(+num.join('')):nav.follow(+num.join(''))
   canvas.focus({preventScroll:true})
 }
 $('pace').onclick=()=>{s.speed=({1:1.5,1.5:2,2:.75,.75:1})[s.speed];modeUI(s)}
 function popup(id){fp.release();$(id).showModal()}
 for(const dlg of document.querySelectorAll('dialog')){
   dlg.querySelector('[data-close]').onclick=()=>dlg.close()
   dlg.addEventListener('close',()=>{$('weather').setAttribute('aria-expanded','false');canvas.focus({preventScroll:true})})
   let outside=e=>{let box=dlg.getBoundingClientRect();return e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom}
   let outer=false;dlg.onpointerdown=e=>outer=outside(e)
   dlg.onclick=e=>{if(outer&&outside(e))dlg.close()}
 }
 for(let [k,obj] of Object.entries(choices)){
  const wrap=document.createElement('section'),name=document.createElement('strong'),line=document.createElement('div')
  name.textContent=({season:'季节',time:'时间',weather:'天气'})[k]
  line.className='choices '+k;line.setAttribute('role','group');line.setAttribute('aria-label',name.textContent)
  for(let [val,label] of Object.entries(obj)){
   const b=document.createElement('button');b.textContent=label;b.dataset[k]=val
   b.onclick=()=>{climate.set({[k]:val});refresh()}
   line.append(b)
  }
  wrap.append(name,line);$('options').append(wrap)
 }
 function refresh(){
  const state=climate.state
  $('hour').textContent=clockText(state.minute);$('clock').value=state.minute
  const label=$('weatherLabel');label.replaceChildren()
  for(let k of Object.keys(choices)){
   const t=document.createElement('span');t.textContent=k==='time'&&state.manual?clockText(state.minute):choices[k][state[k]];label.append(t)
   for(const b of document.querySelectorAll('[data-'+k+']'))b.setAttribute('aria-pressed',!(k==='time'&&state.manual)&&state[k]===b.dataset[k])
  }
  icon($('weather').firstElementChild,state.weather==='clear'?(state.time==='night'?'moon':'sun'):state.weather)
 }
 refresh()
 let next=0
 $('clock').oninput=()=>{
  cancelAnimationFrame(next)
  const minute=+$('clock').value
  $('hour').textContent=clockText(minute)
  next=requestAnimationFrame(()=>{climate.set({minute});refresh()})
 }
 $('reference').onclick=()=>{climate.set({season:'summer',time:'noon',weather:'clear'});refresh()}
 function mapOpen(){fp.release();atlas.open()}
 $('mini').onclick=mapOpen;$('weather').onclick=()=>{popup('climate');$('weather').setAttribute('aria-expanded','true')}
 $('help').onclick=()=>popup('manual');$('quality').onchange=()=>{resize();notify('已调整画质')}
 function hide(){if($('manual').open)$('manual').close();$('ui').hidden=!$('ui').hidden;$('restore').hidden=!$('ui').hidden}
 $('hide').onclick=hide;$('restore').onclick=hide
 if(!document.fullscreenEnabled)$('full').hidden=true
 async function full(){
  try{await(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}
  catch{notify('浏览器暂时不支持全屏')}
 }
 document.onfullscreenchange=()=>icon($('full').firstElementChild,document.fullscreenElement?'shrink':'expand')
 $('full').onclick=full;$('shoot').onclick=shoot
 function home(){fp.release();nav.home();fp.sync()}
 $('home').onclick=home;$('compass').onclick=()=>nav.turn(northAngle-s.yaw,0)
 $('plus').onclick=()=>nav.zoom(-.21);$('minus').onclick=()=>nav.zoom(.21)
 const step=i=>s.route>=0?nav.follow(s.route+i):nav.guide(s.step+i)
 $('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1)
 $('pause').onclick=()=>{
    if(s.paused&&s.progress===1)s.progress=0
    s.paused=!s.paused;modeUI(s)
 }
 $('undo').onclick=()=>{if(!nav.back())notify('步行一段后可退回原路')}
 function choose(m){
  if(m!=='walk')fp.release()
  nav.mode(m)
  fp.sync()
  if(m==='walk'||m==='fly'){
   if(fp.coarse())notify('左手摇杆移动，右手滑动环视')
   else if(m==='walk')fp.request()
   else notify('WASD 飞行，Q 降低，E 升高')
  }
  canvas.focus({preventScroll:true})
 }
 for(const b of document.querySelectorAll('button[data-mode]'))b.onclick=()=>choose(b.dataset.mode)
 for(const b of document.querySelectorAll('[data-start]'))b.onclick=()=>{
   nav.visit(+b.dataset.start);fp.sync()
   canvas.focus({preventScroll:true})
   if(fp.coarse())notify('左手摇杆移动，右手滑动环视')
   else fp.request()
 }
 const pointers=new Map()
 let pinch=0,gesture=false,start
 canvas.oncontextmenu=e=>e.preventDefault()
 function pair(){
  const [[a,b],[x,z]]=[...pointers.values()]
  return Math.hypot(x-a,z-b)
 }
 canvas.onpointerdown=e=>{
  if(fp.locked())return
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
 canvas.onpointercancel=e=>pointers.delete(e.pointerId)
 canvas.onwheel=e=>{e.preventDefault();nav.zoom(clamp(e.deltaY*(e.deltaMode===1?.035:.00155),-.4,.4))}
 // Chrome may swallow the next synthetic click after a rapid touch pan.
 // Activate a stationary tap on the HUD as soon as it ends. Keep native
 // click handling for keyboard, mouse and all scrollable dialog contents.
 for(const button of document.querySelectorAll('#ui button:not(#jump):not(#run),#restore')){
   let tap
   button.addEventListener('touchstart',e=>{
    const p=e.changedTouches[0];tap=[p.identifier,p.clientX,p.clientY]
   },{passive:true})
   button.addEventListener('touchcancel',()=>{tap=null},{passive:true})
   button.addEventListener('touchend',e=>{
    const p=e.changedTouches[0]
    if(!tap||tap[0]!==p.identifier||!e.cancelable)return
    if(Math.hypot(tap[1]-p.clientX,tap[2]-p.clientY)<12){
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
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);joystick(e)}
 pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))joystick(e)}
 pad.onlostpointercapture=()=>{nav.stick.x=nav.stick.y=0;knob.style.transform=''}
 for(const id of ['up','descend']){
  $(id).onpointerdown=e=>{$(id).setPointerCapture(e.pointerId);nav.stick.lift=id==='up'?1:-1}
  $(id).onlostpointercapture=()=>nav.stick.lift=0
 }
 const acts={Digit0:home,Digit1:()=>choose('orbit'),Digit2:()=>choose('walk'),KeyV:()=>choose('walk'),Digit3:()=>choose('fly'),KeyG:()=>choose('tour'),KeyP:shoot,KeyM:mapOpen,KeyT:()=>$('weather').click(),KeyH:()=>$('help').click(),KeyI:hide,KeyF:full,KeyR:()=>$('undo').click(),Equal:()=>$('plus').click(),Minus:()=>$('minus').click()}
 window.addEventListener('keydown',e=>{
  const k=e.code
  if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.target.tagName==='SELECT'&&k!=='Escape')return
  if(k==='Escape'&&fp.locked()){fp.release();return}
  if(s.mode==='walk'){
    if(k==='Space'&&(fp.locked()||e.target.tagName!=='BUTTON')){e.preventDefault();if(!e.repeat)nav.walker.jump();return}
    if(['KeyC','ControlLeft','ControlRight'].includes(k)&&(!e.ctrlKey||fp.locked()||k!=='KeyC')){
     nav.keys.add(k)
     if(fp.locked()||k==='KeyC')e.preventDefault()
     return
    }
    if(e.ctrlKey&&fp.locked()&&['KeyA','KeyD','KeyW','KeyS'].includes(k)){
     nav.keys.add(k);e.preventDefault();return
    }
  }
  if(e.ctrlKey)return
  if(k==='Space'&&s.mode==='tour'&&(e.target.tagName!=='BUTTON'||e.target.id==='pause')){e.preventDefault();if(!e.repeat)$('pause').click();return}
  if(acts[k]){if(!e.repeat)acts[k]();e.preventDefault();return}
  if(['KeyA','KeyD','KeyW','KeyS','KeyQ','KeyE','ShiftLeft','ShiftRight','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(k)){
    e.preventDefault();nav.keys.add(k)
  }
 })
 window.addEventListener('keyup',e=>nav.keys.delete(e.code))
 window.addEventListener('blur',()=>{nav.clear();pointers.clear()})
 function update(){
  fp.sync()
  $('dial').style.transform='rotate('+(northAngle-s.yaw)+'rad)'
  if(s.mode==='tour')$('routeProgress').value=s.progress
  $('place').textContent=s.mode==='tour'?(s.route>=0?'步行导览 · '+Math.round(s.walked)+' 米':'镜头导览'):s.mode==='orbit'?'四季漫游 · 2026':area(s.x,s.z)
  atlas.update()
 }
 return {refresh,update,fp}
}

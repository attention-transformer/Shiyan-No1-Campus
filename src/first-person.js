import {makeFootfalls} from './footfall.js'
import {clamp,PI} from './site.js'

const get=id=>document.getElementById(id)
const coarse=()=>matchMedia('(pointer:coarse)').matches

export function firstPerson(nav,climate,notify,canvas){
 const {preferences:p,walker,s}=nav
 const audio=makeFootfalls(nav,climate,notify)
 const pane=get('ui'),prompt=get('engage')
 const locked=()=>document.pointerLockElement===canvas
 let waiting=false,silent=false,announced=false,lockedBefore=false
 const dialog=()=>!!document.querySelector('dialog[open]')
 function release(){
  silent=true
  nav.clear()
  if(locked())document.exitPointerLock?.()
 }
 function failed(){
  if(!waiting||locked())return
  waiting=false
  if(s.mode==='walk'&&!dialog())notify('暂时无法锁定鼠标。可以拖动画面，或稍后再点一次。')
 }
 function request(){
  if(s.mode!=='walk'||dialog()||locked()||waiting)return
  canvas.focus({preventScroll:true});audio.activate()
  silent=false;waiting=true
  if(!canvas.requestPointerLock){failed();return}
  try{
    const result=canvas.requestPointerLock()
    if(result?.catch)result.catch(failed)
  }catch{failed()}
 }
 function sync(){
  const active=locked()
  if(active&&(s.mode!=='walk'||dialog())){release();return}
  if(active!==lockedBefore){
   pane.classList.toggle('playing',active)
   lockedBefore=active
  }
  if(active){
   prompt.hidden=true
  }else{
   prompt.hidden=s.mode!=='walk'||coarse()||!canvas.requestPointerLock
  }
  get('shortcuts').hidden=!s.home
 }
 document.addEventListener('pointerlockerror',failed)
 document.addEventListener('pointerlockchange',()=>{
  waiting=false
  if(locked()){
   if(s.mode!=='walk'||dialog()||document.hidden){release();return}
   canvas.focus({preventScroll:true})
   if(!announced){notify('WASD 移动　Shift 快跑　空格跳跃　Esc 释放鼠标');announced=true}
  }else{
   nav.clear()
   get('hint').hidden=true
   if(!silent&&pane.hidden){pane.hidden=false;get('restore').hidden=true}
  }
  silent=false
  sync()
 })
 document.addEventListener('mousemove',e=>{
  if(!locked()||s.mode!=='walk'||dialog()||document.hidden)return
  // Ignore coordinate discontinuities from OS focus or a DPI change.
  if(!Number.isFinite(e.movementX+e.movementY)||Math.abs(e.movementX)>Math.max(1280,innerWidth)||Math.abs(e.movementY)>Math.max(900,innerHeight))return
  const ratio=Math.tan(s.fov*PI/360)/Math.tan(65*PI/360)
  const gain=.00257*p.sensitivity*.01*clamp(ratio,.385,1.294)
  nav.turn(e.movementX*gain,-e.movementY*gain)
 })
 window.addEventListener('blur',release)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)release()})
 prompt.onclick=request
 get('sensitivity').oninput=e=>{p.sensitivity=+e.target.value;get('sensitivityValue').textContent=p.sensitivity+'%'}
 get('fov').oninput=e=>{walker.field(+e.target.value);get('fovValue').textContent=p.fov+'°'}
 get('bob').onchange=e=>{p.bob=e.target.checked}
 get('footsteps').onchange=e=>audio.switchSound(e.target.checked)
 for(const id of ['run','jump']){
  const button=get(id)
  button.onpointerdown=e=>{
   if(s.mode!=='walk'||e.button!==0)return
   e.preventDefault()
   button.setPointerCapture(e.pointerId)
   if(id==='jump')walker.jump();else nav.stick.run=true
   button.classList.add('held')
  }
  button.onlostpointercapture=()=>{if(id==='run')nav.stick.run=false;button.classList.remove('held')}
  button.addEventListener('click',e=>{if(!e.detail&&id==='jump')walker.jump()})
 }
 return {sync,request,release,locked,coarse,activate:audio.activate}
}

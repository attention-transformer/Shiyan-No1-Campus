import {firstPerson} from './first-person.js'
import {gestures} from './gestures.js'
import {createMap} from './map.js'
import {trails} from './trails.js'
import {stops,tour,northAngle} from './navigation.js'
import {installIcons,modeUI,notify,dismiss,weatherPanel,readouts,fullscreenFeedback} from './hud.js'

const $=id=>document.getElementById(id)
export function controls(nav,climate,session,camera,resize,shoot){
 const canvas=$('world'),s=nav.s
 const focusCanvas=()=>canvas.focus({preventScroll:true})
 const fp=firstPerson(nav,climate,notify,canvas)
 installIcons()
 const refresh=weatherPanel(climate)
 const atlas=createMap(nav,land)
 const sync=readouts(nav,atlas,session)
 const cancelGestures=gestures(nav,camera,fp,hide)
 const touchHelp='左手摇杆移动，右手滑动环视'
 const popupButton={atlas:'mini',manual:'help',climate:'weather'}
 let tip,hideHint=false
 function update(){fp.sync();sync()}
 function changed(){
  modeUI(s);update()
  focusCanvas()
 }
 function shade(){
  const shade=$('arrivalShade')
  if(!nav.preferences.reduced){
   shade.getAnimations().forEach(a=>a.cancel())
   shade.animate([{opacity:.26},{opacity:0}],{duration:135,easing:'cubic-bezier(.2,.75,.25,1)'})
  }
 }
 function landed(name){
  changed();shade()
  notify(name,session.canUndo())
 }
 function land(dest){
  const ok=dest.index===undefined?session.arrive('pin',dest):session.arrive('place',dest.index)
  if(!ok)return false
  $('atlas').close('commit')
  landed(dest.name)
  return true
 }
 function popup(id){
  if(document.querySelector('dialog[open]'))return
  cancelGestures();fp.release();dismiss()
  $(popupButton[id]).setAttribute('aria-expanded','true')
  $(id).returnValue=''
  if(id==='manual'){
   const dest=session.share()
   $('copyStatus').hidden=$('shareURL').hidden=true
   $('share').hidden=!dest
   if(dest)$('share').textContent='复制起点 · '+dest.name
  }
  if(id==='atlas')atlas.open()
  else $(id).showModal()
 }
 for(const dlg of document.querySelectorAll('dialog')){
  const opener=$(popupButton[dlg.id])
  opener.onclick=()=>popup(dlg.id)
  dlg.querySelector('[data-close]').onclick=()=>dlg.close()
  dlg.addEventListener('close',()=>{
   if(dlg.open)return
   opener.setAttribute('aria-expanded','false')
   if(document.querySelector('dialog[open]'))return
   if(dlg.returnValue==='commit'||!opener.getClientRects().length)focusCanvas()
   else opener.focus({preventScroll:true})
  })
  function outside(e){
   const box=dlg.getBoundingClientRect()
   return e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom
  }
  let outer=false
  dlg.onpointerdown=e=>outer=outside(e)
  dlg.onclick=e=>{if(outer&&e.detail&&outside(e))dlg.close();outer=false}
 }
 for(const [tag,label,all] of [['t','定点运镜',tour],['w','连续步行',trails]]){
  const group=document.createElement('optgroup')
  group.label=label
  all.forEach((p,i)=>{
   const option=document.createElement('option')
   option.value=tag+i
   option.textContent=tag==='t'?String(i+1).padStart(2,'0')+'　'+p[0]:'走 · '+p.name
   group.append(option)
  })
  $('guideTitle').append(group)
 }
 $('guideTitle').onchange=()=>{
  const value=$('guideTitle').value
  session.arrive(value[0]==='t'?'shot':'walk',Number(value.slice(1)))
  changed();shade()
 }
 function step(offset){
  const walking=s.route>=0,n=walking?trails.length:tour.length
  const index=walking?s.route:s.step
  session.arrive(walking?'walk':'shot',(index+offset+n)%n)
  shade();update()
 }
 $('prev').onclick=()=>step(-1)
 $('next').onclick=()=>step(1)
 $('pause').onclick=()=>{nav.toggleTour();update()}
 $('pace').onclick=()=>{s.speed=({1:1.5,1.5:2,2:.75,.75:1})[s.speed];modeUI(s)}
 $('quality').onchange=()=>{
  resize()
  notify('画质已切换到'+$('quality').selectedOptions[0].textContent)
 }
 function hide(){
  if($('manual').open)$('manual').close('commit')
  const hidden=$('ui').hidden=!$('ui').hidden
  $('restore').hidden=!hidden
  dismiss();clearTimeout(tip)
  $('restoreTip').hidden=!hidden||hideHint
  if(hidden){
   hideHint=true
   tip=setTimeout(()=>$('restoreTip').hidden=true,1900)
  }
  cancelGestures();focusCanvas()
 }
 $('hide').onclick=hide;$('restore').onclick=hide
 $('compactFull').hidden=$('full').hidden=!document.fullscreenEnabled
 async function full(){
  if(!document.fullscreenEnabled)return notify('此浏览器不支持全屏，可用浏览器菜单放大')
  try{await(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}
  catch{notify('无法切换全屏，请使用浏览器菜单')}
  fullscreenFeedback()
 }
 document.onfullscreenchange=fullscreenFeedback
 fullscreenFeedback()
 $('full').onclick=full
 $('compactFull').onclick=()=>{
  $('manual').close('commit')
  full()
 }
 $('share').onclick=async()=>{
  const dest=session.share(),status=$('copyStatus'),field=$('shareURL')
  if(!dest)return
  field.hidden=true
  status.hidden=false;status.textContent='正在复制起点链接'
  try{
   await navigator.clipboard.writeText(dest.url)
   status.textContent='已复制，打开后从「'+dest.name+'」出发。个人视角和天气仅保存在本页。'
  }catch{
   status.textContent='请手动复制下方链接，打开后从「'+dest.name+'」出发。'
   field.value=dest.url;field.hidden=false
   if($('manual').open)field.select()
  }
 }
 $('shoot').onclick=shoot
 function home(){
  fp.release()
  if(s.home)return
  session.arrive('home')
  landed('已回到校园全景')
 }
 function revert(){
  fp.release()
  if(!session.undo())return notify('还没有可以撤销的跳转')
  if($('manual').open)$('manual').close('commit')
  refresh();landed(s.mode==='tour'?'已回到导览，按继续播放':'已回到上个位置')
 }
 $('returnSpot').onclick=$('revert').onclick=revert
 $('home').onclick=home
 $('compass').onclick=()=>nav.turn(northAngle-s.yaw,0)
 $('plus').onclick=()=>nav.zoom(-.21)
 $('minus').onclick=()=>nav.zoom(.21)
 $('undo').onclick=()=>{
  if(!nav.back())notify('步行一段后可退回原路')
  else{update();focusCanvas()}
 }
 function choose(m){
  if(m!=='walk')fp.release()
  const launch=m==='tour'&&s.mode!=='tour'&&!nav.canResume()
  const result=launch?session.arrive('shot',0):m==='walk'&&s.home?session.arrive('place',0):nav.mode(m)
  if(result===false)return notify('附近没有安全落点，打开地图选择步行起点')
  changed()
  if(m==='walk'||m==='fly'){
   if(fp.coarse())notify(touchHelp)
   else if(m==='walk')fp.request()
   else notify('WASD 飞行，Q 降低，E 升高')
  }
 }
 for(const b of document.querySelectorAll('button[data-mode]'))b.onclick=()=>choose(b.dataset.mode)
 for(const b of document.querySelectorAll('[data-start]'))b.onclick=()=>{
  const id=Number(b.dataset.start)
  if(!session.arrive('place',id))return notify('暂时无法落脚，请在地图另选位置')
  changed();shade()
  if(fp.coarse())notify(stops[id].name+' · '+touchHelp,true)
  else fp.request()
 }
 function openPlace(initial=false){
  const dialog=document.querySelector('dialog[open]')
  if(dialog)dialog.close('commit')
  fp.release()
  const result=session.fromLink(initial)
  if(initial&&result==='resumed'){fp.settings();resize()}
  refresh();modeUI(s);update()
  if(!result)notify('这个地点链接无效，可以从地图重新选点')
  if(result==='resumed')notify(s.mode==='tour'?'导览已暂停，点继续从这里出发':'已恢复刚才的位置与天气')
 }
 const acts={Digit0:home,Digit1:()=>choose('orbit'),Digit2:()=>choose('walk'),KeyV:()=>choose('walk'),Digit3:()=>choose('fly'),KeyG:()=>choose('tour'),KeyP:shoot,KeyZ:revert,KeyM:()=>$('mini').click(),KeyT:()=>$('weather').click(),KeyH:()=>$('help').click(),KeyI:hide,KeyF:full,KeyR:()=>$('undo').click(),Equal:()=>$('plus').click(),Minus:()=>$('minus').click()}
 window.addEventListener('keydown',e=>{
  if(canvas.inert)return
  const k=e.code
  const active=document.querySelector('dialog[open]')
  if(active){
   const toggle={KeyM:'atlas',KeyH:'manual',KeyT:'climate'}[k]
   if(active.id===toggle&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.isComposing&&!e.target.matches('input[type=search],input[type=text]')){
    e.preventDefault();active.close()
   }
   return
  }
  if(e.isComposing||e.altKey||e.metaKey||e.target.tagName==='SELECT'&&k!=='Escape')return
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
    if(!e.repeat&&s.mode==='walk')fp.activate()
    e.preventDefault();nav.keys.add(k)
  }
 })
 window.addEventListener('keyup',e=>nav.keys.delete(e.code))
 return {refresh,update,fp,atlas,openPlace}
}

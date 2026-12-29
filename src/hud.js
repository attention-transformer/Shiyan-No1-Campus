import {clockText} from './sun.js'
import {choices} from './weather.js'
import {northAngle,area} from './navigation.js'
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
// Keep the same SVG node and focus when a control changes its meaning.
function icon(el,name){
 if(el.dataset.current===name)return
 el.dataset.current=name
 if(!el.firstElementChild)el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg>'
 el.querySelector('path').setAttribute('d',paths[name])
}
export function installIcons(){
 for(const el of document.querySelectorAll('i[data-icon]'))icon(el,el.dataset.icon)
}
function text(el,value){if(el.textContent!==value)el.textContent=value}
function pressed(el,active){
 if(el.getAttribute('aria-pressed')!==String(active))el.setAttribute('aria-pressed',active)
}
function label(id,value,glyph){
 const b=$(id)
 if(b.title!==value)b.title=value
 if(b.getAttribute('aria-label')!==value)b.setAttribute('aria-label',value)
 if(glyph)icon(b.firstElementChild,glyph)
}
let timer
export function dismiss(){
 clearTimeout(timer)
 $('hint').onfocusout=null
 $('hint').hidden=true
}
export function notify(msg,undo=false){
 clearTimeout(timer)
 text($('message'),msg)
 $('revert').hidden=!undo
 $('hint').hidden=false
 $('hint').onfocusout=null
 timer=setTimeout(()=>{
  if($('hint').contains(document.activeElement))$('hint').onfocusout=dismiss
  else dismiss()
 },undo?4200:2450)
}
export function cameraFeedback(busy){
 label('shoot',busy?'正在生成照片':'保存照片 (P)','camera')
 $('shoot').setAttribute('aria-busy',busy)
}
export function fullscreenFeedback(){
 const full=!!document.fullscreenElement
 text($('compactFull'),full?'退出全屏':'全屏')
 label('full',full?'退出全屏 (F)':'全屏 (F)',full?'shrink':'expand')
}
export function modeUI(s){
 const m=s.mode,pane=$('ui')
 if(pane.dataset.mode!==m){
  pane.dataset.mode=m
  dismiss()
  for(const b of document.querySelectorAll('button[data-mode]'))pressed(b,b.dataset.mode===m)
  $('touchMotion').hidden=m!=='walk'
  $('undo').hidden=true
  $('journey').hidden=m!=='tour'
  $('pad').hidden=m!=='walk'&&m!=='fly'
  $('lift').hidden=m!=='fly'
  label('plus',m==='walk'?'减小视野':m==='fly'?'向前飞':'拉近')
  label('minus',m==='walk'?'增大视野':m==='fly'?'向后飞':'拉远')
 }
 if(m==='tour'){
  const title=$('guideTitle')
  const value=s.route>=0?'w'+s.route:'t'+s.step
  if(title.value!==value)title.value=value
  text($('pace'),s.speed+'×')
  label('pace','切换导览速度，当前 '+s.speed+' 倍')
  const action=s.progress===1?'重播路线':s.paused?'继续导览':'暂停导览'
  label('pause',action,s.paused?'play':'pause')
  label('tourMode',action+' (G)')
 }
}
export function weatherPanel(climate){
 const buttons=[],fields=[],{state}=climate
 const clock=$('clock')
 function apply(options){
  if(climate.set(options)!==false)refresh()
 }
 for(const [k,obj] of Object.entries(choices)){
  const wrap=document.createElement('section'),name=document.createElement('strong'),line=document.createElement('div')
  name.textContent=({season:'季节',time:'时间',weather:'天气'})[k]
  line.className='choices '+k
  line.setAttribute('role','group')
  line.setAttribute('aria-label',name.textContent)
  for(const [val,caption] of Object.entries(obj)){
   const b=document.createElement('button')
   b.textContent=caption;b.dataset[k]=val
   b.onclick=()=>apply({[k]:val})
   buttons.push({b,k,val})
   line.append(b)
  }
  wrap.append(name,line);$('options').append(wrap)
  const field=document.createElement('span')
  $('weatherLabel').append(field)
  fields.push({field,k})
 }
 function refresh(){
  const time=clockText(state.minute)
  text($('hour'),time)
  if(+clock.value!==state.minute)clock.value=state.minute
  clock.setAttribute('aria-valuetext',time)
  for(const {field,k} of fields)text(field,k==='time'&&state.manual?time:choices[k][state[k]])
  for(const {b,k,val} of buttons)pressed(b,!(k==='time'&&state.manual)&&state[k]===val)
  icon($('weather').firstElementChild,state.weather==='clear'?(state.time==='night'?'moon':'sun'):state.weather)
  $('weather').setAttribute('aria-label','四季、时间与天气，'+fields.map(({field})=>field.textContent).join('，'))
 }
 // State is committed during input. Only the next rendered frame consumes
 // the latest shadow invalidation, so an older slider task cannot win later.
 clock.oninput=()=>apply({minute:+clock.value})
 $('reference').onclick=()=>apply({season:'summer',time:'noon',weather:'clear'})
 refresh()
 return refresh
}

export function readouts(nav,atlas,session){
 const {s}=nav
 let lastX,lastZ,lastMode,lastYaw,lastRoute
 return function update(){
  if(lastYaw!==s.yaw){
   $('dial').style.transform='rotate('+(northAngle-s.yaw)+'rad)'
   lastYaw=s.yaw
  }
  if(s.mode==='tour'){
   const value=s.route>=0?'w'+s.route:'t'+s.step
   if(lastRoute!==value){
    lastRoute=value
    session.syncTour()
   }
   if($('routeProgress').value!==s.progress)$('routeProgress').value=s.progress
   text($('place'),s.route>=0?'步行导览 · '+Math.round(s.walked)+' 米':'镜头导览')
  }else{
   lastRoute=null
   if(s.mode!==lastMode||s.x!==lastX||s.z!==lastZ)
    text($('place'),s.mode==='orbit'?'四季漫游 · 2026':area(s.x,s.z))
   label('tourMode',nav.canResume()?'回到刚才的导览 (G)':'自动导览 (G)')
  }
  lastMode=s.mode;lastX=s.x;lastZ=s.z
  if($('undo').hidden===nav.canBack())$('undo').hidden=!nav.canBack()
  if($('returnSpot').hidden===session.canUndo())$('returnSpot').hidden=!session.canUndo()
  atlas.update()
 }
}

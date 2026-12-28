import * as T from 'three'
import * as site from './site.js'
import {materials} from './surfaces.js'
import {initializeLight} from './lighting.js'
import * as drawLib from './geometry.js'
import {flush,scene,uniforms} from './geometry.js'
import {terrain,hills} from './ground.js'
import {roadside} from './roadside.js'
import {updateGardenDoor} from './garden-entry.js'
import stations from '../assets/stations.json'
import {architecture} from './blocks.js'
import {sports} from './field.js'
import {nearSun} from './near-shadow.js'
import {lens} from './lens.js'
import {reflectArt} from './statue.js'
import {landmarks} from './landmarks.js'
import {woodland} from './woodland.js'
import {plant} from './nature.js'
import {choices,environment} from './weather.js'
import {createNavigator,stops,tour} from './navigation.js'
import {trails} from './trails.js'
import {createMap} from './map.js'
import {controls,notify,modeUI} from './ui.js'

const $=id=>document.getElementById(id)
const progress=(n,msg)=>new Promise(ok=>{
 $('loading').querySelector('progress').value=n;$('loading').querySelector('span').textContent=msg
 requestAnimationFrame(()=>setTimeout(ok,0))
})
function fallback(msg){
 $('ui').hidden=true;$('loading').hidden=false;$('loading').querySelector('progress').hidden=true
 $('loading').querySelector('span').textContent=msg
}
async function run(){
 const start=performance.now()
 const loadTimes={}
 function checkpoint(label){loadTimes[label]=Math.round(performance.now()-start)}
 const canvas=$('world')
 let renderer
 try{
  renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 }catch(e){console.error(e);fallback('需要 WebGL 2。请打开浏览器的图形加速，并用新版 Chrome 或 Edge 重新打开。');return}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback('图形资源不足，正在尝试恢复。如长时间未恢复，请重新打开。')})
 canvas.addEventListener('webglcontextrestored',()=>location.reload())
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.outputColorSpace=T.SRGBColorSpace
 const camera=new T.PerspectiveCamera(53,innerWidth/innerHeight,.15,3600)
 const nav=createNavigator(camera,modeUI)
 checkpoint('webgl')
 await progress(.23,'铺设跑道与屋顶球场')
 const prepare=materials(uniforms)
 sports();architecture()
 checkpoint('structures')
 await progress(.78,'搭建校门、圆顶与雕塑')
 await Promise.all([landmarks(),prepare]);await roadside();site.indexWalls()
 checkpoint('sculpture')
 await progress(1.53,'布置林荫坡道与鱼池')
 plant();woodland();checkpoint('woodland')
 await progress(1.97,'生成山地与城市远景')
 terrain();hills();checkpoint('terrain')
 site.indexWalls();flush();checkpoint('batches')
 await progress(2.43,'计算天空与日照')
 initializeLight(renderer,scene,uniforms)
 checkpoint('lighting')
 const climate=environment(renderer),atlas=createMap(nav,notify)
 const near=nearSun(renderer,scene,uniforms)
 const optics=lens(renderer,scene,camera,uniforms)
 renderer.info.autoReset=false
 let quality='auto',factor=1,last=0,t=0,uiTime=0,frames=0,measure=0,fps=0,freeze=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 function resize(){
  quality=$('quality').value
  const cap=quality==='high'?5100000:quality==='eco'?840000:2140000
  const max=quality==='high'?2.2:quality==='eco'?.95:1.6
  const ratio=Math.min(max,devicePixelRatio,Math.sqrt(cap/(innerWidth*innerHeight)))*(quality==='auto'?factor:1)
  renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  if(nav.s.home)nav.home()
  if($('atlas').open)atlas.draw()
 }
 function draw(dt){
  renderer.info.reset()
  const paused=$('manual').open||$('atlas').open||$('climate').open
  nav.update(paused?0:dt)
  updateGardenDoor(camera)
  climate.update(camera,t,quality)
  near(camera,quality)
  reflectArt(renderer,camera,climate.state,quality,climate.sky)
  optics.draw(quality)
 }
 function shoot(){
  const state=climate.state,res=Math.min(3840/innerWidth,2160/innerHeight)
  try{
   renderer.setPixelRatio(Math.max(res,renderer.getPixelRatio()))
   draw(0)
   canvas.toBlob(blob=>{
    if(!blob){notify('保存照片失败');return}
    let a=document.createElement('a');a.download='十堰一中_'+Object.keys(choices).map(k=>choices[k][state[k]]).join('_')+'_'+Date.now()+'.png'
    a.href=URL.createObjectURL(blob);a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),20000)
    notify('已生成无界面照片')
   },'image/png')
  }finally{resize();draw(0)}
 }
 const ui=controls(nav,climate,atlas,camera,resize,shoot)
 addEventListener('resize',resize)
 document.addEventListener('visibilitychange',()=>{nav.clear();last=0})
 resize();nav.home()
 function openPlace(){
   const match=location.hash.match(/^#(place|walk|shot|match)=(\d{1,2})$/)
   if(!match)return
   const [,type,key]=match,id=Number(key)
   if(type==='match'){
     const pose=Object.values(stations)[id-1]
     if(!pose)return
     ui.fp.release()
     const [eye,look,fov]=pose
     const ratio=Math.min(1,Math.max(.49,camera.aspect/(16/9)))
     nav.view(eye,look,Math.min(94,Math.atan(Math.tan(fov*Math.PI/360)/ratio)*360/Math.PI))
     ui.update()
     return
   }
   const [items,start]=type==='walk'?[trails,nav.follow]:type==='shot'?[tour,nav.guide]:[stops,nav.visit]
   if(id>=items.length)return
   ui.fp.release()
   start(id)
   ui.update()
 }
 addEventListener('hashchange',openPlace)
 openPlace()
 checkpoint('controls')
 await progress(2.91,'准备光影与水面倒影')
 nav.update(0);climate.update(camera,0,quality)
 // Submit programs as a group. In particular ANGLE otherwise has to wait
 // for each first use in turn and the loading screen stops responding.
 const bar=$('loading').querySelector('progress')
 // Report actual program completions on GPUs supporting parallel link.
 // The progress bar stays at the current stage on synchronous drivers.
 const pulse=setInterval(()=>{
  const programs=renderer.info.programs
  if(!programs?.length)return
  const done=programs.reduce((n,p)=>n+Number(p.isReady?.()===true),0)
  bar.value=Math.max(bar.value,2.91+1.54*done/programs.length)
 },238)
 try{await optics.compile()}finally{clearInterval(pulse)}
 checkpoint('programs')
 await progress(4.59,'生成初始画面')
 draw(0);ui.update()
 checkpoint('draw')
 function loop(now){
   requestAnimationFrame(loop)
   if(document.hidden||freeze){last=0;return}
   const gap=last?(now-last)/1000:0,dt=Math.min(.10,gap)
   last=now
   if(!reduced)t+=dt
   draw(dt)
   if(now-uiTime>95){uiTime=now;ui.update()}
   if(gap>0&&gap<.24&&now-start>1200){frames++;measure+=gap}
   if(measure>=2){
     fps=frames/measure
     if(quality==='auto'&&fps<23&&factor>.75&&now-start>4700){factor=.74;resize()}
     frames=measure=0
   }
 }
 const app={renderer,camera,scene,site,drawLib,nav,climate,atlas,ui,choices,stops,tour,trails,draw,resize,loadTimes,
   freeze(v=true){freeze=v;last=0},tick(d){t+=d;draw(d);ui.update()},
   metrics(){return {fps,quality,factor,dpr:renderer.getPixelRatio(),elapsed:performance.now()-start,...renderer.info.render}},
   set(v){climate.set(v);ui.refresh();draw(0)},
   visit(i){nav.visit(i);draw(0);ui.update()},
   view(a,b,fov){nav.view(a,b,fov);draw(0);ui.update()}
 }
 bar.value=bar.max
 $('loading').hidden=true;$('ui').hidden=false
 window.campus=app
 requestAnimationFrame(loop)
}
run().catch(err=>{console.error(err);fallback('校园载入失败，建议用新版 Chrome 或 Edge 重新打开。')})

import * as T from 'three'
import * as site from './site.js'
import {materials} from './surfaces.js'
import {prepareLighting} from './lighting.js'
import * as drawLib from './geometry.js'
import {flush,scene,uniforms} from './geometry.js'
import {terrain,hills} from './ground.js'
import {roadside} from './roadside.js'
import {updateGardenDoor} from './garden-entry.js'
import {visitSession} from './visit-session.js'
import {architecture} from './blocks.js'
import {sports} from './field.js'
import {nearSun} from './near-shadow.js'
import {lens} from './lens.js'
import {reflectArt} from './statue.js'
import {visibility} from './visibility.js'
import {prepareGate} from './tour-prep.js'
import {landmarks} from './landmarks.js'
import {woodland} from './woodland.js'
import {plant} from './nature.js'
import {choices,environment,sunlight} from './weather.js'
import {createNavigator,stops,tour} from './navigation.js'
import {trails} from './trails.js'
import {controls} from './ui.js'
import {modeUI} from './hud.js'
import {frameLoop} from './frame-loop.js'
import {capturePhoto} from './photo.js'
import {autoQuality} from './quality.js'

const $=id=>document.getElementById(id)
const breathe=()=>new Promise(ok=>setTimeout(ok,0))
const progress=(n,msg)=>new Promise(ok=>{
 $('loading').querySelector('progress').value=n;$('loading').querySelector('span').textContent=msg
 requestAnimationFrame(()=>setTimeout(ok,0))
})
const compareURL=location.protocol==='file:'?'./十堰一中·逐项对照.html':new URL('compare/',location.href).href
$('compareLink').href=$('compareGuide').href=compareURL
function fallback(msg){
 document.querySelector('dialog[open]')?.close()
 $('world').inert=$('ui').inert=true
 $('restore').hidden=$('restoreTip').hidden=true
 $('recovery').hidden=false
 $('retry').onclick=()=>location.reload()
 $('ui').hidden=true;$('loading').hidden=false;$('loading').querySelector('progress').hidden=true
 $('loading').querySelector('span').textContent=msg
}
// A submitted scene may still be waiting on the driver. Keep the UI
// responsive while finishing the first frame. Never stall the CPU with
// a blocking readback or wait forever on a mobile compositor.
async function firstFrame(gl){
 const marker=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
 if(!marker)return
 const until=performance.now()+1600
 try{
  gl.flush()
  while(performance.now()<until&&!gl.isContextLost()&&
        gl.clientWaitSync(marker,0,0)===gl.TIMEOUT_EXPIRED)
   await new Promise(ok=>setTimeout(ok,12))
 }finally{gl.deleteSync(marker)}
}
async function run(){
 const start=performance.now()
 const loadTimes={}
 function checkpoint(label){loadTimes[label]=Math.round(performance.now()-start)}
 const canvas=$('world')
 let renderer,session,loop,lost=false
 try{
  renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 }catch(e){console.error(e);fallback('需要 WebGL 2。请打开浏览器的图形加速，并用新版 Chrome 或 Edge 重新打开。');return}
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  lost=true
  loop?.lost();session?.save()
  fallback('图形显示已中断，正在尝试恢复。也可以重新载入或浏览对照图。')
 })
 canvas.addEventListener('webglcontextrestored',()=>location.reload())
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.outputColorSpace=T.SRGBColorSpace
 const camera=new T.PerspectiveCamera(53,innerWidth/innerHeight,.15,3600)
 const nav=createNavigator(camera,modeUI)
 checkpoint('webgl')
 await progress(.23,'铺设跑道与屋顶球场')
 let quality='auto',t=0
 const adaptive=autoQuality()
 const prepare=materials(uniforms)
 const lights=sunlight(renderer)
 const finishLight=prepareLighting(renderer,scene,uniforms)
 const near=nearSun(renderer,scene,uniforms)
 const optics=lens(renderer,scene,camera,uniforms)
 resize()
 const releaseMaterials=drawLib.prepareMaterials(optics.prepare)
 checkpoint('pavement')
 await sports(breathe)
 await progress(.77,'搭建南北教学区')
 architecture()
 await prepare
 // The road and its supporting masks are visible from every entry.
 for(const key of ['street','roadPhoto','stonePhoto','blockPhoto','grassPhoto']){
  renderer.initTexture(uniforms[key].value)
 }
 optics.prepare?.()
 checkpoint('structures')
 await progress(1.28,'搭建校门、圆顶与雕塑')
 await landmarks(breathe)
 optics.prepare?.()
 await progress(2.12,'连接坡道与庭院')
 await roadside(breathe)
 site.indexWalls()
 checkpoint('sculpture')
 await progress(2.62,'布置林荫坡道与鱼池')
 plant();await breathe();woodland();optics.prepare?.();checkpoint('woodland')
 await progress(3.01,'生成山地与城市远景')
 await terrain(breathe);hills();checkpoint('terrain')
 site.indexWalls();flush();checkpoint('batches')
 await progress(3.49,'计算天空与日照')
 await finishLight(optics.prepare,breathe)
 for(const key of ['silhouette','streetLight','granules'])renderer.initTexture(uniforms[key].value)
 checkpoint('lighting')
 await progress(3.82,'铺开云层与远山')
 const climate=environment(renderer,lights)
 const skyMap=climate.sky.u.uDomeSky.value
 if(skyMap.image?.complete)renderer.initTexture(skyMap)
 renderer.info.autoReset=false
 function resize(){
  if(quality!==$('quality').value)adaptive.reset()
  quality=$('quality').value
  const cap=quality==='high'?5100000:quality==='eco'?840000:2140000
  const max=quality==='high'?2.2:quality==='eco'?.95:1.6
  const ratio=Math.min(max,devicePixelRatio,Math.sqrt(cap/(innerWidth*innerHeight)))*(quality==='auto'?adaptive.output.factor:1)
  renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  if(nav.s.home)nav.home()
  if(loop&&$('atlas').open)ui.atlas.draw()
  loop?.invalidate()
 }
 const sight=visibility(scene,drawLib.solids,drawLib.fixedRoots)
 function prepareView(eye){
  const reflected=eye!==camera
  climate.update(eye,t,quality,!reflected)
  near(eye,quality,sight.casters,reflected)
 }
 function draw(dt){
  renderer.info.reset()
  const paused=$('manual').open||$('atlas').open||$('climate').open
  nav.update(paused?0:dt)
  updateGardenDoor(camera)
  const pending=reflectArt(renderer,camera,climate.state,quality,prepareView,sight)
  prepareView(camera)
  sight.main(camera,renderer.shadowMap.needsUpdate)
  optics.draw(quality)
  return pending
 }
 session=visitSession(nav,climate,camera)
 const ui=controls(nav,climate,session,camera,resize,capturePhoto(renderer,climate,draw,resize))
 loop=frameLoop(nav,ui,d=>t+=d,draw,adaptive,resize,()=>quality)
 addEventListener('resize',resize)
 addEventListener('pagehide',session.save)
 addEventListener('pageshow',loop.invalidate)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)session.save()})
 resize()
 ui.openPlace(true)
 addEventListener('hashchange',()=>{ui.openPlace();loop.invalidate()})
 checkpoint('controls')
 await progress(4.06,'准备光影与水面倒影')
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
  for(const program of programs)if(program.isReady?.())program.getAttributes?.()
  bar.value=Math.max(bar.value,4.06+.46*done/programs.length)
 },238)
 try{
  await Promise.all([optics.compile(),prepareGate(renderer,scene,sight,tour[0],camera.aspect,()=>quality)])
 }finally{clearInterval(pulse);releaseMaterials()}
 for(const program of renderer.info.programs)if(program.isReady?.())program.getAttributes?.()
 checkpoint('programs')
 await progress(4.59,'生成初始画面')
 draw(0);ui.update()
 checkpoint('draw')
 if(lost)return
 // Lay out the HUD under the loading photo while the GPU finishes.
 // Keep both the controls and the canvas inert until they can be used.
 const hud=$('ui'),gl=renderer.getContext()
 hud.inert=true;hud.hidden=false
 bar.value=4.86
 await firstFrame(gl)
 // The context may already be lost before its event is delivered.
 if(lost||gl.isContextLost())return
 checkpoint('frame')
 const app={renderer,camera,scene,site,drawLib,nav,climate,atlas:ui.atlas,ui,choices,stops,tour,trails,draw,resize,loadTimes,
   freeze:loop.freeze,tick(d){t+=d;draw(d);ui.update()},
   metrics(){return {...adaptive.output,quality,loop:loop.stats,dpr:renderer.getPixelRatio(),elapsed:performance.now()-start,...renderer.info.render}},
   set(v){climate.set(v);ui.refresh();draw(0)},
   visit(i){nav.visit(i);draw(0);ui.update()},
   view(a,b,fov){nav.view(a,b,fov);draw(0);ui.update()}
 }
 bar.value=bar.max
 canvas.inert=false
 $('loading').hidden=true;hud.inert=false
 window.campus=app
 loop.start()
}
run().catch(err=>{console.error(err);fallback('校园载入失败，建议用新版 Chrome 或 Edge 重新打开。')})

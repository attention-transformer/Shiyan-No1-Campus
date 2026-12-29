import * as T from 'three'
import {daylightAt,dailyTimes} from './sun.js'
import {daylight,skyDome} from './climate-sky.js'
import {scene,paint,surfaces,uniforms,addScenery} from './geometry.js'
import {lamps,random,clamp,mix,smooth,entry,gateLevel,gym,knoll} from './site.js'
import {sheltered} from './garage-plan.js'
import {colorWoodland} from './woodland.js'
import {followTrees,seasonTrees} from './nature.js'

export const choices={
 season:{spring:'春天',summer:'夏天',autumn:'秋天',winter:'冬天'},
 time:{dawn:'旭日',morning:'早晨',noon:'正午',afternoon:'下午',dusk:'黄昏',night:'深夜'},
 weather:{clear:'晴天',partly:'多云',cloudy:'阴天',fog:'薄雾',rain:'雨天',snow:'雪天'}
}
const settings={
 spring:[.98,1.45,-.019,1],summer:[1.03,.93,.032,1.16],autumn:[.68,1.62,.033,.88],winter:[.78,1.92,.008,.63]
}
function precipitation(){
 const rng=random(213),n=4900,positions=new Float32Array(n*3),rain=new Float32Array(n*6)
 for(let i=0;i<n;i++)positions.set([(rng()-.5)*46,rng()*29,(rng()-.5)*46],3*i)
 const pts=new T.BufferGeometry(),lines=new T.BufferGeometry()
 function attribute(g,a){g.setAttribute('position',new T.BufferAttribute(a,3).setUsage(T.DynamicDrawUsage))}
 attribute(pts,new Float32Array(n*3));attribute(lines,rain)
 const drops=new T.LineSegments(lines,new T.LineBasicMaterial({color:0xcceaff,opacity:.42,transparent:true,depthWrite:false}))
 const flake=new T.Points(pts,new T.PointsMaterial({color:0xffffff,size:.054,transparent:true,opacity:.9,depthWrite:false}))
 for(let o of [drops,flake]){o.frustumCulled=false;o.visible=false;scene.add(o)}
 let mode='clear'
 const wrap=(a,b)=>a-b*Math.floor(a/b)
 function under(x,z,y){
    if(sheltered(x,y,z))return true
   if(x>-11&&x<11&&z>-68&&z<-50.6&&y<14.7)return true
   const dx=x-knoll[0],dz=z-knoll[1]
   if(dx*dx+dz*dz<40.4&&y<knoll[2]+6.6)return true
   if(y<8.93&&x>20&&x<64&&z>60&&z<128){
     const [u,v]=gym.back(x,z)
     if(Math.abs(u)<21&&Math.abs(v)<30.3)return true
   }
   if(y<1&&z>224&&z<301){
    let [u,v]=entry.back(x,z)
    if((Math.abs(u)<4&&Math.abs(v-u*u*.0502)<.86||Math.abs(u)>3.84&&Math.abs(u)<6.75&&v>0&&v<3.57)&&y<gateLevel+7.7)return true
   }
   return false
 }
 return {
  set(v){mode=v;drops.visible=v==='rain';flake.visible=v==='snow'},
  update(camera,t,low){
    if(!drops.visible&&!flake.visible)return
    let falling=drops.visible,dist=clamp((camera.position.y+12)/70,1,4.7)
    const q=falling?lines:pts,a=q.attributes.position.array
    const count=Math.floor(n*(low?.42:1)*(falling?1:.61))
    q.setDrawRange(0,count*(falling?2:1))
    const eye=camera.position
    for(let i=0;i<count;i++){
      const j=i*3,k=falling?j*2:j
      const x=eye.x+(wrap(positions[j]+t*(falling?1.4:.38)-eye.x/dist,46)-23)*dist+(falling?0:Math.sin(t+i)*.49)
      const z=eye.z+(wrap(positions[j+2]-eye.z/dist,46)-23)*dist
      let y=eye.y+(19-wrap(positions[j+1]+t*(falling?15:2.1)+eye.y/dist,29))*dist
      if(under(x,z,y))y=-1200
      a[k]=x;a[k+1]=y;a[k+2]=z
      if(falling){a[k+3]=x+.037*dist;a[k+4]=y-.39*dist;a[k+5]=z}
    }
    q.attributes.position.needsUpdate=true
    flake.material.size=.061*dist
  }
 }
}
function nightLights(){
 const soft=paint(96,96,(g,w)=>{
  let grad=g.createRadialGradient(48,48,0,48,48,47)
  grad.addColorStop(0,'#fff9dd');grad.addColorStop(.12,'#ffe898a8');grad.addColorStop(.35,'#ffd4833f');grad.addColorStop(1,'#ffdb8900')
  g.fillStyle=grad;g.fillRect(0,0,w,w)
 })
 const group=new T.Group(),halo=new T.SpriteMaterial({map:soft,depthWrite:false,transparent:true,blending:T.AdditiveBlending})
 for(let [x,y,z] of lamps){
  const s=new T.Sprite(halo);s.position.set(x,y,z);s.scale.set(4,4,4);group.add(s)
 }
 addScenery(group)
 return t=>{group.visible=t>.1;halo.opacity=.94*t}
}
export function sunlight(renderer){
 const sun=new T.DirectionalLight(0xfff3d8,3.35),fill=new T.HemisphereLight(0xeaf5ff,0xb9af9b,1.45)
 scene.add(sun,sun.target,fill)
 sun.castShadow=true
 const size=renderer.capabilities.maxTextureSize>=4096&&innerWidth>780?4096:2048
 sun.shadow.mapSize.set(size,size)
 Object.assign(sun.shadow.camera,{left:-370,right:370,bottom:-370,top:370,near:15,far:1320})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.066;sun.shadow.bias=-.000071;sun.shadow.radius=1.6
 sun.target.position.set(-15,0,48)
 renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFSoftShadowMap
 scene.fog=new T.FogExp2(0xc1dbed,.0016)
 return {sun,fill}
}
export function environment(renderer,{sun,fill}){
 const sky=skyDome(scene)
 const rain=precipitation(),nightLightsUpdate=nightLights(),u=sky.u
 const state={season:'summer',time:'noon',weather:'clear',minute:763,manual:false}
 let treeStamp='',revision=0,applied=''
 let fog=.0014
 function set(opts){
  for(const k of Object.keys(choices))if(Object.hasOwn(choices[k],opts[k]))state[k]=opts[k]
  const {season,weather}=state
  if(Object.hasOwn(choices.time,opts.time))state.manual=false
  else if(Number.isFinite(opts.minute)){state.manual=true;state.minute=Math.round(clamp(opts.minute,0,1439))}
  if(!state.manual)state.minute=dailyTimes(season)[state.time]
  // Photometry depends on the instant, not on how that instant was set.
  const key=season+'/'+weather+'/'+state.minute
  if(key===applied){
   if(state.manual)state.time=daylightAt(season,state.minute).nearest
   return
  }
  applied=key
  revision++
  const sunState=daylightAt(season,state.minute)
  const {from,to,k,night,lights,light,moon,elevation}=sunState
  if(state.manual)state.time=sunState.nearest
  const A=daylight[from],B=daylight[to]
  const tone=i=>new T.Color(A[i]).lerp(new T.Color(B[i]),k)
  const power=mix(A[4],B[4],k),bounce=mix(A[5],B[5],k)
  const mist=weather==='fog'
  let over={clear:.05,partly:.354,cloudy:.697,fog:.546,rain:.93,snow:.88}[weather],snow=weather==='snow'?1:season==='winter'&&weather==='cloudy'?.3:0
  u.uTop.value.copy(tone(0)).lerp(new T.Color('#7c93a7').lerp(new T.Color('#172543'),night),over*.92)
  u.uLow.value.copy(tone(1)).lerp(new T.Color('#ccd4db').lerp(new T.Color('#172747'),night),over*.95)
  if(mist){
   const silver=new T.Color('#d3d1c9').lerp(new T.Color('#273648'),night)
   u.uLow.value.lerp(silver,.75);u.uTop.value.lerp(silver,.579)
  }
  u.uWarm.value.copy(tone(2));u.uNight.value=moon?1:0
  u.uSun.value.fromArray(light).normalize()
  u.uSeasonCloud.value.fromArray(settings[season]);u.uCover.value=over
  sun.position.copy(u.uSun.value).multiplyScalar(670).add(sun.target.position)
  sun.color.copy(u.uWarm.value).lerp(new T.Color('#d3e4f7'),over*.8)
  sun.intensity=power*(1-over*.87)*smooth(0,.105,Math.abs(elevation))*(moon?.61:1)
  fill.color.set('#d8e8f4').lerp(new T.Color('#a2b5e6'),night)
  fill.groundColor.set(snow?'#d7def1':'#c4b49c').lerp(new T.Color('#555e83'),night)
  fill.intensity=mix(bounce+.03,.67,night)*(1+over*.25)
  renderer.toneMappingExposure=1.116-.15*lights
  scene.fog.color.copy(u.uLow.value).multiplyScalar(1-.32*(1-night)*(1-over)*smooth(.19,.737,elevation))
  fog=mist?mix(.0108,.00875,night):mix(weather==='rain'?.00531:snow?.00451:weather==='cloudy'?.00314:weather==='partly'?.00205:.00142,.0022,night)
  uniforms.sunVector.value.copy(u.uSun.value);uniforms.sunColor.value.copy(sun.color)
  uniforms.hazeSky.value.copy(u.uLow.value);uniforms.inkSky.value.copy(u.uTop.value)
  uniforms.cloud.value=over;uniforms.landSeason.value=Object.keys(settings).indexOf(season)
  uniforms.wet.value=weather==='rain'?1:0
  uniforms.frost.value=snow
  uniforms.night.value=lights
  nightLightsUpdate(uniforms.night.value)
  for(const [m,r] of surfaces)m.roughness=weather==='rain'?.33:r
  if(treeStamp!==season+snow){seasonTrees(season,snow);colorWoodland(season,snow);treeStamp=season+snow}
  rain.set(weather)
  renderer.shadowMap.needsUpdate=true
 }
 function update(camera,t,quality,includePrecipitation=true){
  sky.mesh.position.copy(camera.position)
  followTrees(camera,sky,quality)
  uniforms.reflectionSteps.value=quality==='eco'?9:quality==='high'?25:21
  u.uWeatherDetail.value=quality==='eco'?0:quality==='high'?2:1
  u.uClock.value=t;uniforms.clock.value=t
  // The fog bank lies in the valley. An overview camera above it should
  // still resolve buildings below, even at the farthest tour station.
  const height=Math.max(0,camera.position.y)
  const layer=smooth(26,110,height)
  const upper=Math.min(fog*(state.weather==='clear'?.418:state.weather==='partly'?.732:1),.002968)
  scene.fog.density=mix(fog,upper,layer)*(1-clamp(height/333)*.591)
  if(includePrecipitation)rain.update(camera,t,quality==='eco')
 }
 set(state)
 return {set,update,state,sky,sun,get revision(){return revision}}
}

import * as T from 'three'
import {castLayer} from './visibility.js'
import {levelAt} from './site.js'

// A second, world-aligned shadow cascade for the player's immediate surroundings.
// Reposition only on a light-space texel grid. The two maps overlap for 12 metres.
export const fineShade=`
 uniform highp sampler2DShadow walkingShadow;
 uniform mat4 walkProject;
 uniform vec2 walkPitch;
 float walkVisibility(float coarse){
   if(walkPitch.y<=.0)return coarse;
   vec3 n=normalize(wN);
   float tilt=clamp(dot(n,sunVector),.0,1.);
   vec3 p=wPos+n*walkPitch.y*(1.17-.81*tilt);
   vec4 projected=walkProject*vec4(p,1.);
   vec3 uvz=projected.xyz*.5+.5;
   float d=max(abs(uvz.x-.5),abs(uvz.y-.5));
   float r=length(cameraPosition-wPos);
   float vis=(1.-smoothstep(23.,39.,r))*(1.-smoothstep(.35,.49,d));
   if(vis<=.0)return coarse;
   float spacing=walkPitch.x*.743;
   uvz.z-=(.0076+walkPitch.y*.17)*.001;
   float direct=textureLod(walkingShadow,uvz,0.)*.24;
   direct+=.19*textureLod(walkingShadow,uvz+vec3(.92,.34,0.)*spacing,0.);
   direct+=.19*textureLod(walkingShadow,uvz+vec3(-.34,.92,0.)*spacing,0.);
   direct+=.19*textureLod(walkingShadow,uvz-vec3(.92,.34,0.)*spacing,0.);
   direct+=.19*textureLod(walkingShadow,uvz-vec3(-.34,.92,0.)*spacing,0.);
   return mix(coarse,direct,vis);
 }
`
export const shadowChunk=T.ShaderChunk.lights_fragment_begin.replace(/getShadow\( directionalShadowMap\[ i \].*?\[ i \] \)/,'walkVisibility($&)')
export function nearSun(renderer,scene,u){
 const mobile=innerWidth<780||renderer.capabilities.maxTextureSize<4096
 const size=mobile?1024:2048,half=45
 const map=new T.DepthTexture(size,size,T.UnsignedIntType)
 map.compareFunction=T.LessEqualCompare
 map.minFilter=map.magFilter=T.LinearFilter
 const target=new T.WebGLRenderTarget(size,size,{depthTexture:map,format:T.RedFormat,stencilBuffer:false})
 // Allocate the compare texture even when the first frame starts above the cascade.
 const prior=renderer.getRenderTarget()
 renderer.setRenderTarget(target);renderer.clear();renderer.setRenderTarget(prior)
 const cam=new T.OrthographicCamera(-half,half,half,-half,.25,1000.25)
 cam.layers.set(castLayer)
 const saved=[]
 const material=new T.MeshDepthMaterial({colorWrite:false,side:T.DoubleSide})
 const projection=new T.Matrix4(),pitch=new T.Vector2(1/size,0)
 Object.assign(u,{walkingShadow:{value:map},walkProject:{value:projection},walkPitch:{value:pitch}})
 const previous=new T.Vector3(0,0,0),last=new T.Vector3(1e5,1e5,1e5)
 const row=new T.Vector3(),tex=half*2/size
 let disabled=false
 return function near(camera,quality,casters,probe=false){
   const eye=camera.position,sun=u.sunVector.value
   pitch.y=0
   if(disabled||quality==='eco'||u.night.value>.83||eye.y-levelAt(eye.x,eye.z)>39)return
   pitch.y=tex
   if(!probe&&last.distanceToSquared(eye)<81&&sun.distanceToSquared(previous)<1e-11)return
   last.copy(eye);previous.copy(sun)
   cam.position.copy(sun).multiplyScalar(500);cam.lookAt(0,0,0);cam.updateMatrixWorld()
   row.copy(eye).applyMatrix4(cam.matrixWorldInverse)
   row.x=Math.round(row.x/tex)*tex;row.y=Math.round(row.y/tex)*tex
   row.applyMatrix4(cam.matrixWorld)
   cam.position.add(row)
   cam.updateMatrixWorld()
   projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
   const shadow=renderer.shadowMap.needsUpdate
   const dest=renderer.getRenderTarget()
   try{
    // Keep all visibility gates live. Only casters can enter this view.
    // Reuse storage even during a continuous change of sunlight.
    for(let i=0;i<casters.length;i++){
      const o=casters[i]
      saved[i]=o.material
      o.material=o.customDepthMaterial||material
    }
    renderer.shadowMap.needsUpdate=false
    renderer.setRenderTarget(target);renderer.render(scene,cam)
   }catch(e){
    console.warn('近景阴影已降级',e);pitch.y=0;disabled=true
   }finally{
    renderer.setRenderTarget(dest)
    for(let i=0;i<saved.length;i++)casters[i].material=saved[i]
    renderer.shadowMap.needsUpdate=shadow
   }
 }
}

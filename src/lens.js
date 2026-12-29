import * as T from 'three'

// One linear radiance buffer for direct and reflected views. Both use the
// same material programs. Only the final full-screen triangle maps linear
// light to the actual display. The depth taps stay in metres when moving
// from a standing eye to the overview camera or changing the field of view.
const vertex=`
 varying vec2 coord;
 void main(){
  coord=position.xy*.5+.5;
  gl_Position=vec4(position,1.);
 }
`
const threshold=`
 varying vec2 coord;
 uniform sampler2D hdr;
 uniform vec2 texel;
 vec3 shoulder(vec2 uv){
   vec3 c=texture2D(hdr,uv).rgb;
   float lum=dot(c,vec3(.24,.67,.09));
   return min(c,vec3(7.0))*smoothstep(.969,2.81,lum);
 }
 void main(){
   vec2 d=texel*1.07;
   vec3 c=shoulder(coord+d)+shoulder(coord-d);
   d.x=-d.x;
   c+=shoulder(coord+d)+shoulder(coord-d);
   gl_FragColor=vec4(c*.25,1.);
 }
`
const blur=`
 varying vec2 coord;
 uniform sampler2D radiance;
 uniform vec2 horizontal;
 void main(){
  vec2 d=horizontal;
  vec3 c=vec3(0.);
  c+=texture2D(radiance,coord).rgb*.206;
  c+=(texture2D(radiance,coord+d*1.402).rgb+texture2D(radiance,coord-d*1.402).rgb)*.282;
  c+=(texture2D(radiance,coord+d*3.24).rgb+texture2D(radiance,coord-d*3.24).rgb)*.094;
  c+=(texture2D(radiance,coord+d*5.08).rgb+texture2D(radiance,coord-d*5.08).rgb)*.021;
  gl_FragColor=vec4(c,1.);
 }
`
const display=`
 varying vec2 coord;
 uniform sampler2D hdr,eyeDepth,glow;
 uniform vec2 texel,frustum,planes,vertical;
 uniform float ambient,bloom,dark,clarity,vista;
 float distanceAt(vec2 q){
   float z=textureLod(eyeDepth,q,0.).x;
   return planes.x/(1.+z*planes.y);
 }
 vec3 atPoint(vec2 q){
   return vec3((q-.5)*frustum,-1.)*distanceAt(q);
 }
 vec3 nearer(vec3 a,vec3 b){return abs(a.z)<abs(b.z)?a:b;}
 float obscurance(vec3 p,vec3 n,vec2 d,float r){
   vec3 v=atPoint(coord+d)-p;
   float a=dot(v,v);
   float t=max(dot(n,v)*inversesqrt(a+1e-6)-.096,0.);
   return t*max(0.,1.-a/(r*r))*smoothstep(.000024,.0016,a);
 }
 float contact(vec3 p){
   float z=-p.z;
   if(z>86.||z<.29||ambient<=0.)return 0.;
   vec2 x=vec2(texel.x,0.),y=vec2(0.,texel.y);
   vec3 a=nearer(atPoint(coord+x)-p,p-atPoint(coord-x));
   vec3 b=nearer(atPoint(coord+y)-p,p-atPoint(coord-y));
   vec3 n=normalize(cross(a,b));
   // Fixed orientations: no dither, temporal history or camera-space noise
   // to crawl over the paving and treads as the eye comes to a stop.
   float k=1./(frustum.y*z);
   float r=clamp(.645+.023*z,.58,1.48);
   float reach=clamp(r*k,texel.y*3.6,.089);
   vec2 v=vec2(texel.x/texel.y,1.)*reach;
   float total=0.;
   vec2 dir=vec2(.915,.403);
   mat2 turn=mat2(-.737369,.67549,-.67549,-.737369);
   for(int i=0;i<6;i++){
    float f=(float(i)+1.)/6.;
    vec2 d=v*dir*(.051+.884*f*f);
    total+=obscurance(p,n,d,r)+obscurance(p,n,-d,r);
    dir=turn*dir;
   }
   float edge=smoothstep(0.,.037,min(min(coord.x,coord.y),min(1.-coord.x,1.-coord.y)));
   return min(total*.124,.445)*ambient*(1.-smoothstep(35.,86.,z))*edge;
 }
 void main(){
   vec3 raw=max(texture2D(hdr,coord).rgb,vec3(0.));
   vec3 p=atPoint(coord);
   float occlusion=contact(p);
   float lum=dot(raw,vec3(.213,.715,.072));
   raw*=1.-occlusion*(1.-.43*smoothstep(.25,1.2,lum));
   // Small lens spread on bright sun glints, lamp heads and lit windows.
   if(bloom>.0){
    vec3 c=texture2D(glow,coord).rgb*.206;
    c+=(texture2D(glow,coord+vertical*1.402).rgb+texture2D(glow,coord-vertical*1.402).rgb)*.282;
    c+=(texture2D(glow,coord+vertical*3.24).rgb+texture2D(glow,coord-vertical*3.24).rgb)*.094;
    c+=(texture2D(glow,coord+vertical*5.08).rgb+texture2D(glow,coord-vertical*5.08).rgb)*.021;
    raw+=c*bloom;
   }
   // Very light highlight compression in the strongly chromatic sky.
   float blue=smoothstep(.069,.41,raw.b-raw.r)*smoothstep(.073,.78,raw.b);
   raw=mix(raw,vec3(lum),blue*(1.-dark)*.079*clarity);
   gl_FragColor=vec4(raw,1.);
   #include <tonemapping_fragment>
   float L=dot(gl_FragColor.rgb,vec3(.213,.715,.072));
   vec3 rgb=mix(vec3(L),gl_FragColor.rgb,.966+.017*dark+.056*vista);
   // Restrain veiling light in a wide, clear-day view. Weather and
   // evening light retain the softer response.
   gl_FragColor.rgb=clamp(rgb+(rgb-.31)*rgb*(1.-rgb)*(.132+.769*vista)*(1.-dark),.0,1.);
   #include <colorspace_fragment>
 }
`
function triangle(){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 return g
}
export function lens(renderer,scene,camera,land){
 const gl=renderer.getContext()
 const hdrOK=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float')
 if(!hdrOK)return {compile:()=>renderer.compileAsync(scene,camera),draw:()=>renderer.render(scene,camera)}
 const mobile=matchMedia('(pointer: coarse)').matches||innerWidth<720
 const targets={type:T.HalfFloatType,depthBuffer:false,stencilBuffer:false}
 const colorDepth=new T.WebGLRenderTarget(1,1,{...targets,depthBuffer:true,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
 const highlights=new T.WebGLRenderTarget(1,1,targets),soft=highlights.clone()
 const samples=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)
 const maxAA=Math.min(4,samples?.[0]??0)
 const lensCamera=new T.Camera(),quad=new T.Mesh(triangle(),new T.MeshBasicMaterial())
 quad.frustumCulled=false;quad.material.dispose()
 const size=new T.Vector2()
 const u={hdr:{value:colorDepth.texture},eyeDepth:{value:colorDepth.depthTexture},
  texel:{value:new T.Vector2()},frustum:{value:new T.Vector2()},planes:{value:new T.Vector2()},
  horizontal:{value:new T.Vector2()},vertical:{value:new T.Vector2()},radiance:{value:highlights.texture},glow:{value:soft.texture},
  ambient:{value:1},bloom:{value:0},dark:land.night,clarity:{value:1},vista:{value:0}}
 function program(fragmentShader,screen=false){
   return new T.ShaderMaterial({uniforms:u,vertexShader:vertex,fragmentShader,depthTest:false,depthWrite:false,toneMapped:screen})
 }
 const extract=program(threshold),blurH=program(blur),out=program(display,true)
 function setSize(quality){
   const {x:w,y:h}=renderer.getDrawingBufferSize(size)
   const aa=quality==='eco'||w*h>4200000||mobile&&w*h>1600000?0:maxAA
   if(w===colorDepth.width&&h===colorDepth.height&&aa===colorDepth.samples)return
   if(aa!==colorDepth.samples&&w===colorDepth.width&&h===colorDepth.height)colorDepth.dispose()
   colorDepth.samples=aa
   colorDepth.setSize(w,h)
   const W=Math.ceil(w/4),H=Math.ceil(h/4)
   soft.setSize(W,H);highlights.setSize(W,H)
   u.texel.value.set(1/w,1/h)
   u.horizontal.value.set(1/W,0);u.vertical.value.set(0,1/H)
 }
 let enabled=true,checked=false,cursor=0,finishing=false
 // Build the actual programs as soon as batches of real meshes exist.
 // The final all-scene pass remains authoritative, including late meshes,
 // invisible seasonal materials and drivers without parallel linking.
 function bind(){
  if(!enabled)return
  setSize('auto')
  renderer.setRenderTarget(colorDepth)
  if(!checked&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
   enabled=false;renderer.setRenderTarget(null);colorDepth.dispose()
  }
  checked=true
 }
 function prepare(object){
  if(!renderer.extensions.has('KHR_parallel_shader_compile'))return
  const group=object||new T.Group()
  if(!object){
   group.children=scene.children.slice(cursor).filter(o=>!o.isLight)
   cursor=scene.children.length
  }
  bind()
  try{
   renderer.compile(group,camera,scene)
   if(enabled&&!finishing){
    finishing=true
    // The three full-screen passes are outside the scene graph.
    for(const material of [extract,blurH,out]){
     if(material===out)renderer.setRenderTarget(null)
     quad.material=material
     renderer.compile(quad,lensCamera)
    }
   }
  }finally{renderer.setRenderTarget(null)}
 }
 function compile(){
  bind()
  try{return renderer.compileAsync(scene,camera)}
  finally{renderer.setRenderTarget(null)}
 }
 function pass(target,m){
  quad.material=m
  renderer.setRenderTarget(target)
  renderer.render(quad,lensCamera)
 }
 function draw(quality){
  if(!enabled){renderer.render(scene,camera);return}
  setSize(quality)
  const tangent=Math.tan(camera.fov*Math.PI/360)*2
  u.frustum.value.set(tangent*camera.aspect,tangent)
  u.planes.value.set(camera.near,camera.near/camera.far-1)
  u.ambient.value=quality==='eco'?0:quality==='high'?1.09:.974
  u.bloom.value=quality==='eco'?0:.063+land.night.value*.109
  u.clarity.value=1-land.cloud.value
  u.vista.value=T.MathUtils.smoothstep(camera.position.y,31,98)*T.MathUtils.smoothstep(land.sunVector.value.y,.31,.82)*u.clarity.value*(1-land.night.value)
  try{
   renderer.setRenderTarget(colorDepth)
   renderer.render(scene,camera)
   if(u.bloom.value>0){
    pass(highlights,extract);pass(soft,blurH)
   }
   pass(null,out)
  }finally{renderer.setRenderTarget(null)}
 }
 return {compile,prepare,draw}
}

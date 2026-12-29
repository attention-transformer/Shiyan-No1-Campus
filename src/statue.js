import * as T from 'three'
import {PI,TAU,random,south,S} from './site.js'
import {scene,mesh,metal,greenery,stucco,uniforms} from './geometry.js'
import {monument,treesInPlaza} from './plaza.js'

// One local reflection probe at the sculpture. Captured when first approaching it
// or when switching weather, never on every animation frame.
const env={value:null},live={value:0}
let probe=null,cached='',detail='',lastUpdate=-Infinity
export const polished=new T.MeshStandardMaterial({color:0xb5c0cb,metalness:.80,roughness:.194})
polished.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{artCube:env,live,night:uniforms.night})
 s.fragmentShader='uniform samplerCube artCube;uniform float live,night;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 R=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
  float ridge=.08+.14*sin(7.*R.z)+.11*cos(23.*R.x);
  vec3 sky=mix(vec3(.29,.25,.18),vec3(.54,.76,1.),smoothstep(-.16,.14,R.y));
  sky=mix(sky,vec3(.048,.12,.082),smoothstep(-.22,-.06,R.y)*(1.-smoothstep(ridge,ridge+.03,R.y)));
  float glint=pow(1.-max(.0,dot(normal,normalize(vViewPosition))),2.);
  vec3 ref=mix(sky*(1.-night*.88),textureCube(artCube,R).rgb,live);
  outgoingLight=outgoingLight*.53+ref*(.916+.26*glint);
  #include <opaque_fragment>`)
}
// A sun refresh can happen inside the first cube face. The sculpture
// must keep casting a shadow without ever sampling its own reflection.
const silhouette=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false})
function reflects(o){
 return o.material!==polished&&!o.isReflector&&o.name!=='园中水面'&&!o.isSprite&&!o.isPoints&&!o.isLine
}
export function reflectArt(renderer,camera,state,quality,prepareView,sight){
 const [x,z]=south(...monument)
 const key=state.season+state.weather+state.minute
 // Eco and distant views reuse a valid image if available. A previously
 // cached snow or night sky must not leak into a different environment.
 if(quality==='eco'||Math.hypot(camera.position.x-x,camera.position.z-z,camera.position.y-S)>79){
  live.value=Number(key===cached)
  return
 }
 if(key===cached&&detail===quality){live.value=1;return}
 if(state.manual&&performance.now()-lastUpdate<118)return true
 const size=renderer.capabilities.maxTextureSize>=4096?256:128
 if(!probe){
   const type=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
   const target=new T.WebGLCubeRenderTarget(size,{type,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
   probe=new T.CubeCamera(.1,2900,target)
   env.value=probe.renderTarget.texture
 }
 // Reflected leaves, sky and nearby shadows must be computed at the
 // actual sculpture. The direction of approach must not change the image.
 probe.position.set(x,S+3.8,z)
 prepareView(probe)
 const hidden=[],casters=[]
 scene.traverse(o=>{
  if(!o.visible||reflects(o))return
  if(renderer.shadowMap.needsUpdate&&o.material===polished&&o.castShadow){
   casters.push(o);o.material=silhouette
  }else{hidden.push(o);o.visible=false}
 })
 try{
   sight.probe(probe,renderer.shadowMap.needsUpdate)
   probe.update(renderer,scene)
   cached=key;detail=quality;live.value=1;lastUpdate=performance.now()
 }finally{
   hidden.forEach(o=>o.visible=true)
   casters.forEach(o=>o.material=polished)
 }
}
const steel='#dce4ec',rng=random(714901)
function location(geo,p,label,m=polished){
 const o=mesh(geo,m)
 o.position.set(p.f.x,p.y,p.f.z);o.rotation.y=-p.f.a;o.name=label
 return o
}
const v=a=>new T.Vector3(...a)
function figures(p){
 const pos=[],tri=[]
 function ringed(list,n=9){
   let prev=null,ref=null
   const centers=list.map(l=>v(l.slice(0,3)))
   for(let i=0;i<list.length;i++){
     const P=centers[i],t=centers[Math.min(list.length-1,i+1)].clone().sub(centers[Math.max(0,i-1)]).normalize()
     if(!ref||Math.abs(t.dot(ref))>.98)ref=Math.abs(t.z)<.81?v([0,0,1]):v([1,0,0])
     const x=t.clone().cross(ref).normalize(),z=x.clone().cross(t).normalize();ref=z
     const [a,b,c,w,d=w,k=0]=list[i],first=pos.length/3
     for(let j=0;j<n;j++){
       const theta=k+j*TAU/n
       const l=P.clone().addScaledVector(x,w*Math.cos(theta)).addScaledVector(z,d*Math.sin(theta))
       pos.push(l.x,l.y,l.z)
       if(prev!==null){
         let A=prev+j,B=prev+(j+1)%n,C=first+j,D=first+(j+1)%n
         tri.push(A,C,B,B,C,D)
       }
     }
     if(i===0)for(let j=2;j<n;j++)tri.push(first,first+j-1,first+j)
     if(i===list.length-1)for(let j=2;j<n;j++)tri.push(first,first+j,first+j-1)
     prev=first
   }
 }
 function limb(a,b,c,r,hand,foot=false){
   const dims=foot?[[0,.98],[.28,1.17],[.72,.94],[1,.66],[1.32,.79],[1.81,.47],[2,.456]]:[[0,1.085],[.38,1.05],[.87,.775],[1,.72],[1.29,.799],[1.92,.433],[2,.45]]
   ringed(dims.map(([s,k])=>{
    const pt=s<=1?v(a).lerp(v(b),s):v(b).lerp(v(c),s-1)
    return [...pt.toArray(),r*k,r*k*1.08,s*.164]
   }))
   if(hand){
    let rad=r*(foot?.61:.65)
    const points=[[0,.81],[.38,1.07],[.75,1.04],[1,.216]].map(([s,k])=>[...v(c).lerp(v(hand),s).toArray(),rad*k,rad*k*.598])
    ringed(points,7)
    if(!foot){
      const mid=v(c).lerp(v(hand),.58)
      ringed([[...c,.036],[mid.x-.073,mid.y+.012,mid.z+.057,.02]],5)
    }
   }
 }
 function head(x,y,z,s=1,inv=1){
   const map=a=>a.map(([u,v,w,r,d])=>[x+u*s,y+v*s*inv,z+w*s,r*s,d*s])
   ringed(map([[0,-.28,.06,.066,.094],[0,-.211,.064,.129,.139],[0,-.124,.019,.177,.198],[0,.024,-.013,.206,.206],[0,.174,-.033,.182,.18],[0,.239,-.042,.117,.126],[0,.296,-.044,.019,.016]]),11)
   ringed(map([[0,-.112,.194,.046,.029],[0,-.071,.219,.041,.051],[0,.031,.163,.023,.04]]),5)
   ringed(map([[0,.024,-.091,.206,.193],[0,.137,-.037,.219,.214],[0,.242,-.04,.162,.154],[0,.317,-.069,.036,.043]]),10)
   for(let k of [-1,1])ringed(map([[k*.191,-.069,.014,.022,.031],[k*.212,-.011,.014,.039,.044],[k*.195,.072,.015,.017,.029]]),6)
 }
 // The high athlete rises shoulder-first from the curving steel ribbon.
 ringed([[-1.43,3.72,.12,.196,.215],[-1.38,3.92,.14,.362,.281],[-1.28,4.14,.155,.33,.26,.21],[-1.22,4.32,.175,.237,.213],[-1.06,4.56,.20,.299,.234],[-.932,4.85,.222,.428,.283,.25],[-.87,5.02,.222,.449,.27],[-.814,5.16,.226,.294,.169],[-.747,5.24,.231,.126,.13],[-.673,5.43,.242,.13,.127]],10)
 head(-.61,5.57,.254)
 limb([-1.51,3.92,.31],[-.91,2.827,.63],[-1.79,3.13,.46],.22,[-1.812,2.79,.5],true)
 limb([-1.286,3.91,-.032],[-1.11,2.94,-.255],[-.45,2.1,-.208],.218,[-.157,2.212,-.124],true)
 limb([-1.191,4.998,.201],[-1.122,5.969,.132],[-1.071,6.796,.09],.152,[-1.114,7.034,.082])
 limb([-.559,5.049,.18],[.223,5.843,.31],[.892,6.485,.315],.15,[1.169,6.658,.34])
 // The second athlete is inverted, one hand resting on the globe.
 ringed([[1.436,4.48,-.09,.2,.18],[1.468,4.321,-.085,.345,.263,.29],[1.476,4.16,-.05,.338,.269],[1.465,3.926,-.028,.276,.222],[1.58,3.805,.03,.291,.226,.1],[1.66,3.563,.09,.443,.278],[1.714,3.36,.142,.452,.312],[1.779,3.258,.161,.31,.244],[1.821,3.15,.197,.139,.124],[1.846,3.00,.255,.127,.127]],9)
 head(1.892,2.808,.284,.997,-1)
 limb([1.453,4.287,.104],[.58,4.83,.23],[-.314,4.981,.147],.223,[-.539,4.978,.199],true)
 limb([1.397,4.35,-.218],[.172,5.28,-.32],[-.429,6.703,-.247],.241,[-.92,6.9,-.33],true)
 limb([1.409,3.407,.123],[.982,2.619,.53],[.736,1.892,.632],.162,[.52,1.778,.65])
 limb([2.014,3.396,.129],[2.64,4.081,.137],[2.896,3.412,.288],.165,[3.022,3.296,.313])
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setIndex(tri);geom.computeVertexNormals()
 // Blend face and vertex normals to retain the hammered steel facets seen at ground level.
 const surface=geom.toNonIndexed(),smooth=surface.attributes.normal.clone()
 surface.computeVertexNormals()
 const out=surface.attributes.normal
 for(let i=0;i<out.count;i++){
  let n=new T.Vector3().fromBufferAttribute(out,i).lerp(new T.Vector3().fromBufferAttribute(smooth,i),.57).normalize()
  out.setXYZ(i,n.x,n.y,n.z)
 }
 location(surface,p,'广场雕塑 · 双人像')
}
function star(p,scale){
 const shape=new T.Shape()
 for(let i=0;i<10;i++){
  let r=scale*(i%2?.39:1),a=TAU*i/10
  i?shape.lineTo(Math.sin(a)*r,Math.cos(a)*r):shape.moveTo(0,r)
 }
 shape.closePath()
 const geo=new T.ExtrudeGeometry(shape,{depth:.085,bevelSegments:1,bevelThickness:.052,bevelSize:.023})
 location(geo,p,'广场雕塑 · 星')
}
export function sculpture(p){
 p.cyl(0,.188,0,2.81,.386,'#adb3af')
 p.cyl(0,.396,0,2.829,.094,'#d0d4cd')
 p.cyl(0,.46,0,2.55,.075,'#3e5425',greenery)
 for(let k=0;k<145;k++){
  const a=TAU*k*.618034,r=1.36+1.06*rng()
  p.ball(r*Math.cos(a),.658+rng()*.133,r*Math.sin(a),.61,.425,.57,['#41531f','#425b24','#667d2e','#537022'][k%4],greenery,false)
 }
 p.cyl(0,.544,0,1.395,.24,'#c1bcae')
 p.box(0,.752,0,2.086,.19,1.76,steel,polished)
 p.block(0,0,5.09,5.09,0,7.64)
 location(new T.SphereGeometry(.812,40,22),p.at(0,0,0,1.629),'广场雕塑 · 球')
 for(let i=0;i<5;i++){
   location(new T.TorusGeometry(.815,.011,5,45),p.at(0,0,i*PI/5,1.629),'球面焊缝')
 }
 figures(p)
 star(p.at(-1.096,.12,-.061,7.192),.307)
 star(p.at(-.768,.25,.162,7.043),.264)
 star(p.at(.51,.677,.365,1.884),.241)
}
export function planters(p){
 const wood='#785232'
 for(const [x,z,h,type,kind] of treesInPlaza){
   const q=p.at(x,z)
   if(!kind){
    q.box(0,.015,0,1.54,.03,1.54,'#24544c',stucco,false)
    for(let j=0;j<3;j++){
     const a=j*TAU/3
     q.beam([.71*Math.sin(a),.01,.71*Math.cos(a)],[0,1.78,.0],.024,'#6a5d45',metal,false,false)
    }
    continue
   }
   const R=kind===1?1.834:1.405,n=kind===1?64:52
   q.cyl(0,.155,0,R,.31,'#bdb8a4')
   q.cyl(0,.315,0,R-.351,.04,'#52483d',greenery,false)
   for(let i=0;i<n;i++){
     const a=i*TAU/n,b=(i+1)*TAU/n
     const isWood=Math.cos(3*a+.82)>-.03
     const r=R-.204
     const seat=q.at(r*Math.sin(a),r*Math.cos(a),-a)
     seat.box(0,.375,0,r*TAU/n-.007,.104,.446,isWood?wood:'#e3e2d5',isWood?metal:stucco,false)
   }
   q.block(0,0,R*1.81,R*1.81,0,.46)
   if(x===3.2){
     q.cyl(0,1.33,0,.195,2.57,'#614d3b',stucco)
     q.cyl(0,.429,0,.198,.88,'#e3d9cb',stucco)
     for(let i=0;i<8;i++){
       let a=2.4*i,t=1.35+rng()*.87
       let upper=[t*Math.sin(a),2.65+.92*rng(),t*Math.cos(a)]
       q.beam([0,1.2+.11*i,0],upper,.071,'#53402f')
       for(let j=0;j<5;j++){
        let top=[upper[0]+rng()-.5,upper[1]+.72*rng(),upper[2]+rng()-.5]
        q.beam(upper,top,.02,'#574334')
        q.ball(...top,.71,.42,.63,'#527730',greenery)
       }
     }
   }
 }
}

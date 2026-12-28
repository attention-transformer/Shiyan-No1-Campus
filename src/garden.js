import * as T from 'three'
import {boundReflection} from './water-view.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {Pen,pen,scene,mat,mesh,metal,stucco,stone,glass,bulbs,uniforms,greenery,paint} from './geometry.js'
import {south,S,PI,TAU,random,lamps,clamp} from './site.js'
import {hedgerow} from './roadside.js'
import wallBytes from '../assets/gardenwall.glb'
import sunshade from '../assets/parasolv.glb'
const ivory='#e3dfd4',brick='#a77e6c',wood='#734f3d'
const rng=random(75)
function bench(q,length=2.72){
 for(let i=0;i<4;i++)q.box(0,.51,(i-1.5)*.135,length,.086,.124,wood,stucco,false)
 for(const u of [-.4,.4])q.box(u*length,.245,0,.156,.45,.52,'#473d37')
 q.block(0,0,length,.52,0,.57)
}
function arbor(p){
 const q=p.at(14,86.5,PI/2)
 for(let j=0;j<2;j++){
  const a=q.at(0,4.36*j)
  for(let side of [-1,1]){
   a.box(side*2.94,1.84,0,2.18,.14,.61,ivory)
   a.block(side*2.89,0,3.69,.42,0,3.66)
   a.box(side*4.65,1.96,0,.44,3.95,.55,ivory)
  }
  a.box(0,3.68,0,9.91,.27,.7,ivory)
  a.box(0,3.92,0,10.16,.24,.82,'#a7a596')
 }
 for(let side of [-1,1]){
   q.box(side*4.64,3.58,2.04,.38,.42,5.94,ivory)
   bench(q.at(side*4.11,2.19,PI/2),3.41)
 }
 for(let j=0;j<14;j++)q.box(-4.51+j*.69,4.07,2.2,.13,.26,6.52,ivory)
 for(let i=0;i<3;i++){
  const q=p.at(13.06+1.82*i,80.82)
  q.cyl(0,1.66,0,.149,3.35,ivory,stucco)
 }
 for(let i=0;i<4;i++)p.box(14.97,3.42+i*.032,79.9-i*.98,6.2,.19,.23,ivory)
}
export function rimBand(p,plan,width,level,thickness,col){
 // Continuous mitred coping. Sharing a cut edge keeps intersections off the top surface.
 const inset=(j,d)=>{
  const n=plan.length,a=plan[(j+n-1)%n],b=plan[j],c=plan[(j+1)%n]
  const N=(a,b)=>new T.Vector2(b[1]-a[1],a[0]-b[0]).normalize()
  const s=N(a,b),t=N(b,c),v=s.clone().add(t).multiplyScalar(d/(1+s.dot(t)))
  return new T.Vector2(b[0]+v.x,-b[1]-v.y)
 }
 const shape=new T.Shape(plan.map((q,i)=>inset(i,width*.5)))
 shape.holes.push(new T.Path(plan.map((q,i)=>inset(i,-width*.5)).reverse()))
 const geo=new T.ExtrudeGeometry(shape,{steps:1,depth:thickness-.024,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2})
 geo.rotateX(-PI/2)
 const o=mesh(geo,mat(col))
 o.name='水池石岸';o.rotation.y=-p.f.a;o.position.set(p.f.x,p.y+level+.012,p.f.z)
}
function pool(p){
 const plan=[[-8.4,-4.96],[4.7,-4.96],[4.7,-2.38],[8.2,-2.38],[8.2,5.3],[1.5,5.3],[1.5,3.35],[-6.9,3.35],[-8.4,1.2]]
 reflectedWater(p,plan,.32,'园中水面')
 stoneApron(p,plan)
}
export function reflectedWater(p,plan,waterLevel,name){
 const shape=new T.Shape(plan.map(([x,z])=>new T.Vector2(x,-z)))
 const waterGeo=new T.ShapeGeometry(shape)
 const ref=new Reflector(waterGeo,{textureWidth:864,textureHeight:512,clipBias:.001,multisample:0})
 const [X,Z]=p.f()
 ref.position.set(X,p.y+waterLevel,Z);ref.rotation.set(-PI/2,-p.f.a,0,'YXZ')
 ref.name=name
 Object.assign(ref.material.uniforms,{clock:uniforms.clock,wet:uniforms.wet,night:uniforms.night})
 ref.material.vertexShader=`
  varying vec4 vUv;varying vec3 vWorld;uniform mat4 textureMatrix;
  void main(){
    vWorld=(modelMatrix*vec4(position,1.)).xyz;
    vUv=textureMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`
 ref.material.fragmentShader=`
  varying vec4 vUv;varying vec3 vWorld;
  uniform sampler2D tDiffuse;
  uniform float clock,wet,night;
  void main(){
    vec2 p=vWorld.xz;
    vec2 scale=fwidth(p);
    float pixel=max(scale.x,scale.y);
    float w1=sin(4.5*p.x+.73*clock+3.22*p.y+1.3*sin(p.y*1.83))*(1.-smoothstep(.12,.43,pixel));
    float w2=cos(17.36*p.y-1.45*clock+p.x*.41)*(1.-smoothstep(.044,.152,pixel));
    float w3=sin(31.2*p.x-23.8*p.y+1.98*clock)*(1.-smoothstep(.022,.071,pixel));
    vec2 wobble=vec2(w2+.9*w1,w1-.74*w2+w3*.5)*(.0019+wet*.0043);
    vec3 reflection=texture2D(tDiffuse,vUv.xy/vUv.w+wobble).rgb;
    float grazing=1.-clamp(normalize(cameraPosition-vWorld).y,0.,1.);
    vec3 color=vec3(.043,.097,.064)*(1.-.82*night)*(.84+.072*w1+.05*w2);
    if(vWorld.x< -196.){
      // Shaded green under the trees, warmer amber at the shallow lobe.
      float silt=smoothstep(-32.2,-22.,p.y);
      color=mix(vec3(.049,.093,.045),vec3(.148,.142,.049),silt)*(.78+.047*w1+.037*w2)*(1.-.898*night);
    }
    // As the reflection camera turns off, move continuously to a muted
    // broad sky reflection. A previous close-up cannot leak into a drone shot.
    float farView=smoothstep(75.,96.,length(cameraPosition-vWorld));
    reflection=mix(reflection,vec3(.212,.326,.458)*(1.-night*.954),farView);
    float fresnel=vWorld.x< -196.?.091+.675*grazing*grazing:.275+.5*grazing*grazing;
    vec3 result=mix(color,reflection*vec3(.759,.86,.827),fresnel);
    gl_FragColor=vec4(result,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
 boundReflection(ref,uniforms,name.includes('智苑')?47:96)
 scene.add(ref)
 return ref
}
function stoneApron(p,plan){
 rimBand(p,plan,.39,-.06,.44,'#a2a491')
 rimBand(p,plan,.50,.376,.121,'#ccd0be')
 for(let i=0;i<plan.length;i++){
  const [a,b]=plan[i],[x,z]=plan[(i+1)%plan.length],q=p.at((x+a)/2,(z+b)/2,Math.atan2(z-b,x-a)),l=Math.hypot(x-a,z-b)
  const tiles=Math.ceil(l/1.43)
  for(let j=1;j<tiles;j++)q.box(l*(j/tiles-.5),.495,0,.009,.006,.48,'#989482',stone,false)
  q.block(0,0,l,.52,0,.5)
 }
 p.block(-1.45,-.87,13.58,8.04,0,.4)
 p.block(5.02,1.81,6.45,6.72,0,.4)
 for(let i=0;i<28;i++){
   const u=rng()*2.5-6.6,v=rng()*2.84-2.53
   p.cyl(u,.337+rng()*.012,v,.114+rng()*.16,.018,i%3?'#697d3f':'#7d954b',greenery,false,.13)
   if(i%10===0)for(let j=0;j<6;j++){
    let a=j*PI/3
    p.ball(u+Math.sin(a)*.055,.415,v+Math.cos(a)*.055,.12,.13,.073,'#febfd5',stucco,false,-a,.29)
   }
 }
}
function lantern(q){
 const [x,z]=q.f()
 q.cyl(0,1.52,0,.046,3.12,'#313b30')
 q.cyl(0,.29,0,.102,.6,'#475145')
 q.cyl(0,3.37,0,.19,.48,'#e4e1cd',bulbs)
 q.cyl(0,3.65,0,.29,.094,'#293730')
 q.cyl(0,3.07,0,.23,.13,'#354644')
 q.block(0,0,.19,.19)
 lamps.push([x,S+3.32,z])
}
export async function garden(asset){
 const p=new Pen(south,S),q=p.at(14,86.5,PI/2)
 const masonry=mat(ivory)
 await Promise.all([asset(wallBytes,q,masonry),asset(wallBytes,q.at(0,4.36),masonry),...[[-12,79],[-11,95],[7,97]].map(([u,v])=>asset(sunshade,p.at(u,v),masonry))])
 for(const [u,v] of [[-12,79],[-11,95],[7,97]]){
  const seat=p.at(u,v)
  seat.cyl(0,.16,0,1.12,.35,'#bfbcaf',stucco);seat.cyl(0,.38,0,1.36,.15,'#dbd0bb',stucco)
  seat.block(0,0,2.14,2.12)
  for(let k=0;k<10;k++){
    const a=k*TAU/10
    seat.beam([0,2.75,0],[2.24*Math.sin(a),2.91,2.24*Math.cos(a)],.048,'#9f9c90',stucco)
  }
 }
 arbor(p);pool(p.at(.08,86.54))
 for(const [x,z] of [[-11,86],[11,80.447],[-5,95],[19,97]])lantern(p.at(x,z))
 for(const [x,z,len] of [[-4,79,9],[-3,92.25,10],[17,94.3,8],[-13,89,5]])hedgerow(p.at(x,z),len,.77,.51)
 for(const [x,z,a] of [[-3,80.531,0],[14,99,0],[-17,84,PI/2],[17,80.521,0]])bench(p.at(x,z,a))
}

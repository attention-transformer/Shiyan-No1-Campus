// D7 shows a broken vertical sheet, a short second fall at the ledge,
// and small white jets on the two connected sides of the pond. The
// visitor confirmed they still run. Flow speed is for animation.
import * as T from 'three'
import {mesh,uniforms,metal} from './geometry.js'
import {TAU,random} from './site.js'
import {waterLevel as level} from './wisdom-plan.js'

// Local to the water, from the far rim to the return at the stair wall.
export const outlets=[[-4.658,.556],[-3.637,.948],[-1.353,1.042],[7.306,1.554]]
const drop=[-.469,.974]
const loci=[drop,...outlets]
const timed=`
 uniform float clock,night;
 float value2(vec2 p) {
  vec3 a=fract(p.xyx*vec3(.1013,.1171,.1031));
  a+=dot(a.zxy,a.xyz+21.24);
  return fract((a.x+a.z)*a.y);
 }
 float turbulence(vec2 p) {
  vec2 lo=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(value2(lo),value2(lo+vec2(1.,0.)),f.x),mix(value2(lo+vec2(0.,1.)),value2(lo+1.),f.x),f.y);
 }
`
const finish=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`
const curtainVertex=`
 uniform float clock;
 attribute vec2 travel;
 varying vec3 flow;
 void main(){
  flow=vec3(uv,travel.y);
  vec3 p=position;
  float t=travel.x-clock;
  p.z+=sin(uv.x*37.+t*16.)*(.006+uv.y*.037)*travel.y;
  p.x+=.017*sin(uv.x*19.+t*23.)*uv.y;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`
const curtainFragment=timed+`
 varying vec3 flow;
 void main(){
  vec2 f=flow.xy;
  float u=f.x,v=f.y;
  float fall=sqrt(v+.002)-clock*(flow.z<.6?1.91:1.386);
  float aa=min(.6,fwidth(u)*2.);
  float column=turbulence(vec2(27.*u,fall*2.4));
  float wave=turbulence(vec2(u*72.+1.68*column,fall*8.6));
  float fine=turbulence(vec2(u*137.,fall*27.));
  float breaks=mix(.23*column+.49*wave+.28*fine,.50,aa);
  float trim=min(u,1.-u);
  float mask=smoothstep(.0,.07,trim+.163*(wave-.616));
  float weight=smoothstep(.24,.774,breaks+.133*v);
  float glint=.58*weight+.41*pow(column,6.)+.19*v;
  vec3 tint=mix(vec3(.129,.274,.32),vec3(.961,.983,1.),glint)*(1.-.87*night);
  float alpha=mask*(.087+.546*weight)*min(1.,.976+flow.z);
  if(alpha<.009)discard;
  gl_FragColor=vec4(tint,alpha);
`+finish
const sprayVertex=`
 uniform float clock;
 attribute vec3 impulse;
 attribute vec3 bead;
 varying vec3 speck;
 void main(){
  float t=fract(bead.y+clock/bead.x);
  float d=t*bead.x;
  vec3 p=position+impulse*d-vec3(0.,4.905*d*d,0.);
  vec4 mv=modelViewMatrix*vec4(p,1.);
  vec2 v=(modelViewMatrix*vec4(impulse-vec3(0.,9.81*d,0.),0.)).xy;
  vec2 tangent=normalize(v+vec2(0.,.0001));
  float w=bead.z*clamp(-mv.z*.14,1.,2.46);
  mv.xy+=w*(uv.x*vec2(tangent.y,-tangent.x)+uv.y*tangent*(1.+min(2.43,length(v)*.376)));
  speck=vec3(uv,(1.-smoothstep(.79,.999,t))*.623);
  gl_Position=projectionMatrix*mv;
 }`
const sprayFragment=`
 uniform float night;
 varying vec3 speck;
 void main(){
  float a=1.-dot(speck.xy,speck.xy);
  if(a<.0)discard;
  gl_FragColor=vec4(vec3(.693,.845,.912)*(1.-.855*night),a*speck.z);
`+finish
function flowMesh(q,name,attrs,indices,vert,frag){
 const g=new T.BufferGeometry()
 for(const [key,[size,array]] of Object.entries(attrs))g.setAttribute(key,new T.Float32BufferAttribute(array,size))
 g.setIndex(indices)
 g.computeBoundingSphere();g.boundingSphere.radius+=1.2
 const m=new T.ShaderMaterial({uniforms:{clock:uniforms.clock,night:uniforms.night},transparent:true,side:T.DoubleSide,depthWrite:false,vertexShader:vert,fragmentShader:frag})
 m.forceSinglePass=true
 const o=mesh(g,m,false,false)
 o.position.set(q.f.x,q.y,q.f.z);o.rotation.y=-q.f.a;o.name=name
 return o
}
export function wisdomFlow(q){
 const rng=random(13810)
 const pos=[],tex=[],time=[],tri=[]
 function cascade(x,y,z,land,end,width,type){
  const n=36,m=23,T=Math.sqrt(2*(y-land)/9.81)
  const len=pos.length/3
  for(let j=0;j<=m;j++){
   const t=j/m
   for(let i=0;i<=n;i++){
     const k=i/n,s=k-.5,ray=Math.sin(13*k)+.57*Math.cos(37*k)
     const u=x+s*width*(1.-.18*t+.148*t*t)+.038*t*ray
     pos.push(u,y-(y-land)*t*t+.036*ray,z+(end-z)*t+.053*ray)
     tex.push(k,t*t);time.push(T*t,type)
     if(i&&j){
       const a=len+j*(n+1)+i,b=a-n-1
       tri.push(b-1,b,a-1,b,a,a-1)
     }
   }
  }
 }
 // The upper lip overhangs the slot. The lower apron catches and
 // restarts the flow, rather than accelerating twice through the rock.
 cascade(-.627,4.247,-.504,1.996,.203,1.595,1)
 cascade(-.445,2.128,.107,level-.081,drop[1],1.136,.46)
 flowMesh(q,'智苑 · 两级跌水',{position:[3,pos],uv:[2,tex],travel:[2,time]},tri,curtainVertex,curtainFragment)
 const beads=[],v=[],uv=[],velocity=[],idx=[]
 function water(x,y,z,vx,vy,vz,r,target=level){
   const duration=(vy+Math.sqrt(vy*vy+19.62*(y-target)))/9.81
   const phase=rng(),i=v.length/3
   for(const [u,w] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     v.push(x,y,z);velocity.push(vx,vy,vz);beads.push(duration,phase,r);uv.push(u,w)
   }
   idx.push(i,i+1,i+2,i+2,i+3,i)
 }
 for(const [x,z] of outlets){
   q.cyl(x,.32,z,.023,.527,'#9ba8a3',metal)
   q.cyl(x,.564,z,.046,.081,'#706960',metal)
   q.cyl(x,.609,z,.022,.018,'#333830',metal,false)
   for(let j=0;j<76;j++){
     const a=TAU*rng(),speed=.139+rng()*.497
     water(x,.611,z,Math.cos(a)*speed,1.358+.891*rng(),Math.sin(a)*speed,.006+.009*rng())
   }
 }
 for(let i=0;i<156;i++){
   const a=rng()*TAU,sp=.168+rng()*.733
   water(drop[0]+(rng()-.5)*.973,level+.021,drop[1]+rng()*.129,Math.cos(a)*sp,.586+rng()*1.92,Math.sin(a)*sp+.342,.011+.024*rng())
   if(i%2===0)water(-.604+(rng()-.5)*1.382,2.095,.205,.64*(rng()-.5),rng()*1.663,.27+rng()*.61,.012+.017*rng(),1.976)
 }
 const drops=flowMesh(q,'智苑 · 池中喷水与落水飞沫',{position:[3,v],uv:[2,uv],impulse:[3,velocity],bead:[3,beads]},idx,sprayVertex,sprayFragment)
 drops.renderOrder=2
}
// Feed the real impact positions back into the pond water material.
// Reflections, highlights, foam and nozzle spray all see the same clock.
export const splash=`
 vec2 disturbance=waterFromWorld*(a-waterOrigin);
 float aerated=.0;
 ${loci.map(([x,z],i)=>`{
   vec2 ds=disturbance-vec2(${x.toFixed(4)},${z.toFixed(4)});
   ${i===0?'ds.x*=.456;':''}
   float r=length(ds);
   float influence=1.-smoothstep(.035,${i===0?'1.10':'.68'},r);
   float wave=cos(r*41.-clock*11.21);
   vec2 radial=ds/max(.014,r);
   grad+=influence*(wave*radial*1.19+detail*.86);
   float fleck=noise21(floor(38.*ds+vec2(t,-t)*4.));
   aerated+=influence*influence*(.426+.083*wave+.23*fleck)*${i===0?'1.13':'.54'};
  }`).join('\n')}
`


import * as T from 'three'
import {PI,TAU,random} from './site.js'
import {mesh,uniforms} from './geometry.js'

// The shrub bowing over the left-hand rocks has a different silhouette
// from the short creepers on the roadside. Its outer twigs follow a
// parabolic tip, then the small leaves hang down in pairs.
export function pendantCrown(q){
 const r=random(733524),v=[],color=[],ix=[]
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 const palettes=['#699437','#a2bc50','#599042','#759e48','#6b963a','#8fae50']
 const green=palettes.map(c=>new T.Color(c))
 const brown=new T.Color('#755238')
 const vertex=(p,c,a=1)=>{
   v.push(...p.toArray());color.push(a*c.r,a*c.g,a*c.b)
 }
 const Y=V(0,1,0)
 const unit=a=>V(Math.sin(a),0,Math.cos(a))
 const blade=(p,direction,rot,scale,c,light)=>{
   const n=v.length/3
   const b=unit(rot),nrm=V(Math.sin(rot+PI*.5),.3,Math.cos(rot+PI*.5))
   const end=p.clone().addScaledVector(direction,scale)
   const mid=p.clone().lerp(end,.459).addScaledVector(Y,scale*.121)
   for(const [u,w,l] of [[0,0,.83],[1,-.178,.901],[1,0,1.117],[1,.178,.88],[2,0,1.13]]){
    const a=u===0?p:u===1?mid.clone().addScaledVector(nrm,w*scale).addScaledVector(b,Math.abs(w)*scale*.478):end
    vertex(a,c,light*l)
   }
   ix.push(n,n+1,n+2,n,n+2,n+3,n+1,n+4,n+2,n+2,n+4,n+3)
 }
 const twig=(a,b,radius,col)=>{
  const n=v.length/3,d=b.clone().sub(a).normalize(),cross=d.clone().cross(V(.935,.047,.394)).normalize()
  const other=d.clone().cross(cross)
  for(let j=0;j<3;j++){
    const off=cross.clone().multiplyScalar(radius*Math.sin(j*TAU/3)).addScaledVector(other,radius*Math.cos(j*TAU/3))
    vertex(a.clone().add(off),col)
    vertex(b.clone().addScaledVector(off,.95),col)
    const f=n+2*j,k=n+2*((j+1)%3)
    ix.push(f,k,k+1,k+1,f+1,f)
  }
 }
 for(let j=0;j<122;j++){
  const a=j*2.39996+.32*r(),radius=1.346+.824*r(),top=5.36+.57*r()
  const centre=V(-4.894,top,-5.882),out=unit(a),side=unit(a+PI*.5)
  const length=1.589+1.361*r()-.205*Math.cos(a*5.3)
  const steps=15+Math.floor(length*5.5),ks=r()*TAU,L=(.73+.431*r())
  function path(t){
   const reach=.249+.816*(1-Math.exp(-t*6.31))
   return centre.clone().addScaledVector(out,radius*reach+.055*Math.cos(t*7.6+ks))
    .addScaledVector(side,.037*Math.sin(t*14+ks)+.187*t*t*Math.cos(ks))
    .addScaledVector(Y,.476*Math.sin(Math.min(t*4.61,Math.PI))-length*t**1.265+.039*Math.cos(t*8.12+ks))
  }
  let h=path(0)
  for(let k=1;k<=steps;k++){
   const t=k/steps,p=path(t),d=p.clone().sub(h)
   twig(h,p,.0037+.0083*(1-t),brown)
   const b=.92*Math.cos(1.173*k+a)
   for(let s of [-1,1]){
    const off=a+b+s*(.678+.827*r())
    const dir=unit(off).multiplyScalar(.523+r()*.536).addScaledVector(Y,.14-.581*r()-.552*t)
    const size=(.106+r()*.112)*(1.22-.64*t)
    blade(h.clone().addScaledVector(d,r()*.73),dir,off,size,green[Math.floor(r()*6)],L*(1.22-.521*t))
   }
   h=p
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(ix);g.computeVertexNormals()
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms)
  s.fragmentShader='uniform float night,frost,landSeason;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight+=diffuseColor.rgb*vec3(.264,.298,.262)*(1.-night);
   outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.28,.687,.73),smoothstep(1.39,2.88,landSeason));
   outgoingLight+=vec3(.34,.43,.56)*frost*smoothstep(.52,.96,abs(normal.y))*(1.-night);
   #include <opaque_fragment>`)
 }
 const o=mesh(g,m,false,true)
 o.name='鱼池左侧 · 下垂枝梢'
 o.position.set(q.f.x,q.y,q.f.z)
 o.rotation.y=-q.f.a
}

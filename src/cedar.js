import * as T from 'three'
import {random,TAU,H,ground,ridge,trees,northGate} from './site.js'
import {pen,paint,uniforms} from './geometry.js'
import {fish} from './fish-plan.js'

// The pointed, open horizontal sprays stand out behind the pool in
// both M2614 and M944. Use layered boughs rather than a solid cone.
const rnd=random(403195)
function sprayTexture(){
 return paint(464,672,(g,w,h)=>{
  g.translate(.5*w,.977*h)
  g.strokeStyle='#423930';g.lineCap='round'
  function twig(x,y,u,v,width,c){
   g.lineWidth=width;g.strokeStyle=c;g.beginPath()
   g.moveTo(x,y);g.lineTo(u,v);g.stroke()
  }
  const L=.946*h,days=['#789874','#99b385','#657e64','#8b9972','#d1cf9f','#babad7']
  function cluster(x,y,angle,len,t){
    const u=x+len*Math.sin(angle),v=y-len*Math.cos(angle)
    twig(x,y,u,v,1.236,'#657051')
    const n=Math.ceil(len*.632)
    for(let i=0;i<n;i++){
      const k=i/n,d=(.379+.974*rnd())*(21-11*k)*(1-.33*t)
      const a=angle+(.324+.948*rnd())*(i%2?1:-1)
      const X=x+k*(u-x),Y=y+k*(v-y)
      const c=days[Math.min(5,Math.floor(rnd()*4+(k+t)*.89))]
      twig(X,Y,X+Math.sin(a)*d,Y-Math.cos(a)*d,1.12+2.35*rnd(),c)
    }
  }
  for(let i=0;i<39;i++){
    const t=(i+.23)/39,shape=1-.906*t**1.68
    const x=9*Math.sin(t*5.05)+3.2*Math.sin(t*15.7),y=-L*t
    twig(x,y,9*Math.sin((t+.027)*5.05)+3.2*Math.sin((t+.027)*15.7),y-L*.027,8.1-6*t,'#645341')
    for(let s of [-1,1]){
      if(rnd()<.114)continue
      const a=s*(.776+.606*rnd()-.392*t),len=w*shape*(.247+.18*rnd())
      const u=len*Math.sin(a),v=-len*Math.cos(a)
      twig(x,y,x+u,y+v,3.97-2.5*t,'#635638')
      for(let j=0;j<=11;j++){
       const k=(j+rnd())/12
       const dx=x+u*k,dy=y+v*k-8.9*Math.sin(k*3.14)
       cluster(dx,dy,a+s*(j%2?-.781:.631),(.6+.62*rnd())*(26+.147*len)*(1-.637*k),t)
      }
    }
    cluster(x,y,rnd()-.5,52*(1-.476*t),t)
  }
 })
}
function tier(){
 const g=new T.PlaneGeometry(1,1,4,5),p=g.attributes.position,v=g.attributes.uv,n=g.attributes.normal
 for(let i=0;i<p.count;i++){
  const w=v.getX(i)-.5,d=v.getY(i),a=.123*Math.sin(3.14*d)
  p.setXYZ(i,w,-.244*d-a+.047*Math.sin(7*d+w)-.319*w*w,d)
  n.setXYZ(i,w*.95,.78,.43-d*.32)
 }
 const map=sprayTexture()
 map.anisotropy=4
 const m=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.248,alphaToCoverage:true})
 m.name='上坡道 · 雪松'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms)
  s.fragmentShader='uniform float night,frost,landSeason;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
   normal=normal*faceDirection;
  `).replace('#include <opaque_fragment>',`
   outgoingLight+=diffuseColor.rgb*.151*(1.-night);
   float snow=smoothstep(.152,.97,vMapUv.y)*frost;
   outgoingLight=mix(outgoingLight,vec3(.712,.781,.824)*(1.-.945*night),snow*.824);
   #include <opaque_fragment>
  `)
 }
 return [g,m]
}
export function cedars(wood){
 const [bough,leaves]=tier()
 function tree(x,z,y,h,w,close=false){
  const q=pen.at(x,z,rnd()*TAU,y),trunk=h*(.0079+.003*rnd())
  const bark='#bab09e'
  q.cyl(0,h*.213-.115,0,trunk,h*.526,bark,wood,true)
  q.limb([0,h*.422,0],[.038,h,0],trunk*.894,bark,wood)
  const gate=x< -291&&z< -104
  const start=gate?.221+rnd()*.047:.16+rnd()*.142,count=gate?17:close?15:13
  for(let k=0;k<count;k++){
    const t=k/count,H=h*(start+t*(1-start))
    const n=gate?(t<.732?9:7):(t<.748?6:5)
    for(let i=0;i<n;i++){
     const a=TAU*i/n+2.3*k+rnd()*.683
     const length=w*(.629+rnd()*.456)*(.145+.855*(1-t)**(gate?.685:.83))
     const rise=-.163+.41*rnd()-.083*t
     const width=length*(.565+.264*rnd())
     const p=q.at(0,0,a,H+.092*rnd())
     const col=new T.Color().setHSL(.251+rnd()*.104,.123+rnd()*.188,.32+t*.27+.074*rnd())
     if(gate)col.multiplyScalar(.573)
     p.put(bough,0,0,0,width*(gate?1.35:1),length*(.61+.46*rnd()),length,col,leaves,k%3===1,0,rise,0)
     if(close&&k<12&&i%2===0)p.limb([0,0,0],[0,length*(-rise*.62-.223),length*.694],trunk*.271,bark,wood,true)
    }
  }
  const tip=q.at(0,0,rnd()*TAU,h*.936)
  for(let i=0;i<4;i++)tip.put(bough,0,0,0,w*.128,w*.172,w*.233,'#709866',leaves,false,TAU*i/4,-.88)
  trees.push([x,z,h,3])
  if(!close)q.block(0,0,trunk*1.888,trunk*1.888,-.16,h,'trunk')
 }
 // Inner edge of the wall, rooted in the planting shelf behind the rockery.
 for(const [u,v,t,w] of [[-6.931,-3.917,7.74,1.832],[-2.975,-7.408,9.646,2.032],[.53,-10.896,9.142,2.132],[4.028,-13.929,8.429,1.428],[6.434,-15.691,7.4,1.283]]){
   tree(...fish(u,v),H+.423,t,w,true)
 }
 // Tall, tiered cedars over the low pink wall and behind the forecourt.
 for(const [u,v,h,w] of [[7.67,-3.618,13.77,4.551],[11.22,-3.871,14.92,5.27],[16.772,-3.81,15.75,4.782],[22.175,-4.05,12.32,4.03],
  [-4.726,-22.52,13.865,3.82],[-1.109,-24.349,14.25,4.572],[2.361,-25.142,14.96,3.689],[5.731,-24.314,12.09,3.641],[10.8,-26.08,15.85,4.941],[16.424,-26.721,13.784,4.431],[22.546,-28.11,14.9,4.818]]){
   const [x,z]=northGate(u,v)
   tree(x,z,ground(x,z)-.214,h,w)
 }
 let next=241
 for(const s of ridge.sections){
   if(s.t<next||s.t>374)continue
   const [x,,z]=s.point(-8.51-4.04*rnd())
   next=s.t+5.114+3.813*rnd()
   tree(x,z,ground(x,z)-.442,8.613+rnd()*8.93,2.672+rnd()*2.976)
 }
}

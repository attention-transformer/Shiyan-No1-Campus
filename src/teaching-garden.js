import * as T from 'three'
import {PI,S,TAU,south,random} from './site.js'
import {greenery,stone,Pen,mesh,mat,tune} from './geometry.js'
import {lawn} from './groundcover.js'
import {throughGrass,walkWidth,flowers,lawnBounds} from './teaching-garden-plan.js'
const r=random(381987)
const leaves=['#47642e','#556b28','#637431','#708139','#55642a']
const bud=new T.IcosahedronGeometry(.534,0)
const leafblade=new T.BufferGeometry()
{
 const pos=[],ids=[]
 for(let j=0;j<11;j++){
  const t=j*.1,w=(1.031-t)*.089+.013
  for(const side of [-1,1])pos.push(w*side,.295*Math.sin(t*PI*.94)+.138*t,t)
  if(j){
   const k=j*2
   ids.push(k-2,k,k-1,k-1,k,k+1)
  }
 }
 leafblade.setAttribute('position',new T.Float32BufferAttribute(pos,3));leafblade.setIndex(ids);leafblade.computeVertexNormals()
}
export function cycad(q,s,sample=r){
 q.cyl(0,.16*s,0,.118*s,.323*s,'#6d593b',stone)
 for(let i=0;i<25;i++){
   const k=i/25,a=i*2.39996,b=s*(.713+.374*sample()-.46*k)
   q.put(leafblade,0,.191*s,0,s,b,b,['#264d24','#375d2d','#517729'][i%3],greenery,false,a,-k*.966)
   q.beam([0,.231*s,0],[-Math.sin(a)*b*.58,.27*s+.328*b+.32*k,Math.cos(a)*b*.58],.012*s,'#8c8e43',greenery,false,false)
 }
}
function thinWalk(p){
 const verts=[],tri=[],tint=[]
 const sides=throughGrass.map(([u,v],i)=>{
   const [a,b]=throughGrass[Math.max(0,i-1)],[c,d]=throughGrass[Math.min(throughGrass.length-1,i+1)]
   const f=.5*walkWidth/Math.hypot(c-a,d-b)
   return [-1,1].map(s=>[u-(d-b)*f*s,.012,v+(c-a)*f*s])
 })
 const white=new T.Color('#ccc6b9')
 for(let j=0;j<sides.length-1;j++){
   const k=verts.length/3,a=sides[j],b=sides[j+1]
   const fraction=j%2===0?.982:1
   verts.push(...a[0],...a[1],...b[0].map((t,i)=>t*fraction+a[0][i]*(1-fraction)),...b[1].map((t,i)=>t*fraction+a[1][i]*(1-fraction)))
   tri.push(k,k+1,k+2,k+1,k+3,k+2)
   const tone=white.clone().multiplyScalar(.843+.143*r())
   for(let j=0;j<4;j++)tint.push(...tone)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 g.setIndex(tri);g.computeVertexNormals()
 const road=mesh(g,tune(mat(0xffffff,{vertexColors:true,side:T.DoubleSide}),'ground'),false)
 road.name='楼间花园 · 草坪窄弯道'
 road.position.set(p.f.x,p.y,p.f.z);road.rotation.y=-p.f.a
}
export function teachingGarden(){
 const p=new Pen(south,S)
 thinWalk(p)
 const [l,right,t,b]=lawnBounds
 for(let i=0;i<457;i++){
   const u=l+.31+r()*(right-l-.62),v=t+.31+r()*(b-t-.62)
   if(throughGrass.some(([x,z])=>Math.hypot(x-u,z-v)<1.045))continue
   lawn(p,u,v,.573,.407,2,.067,.173)
 }
 const shades=['#fff4b1','#f5b1a5','#fab247','#de7771','#f8f4e9']
 flowers.forEach(([x,z,k],j)=>{
   const n=11+Math.round(18*r())
   for(let i=0;i<n;i++){
     const a=r()*TAU,rad=k*Math.sqrt(r()),h=.159+r()*.241
     const u=x+Math.cos(a)*rad,v=z+.671*Math.sin(a)*rad,shade=leaves[Math.floor(r()*leaves.length)]
     if(throughGrass.some(([a,b])=>Math.hypot(u-a,v-b)<.971))continue
     const width=.226+.353*r()
     if(i%4===0)p.ball(u,.116,v,width,.279,width*.83,shade,greenery,false)
     for(let m=0;m<5;m++)p.put(leafblade,u,0,v,.481,h,.253,shade,greenery,false,a+1.256*m,-r())
     if(r()<.794){
       p.beam([u,.031,v],[u+.016,h,v],.007,shade,greenery,false,false)
       for(let m=0;m<5;m++)p.put(bud,u+.048*Math.cos(m*1.256),h,v+.048*Math.sin(m*1.256),.079,.036,.079,shades[j%5],stone,false)
       p.put(bud,u,h+.014,v,.06,.046,.06,'#d7a23b',stone,false)
     }
   }
 })
}

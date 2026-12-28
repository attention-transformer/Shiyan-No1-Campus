import * as T from 'three'
import {underBuilding} from './neighborhood.js'
import {regHeight,canopyScale} from './region.js'
import {paint,scene,pen,mat} from './geometry.js'
import {ground,topography,random,TAU,PI,south,inCampus,onRoad,smooth,trees,crownDist,sightCrown} from './site.js'
// Foliage beyond the accessible paths has its own distant silhouettes and lighting.
// The plates sit at static angles, so nothing rotates in lockstep with the viewer.
const rng=random(13143)
const m=new T.MeshLambertMaterial({color:0xffffff,alphaTest:.22,side:T.DoubleSide,alphaToCoverage:true})
m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
    objectNormal=normalize(vec3((uv.x-.5)*1.24,(uv.y-.5)*.95+.48,.52));`)
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
   vec3 nUp=mat3(viewMatrix)*vec3(0.,1.,0.);
   normal=normalize(normal*faceDirection*.37+nUp*.79);`)
   .replace('#include <map_fragment>',`#include <map_fragment>
    diffuseColor.rgb=pow(max(vec3(.0004),diffuseColor.rgb),vec3(.87));`)
}
const clusters=[]
let tone
function crownImage(){
 return paint(384,384,(g,w,h)=>{
   const dot=(x,z,r,c)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,z,r*.76,r,rng()*PI,0,TAU);g.fill()
   }
   let b=[]
   for(let j=0;j<163;j++){
    let a=j*2.398,r=148*Math.sqrt(rng())
    const x=185+Math.sin(a)*r,z=191+Math.cos(a)*r
    b.push([x,z,14+rng()*19,116+rng()*83+.17*(x-z)])
   }
   b.sort((a,b)=>b[1]-a[1])
   for(let [x,y,r,c] of b){
    let level=70+.32*c
    dot(x,y,r,'rgb('+level+','+level+','+level+')')
    for(let j=0;j<169;j++){
     const a=rng()*TAU,rad=r*Math.sqrt(rng())*1.24
     const dx=Math.cos(a)*rad,dy=Math.sin(a)*rad
     const v=Math.min(255,c+53*(rng()-.5)-dy*.97+dx*.52)
     dot(x+dx,y+dy,.76+rng()*2.9,'rgb('+v+','+v+','+v+')')
    }
   }
 })
}
function stand(x,y,z,h,w,base=0){
 if(crownDist(x,z)<9.1)return
 if(underBuilding(x,z,3.25))return
 const limit=sightCrown(x,z,y,h);w*=limit/h;h=limit
 const tint=new T.Color().setHSL(.164+rng()*.066,.44+rng()*.32,.145+rng()*.114)
 const t=rng()*PI
 for(let i=0;i<3;i++){
   const a=i*PI*.5+t,side=i===2?-.24:-.8-rng()*.36
   clusters.push([x,y+h*(.49+i*.068),z,w*(i===2?1.2:1.5),i===2?h*1.16:w*1.24,side,a,tint])
 }
}
export function woodland(){
 m.map=crownImage()
 for(let j=0;j<16600;j++){
   let x=rng()*701-350,z=rng()*628-234
   const [u,v]=south.back(x,z)
   if(x< -332&&z< -107&&z> -157)continue
   if(inCampus(x,z)||u>-113&&u<136&&v>-62&&v<155||onRoad(x,z,6.1)||x>-5&&x<70&&z>47&&z<175)continue
   if(z>202&&x>43&&x<253&&z<281&&v<154)continue
   if(x< -248&&z>80&&rng()<.55)continue
   if(x> -89&&x< -39&&z<103&&z>49&&rng()<.45)continue
   let height=5+rng()*11
   if(onRoad(x,z,11.2))continue
   if(onRoad(x,z,16.2))height*=.72
   if(z>80&&x< -60)height*=.89
   if(x>-105&&x<-55&&z<147&&z>52)height*=.54
   if(x>-48&&x<-15&&z<134&&z>56)height*=1.26
   stand(x,ground(x,z),z,height,height*(.74+.37*rng()))
 }
 for(let i=0;i<1200;i++){
  let x=rng()*196-54,z= -74-rng()*111
  if((x>52&&z> -99)||(x<91&&z> -77))continue
  let h=rng()*8.1+8.4
  stand(x,ground(x,z),z,h,h*.86)
 }
 for(let i=0;i<360;i++){
  let x=-58-rng()*150,z=58+rng()*99
  if(onRoad(x,z,10.25))continue
  stand(x,ground(x,z),z,(x>-105&&x<-55?.58:1)*(5+rng()*9),7+rng()*5.1)
 }
 // Fill the apron with lower planting and city trees instead of leaving a hard seam.
 for(let i=0;i<3600;i++){
  let a=TAU*rng(),x=410*Math.cos(a),z=336*Math.sin(a),s=.99+rng()*.48
  const q=Math.max(Math.abs(x)/360,Math.abs(z)/320)
  x/=q;z/=q
  const h=6+7*rng(),v=regHeight(x*s,z*s+80)
  if(x*s< -332&&z*s+80< -94&&z*s+80> -164&&x*s> -383)continue
  stand(x*s,v-.8,z*s+80,h,h*.86)
 }
 for(let i=0;i<7700;i++){
  const angle=TAU*rng(),r=394+830*rng(),x=r*Math.cos(angle),z=r*Math.sin(angle)
  if(Math.abs(x)<367&&Math.abs(z-80)<324||rng()>.123+.97*canopyScale(x,z))continue
  const y=regHeight(x,z),size=7+11*rng()
  stand(x,y-1.78,z,size,size*1.11)
 }
 const data=new Map()
 for(let a of clusters){
  const key=100*Math.floor(a[0]/194)+Math.floor(a[2]/194)
  if(!data.has(key))data.set(key,[])
  data.get(key).push(a)
 }
 const geo=new T.PlaneGeometry(),tmp=new T.Object3D()
 for(const batch of data.values()){
   const obj=new T.InstancedMesh(geo,m,batch.length)
   batch.forEach(([x,y,z,w,h,tilt,a,c],i)=>{
    tmp.position.set(x,y,z);tmp.rotation.set(tilt,a,0,'YXZ');tmp.scale.set(w,h,1);tmp.updateMatrix()
    obj.setMatrixAt(i,tmp.matrix);obj.setColorAt(i,c)
   })
   obj.name='周边林地';obj.receiveShadow=true;obj.computeBoundingSphere();scene.add(obj)
 }
 clusters.length=0
}
export function colorWoodland(season,snow){
 m.color.set({spring:'#d9ffc1',summer:'#a4c2ac',autumn:'#eeb564',winter:'#ac9470'}[season]).multiplyScalar(1.29)
 m.emissive.set('#d8e3eb');m.emissiveIntensity=snow*.18
}

// Forecourt boulders. Section profiles based on three different historic
// photographs. Current exact centre, size and calligraphic strokes are inferred.
import * as T from 'three'
import yuan from '../assets/yuanRock.glb'
import zhi from '../assets/zhiRock.glb'
import meng from '../assets/mengRock.glb'
import {H,S,PI,TAU,south,random} from './site.js'
import {pen,Pen,paint,textureGrain,mat,stucco,greenery} from './geometry.js'
import {hedgerow} from './roadside.js'
const rnd=random(516)
function etching(name,ht){
 const map=paint(1024,576,(g,w,h)=>{
   const tint=g.createLinearGradient(0,0,32,h)
   tint.addColorStop(0,'#dddcd3');tint.addColorStop(.54,'#b9b6aa');tint.addColorStop(1,'#938975')
   g.fillStyle=tint;g.fillRect(0,0,w,h)
   for(let j=0;j<29800;j++){
     const r=rnd()*1.82+.33
     g.fillStyle=rnd()<.52?'rgba(68,54,41,.16)':'rgba(255,255,249,.33)'
     g.fillRect(rnd()*w,rnd()*h,r*1.63,r)
   }
   g.font='bold 222px "STKaiti","KaiTi","SimSun",serif'
   g.textAlign='center';g.textBaseline='middle'
   Array.from(name).forEach((c,i)=>{
     const x=(i?.667:.342)*w,y=h*(1-ht)
     g.fillStyle='#e8e1d0';g.fillText(c,x+1,y+4)
     g.fillStyle='#61211d';g.fillText(c,x-2,y-4)
     g.fillStyle='#c12823';g.fillText(c,x,y)
   })
   textureGrain(g,w,h,38)
 })
 return mat(0xffffff,{map,roughness:.88})
}
async function place(asset,bytes,q,name,height,color){
 const root=await asset(bytes,q,etching(name,height))
 // Planar UVs from the oriented mesh. Cull lettering on the back of the stone.
 root.updateWorldMatrix(true,true)
 const toLocal=root.matrixWorld.clone().invert()
 root.traverse(o=>{
   if(!o.isMesh)return
   o.name=name+'题石'
   const M=toLocal.clone().multiply(o.matrixWorld)
   const g=o.geometry,v=new T.Vector3(),pos=g.attributes.position
   const uv=[]
   for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i).applyMatrix4(M)
    uv.push(v.z>.017?.5+v.x/2.365:.043,Math.min(.986,Math.max(.021,(v.y+.092)/1.26)))
   }
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 })
 q.block(0,0,2.17,1.03,-.15,1.08)
 // Low curb and a dark hedge at the base, clear of the walking surface.
 q.box(0,.058,0,3.965,.163,1.836,'#65713d',greenery,false)
 q.box(0,.103,.967,4.04,.221,.143,'#b2b1a7',stucco)
 hedgerow(q.at(0,.716),3.88,.41,.327,color,false)
 for(let s of [-1,1]){
   q.box(s*1.964,.11,0,.137,.219,1.90,'#b4b1a6',stucco,false)
   hedgerow(q.at(s*1.62,-.067,PI/2),1.53,.57,.477,color,false)
 }
 q.block(0,0,4.02,2.02,-.1,.41)
}
export async function oldStones(asset){
 const s=new Pen(south,S)
 const plum=['#6e2938','#6e4147','#5d272f']
 await Promise.all([
  place(asset,yuan,s.at(-18.15,79.86,2.051),'源苑',.568,['#3f542d','#627835','#565739']),
  place(asset,zhi,s.at(-100.31,27.98,PI*.5),'智苑',.528,plum),
  place(asset,meng,pen.at(-233.032,-66.6,-PI/2,H),'梦苑',.463,plum)
 ])
}

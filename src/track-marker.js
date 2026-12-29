import * as T from 'three'
import {TessellateModifier} from 'three/addons/modifiers/TessellateModifier.js'
import {random,TAU,trackStone} from './site.js'
import {pen,paint,mat,tune,greenery} from './geometry.js'
import {lawn} from './groundcover.js'
import rock from '../assets/diligence.glb'
// Engraved marker on the inside of the bend, visible in D69 and also in
// the student sketch M76. The exact location after construction is estimated.
function granite(){
 const r=random(296715)
 const tex=paint(1024,640,(g,w,h)=>{
   g.fillStyle='#b1b6b9';g.fillRect(0,0,w,h)
   for(let i=0;i<23303;i++){
    const x=w*r(),y=h*r(),k=.3+25*r()**7
    g.fillStyle=r()<.5?'#28323d2a':'#f1f1ec47'
    g.beginPath();g.ellipse(x,y,k,k*.583,r()*TAU,0,TAU);g.fill()
   }
   for(let i=0;i<42;i++){
    let x=w*r(),y=h*r()
    g.strokeStyle=i%3?'#20283955':'#f0f1ea80';g.lineWidth=.8+r()*1.7
    g.beginPath();g.moveTo(x,y)
    for(let j=0;j<18;j++){x+=23*r()-8;y+=r()*21-6;g.lineTo(x,y)}
    g.stroke()
   }
   g.font='bold 152px "STKaiti","KaiTi","SimSun",serif';g.textBaseline='middle';g.textAlign='center'
   Array.from('天道酬勤').forEach((ch,i)=>{
    const x=w*(.5+.17*(i-1.5)),y=h*(.514+[.017,-.015,-.005,.011][i])
    g.save();g.translate(x,y);g.scale(.96,1.268);g.rotate((i%2?.009:-.015))
    g.fillStyle='#d8d7cd';g.fillText(ch,1,4)
    g.fillStyle='#421e24';g.fillText(ch,-1,-4)
    g.fillStyle='#9f292e';g.fillText(ch,0,1)
    g.restore()
   })
   const a=g.getImageData(0,0,w,h)
   for(let i=0;i<a.data.length;i+=4){
    const k=(r()-.5)*63
    for(let j=0;j<3;j++)a.data[i+j]+=k
   }
   g.putImageData(a,0,0)
 })
 return tune(mat('#ffffff',{map:tex,roughness:.896,bumpMap:tex,bumpScale:.012}),'ground')
}
export async function trackMarker(asset){
 const p=pen.at(...trackStone,-.374,.047)
 const root=await asset(rock,p,granite())
 root.updateWorldMatrix(true,true)
 const M=root.matrixWorld.clone().invert()
 const v=new T.Vector3()
 root.traverse(o=>{
  if(!o.isMesh)return
  const local=M.clone().multiply(o.matrixWorld),back=local.clone().invert()
  const shape=new TessellateModifier(.112,10).modify(o.geometry)
  const pos=shape.attributes.position,uv=new T.BufferAttribute(new Float32Array(pos.count*2),2)
  for(let k=0;k<pos.count;k++){
   v.fromBufferAttribute(pos,k).applyMatrix4(local)
   const x=v.x,y=v.y,z=v.z
   const deform=.053*Math.cos(y*7+x*5+z*4)+.019*Math.sin(y*21+z*16-x*12)+.008*Math.sin(z*42-x*52+y*37)
   const face=z>.13&&Math.abs(x)<1.329&&y<1.529&&y>.547
   v.x+=deform*.55;v.z+=deform*(face?.438:1)
   v.y+=deform*Math.min(1,Math.abs(y-1.06)*1.12)
   uv.setXY(k,z>0?.515+v.x/3.758:.037+Math.abs(x)*.033,.048+v.y/2.414)
   v.applyMatrix4(back);pos.setXYZ(k,v.x,v.y,v.z)
  }
  shape.setAttribute('uv',uv)
  const baseNormals=shape.attributes.normal.clone()
  shape.computeVertexNormals();shape.computeBoundingSphere()
  const normals=shape.attributes.normal,c=new T.Vector3()
  for(let i=0;i<normals.count;i++){
   c.fromBufferAttribute(normals,i).lerp(v.fromBufferAttribute(baseNormals,i),.562).normalize()
   normals.setXYZ(i,c.x,c.y,c.z)
  }
  o.geometry.dispose();o.geometry=shape;o.name='田径场弯道 · 天道酬勤'
 })
 p.block(0,0,3.286,1.286,-.25,2.167)
 lawn(p,0,.957,3.65,.516,102,.127,.284,.028)
 for(let i=0;i<9;i++)p.ball((i-4)*.46,.168,1.064,.725,.367,.536,i%2?'#688a2a':'#627733',greenery,false)
}

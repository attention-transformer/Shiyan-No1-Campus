// The court lodged between the two wings under the high bridge is a
// separate surface. 2026-08-25 M46, upper left of the new sports roof.
// Playing geometry follows ITF 2026 Rule 1. Clearances follow the model.
import * as T from 'three'
import {PI} from './site.js'
import {metal,paint,mesh,mat,textureGrain,groundMat} from './geometry.js'
import {path} from './paint-field.js'
const outer=5.485,inner=4.115,end=11.885,serve=6.4,post=outer+.914
export function paintTennis(g,map=false){
 g.fillStyle=map?'#62a7b9':'#1951a3';g.fillRect(-10,-17.8,20,35.6)
 g.fillStyle=map?'#247d69':'#146754';g.fillRect(-outer,-end,outer*2,end*2)
 const chalk='#f7f6eb'
 for(let s of [-1,1]){
  const x=s*outer,z=s*end
  path(g,[[-outer,z],[outer,z]],map?.247:.088, chalk)
  for(let a of [x,s*inner])path(g,[[a,-end],[a,end]],map?.156:.055, chalk)
  path(g,[[-inner,s*serve],[inner,s*serve]],map?.136:.054, chalk)
  path(g,[[0,z],[0,z-.144*s]],.054, chalk)
 }
 path(g,[[0,-serve],[0,serve]],map?.135:.054,chalk)
 if(map)path(g,[[-post,0],[post,0]],.134,'#3a4852')
}
export function tennis(q){
 const tex=paint(1536,2688,(g,w,h)=>{
   g.scale(w/20,h/35.6);g.translate(10,17.8);paintTennis(g);textureGrain(g,w,h,13)
 })
 q.plane(0,0,0,20,35.6,groundMat(tex),true).name='楼间网球场 · 单双打线'
 const green='#18554c',strap='#fbfbf4'
 for(let s of [-1,1]){
   const p=q.at(s*post,0)
   p.cyl(0,.53,0,.058,1.124,green,metal)
   p.cyl(0,.043,0,.17,.086,'#4c6359',metal)
   p.ball(0,1.096,0,.133,.094,.133,green,metal)
   p.cyl(0,1.063,0,.063,.039,strap,metal,false)
   p.box(.077*s,.696,0,.093,.166,.122,'#89908c',metal)
   p.beam([.119*s,.688,0],[.156*s,.576,0],.016,green,metal)
   p.beam([.156*s,.576,0],[.234*s,.576,0],.013,green,metal)
 }
 const net=paint(512,256,(g,w,h)=>{
   g.fillStyle='#141f1c'
   for(let i=0;i<32;i++)g.fillRect(i*16,0,1.711,h)
   for(let i=0;i<16;i++)g.fillRect(0,i*16,w,1.711)
 })
 net.wrapS=net.wrapT=T.RepeatWrapping;net.repeat.set(9,1.37)
 const fabric=mat('#ffffff',{map:net,transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.92})
 const geo=new T.PlaneGeometry(post*2,1,34,6)
 const pos=geo.attributes.position
 const height=x=>.914+.156*(x/post)**2
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),u=pos.getY(i)+.5
   pos.setY(i,.028+u*(height(x)-.054))
   pos.setZ(i,.037*Math.sin(PI*u)*(1-(x/post)**2))
 }
 geo.computeVertexNormals()
 const panel=mesh(geo,fabric,false,true)
 panel.name='网球网';panel.position.set(q.f.x,q.y,q.f.z)
 for(let i=0;i<34;i++){
   const x=(i/17-1)*post,a=x+post/17
   q.beam([x,height(x)-.031,0],[a,height(a)-.031,0],.032,strap,metal,true)
 }
 q.box(0,.44,.024,.048,.891,.091,strap)
 q.block(0,0,2*post+.15,.123,-.25,1.132,'net')
}


// Only the outer roadside fence and sliding gate enclose this side.
// The entrance and mosaic pond share the garden's flat finished grade.
import * as T from 'three'
import {railOffset} from './ascent-plan.js'
import {PI,smooth,ground} from './site.js'
import {metal,pen,stone,scene} from './geometry.js'
export const gateLeft=96.174,gateRight=101.106,gateCenter=(gateLeft+gateRight)/2
const color='#29322f',red='#77584b'
let panel
function movable(a,b){
 // A sliding lattice with a diagonal brace and two lower rollers shares
 // one draw call. Its pocket lies inside the wall, independent of direction.
 const geometry=new T.BoxGeometry(),inst=[],temp=new T.Object3D()
 const put=(x,y,z,w,d,t,c=color,angle=0)=>{
  temp.position.set(x,y,z)
  temp.scale.set(w,d,t)
  temp.rotation.set(0,0,angle);temp.updateMatrix()
  inst.push([temp.matrix.clone(),new T.Color(c)])
 }
 const w=4.294
 for(const x of [-w/2,0,w/2])put(x,.876,0,.075,1.763,.075)
 for(const y of [.098,.168,.699,1.407,1.652])put(0,y,0,w,.05,.063)
 for(let i=-13;i<=13;i++){
  if(i===0)continue
  const x=w*i/28
  put(x,.947,0,.027,1.59,.031)
  put(x,1.734,0,.083,.083,.04,color,PI*.25)
 }
 for(const k of [-1,1]){
   put(k*w*.25,.838,.013,2.43,.028,.037,'#37443e',k*.507)
   put(k*1.972,.054,0,.183,.092,.106,'#262523')
   put(-w*.5+.128,1.054,k*.065,.035,.376,.035,'#b2ad97')
   for(const y of [.85,1.231])put(-w*.5+.128,y,.017,.038,.038,.187,'#80776a')
 }
 const gate=new T.InstancedMesh(geometry,metal,inst.length)
 for(let i=0;i<inst.length;i++){gate.setMatrixAt(i,inst[i][0]);gate.setColorAt(i,inst[i][1])}
 gate.name='智苑 · 沿轨滑动铁栅门'
 gate.castShadow=gate.receiveShadow=true
 scene.add(gate)
 const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)
 const yaw=Math.atan2(dz,dx)
 gate.rotation.set(0,-yaw,Math.atan2(b[2]-a[2],l),'YXZ')
 const track=pen.at(a[0],a[1],yaw,a[2])
 track.beam([0,.027,-.514],[l+4.77,.027+(b[2]-a[2])*(1+4.77/l),-.514],.021,'#938c7c',metal,true,false)
 panel={gate,track,l,slope:(b[2]-a[2])/l}
}
export function updateGardenDoor(camera){
 if(!panel)return
 const {gate,track,l,slope}=panel
 const [u,v]=track.f.back(camera.position.x,camera.position.z)
 const d=Math.hypot(u-l*.5,v+.514)
 // Tour and free walk share the approach. Move into the pocket before
 // the camera reaches the opening and stay retracted while crossing it.
 const slide=1.-smooth(3.35,7.21,d)
 const s=l*.535+4.343*slide
 const [x,z]=track.f(s,-.514)
 gate.position.set(x,track.y+.038+s*slope,z)
}
export function gardenEntry(atGrade){
 const at=s=>{const [x,z]=atGrade(s,railOffset);return [x,z,ground(x,z)]}
 const a=at(gateLeft),b=at(gateRight)
 for(const [i,[x,z,y]] of [a,b].entries()){
   const q=pen.at(x,z,atGrade(i?gateRight:gateLeft)[2],y)
   q.box(0,.946,0,.688,2.356,.68,red)
   q.box(0,2.116,0,.738,.135,.741,'#937662')
   q.box(0,2.211,0,.843,.092,.845,'#ad8f77')
   for(let j=1;j<20;j++)q.box(0,j*.105,0,.69,.008,.686,'#ab8e7d',stone,false)
   q.block(0,0,.735,.744,-.44,2.21)
 }
 movable(a,b)
 // Roadside door only. No step or inside fence.
}

import {Sphere,Vector3} from 'three'

// Every rectangle lies *inside* a solid, opaque box that is drawn in the
// scene. Nothing inferred from a building outline, photo, door or window.
export function addSolid(list,x,y,z,angle,w,h,d){
 if(h<6||Math.max(w,d)<9||Math.min(w,d)<.18)return
 for(const [width,depth,a] of [[w,d,angle],[d,w,angle+Math.PI/2]]){
  if(width>=7)list.push({x,y,z,c:Math.cos(a),s:Math.sin(a),w:width*.5-.06,h:h*.5-.06,depth:depth*.5})
 }
}

// A whole ball of viewpoints shares one result. Require *every* ray
// between the eye ball and the mesh sphere to cross the same solid.
// t is the fraction along a ray at the wall plane. The two absolute
// bounds are convex in t, so checking both endpoints covers the interval.
export function barriers(walls,eye,radius,near){
 const planes=[]
 for(const v of walls){
  const dx=eye.x-v.x,dz=eye.z-v.z
  const off=dz*v.c-dx*v.s,d=Math.abs(off)
  if(d<=radius+near+v.depth)continue
  planes.push({v,ex:dx*v.c+dz*v.s,ey:eye.y-v.y,sign:Math.sign(off),lo:d-radius,hi:d+radius})
 }
 return function covered(bound){
  const {x,y,z}=bound.center,r=bound.radius
  for(let i=0;i<planes.length;i++){
   const {v,ex,ey,sign,lo,hi}=planes[i]
   const dx=x-v.x,dz=z-v.z,k=sign*(dx*v.s-dz*v.c)
   if(k<=r)continue
   const ax=dx*v.c+dz*v.s-ex,ay=y-v.y-ey
   const t=lo/(lo+k+r),pad=radius+(r-radius)*t
   if(Math.abs(ex+ax*t)+pad>=v.w||Math.abs(ey+ay*t)+pad>=v.h)continue
   const u=hi/(hi+k-r),margin=radius+(r-radius)*u
   if(Math.abs(ex+ax*u)+margin<v.w&&Math.abs(ey+ay*u)+margin<v.h)return true
  }
  return false
 }
}

// Layer zero remains complete for reflections and references. The eye
// and sculpture layers share the exact set of shadow casters, even when
// a caster itself is hidden on the far side of an opaque wall.
export const castLayer=3
export function visibility(scene,walls,fixed){
 const objects=[],casters=[],anchor=new Vector3(),radius=2.35
 let valid=false,prepared=false
 scene.updateMatrixWorld()
 // Construction is complete. Preserve the engine's transform pass for
 // live roots, including the gate, sun and sky (also in the cube probe).
 const live=scene.children.filter(o=>!fixed.has(o))
 scene.matrixWorldAutoUpdate=false
 scene.onBeforeRender=()=>{for(const o of live)o.updateMatrixWorld()}
 scene.traverse(o=>{
  if(o.layers.isEnabled(0)){
   o.layers.enable(1)
   o.layers.enable(2)
   if(o.isMesh&&o.castShadow){o.layers.enable(castLayer);casters.push(o)}
  }
 })
 for(const root of scene.children)if(fixed.has(root))root.traverse(o=>{
  if(!o.layers.isEnabled(0)||!o.isMesh||o.isReflector||!o.frustumCulled||!o.material.depthTest||
     o.material.isShaderMaterial||o.isSkinnedMesh||o.morphTargetInfluences||
     (o.isInstancedMesh&&o.matrixAutoUpdate))return
  const source=o.isInstancedMesh?o:o.geometry
  if(!source.boundingSphere)source.computeBoundingSphere()
  const bound=new Sphere().copy(source.boundingSphere).applyMatrix4(o.matrixWorld)
  if(!Number.isFinite(bound.radius))return
  // Allow for wind on leaves, flags and rounding of instance transforms.
  bound.radius+=1
  objects.push({o,bound})
 })
 function select(layer,eye,r,near){
  const covered=barriers(walls,eye,r,near)
  for(const {o,bound} of objects){
   if(covered(bound))o.layers.disable(layer)
   else o.layers.enable(layer)
  }
 }
 function main(camera,shadows){
  const eye=camera.position
  const extent=Math.tan(camera.fov*Math.PI/360)*Math.hypot(1,camera.aspect)
  if(eye.y>48||camera.near*Math.hypot(1,extent)>1)return camera.layers.set(0)
  if(!valid||eye.distanceToSquared(anchor)>radius*radius){
   select(1,anchor.copy(eye),radius,1)
   valid=true
  }
  camera.layers.set(1)
  if(shadows)camera.layers.enable(castLayer)
 }
 function probe(camera,shadows){
  if(!prepared){
   select(2,camera.position,0,.2)
   prepared=true
  }
  camera.layers.set(2)
  if(shadows)camera.layers.enable(castLayer)
 }
 return {main,probe,casters}
}

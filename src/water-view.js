import * as T from 'three'

// The texture of a planar reflector contains a whole camera frame even
// though only the pixels behind the water surface are ever sampled. Derive
// a padded viewport from the *actual* rim. Never crop the eye camera.
export function boundReflection(surface,uniforms,far){
 const draw=surface.onBeforeRender,mirror=surface.camera,target=surface.getRenderTarget()
 mirror.userData.waterBounce=true
 const full=new T.Matrix4(),local=new T.Matrix4(),reflected=new T.Matrix4(),crop=new T.Matrix4()
 const bounds=new T.Frustum(),sample=new T.Vector4(),hidden=[]
 const attr=surface.geometry.attributes.position
 surface.geometry.computeBoundingSphere()
 const sphere=new T.Sphere()
 const lastView=new T.Matrix4(),lastSun=new T.Vector3()
 let clock=-1,season=-1,cloud=-1,frost=-1,wet=-1
 const memo=surface.userData.view={updates:0,reuses:0,skipped:0,culled:0,area:0}
 const test=o=>{
   if(o===surface||o.children.length||!o.visible||!o.frustumCulled||!o.isMesh)return
   if(!bounds.intersectsObject(o)){
     hidden.push(o)
     o.visible=false
   }
 }
 surface.onBeforeRender=function(renderer,scene,camera,...args){
   if(scene.overrideMaterial||camera.userData.waterBounce||!camera.isPerspectiveCamera)return
   if(memo.full)return draw.call(this,renderer,scene,camera,...args)
   const h=this.position.y
   sphere.copy(this.geometry.boundingSphere).applyMatrix4(this.matrixWorld)
   // This is also the exact end of the per-fragment atmospheric fade.
   if(camera.position.y<=h||sphere.distanceToPoint(camera.position)>far){memo.skipped++;return}
   full.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   const t=uniforms.clock.value
   if(t>=clock&&t-clock<.087&&lastView.equals(full)&&lastSun.equals(uniforms.sunVector.value)
       &&season===uniforms.landSeason.value&&cloud===uniforms.cloud.value
       &&frost===uniforms.frost.value&&wet===uniforms.wet.value){
     // Wave normals, ripples and fish are evaluated each eye frame.
     memo.reuses++
     return
   }
   local.multiplyMatrices(full,this.matrixWorld)
   let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity
   for(let i=0;i<attr.count;i++){
     sample.set(attr.getX(i),attr.getY(i),attr.getZ(i),1).applyMatrix4(local)
     if(sample.w<.001){
       // The rim crosses the eye plane. A bound from its visible vertices
       // alone would be unsafe at the edge of a first-person close-up.
       left=bottom=-1;right=top=1;break
     }
     const x=sample.x/sample.w,y=sample.y/sample.w
     left=Math.min(left,x);right=Math.max(right,x)
     top=Math.max(top,y);bottom=Math.min(bottom,y)
   }
   if(left>1||right< -1||bottom>1||top< -1){memo.skipped++;return}
   // Ripples displace samples by < .024 UV even in rain. Leave extra room
   // for filtering, including derivatives at the edge of the silhouette.
   const pad=.074
   left=Math.max(-1,left-pad);right=Math.min(1,right+pad)
   top=Math.min(1,top+pad);bottom=Math.max(-1,bottom-pad)
   const width=right-left,height=top-bottom
   const area=width*height*.25
   memo.area=area
   const scissor=target.scissor
   try{
     if(area<.81){
       // Reflect the world in the horizontal plane. The virtual camera
       // reflects its up vector as well (r18x). Image X is reversed.
       // Use the same film convention as the actual textureMatrix.
       reflected.makeScale(1,-1,1).setPosition(0,2*h,0)
       crop.set(2/width,0,0,-(left+right)/width,
                0,2/height,0,-(top+bottom)/height,
                0,0,1,0, 0,0,0,1).multiply(full).multiply(reflected)
       bounds.setFromProjectionMatrix(crop)
       scene.traverseVisible(test)
       const X=Math.floor((1-right)*target.width*.5),Y=Math.floor((1+bottom)*target.height*.5)
       scissor.set(X,Y,Math.ceil((1-left)*target.width*.5)-X,Math.ceil((1+top)*target.height*.5)-Y)
       target.scissorTest=true
     }
     memo.culled=hidden.length
     draw.call(this,renderer,scene,camera,...args)
     clock=t
     season=uniforms.landSeason.value
     cloud=uniforms.cloud.value
     frost=uniforms.frost.value
     wet=uniforms.wet.value
     lastView.copy(full)
     lastSun.copy(uniforms.sunVector.value)
     memo.updates++
   }finally{
     target.scissorTest=false
     scissor.set(0,0,target.width,target.height)
     for(const o of hidden)o.visible=true
     hidden.length=0
   }
 }
}


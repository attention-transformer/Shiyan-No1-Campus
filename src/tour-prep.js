import * as T from 'three'

// Upload the real canvas maps in the first tour shot while the GPU is
// linking. Avoid a second rendering or a queue of work during the tour.
export async function prepareGate(renderer,scene,sight,[,start,,target],aspect,quality){
 const gl=renderer.getContext()
 if(innerWidth<780||renderer.capabilities.maxTextureSize<4096||
    (navigator.deviceMemory&&navigator.deviceMemory<=4))return
 const eye=new T.PerspectiveCamera(aspect<1?67:55,aspect,.115,3600)
 eye.position.fromArray(start)
 eye.lookAt(...target)
 eye.updateMatrixWorld()
 const clip=new T.Frustum().setFromProjectionMatrix(
   new T.Matrix4().multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
 sight.main(eye,false)
 const maps=new Set()
 scene.traverseVisible(o=>{
  const t=o.material?.map
  if(!o.isMesh||!t?.isCanvasTexture||!t.image||renderer.properties.has(t))return
  if(o.layers.test(eye.layers)&&(!o.frustumCulled||clip.intersectsObject(o)))maps.add(t)
 })
 let checkpoint=performance.now()
 for(const tex of maps){
  if(quality()==='eco'||document.hidden||gl.isContextLost())break
  renderer.initTexture(tex)
  if(performance.now()-checkpoint>9){
   await new Promise(ok=>setTimeout(ok,0))
   checkpoint=performance.now()
  }
 }
}

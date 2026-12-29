import {test} from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,PerspectiveCamera,Scene,Sphere,Vector3} from 'three'
import {nearSun} from '../src/near-shadow.js'
import {Placements} from '../src/instances.js'
import {addSolid,barriers,castLayer,visibility} from '../src/visibility.js'
import {frame,random} from '../src/coordinates.js'

test('窗格、格栅、近裁面和小墙不能当作楼体遮挡物',()=>{
 const walls=[]
 for(const [w,h,d] of [[9,1,30],[10,9,.03],[.05,6,50],[8,8,8]])addSolid(walls,0,0,0,0,w,h,d)
 assert.equal(walls.length,0)
 addSolid(walls,0,0,0,0,12,9,1)
 const testAt=(d,pad=0)=>barriers(walls,new Vector3(0,0,d),pad,1)
 function target(x,y,z,r){return new Sphere(new Vector3(x,y,z),r)}
 assert.equal(testAt(10)(target(0,0,-5,1)),true)
 assert.equal(testAt(-10)(target(0,0,5,1)),true)
 assert.equal(testAt(1.4)(target(0,0,-5,1)),false)
 assert.equal(testAt(3,2)(target(0,0,-5,1)),false)
 assert.equal(testAt(10)(target(0,0,-.5,1)),false)
 assert.equal(testAt(10)(target(0,0,5,1)),false)
 assert.equal(testAt(10)(target(10,0,-10,2)),false)
 assert.equal(testAt(10)(target(0,8,-10,1)),false)
})

test('斜置楼体的两侧，同一个缓存范围内被裁掉的物体均无法从边缘看见',()=>{
 const rand=random(521903)
 let hidden=0,open=0
 const around=(c,r)=>new Vector3(rand()-.5,rand()-.5,rand()-.5).normalize().multiplyScalar(r).add(c)
 for(let j=0;j<20;j++){
  const walls=[],angle=(rand()-.5)*6.28
  const f=frame(rand()*200,rand()*200,angle)
  addSolid(walls,f.x,5,f.z,angle,24,16,1)
  const point=(u,y,v)=>{const [x,z]=f(u,v);return new Vector3(x,y,z)}
  const side=j%2?1:-1,eye=point(rand()*38-19,rand()*14,side*13)
  const covered=barriers(walls,eye,2.35,1)
  for(let i=0;i<240;i++){
   const sphere=new Sphere(point(rand()*58-29,rand()*26-7,-side*(1+rand()*43)),rand()*6)
   if(!covered(sphere)){open++;continue}
   hidden++
   for(let k=0;k<24;k++){
    const a=around(eye,2.35),b=around(sphere.center,sphere.radius)
    const [u,v]=f.back(a.x,a.z),[x,z]=f.back(b.x,b.z),t=v/(v-z)
    assert.ok(t>=0&&t<=1)
    assert.ok(Math.abs(u+(x-u)*t)<12)
    assert.ok(Math.abs(a.y-5+(b.y-a.y)*t)<8)
   }
  }
 }
 assert.ok(hidden>300&&open>300)
})

test('转过墙角立即恢复物体，阴影、水面、推拉门以及雕塑反射彼此独立',()=>{
 const scene=new Scene(),walls=[],eye=new PerspectiveCamera(60,1.6,.15,2500)
 const box=new BoxGeometry(),material=new MeshBasicMaterial()
 const o=new Mesh(box,material),caster=new Mesh(box,material)
 caster.castShadow=true
 const door=new InstancedMesh(box,material,1)
 door.setMatrixAt(0,new Matrix4())
 o.position.z=caster.position.z=door.position.z=-14
 scene.add(o,caster,door)
 addSolid(walls,0,0,0,0,24,14,2)
 const sight=visibility(scene,walls,new Set([o,caster]))
 assert.deepEqual(sight.casters,[caster])
 assert.equal(caster.layers.isEnabled(castLayer),true)
 const probe=new PerspectiveCamera()
 probe.position.z=11
 eye.position.z=10
 sight.probe(probe,false)
 sight.main(eye,false)
 assert.equal(o.layers.test(eye.layers),false)
 assert.equal(o.layers.test(probe.layers),false)
 assert.equal(door.layers.test(eye.layers),true)
 assert.equal(o.layers.isEnabled(0),true)
 assert.equal(caster.layers.test(eye.layers),false)
 assert.equal(caster.layers.test(probe.layers),false)
 sight.main(eye,true)
 assert.equal(caster.layers.test(eye.layers),true)
 assert.equal(o.layers.test(eye.layers),false)
 assert.equal(caster.layers.test(probe.layers),false)
 sight.probe(probe,true)
 assert.equal(caster.layers.test(probe.layers),true)
 assert.equal(o.layers.test(probe.layers),false)
 sight.probe(probe,false)
 assert.equal(caster.layers.test(probe.layers),false)
 eye.position.x=60
 sight.main(eye,false)
 assert.equal(o.layers.test(eye.layers),true)
 assert.equal(o.layers.test(probe.layers),false)
 eye.position.x=0
 sight.main(eye,false)
 assert.equal(o.layers.test(eye.layers),false)
 eye.near=1.3
 sight.main(eye,false)
 assert.equal(o.layers.test(eye.layers),true)
})

test('近景阴影复用投影物清单，绘制被打断时仍归还自定义材质和渲染目标',t=>{
 const screen=Object.getOwnPropertyDescriptor(globalThis,'innerWidth')
 Object.defineProperty(globalThis,'innerWidth',{value:1440,configurable:true})
 t.after(()=>{
  if(screen)Object.defineProperty(globalThis,'innerWidth',screen)
  else delete globalThis.innerWidth
 })
 const scene=new Scene(),eye=new PerspectiveCamera()
 const leaves=new Mesh(),wall=new Mesh(),water=new Mesh()
 leaves.customDepthMaterial=new MeshBasicMaterial()
 leaves.castShadow=wall.castShadow=true
 scene.add(leaves,wall,water)
 const normal=[leaves.material,wall.material,water.material]
 const {casters}=visibility(scene,[],new Set([leaves,wall,water]))
 const uniforms={night:{value:0},sunVector:{value:new Vector3(1,1,1).normalize()}}
 const previous={}
 let target=previous,attempts=0,observed
 const renderer={
  capabilities:{maxTextureSize:4096},shadowMap:{needsUpdate:true},clear(){},
  getRenderTarget(){return target},setRenderTarget(x){target=x},
  render(s,camera){
   attempts++
   observed={correct:s===scene&&!this.shadowMap.needsUpdate,
    leaves:leaves.material===leaves.customDepthMaterial,wall:wall.material.isMeshDepthMaterial,
    excluded:water.visible&&!water.layers.test(camera.layers)}
   if(attempts===2)throw Error('test interruption')
  }
 }
 const warning=t.mock.method(console,'warn',()=>{})
 const near=nearSun(renderer,scene,uniforms)
 near(eye,'high',casters)
 assert.deepEqual(observed,{correct:true,leaves:true,wall:true,excluded:true})
 assert.equal(attempts,1)
 near(eye,'high',casters)
 assert.equal(attempts,1)
 eye.position.x+=20
 near(eye,'high',casters)
 assert.equal(attempts,2)
 assert.equal(warning.mock.callCount(),1)
 assert.equal(uniforms.walkPitch.value.y,0)
 assert.ok(renderer.shadowMap.needsUpdate)
 assert.equal(target,previous)
 for(const [index,o] of [leaves,wall,water].entries())assert.equal(o.material,normal[index])
})

test('常驻建筑的矩阵只计算一次，太阳和开门的世界矩阵逐帧更新',()=>{
 const scene=new Scene(),box=new BoxGeometry(),m=new MeshBasicMaterial()
 const fixed=new Mesh(box,m),live=new Mesh(box,m)
 fixed.position.set(2,3,4)
 live.position.set(-5,0,2)
 scene.add(fixed,live)
 visibility(scene,[],new Set([fixed]))
 let n=0
 const update=fixed.updateMatrixWorld.bind(fixed)
 fixed.updateMatrixWorld=(...args)=>{n++;return update(...args)}
 for(let i=0;i<6;i++){
  live.position.x=i
  scene.onBeforeRender()
  assert.equal(live.matrixWorld.elements[12],i)
  assert.equal(fixed.matrixWorld.elements[12],2)
 }
 assert.equal(n,0)
})

test('矩阵分页边界保留顺序和精度，构建完成释放临时页',()=>{
 const p=new Placements(),m=new Matrix4()
 for(const n of [1,63,64,65,129,7651]){
  const expected=new Float32Array(16*n)
  for(let k=0;k<n;k++){
    m.makeRotationY(k*.047).setPosition(-k/17,5.55,k/185)
    p.append(m)
    expected.set(m.elements,k*16)
  }
  assert.equal(p.length,n)
  const mesh=p.mesh(new BoxGeometry(),new MeshBasicMaterial())
  assert.deepEqual(mesh.instanceMatrix.array,expected)
  assert.equal(mesh.count,n)
  assert.equal(p.length,0)
  assert.equal(p.pages.length,0)
 }
})

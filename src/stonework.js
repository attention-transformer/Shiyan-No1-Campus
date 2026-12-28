// Original placement after the silhouette in school film 4531185, 01:18–01:22.
// CC0 reference stones and fern leaves from Poly Haven. The mesh for each
// scan is reduced offline in qa/rock_mesh.py and instanced in the renderer.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {PI,TAU,random} from './site.js'
import {mat,tune} from './geometry.js'
import blocks from '../assets/rockery.glb'
import earth from '../assets/surfaces/rock_moss_set_01.jpg'
import pale from '../assets/surfaces/rock_moss_set_02.jpg'
import earthNorm from '../assets/surfaces/rock_moss_set_01_normal.jpg'
import paleNorm from '../assets/surfaces/rock_moss_set_02_normal.jpg'
import fern from '../assets/surfaces/fern_02.jpg'
import fernCuts from '../assets/surfaces/fern_02_alpha.jpg'
const loader=new T.TextureLoader()
async function texture(url,rgb){
 const t=await loader.loadAsync(url)
 t.flipY=false;t.anisotropy=4
 if(rgb)t.colorSpace=T.SRGBColorSpace
 return t
}
function weathered(g){
 // Local close-up in the February retrospective (plate 37) has pale
 // rounded faces and darker joints. Keep the scan's UVs and its smaller
 // fractures but soften sharply protruding corners on each large stone.
 const a=g.attributes.position,n=g.attributes.normal
 const x=new T.Vector3(),y=new T.Vector3(),b=new T.Vector3()
 for(let i=0;i<a.count;i++){
  x.fromBufferAttribute(a,i)
  const norm=Math.pow(Math.abs(x.x)**2.66+Math.abs(x.y)**2.66+Math.abs(x.z)**2.66,1/2.66)
  const r=Math.min(1.53,.504/Math.max(norm,.01))
  x.multiplyScalar(.249+.751*r)
  a.setXYZ(i,...x)
  y.fromBufferAttribute(n,i)
  b.copy(x).normalize()
  y.lerp(b,.531).normalize();n.setXYZ(i,...y)
 }
 g.computeBoundingBox();g.computeBoundingSphere()
}
export async function stonework(){
 const [model,c1,n1,c2,n2,leaf,cut]=await Promise.all([
  new GLTFLoader().parseAsync(blocks.buffer.slice(blocks.byteOffset,blocks.byteOffset+blocks.byteLength),''),
  texture(earth,true),texture(earthNorm),texture(pale,true),texture(paleNorm),texture(fern,true),texture(fernCuts)
 ])
 const matte=(map,normalMap)=>tune(mat(0xffffff,{map,normalMap,normalScale:new T.Vector2(.84,.84),roughness:.872}),'ground')
 const lithic=matte(c1,n1),mineral=matte(c2,n2)
 const frond=mat(0xffffff,{side:T.DoubleSide,map:leaf,alphaMap:cut,alphaTest:.45,alphaToCoverage:true,roughness:.85})
 lithic.name='池岸 · 深色叠石';mineral.name='池岸 · 灰白叠石';frond.name='池边蕨丛'
 const warm=[],cool=[],leaves=[]
 model.scene.traverse(o=>{
  if(!o.isMesh)return
  const kind=o.name.startsWith('fern')?leaves:o.name.startsWith('rock_moss_set_01')?warm:cool
  if(kind!==leaves)weathered(o.geometry)
  kind.push(o.geometry)
 })
 const rng=random(318409),pick=a=>a[Math.floor(rng()*a.length)]
 function rock(p,u,v,y,w,d,h,brightness=1){
  const kind=rng()<.21?warm:cool
  const shade=new T.Color(kind===warm?'#c6d9fe':'#e1e4ff')
  shade.multiplyScalar((kind===warm?2.93:2.562)*brightness*(.88+.22*rng()))
  const flip=rng()>.5?PI:0
  p.put(pick(kind),u,y,v,w,h,d,shade,kind===warm?lithic:mineral,true,flip+(rng()-.5)*.91,(rng()-.5)*.385,(rng()-.5)*.314)
 }
 function sprout(p,u,v,h,size){
  p.put(pick(leaves),u,h,v,size,size*(.45+rng()*.28),size*(.88+rng()*.27),new T.Color(.65,.78,.33).multiplyScalar(.85+rng()*.89),frond,false,rng()*TAU)
 }
 return {rock,sprout}
}
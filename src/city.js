import * as T from 'three'
import {random,smooth} from './site.js'
import {paint,pen,mat,mesh,city,uniforms,addStaticBatch} from './geometry.js'
import {district} from './neighborhood.js'
import {regHeight} from './region.js'
const rng=random(89438)
function frontage(style){
 const dark=style===2||style===4,rows=style===5?16:34,cols=style===3?12:9
 const nx=36,ny=32
 const albedo=paint(nx*cols,ny*rows,(g,w,h)=>{
  const rect=(x,y,l,d,c)=>{g.fillStyle=c;g.fillRect(x,y,l,d)}
  rect(0,0,w,h,dark?'#718493':'#eeece8')
  for(let i=0;i<cols;i++){
   let L=i*nx
   const corridor=style===3&&i>1&&i<10
   const panel=style!==2&&style!==3&&i%4===0
   rect(L,0,nx,h,['#e3dfd4','#dfded6','#536275','#e0e6ea','#92a3b2','#eee8dc'][style])
   rect(L,0,3,h,'#41413742')
   if(panel)rect(L+1,0,nx-3,h,'#c4b9a6')
   for(let j=0;j<rows;j++){
    let y=j*ny
    const shade=rng()
    const glass=['#183046','#364959','#253d50','#405460','#65737d','#809198'][Math.min(5,Math.floor(shade*5.4))]
    const x=L+(panel?10:4),width=panel?17:29
    if(style===2){
      rect(L+2,y+1,nx-4,ny-3,rng()>.07?'#2a4357':glass)
      rect(L,y+1,nx,2,'#97afc1')
      if(i%2===0)rect(L,y,3,ny,'#d9e3ed')
    }else{
     rect(x-.5,y+6,width+1,19,glass)
     rect(x,y+6,width,4,'#0d1d2a75')
     rect(x+width*.51,y+6,1.7,19,'#c6c6b9')
     rect(x-2,y+25,width+4,2.2,'#9d9c94')
     rect(x-2,y+25,width+4,.9,'#eee5cf')
     if(i%3===1||corridor){
      rect(L,y+21,nx,7,style===0?'#8c8173':'#98a5a7')
      for(let b=0;b<7;b++)rect(L+5*b,y+21,1,7,'#4e5b62')
      rect(L,y+28,nx,2,'#dadad6')
      rect(L,y+30,nx,2,'#5b6268')
     }
     if(panel&&rng()>.22){
      rect(L+27,y+16,9,8,'#756e60');rect(L+27,y+15,9,7,'#dfdbd2');rect(L+28,y+16,6,5,'#818887')
     }
     if(rng()>.93)rect(x+2,y+12,width*.46,11,'#ded7c6')
    }
   }
   if((i%4===0||i===cols-1)&&style!==2){
    rect(L-1,0,4,h,'#f4efdf')
    rect(L+3,0,3,h,'#27242173')
   }
  }
  rect(0,0,w,6,'#373b43');rect(0,3,w,3,'#a6a59e')
 })
 const lit=paint(nx*cols,ny*rows,(g,w,h)=>{
  g.fillStyle='black';g.fillRect(0,0,w,h)
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)if(rng()>.71){
   g.fillStyle=rng()<.76?'#ffce89':'#e7f3ff';g.globalAlpha=.56+.44*rng()
   g.fillRect(6+i*nx,7+j*ny,24,12)
  }
 })
 albedo.wrapS=albedo.wrapT=lit.wrapS=lit.wrapT=T.RepeatWrapping
 const m=new T.MeshLambertMaterial({map:albedo,emissiveMap:lit,emissive:0xffffff,emissiveIntensity:0})
 // Only the grid dimensions specialize the shader. Facades keep
 // independent day and night maps even when their grid matches.
 m.customProgramCacheKey=()=>'city-'+cols+'x'+rows
 m.onBeforeCompile=s=>{
  s.uniforms.night=uniforms.night
  // Normalise the number of bays and floors by physical size, with complete
  // mullions at each building corner. Use the same tiling at night.
  s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
   #ifdef USE_INSTANCING
    float dx=length(instanceMatrix[0].xyz),dz=length(instanceMatrix[2].xyz);
    float wide=mix(dx,dz,abs(normal.x)),height=length(instanceMatrix[1].xyz);
    vec2 span=vec2(max(2.,floor(wide/3.53+.5))/${cols}.,max(1.,floor(height/3.25+.5))/${rows}.);
    vMapUv=vec2(0.,1.)+span*(uv-vec2(0.,1.));
    vEmissiveMapUv=vMapUv;
   #endif`)
  s.fragmentShader='uniform float night;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
   totalEmissiveRadiance=vec3(night*1.45);
   #include <emissivemap_fragment>
   totalEmissiveRadiance+=diffuseColor.rgb*.61*(1.-night);`)
 }
 return m
}
export function buildCity(){
 const types=Array.from({length:6},()=>[]),base=new T.BoxGeometry(),tmp=new T.Object3D()
 const palettes=['#f5c78c','#edece7','#c4d8e9','#f1fdff','#ccdeeb','#e1d5c4']
 const footprint=[]
 function tower(x,z,h,w,d,style,angle=0,context=false){
  const surface=regHeight(x,z),bottom=surface-4.1-Math.min(8.6,w*.086)
  // The skyline on 25 August is screened by the wooded ridge when
  // viewed from the pitch. Limit the height inferred from older building
  // outlines in that sector, with a gradual falloff to the two sides.
  if(z< -177){
    const a=(x+5.24)/(73.65-z)
    const f=smooth(-.394,-.317,a)*(1-smooth(.317,.427,a))
    const ridge=12.22+(73.65-z)*(.135-.048*Math.pow(Math.abs(a)*2.77,2))-4.72
    if(h>ridge)h-=(h-ridge)*f
  }
  if(!context)footprint.push([x,z,Math.hypot(w,d)*.44])
  const visibility=h-bottom
  if(visibility<6)return
  const data=types[style],tint=new T.Color(palettes[style]).multiplyScalar((context?.786:1.04)+rng()*.46)
  const q=pen.at(x,z,angle),rev=angle
  function main(u,v,dx,dz,top,s=1){
   const [a,b]=q.f(u,v)
   tmp.position.set(a,(top+bottom)/2,b);tmp.rotation.set(0,-rev,0)
   tmp.scale.set(dx,top-bottom,dz);tmp.updateMatrix()
   data.push([tmp.matrix.clone(),tint.clone().multiplyScalar(s)])
   q.box(u,top+.25,v,dx+.69,.59,dz+.69,'#9e9c97',city,false)
  }
  main(0,0,w,d,h)
  let u=(rng()-.52)*w*.52,t=1.83+rng()*2.7,bw=w*(.22+.25*rng())
  q.box(u,h+t*.44,0,bw,t,d*.45,'#bab8af',city,false)
  q.box(u,h+t,0,bw+.77,.32,d*.46,context&&rng()>.88?'#637e97':'#e4e1dc',city,false)
  if(context){
   if(w>25&&d>10){
    for(let k=-1;k<=1;k++)q.box(k*w*.28,h+.83,d*.34,1.42,1.04,.97,'#b7b5aa',city,false)
   }
   return
  }
  if(visibility<43)return
  if(style===2){
   for(let i=-2;i<=2;i++)q.box(w*.245*i,(h+bottom)*.5,d*.511,.87,visibility+4,.8,'#dddfdf',city,false)
   q.box(0,h+3.62,d*.5,w,.9,1.4,'#d7dce2',city,false)
  }else{
   for(let k of [-1,1]){
    main(w*k*.45,d*.38,w*.237,d*.54,h-2.5,.86)
    q.box(w*k*.36,bottom+visibility*.55,d*.65,w*.089,visibility*.93,.81,style===0?'#d8ac70':'#d1d4cf',city,false)
    q.box(k*w*.43,h+.84,d*.16,w*.11,2.65,d*.71,'#b2ada0',city,false)
   }
  }
  if(style!==3&&rng()>.35)q.cyl(w*.3,h+3.9,0,.23,8.5,'#8f999f',city,false)
 }
 // Match the warm residential towers north of the stands and the lighter central skyline.
 const main=[
  [10,-276,68,34,21,1],[43,-301,87,27,20,3],[108,-323,105,21,20,0],[132,-348,92,19,23,4],
  [181,-288,106,20,20,0],[242,-245,73,22,22,0],[325,-269,81,24,27,0],[416,-302,105,29,27,0],
  [641,-351,96,19,22,4],[688,-355,84,19,23,3],[752,-356,101,30,25,3],[801,-383,103,34,23,2],
  [857,-423,98,25,32,4],[903,-421,103,22,23,4],[986,-340,79,24,18,3]
 ]
 for(let [u,z,h,w,d,s] of main){
   const proj=(u-500)/720
   const x=-36+(proj*(.975*(235-z)-.188*(h-113.5))+.109*(z-235))/(.994+.108*proj)
   tower(x,z,h,w,d,s,(u%8-4)*.086)
 }
 // The skyline in the 2026 photograph contains taller residences than
 // predicted by the older, low-detail block data. Fit these clusters separately.
 for(let j=0;j<11;j++){
   const x=-222+j*26.47,z=-243-34*Math.sin(.42*j)-rng()*11
   tower(x,z,36.6+rng()*12+(j>4?3.4:0),21.6+rng()*4,15.15,0,-.53)
 }
 for(let j=0;j<17;j++){
   let x=48+j*28.7,z=-302-rng()*36
   tower(x,z,48+rng()*36,19+rng()*7,17.4+rng()*4.1,j%4===0?4:1,.22)
 }
 for(let k=0;k<8;k++){
   const z=-474-k*46,off=86+rng()*97
   for(let j=0;j<9;j++){
    const x=off+j*31.4
    if(regHeight(x,z)>26||rng()>.62)continue
    tower(x,z,59+Math.pow(rng(),.68)*39,18.1+rng()*8,17.4,j%3===0?3:1,-.28)
   }
 }
 for(let j=0;j<31;j++){
  let x=-89+j*34,z=-815-rng()*74
  const y=regHeight(x,z)
  if(y>66)continue
  tower(x,z,92+rng()*15,21.2+rng()*7,18.6,j%5===0?5:3,-.31)
 }
 const streets=random(29174)
 for(const [x,z,w,d,a,h] of district){
   let base=regHeight(x,z),l=h
   if(footprint.some(([u,v,r])=>Math.hypot(u-x,v-z)<r+Math.min(18,w*.26)))continue
   const suburb=Math.abs(x)>680||z>450||z<-550
   const high=base<30&&h>20&&w>19&&d>14&&streets()>.51
   let style=streets()<(suburb?.42:.58)?5:1
   if(high){l=h*(1.85+streets()*1.57);style=[0,1,3,4][Math.floor(streets()*4)]}
   else if(h<17&&streets()<.18)style=0
   // Keep the photographed skyline beyond the refectory. The old tile
   // joins multiple low buildings into one footprint in this direction.
   if(x>180&&z>129&&x<550&&z<501)l=Math.min(h,26.3)
   tower(x,z,base+Math.max(l,5.8),w,d,style,a,true)
 }
 for(const [i,data] of types.entries()){
  const o=new T.InstancedMesh(base,frontage(i),data.length)
  for(let k=0;k<data.length;k++){o.setMatrixAt(k,data[k][0]);o.setColorAt(k,data[k][1])}
  o.name='城市远景';addStaticBatch(o)
 }
}
export function ridgeMaterial(i){
 const m=mat(0xffffff,{vertexColors:true,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
   s.uniforms.granules=uniforms.granules
   s.vertexShader='varying vec3 ridge;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nridge=position;')
   s.fragmentShader='varying vec3 ridge; uniform sampler2D granules;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=ridge.xz+vec2(ridge.y*.31,ridge.y*.72);
   float rough=texture2D(granules,p*.0017).r*.51+texture2D(granules,p*.00039).r*.26+texture2D(granules,p*.000105).r*.23;
   diffuseColor.rgb*=.28+1.23*rough+.18*texture2D(granules,p*.000043).b;`)
 }
 return m
}
export function border(){
 // Native terrain is sampled every 2 metres along the seam, then at
 // progressively wider intervals. Shared corners eliminate T-junctions.
 const P=[],ix=[],C=[],r=random(44514)
 const loop=[]
 for(const [a,b,c,d] of [[-360,-240,360,-240],[360,-240,360,400],[360,400,-360,400],[-360,400,-360,-240]]){
  const n=Math.round(Math.hypot(c-a,d-b)/2)
  for(let i=0;i<n;i++)loop.push([a+(c-a)*i/n,b+(d-b)*i/n])
 }
 const n=loop.length,steps=69
 const green=new T.Color('#3b512e'),far=new T.Color('#294861'),low=new T.Color('#616454')
 for(let j=0;j<=steps;j++)for(let i=0;i<n;i++){
   const [px,pz]=loop[i],len=Math.hypot(px,pz)
   const d=(2210-len)*(j/steps)**1.7
   const x=px*(1+d/len),z=pz*(1+d/len)
   const h=regHeight(x,z)
   const ridge=smooth(3,52,h)
   const f=smooth(0,84,d)
   let y=h+f*((r()-.41)*3.9+Math.sin(.072*z+.01*x)*Math.sin(.105*x+.04*z)*1.83)*ridge
   P.push(x,y,z)
   const color=green.clone().lerp(low,smooth(-7,-46,y)*.87).lerp(far,smooth(720,2190,d)*.94)
   color.multiplyScalar(.81+.29*r()+Math.cos(x*.11)*Math.cos(z*.089)*.094);C.push(color.r,color.g,color.b)
   if(j<steps){
    const a=j*n+i,b=j*n+(i+1)%n
    ix.push(a,b,b+n,a,b+n,a+n)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
 geo.setIndex(ix);geo.computeVertexNormals()
 mesh(geo,ridgeMaterial(0),false,false)
}

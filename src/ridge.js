import * as T from 'three'
import {ridge,H,lamps} from './site.js'
import {pen,mesh,metal,bulbs,mat,tune,stone} from './geometry.js'
import {woodbank} from './north-profile.js'
import {atSurface,barrier,median,railPath,rockFace,streetDetails,upperMedian,upperWall,upperGuard} from './road-furniture.js'
// The light-grey stone base and concrete parapet with an ochre top rail
// follow the same mitres as the road. The outside edge meets the woods.
export function ridgeRoad(masonry){
 const {sections,inside:inset,outside:outer}=ridge
 // White is an identity multiplier. A single texel lets the solid road
 // share the large terrain program without introducing a second variant.
 const white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1)
 white.needsUpdate=true
 const paved=tune(mat('#7c8083',{roughness:.89,map:white}),'ground')
 paved.userData.paving=true
 const faces=new Map()
 function strip(name,m,s,t,ua,ub,pa,pb,qa,qb,ta=0,tb=1,ra=ta,rb=tb,shade=true){
  if(!faces.has(name))faces.set(name,{m,pts:[],uv:[],tri:[],shade})
  const {pts,uv,tri}=faces.get(name),n=pts.length/3
  pts.push(...pa,...pb,...qa,...qb)
  uv.push(ua,ta,ua,tb,ub,ra,ub,rb)
  tri.push(n,n+1,n+2,n+2,n+1,n+3)
 }
 const cast=tune(mat('#a3a29d',{side:T.DoubleSide}),'ground')
 const iron='#eabe3d',edge=mat('#b6b3aa',{side:T.DoubleSide})
 const slate=mat('#c6c3bb',{side:T.DoubleSide})
 const charcoal=mat('#757570',{side:T.DoubleSide})
 const start=sections[0].t,end=sections.at(-1).t
 const path=(d,min,extension)=>[
   ...sections.filter(s=>s.t>=min).map(s=>s.point(d)),
   ...extension.map(p=>atSurface(...p))
 ]
 median(path(0,194,upperMedian))
 const edgeRow=path(-5.562,start,upperWall)
 rockFace(edgeRow,([x,y,z])=>y+Math.max(2.951,woodbank(-x-z)+.237),masonry,{side:-1,name:'北门长下坡山侧挡墙'})
 railPath([sections.at(-1).point(inset-.15),...upperGuard.map(p=>atSurface(...p))],{height:1.138,step:2.852,bed:true})
 streetDetails(masonry)
 for(let i=1;i<sections.length;i++){
  const s=sections[i-1],t=sections[i],a=s.point,b=t.point
  const A=a(inset),B=b(inset),X=a(outer),Y=b(outer)
  const low=(f,d,y)=>{const q=f(d);q[1]=y;return q}
  // Account for the ground mesh below the deck by overlapping the wall toes.
  const f=(name,m,pa,pb,qa,qb,...uv)=>strip(name,m,s,t,s.t*.209,t.t*.209,pa,pb,qa,qb,...uv)
  f('北区上行车道',paved,X,A,Y,B,0,1,0,1,false)
  f('鱼池上方砌石挡墙',masonry,A,low(a,inset,H-.67),B,low(b,inset,H-.67),s.y*.315,(H-.67)*.315,t.y*.315,(H-.67)*.315)
  f('北区路基外壁',cast,X,low(a,outer,H-.94),Y,low(b,outer,H-.94))
  // The inside of the foot of the hill opens into the senior courtyard.
  // Remove the full assembly (including the kerb and hit volume).
  f('山侧路缘',slate,a(outer,.087),a(-4.043,.088),b(outer,.087),b(-4.043,.088))
  f('山侧路缘',slate,a(-4.043,.087),a(-4.043,-.08),b(-4.043,.087),b(-4.043,-.08))
  if(s.t<182)continue
  f('路缘',slate,a(3.98,.093),a(inset,.084),b(3.98,.093),b(inset,.084))
  f('路缘',slate,a(3.98,-.019),a(3.98,.093),b(3.98,-.019),b(3.98,.093))
  f('护墙面',cast,a(inset+.035,.68),a(inset+.035,-.082),b(inset+.035,.68),b(inset+.035,-.082))
  f('护墙内',edge,a(inset-.398,.078),a(inset-.398,.681),b(inset-.398,.078),b(inset-.398,.681))
  f('压顶',slate,a(inset-.398,.683),a(inset+.039,.683),b(inset-.398,.683),b(inset+.039,.683))
  f('压顶边',charcoal,a(inset+.054,.053),a(inset+.054,-.081),b(inset+.054,.053),b(inset+.054,-.081))
  const pin=inset-.05
  pen.beam(a(pin,1.018),b(pin,1.018),.042,iron,metal)
  pen.beam(a(pin-.155,.635),a(pin,1.02),.048,iron,metal,true)
  pen.beam(a(inset+.058,-.081),a(inset+.058,.683),.028,'#56544c',metal,true,false)
  pen.beam(a(inset+.038,.645),b(inset+.038,.645),.031,'#706c62',stone,true,false)
  pen.beam(a(inset+.038,.1),b(inset+.038,.1),.041,'#696559',stone,true,false)
  pen.beam(a(inset+.049,.078),a(inset+.049,.675),.076,'#a7a49d',stone,true,true)
  if(i%3===0){
   const p=a(inset+.056,.68)
   pen.box(p[0],p[1]-.252,p[2],.07,.495,.075,'#716e64',stone,false)
  }
  const p=a(inset-.177),q=b(inset-.177)
  barrier(p,q,.439,H-1-Math.min(p[1],q[1]),1.06)
  if(i%11===6){
   const [x,y,z]=a(4.396),lamp=pen.at(x,z,Math.atan2(B[2]-A[2],B[0]-A[0]),y)
   lamp.cyl(0,3.641,0,.065,7.261,'#818e89')
   lamp.cyl(0,.431,0,.13,.861,'#808d88')
   lamp.beam([0,7.23,0],[0,7.516,.143],.061,'#9ca9a7')
   lamp.beam([0,7.516,.143],[0,8.04,1.06],.058,'#9ca9a7')
   lamp.ball(0,8.12,1.308,.308,.153,.806,'#a7adab',metal,true,0,-.29)
   lamp.ball(0,8.068,1.299,.274,.129,.69,'#e8e9df',bulbs,false,0,-.29)
   const [u,v]=lamp.f(0,1.34);lamps.push([u,y+8.1,v])
   lamp.block(0,0,.205,.235,-.2,7.35)
  }
  if(s.t===182||t.t===end){
   const k=s.t===182?a:b
   f('端面',cast,k(inset-.4,.679),k(inset-.4,-.081),k(inset+.036,.679),k(inset+.036,-.081))
   f('端缘',slate,k(3.98,.091),k(3.98,-.08),k(inset,.083),k(inset,-.08))
  }
 }
 for(const [name,{pts,uv,tri,m,shade}] of faces){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(tri);g.computeVertexNormals()
  mesh(g,m,shade,true).name=name
 }
}

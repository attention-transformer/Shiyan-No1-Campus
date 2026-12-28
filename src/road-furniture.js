// All paths are [world X, surface Y, world Z]. Trim, paving, and collision
// share the same break points, including on the compound north bend.
import * as T from 'three'
import {ground,random,mix,PI,clamp,northGate,roads} from './site.js'
import {pen,stone,metal,mesh,greenery,mat,stucco} from './geometry.js'
import {hang} from './groundcover.js'
const rng=random(370042)
export const atSurface=(x,z,h=0)=>[x,ground(x,z)+h,z]
export const shift=([x,y,z],h)=>[x,y+h,z]
export const lerp3=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k))
export const run=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2])
export const axis=(a,b)=>Math.atan2(b[2]-a[2],b[0]-a[0])
export function barrier(a,b,w,low=-.31,hi=1.127,type='wall'){
 const p=lerp3(a,b,.5),l=run(a,b)
 pen.at(p[0],p[2],axis(a,b)).block(0,0,l+.043,w,Math.min(a[1],b[1])+low,Math.max(a[1],b[1])+hi,type)
}
export function resample(pts,spacing=1.97,bed=false){
 const list=[]
 for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],n=Math.max(1,Math.ceil(run(a,b)/spacing))
   for(let j=0;j<n;j++){
    const p=lerp3(a,b,j/n)
    if(bed)p[1]=ground(p[0],p[2])
    list.push(p)
   }
 }
 list.push(pts.at(-1))
 return list
}
export function railPath(points,{tint='#405456',height=1.17,pitch=.184,step=2.71,solid=true,bottom=.16,bright=false,feet=false,bed=false,shadow=true,type='wall'}={}){
 const pts=resample(points,step,bed)
 for(let j=0;j<pts.length;j++){
   const a=pts[j],b=pts[j+1]
   const q=pen.at(a[0],a[2],b?axis(a,b):axis(pts[j-1],a),a[1])
   q.box(0,height*.477,0,.074,height*1.075,.071,tint,metal,shadow)
   if(feet)q.box(0,.063,0,.312,.139,.368,'#505453',metal,shadow)
   q.box(0,height+.032,0,.097,.05,.093,bright?'#2f657b':tint,metal,shadow)
   if(bright){
     for(let k of [-1,1])q.box(k*.039,height-.093,0,.009,.177,.062,'#e99628',metal,false)
     q.box(0,height*.433,0,.081,height*.723,.088,'#407187',metal,shadow)
   }
   if(!b)break
   if(solid)barrier(a,b,feet?.236:.099,-.346,height+.099,type)
   pen.beam(shift(a,height),shift(b,height),.0287,tint,metal,true,shadow)
   pen.beam(shift(a,bottom),shift(b,bottom),.022,tint,metal,true,shadow)
   const n=Math.max(1,Math.round(run(a,b)/pitch))
   for(let i=1;i<n;i++){
     const p=lerp3(a,b,i/n)
     pen.beam(shift(p,bottom),shift(p,height),bright?.0147:.0124,tint,metal,true,shadow)
   }
 }
}
export function median(pts){
 railPath(pts,{tint:'#d1d3c8',step:3.584,height:.876,bright:true,feet:true,pitch:.175,bottom:.216,type:'divider'})
 for(const [i,a] of [pts[0],pts.at(-1)].entries()){
   const b=i===0?pts[1]:pts.at(-2),p=pen.at(a[0],a[2],axis(a,b),a[1])
   p.cyl(-.172,.392,0,.123,.789,'#dc9836',metal)
   for(const y of [.201,.398,.595])p.cyl(-.172,y,0,.128,.118,'#2f3842',metal)
   p.block(-.155,0,.267,.288,-.2,.826,'divider')
 }
}
// Vertical masonry strips with continuous metric texture coordinates and
// real sloping cap stones. At any turn, join the two normals at the mitre.
export function rockFace(pts,top,material,{side=1,depth=.62,green=true,sunk=.53,blocks=true,cap='#b7b4a7',name='坡道山侧石墙'}={}){
 const xyz=[],uv=[],tri=[],caps=[],tops=[]
 const cross=(i,d,h)=>{
  const p=pts[i],a=axis(pts[Math.max(0,i-1)],pts[Math.max(1,i)])
  const b=axis(pts[Math.min(pts.length-2,i)],pts[Math.min(pts.length-1,i+1)])
  const k=d/Math.max(.43,1+Math.cos(a-b))
  return [p[0]-k*(Math.sin(a)+Math.sin(b)),h,p[2]+k*(Math.cos(a)+Math.cos(b))]
 }
 const face=(a,b,c,d,lo,hi)=>{
   const n=xyz.length/3
   xyz.push(...a,...b,...c,...d)
   uv.push(lo*.289,a[1]*.305,lo*.289,b[1]*.305,hi*.289,c[1]*.305,hi*.289,d[1]*.305)
   tri.push(n,n+1,n+2,n+2,n+1,n+3)
 }
 const plate=(a,b,c,d)=>caps.push(...a,...b,...c,...c,...b,...d)
 let l=0
 for(let i=0;i<pts.length;i++){
   const p=pts[i],hi=top(p,i),lo=p[1]-sunk
   const A=cross(i,0,lo),B=cross(i,0,hi),C=cross(i,side*depth,lo),D=cross(i,side*depth,hi)
   if(!i||i===pts.length-1)face(A,B,C,D,l,l+depth)
   const a=cross(i,-side*.072,hi),b=cross(i,side*(depth+.066),hi)
   const lt=shift(a,.162),rt=shift(b,.162)
   if(!i||i===pts.length-1)plate(a,b,lt,rt)
   if(i){
     const u=tops.at(-1),P=pts[i-1],dl=run(P,p)
     face(u.A,u.B,A,B,l,l+dl);face(u.C,u.D,C,D,l,l+dl)
     plate(u.lt,u.rt,lt,rt);plate(u.a,u.lt,a,lt);plate(u.b,u.rt,b,rt)
     if(blocks){
       // Match the full wall body and cap, including their rear side.
       // A thin plane at the front still let a camera enter from behind.
       const a=lerp3(u.A,u.C,.5),b=lerp3(A,C,.5)
       a[1]=P[1];b[1]=p[1]
       barrier(a,b,depth+.148,-sunk,Math.max(hi-p[1],u.B[1]-P[1])+.182)
     }
     const mid=lerp3(u.lt,lt,.5),frame=pen.at(mid[0],mid[2],axis(P,p),mid[1])
     if(green){
       const n=Math.max(1,Math.ceil(dl/.803))
       for(let j=0;j<n;j++){
        const t=(j+.47)/n,x=dl*(t-.5),y=(t-.5)*(lt[1]-u.lt[1]),D=.473+rng()*.638
        frame.ball(x,y+.22,side*.445,1.51,.623+D*.28,.921,['#536928','#718538','#486127'][j%3],greenery,false)
        hang(frame,x,y+.253,-side*.086,.855+rng()*.634,.512+rng()*1.234,'#59762d')
       }
     }
     if(i%4===0&&hi-p[1]>1.34){
       frame.box(0,-.791,-side*.007,.171,.117,.15,'#6b6961',stone,false)
       frame.box(0,-.789,-side*.088,.117,.073,.033,'#282c27',metal,false)
     }
     l+=dl
   }
   tops.push({A,B,C,D,a,b,lt,rt})
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(tri);geo.computeVertexNormals()
 mesh(geo,material,true,true).name=name
 const lid=new T.BufferGeometry()
 lid.setAttribute('position',new T.Float32BufferAttribute(caps,3));lid.computeVertexNormals()
 mesh(lid,mat(cap,{side:T.DoubleSide}),true,true).name=name+'压顶'
}
export const upperMedian=[[-298.03,-119.29],[-300.93,-125.01],[-304.364,-129.31]]
export const upperWall=[[-303.352,-117.58],[-305.6,-121.92],[-308.55,-125.648]]
export const upperGuard=[[-292.79,-121.3],[-296.588,-128.192],[-300.321,-132.602]]
export function streetDetails(rock){
 // Retain both sides of the outside street with a descending kerb,
 // a dark railing on the open side, and a planted edge opposite.
 const head=[northGate(-4.216,1.053),northGate(-4.791,9.759),northGate(-4.622,11.46),northGate(-3.663,13.21),northGate(2.671,15.268),northGate(6.681,17.179),[-335.96,-113.784],[-339.419,-99.731],[-343.48,-82.27],[-351,-69.6]]
 const toe=[[...northGate(21.351,5.449)],[-324.403,-112.123],[-325.4,-107.19],[-329.014,-97.14],[-332.88,-79.421],[-340.38,-66.92]]
 const a=resample(head.map(p=>atSurface(...p)),2.14,true)
 const b=resample(toe.map(p=>atSurface(...p)),2.247,true)
 railPath(b,{step:2.65,tint:'#454e4a',height:1.169,feet:false,bottom:.189,bed:true})
 for(let [side,f] of [[1,a],[-1,b]]){
  for(let i=1;i<f.length;i++){
    const A=f[i-1],B=f[i],t=axis(A,B),l=run(A,B)
    const p=pen.at(A[0],A[2],t,A[1])
    const dh=B[1]-A[1]
    p.beam([0,.064,0],[l,.064+dh,0],.082,'#aaa89d',stone,true)
    if(side===1&&i>7&&i%6===1){
     p.cyl(0,3.162,2.47,.073,6.766,'#7e8987')
     p.beam([0,6.46,2.47],[0,7.088,1.41],.059,zinc)
     p.beam([0,7.088,1.41],[0,7.28,-.44],.057,zinc)
     p.ball(0,7.237,-.641,.48,.246,1.29,'#a6adab',metal)
     p.ball(0,7.189,-.641,.407,.231,1.19,'#ececdd',stucco,false)
     p.block(0,2.5,.176,.154,-1.1,6.65)
    }
  }
 }
 const high=a.slice(11).map(([x,y,z])=>atSurface(x-2.393,z))
 rockFace(high,p=>p[1]+1.473,rock,{name:'北门外沿街矮墙'})
}
const zinc='#939e9b'


// Compare the actual water triangles with the actual terrain above them.
// Area is a horizontal projection in model m². Stone, leaves and built
// coping are intentionally outside this check. No site height API is used.
()=>{
 const scene=campus.scene
 scene.updateMatrixWorld()
 const base=scene.getObjectByName('主地形')
 const index=base.geometry.index,position=base.geometry.attributes.position
 const failure=[],results={}
 function cross(a,b,[x,z]){
  return (b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0])
 }
 function area(p){
  let a=0
  for(let i=1;i+1<p.length;i++)a+=cross(p[0],p[i],p[i+1])
  return Math.abs(a)*.5
 }
 // Clip to a half-plane. Use the same interpolation on the terrain's
 // vertical dimension first and then in the horizontal water plane.
 function clip(points,side){
  const out=[]
  for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length],u=side(a),v=side(b)
   if(u>=0)out.push(a)
   if((u<0)!==(v<0))out.push(a.map((x,j)=>x+(b[j]-x)*u/(u-v)))
  }
  return out
 }
 for(const name of ['高三部鱼池','智苑 · 高一楼后小鱼塘','园中水面']){
  const water=scene.getObjectByName(name)
  const {index:iw,attributes:{position:pw}}=water.geometry,vec=water.position.clone()
  const world=(attr,i,obj)=>{
   const {x,z,y}=vec.fromBufferAttribute(attr,i).applyMatrix4(obj.matrixWorld)
   return [x,z,y]
  }
  const points=Array.from({length:pw.count},(_,i)=>world(pw,i,water))
  const h=points[0][2],xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
  if(!points.every(p=>Math.abs(p[2]-h)<1e-5))throw Error('Unexpected water tilt')
  const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
  const faces=[]
  for(let k=0;k<iw.count;k+=3){
   const p=[0,1,2].map(i=>points[iw.getX(k+i)])
   if(cross(...p)<0)p.reverse()
   if(area(p)>1e-10)faces.push(p)
  }
  const total=faces.reduce((a,p)=>a+area(p),0)
  let covered=0,peak=0,intersections=0
  for(let k=0;k<index.count;k+=3){
   const i=index.getX(k),j=index.getX(k+1),l=index.getX(k+2)
   if(Math.max(position.getY(i),position.getY(j),position.getY(l))<h)continue
   const x=position.getX(i),y=position.getX(j),z=position.getX(l)
   if(Math.max(x,y,z)<x0||Math.min(x,y,z)>x1)continue
   const t=[world(position,i,base),world(position,j,base),world(position,l,base)]
   if(t.every(p=>p[1]<z0)||t.every(p=>p[1]>z1))continue
   const high=clip(t,p=>p[2]-h)
   if(high.length<3)continue
   for(const f of faces){
    let p=high
    for(let a=0;a<3&&p.length>=3;a++)p=clip(p,v=>cross(f[a],f[(a+1)%3],v))
    const overlap=area(p)
    if(overlap<=1e-10)continue
    intersections++
    covered+=overlap
    for(const v of p)peak=Math.max(peak,v[2]-h)
   }
  }
  if(total<1||covered>.0001)failure.push(name)
  results[name]={waterArea:total,blockedArea:covered,peakAboveWater:peak,intersections}
 }
 return {results,failure}
}

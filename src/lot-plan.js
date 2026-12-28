// The track-side portal and the campus road share a continuous approach.
// The downhill connection is confirmed by alumni. Heights are local
// modelling estimates, not survey points.
export const lotWest=-136,lotEast=-88,lotLevel=4.297
export const lotRim=[[-136,38.768],[-118,44.925],[-104,48.932],[-90,51.056],[-88,51.056]]
// Stop exactly at the edge of the roof height query. The inner slab
// starts here as well, so no triangle belongs to both walkable levels.
export const lotStartZ=33.51,aisle=34,apronRows=6,driveRows=42
export function rimZ(x){
 for(let j=1;j<lotRim.length;j++){
  const [a,b]=lotRim[j-1],[u,v]=lotRim[j]
  if(x<=u)return b+(v-b)*(x-a)/(u-a)
 }
 return lotRim.at(-1)[1]
}
export const inLot=(x,z)=>x>=lotWest&&x<=lotEast&&z>=lotStartZ&&z<rimZ(x)
// Continue the fall lengthwise along the building at its uphill end.
// Finish the crossfall before the left jamb. Both traffic lanes meet
// the entire clear opening on the same plane, even at its outer edges.
export const levelStart=-117.25
export function lip(x){
 const t=Math.max(0,levelStart-x)
 return lotLevel+.245*(t<3?t*t/6:t-1.5)
}
function easing(t){
 // Short transitions at the road and the drain, with a steady grade
 // between them. Integrate a symmetric trapezoid with unit area.
 const v=Math.max(0,Math.min(1,t)),u=Math.min(v,1-v)
 const length=.09,edge=.6,rate=(1-edge*length)/(1-length)
 const y=u<length?u*(edge+(rate-edge)*u/(2*length)):rate*(u-.5)+.5
 return v<=.5?y:1-y
}
export function lotGrade(x,z,grade){
 const low=lip(x)
 if(z<=aisle)return low
 const end=rimZ(x)
 const t=(z-aisle)/(end-aisle),fade=Math.min(1,(x-lotWest)/2)
 return low+(grade(x,end)-low)*(t+fade*(easing(t)-t))
}
// The original terrain is triangulated on a 2 m grid. Intersect the road
// edge with every column, row and diagonal so the join has NO T-shaped
// slivers, even where the grade changes part way across a triangle.
function junctions(){
 const cuts=[]
 for(let x=lotWest;x<=lotEast;x+=.25)cuts.push(x)
 for(let i=1;i<lotRim.length;i++){
   const [x,z]=lotRim[i-1],[u,v]=lotRim[i]
   for(const k of [0,1]){
     const a=z+k*x,b=v+k*u
     for(let h=2*Math.ceil(a/2);h<b;h+=2)cuts.push(x+(u-x)*(h-a)/(b-a))
   }
 }
 const ordered=cuts.sort((a,b)=>a-b)
 return ordered.filter((x,i)=>!i||x-ordered[i-1]>.000001)
}
export const lotX=junctions(),lotColumns=lotX.length-1
export function lotSurface(x,z,grade){
 let left=0,right=lotColumns
 while(right-left>1){
   const mid=(right+left)>>1
   if(lotX[mid]<=x)left=mid
   else right=mid
 }
 const a=lotX[left],b=lotX[right],u=(x-a)/(b-a)
 const low=lip(a)+(lip(b)-lip(a))*u
 if(z<=aisle)return low
 const da=(rimZ(a)-aisle)/driveRows,db=(rimZ(b)-aisle)/driveRows
 const step=da+(db-da)*u
 const row=Math.min(driveRows-1,Math.floor((z-aisle)/step))
 const dz=z-aisle-row*step
 const y0=aisle+row*da,y1=aisle+row*db
 const B=lotGrade(b,y1,grade),C=lotGrade(a,y0+da,grade)
 if(dz<=da*(1-u)){
   const A=lotGrade(a,y0,grade)
   return A+(B-A)*u+(C-A)*dz/da
 }
 const D=lotGrade(b,y1+db,grade)
 return D+(C-D)*(1-u)+(B-D)*(step-dz)/db
}
// Retain the travelled width of each original road triangle.
export function trimSlope(idx,pos,uv,ia,ib,ic){
 const vertices=[ia,ib,ic],cut=i=>pos[3*i+2]-rimZ(pos[3*i])
 const n=vertices.filter(i=>cut(i)>=0).length
 if(n===0)return
 if(n===3){idx.push(...vertices);return}
 const list=[]
 for(let i=0;i<3;i++){
  const a=vertices[i],b=vertices[(i+1)%3],p=cut(a),q=cut(b)
  if(p>=0)list.push(a)
  if((p<0)===(q<0))continue
  const t=p/(p-q),id=pos.length/3
  for(let j=0;j<3;j++)pos.push(pos[3*a+j]*(1-t)+pos[3*b+j]*t)
  for(let j=0;j<2;j++)uv.push(uv[2*a+j]*(1-t)+uv[2*b+j]*t)
  list.push(id)
 }
 for(let j=2;j<list.length;j++)idx.push(list[0],list[j-1],list[j])
}

// Photo 02, 25 Aug 2026, shows a terrace at the first storey, a retaining
// wall and steps facing the track. The owner identifies it as a parking lot.
// Datum, bay count, turn-in and aisle width are interpreted, not surveyed.
// Knots are on terrain grid columns, so the cut and rendered triangles agree.
export const lotWest=-136,lotEast=-88,lotLevel=4.297
export const lotRim=[[-136,38.768],[-118,44.925],[-104,48.932],[-90,51.056],[-88,51.056]]
export const entryStart=-96.611,entryEnd=-89.361,aisle=42.014
export const lotColumns=192,apronRows=4,driveRows=36,lotStartZ=33.45
export function rimZ(x){
 for(let j=1;j<lotRim.length;j++){
  const [a,b]=lotRim[j-1],[u,v]=lotRim[j]
  if(x<=u)return b+(v-b)*(x-a)/(u-a)
 }
 return lotRim.at(-1)[1]
}
export const inLot=(x,z)=>x>=lotWest&&x<=lotEast&&z>=lotStartZ&&z<rimZ(x)
function smooth(a,b,t){
 const q=Math.min(1,Math.max(0,(t-a)/(b-a)))
 return q*q*(3-2*q)
}
export function lotGrade(x,z,grade){
 if(x<entryStart-3.2||z<=aisle)return lotLevel
 const end=rimZ(x)
 return lotLevel+(grade(x,end)-lotLevel)*smooth(entryStart-3.2,entryStart-.16,x)*smooth(aisle,end,z)
}
// Do not evaluate the smoothed design curve between vertices. Walking
// and wheels must stay on the triangulated, non-rectangular driveway.
// Only the east end varies in height; all other bays are horizontal.
export function lotSurface(x,z,grade){
 const pitch=(lotEast-lotWest)/lotColumns
 if(z<=aisle||x<=entryStart-3.2-pitch)return lotLevel
 const column=Math.min(lotColumns-1,Math.floor((x-lotWest)/pitch))
 const a=lotWest+column*pitch,b=a+pitch,u=(x-a)/pitch
 const left=(rimZ(a)-aisle)/driveRows,right=(rimZ(b)-aisle)/driveRows
 const interval=left+(right-left)*u
 const row=Math.min(driveRows-1,Math.floor((z-aisle)/interval))
 const lo=aisle+row*interval,dz=z-lo
 const A=lotGrade(a,aisle+row*left,grade)
 const B=lotGrade(b,aisle+row*right,grade)
 const C=lotGrade(a,aisle+(row+1)*left,grade)
 if(dz<=left*(1-u))return A+(B-A)*u+(C-A)*dz/left
 const D=lotGrade(b,aisle+(row+1)*right,grade)
 return D+(C-D)*(1-u)+(B-D)*(interval-dz)/right
}
// Clip the original triangles along the uphill retaining wall. Moving a
// whole row or two of 2 m vertices would put a notch across the traffic lane.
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

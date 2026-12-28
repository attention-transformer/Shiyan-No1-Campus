// Fast geometry-only test. Browser grade checks additionally sample the
// actual Float32 mesh and active walk surface, including every platform.
import {ground,roads,H} from '../src/site.js'
// North road reference. Different from mesh code, using cubic Bezier
// control heights between the eight design stations. No call to ground,
// ridge.sample or roadRise is made in this analytic comparison.
function northDesign(H,x,z){
 const t=-x-z
 const f=(a,b,v)=>{const w=Math.max(0,Math.min(1,(v-a)/(b-a)));return (3-2*w)*w*w}
 const ramp=(u,L)=>u<0?0:u<L?.5*u*u/L:u-.5*L
 const pts=[[188,0,0],[201,.287,.045],[220,1.345,.063],[258,3.67,.061],[291,5.873,.079],[316,7.903,.088],[350,11.114,.101],[386,14.126,.11]]
 if(t<=188)return H
 for(let j=1;j<pts.length;j++){
   if(t>pts[j][0])continue
   const [a,h,m]=pts[j-1],[b,k,n]=pts[j],d=b-a,p=(t-a)/d,q=1-p
   return H+h*q*q*q+3*(h+d*m/3)*q*q*p+3*(k-d*n/3)*q*p*p+k*p*p*p
 }
 const y=19.45-.11*ramp(436-t,3.2)
 if(t<=408)return H+y
 const c=Math.cos(1.12),s=Math.sin(1.12)
 const u=c*(322.26+x)+s*(134.56+z),v=c*(z+134.56)-s*(x+322.26)
 if(v>0)return H+18.91-.141*v-.108*ramp(u-2.32,3.33)*f(.1,7.9,v)
 const h=18.91+.0367*Math.min(-v,14.71)
 const k=h+f(2.15,10.84,u)*f(0,-6,v)*(19.45-h)
 return H+k+f(7,14,u)*f(0,-6,v)*(y-k)
}
export function design(i,x,z,y){
 return i!==0||x> -183?y:northDesign(H,x,z)
}
export function grades(index,step=.1,halfwidth=.48){
 const {pts}=roads[index],segments=[],limits=[]
 let low=0,high=0,ds=0,centre=0,reverse=0,groundGap=0
 for(let j=1;j<pts.length;j++){
  let l=0,h=0,s=0,d=0,r=0,gap=0,coord,ar,lead
  const w=roads[index].sectionWidths?.[j-1]??roads[index].w
  const [x0,z0,y0]=pts[j-1],[x1,z1,y1]=pts[j]
  const L=Math.hypot(x1-x0,z1-z0),M=Math.ceil(L/step),Y=y1-y0
  const nx=(z0-z1)/L,nz=(x1-x0)/L,rate=Y/L
  for(let n=-6;n<=6;n++){
    const shift=w*(n/6)*halfwidth
    let prev
    for(let k=0;k<=M;k++){
      const f=k/M,x=x0+(x1-x0)*f+nx*shift,z=z0+(z1-z0)*f+nz*shift,y=ground(x,z)
      const axis=design(index,x,z,y0+Y*f)
      const e=y-axis
      if(n===0)d=Math.max(d,Math.abs(e))
      if(e<l)l=e,coord=[x,z]
      if(e>h)h=e,ar=[x,z]
      if(k){
        const slope=(y-prev)/L*M
        if(Math.abs(slope)>s)s=Math.abs(slope),lead=[x,z,n]
        const local=(axis-design(index,x-(x1-x0)/M,z-(z1-z0)/M,y0+Y*(f-1/M)))*M/L
        r=Math.max(r,-slope*Math.sign(local))
        gap=Math.max(gap,Math.abs(slope-local))
      }
      prev=y
    }
  }
  limits.push({section:j,steepest:s,reversed:r,delta:gap})
  const p=(...list)=>list.map(v=>+v.toFixed(3))
  if(Math.max(h,-l,s,r)>.016)segments.push([j,p(l,h,d,s,r,gap),...([coord,ar,lead].map(v=>v?p(...v):'-'))])
  low=Math.min(l,low);high=Math.max(h,high);ds=Math.max(ds,s);centre=Math.max(centre,d);reverse=Math.max(r,reverse);groundGap=Math.max(groundGap,gap)
 }
 return {low,high,centre,ds,reverse,groundGap,segments,limits}
}
if(process.argv[1]?.endsWith('grade-scan.mjs'))for(let k of [1,0,8]){
 const g=grades(k)
 for(const part of g.segments)console.log(k,...part)
}

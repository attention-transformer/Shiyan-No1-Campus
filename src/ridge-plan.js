// Longitudinal datum t=-X-Z is monotone on the approach behind the fishpond.
// 4531185 at 78.42 and 81.15 s fixes the alignment. The exposed height is
// estimated from D63 and M944. It is not an as-built elevation survey.
// The renderer and walker both interpolate these exact cross sections.
import {roadRise,tieT} from './north-profile.js'
export function ridgePlan(trace,base){
 const axis=trace.slice(10,21).map(([x,z])=>[-x-z,x])
 // End the deck on a complete diagonal of the two-metre base mesh.
 // Otherwise the last triangle interpolates the buried bed past the lip.
 axis.push([tieT,-296.358])
 const start=axis[0][0],end=axis.at(-1)[0]
 function along(t){
  let i=1
  while(i+1<axis.length&&t>axis[i][0])i++
  const [s,x]=axis[i-1],[e,w]=axis[i]
  return x+(w-x)*(t-s)/(e-s)
 }
 const curve=t=>base+roadRise(t)
 const knots=[]
 for(let i=1;i<axis.length;i++){
  const a=axis[i-1][0],b=axis[i][0],n=Math.ceil((b-a)/3.37)
  for(let j=0;j<n;j++)knots.push(a+(b-a)*j/n)
 }
 knots.push(end)
 for(const v of [182,188,194,399]){
   if(!knots.some(t=>Math.abs(t-v)<.025))knots.push(v)
 }
 knots.sort((a,b)=>a-b)
 const sections=knots.map(t=>{
  const x=along(t),grad=(along(t+1.3)-along(t-1.3))/2.6
  const k=Math.hypot(grad,1+grad)
  return {t,x,k,y:curve(t),point:(d=0,h=0)=>[x+d*k,curve(t)+h,-t-x-d*k]}
 })
 function sample(x,z){
  const t=-x-z
  if(x> -170||x< -335||z>53||z< -141||t<start||t>end)return null
  let a=0,b=sections.length-1
  while(b-a>1){
   const r=(a+b)>>1
   if(sections[r].t<t)a=r
   else b=r
  }
  const u=sections[a],v=sections[b],s=(t-u.t)/(v.t-u.t)
  return {d:(x-u.x-s*(v.x-u.x))/(u.k+s*(v.k-u.k)),y:u.y+(v.y-u.y)*s}
 }
 return {sections,sample,inside:5.245,outside:-5.89}
}

import {roads,mix,clamp} from './site.js'
export const railOffset=-3.853,railCap=.74
const lane=roads[1].pts
export const traveled=[0]
for(let i=1;i<lane.length;i++)traveled.push(traveled[i-1]+Math.hypot(lane[i][0]-lane[i-1][0],lane[i][1]-lane[i-1][1]))
function direction(i){
 const [x,z]=lane[i],[u,v]=lane[i+1]
 return Math.atan2(v-z,u-x)
}
// At a change of direction, corresponding points on both ribbons share the
// same mitred section. Intermediate points lie on their common segment.
function tip(i,d){
 const [x,z]=lane[i],a=direction(Math.max(i-1,0)),b=direction(Math.min(i,lane.length-2))
 const k=d/Math.cos((a-b)*.5)
 return [x-k*Math.sin((a+b)*.5),z+k*Math.cos((a+b)*.5)]
}
export function atGrade(s,d=0){
 let i=1
 while(i+1<traveled.length&&traveled[i]<s)i++
 const k=clamp((s-traveled[i-1])/(traveled[i]-traveled[i-1]))
 const [x,z]=tip(i-1,d),[u,v]=tip(i,d)
 return [mix(x,u,k),mix(z,v,k),direction(i-1)]
}

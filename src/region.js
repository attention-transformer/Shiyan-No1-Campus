// A local tangent approximation is sufficient at this sample spacing.
// The 32 m regional grid is used outside the manually fitted campus terraces.
import dem from '../assets/elevation.json' with {type:'json'}
import {clamp,topography,smooth,mix} from './site.js'
export function terrainSample(x,z){
 const {heights,n,pitch}=dem
 const u=clamp(dem.u+(-.251*x-.968*z)/pitch,.01,n-1.01)
 const v=clamp(dem.v+(.968*x-.251*z)/pitch,.01,n-1.01)
 const i=Math.floor(u),j=Math.floor(v),k=i+n*j
 const h=mix(mix(heights[k],heights[k+1],u-i),mix(heights[k+n],heights[k+n+1],u-i),v-j)
 return h
}
const fieldLevel=terrainSample(0,0)
export function regHeight(x,z){
 const edge=Math.max(Math.abs(x)-360,Math.abs(z-80)-320)
 const far=terrainSample(x,z)-fieldLevel
 if(edge>=124)return far
 return mix(topography(clamp(x,-360,360),clamp(z,-240,400)),far,smooth(0,124,edge))
}
export const canopyScale=(x,z)=>smooth(14,53,regHeight(x,z)+3*Math.sin(.071*x)*Math.cos(.063*z))

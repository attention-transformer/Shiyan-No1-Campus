// Deterministic texture generators shared with the previous campus viewer.
import {random,mix,smooth} from './site.js'
export const seed=random
export function hash(u,v=0){
 let n=Math.imul(u,179424673)+Math.imul(v,460831)
 n=Math.imul(n^(n>>>15),19349663);n=Math.imul(n^(n>>>16),83492791)
 return ((n^(n>>>16))>>>0)/4294967296
}
export function noise(x,y){
 const a=Math.floor(x),b=Math.floor(y),u=smooth(0,1,x-a),v=smooth(0,1,y-b)
 return mix(mix(hash(a,b),hash(a+1,b),u),mix(hash(a,b+1),hash(a+1,b+1),u),v)
}

// Rectified local envelopes from the 2022 CMAB tile. Only context buildings
// are included. The school itself has a separate 2026 layout.
import blocks from '../assets/district.json' with {type:'json'}
import {inCampus,south,onRoad} from './site.js'
const grid=new Map()
export const district=[]
for(const row of blocks){
 const [x,z,w,d,a,h]=row,r=Math.hypot(w,d)/2+4
 if(inCampus(x,z)||onRoad(x,z,d*.5+3))continue
 if(Math.abs(x)<350&&Math.abs(z-80)<334){
   let collision=false
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const u=x+.5*(Math.cos(a)*i*w-Math.sin(a)*j*d),v=z+.5*(Math.sin(a)*i*w+Math.cos(a)*j*d)
    if(inCampus(u,v)||onRoad(u,v,2.5))collision=true
   }
   if(collision)continue
 }
 district.push(row)
 for(let i=Math.floor((x-r)/23);i<=Math.floor((x+r)/23);i++)for(let j=Math.floor((z-r)/23);j<=Math.floor((z+r)/23);j++){
  const key=1000*i+j
  if(!grid.has(key))grid.set(key,[])
  grid.get(key).push([x,z,w*.5,d*.5,Math.cos(a),Math.sin(a)])
 }
}
export function underBuilding(x,z,margin=2.3){
 const list=grid.get(1000*Math.floor(x/23)+Math.floor(z/23))
 if(list)for(const [u,v,w,d,c,s] of list)if(Math.abs(c*(x-u)+s*(z-v))<w+margin&&Math.abs(c*(z-v)-s*(x-u))<d+margin)return true
 return false
}

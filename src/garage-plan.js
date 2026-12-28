// Local coordinates below the existing roof. Z decreases into the building.
// The rendered depth and pier spacing are a cutaway for the tour only.
import {lotLevel,lotStartZ} from './lot-plan.js'
export const garage={
 west:-135.98,east:-88.86,front:33.5,back:-21.65,deck:9.68,soffit:8.73,
 mid:-112.42,pitch:9.2,pier:.86,fall:1.08,
 // Set the collision plane just outside the column caps. The deck has its
 // own walkable height and never participates in this barrier.
 stop:33.91,thickness:.23
}
// Only the centre bay opens to the street. The other spans are behind
// exterior walls. Keep these limits shared with navigation and the map.
const clearHalf=(garage.pitch-garage.pier)/2
export const portal={left:garage.mid-clearHalf,right:garage.mid+clearHalf,width:2*clearHalf}
export const jambs=[garage.mid-garage.pitch/2,garage.mid+garage.pitch/2]
export const onPortal=x=>x>=portal.left&&x<=portal.right
export const facePosts=Array.from({length:6},(_,i)=>garage.mid+(i-2.5)*garage.pitch)
export const bayAxes=facePosts.slice(1).map(x=>x-.5*garage.pitch)
export const floorProfile=[[lotStartZ,lotLevel],[26.46,lotLevel],[25.5,lotLevel-.045],[17.95,lotLevel-1.03],[17,lotLevel-garage.fall],[garage.back,lotLevel-garage.fall]]
export function garageFloor(z){
 for(let k=1;k<floorProfile.length;k++){
   const [z0,h0]=floorProfile[k-1],[z1,h1]=floorProfile[k]
   if(z>=z1)return h0+(h1-h0)*Math.max(0,(z0-z)/(z0-z1))
 }
 return floorProfile.at(-1)[1]
}
export function garageBarrier(pen,roofHeight){
 const {west,east,mid,stop,thickness}=garage
 // No protruding stops on the ramp. The invisible plane spans just the
 // doorway. Side collisions belong to the two opaque parts of the wall.
 pen.block(mid,stop,portal.width,thickness,lotLevel-.86,roofHeight-.08,'garage')
 for(const [a,b] of [[west-.24,portal.left],[portal.right,east+.24]]){
   pen.block((a+b)*.5,stop,b-a,thickness,lotLevel-.86,roofHeight-.08,'garage-wall')
 }
}
export function sheltered(x,y,z){
 const {west,east,front,back,deck}=garage
 return x>=west&&x<=east&&z<=front&&z>=back&&y<deck
}

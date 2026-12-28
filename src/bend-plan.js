import {entry,frame,roads} from './site.js'
// Street line in image 9. Local X goes from the foot of the hill to the
// gate junction. Positive Z goes away from the teaching buildings.
const pts=roads[1].pts
const [x,z]=pts[8],[a,b]=pts[9]
export const turn=frame(x,z,Math.atan2(b-z,a-x))
export const olderBlock=turn.at(18.364,10.192,Math.PI)
export const redEave=entry.at(-13.91,-11.341,-Math.PI*.5)
export const noticeLine=turn.at(39.146,6.374,Math.PI)

// Original gym. (u,v) follows the long sides from the track towards 智苑.
// Screens 5,7,11 locate the two ends, not their elevations. Five short
// runs absorb the model's existing field/garden difference. All surfaces,
// including the cut under the steps, use the same profile in either direction.
export const eastWalk={x:21.109,w:4.446,start:-31.75,top:.065,rest:1.91,run:5.76,count:5,first:-3.994}
const {top,count,rest,run,first}=eastWalk
export const lastTread=first+(count-1)*(rest+run)+run
const clamp=x=>Math.min(1,Math.max(0,x))
const fade=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export function galleryHeight(v,S){
 let f=0
 for(let i=0;i<count;i++)f+=clamp((v-first-i*(rest+run))/run)
 return top+(S-top)*f/count
}
export function gymTerrain(a,b,old,S,southU,southV){
 if(a<14||a>66||b< -39||b>49)return old
 const W=fade(14,17.1,a)*fade(65,52,a)*fade(-39,-32,b)*fade(49,40,b)
 // The toe is held below the treads on every 2 m mesh cell. A second
 // mask keeps the upper end of the passage level beside the small annex.
 const path=galleryHeight(b,S)
 const floor=path-(.29+.686*fade(-9,-3,b)*fade(36,32,b))*fade(-32,-28,b)
 const bottom=b>28?Math.max(S-.6,floor):floor
 const studentSide=Math.max(fade(-93,-82,southU),fade(37,45,b))
 const patch=fade(24.91,28.84,a)
 const crest=fade(-25,-9,b)*fade(43,24,b)*fade(24,35,a)*fade(64,42,a)
 const hill=7.8+1.17*Math.sin(.227*b+.159*a)+1.385*Math.cos(.244*a-.084*b)+.352*Math.cos(.87*a+.53*b)
 const field=fade(-22,-6,b)
 const bed=S*field
 const below=path+(1.47+.3*Math.sin(.25*b))*fade(-28,-19,b)
 const high=Math.max(bed,below)+(hill+Math.max(0,-below)*.687)*crest
 const lock=fade(-26,-19,b)*fade(42,36,b)
 let y=(1-patch)*bottom+patch*(high*(1-studentSide)+bed*studentSide)
 if(b< -20&&a>24)y*=Math.min(1,lock+fade(26,23,a))
 if(b>32.7&&a<25.9)y+=(S-y)*fade(32.7,34.9,b)
 // No intrusion through the high school foundation at the foot of the hill.
 if(a>26&&southV> -45)y+=(S-y)*fade(-88,-82,southU)*fade(-45,-39,southV)
 return old+(y-old)*W
}

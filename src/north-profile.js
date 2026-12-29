import {pondSpan} from './fish-plan.js'

// Heights relative to the senior school's plaza, in metres. Aerial alignment
// from the 2025 exhibit. The school's film 4709800, 120.48 s, constrains
// the rising forecourt and bend. The grade magnitudes are estimates.
// t = -x-z increases UP the long drive, towards the north gate.
export const thresholdRise=18.91
export const summitRise=19.45
export const tieT=408
export const forkT=436
export const upperGrade=.11
const clamp=v=>Math.min(1,Math.max(v,0))
const fade=(a,b,v)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k)}
// Smoothly turn onto a straight grade, with matched derivatives.
const positive=(k,r)=>k<0?0:k>r?k-r*.5:k*k/(2*r)
const high=t=>summitRise-upperGrade*positive(forkT-t,3.2)
const knots=[
 [176,0,0],[188,0,0],[201,.287,.045],[220,1.345,.063],
 [258,3.67,.061],[291,5.873,.079],[316,7.903,.088],
 [350,11.114,.101],[386,high(386),upperGrade]
]
export function roadRise(t){
 if(t>=386)return high(t)
 if(t<=176)return 0
 let k=1
 while(k<knots.length-1&&knots[k][0]<t)k++
 const [a,y,m]=knots[k-1],[b,z,n]=knots[k],l=b-a,u=(t-a)/l
 return y+(z-y)*u*u*(3-2*u)+l*u*(1-u)*((1-u)*m-u*n)
}
// The gate cross section is transverse to its own local v axis. Projection
// on the drive's outermost segment here would make an uphill wedge outside.
export function apronRise(u,v,t){
 if(v>0)return thresholdRise-.141*v-.108*positive(u-2.32,3.33)*fade(.1,7.9,v)
 const a=thresholdRise+.0367*Math.min(-v,14.71)
 const blend=fade(2.15,10.84,u)*fade(0,-6,v)
 const ramp=a+(summitRise-a)*blend
 return ramp+(roadRise(t)-ramp)*fade(7,14,u)*fade(0,-6,v)
}
export function northGround(x,z,old,p,H,ridge){
 const t=-x-z
 let y=old
 if(x< -256&&z< -47){
   const [u,v]=p.back(x,z)
   // Retain the elevated apron to the left of the turn, the stone and
   // two-storey wing. The old classroom slab remains at the lower datum.
   const near=fade(-257,-284,x)*fade(-182,-153,z)*fade(-46,-79,z)
   const drive=fade(-304,-321,x)*fade(-40,-64,z)
   const platform=fade(-263,-279,x)*fade(-153,-139,z)*fade(-105,-119,z)
   let h=H+apronRise(u,v,t)
   if(v>3&&u>25){
     const k=fade(4,16,v)
     h+=k*(2.16+.85*Math.cos(z*.28))*fade(-329,-312,x)*fade(-75,-88,z)
   }
   y+=(h-y)*Math.max(near,platform,drive)
 }
 if(x< -188){
   const r=ridge.sample(x,z)
   if(r&&r.d>=-34&&r.d<22){
    const d=r.d
    // Cross-section at the top is shared with the apron lattice. On
    // the valley side cut the bed back under the retaining face, not
    // under the exposed lane. The rock wall lies on the high side.
    const toTop=fade(359,tieT-6,t)
    const inner=1-fade(1.21+toTop*5.15,4.51+toTop*11.01,d)
    const k=fade(-34,-11.8,d)*inner
    const bury=.175*fade(0,2,Math.min(t-176,tieT-t))
    const rise=woodbank(t)*fade(-6.26,-9.88,d)
    y+=(r.y-bury+rise-y)*k
    // The original interpolated bank on the school side can protrude
    // through the new road by a handspan. Lower the substrate across
    // the deck plus the full footprint of a 2 m grid triangle. The
    // abutments use the true datum so neither end inherits a lip.
    if(d>=-5.92&&d<7.981)y=Math.min(y,r.y-bury*fade(188,195,t))
    // The pond belongs to the level school terrace. A former road blend
    // raised the mesh through the tiles, right over the inscribed stone.
    // Protect one 2 m lattice cell at either end. The crossfall finishes
    // underneath the deck, behind its existing continuous retaining face.
    if(d>1.5){
     const [lo,hi]=pondSpan
     const bench=fade(lo-10,lo-2,t)*fade(hi+10,hi+2,t)*fade(1.5,2.3,d)
     y-=Math.max(0,y-H)*bench
    }
   }
 }
 return y
}
export function woodbank(t){
 return fade(176,191,t)*fade(408,393,t)*(3.15+.37*Math.sin(t*.071)+.15*Math.sin(t*.162))
}

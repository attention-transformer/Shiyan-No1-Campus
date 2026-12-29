import living from '../assets/living.json' with {type:'json'}
import layout from '../assets/layout.json' with {type:'json'}
import {inLot,lotSurface,lotWest,lip,aisle} from './lot-plan.js'
import {ridgePlan} from './ridge-plan.js'
import {gymTerrain} from './gym-plan.js'
import {thresholdRise,apronRise,northGround,roadRise,tieT} from './north-profile.js'
// All dimensions in metres. Site X follows the home straight towards the south;
// Z points across the oval towards the wooded west slope. Parsed survey notes in README.
import {PI,TAU,clamp,mix,smooth,random,frame} from './coordinates.js'
export {PI,TAU,clamp,mix,smooth,random,frame}
export const base=frame(),south=frame(...layout.south),gym=frame(...layout.gym),knoll=layout.knoll
export const northGate=frame(-322.26,-134.56,1.12),gardenKiosk=frame(-311.58,-85.7,.069)
export const H=layout.roofLevel,S=layout.southLevel,roof=layout.deck
export const trackStone=[-27.442,49.675]
export const northLevel=H+thresholdRise
// Four views of the gate constrain the rotation and grade approximately.
export const streetAngle=layout.streetAngle,entry=south.at(-34,100,streetAngle),gateLevel=S-layout.gateDrop
export const streetSlope=layout.streetSlope
export const approachHeight=v=>v>=-2?gateLevel-streetSlope*Math.max(0,Math.min(v,91)-3):S-layout.gateDrop*smooth(-27,-2,v)
export const localNorthGLSL=expr=>'mat2('+[northGate.c,-northGate.s,northGate.s,northGate.c].map(x=>x.toFixed(8)).join(',')+')*('+expr+'-vec2('+northGate.x.toFixed(5)+','+northGate.z.toFixed(5)+'))'
export const localEntryGLSL=expr=>'mat2('+[entry.c,-entry.s,entry.s,entry.c].map(x=>x.toFixed(8)).join(',')+')*('+expr+'-vec2('+entry.x.toFixed(5)+','+entry.z.toFixed(5)+'))'
// Derive shader transforms from the same reference frame as the mesh and terrain.
export const localSouthGLSL=expr=>'mat2('+[south.c,-south.s,south.s,south.c].map(x=>x.toFixed(8)).join(',')+')*('+expr+'-vec2('+south.x.toFixed(3)+','+south.z.toFixed(3)+'))'
export const crownDist=(x,z)=>Math.hypot(x-knoll[0],z-knoll[1])
// The crown of the two-tier roof is visible from the pitch in the 2026 films.
// Taper the intervening growth without clearing a hole in the hillside.
export function sightCrown(x,z,y,h){
 // The central grass, circle and goal remain visible from the
 // photographed hillside clearing. Do not cut down the whole grove.
 if(z>51&&z<82&&x> -20&&x<14){
  const t=Math.max(Math.abs(x+5.22)-.58*Math.max(0,73.7-z),0)
  h=mix(Math.min(h,Math.max(1.5,(7.48-y)*.83)),h,smooth(2.5,10.4,t))
 }
 if(z<53||z>knoll[1]-3||x< -94||x> -18)return h
 const t=(z-19)/(knoll[1]-19),dx=Math.abs(x-mix(-45,knoll[0],t))
 const light=mix(1.65,knoll[2]+7.2,t)
 return mix(Math.min(h,Math.max(1.52,(light-y)*.794)),h,smooth(9,24,dx))
}
export const extension=[-139.8,-119.8,-110.6,-75]
export const inside=(x,z,box,m=0)=>x>box[0]+m&&x<box[1]-m&&z>box[2]+m&&z<box[3]-m
const boxDist=(x,z,x0,x1,z0,z1)=>Math.max(x0-x,x-x1,z0-z,z-z1)
export function rampZ(x){return x<0?55-5*smooth(-40,-90,x):55}
const hills=[[-111,125,21,64,72],[-185,106,14,72,86],[-28,-139,32,74,104],[110,-130,22,84,85],[202,35,16,65,76],[270,151,21,60,87],[20,246,21,73,110]].map(([x,z,h,rx,rz])=>({x,z,h,rx,rz}))
// The terrain is immutable once the site module has loaded. Cache the exact
// lattice vertices in double precision, including the three half-grid rows.
// Off-grid sample points (trees, retaining walls) keep their full precision.
const lattice=new Float64Array(361*641).fill(NaN)
export function topography(x,z){
 if(x>=-360&&x<=360&&z>=-240&&z<=400&&Number.isInteger(x/2)&&Number.isInteger(z)){
  const i=(z+240)*361+180+x/2
  const y=lattice[i]
  if(Number.isFinite(y))return y
  return lattice[i]=evaluateSite(x,z)
 }
 return evaluateSite(x,z)
}
// Height overrides are ordered. Start with natural land and terraces, then
// structural decks and streets. Finish with the full-width road, the flat
// garden threshold and garage apron. levelAt adds walkable layers separately.
function evaluateSite(x,z){
 const local=south.back(x,z),u=local[0],v=local[1]
 const north=H*smooth(-91,-155,x)
 let y=north+(S-north)*smooth(56,143,z)
 const dens=Math.min(boxDist(x,z,-270,-78,-143,30),boxDist(x,z,-90,92,-75,55),boxDist(x,z,36,141,-89,35),boxDist(x,z,9,66,45,122),boxDist(u,v,-103,125,-56,115))
 let forest=0
 if(dens>0){
   for(const hill of hills)forest+=hill.h*Math.exp(-(((hill.x-x)/hill.rx)**2+((hill.z-z)/hill.rz)**2))
   y+=smooth(0,38,dens)*(forest+1.5*Math.cos(x*.11)*Math.sin(z*.15)+.6*Math.cos(z*.42+x*.23))
 }
 // Low wooded saddle behind the stands in the frontal and wide
 // August views. Hold the old teaching and residential terraces level.
 if(z< -108){
   const crest=7.65*Math.exp(-(((x-29)/43)**2+((z+129)/34)**2))
   y+=crest*smooth(-108,-127,z)
 }
 // The red double roof stands on the wooded hill overlooking the oval.
 // Fuse the shoulder into the old terrain, constraining the summit only.
 const r=crownDist(x,z)
 if(r<99&&z>53){
   const mass=Math.exp(-(((x+64)/68)**2+((z-110)/55)**2))
   const hi=knoll[2]-(r<6?0:(1-mass)*41+Math.max(0,r-8)*.083)
   const strength=smooth(53,88,z)*(1-smooth(-51,8,x))*(1-smooth(75,99,r))
   y=mix(y,Math.max(y,hi),strength)
   if(r<14)y=mix(y,knoll[2],1-smooth(7,14,r))
 }
 // Teaching terraces, two ground levels joined by the curving west road.
 y=mix(y,S,1-smooth(0,18,boxDist(u,v,-104,130,-56,151)))
 y=mix(y,0,1-smooth(0,31,boxDist(x,z,21,84,50,110)))
 y=mix(y,0,1-smooth(0,14,boxDist(x,z,-89,144,-76,52)))
 y=mix(y,H,1-smooth(0,18,boxDist(x,z,-270,-140,-141,37)))
 y=mix(y,H,1-smooth(0,12,boxDist(x,z,-143,-89,-140,-76)))
 y=mix(y,H,1-smooth(0,22,boxDist(x,z,-140,-52,-139,-82)))
 // The upper loop, short walk to the six-sided shelter and brick apron
 // are read off with the same length scale as the roof deck.
 if(x< -257&&z< -37){
   y=mix(y,H,1-smooth(0,15,boxDist(x,z,-338,-260,-156,-58)))
   const t=smooth(-254,-284,x)*smooth(-147,-119,z)*(1-smooth(-60,-32,z))
   y+=t*(.063*Math.max(0,-x-296)+.08*Math.cos(z*.3))
 }
 if(x< -302&&z< -107){
  const [k,d]=northGate.back(x,z)
  y=mix(y,H,1-smooth(0,6,boxDist(k,d,-12,21.1,-2.2,20.9)))
 }
 // Plateau under the roof is below deck; an independent surface supplies its top.
 y=mix(y,0,1-smooth(0,7,boxDist(x,z,-136,-85,-74,33)))
 y=mix(y,H,1-smooth(0,2,boxDist(x,z,-155,-139,-80,36)))
 y=mix(y,0,1-smooth(0,7,boxDist(x,z,-90,90,-51,46)))
 y=mix(y,0,1-smooth(0,12,boxDist(x,z,-88,-56,-74,26)))
 for(const path of roads){
   if(x<path.minX||x>path.maxX||z<path.minZ||z>path.maxZ)continue
   const {d,h}=closest(path,x,z)
   const parking=path===roads[0]&&z>51.6&&x>-65&&x<5.3
   y=mix(y,h,1-smooth(path.w/2+(parking?3.28:1),path.w/2+(parking?10:8),d))
 }
 // A hard edge at the end of the street used to raise terrain by 17 m
 // in five metres. Continue the street bed into the outer city mesh.
 if(z>269&&z<412&&x>-126&&x<177){
   const [a,b]=entry.back(x,z)
   const side=1-smooth(26,82,Math.abs(a))
   const patch=smooth(57,89,b)*side
   y=mix(y,approachHeight(91)+.012*Math.max(0,b-101),patch)
 }
 if(v>71&&v<203&&Math.abs(u+31)<29){
  const [a,b]=entry.back(x,z)
  if(b> -28)y=mix(y,approachHeight(b),(1-smooth(5.9,11.4,Math.abs(a)))*(1-smooth(90.2,99,b)))
 }
 if(x>8&&x<92&&z>49&&z<172){
  const [a,b]=gym.back(x,z)
  const terrace=smooth(16,27,b)
  const side=smooth(16,24,a)
  if(b>9)y=mix(y,S,Math.max(terrace,side)*smooth(8,13,a)*smooth(7,18,b))
  if(a>16&&b<17&&b>-31)y=mix(y,S,side*smooth(-22,-5,b))
  if(a> -20.35&&a<19.9&&b>=23&&b<56)y=S
  if(a> -25.93&&a< -17&&b>14.6&&b<39)y=Math.min(y,-7.01)
  if(b>=47&&b<69&&a> -20&&a<21)y=mix(y,S,1-smooth(55,68,b))
 }
 // A level difference is visible behind the car park. It is an estimate
 // constrained by the last visible corridor. Hold back under the stair treads.
 if(u>53&&v<45&&v>-40&&u<144){
  const side=smooth(55,69,u)*(1-smooth(133,143,u))
  const zTop=smooth(-39,-25,v)*(1-smooth(31,44,v))
  const ascent=mix(84.1,70.5,1-smooth(1.91,11,v))
  let t=smooth(ascent-1.92,95.61,u)
  // Set the break at least one terrain triangle behind both plinths.
  // A vertex sitting on the wall itself leaves diagonal wedges in the aisle.
  const foot=69.86+9.86*smooth(-1.1,4.69,v)
  t=Math.max(t,smooth(foot,foot+1.4,u)*(1-smooth(1.97,4.35,v))*smooth(-14.28,-10.9,v))
  if(v<13.15)t*=1-(1-smooth(68.04,87.98,u))*smooth(.59,5.65,v)*(1-smooth(10.38,13.15,v))
  if(Math.abs(v-26.71)<5)t=mix(Math.pow(clamp((u-87.24)/9.5),2),t,smooth(3.01,5,Math.abs(v-26.71)))
  y+=living.plinth*t*zTop*side
 }
 // Holding the gym terrace level used to put a ridge through the west courtyard.
 if(u>-99&&u< -42&&v<48&&v> -52)y=mix(y,S,1-smooth(0,5,boxDist(u,v,-94,-47,-47,43)))
 if(z>115&&z<191&&x>=13&&x<87){
   const [a,b]=gym.back(x,z)
   const court=boxDist(a,b,-17.82,26.1,23.06,75.6)
   y=mix(y,S,1-smooth(0,5.7,court))
 }
 // Only structural foundations may mask the final wearing surface. A
 // branch or planting pad used to overwrite the uphill lane at x=15,z=158.
 // Reserve the full tyre track plus a full terrain cell diagonal for the
 // supporting roadbed, then taper the embankment outside that footprint.
 if(x> -165&&x<84&&z>26&&z<242){
   for(const id of [8,1,0]){
     const path=roads[id]
     if(x<path.minX||x>path.maxX||z<path.minZ||z>path.maxZ)continue
     const {d,h}=closest(path,x,z)
     const width=path.w*.5
     if(id===0&&x> -12&&x<27&&z>57.2)continue
     // Once the spur leaves the paved area of the main road its own
     // grade must take over, including at the very first reversed bend.
     const peel=id===1?smooth(179,184,z)*(1-smooth(192,197,z)):0
     const inset=id===8?1.8:2.84-peel*1.048
     const grade=id===1?gradeByZ(path,z):h
     y=mix(y,grade,1-smooth(width+inset,width+(id===0?5.39:6.91)-peel*1.48,d))
   }
   // The former service spur shares the level court beyond the gate.
   // It cannot impose a crossfall or a step on the school-side approach.
 }
 // A continuous fan joins the shoulder to the dashed central line.
 // The parallel side road no longer controls any part of this corner.
 if(x>=-18&&x<=23&&z>=55.99&&z<=81.9){
   const ramp=gradeByZ(roads[1],z)
   const left=1-smooth(0,7.7,3.88-x)
   const blend=left*(1-smooth(16.06,22.4,x))*(1-smooth(68,81.88,z))
   y=mix(y,ramp,blend)
   if(x<4 && z<67) y=mix(y,Math.min(y,0),1-smooth(58,66,z))
 }
 if(inside(x,z,extension,-1.8))y=Math.min(y,H-.39)
 if(inside(x,z,[-88.7,-56.45,-75,-51.5],-1.3))y=Math.min(y,-.1)
 // Build up the wooded side behind the upper drive, leaving the inside
 // free for a vertical masonry face instead of a hump through the pond.
 if(x< -188)y=northGround(x,z,y,northGate,H,ridge)
 // The street, sliding threshold, pond bank and inner garden are one
 // walking surface. Keep grade on the approach only. The flat return
 // extends a mesh cell beyond the full width of the opening.
 if(x>=6&&x<=46&&z>=116&&z<=202){
   if(z<=146&&x>12.6&&x<22){
     const y0=gradeByZ(roads[1],z)
     y=mix(y,y0,1-smooth(20,22,x))
   }
   // The original 2 m terrain cells straddled the garden fence. Keep
   // the full travelled width on its grade. A narrow break below the
   // coping drops to the level garden, never on the road shoulder.
   if(x>16&&x<=22&&z>138&&z<146){
     y=mix(y,S,smooth(roadJoint,pondJoint,x)*smooth(138,141.17,z))
   }
   if(x>=22&&x<=36&&z>=128&&z<=164)y=S
   if(z>=146){
     const k=smooth(6,8,x)*(1-smooth(38,46,x))*(1-smooth(190,202,z))
     y=mix(y,S,k)
   }
 }
 // The old cut under the elevated court used to meet the west side of
 // the apron below grade. Share its exact outer points with the road grid.
 if(x>=lotWest-2&&x<=lotWest&&z>=32&&z<40){
    const corner=lip(lotWest),edge=corner+(topography(lotWest,40)-corner)*Math.max(0,z-aisle)/(40-aisle)
    if(x===lotWest)y=edge
    else y=mix((edge+topography(lotWest-4,z))*.5,y,smooth(36.5,40,z))
 }
 if(x>49&&x<111&&z>54&&z<148)y=gymTerrain(...gym.back(x,z),y,S,u,v)
 return y
}
export const roads=[]
function road(w,points,external=false){
 const pts=points.map(([x,z,h])=>[x,z,h]),pad=w+10
 const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1])
 roads.push({w,pts,external,minX:Math.min(...xs)-pad,maxX:Math.max(...xs)+pad,minZ:Math.min(...zs)-pad,maxZ:Math.max(...zs)+pad})
}
// The long southern climb is almost tangent to z. Its turns are real
// horizontal bends but the grade must not be re-projected on either side
// of the angle bisector. A transverse section has a single height here.
function gradeByZ(r,z){
 if(z<=r.pts[0][1])return r.pts[0][2]
 for(let j=1;j<r.pts.length;j++){
  const [,v,h]=r.pts[j], [,u,k]=r.pts[j-1]
  if(z<=v)return mix(k,h,(z-u)/(v-u))
 }
 return r.pts.at(-1)[2]
}
// Read the current control points directly. A road can replace its
// samples after construction. Iterating each tuple for every terrain
// vertex also creates millions of temporary iterator objects.
function closest({pts},x,z){
 let min=1e9,h=0
 for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dz=b[1]-a[1]
   const u=x-a[0],v=z-a[1],k=clamp((u*dx+v*dz)/(dx*dx+dz*dz))
   const dist=(u-k*dx)**2+(v-k*dz)**2
   if(dist<min){min=dist;h=a[2]+(b[2]-a[2])*k}
 }
 return {d:Math.sqrt(min),h}
}
export function onRoad(x,z,extra=0,campusOnly=false){
 return roads.some(r=>(!campusOnly||!r.external)&&x>=r.minX&&x<=r.maxX&&z>=r.minZ&&z<=r.maxZ&&closest(r,x,z).d<=r.w/2+extra)
}
// The painted 2026 parking bays reach z=52.50. Run the walking line
// between their ends and the exclusion hatching, clear of bumpers.
road(8,[[87,51.15,0],[19.3,55.263,0],[-35,55,0],[-66,56,1.8],[-90,56,4.545],[-103,54.35,4.792],[-118,50.1,5.906],[-140,42.7,9.084],[-157.69,36.66,H],[-175,30.79,H],[-199.09,23.09,H],[-209.2,19.44,H],[-220.38,12.06,H],[-237.61,-5.91,H],[-255.41,-23.23,H],[-270.25,-39.87,H],[-278.84,-54.03,H],[-286.66,-69.92,H],[-290.66,-80.36,H],[-293.56,-94.89,H],[-296.03,-110.55,H],[-298.03,-119.29,H],[-300.93,-125.01,H],[-305.22,-130.32,H],[-310.71,-134.54,H],[-315.76,-136.37,H],[-320.39,-135.8,H],[-325.04,-132.7,H],[-327.53,-126.45,H],[-330.81,-112.42,H]])
// Retain construction stations for the wall, lights and deck. Add two
// intermediate points for the S bend between the gym stair and the
// parking bays. The old straight segment grazed the first riser.
const trackRoad=roads[0]
trackRoad.stations=trackRoad.pts
trackRoad.pts=[trackRoad.stations[0],[27.93,50.981,0],[24.268,51.316,0],...trackRoad.stations.slice(1)]
trackRoad.sectionWidths=[5.86,5.46,5.46,5.466]
export const ridge=ridgePlan(trackRoad.stations,H)
for(let i=10;i<trackRoad.stations.length;i++){
 const p=trackRoad.stations[i],t=-p[0]-p[1]
 p[2]=H+(t<tieT?roadRise(t):apronRise(...northGate.back(p[0],p[1]),t))
}
road(8,[[11,52,0],[10.436,58,0],[9.5,68,-1.54],[8.4,95,-5.98],[9.4,119,-9.92],[11.994,146,S],[20.2,178,S],[26.94,208,S],[...south(-97.5,75.2),S],[...south(-49,68.6),S]])
road(8,[[-152,38.4,H],[-152.35,19.27,H],[-152.42,-29.24,H],[-155.8,-37.34,H],[-159,-49,H],[-159,-104,H]])
road(5.9,[[-231.69,-45.97,H],[-237.761,-49.43,H],[-238.328,-70.72,H],[-238.26,-98,H]])
road(7,[[-232,-48,H],[-227,-38.8,H],[-211,-37.42,H],[-168.3,-37.8,H],[-156,-37.4,H]])
// Pale brick lay-by at the upper bend, not another striped through road.
road(2.14,[[-298,-119.3],[-294.4,-130],[-295.55,-142.02],[-306.94,-142.07],[-310.7,-134.54]].map(([x,z])=>[x,z,H+apronRise(...northGate.back(x,z),-x-z)]))
roads[5].footway=true
road(7,[[80,52,0],[94.7,41,0],[95.43,-16,0],[92,-61,0],[76,-70,0]])
// The full seven-metre athletic apron passes east of the new stairs.
road(7,[[-80.911,42,0],[-81.111,32,0],[-82,21,0]]) // field approach
road(4.184,[[21.998,186,gradeByZ(roads[1],186)],[30,188.5,gradeByZ(roads[1],188.5)],[37.6,186.7,S],[44.6,180.9,S]])
// Former vehicular spur remains a grading constraint only. The gate
// beside the pond is the sole opening in the teaching-side road fence.
roads[8].footway=true
const curb=v=>[...entry(0,v),approachHeight(v)]
road(8,[curb(54),curb(18),curb(3),curb(0),curb(-10),curb(-17),[...south(-49,68.6),S]])
// The entrance falls away toward the city. The visible street beyond the
// gate is an approximate, non-navigable continuation of that grade.
road(8,[curb(54),curb(91)],true)
road(12,[[-378,268,-11],[-338,278,-16],[-296,282,-18],[-170,282,-20],[-101,295,-22],[-43,319,-23.8],curb(91),[78,365,-24.7],[172,380,-24],[229,392,-24],[255,402,-23]],true)
road(6.86,[[-330.81,-112.42],[-334.39,-98.55],[-338.24,-81],[-355,-54],[-365,-42]].map(([x,z])=>[x,z,H+apronRise(...northGate.back(x,z),-x-z)]),true)
road(8,[curb(91),[...entry(0,108),approachHeight(91)],[...entry(-4.4,132),-24.69],[...entry(-14.6,156),-24.21],[...entry(-18.8,168),-23.84]],true)
export const worldBounds=[-347,310,-181,389]
// A grid row passes through every measured change of grade. Interpolating
// a 95 m crest from 94 and 96 m triangles rounds off the road profile.
const extraRows=new Set([94,118,146])
export const terrainZ=Array.from({length:321},(_,i)=>i*2-240).flatMap(z=>extraRows.has(z)?[z,z+1]:[z])
// Extra shoulder and inner vertices in each pond-side row. See the matching split
// in ground.js. No changes to the grid or sample IDs elsewhere.
export const roadJoint=16.144,pondJoint=16.247
export function ground(x,z){
 return inLot(x,z)?lotSurface(x,z,roadGrade):roadGrade(x,z)
}
export function roadGrade(x,z){
 // Exact same triangles as rendered terrain, including across approach ramps.
 if(x< -188){
  const r=ridge.sample(x,z)
  if(r&&r.d>=ridge.outside&&r.d<=ridge.inside)return r.y
 }
 const t=Math.floor(z/2)*2,j=extraRows.has(t)?1:2
 let a=Math.floor(x/2)*2,right=a+2
 if(a===16&&z>=138&&z<146){
   if(x<roadJoint)right=roadJoint
   else if(x<pondJoint){a=roadJoint;right=pondJoint}
   else a=pondJoint
 }
 const b=j===1?Math.floor(z):t,i=(x-a)/(right-a),k=(z-b)/j
 const at=(x,z)=>Math.abs(x)<=90&&z>=-52&&z<=48?0:topography(x,z)
 const u=at(right,b),v=at(a,b+j)
 if(i+k<=1){
  const corner=at(a,b)
  return corner+i*(u-corner)+k*(v-corner)
 }
 const corner=at(right,b+j)
 return corner+(1-k)*(u-corner)+(1-i)*(v-corner)
}
export const walls=[],platforms=[],buildings=[],trees=[],lamps=[],paths=[]
export function block(f,x,z,w,d,y0=-60,y1=80,type='wall'){
 const ob={f:f.at(x,z),w,d,y0,y1,type}
 walls.push(ob)
 if(type==='building')buildings.push(ob)
 return ob
}
export function platform(f,x,z,w,d,level,kind='paving'){
 platforms.push({f:f.at(x,z),w,d,level,kind})
}
export const radius=(x,z)=>Math.hypot(Math.max(0,Math.abs(x)-42.195),z)
const floorBins=new Map(),empty=[]
let floorCount=0
function bucket(x,z){return Math.floor(x/10)*1000+Math.floor(z/10)}
export function levelAt(x,z){
 let y=ground(x,z)
 if(Math.abs(x)<89&&z>=-51.8&&z<47.6&&!inLot(x,z))y=0
 if(inside(x,z,roof,-.01)||inside(x,z,extension,-.01))y=H
 const floors=floorCount===platforms.length?floorBins.get(bucket(x,z))||empty:platforms
 for(let i=floors.length-1;i>=0;i--){
  let p=floors[i], [u,v]=p.f.back(x,z)
  if(Math.abs(u)<=p.w/2&&Math.abs(v)<=p.d/2)return typeof p.level==='number'?p.level:p.level(u,v)
 }
 return y
}
export function inCampus(x,z){
 const [u,v]=south.back(x,z)
 if(x< -321&&x> -343.4&&z>-152&&z< -77.2&&closest(roads[12],x,z).d<5.329)return true
 return x< -309&&z< -108&&inside(...northGate.back(x,z),[-9.2,25,-6,20])||inside(x,z,[-321,-257,-147,-59])||inside(x,z,[-330,-291,-156,-107])||inside(x,z,[-270,-126,-140,34])||inside(x,z,[-141,95,-77,55])||inside(x,z,[-142,-53,-130,-71])||inside(x,z,[41,141,-95,38])||inside(x,z,[9,84,47,164])||inside(...gym.back(x,z),[-20.22,27.74,38,84])||inside(u,v,[-106,128,-56,148])||onRoad(x,z,3,true)
}
const spatial=new Map()
export function indexWalls(){
 floorBins.clear()
 for(const p of platforms){
  const {x,z,c,s}=p.f
  const r=(Math.abs(c*p.w)+Math.abs(s*p.d))/2+.0001
  const t=(Math.abs(s*p.w)+Math.abs(c*p.d))/2+.0001
  for(let i=Math.floor((x-r)/10);i<=Math.floor((x+r)/10);i++)for(let j=Math.floor((z-t)/10);j<=Math.floor((z+t)/10);j++){
   const k=i*1000+j
   if(!floorBins.has(k))floorBins.set(k,[])
   floorBins.get(k).push(p)
  }
 }
 floorCount=platforms.length
 spatial.clear()
 for(const w of walls){
 const r=Math.hypot(w.w,w.d)/2+1
 for(let i=Math.floor((w.f.x-r)/10);i<=Math.floor((w.f.x+r)/10);i++)for(let j=Math.floor((w.f.z-r)/10);j<=Math.floor((w.f.z+r)/10);j++){
 let key=i*1000+j;if(!spatial.has(key))spatial.set(key,[]);spatial.get(key).push(w)
 }}
}
export function obstacle(x,z,y=levelAt(x,z),pad=.3){
 const list=spatial.get(bucket(x,z))
 if(!list)return
 for(const b of list){
 if(y+.1>=b.y1||y+1.78<b.y0)continue
 const [u,v]=b.f.back(x,z)
 if(Math.abs(u)<b.w/2+pad&&Math.abs(v)<b.d/2+pad)return b
 }
}
export function walkable(x,z,y){
 if(!inCampus(x,z))return false
 let q=levelAt(x,z)
 if(y!==undefined&&Math.abs(y-q)>.34)return false
 return !obstacle(x,z,q)
}
export function safePoint(x,z,max=400){
 if(walkable(x,z))return [x,z]
 for(let r=.5;r<=max;r+=r<10?.5:2){
 let n=Math.ceil(TAU*r/(r<20?.7:2.5))
 for(let k=0;k<n;k++){
 const a=TAU*k/n,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r
 if(walkable(X,Z))return [X,Z]
 }}
 return null
}

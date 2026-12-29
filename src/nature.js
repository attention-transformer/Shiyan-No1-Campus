import {flowersFor} from './pool-terrace.js'
import {cedars} from './cedar.js'
import {ridge,mix} from './site.js'
import * as T from 'three'
import {Placements} from './instances.js'
import {groundFoliage} from './groundcover.js'
import {turn} from './bend-plan.js'
import {atGrade} from './ascent-plan.js'
import {bankPoint} from './sidewalk-plan.js'
import {smallTrees} from './teaching-garden-plan.js'
import {fish,ginkgoGrove} from './fish-plan.js'
import {pen,greenery,addStaticBatch,uniforms} from './geometry.js'
import {PI,TAU,base,gym,south,northGate,random,ground,trees,inCampus,onRoad,radius,crownDist,sightCrown,smooth} from './site.js'
import {underBuilding} from './neighborhood.js'
import {treesInPlaza,courtBeds} from './plaza.js'
const r=random(94622)
import {leafLight} from './leaf-light.js'
const foliageLight=leafLight({u:{uSun:{value:new T.Vector3(0,1,0)},uWarm:{value:new T.Color(1,1,1)},uClock:uniforms.clock,uNight:uniforms.night,uCover:{value:0}}})
const {material:leaves,geometry:cluster,coarse,fine,wood}=foliageLight
export const treeBark=wood
const colors=[
 ['#88b558','#60813a','#687f31','#525d44'],
 ['#abcd5e','#82a447','#eeb533','#b69163'],
 ['#ffc5d5','#659337','#bc5922','#97684f'],
 ['#508859','#3c6a40','#425f30','#2b573e'],
 ['#769944','#4c7c38','#cb5322','#896b59']
].map(row=>row.map(c=>new T.Color(c)))
const fineGroups=[],ranges=[],parts=new Map()
const tmp=new T.Object3D()
function sprig(geo,center,xyz,dim,rot,type,shade,shadows){
 const s=geo===fine?32:geo===coarse?72:130
 const key=geo.id+'-'+Math.floor(center[0]/s)+'-'+Math.floor(center[2]/s)+'-'+Number(shadows)
 if(!parts.has(key))parts.set(key,{geo,placements:new Placements(),crowns:[],pigments:[],shadows})
 const b=parts.get(key)
 tmp.position.fromArray(xyz)
 tmp.rotation.set(rot[1],rot[0],rot[2],'YXZ')
 tmp.scale.set(dim[0],dim[1],Math.min(dim[0],dim[1]))
 tmp.updateMatrix()
 b.placements.append(tmp.matrix)
 b.crowns.push(center[0],center[1],center[2],center[3])
 b.pigments.push(type,shade)
}
function finishGrove(){
 for(const {geo,placements,crowns,pigments,shadows} of parts.values()){
  const g=geo.clone(),n=placements.length
  g.setAttribute('crown',new T.InstancedBufferAttribute(new Float32Array(crowns),4))
  // Keep pines green, let ginkgo and deciduous street trees lose their
  // individual sprays. The same mask is used by the depth caster.
  const drop=new Float32Array(n)
  for(let i=0;i<n;i++){
   const type=pigments[2*i]
   drop[i]=geo===cluster?(type===3?0:.218):[.572,.974,.922,0,.864][type]
  }
  g.setAttribute('abscission',new T.InstancedBufferAttribute(drop,1))
  const m=placements.mesh(g,leaves)
  m.name=geo===fine?'林荫道细枝':geo===coarse?'庭院树冠':'山林'
  m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3)
  m.customDepthMaterial=leaves.userData.depth;m.castShadow=shadows;m.receiveShadow=true
  m.computeBoundingSphere();m.boundingSphere.radius+=4
  ranges.push([m,new Float32Array(pigments)])
  if(geo===fine)fineGroups.push(m)
  addStaticBatch(m)
 }
 parts.clear()
}
export function followTrees(camera,sky,quality){
 const {forestSun,forestWarm,forestWet}=foliageLight.uniforms
 forestSun.value.copy(sky.u.uSun.value);forestWarm.value.copy(sky.u.uWarm.value)
 forestWet.value=sky.u.uCover.value
 foliageLight.move(camera.position,quality)
 for(const m of fineGroups)m.visible=quality!=='eco'&&camera.position.y<=25&&m.boundingSphere.distanceToPoint(camera.position)<33
}
export function seasonTrees(season,snow){
 const j=['spring','summer','autumn','winter'].indexOf(season)
 const c=new T.Color(),ice=new T.Color('#ccd9e3')
 foliageLight.season(season,snow);groundFoliage(season,snow);flowersFor(season)
 for(const [o,p] of ranges){
  for(let i=0;i<o.count;i++){
   const type=p[i*2]
   c.copy(colors[type][j]).multiplyScalar(p[i*2+1]*(o.name==='山林'?.705:1))
   if(snow)c.lerp(ice,snow*(type===3?.17:.34))
   o.setColorAt(i,c)
  }
  o.instanceColor.needsUpdate=true
 }
 greenery.color.set(['#eaffc7','#ffffff','#ffe2aa','#acac92'][j]).lerp(ice,snow*.41)
}
function tree(x,z,h,type=0,slim=false,far=false,baseHeight,capWidth=Infinity){
 if(!far&&onRoad(x,z,-.14,true))return
 const section=x< -188&&ridge.sample(x,z)
 if(section&&section.d> -6.32&&section.d<ridge.inside+.31)return
 const [gx,gz]=gym.back(x,z)
 if(gx>-18.78&&gx<18.78&&gz>26.2&&gz<58.77)return
 const y=baseHeight??ground(x,z);h=sightCrown(x,z,y,h)
 const w=Math.min(capWidth,h*(slim?(type===3?.372:type===1?.428:.574):.648+r()*.239)),p=pen.at(x,z,r()*TAU,y),shade=.679+r()*.386
 const cy=y+h*.657
 const C=[x,cy,z,2.15/w],bark=type===1?'#d7cfb8':'#deded8'
 trees.push([x,z,h,type])
 if(far){
  // Only actual leaf silhouettes cast shadows. A solid core can poke
  // above the foliage and turn the ridge line into black facets.
  const n=(x>-260&&x<180&&z>-180&&z<200)?36:13
  for(let i=0;i<n;i++){
    const a=i*2.4+p.f.a,u=(i+r())/n,R=w*(.17+.19*r())*Math.sqrt(1-u*u)
    const len=(.53+.33*r())*w
    sprig(cluster,C,[x+R*Math.sin(a),y+h*(.38+.55*u),z+R*Math.cos(a)],[len,len*(.8+r()*.39)],[a,-.27-u*1.08,r()*PI],type,shade*(.71+.29*u),i%4===0)
  }
  return
 }
 p.block(0,0,h*.034,h*.034,0,h,'trunk')
 const t=type===1&&slim?.61:slim?.82:1
 const bend=Math.sin(x*.63+z*1.786),base=h*(.28+.033*bend)
 const thick=h*.0164*t
 const local=pen.at(x,z,0,y)
 const fork=[h*.012*bend,base,.012*h*Math.sin(z*.63)]
 p.cyl(0,-.239,0,thick,2.192,bark,wood,true)
 p.cyl(0,-.26,0,thick*1.054,2.021+.089*bend,'#b4b5a6',undefined,false)
 local.beam([0,.577,0],fork,thick*.947,bark,wood)
 if(type===3){
  p.cyl(0,h*.52,0,h*.013,h*.84,bark,wood,true)
  for(let k=0;k<9;k++)for(let j=0;j<7;j++){
   const u=k/9,a=j*TAU/7+.31*k,b=w*(.29-.235*u)
   let X=x+Math.sin(a)*b,Y=y+h*(.244+.75*u),Z=z+Math.cos(a)*b
   sprig(cluster,C,[X,Y,Z],[w*(.82-u*.59),h*(.263-u*.1)],[a,-.72,.27*r()],type,shade*(.88+.31*u),k%2===0)
  }
  return
 }
 // Street trees have a short trunk and a few weight-bearing forks, with
 // each tier branching out from the preceding one rather than radiating
 // from the same spot like spokes of a wheel.
 const n=11,group=[]
 for(let i=0;i<4;i++){
   const a=p.f.a+i*TAU*.25+.239*Math.sin(x*i+z)
   const node=[fork[0]+w*.138*Math.cos(a),base+h*(.159+.036*i),fork[2]+w*.138*Math.sin(a)]
   const mid=[mix(fork[0],node[0],.319),mix(base,node[1],.487),mix(fork[2],node[2],.424)]
   local.limb(fork,mid,h*t*.0106,bark,wood)
   local.limb(mid,node,h*t*.00681,bark,wood)
   group.push({a,node})
 }
 for(let i=0;i<n;i++){
   const a=i*2.4+p.f.a,u=(i+r())/n,l=w*(.246+r()*.113)*Math.sqrt(1-u**3)
   const dx=Math.cos(a)*l,dz=Math.sin(a)*l,dy=h*(.493+.417*u+r()*.035)
   const X=x+dx,Y=y+dy,Z=z+dz
   const {node}=group.reduce((a0,b)=>Math.cos(a-a0.a)>Math.cos(a-b.a)?a0:b)
   const mid=[mix(node[0],dx,.57),mix(node[1],dy,.44),mix(node[2],dz,.55)]
   local.limb(node,mid,h*.00486*t,bark,wood)
   local.limb(mid,[dx,dy,dz],h*.00345*t,bark,wood,true)
   const size=w*(.34+r()*.15)
   for(let k=0;k<7;k++){
    const angle=a+2.4*k,b=size*(k===6?.04:.2+r()*.17)
    const X1=X+b*Math.sin(angle),Y1=Y+size*(k/14-.24),Z1=Z+b*Math.cos(angle)
    if(k%2===0)local.limb(mid,[X1-x,Y1-y,Z1-z],h*.001986*t,bark,wood,true)
    let len=size*(.79+r()*.31)
    sprig(coarse,C,[X1,Y1,Z1],[len,len*.94],[angle,-.18-.95*r(),a],type,shade*(.82+.28*u),k%2===0)
    for(let j=0;j<2;j++){
     const r1=angle+(j-.5)*1.46
     sprig(fine,C,[X1+Math.sin(r1)*len*.24,Y1+len*(r()-.5)*.44,Z1+Math.cos(r1)*len*.24],[len*.56,len*.51],[r1,-.49+r()-.48,r()*PI],type,shade*(.84+.32*u),false)
    }
   }
 }
}
function row(f,x,z,dx,dz,n,h,t=0,slim=false){
 for(let i=0;i<n;i++){
  const [a,b]=f(x+dx*i,z+dz*i)
  tree(a,b,h*(.86+r()*.24),t,slim)
 }
}
export function plant(){
 // Woodland beyond terraces. No random trees on the track, slope route or building pads.
 for(let j=0;j<6800;j++){
   const x=-344+682*r(),z=-212+535*r()
   if(crownDist(x,z)<9.15||inCampus(x,z)||underBuilding(x,z,3.4)||onRoad(x,z,11.4)||radius(x,z)<54||z>234&&x>42)continue
   const [u,v]=south.back(x,z)
   if(u>=-119&&u<=137&&v>-65&&v<150)continue
   if(x<-250&&z>116||x>273&&z>109)continue
   if(z>79&&z<170&&x<-90&&x>-183&&r()<.46)continue
   if(x<-272&&z<42&&r()<.69)continue
   if(x< -316&&z< -95){
    const [ax,az]=northGate.back(x,z)
    if(ax> -16&&ax<21&&az>6&&az<38)continue
   }
   const t=r()
   const length=(6+(x<-77&&z>34?6:10)*r())
   let k=x>-105&&x<-55&&z<147&&z>52?.46:x>-48&&x<-15&&z<134&&z>56?1.52:1
   tree(x,z,k*length,t>.75?3:t<.044?1:0,false,true)
 }
 for(let i=0;i<143;i++){
   let x=-74+r()*160,z=-78-r()*34
   if(x<-52||x>51)continue
   tree(x,z,10+r()*9,i%3?0:3,false,true)
 }
 for(let x=-126;x<109;x+=6.6){
   if(x>=-65.82&&x<=89)continue
   const z=61+3*r()
   if(onRoad(x,z,2))continue
   tree(x,z,9+r()*4,r()>.83?1:0)
 }
 for(const s of [-1,1]){
   tree(42.76+s*16.727,57.41+s*.6,13.9+s*.7,0)
   tree(42.76+s*17.14,64.35+s*.6,11.7,0)
 }
 row(base,-144,74,5.7,-1.325,12,9.5,0)
 row(base,-185,16.39,6.4,.73,4,9.8)
 row(base,-233.591,-93.22,0,6.63,5,9.76,0)
 row(base,-233.5,-59.8,0,7.42,2,10.38,0)
 row(base,-225,-105,5.58,0,4,13.24,0)
 row(base,-197.34,-105,5.58,0,5,14.52,0)
 tree(-206.7,-102.385,16.44,0);tree(-197,-102.621,15.721,0)
 row(base,-145.812,-27,0,6.02,10,4.74,1)
 row(south,-101.52,19.3,0,9.88,1,6.79,0)
 tree(...south(-99.68,34.541),8.86,0)
 row(base,-164,-90.6,0,5.56,8,9.494,0)
 // Keep the stairs, the white canopy and the service spaces in sight.
 // The crown above the burgundy hedge follows the inventory photo.
 row(base,-222,-33.658,6,0,3,8,0)
 // Limit the spread above the second-floor shop so no branches pass
 // through the service window or the camera on the top landing.
 tree(-192.366,-31.049,11.933,0,false,false,undefined,5.285)
 tree(-165.88,-33.693,9.827,0)
 row(base,-263,-100,0,8,6,9,0)
 for(let [x,z,h] of [[-269,-60,12],[-273,-70,16],[-282,-92,19],[-283,-99,13],[-278,-116,14],[-273,-88,10],[-292,-59,13],[-296,-63,10],[-302,-71,11],[-308,-70,14],[-318,-82,16],[-319,-91,14],[-319,-99,15],[-321,-109,13],[-309,-116,11],[-287,-135.42,7.71],[-318.75,-147,9],[-285,-87,12],[-298,-81,9],[-274,-137,8],[-302,-85,9]])tree(x,z,h)
 for(const [x,z,h] of [[6.271,-3.25,7.1],[15.906,-5.41,9.75],[19.455,-5.631,7.54],
  [-2.69,-23.47,6.113],[.96,-26.226,5.04],[6.16,-22.673,8.721],[8.56,-27.695,13.35],[13.207,-25.47,11.18],
  [2.62,-31.84,10.31],[12.46,-31.9,11.29],[8.377,-34.793,12.99],[18.239,-33.674,8.59],
  [-11.832,2.851,7.702],[-13.87,-3.862,12.63],[-15.012,7.34,8.9],[-13.66,10.58,10.494],
  [-17.49,14.66,12.51],[-11.92,17.43,13.56],[-16.12,20.194,11.89]])tree(...northGate(x,z),h,0,true)
 row(base,-352.73,-139.2,.483,5.77,11,10.816,0)
 row(base,-351.76,-102.11,-1,6.435,6,15.54,3,true)
 row(base,-325.24,-99.17,-1.42,7.27,4,14.41)
 row(northGate,-14.39,3.17,-.13,3.9,5,8.481,0)
 row(base,62,-69,6.18,0,5,10.34)
 row(base,103,-67,5.79,0,9,10.54)
 row(base,114,-51,5.85,0,6,8.2)
 row(base,115,-28,0,6.54,5,9.03)
 row(base,-84,48.9,5.43,0,3,9.54)
 row(base,-76,62,5.4,1.31,6,11.1)
 row(base,90,-52,0,8,10,8.4,0)
 row(base,-69,49.1,6,0,2,8,0)
 row(base,-42,68.51,5.75,.79,7,8.14,1)
 for(const x of [-31.37,-38.35,-45.116,-51.72,-58.55,-64.176,-73.7])tree(x,49.723,7.313+r()*1.737,0,true)
 for(let v of [33.101,38.609]){
   row(south,-23.034,v,2.554,0,10,v<36?8.45:8.1,3,true)
   row(south,9.782,v,2.567,0,6,v<36?8.05:7.68,3,true)
 }
 for(const [u,v,d,h] of courtBeds){
   const delta=d>7.41?1.81:d>=4.66&&u>0?1.202:0
   for(let k of delta?[1,-1]:[0])tree(...south(u,v+k*delta),h*(k===1?.917:1),0,u>0&&d>4.66)
 }
 row(south,-36.46,1.467,0,6.109,4,8.34,0)
 row(south,-19.95,-26.81,2.92,0,2,8.16,0)
 tree(...south(-20.496,-26.62),11.848,3,false)
 row(south,-11.87,-26.81,5.29,0,2,5.671,0)
 row(south,10.44,-26.81,5.144,0,5,5.826,0)
 for(const [u,v,h,type] of treesInPlaza)if(!(u===3.2&&v===47.8))tree(...south(u,v),h,type)
 row(south,-37.9,48.3,5.2,-1.2,3,9,1)
 row(south,-100.7,44.4,.48,5.24,4,8.79)
 row(south,-41.4,83.5,0,5.55,3,9.17)
 row(south,-27.2,81,0,6.2,3,8.31,1)
 row(south,-17,79.12,6.5,0,7,9.2,2)
 row(south,-17,101,5.9,0,8,10,0)
 row(south,21,80,0,7,3,8.48,2)
 row(south,-16,81,0,7,3,10.3,0)
 row(south,5,79,8.6,0,2,9.15,0)
 row(south,-17,97,7,0,3,10.4,2)
 row(south,102.2,7.128,0,5.2,4,8.5,0)
 row(south,107.4,32.38,5.74,.03,4,10,0)
 row(south,87.936,10.03,0,6.28,3,7.23)
 row(south,94.869,8.527,0,6.57,3,8.62)
 row(south,84.729,35.901,.1,8.72,6,10.395)
 row(south,102.751,-17.096,6.379,.02,4,11.14)
 tree(...south(71.164,33.72),6.4,0)
 row(south,82.12,73,0,5.514,4,9.79)
 row(south,38.186,90.235,6.27,0,6,10.18)
 // The left staircase and upper approach must be free of trunks.
 row(base,-19,124,4,6.2,9,12)
 for(const [u,v,h,t] of [[3.17,7.626,12.712,0],[8.748,7.227,14.38,0],[14.816,7.706,13.648,1],[20.672,7.464,14.985,0],[26.708,7.859,16.187,0],[31.783,7.616,14.596,4],[34.551,9.269,11.844,0],[1.47,15.426,13.642,0]])tree(...turn(u,v),h,t)
 for(const [u,v,h] of ginkgoGrove)tree(...fish(u,v),h,1,true)
 for(let [x,z,h,type,slim] of [
   [19.821,-6.76,7.337,0],[18.933,-14.216,7.365,0],
   [-16.88,2.433,6.73,1],[-20.46,10.701,7.361,0],[-24.675,14.825,12.133,0],
   [18.665,10.974,6.813,0]
 ])tree(...fish(x,z),h,type,slim)
 for(let i=0;i<ridge.sections.length;i++){
   const [x,y,z]=ridge.sections[i].point(-7.25-r()*2.56)
   if(i%3!==1)tree(x,z,8.321+4.912*r(),3,true)
   const sec=ridge.sections[i]
   if(sec.t>303&&sec.t<407){
     if(i%3!==2){
       const [a,,b]=sec.point(7.895+2.53*r())
       tree(a,b,14.72+r()*6.79,i%4===0?3:0,true)
     }
     if(i%3===1){
       const [a,,b]=sec.point(14.64+2*r())
       if(a< -259)tree(a,b,16.613+5.821*r(),0,true)
     }
   }
 }
 for(const [x,z,h,t] of [[26.642,31.537,9.18,0],[29.497,35.269,11.142,0],[30.427,38.041,9.132,0],[31.142,41.743,8.523,0],[27.96,24.54,7.62,3],[33.49,27.76,8.362,0],[-12.76,66.241,7.33,4],[-17.621,48.23,10.81,0],[-11.691,75.541,9.484,0],[-16.073,79.053,8.814,0]]){
   if(!onRoad(...gym(x,z),.879))tree(...gym(x,z),h,t)
 }
 // The vault over the uphill walk opens at the athletic field. Trunk
 // bases on the left are on the retained hillside, not the asphalt.
 for(let s=27.89;s<154.4;s+=6.91+r()*1.6){
   const [x,z]=atGrade(s,5.867+r()*.77+(s>123?1.08:0))
   tree(x,z,7.96+4.63*r(),s>120&&s<130?4:0,s<80,false,Math.max(ground(x,z),ground(...atGrade(s,1.2))+1.61))
 }
 for(let s=21.5;s<122.1;s+=7.63){
   if(s<102||(s>104&&s<113))continue
   const [x,z]=atGrade(s,-4.822-r()*.65)
   tree(x,z,(s<73?7.95:9.63)+r()*2.963,s>78&&s<91?1:0,s<73)
 }
 for(let s=54;s<162;s+=3.95){
   const [x,z]=atGrade(s,8.78+r()*1.6)
   tree(x,z,7.35+r()*5.422,s>90&&s<126?3:0,true,true)
 }
 // Close, dense margin visible behind the pond across the diagonal lane.
 for(let i=0;i<48;i++){
   const u=-24+r()*48,v=-18.2-(u+7.76)*.961-r()*9.17
   const [x,z]=fish(u,v)
   if(!onRoad(x,z,2.61)&&!underBuilding(x,z,.95)&&v< -18.86-u)tree(x,z,6.63+6.4*r(),i%4===0?3:0,false,i%3!==1)
 }
 // Wooded cut behind the glass passage (5 / 11). The old algorithm
 // discarded every tree inside the school envelope, leaving this entire
 // mountain bare. Stagger high trunks among lower clusters, never over
 // the corridor, the pavilion platform or the nearest teaching wing.
 const bank=random(358796)
 for(let v=-20.36;v<=38;v+=3.481){
  for(let u=26.991;u<59.9;u+=3.828){
    const a=u+bank()*1.828-1.014,b=v+bank()*2.381-1.199
    const [x,z]=gym(a,b),[s,t]=south.back(x,z)
    if(a<25.82||b< -22.1||s> -84.89||underBuilding(x,z,1.927)||onRoad(x,z,1.87))continue
    if(b>32&&a<30||b>36&&s> -95||a>54&&b>11)continue
    const h=6.1+bank()*6.784+1.966*smooth(-21,11,v)
    const close=(a<30.41&&b<30||b< -15.861||b>20||s> -90.36)
    const t0=bank(),full=close&&bank()<.581
    const base=ground(x,z)
    tree(x,z,h,t0>.73?3:t0<.121?1:0,full&&a<29,!full)
    if(!full){
      // Short trunk and shade underneath the higher canopy.
      const p=pen.at(x,z,0,base)
      p.cyl(0,h*.116,0,.146,h*.563,'#918884',wood,close)
      p.block(0,0,.276,.28,-.347,h*.73,'trunk')
    }
    if(close||bank()>.41){
      for(let i=0;i<3;i++){
        const [x,z]=gym(a+bank()*1.363-.57,b+bank()*1.871-1.02)
        const y=ground(x,z),w=1.23+bank()*1.412
        pen.ball(x,y+.334,z,w,.994+bank()*1.211,w*.817,i%2?'#446623':'#355325',greenery,false)
      }
    }
  }
 }
 // The 2018 campus panorama and the 2024 flight show a dense green
 // crown between the gym wing and the drive. Roots follow the bank.
 const treeRand=random(91409)
 for(let v=-30.34;v<46.51;v+=2.806+treeRand()*1.445){
   const [u,y,z]=bankPoint(v,.41+treeRand()*.223)
   const [x,b]=gym(u,z)
   tree(x,b,8.667+treeRand()*3.729,0,v<19,false,y,v<19?4.624:6.146)
   if(v>24.7){
     const [u1,y1,z1]=bankPoint(v+.883,.79)
     tree(...gym(u1,z1),6.213+treeRand()*2.461,0,true,false,y1,4.916)
   }
 }
 for(const [u,v,h,t] of smallTrees)tree(...south(u,v),h,t,true,false,undefined,3.587)
 cedars(wood)
 finishGrove()
}

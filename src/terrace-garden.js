// 4653857 shows the instrument and tiers around 04:06. The pool and
// garden apron stay clear of stone pillars per the visitor. The sundial and shrubs are on the biology
// atlas cards for ivy and toothed holly. Small ornamentation is approximate.
import * as T from 'three'
import {PI,TAU,gym,S,random,platform} from './site.js'
import {Pen,metal,stone,mat,tune,stucco,greenery} from './geometry.js'
import {hang} from './groundcover.js'
import {wisdomPond} from './wisdom-pond.js'
import {treeBark} from './nature.js'
import ringData from '../assets/armillary.glb'
import sunData from '../assets/sundial.glb'
import {hedgerow} from './roadside.js'
import {balustrade} from './stairs.js'
const rnd=random(719442)
const bronze='#594131',antique='#84654a',oxidized='#47483e',light='#d1ccbf',bark='#64534c'
const granite='#66564b',dark='#423934'
const stoneSteps=new T.CylinderGeometry(1,1,1,88)
const knob=new T.CylinderGeometry(.87,1,1,12)
function tier(p,bottom,r,height,color){
 p.put(stoneSteps,0,bottom+height/2,0,r,height,r,color,stone)
 p.put(stoneSteps,0,bottom+height-.023,0,r+.019,.045,r+.019,'#ac9280',stone)
 // Cylindrical treads share the same radial limit in the walk surface.
 platform(p.f,0,0,2*r,2*r,(u,v)=>Math.hypot(u,v)<r+.014?p.y+bottom+height:p.y+bottom,'tier')
}
function swan(p,angle){
 const q=p.at(0,0,angle)
 // Curved brace, feet and an open scroll below the equatorial ring.
 const rail=[[1.224,1.16,0],[1.166,1.357,0],[1.14,1.606,0],[.919,1.78,0],[.668,2.18,0],[.88,2.461,0],[1.185,2.605,0],[1.225,2.756,0],[1.158,2.934,0],[1.143,3.282,0]]
 for(let i=1;i<rail.length;i++){
   q.beam(rail[i-1],rail[i],.092+.016*Math.cos(i),bronze,metal)
   q.ball(...rail[i],.26,.258,.223,i%3?bronze:antique)
 }
 for(let z of [-.104,.104]){
   q.ball(1.28,1.221,z,.364,.131,.213,bronze)
   for(let j=-1;j<=1;j++)q.ball(1.426,1.194,z+j*.041,.116,.12,.049,antique)
   q.beam([.89,1.832,z],[.59,1.988,z],.051,antique)
   q.beam([.59,1.988,z],[.67,2.211,z],.051,bronze)
 }
 q.ball(1.14,3.243,0,.379,.222,.214,antique)
 q.cyl(1.14,3.317,0,.106,.189,bronze)
 for(let i=0;i<6;i++){
   const a=TAU*i/6
   q.ball(.719+.166*Math.cos(a),2.328+.172*Math.sin(a),0,.109,.127,.144,antique)
 }
}
async function armillary(asset,p){
 for(let i=0;i<3;i++)tier(p,i*.148,3.27-i*.284,.148,i===2?granite:dark)
 p.box(0,.731,0,3.578,.586,3.578,'#373733',stone)
 p.box(0,.487,0,3.734,.126,3.734,'#47403d',stone)
 p.box(0,1.051,0,3.696,.125,3.696,'#534c45',stone)
 p.box(0,1.14,0,3.357,.117,3.357,'#38352f',stone)
 p.block(0,0,3.716,3.716,-.2,3.71)
 for(let j=0;j<4;j++){
  const b=p.at(0,0,PI*.5*j)
  b.box(0,.775,1.797,2.81,.319,.03,'#2b2c2a',metal)
  b.box(0,.772,1.818,2.75,.28,.015,'#5d5546',metal)
  b.box(0,.772,1.83,2.683,.236,.025,'#34302b',metal)
  b.box(0,1.243,1.242,2.733,.103,.111,bronze,metal)
  swan(p,PI*(j+.5)*.5)
 }
 for(let j of [-1,1]){
   p.box(0,1.216,j*.482,3.174,.13,.157,bronze,metal)
   p.box(j*.482,1.216,0,.157,.13,3.174,bronze,metal)
 }
 p.cyl(0,1.386,0,.234,.49,bronze)
 for(let h of [1.32,1.46,1.54,1.724,1.914])p.cyl(0,h,0,.367,.064,antique)
 p.put(knob,0,1.758,0,.216,.581,.216,oxidized,metal)
 const h=3.277
 const model=await asset(ringData,p.at(0,0,0,h),mat('#795b43',{metalness:.521,roughness:.326}))
 model.name='智苑 · 环形仪器'
 for(let i=0;i<96;i++){
   const t=p.at(0,0,TAU*i/96)
   t.box(1.251,h+.053,0,i%4?.027:.058,.007,.012,'#bf985e',metal,false)
   if(i%24===0){
     t.beam([1.091,h,0],[1.449,h,0],.059,oxidized)
     t.ball(1.432,h,0,.177,.16,.165,antique)
   }
 }
}
async function sundial(asset,p){
 const sun=await asset(sunData,p,tune(mat('#c8bbae',{roughness:.786}),'roof'))
 sun.name='智苑 · 日晷'
 const tilt=42*PI/180,c=Math.cos(tilt),s=Math.sin(tilt)
 const xy=(x,z,h)=>[x,1.846+c*h-s*z,c*z+s*h]
 p.beam(xy(0,0,-.283),xy(0,0,.617),.012,'#51504a')
 for(let i=0;i<96;i++){
   const t=i*TAU/96,u=Math.sin(t),v=Math.cos(t)
   const radial=k=>xy(k*u,k*v,.079)
   p.beam(radial(.446),radial(i%8===0?.323:i%4===0?.372:.41),i%8===0?.006:.003,'#837868',metal,false,false)
 }
 p.box(0,.489,.693,.624,.345,.031,'#a09a91',stone,true,0,-.071)
 p.box(0,.49,.709,.573,.305,.018,'#aeadab',stone,true,0,-.071)
 p.block(0,0,1.52,1.51,-.1,2.44)
}
function pruned(p,scale=1){
 const parts=[[0,0,0],[-.137,.667,0],[.019,1.273,.144],[.21,1.692,.094],[.118,2.231,.121],[-.13,2.633,.199],[.029,2.973,.211]]
 const pt=([x,y,z])=>[x*scale,y*scale,z*scale]
 for(let i=1;i<parts.length;i++){
  p.beam(pt(parts[i-1]),pt(parts[i]),(.149-i*.016)*scale,bark,treeBark)
  p.ball(...pt(parts[i]),(.31-.033*i)*scale,.286*scale,(.31-.033*i)*scale,bark,treeBark)
 }
 function bunch(x,y,z,w,branch){
  const v=pt([x,y,z]),a=pt(parts[branch]),t=pt([x*.81,y-.386,z*.76])
  p.beam(a,t,.055*scale,bark,treeBark)
  p.beam(t,v,.029*scale,bark,treeBark)
  for(let i=0;i<=8;i++){
   const u=TAU*i/8,r=i===8?0:.323*w
   p.ball(...pt([x+r*Math.sin(u),y+rnd()*.113+(i===8?.126:0),z+r*Math.cos(u)]),w*scale*.626,w*scale*.388,w*scale*.588,i%3?'#52782c':'#5b7a27',greenery,i%4===1)
  }
 }
 bunch(-.884,1.535,.072,1.139,1)
 bunch(.562,1.942,-.634,1.019,2)
 bunch(.824,2.384,.312,.87,3)
 bunch(-.55,2.487,.312,.833,4)
 bunch(.01,3.059,.051,1.587,5)
 p.block(0,0,.47,.47,0,2.87*scale)
}
function border(p,w,d,trees){
 p.box(0,.092,0,w,.384,d,'#716353',stone)
 p.box(0,.288,0,w+.073,.089,d+.055,'#b09877',stone)
 p.box(0,.334,0,w-.178,.046,d-.142,'#50452d',greenery,false)
 p.block(0,0,w,d,-.1,.68)
 hedgerow(p.at(0,d*.5-.338,0,.326),w-.069,.569,.565,['#405820','#566d24','#4d6625'],false)
 for(let i=0;i<trees;i++){
   const x=(i-(trees-1)*.5)*w/trees
   p.ball(x,1.101,d*.5-1.056,1.526,1.331,1.592,i%2?'#752e3a':'#643342',greenery)
   if(i%2===0)pruned(p.at(x,-d*.224,rnd()*PI,.347),1.09+rnd()*.256)
 }
}
function beds(p){
 for(let side of [-1,1]){
  border(p.at(side*9.092,59.974,side*.127),7.827,3.844,4)
  if(side>0)border(p.at(side*14.19,51.823),4.65,5.21,2)
 }
 for(let [x,z,ang,k] of [[-9.11,70.41,.89,1.216],[9.17,66.01,-.037,1.054],[-6.62,76.614,2.35,.931]]){
   const a=p.at(x,z,ang)
   a.cyl(0,.159,0,1.095,.427,'#654635',stone)
   a.cyl(0,.399,0,1.132,.073,'#996d59',stone)
   a.cyl(0,.438,0,1.064,.035,'#526123',greenery)
   a.block(0,0,2.061,2.065,-.12,.483)
   pruned(a.at(0,0,0,.463),k)
 }
 // Keep the entire pool and entrance apron clear of decorative columns.
 wisdomPond(p)
 // Rank of vines on the back wall of the recessed sundial court.
 const rear=p.at(25.036,37.19)
 rear.box(0,2.432,0,5.71,5.419,1.007,'#a9a492')
 rear.block(0,0,5.776,1.012,-.3,5.34)
 balustrade(rear.at(0,.274,0,5.19),5.698)
 for(let i=0;i<12;i++)rear.box(0,i*.385+.325,.508,5.69,.011,.019,'#706e66',stone,false)
  for(let j=0;j<11;j++){
   const x=-2.32+j*.467,h=1.73+1.87*Math.pow(Math.cos(x*.993),2)+rnd()*.437
   rear.ball(x,h*.5+.266,.63,1.002,h*.847,.58,'#34582a',greenery,false)
   hang(rear,x,h+.156,.938,1.252+rnd()*.927,h+.396,'#547747')
   hang(rear,x+.351,h*.724,1.018,1.09,h*.77,'#45733b')
 }
 p.box(27.366,.155,40.518,2.213,.586,6.338,'#847863',stone)
 p.block(27.366,40.518,2.213,6.338,-.174,1.43)
 for(let x of [26.891,27.694,28.486]){
   for(let v of [38.3,39.3,40.3,41.3,42.3]){
     p.ball(x,1.01+rnd()*.223,v,2.693,2.229,2.117,'#496329',greenery)
   }
 }
 const q=p.at(22.797,42.21)
 for(let j=0;j<2;j++){
   const a=q.at(1.654,-4.283+j*.398)
   a.box(0,.179-j*.071,0,4.252,.358-j*.142,.418,'#9f9684',stone)
   platform(a.f,0,0,4.252,.416,S+.358-j*.142)
 }
}
export async function terraceGarden(asset){
 const p=new Pen(gym,S)
 await Promise.all([armillary(asset,p.at(1.251,66.918,.172)),sundial(asset,p.at(22.797,42.21,-.432))])
 beds(p)
}

import {PI,H,TAU,random} from './site.js'
import {pen,metal,stucco,stone,mat,greenery,glass,paint} from './geometry.js'
import {banner} from './sports-details.js'
import {hedgerow} from './roadside.js'
const rnd=random(4017)
const steel='#b7bfc2',ash='#4c5353',edge='#cbc5b8'
const base=pen.at(0,0,0,H)

// The 31 August panorama shows a small red stone dais with shallow steps,
// symmetrical patterned squares and free-standing notice frames under trees.
function stage(f){
 const granite='#9e6352'
 for(let i=0;i<3;i++){
   const w=5.421-.465*i,d=3.759-.536*i
   f.box(0,.073+i*.143,0,w,.146,d,i===0?'#ae7465':granite,stone)
   f.box(0,.132+i*.143,0,w+.013,.029,d+.013,'#c18b75',stone,false)
   for(const s of [-1,1]){
     for(let j=-2;j<3;j++)f.box(.89*j,.152+i*.143,d*.5*s,.013,.022,.468,'#684637',stone,false)
   }
 }
 f.box(0,.53,-.751,.938,.217,.94,'#b99575')
 f.cyl(0,8.963,-.736,.087,16.778,steel)
 f.cyl(0,1.26,-.736,.137,1.346,'#858d8f')
 f.ball(0,17.42,-.736,.242,.242,.242,steel)
 f.block(0,0,5.447,3.78,0,1)
 banner(f,0,-.735,H+17.23)
}
function displayPapers(){
 const map=paint(576,220,(g,w,h)=>{
   g.fillStyle='#dae1d9';g.fillRect(0,0,w,h)
   g.fillStyle='#9f3022';g.fillRect(0,0,w,21)
   for(let j=0;j<4;j++){
     const x=j*141+12
     g.fillStyle=['#809197','#598498','#5d7f77','#8fabc1'][j]
     g.fillRect(x,28,127,42)
     for(let k=0;k<15;k++){
      g.fillStyle=k===0?'#b36a44':k===7?'#883832':'#5b717c'
      g.fillRect(x+1,77+k*9,rnd()*43+79,k%7?2:5)
     }
     g.fillStyle='#e8dbae'
     for(let k=0;k<9;k++)g.fillRect(x+2+k*12,8,8,6)
   }
 })
 return mat('#fffaf3',{map,roughness:.46})
}
function rail(q,w,m){
 q.box(0,1.508,0,w,1.348,.106,'#435457',metal)
 q.box(0,2.233,.063,w+.22,.114,.386,ash,metal)
 q.box(0,2.304,.087,w+.261,.043,.419,steel,metal)
 q.box(0,.81,.026,w+.123,.073,.112,steel,metal)
 q.plane(0,1.508,.066,w-.161,1.219,m)
 for(const s of [-1,1]){
  q.box(s*(w*.5-.22),1.074,0,.079,2.15,.087,steel,metal,false)
  q.box(s*(w*.5-.22),.137,0,.174,.245,.157,ash)
 }
 q.block(0,0,w,.17,0,2.32)
}
function ledge(q,w,depth){
 for(let i of [-1,1]){
   q.box(0,.158,i*depth*.5,w,.335,.172,'#a9a398')
   q.box(0,.312,i*depth*.5,w,.059,.229,edge)
   q.box(i*(w*.5-.086),.151,0,.168,.322,depth-.09,'#b4ae9c')
 }
 q.box(0,.113,0,w-.194,.242,depth-.152,'#4e5931',greenery,false)
 q.block(0,0,w,depth+.13,0,.41)
}
export function seniorCourt(){
 stage(base.at(-202.27,-95.835))
 const m=displayPapers()
 for(let i=0;i<7;i++)rail(base.at(-235.36,-94.17+i*4.351,-PI/2),4.14,m)
 for(let [x,w] of [[-216.11,22.91],[-186.05,24.06]]){
   ledge(base.at(x,-104.196),w,6.446)
   for(let k of [-1,0,1])rail(base.at(x+k*5.057,-100.718),4.182,m)
   hedgerow(base.at(x,-101.532),w-.163,.912,.972,undefined,false)
 }
 ledge(base.at(-163.816,-70.59,PI/2),43.131,4.657)
 ledge(base.at(-233.716,-82.302,PI/2),25.47,3.04)
 ledge(base.at(-233.716,-56.442,PI/2),14.98,3.04)
 for(let [x,z] of [[-218.89,-95.82],[-187.386,-95.71],[-202.28,-92.57],[-170.19,-70.8],[-224.212,-45.8]]){
   const t=base.at(x,z)
   t.cyl(0,.011,0,.414,.022,edge,stone,false)
   t.cyl(0,.028,0,.337,.018,'#373e40',metal,false)
   for(let v=-2;v<=2;v++)t.box(0,.041,v*.089,.471,.012,.022,'#525958',metal,false)
 }
 // The small trees between the hall and the sports roof have curbed pits.
 for(let z=-27;z<28;z+=6.02){
   const q=base.at(-145.812,z)
   q.box(0,.093,0,2.691,.186,2.691,edge)
   q.box(0,.193,0,2.313,.018,2.311,'#5a6741',greenery,false)
   q.block(0,0,2.7,2.7,0,.21)
 }
}

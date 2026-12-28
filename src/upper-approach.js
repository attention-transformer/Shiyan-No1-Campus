// Outline, road centreline, small 2F building and six-sided shelter from the
// March 2025 plan. The entrance is based on the school film, see below.
// This is a visual exterior. It contains no access systems or interior plan.
import * as T from 'three'
import {pen,Pen,mesh,mat,metal,stone,stucco,glass,lit,bulbs} from './geometry.js'
import {TAU,PI,base,northGate,gardenKiosk,northLevel,ground,platform} from './site.js'
import {forecourt} from './north-forecourt.js'
import {character} from './gate.js'
import {hedgerow} from './roadside.js'

const sand='#d7cebb',milk='#ece5d7',cap='#a7a59b',slate='#6c756c',steel='#656e70'
const roof='#4d5555',timber='#7a4936'
function shelter(){
 const y=ground(...gardenKiosk())+.21
 const q=new Pen(gardenKiosk,y)
 const at=(i,r,y=0)=>[Math.sin(i*TAU/6)*r,y,Math.cos(i*TAU/6)*r]
 function cone(lo,hi,r,s,color){
   const shape=new T.CylinderGeometry(s,r,hi-lo,6,1,false)
   const o=mesh(shape,mat(color));o.rotation.y=-gardenKiosk.a
   o.position.set(gardenKiosk.x,y+(hi+lo)/2,gardenKiosk.z);o.name='北区六角亭 · 形制推定'
 }
 cone(-.88,0,3.04,3.04,'#9e998c')
 cone(-.08,.04,3.12,3.12,'#d8d1c2')
 cone(2.923,3.06,3.736,3.724,slate)
 cone(3.056,3.67,3.74,1.466,roof)
 cone(3.67,4.52,1.476,.116,roof)
 q.cyl(0,4.53,0,.149,.32,steel)
 q.ball(0,4.77,0,.268,.364,.268,'#917c55')
 platform(q.f,0,0,6.223,6.223,(x,z)=>{
   const d=Math.max(Math.abs(x),Math.abs(.5*x+.866*z),Math.abs(.5*x-.866*z))
   return d<2.686?y+.04:ground(...q.f(x,z))
 },'shelter')
 for(let i=0;i<6;i++){
   const [x,,z]=at(i,2.79)
   q.cyl(x,1.61,z,.132,2.864,timber,stucco)
   q.cyl(x,.214,z,.207,.366,cap,stucco)
   q.block(x,z,.36,.36,-.55,3.05)
   q.beam(at(i,2.8,2.769),at(i+1,2.8,2.769),.127,timber,stucco,true)
   q.beam(at(i,2.8,2.115),at(i+.312,2.433,2.783),.075,timber,stucco,true)
   q.beam(at(i,2.8,2.115),at(i-.312,2.433,2.783),.075,timber,stucco,true)
   q.beam(at(i,3.835,3.06),at(i,1.465,3.71),.082,slate,stucco)
   q.beam(at(i,1.465,3.71),at(i,.08,4.525),.08,slate,stucco)
   const interp=(a,t,b,c)=>{
     const v=at(i,b,c),d=at(i+1,b,c)
     return v.map((n,j)=>n+(d[j]-n)*a/t)
   }
   for(let k=1;k<23;k++){
     q.beam(interp(k,23,3.742,3.077),interp(k,23,1.47,3.703),.034,k%2?'#465050':'#67706b',stucco,false,false)
     if(k%2)q.beam(interp(k,23,1.473,3.706),at(i,.056,4.526),.029,slate,stucco,false,false)
   }
   if(i===1||i===3||i===5)continue
   const [a,,b]=at(i+.5,2.394)
   const p=q.at(a,b,-(i+.5)*TAU/6)
   p.box(0,.492,0,2.56,.095,.48,timber)
   for(const c of [-1,1])p.box(c,.253,0,.167,.44,.35,slate)
   p.block(0,0,2.51,.42,0,.52)
 }
}
function smallWing(){
 const q=pen.at(-302.84,-154.74,.008,ground(-302.84,-154.74)-.066)
 q.box(0,1.63,0,18.81,10,6.68,'#e0ddd3')
 q.block(0,0,18.87,6.815,-4,7,'building')
 for(let j=0;j<2;j++){
   const h=j*3.228+1.861
   for(const u of [-7.41,-4.446,-1.482,1.482,4.446,7.41]){
     const door=!j&&u===1.482
     q.box(u,door?1.368:h,3.384,2.191,door?2.765:1.755,.181,'#4b6670',u<4&&j?glass:lit,false)
     for(let k=-1;k<=1;k++)q.box(u+k*1.093,door?1.368:h,3.495,.056,door?2.751:1.757,.07,cap,metal,false)
     if(door)q.box(u,2.864,4.016,2.927,.142,1.58,milk)
     else{
       q.box(u,h+.397,3.506,2.21,.063,.08,cap,metal,false)
       q.box(u,h-.91,3.46,2.378,.119,.382,milk)
     }
   }
   q.box(0,h+1.236,0,18.991,.17,6.946,milk)
 }
 q.box(0,6.689,0,19.13,.346,6.988,'#afa99e')
 for(const side of [-1,1]){
   q.box(8.993*side,3.184,3.465,.12,6.841,.116,milk)
   q.box(0,7.012,3.358*side,18.986,.414,.174,milk)
 }
}
export async function upperApproach(lamp,asset){
 // The school video published 2025-03-10, t=120.48, shows that the
 // skyline is open. A rose-coloured upright on the left and a low
 // freestanding name wall on the right frame the bend in the drive.
 const q=new Pen(northGate,northLevel)
 const rose='#d6a6a0',pale='#eadbca',seam='#a27f74',clay='#b8877d'
 const blade=q.at(-5.18,-.33)
 blade.box(0,4.218,0,1.555,8.726,2.192,rose)
 blade.block(0,0,1.609,2.236,-.52,8.62)
 blade.box(-1.263,7.231,.127,1.352,2.709,1.707,rose)
 blade.box(-1.279,5.841,.113,1.431,.294,1.931,sand)
 blade.box(-.76,8.576,0,3.553,.237,2.812,pale)
 blade.box(-.76,8.731,0,3.602,.079,2.967,'#93837b',metal)
 blade.box(-.12,.456,.004,2.139,1.41,2.713,clay)
 blade.box(-.116,1.166,.009,2.213,.144,2.772,sand)
 for(const side of [-1,1]){
   const f=blade.at(0,0,side===1?0:PI)
   for(let j=1;j<=9;j++){
    f.box(0,j*.832+.321,1.107,1.547,.028,.022,seam,metal,false)
    if(j>=7)f.box(-side*1.273,j*.832+.321,.985,1.38,.031,.022,seam,metal,false)
   }
   for(let i=-1;i<=1;i++)f.box(.524*i,4.817,1.119,.021,7.275,.026,seam,metal,false)
 }
 for(let j=0;j<5;j++){
   blade.box(.811,7.316-j*1.19,-.084,.197,.54,1.91,'#dba69d')
 }
 await forecourt(q,asset)
 // Name panel and slightly proud brass letter forms on dark polished stone.
 const n=q.at(11.41,.046,-.034)
 n.box(0,.417,-.56,13.217,5.165,1.262,'#e8c9bc')
 n.box(0,3.014,-.618,13.308,.096,1.343,pale)
 n.block(0,-.49,13.225,1.628,-.63,3.12)
 n.box(0,.351,-.078,13.293,.745,.561,clay)
 for(let j=0;j<16;j++)n.box((j-7.5)*.817,1.683,.071,.014,2.331,.021,clay,metal,false)
 for(let k=0;k<4;k++)n.box(0,.743+.51*k,.073,13.139,.013,.026,clay,metal,false)
 const slab=n.at(.571,.388,0,-.205)
 slab.box(0,1.103,.088,10.83,2.133,.961,'#584743')
 slab.box(0,1.141,.531,10.63,1.921,.209,'#382e31',metal)
 for(let s of [-1,1]){
   slab.box(s*5.271,1.136,.649,.027,1.82,.03,'#bdafa0',metal,false)
   slab.box(0,1.138+s*.904,.649,10.576,.027,.033,'#bdafa0',metal,false)
 }
 const aged=mat('#bf9758',{metalness:.39,roughness:.36,emissive:0x3b2e19})
 Array.from('十堰市第一中学').forEach((ch,i)=>character(ch,slab.at((i-3)*1.196,.674,0,1.223),.928,aged))
 slab.box(0,-.762,1.302,11.01,1.618,1.29,'#ae836f')
 slab.block(0,.881,11.028,2.191,-.65,2.3)
 hedgerow(slab.at(-.106,1.266,0,.033),10.674,.937,.463,['#633035','#4c2f2b','#71323a'],false)
 // Low cheek wall and freestanding uprights beyond the front stone.
 q.box(4.513,2.43,-.952,.186,5.896,.937,rose)
 q.box(4.518,5.419,-.954,.231,.106,.999,pale)
 q.block(4.512,-.97,.221,.941,-.73,5.537)
 for(let i=0;i<=9;i++){
   const x=18.01+1.96*i
   q.box(x,.513,-.511,.289,1.363,.37,rose)
   if(i<9){
    q.box(x+.981,.293,-.505,1.97,.713,.318,pale)
    for(let j=0;j<8;j++)q.box(x+.279+j*.221,1.177,-.499,.044,1.13,.048,'#384943',metal,false)
    q.box(x+1,1.644,-.502,1.923,.063,.076,steel,metal,false)
    q.block(x+1,-.493,1.953,.35,-.46,1.75)
   }
 }
 smallWing();shelter()
 for(const [x,z,a] of [[-277.59,-133,1.65],[-323.15,-142,1.158],[-335.4,-115,.45]])lamp(base.at(x,z,a))
}

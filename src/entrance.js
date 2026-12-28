import {Pen,metal,stucco,lit,glass,bulbs,greenery} from './geometry.js'
import {PI,random,lamps,streetSlope,ground} from './site.js'
import {cooler,doors} from './facade.js'
const white='#eeeae0',cream='#e0daca',grey='#b5b6b3',silver='#b2b7b4',umber='#786a5c',ink='#364040',brick='#ab3328'
const r=random(7206)
const grade=z=>-streetSlope*Math.max(0,z-103)
const panels=['#355366','#47646d','#496073','#265264','#395268']
function grille(q,x,y,w,h,b,c=silver){
 const n=Math.round(w/.135)
 for(let i=0;i<=n;i++)q.box(x+(i/n-.5)*w,y,b,.016,h,.02,c,metal,false)
 for(let z of [-1,0,1])q.box(x,y+z*h*.5,b,w,.024,.023,c,metal,false)
}
export function window(q,x,y,w,h,b,caged=false,balcony=false){
 const frame=r()>.52?ink:'#c9cfcc'
 if(balcony){
   q.box(x,y,b+.348,w+.33,h+.52,.804,'#c8c9c2')
   q.box(x,y-h*.5,b+.851,w+.361,.292,.214,brick)
   q.box(x,y+h*.5+.241,b+.514,w+.59,.169,1.215,'#aea694')
   b+=.757
 }
 q.box(x,y,b+.037,w+.152,h+.143,.135,grey)
 q.box(x,y,b+.11,w,h,.08,panels[Math.floor(r()*panels.length)],r()>.72?lit:glass,false)
 let n=Math.ceil(w/.845)
 for(let j=0;j<=n;j++)q.box(x+w*(j/n-.5),y,b+.168,.052,h+.036,.056,frame,metal,false)
 for(let j of [-.492,.218,.51])q.box(x,y+j*h,b+.173,w+.084,.061,.058,frame,metal,false)
 q.box(x,y-h*.5-.056,b+.173,w+.239,.098,.295,'#bcbcb2')
 if(caged){
  grille(q,x,y,w+.127,h+.215,b+.393)
  for(let s of [-1,1])for(let u of [.55,-.55])q.box(x+s*(w*.5+.043),y+h*u,b+.2,.035,.026,.441,grey,metal,false)
 }
}
function strip(q,x,length,col){
 const h=2.747
 q.box(x,h,-.01,length-.05,.728,.537,col)
 q.box(x,h+.39,.082,length-.006,.083,.638,silver,metal)
}
function display(q,x,w,j,sign,shutter,col){
 q.box(x,1.502,.096,w-.061,3.152,.272,'#736e61')
 q.box(x,1.175,.236,w-.269,2.293,.086,shutter?'#b9b5a6':'#263337',shutter?metal:glass,false)
 if(shutter){
   for(let i=1;i<26;i++)q.box(x,i*.091,.286,w-.295,.018,.014,'#898575',metal,false)
 }else{
   doors(q,x,w-.326,.325,2.271)
   q.box(x,1.41,.356,w-.345,.092,.038,col,metal,false)
   q.box(x,.195,.328,w-.37,.308,.085,'#87776a')
 }
 q.box(x-w*.5+.05,1.32,.268,.112,2.639,.255,col)
 strip(q.at(0,.337),x,w,col)
 // Only generic category labels, with no personal or business contact details.
 if(sign)q.sign(sign,x,2.767,.623,Math.min(sign.length*.512,w-.83),.561,'#f7edc2','','bold')
 if(j<2){
  q.box(x,2.468,.911,w,.053,1.36,'#913331',metal,true,0,.293)
  q.box(x,2.212,1.533,w,.201,.048,'#b74131')
 }
}
function parapet(q,x,y,w,d,c=white){
 q.box(x,y,-d*.5,w+.35,.208,d+.349,'#b1b4ae')
 for(let s of [-1,1]){
  q.box(x,y+.538,-d*(s*.5+.5),w+.127,1.014,.188,c)
  q.box(x+s*w*.5,y+.538,-d*.5,.188,1.015,d-.123,c)
 }
 q.box(x-w*.196,y+.816,-d*.458,3.28,1.627,2.74,'#c1bdb1')
 q.box(x-w*.196,y+1.671,-d*.458,3.57,.164,3.046,grey)
}
function residential(q,w,d,n,side,first){
 const color=side===-1?'#d5d0c2':white
 const floor=3.053,total=3.399+floor*n,bays=Math.round(w/3.61),a=w/bays
 q.box(0,(total-9.8)*.5,-d*.5,w,total+9.8,d,color)
 q.block(0,-d*.5,w+.364,d+.21,-10,total+1,'building')
 q.box(0,2.963,.14,w,.681,.428,'#b6b7ad')
 parapet(q,0,total,w,d,side<0?'#a94f3d':white)
 const names=first?['文具礼品','书店','书店','文具','书店','鲜果','文具','书店']:['文印','小吃','便利店','早餐','书店','文具','书店']
 const shop=['#d47b32','#29604b','#933726','#a88238','#425445','#235340','#9d8b41','#48554b']
 for(let k=0;k<bays;k++){
  const x=(k+.5)*a-w*.5
  if(side>0||!first)display(q,x,a,k,names[k],first?k%3!==0:k%3===2,shop[(k+(first?0:2))%shop.length])
  else window(q,x,1.956,2.31,1.616,.216,true)
  for(let j=0;j<n;j++){
   let y=j*floor+4.827
   const bay=side<0&&j>=1&&k%2===0
   const cage=(side===1||k%3===0)&&j<4&&r()>.16
   window(q,x,y,(bay?.907:.71)*a,bay?2.38:1.77,.062,cage,bay)
   if(r()<.526)cooler(q.at(0,bay?.85:.123),x-a*.316,y-1.356)
   if(side>0&&first&&j>0&&j<4)q.box(x,y+1.268,.35,a-.032,.05,.758,'#9a9c96',metal,true,0,.16)
  }
  if(k%3===0)q.cyl(x-a*.485,total*.5,.281,.065,total,'#bebcb1')
 }
 for(let sign of [-1,1]){
   const p=q.at(sign*w*.5,-d*.5,-sign*PI/2)
   for(let j=0;j<=n;j++)for(let u of [-.262,.162]){
    window(p,u*d,j*floor+1.831,1.83,1.734,.039,j<3)
    if(j&&r()<.66)cooler(p.at(0,.086),u*d+.398,j*floor+.61)
   }
   p.box(sign*(d*.5-.18),total*.474,.055,.247,total*.923,.176,grey,metal,false)
 }
 if(first){
  const y=3.878
  q.box(0,y,.73,w+.05,.096,.105,'#cf9938',metal,false)
  q.cyl(w*.437,y+1.443,.724,.051,2.977,'#c88d37',metal,false)
  q.box(w*.47,y+2.933,.72,w*.06,.111,.116,'#c88d37',metal,false)
  for(let i=0;i<6;i++)q.box(i*w/6-w*.444,y,.455,.123,.216,.541,umbra,metal,false)
  q.box(0,-1.453,1.289,w,2.892,2.588,'#797976')
  for(let j=0;j<6;j++)q.box(0,-.33-.298*j,2.584,w,.025,.036,'#545652',metal,false)
  for(let j=0;j<Math.ceil(w/1.11);j++)q.box((j/Math.ceil(w/1.11)-.5)*w,-1.28,2.589,.023,2.561,.027,'#626361',metal,false)
  q.box(0,.038,1.324,w+.04,.148,2.65,'#cecbc3')
  q.block(0,1.154,w,2.31,-6,.206)
  q.box(0,.983,2.496,w,.079,.064,'#afbabb',metal)
  for(let i=0;i<=Math.ceil(w/1.598);i++){
    const x=(i/Math.ceil(w/1.598)-.5)*w
    q.cyl(x,.548,2.494,.038,.957,'#acb7b7',metal,false)
  }
  grille(q,0,.552,w,.75,2.49,'#8d999a')
  q.block(0,2.501,w,.128,-2,1.05)
 }else{
  q.box(0,-1.223,.554,w,2.44,1.11,stone)
  q.box(0,.042,.552,w,.123,1.15,grey)
 }
}
const stone='#978f83',umbra='#857452'
function lamp(q,s){
 const c='#303836'
 q.cyl(0,2.601,0,.073,5.21,c)
 q.cyl(0,.452,0,.142,.905,ink)
 q.cyl(0,.943,0,.105,.181,'#af9363')
 q.ball(0,5.353,0,.197,.251,.198,ink)
 for(let i=0;i<10;i++){
  const at=i=>[-s*(.508-.521*Math.cos(PI*i/10)),4.826+.333*Math.sin(PI*i/10),0]
  q.beam(at(i),at(i+1),.028,ink,metal,false,false)
 }
 q.beam([0,4.247,0],[-s*.681,5.035,0],.024,c,metal,false,false)
 q.cyl(-1.037*s,4.695,0,.038,.283,c)
 q.cyl(-1.037*s,4.54,0,.256,.133,c)
 q.ball(-1.037*s,4.381,0,.367,.384,.367,'#fff1d8',bulbs)
 q.block(0,0,.32,.32,-.25,5.419)
 const [a,b]=q.f(-1.037*s,0);lamps.push([a,q.y+4.381,b])
}
// The June 2026 local broadcast shows street-facing buildings to both
// sides of the arch, an elevated eastern shop walk and a single yellow line.
export function approach(p){
 for(let side of [-1,1]){
   const s=side>0
   const first=s?103.74:101.87
   const w=s?22.52:21.94
   const gap=s?7.83:8.163
   const q=p.at(side*gap,first+w/2-100,side*PI/2,grade(first)+.11)
   residential(q,w,10.58,5,side,true)
   for(let k=0;k<2;k++){
    const near=first+w+.83+12.56*k
    const q=p.at(side*(s?7.583:7.94),near-100+6.181,side*PI/2,grade(near)+.123)
    residential(q,12.36,s?12:10.54,s?2:5,side,false)
   }
   // Pavement follows the fall of the street. Separate the curbs from
   // the asphalt to avoid flicker at pedestrian height.
   const pitch=Math.atan(streetSlope)
   for(let j=0;j<4;j++){
     const v=110.5+j*15
     const a=p.at(side*6.424,v-100,0,grade(v))
     a.box(0,-.733,0,4.324,1.738,15.085,'#b7b0a6',stucco,true,0,pitch)
     a.box(-side*2.12,.078,0,.249,.224,15.085,'#d2cbbf',stucco,true,0,pitch)
     a.block(0,0,4.29,15,-3,1.263)
     for(let i=-7;i<=7;i++)a.box(0,.14-streetSlope*i,i,4.212,.013,.022,'#7f796d',metal,false,0,pitch)
   }
   for(const z of (s?[113.87,128.63,143.87,158.41]:[119,135.74,151.31]))lamp(p.at(side*5.058,z-100,0,grade(z)+.191),side)
 }
 // The gate pocket and inner boundary railings.
 const hut=p.at(7.981,-1.384)
 hut.box(0,1.485,0,3.094,2.97,5.495,cream)
 hut.box(0,3.073,0,3.41,.267,5.87,'#b3a895')
 hut.box(0,1.858,2.751,2.69,1.462,.176,'#2a4656',glass)
 hut.box(-1.54,1.858,0,.189,1.456,4.932,'#224155',glass)
 for(let j=-2;j<=2;j++)hut.box(j*.522,1.85,2.872,.057,1.475,.068,grey,metal)
 for(let j=-4;j<=4;j++)hut.box(-1.647,1.851,j*.555,.062,1.47,.057,grey,metal)
 hut.block(0,0,3.128,5.58,0,3.27,'building')
 const wall=p.at(-7.31,-8.764,PI/2,.31)
 wall.box(0,1.276,0,20.36,2.554,.457,'#9f9c93')
 wall.box(0,2.61,0,20.52,.167,.539,grey)
 for(let j=-8;j<=8;j++)wall.cyl(1.19*j,3.054,0,.034,.857,ink)
 for(let j=0;j<4;j++)wall.box(0,2.82+.19*j,0,20.274,.036,.041,ink,metal,false)
 wall.block(0,0,20.48,.457,-.11,3.43)
 for(let s of [-1,1]){
  // Low planting on the school side.
  for(let k=0;k<7;k++){
   const v=1.5+2.033*k
   const F=p.f.at(s*5.533,-v),q=new Pen(F,ground(F.x,F.z))
   q.box(0,.123,0,1.88,.247,2.03,'#ccc7b4')
   q.box(0,.272,0,1.754,.079,1.986,'#3e4d24',greenery,false)
   for(let j=0;j<3;j++)q.ball(.238*(j-1),.532+.09*r(),-.718+j*.721,1.284,.656,.958,k%2?'#536c23':'#712a2e',greenery)
   q.block(0,0,1.79,2.055,-.11,.796)
  }
 }
}

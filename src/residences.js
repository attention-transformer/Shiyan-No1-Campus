import * as T from 'three'
import {metal,glass,curtainGlass,lit,stucco,greenery,bulbs} from './geometry.js'
import {S,PI,random,lamps} from './site.js'
import {flight,landing,balustrade} from './stairs.js'
import {hedgerow} from './roadside.js'
import {sedan} from './parking.js'
import {cooler,doors} from './facade.js'
import L from '../assets/living.json'
const white='#f2eee6',ivory='#e8dfd0',grey='#c8c5ba',cement='#b8ad9e',ink='#455763',ash='#828a8b',dark='#263844'
const rng=random(66853)
const {cornerU:U,cornerV:V,endV:E,depth:D,rise:h,plinth:F}=L
const full=L.roof-F,top=6*h
// One reusable, concave spandrel. Light passes through the top-floor arches.
function spandrel(){
 const s=new T.Shape()
 s.moveTo(-.5,0);s.lineTo(-.345,0)
 for(let i=1;i<=24;i++)s.lineTo(-.345*Math.cos(PI*i/24),.853*Math.sin(PI*i/24))
 s.lineTo(.5,0);s.lineTo(.5,1);s.lineTo(-.5,1);s.closePath()
 return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false})
}
const arch=spandrel()
function windowPane(q,x,y,z,w,t){
 const a=rng()
 q.box(x,y,z,w+.106,t+.096,.142,'#a09f97',metal,false)
 q.box(x,y,z+.063,w,t,.071,a>.5?'#374d56':'#2b4353',a>.73?lit:glass,false)
 q.box(x,y,z+.129,.048,t,.063,grey,metal,false)
 q.box(x,y+t*.217,z+.131,w,.054,.068,ash,metal,false)
 q.box(x,y-t*.5-.051,z+.094,w+.21,.098,.281,grey,stucco,false)
}
function blindEnd(q,d){
 q.box(0,full*.491,.061,d*.945,full-.077,.222,ivory)
 q.box(0,full*.352,.204,d*.794,full*.589,.225,'#ded4c3')
 q.box(0,full*.347,.342,d*.648,full*.483,.061,'#e6dac6')
 const r=d*.313
 for(let side of [-1,1]){
  q.box(side*(r+.04),full*.49,.412,.174,full*.741,.244,cement)
  q.box(side*(r+.04),full*.49,.549,.052,full*.741,.073,white)
  for(let j=0;j<14;j++){
   const node=k=>[side*(r+.026)*Math.cos(k*PI/28),full*.859+2.386*Math.sin(k*PI/28),.454]
   q.beam(node(j),node(j+1),.121,cement,stucco,true,true)
  }
 }
 q.box(0,full*.114,.403,2*r+.28,.259,.259,cement)
 q.box(0,full-.165,.235,d+.453,.547,.695,ivory)
 q.box(0,full+.237,.067,d+.63,.287,.959,white)
}
// Each cross wall divides a pair of corridor modules. The dark windows sit
// behind the parapet instead of being painted onto its front.
function wing(q,len,num,cap,continuation=false){
 const last=cap>0,step=len/num,w=len+cap,x0=cap*.5
 const depth=2.032
 q.box(x0,top*.5-3,-(D+depth)*.5,w,top+6,D-depth,white)
 q.block(x0,-D*.5,w+.13,D+.279,-8,full-.23,'building')
 const rear=q.at(x0,-D,PI)
 for(let side of [-1,1]){
  if(!continuation||side===-1){
   const end=q.at(x0+w*.5*side,-D*.5,-side*PI/2)
   end.box(0,top*.501,.021,D,top+.127,.127,ivory)
   if(side>0)blindEnd(end,D)
   else{
    for(let i=0;i<6;i++)for(let x of [-3.53,.1,3.53])windowPane(end,x,h*i+1.922,.157,1.96,1.707)
   }
  }
  q.box(x0+w*.5*side,top+.412,-D/2,.274,.874,D,ivory)
 }
 for(let j=0;j<6;j++){
   const p=q.at(0,0,0,j*h)
   p.box(0,.085,-1.04,len,.183,2.317,cement)
   p.box(0,h-.136,-1.02,len,.312,2.32,white)
   p.box(0,h-.218,.072,len,.435,.317,ivory)
   p.box(0,.55,.113,len,1.14,.238,j===5?'#e2d2bc':white)
   p.box(0,1.15,.151,len,.11,.33,'#aea99e')
   p.box(0,1.271,.181,len,.046,.067,ink,metal,false)
   for(let i=0;i<num;i++){
    const x=(i+.5)*step-len*.5
    if(j===5){
     p.put(arch,x,2.098,-.173,step+.008,1.321,.491,ivory)
     for(let side of [-1,1])p.box(x+side*step*.421,1.588,.066,step*.159,1.067,.482,ivory)
     p.box(x,1.18,.274,step*.676,.141,.303,grey)
    }else if(i===0||i%2===1||i===num-1){
     p.box(x+step*.304,2.248,-.863,.36,2.38,1.968,white)
    }
    if(i%2)p.box(x+.261,1.384,-1.957,1.396,2.625,.129,i%3?'#415558':'#98675c',metal,false)
    windowPane(p,x+(i%2?-.882:.077),2.19,-1.918,i%2?.73:2.388,1.726)
    if((i+j)%3===1)p.box(x,3.362,-1.201,1.043,.101,.164,white,bulbs,false)
   }
   for(let k=0;k<num+(last?1:0);k++){
    const u=w*((k+.5)/(num+(last?1:0))-.5)
    windowPane(rear,u,h*j+1.982,.083,step*.593,1.721)
    if(j&&k%3===1)cooler(rear,u,h*j+.688)
   }
 }
 for(let j=0;j<=num;j++)if(j%2===1||j===0){
  const x=j*step-len*.5
  q.box(x,top*.499,.141,.369,top+.08,.583,ivory)
  q.box(x,top*.495,.463,.135,top-.257,.074,grey)
 }
 q.box(x0,top+.048,-D*.5,w+.68,.235,D+.722,'#b7a992')
 q.box(x0,top+.186,-D*.5,w-.374,.154,D-.444,'#777777')
 q.box(x0,top+.528,-D,w,.982,.288,ivory)
 q.box(x0,top+.707,.048,w,1.347,.391,ivory)
 q.box(x0,full-.097,.022,w+.391,.207,.592,'#9f8b72')
 q.box(x0,full+.071,.119,w+.72,.151,.881,white)
 for(let j=0;j<Math.max(1,Math.floor(len/10));j++){
  const x=(j+.464)*9.04-len*.5
  q.box(x,top+.534,-D*.706,1.627,.716,1.308,'#ccccbd')
  q.box(x,top+.923,-D*.706,1.842,.119,1.532,'#a69a8f')
 }
 // Red fascia visible in the panorama. Text is too small to identify.
 q.box(.51,top+.678,.397,len-1.72,.858,.106,'#a63732')
 for(let j=0;j<4;j++)q.box((j/3-.5)*(len-1.94)+.51,top+.754,.483,.033,1.005,.054,ash,metal,false)
 if(!last)return
 const stair=q.at(w*.5+.037,-.063)
 stair.box(0,top*.514,-.877,cap+.27,top*1.045,2.591,ivory)
 stair.box(0,top+1.976,-3.442,cap+.279,4.551,7.759,white)
 for(let j=0;j<6;j++)windowPane(stair,0,j*h+1.934,.439,cap*.517,1.883)
 windowPane(stair,0,top+1.861,.464,cap*.542,2.142)
 stair.put(arch,0,top+2.004,.595,cap*.804,1.203,.154,white)
 for(const i of [-1,1])stair.box(i*cap*.469,(top+4.27)/2,.423,.322,top+4.259,.427,ivory)
 stair.box(0,top+4.222,-3.4,cap+.873,.332,8.48,cement)
 stair.box(0,top+4.442,-3.4,cap+1.218,.202,8.752,white)
}

// Covered e-bike area. Vehicle positions always remain illustrative.
const tire=new T.TorusGeometry(.216,.047,5,15);tire.rotateY(PI/2)
function bicycles(p){
 p.box(0,2.683,-.194,17.3,.126,4.239,'#a5aea2',metal,true,0,-.065)
 p.box(0,2.866,1.896,17.364,.293,.19,'#737e75',metal)
 p.box(0,2.454,-2.233,17.311,.199,.285,'#5a655b',metal)
 for(let i=-3;i<=3;i++){
   const x=i*2.797
   for(let j of [-1,1]){
    p.cyl(x,1.284,1.679*j-.195,.061,2.591,'#636960')
    p.block(x,1.679*j-.19,.123,.123,-.1,2.63)
    p.beam([x,2.001,1.68*j-.195],[x,2.589,j*.712-.195],.047,ash,metal,true,false)
   }
   p.box(x,2.532,-.195,.122,.128,4.132,ink,metal,true,0,-.065)
 }
 for(let i=0;i<20;i++){
  if(i===8||i===14||i===2)continue
  const x=-7.782+.823*i,slip=.144*rng()-.099,q=p.at(x,rng()*.39-.47,slip)
  const c=['#424745','#d4b2a3','#765e54','#738a9c','#bfcbc8','#8d4237'][Math.floor(rng()*6)]
  for(let s of [-1,1]){
   q.put(tire,0,.254,s*.55,1,1,1,'#26282a',stucco,false)
   q.beam([-.093,.253,.55*s],[.084,.253,.55*s],.097,ash,metal,false,false)
   q.beam([s*.073,.263,.56],[s*.063,.955,.323],.026,grey,metal,false,false)
  }
  q.box(0,.464,-.21,.354,.302,.716,c,metal,false)
  q.ball(0,.72,-.295,.382,.174,.696,'#302e2c',stucco,false)
  q.box(0,.338,.143,.306,.077,.549,ink,metal,false)
  q.beam([0,.259,.473],[0,.868,.359],.087,c,metal,true)
  q.beam([-.316,1.039,.33],[.316,1.039,.33],.028,ink,metal,false,false)
  q.ball(0,.894,.46,.212,.172,.17,'#b6c6be',glass,false)
  q.block(0,0,.46,1.56,0,1)
 }
}
export const landingZ=26.71
function terrace(p){
 const z=landingZ,w=3.8
 const t=p.at(81,z,PI/2)
 flight(t,w,F*.5,14,5.1)
 landing(t.at(0,-6,0,F*.5),w,1.8,S-.77)
 for(let i of [-1,1])balustrade(t.at(i*1.827,-6,PI/2,F*.5),1.8)
 flight(t.at(0,-6.9,0,F*.5),w,F*.5,14,5.1)
 t.box(0,.987,-9.529,w-.028,2.978,5.28,cement)
 landing(t.at(0,-14.21,0,F),w,4.42,S-1.1)
 for(let i of [-1,1]){
   balustrade(t.at(i*1.829,-14.23,PI/2,F),4.393)
   t.box(i*1.87,1.203,-6,.17,3.184,1.81,cement)
 }
 for(let k=0;k<3;k++){
  const q=p.at(82.68+k*4.3,15,PI/2),lo=F*k/3,hi=F*(k+1)/3
  q.box(0,hi*.5-.276,-2,19.41,hi+.528,4.394,'#8b7d6f')
  q.box(0,hi-.038,-1.938,19.45,.113,4.41,'#66803d',greenery)
  q.box(0,hi-.066,.221,19.58,.195,.342,'#d1c8ae')
  for(let j=-6;j<=6;j++)q.box(j*1.493,hi*.497,.209,.044,hi,.068,'#726861')
  hedgerow(q.at(0,-.711,0,hi),19,1.328,.759,k%2?['#465827','#2c491e','#546a29']:['#762f35','#683b29','#714345'])
  q.block(0,-1.9,19.41,4.42,lo-.5,hi+.57)
 }
 p.box(82.406,1.973,4.122,26.318,5.832,2.765,'#91867b')
 p.box(82.414,4.917,4.29,26.447,.189,2.915,grey)
 hedgerow(p.at(83.26,4.598,0,F),23.74,1.135,.879)
 p.block(82.41,4.12,26.318,2.801,-.2,F+.81)
 bicycles(p.at(77.341,15.923,PI/2))
 // Long sign above the cycle shelter, without any unverified lettering.
 const r=p.at(84.11,16.279,PI/2)
 r.box(0,3.596,-.144,15.67,.941,.098,'#b83f2b')
 for(let k=-4;k<=4;k++)r.cyl(k*1.867,2.928,-.215,.041,2.274,ink)
 for(let j of [-1,1])r.box(0,3.594+j*.423,-.076,15.6,.018,.031,'#e1ab51',metal,false)
}
function carPark(p){
 const tr=p.at(66.36,19.79)
 for(let [x,v,col,i] of [[56.34,10.84,'#434c55',1],[56.33,16.358,'#cacac7',0],[56.37,19.115,'#894433',0],[56.31,21.823,'#f5f3ec',1],[68.53,13.56,'#283945',1],[68.51,21.973,'#f3f2e9',0],[68.368,27.324,'#fdf9ed',1]]){
   sedan(p.at(x,v,-PI/2+(rng()-.5)*.035,.015),col,i)
 }
 // Parallel parking along the glass return. Keep the aisle open for walking.
 for(let [i,c] of [[0,'#e3e3db'],[1,'#c3c4bc'],[3,'#555e61'],[4,'#cbc6bb']]){
   sedan(p.at(43.537+i*5.416,39.746,PI/2+(rng()-.5)*.03,.014),c,i===0)
 }
 for(let x of [54.27,70.267])for(let i=0;i<8;i++){
   p.box(x,.046,10.85+i*2.745,.147,.091,1.442,'#33322f')
   for(let k of [-1,1])p.box(x,.058,10.85+i*2.745+.44*k,.149,.109,.267,'#f0b653',metal,false)
 }
 for(let side of [-1,1]){
  const q=tr.at(side===1?7.05:-13.14,side===1?12.382:10.036)
  q.cyl(0,2.938,0,.062,5.927,ash)
  q.cyl(0,.386,0,.124,.79,'#4d5964')
  q.beam([0,5.171,0],[-side*.93,5.986,0],.046,grey)
  q.box(-side*.941,5.966,0,.721,.116,.314,ink)
  q.box(-side*.956,5.899,0,.607,.044,.239,white,bulbs,false)
  q.block(0,0,.222,.222,0,6)
  const [x,z]=q.f(-side*.948,0);lamps.push([x,q.y+5.76,z])
 }
}
export function residences(p){
 // L-shaped block seen across the terrace between C and the refectory.
 const cap=3.84,L1=U-70.361+D,L2=E-V-cap
 wing(p.at(U+D-L1*.5,V,0,F),L1,15,0,true)
 wing(p.at(U,V+L2*.5,PI/2,F),L2,5,cap)
 terrace(p)
 carPark(p)
}

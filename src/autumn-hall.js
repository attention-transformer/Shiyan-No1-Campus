// Rear elevation of 秋实园. Film 4531185 at 3.03, 3.52, 83.56 s
// establishes the order of the glazed canopy, two runs, and end tower.
// The user identified the shop on the upper landing. Heights, glazing
// divisions and the appearance of its counter are reconstruction choices.
import {H,PI,TAU,random,lamps} from './site.js'
import {pen,curtainGlass,stucco,glass,metal,bulbs,stone} from './geometry.js'
import {hedgerow} from './roadside.js'
import {sedan} from './parking.js'
import {cooler,doors} from './facade.js'
import {landing,flight,balustrade} from './stairs.js'
const cream='#ddd4c8',pink='#c7b39d',cap='#9d9f97',wall='#ccb9a6',white='#e5e7e6'
const steel='#9da8ab',slate='#54656d',reveal='#6d6d66',warm='#ded0bd'
function windows(q,x,y,z,w,h,n,curtain=false){
 q.box(x,y,z,w+.167,h+.125,.18,reveal)
 q.box(x,y,z+.116,w,h,.108,curtain?'#2a4e5a':'#44606a',curtain?curtainGlass:glass)
 for(let i=0;i<=n;i++)q.box(x+w*(i/n-.5),y,z+.189,.054,h+.071,.053,curtain?slate:steel,metal,false)
 q.box(x,y+h*.187,z+.176,w,.057,.076,steel,metal,false)
 q.box(x,y-h*.5-.035,z+.139,w+.274,.114,.287,cap,stone)
}
function landingShop(p){
 const t=p.at(14.976,2.207,PI/2,4.29)
 // The service opening faces a person reaching the last step.
 t.box(0,1.603,-1.687,4.433,3.348,2.924,cream)
 t.block(0,-1.59,4.41,3.159,-.3,3.555,'building')
 t.box(0,1.841,-.154,3.813,2.287,.151,'#274246',glass)
 t.box(0,3.013,.432,4.568,.137,1.621,'#548398',metal,true,0,.084)
 t.box(0,2.681,1.221,4.588,.541,.094,'#32617c',metal)
 t.sign('小卖部',0,2.7,1.275,1.62,.401,'#f2efe0')
 t.box(0,2.859,.643,2.794,.054,.143,'#ffecd0',bulbs)
 for(let s of [-1,1]){
  t.box(s*1.961,1.473,.123,.142,2.924,.659,white)
  t.beam([s*1.917,2.033,.233],[s*1.917,2.936,1.158],.036,steel,metal,true)
 }
 // Unbranded cartons, drink bottles, shelf lip and shutter.
 const r=random(5019),colors=['#bd5737','#e7d49d','#d9a234','#77a3a9','#9f382c','#8b9263','#669281']
 for(let j=0;j<3;j++){
   const y=1.037+j*.403
   t.box(-.05,y,.101,3.528,.043,.451,'#a39782',metal)
   for(let i=-8;i<=8;i++){
     const x=.194*i-.08,c=colors[Math.floor(r()*colors.length)]
     if(i>1){
       t.cyl(x,y+.159,.125,.063,.264,c,metal,false)
       t.cyl(x,y+.293,.125,.045,.055,white,metal,false)
       t.cyl(x,y+.148,.125,.066,.071,'#ede4c2',metal,false)
     }else{
       t.box(x,y+.151,.082,.171,.232*r()+.102,.179,c,stucco,false,0,0,r()*.077)
       t.box(x,y+.153,.17,.131,.058,.018,white,stucco,false)
     }
   }
 }
 for(let k=0;k<7;k++)t.box(0,2.234+.084*k,.287,3.793,.078,.061,'#92958d',metal,false)
 t.box(0,.434,.067,3.939,.901,.406,'#7e969c')
 t.box(0,.964,.341,3.934,.094,.892,cream,stone)
 t.block(0,.284,3.91,1.011,-.35,2.85)
}
// In the autumn tree inventory (card 30), the two flights have close
// stainless vertical pickets. The pitched lower rail follows the nosings.
function outsideRail(q,x0,x1,y,rise,v){
 const n=Math.ceil((x1-x0)/.124)
 for(let i=0;i<=n;i++){
  const x=x0+(x1-x0)*i/n,Y=y+rise*i/n,load=i%8===0||i===n
  q.cyl(x,Y+(load?.526:.618),v,load?.028:.0115,load?1.084:.773,steel,metal,false)
 }
 for(const h of [.235,1.019,1.092])
   q.beam([x0,y+h,v],[x1,y+rise+h,v],h>1.06?.036:.018,h>1.06?'#c5cacc':steel,metal,false,false)
 q.block((x0+x1)*.5,v,x1-x0,.083,y-.18,y+rise+1.11)
}
function courtAtStair(q){
 // Clustered globes on separate stainless tubes at the side of the stairs.
 const pole=q.at(9.146,4.537)
 pole.cyl(0,.059,0,.239,.138,cap,stone)
 pole.block(0,0,.369,.369)
 for(let i=0;i<5;i++){
   const a=TAU*i/4+.44,t=i===4?0:1,x=.139*t*Math.cos(a),z=.139*t*Math.sin(a)
   const h=i===4?5.928:i%2?5.251:4.824
   pole.cyl(x,h*.5,z,.042,h,steel,metal)
   let p=[x,h,z]
   for(let j=1;j<=7&&t;j++){
     const r=.318*(1-Math.cos(PI*j/7))+.139
     const b=[r*Math.cos(a),h+.317*Math.sin(PI*j/7),r*Math.sin(a)]
     pole.beam(p,b,.027,steel,metal,false,false)
     p=b
   }
   const y=h+(t?-.296:.286)
   pole.cyl(p[0],h,p[2],.106,.131,'#909794',metal)
   pole.ball(p[0],y,p[2],.495,.513,.495,'#fff6df',bulbs)
   const [X,Z]=pole.f(p[0],p[2])
   lamps.push([X,H+y,Z])
 }
 // The tree itself is part of the seasonal canopy layer in nature.js.
 const bed=q.at(12.866,6.416)
 bed.box(0,.173,0,3.415,.367,2.735,'#aaaba3',stone)
 bed.box(0,.364,0,3.483,.101,2.807,'#c3c6ba',stone)
 bed.block(0,0,3.469,2.79,-.39,1.1)
 hedgerow(bed.at(0,0,0,.39),3.322,2.668,.714,['#623737','#6e403a','#523632'],false)
 for(const [i,c] of ['#526e82','#717780','#eceae0','#32404b'].entries()){
   sedan(q.at(16.884+2.589*i,6.524+.155*Math.cos(i),.045*Math.sin(i),.016),c,i===0||i===3)
 }
}
function dinerStair(q){
 const first=1.04,mid=4.94,next=6.7,top=10.6,edge=14.99
 const w=3.42,run=3.9
 flight(q.at(first,w/2,PI/2),w,2.145,13,run,[])
 const half=q.at((mid+next)/2,w/2,0,2.145)
 landing(half,next-mid,w,H-.122,warm)
 flight(q.at(next,w/2,PI/2,2.145),w,2.145,13,run,[])
 outsideRail(q,first,mid,0,2.145,w-.054)
 outsideRail(q,mid,next,2.145,0,w-.054)
 outsideRail(q,next,top,2.145,2.145,w-.054)
 // Full-size landing, walkable to the counter or second floor doors.
 const topDeck=q.at((top+edge)/2,2.201,0,4.29)
 landing(topDeck,edge-top,4.402,H-.154,warm)
 outsideRail(q,top,edge,4.29,0,4.344)
 balustrade(topDeck.at(-(edge-top)/2+.044,1.708,PI*.5),.922)
 q.box((top+next)*.5,1.087,w-.043,top-next,2.303,.138,'#c7b9a4')
 // Side of the under-stair enclosure. Light staining follows each seam.
 const r=random(30352)
 for(let k=0;k<27;k++){
   const u=next+.122+k*.14,t=1.444+r()*.748
   q.box(u,2.124-t*.5,w+.032,.041+r()*.087,t,.018,k%2?'#aea693':'#b9ad97',stucco,false)
 }
 const service=q.at(12.475,4.413)
 service.box(0,1.252,.026,2.381,2.55,.109,'#514e44')
 for(let x of [-.557,.557]){
   service.box(x,1.197,.092,1.081,2.377,.047,'#49585e',metal)
   service.box(x*.216,1.021,.129,.039,.297,.061,steel,metal,false)
   for(let i=0;i<8;i++)service.box(x,.29+.043*i,.127,.864,.032,.041,'#343b3c',metal,false)
 }
 for(let j=0;j<3;j++)cooler(q.at(0,w-.005),4.606+j*1.028,.454)
 q.block(5.628,w+.326,3.089,.654,-.16,.851)
 q.box(5.627,.869,w+.321,3.235,.056,.781,cap,metal)
 q.block((next+top)*.5,1.648,3.83,3.334,-1,0,'plinth')
 for(let i=0;i<13;i++){
  const h=(i+.927)*.165
  q.box(next+(i+.5)*.3,2.083+h*.5,w-.026,.308,h+.076,.122,warm,stucco)
 }
 const up=q.at(12.498,.075,0,4.29)
 up.box(0,1.592,0,2.801,3.221,.113,'#344c55',glass)
 doors(up,0,2.806,.134,3.157)
 up.box(0,3.41,.084,2.802,.386,.123,'#604637')
 up.sign('二楼餐厅',0,3.422,.152,1.411,.285,'#f4d591')
 landingShop(q)
}
export function autumnHall(){
 const q=pen.at(-179.5,-24.452,PI,H)
 q.box(-1.216,4.211,-1.571,34.886,9.438,3.142,wall)
 q.block(-1.216,-1.493,34.884,3.04,-.83,9.017,'building')
 q.box(-1.165,8.947,-1.47,35.247,.228,3.45,'#b6b6af')
 q.box(-1.292,4.248,.042,34.555,.192,.186,cream)
 q.box(-7.561,1.981,.051,13.664,3.983,.169,'#304550',curtainGlass)
 q.box(-7.561,6.231,.059,13.664,3.557,.184,'#36515d',curtainGlass)
 for(let i=0;i<=10;i++){
   const x=-14.307+1.347*i
   q.box(x,4.034,.148,.071,8.052,.139,'#718687',metal,false)
   if(i%3===2)q.box(x-.666,5.094,.227,1.251,.743,.097,'#82949c',glass,true,0,-.238)
 }
 for(let y of [.122,2.804,3.712,4.263,5.517,6.612,7.901])
   q.box(-7.553,y,.166,13.671,.123,.162,'#98a4a4',metal,false)
 for(let i=0;i<3;i++)doors(q,-11.568+2.692*i,2.655,.306,3.282)
 const hood=q.at(-8.823,.124)
 for(let s of [-1,1]){
  hood.box(s*4.599,1.854,.071,.387,3.958,.481,cream)
  hood.box(s*4.599,3.754,.537,.676,.388,1.344,'#dadbd2')
 }
 for(let i=0;i<=7;i++){
  const x=-5.016+1.433*i
  hood.box(x,3.707,1.931,.101,.153,4.081,white,metal)
  if(i%2===0||i===7){
    hood.beam([x,3.821,3.829],[x,6.961,.181],.048,white,metal)
    hood.box(x,6.929,.121,.19,.292,.152,steel,metal)
  }
 }
 hood.box(0,3.783,1.995,10.182,.064,4.023,'#9ebac2',glass)
 hood.box(0,3.696,3.991,10.218,.213,.106,white,metal)
 for(let y of [1.184,2.574])hood.box(0,3.677,y,10.2,.125,.087,white,metal)
 hood.box(0,3.31,.218,6.262,.592,.094,'#654239',stucco)
 hood.sign('秋实园 一楼餐厅',0,3.31,.272,3.99,.436,'#efd294')
 for(let s of [-1,1]){
   hood.box(s*3.262,3.546,1.311,1.339,.053,.312,'#e9e2cd',bulbs)
   for(let i=0;i<2;i++)hood.box(s*(3.613+.53*i),1.117,.113,.497,.873,.035,i===1?'#a54b36':'#dddcd0')
 }
 for(let j=0;j<8;j++)q.box(4.917,1.044+j*1.082,.011,11.061,.017,.025,'#9f8b76',stucco,false)
 for(let j=0;j<=10;j++)q.box(-.612+j*1.086,4.419,.012,.016,8.831,.024,'#9b8976',stucco,false)
 windows(q,4.513,6.344,.097,9.31,1.691,10)
 for(let i=0;i<10;i++){
   const x=.329+.93*i
   for(let j=-2;j<=2;j++)q.box(x+j*.162,6.137,.273,.147,1.154,.018,(i+j)%3?'#a9a698':'#8a887f',stucco,false)
 }
 windows(q,-16.281,5.456,.092,2.877,4.36,3,true)
 cooler(q.at(.09,.089),0,4.443)
 cooler(q.at(1.164,.089),0,4.443)
 cooler(q.at(5.813,.089),0,5.084)
 // The end tower projects above the auditorium. Its west face is glass.
 const tower=q.at(16.241,-1.544)
 tower.box(0,9.237,-.511,5.109,19.211,4.972,pink)
 tower.block(0,-.531,5.12,4.983,-.3,19.121,'building')
 tower.box(0,18.89,-.519,5.411,.244,5.322,cap)
 for(let y of [10.481,14.11,17.711])windows(tower,-.332,y,1.991,1.376,1.214,2)
 const side=tower.at(2.593,-.334,-PI/2)
 windows(side,.118,9.939,0,4.344,15.355,4,true)
 for(let j=1;j<5;j++)side.box(.036,1.593+j*3.628,.206,4.478,.116,.139,steel,metal)
 // A higher, mostly opaque third floor houses the lecture hall.
 const high=pen.at(-185.762,-22.422,PI,H)
 high.box(-1.372,9.284,.063,20.744,.214,.298,'#b7ada1')
 for(let j=0;j<5;j++){
  windows(high,-9.163+3.973*j,10.723,.089,2.443,.889,3)
  high.box(-9.223+3.974*j,14.064,.074,.157,5.587,.217,cream)
 }
 high.box(-.371,12.916,.149,7.134,1.363,.187,'#b6a492')
 high.sign('三楼报告厅',-.369,12.961,.259,5.095,.839,'#6b452d')
 // Entry directory at eye level.
 q.box(.018,1.782,.159,1.572,1.865,.147,'#905742')
 for(const [i,t] of ['3F　报告厅','2F　餐 厅','1F　餐 厅'].entries())
   q.sign(t,.018,2.312-.519*i,.244,1.317,.272,'#f2dac0')
 dinerStair(q)
 courtAtStair(q)
}


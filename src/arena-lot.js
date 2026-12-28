// 2026 trackside parking. The trimmed terrain and this mesh use the
// same rim so the approach grade is independent of the bay platform.
import * as T from 'three'
import {PI,H,lamps,random,roadGrade,ground,mix} from './site.js'
import {lotWest,lotEast,lotLevel as D,lotRim,rimZ,entryStart,entryEnd,aisle,lotGrade,lotColumns,apronRows,driveRows,lotStartZ} from './lot-plan.js'
import {pen,paint,textureGrain,groundMat,mesh,metal,stone,bulbs} from './geometry.js'
import {sedan} from './parking.js'
import {flight,landing,balustrade} from './stairs.js'
import {railPath,rockFace,resample} from './road-furniture.js'
const rng=random(42661),black='#393d39',yellow='#e4b54a',ivory='#ded7c5',light='#e4dcc7',steel='#657379'
const head=-118.25,bay=2.632,bottom=34.45
function surface(){
 const z0=lotStartZ,z1=51.22,len=lotEast-lotWest
 const tex=paint(2048,768,(g,w,h)=>{
   g.fillStyle='#888987';g.fillRect(0,0,w,h)
   g.save()
   g.scale(w/len,h/(z1-z0));g.translate(-lotWest,-z0)
   g.lineWidth=.022
   for(let i=0;i<14800;i++){
    g.fillStyle=i%2?'#aaa49523':'#25242711'
    g.beginPath();g.arc(lotWest+rng()*len,z0+rng()*19,.3*rng(),0,Math.PI*2);g.fill()
   }
   for(let i=0;i<=18;i++){
    g.fillStyle='#33363913'
    g.fillRect(i*3.625-139,bottom-1,.029,19.11)
    if(i<5)g.fillRect(lotWest,bottom+i*3.794,len,.032)
   }
   g.fillStyle='#e9e3ce'
   for(let j=0;j<=10;j++)g.fillRect(head+j*bay-.056,bottom,.112,5.316)
   for(let j=0;j<10;j++){
    const x=head+(j+.5)*bay
    if([0,1,3,4,6,8,9].includes(j)){
      const a=g.createRadialGradient(x,37.389,.4,x,37.24,2.971)
      a.addColorStop(0,'#24241fcc');a.addColorStop(.4,'#16171647');a.addColorStop(1,'#1c1c1500')
      g.save();g.translate(x,37.24);g.scale(.576,.939);g.translate(-x,-37.24)
      g.fillStyle=a;g.fillRect(x-3,34.24,6,6);g.restore()
    }
    g.fillStyle='#ece7d8'
    g.fillRect(x-bay*.5,39.676,bay,.104)
   }
   g.fillRect(head-.05,bottom-.071,10*bay+.1,.115)
   for(let i=0;i<2;i++){
     g.strokeStyle='#e8dfc8';g.lineWidth=.11
     g.strokeRect(-130.51+i*5.985,34.511,5.985,2.508)
   }
   function shade(x,z,k,c){
    const grad=g.createLinearGradient(x,z,x,z+k)
    grad.addColorStop(0,c);grad.addColorStop(1,'#15171800')
    g.fillStyle=grad;g.fillRect(x,z,len,k)
   }
   shade(lotWest,z0,2.08,'#29221d97')
   for(let i=0;i<35;i++){
     const x=-140+54*rng(),z=34+12.9*rng()
     const a=g.createRadialGradient(x,z,.071,x,z,1.211)
     a.addColorStop(0,'#41342a2b');a.addColorStop(1,'#36251500')
     g.fillStyle=a;g.fillRect(x-1.29,z-1.29,2.59,2.59)
   }
   g.fillStyle='#e7e2cf';g.lineWidth=.096;g.strokeStyle='#e7e2cf'
   for(let j=-1;j<5;j++){
     g.beginPath();g.moveTo(-91.081+j*.588,38.119);g.lineTo(-90.037+j*.588,39.653);g.stroke()
   }
   // Paired arrows turn into the aisle. No numbers or permit markings
   // are inferred for individual spaces.
   for(let [x,z,angle] of [[-94.561,46.118,Math.PI],[-91.402,46.364,0],[-103.142,41.41,Math.PI/2],[-112.231,43.62,-Math.PI/2]]){
    g.save();g.translate(x,z);g.rotate(angle)
    g.fillRect(-.116,-1.241,.232,1.796);g.beginPath()
    g.moveTo(-.533,.159);g.lineTo(.533,.159);g.lineTo(0,1.32);g.closePath();g.fill();g.restore()
   }
   g.restore()
   textureGrain(g,w,h,32)
 })
 // Include the exact knots at 2 m grid intervals. A short ramp occupies
 // only the last 9 m of the driveway. The rest of the slab is horizontal.
 const p=[],uv=[],idx=[],n=lotColumns,m=apronRows+driveRows
 for(let i=0;i<=n;i++){
   const x=mix(lotWest,lotEast,i/n),end=rimZ(x)
   for(let j=0;j<=m;j++){
     const s=Math.min(end-.36,aisle)
     const z=j<=apronRows?mix(z0,s,j/apronRows):mix(s,end,(j-apronRows)/driveRows)
     p.push(x,lotGrade(x,z,roadGrade),z)
     uv.push(i/n,1-(z-z0)/(z1-z0))
     const k=i*(m+1)+j
     if(i<n&&j<m)idx.push(k,k+1,k+m+1,k+m+1,k+1,k+m+2)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 mesh(g,groundMat(tex),false,true).name='体育中心侧停车场'
}
function sideWalls(rock){
 const rims=[...lotRim.slice(0,3),[entryStart,rimZ(entryStart)]]
 const pts=resample(rims.map(([x,z])=>[x,D,z]),1.843)
 const road=([x,,z])=>roadGrade(x,z)
 const top=pts.map(p=>[p[0],road(p)+.134,p[2]])
 // The downhill face and curb are one continuous, graded wall.
 rockFace(pts.map(([x,y,z])=>[x,y,z-.163]),(_,i)=>top[i][1]-.148,rock,{depth:.393,green:false,sunk:.37,name:'停车场 · 沿路挡墙'})
 const join=[-138.423,10.43,38.102]
 railPath([join,...top],{height:1.102,tint:'#4d5a53',pitch:.183,bottom:.161})
 for(let k=0;k<pts.length-1;k++){
   const [x,y,z]=pts[k]
   if(k%2===1&&top[k][1]-y>1.26){
     const q=pen.at(x,z-.169,Math.atan2(pts[k+1][2]-z,pts[k+1][0]-x),y)
     q.box(0,.318,0,.176,.134,.067,'#666961',stone)
     q.box(0,.317,-.047,.12,.087,.048,'#353735',metal,false)
   }
 }
 const rear=[[lotWest,D,33.268],[lotWest,D,38.872]]
 rockFace(rear,()=>10.306,rock,{depth:.432,green:false,name:'停车场 · 尽端挡墙'})
 railPath([[-136.068,10.457,33.509],[-136.068,10.457,38.787]],{height:1.084})
 // Solid facade and drainage at the foot of the rooftop court.
 const wall=pen.at(-112.281,33.513,0,D)
 wall.block(0,-.201,47.471,.474,-6,H-D+.08)
 wall.box(-.135,.142,.094,47.69,.289,.179,'#b1aea2',stone)
 for(let i=-5;i<=5;i++){
   const x=i*4.267
   wall.box(x,2.967,.031,.027,5.713,.035,'#b2aca2',stone,false)
   if(i%2)continue
   wall.cyl(x,2.852,.136,.076,5.699,'#a6a59b',metal)
   for(let j=0;j<4;j++)wall.box(x,1.121+j*1.286,.094,.181,.047,.227,'#929992',metal,false)
   wall.beam([x,.437,.128],[x,.112,.464],.073,'#929997',metal)
 }
 wall.box(-.061,.021,.456,47.323,.072,.355,'#797973',stone)
 for(let i=0;i<153;i++)wall.box(-23.53+i*.308,.062,.456,.104,.014,.323,'#454948',metal,false)
 // Track-side return visible from the straight in M43.
 const east=pen.at(lotEast-.052,40.652,-PI/2,D)
 east.box(0,-D*.5-.139,-.359,14.844,D+.252,.758,light)
 east.box(.09,-.109,-.146,14.343,.205,.541,ivory)
 east.box(0,-D+.139,-.156,14.892,.33,.507,'#998f7f')
 east.block(0,-.121,14.76,.286,-6,-.066,'plinth')
 east.block(6.831,-.303,.809,.774,-.025,6.198)
 east.box(6.803,2.855,-.301,.727,6.144,.741,ivory)
 const apron=[[lotEast,0,47.556],[lotEast,0,48.302],[lotEast,0,49.361],[lotEast,0,rimZ(lotEast)]]
 const topY=([x,,z])=>lotGrade(x,z,roadGrade)
 rockFace(apron,p=>topY(p)-.16,rock,{depth:.307,green:false,name:'停车场 · 下口转角'})
 railPath([[-88.07,D,38.641],...apron.map(p=>[p[0]-.07,topY(p),p[2]]),[entryEnd,roadGrade(entryEnd,rimZ(entryEnd))+.088,rimZ(entryEnd)]],{height:1.054})
 railPath([[-88.07,D,33.557],[-88.07,D,35.028]],{height:1.054})
 const sill=[[-88.06,roadGrade(-88.06,51.26),51.02],[-88.61,ground(-88.61,52.316),52.316]]
 railPath(sill,{height:.987})
}
function landingSteps(){
 const q=pen.at(-86.432,46.818)
 const b=3.166,r=3.376,h=D*.5,tint='#516562'
 flight(q,b,h,12,r,[-1,1],true,tint)
 landing(q.at(0,-r-.844,0,h),b,1.688,-.42,ivory)
 for(let k of [-1,1])balustrade(q.at(k*(b*.5-.059),-r-.844,PI/2,h),1.684,1.06,tint)
 const u=2*r+1.688
 q.box(0,h*.5-.121,-u+r*.5,b-.02,h+.293,r,ivory)
 flight(q.at(0,-r-1.688,0,h),b,h,12,r,[-1,1],true,tint)
 landing(q.at(0,-u-1.832,0,D),b,3.664,-.42,ivory)
 // The last tread opens directly to the west. No fence across this turn.
 balustrade(q.at(b*.5-.034,-u-1.842,PI/2,D),3.667,1.06,tint)
 balustrade(q.at(0,-u-3.613,0,D),b-.051,1.06,tint)
}
function bays(){
 for(let i=0;i<10;i++){
   const x=head+(i+.5)*bay,q=pen.at(x,bottom+.784,0,D)
   for(let s of [-1,1]){
     const k=s*.689
     q.box(k,.071,0,.639,.145,.179,black,stone)
     q.box(k,.117,.031,.31,.084,.166,yellow,metal,false)
   }
   if([2,5,7].includes(i))continue
   const c=['#f2eeea','#344448','','#b7bec1','#f3f4ed','','#69565a','','#355770','#dedfdc'][i]
   sedan(pen.at(x+(.5-rng())*.128,37.238+(.5-rng())*.161,i===4||i===8?PI+.026:rng()*.061-.03,D+.014),c,i===3||i===9)
 }
 sedan(pen.at(-127.479,35.766,PI/2+.021,D+.014),'#6b747a')
 for(let x of [-130.681,-108.097,-95.37]){
   const q=pen.at(x,33.562,0,D)
   q.beam([0,4.668,.05],[0,4.148,1.264],.039,steel)
   q.beam([0,3.877,.05],[0,4.088,1.066],.028,steel)
   q.box(0,4.084,1.26,.812,.159,.44,'#525755',metal,true,0,.21)
   q.box(0,3.998,1.263,.693,.053,.317,'#faf0df',bulbs,false,0,.21)
   lamps.push([x,D+3.91,34.8])
 }
 const q=pen.at(-97.173,49.266,.134,ground(-97.173,49.266))
 q.cyl(0,1.336,0,.048,2.773,steel)
 q.box(0,2.441,0,.796,.977,.107,'#e5ece9',metal)
 for(const k of [0,PI])q.at(0,0,k).sign('P',0,2.44,.059,.702,.889,'#eff4ec','#2c5880','700')
 q.block(0,0,.178,.197,-.344,2.78)
}
export function arenaLot(material){
 surface()
 sideWalls(material)
 landingSteps()
 bays()
}

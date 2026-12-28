// Trackside approach to the garage under the courts. The trimmed terrain and this mesh use the
// same rim so the approach grade is independent of the entrance level.
import * as T from 'three'
import {PI,random,roadGrade,ground,mix} from './site.js'
import {lotWest,lotEast,lotLevel as D,lotRim,rimZ,entryStart,entryEnd,aisle,lotGrade,lotColumns,apronRows,driveRows,lotStartZ} from './lot-plan.js'
import {pen,paint,textureGrain,groundMat,mesh,metal,stone} from './geometry.js'
import {undergroundGarage} from './garage.js'
import {flight,landing,balustrade} from './stairs.js'
import {railPath,rockFace,resample} from './road-furniture.js'
const rng=random(42661),ivory='#ded7c5',light='#e4dcc7',steel='#657379'
const bottom=34.45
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
   function shade(x,z,k,c){
    const grad=g.createLinearGradient(x,z,x,z+k)
    grad.addColorStop(0,c);grad.addColorStop(1,'#15171800')
    g.fillStyle=grad;g.fillRect(x,z,len,k)
   }
   shade(lotWest,z0,1.38,'#1b24279a')
   // The old exterior stalls would obstruct the two approaches. Keep
   // the apron clear, with a worn edge line at the face of the structure.
   g.fillStyle='#eadfb477'
   for(const [a,b] of [[-135.5,-117.1],[-107.8,-98.6]]){
     g.fillRect(a,34.63,b-a,.092)
   }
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
   for(let [x,z,angle] of [[-94.561,46.118,Math.PI],[-91.402,46.364,0],[-103.142,40.17,Math.PI/2],[-112.4,36.7,Math.PI]]){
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
 const paving=groundMat(tex),compile=paving.onBeforeCompile
 paving.customProgramCacheKey=()=> 'garage.approach'
 paving.onBeforeCompile=(program,renderer)=>{
   compile(program,renderer)
   // At night the lit ceiling spills through the openings, with short
   // gaps at each concrete column. Stop the light at the visible returns.
   program.fragmentShader=program.fragmentShader.replace('#include <opaque_fragment>',`
    float dx=abs(mod(wPos.x+117.02,9.2)-4.6);
    float spill=exp(-.24*pow(max(0.,wPos.z-33.25),1.64))*(1.-smoothstep(2.2,4.73,dx));
    outgoingLight+=diffuseColor.rgb*spill*vec3(.26,.32,.35)*night*(.86+.57*wet);
    #include <opaque_fragment>`)
 }
 mesh(g,paving,false,true).name='体育中心 · 车库前场'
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
function roadSign(){
 const q=pen.at(-97.173,49.266,.134,ground(-97.173,49.266))
 q.cyl(0,1.336,0,.048,2.773,steel)
 q.box(0,2.441,0,.796,.977,.107,'#e5ece9',metal)
 for(const k of [0,PI])q.at(0,0,k).sign('P',0,2.44,.059,.702,.889,'#eff4ec','#2c5880','700')
 q.block(0,0,.178,.197,-.344,2.78)
}
export async function arenaLot(material){
 surface()
 sideWalls(material)
 landingSteps()
 roadSign()
 await undergroundGarage()
}

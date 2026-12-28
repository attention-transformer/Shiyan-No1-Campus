// The road and the apron share the same open seam along the court.
import * as T from 'three'
import {PI,random,roadGrade,mix} from './site.js'
import {lotWest,lotEast,lotLevel as D,lotX,rimZ,aisle,lip,lotGrade,lotColumns,apronRows,driveRows,lotStartZ} from './lot-plan.js'
import {pen,paint,textureGrain,groundMat,mesh} from './geometry.js'
import {garage,portal} from './garage-plan.js'
import {undergroundGarage} from './garage.js'
import {flight,landing,balustrade} from './stairs.js'
import {railPath,rockFace} from './road-furniture.js'
const rng=random(42661),ivory='#ded7c5',light='#e4dcc7'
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
   // Keep the turn-in clear all the way from the road to the grate.
   for(let i=0;i<35;i++){
     const x=-140+54*rng(),z=34+12.9*rng()
     const a=g.createRadialGradient(x,z,.071,x,z,1.211)
     a.addColorStop(0,'#41342a2b');a.addColorStop(1,'#36251500')
     g.fillStyle=a;g.fillRect(x-1.29,z-1.29,2.59,2.59)
   }
   g.fillStyle='#e7e2cf';g.lineWidth=.096;g.strokeStyle='#e7e2cf'
   // Paired arrows turn into the aisle. No numbers or permit markings
   // are inferred for individual spaces.
   for(let [x,z,angle] of [[-110.74,39.83,-3.065],[-114.19,38.02,.046]]){
    g.save();g.translate(x,z);g.rotate(angle)
    g.fillRect(-.116,-1.241,.232,1.796);g.beginPath()
    g.moveTo(-.533,.159);g.lineTo(.533,.159);g.lineTo(0,1.32);g.closePath();g.fill();g.restore()
   }
   g.restore()
   textureGrain(g,w,h,32)
 })
 // These columns include the grade breaks of the actual roadway.
 const p=[],uv=[],idx=[],n=lotColumns,m=apronRows+driveRows
 for(let i=0;i<=n;i++){
   const x=lotX[i],end=rimZ(x)
   for(let j=0;j<=m;j++){
     const s=aisle
     const z=j<=apronRows?mix(z0,s,j/apronRows):mix(s,end,(j-apronRows)/driveRows)
     p.push(x,lotGrade(x,z,roadGrade),z)
     uv.push((x-lotWest)/len,1-(z-z0)/(z1-z0))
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
    float dx=abs(wPos.x-(${garage.mid.toFixed(3)}));
    float spill=exp(-.205*pow(max(0.,wPos.z-33.25),1.64))*(1.-smoothstep(2.72,${(portal.width*.5+.62).toFixed(3)},dx));
    outgoingLight+=diffuseColor.rgb*spill*vec3(.26,.32,.35)*night*(.86+.57*wet);
    #include <opaque_fragment>`)
 }
 mesh(g,paving,false,true).name='体育中心 · 车库前场'
 // Return the sloping edge to the hidden floor under the western end
 // of the deck. Both lanes of the central opening meet the grate flush.
 const back=[],st=[],tri=[]
 for(let i=0;i<=n;i++){
    const x=lotX[i],y=lip(x),z=lotStartZ
    back.push(x,y,z,x,D-.08,z-.088)
    st.push((x-lotWest)/len,1,(x-lotWest)/len,.98)
    if(i<n)tri.push(i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3)
 }
 const side=new T.BufferGeometry()
 side.setAttribute('position',new T.Float32BufferAttribute(back,3))
 side.setAttribute('uv',new T.Float32BufferAttribute(st,2))
 side.setIndex(tri);side.computeVertexNormals()
 mesh(side,paving,true,true).name='车库 · 西端地坪收口'

}
// Keep only the return facing the lower running track. There is no
// longitudinal retaining wall, rail, post or collider beside the street.
function trackReturn(rock){
 // Track-side return visible from the straight in M43.
 const east=pen.at(lotEast-.052,40.652,-PI/2,D)
 east.box(0,-D*.5-.139,-.359,14.844,D+.252,.758,light)
 east.box(.09,-.109,-.146,14.343,.205,.541,ivory)
 east.box(0,-D+.139,-.156,14.892,.33,.507,'#998f7f')
 east.block(0,-.121,14.76,.286,-6,-.066,'plinth')
 // Align the return with the end of the stairs. Keep the full width of
 // the forecourt clear up to the outside of the last structural column.
 east.block(6.86,-.303,.746,.714,-.025,6.198)
 east.box(6.86,2.855,-.303,.746,6.144,.714,ivory)
 const apron=[[lotEast,0,47.556],[lotEast,0,48.302],[lotEast,0,49.361],[lotEast,0,rimZ(lotEast)]]
 const topY=([x,,z])=>lotGrade(x,z,roadGrade)
 rockFace(apron,p=>topY(p)-.16,rock,{depth:.307,green:false,name:'停车场 · 下口转角'})
 railPath([[-88.07,D,38.641],...apron.map(p=>[p[0]-.07,topY(p),p[2]])],{height:1.054})
 railPath([[-88.07,D,33.557],[-88.07,D,35.028]],{height:1.054})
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
export async function arenaLot(material){
 surface()
 trackReturn(material)
 landingSteps()
 await undergroundGarage()
}

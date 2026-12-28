import * as T from 'three'
import {PI,TAU,random,ground} from './site.js'
import {pen,glass,curtainGlass,metal,stucco} from './geometry.js'
import {fence} from './field.js'

const black='#24272b',trim='#414548',steel='#b1babf',dark='#223b47'
const rng=random(4167)
function profile(rows){
 const position=[],index=[],m=10
 for(let i=0;i<rows.length;i++){
  let [z,w,b,t]=rows[i],d=t-b
  // Cross sections are broader at the sills. The top and the bumper are
  // gently crowned to catch reflections rather than reading as flat boxes.
  const xy=[[-w*.85,b],[w*.85,b],[w,b+.16*d],[w,b+.62*d],[w*.91,b+.895*d],[w*.72,t],[0,t+.02],[-w*.72,t],[-w*.91,b+.895*d],[-w,b+.62*d]]
  const k=m*i
  for(let j=0;j<m;j++){
   const [x,y]=xy[j];position.push(x,y,z)
   if(i){
    let u=k+j,v=k+(j+1)%m
    index.push(u-m,v-m,u,u,v-m,v)
   }
  }
 }
 const last=position.length/3-m
 for(let k=1;k<m-1;k++)index.push(0,k+1,k,last,last+k,last+k+1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setIndex(index);g.computeVertexNormals()
 return g
}
const body=profile([[-2.256,.74,.368,.88],[-2.136,.868,.261,.931],[-1.458,.904,.224,.957],[-.421,.925,.216,.93],[1.457,.924,.243,.846],[1.99,.856,.235,.781],[2.216,.79,.333,.662]])
const cab=profile([[-1.88,.779,.865,.949],[-1.117,.798,.81,1.392],[-.665,.798,.829,1.463],[.34,.791,.801,1.421],[1.319,.794,.77,.865]])
const rear=profile([[-2.063,.793,.865,1.308],[-1.857,.84,.823,1.583],[-.991,.831,.82,1.635],[.34,.822,.811,1.618],[1.329,.811,.747,.881]])
const wheel=new T.CylinderGeometry(1,1,1,22);wheel.rotateZ(PI/2)
const colors=['#dddeda','#656a6e','#c6cfce','#34414b','#f5f1eb','#728290','#42484b','#797572','#ced0cc']
export function sedan(q,color,suv=false,finish){
 // Garage lighting uses a separate set of finishes for vehicle parts.
 const {body:bodyFinish,window:windowFinish,rubber:rubberFinish,light:lightFinish}=finish||{body:metal,window:curtainGlass,rubber:stucco,light:glass}
 const tint=suv?'#263743':'#2f4452'
 q.put(body,0,0,0,1,1,1,color,bodyFinish)
 q.put(suv?rear:cab,0,0,0,1,1,1,tint,windowFinish)
 q.box(0,.231,0,1.52,.191,3.326,black,bodyFinish,false)
 q.box(0,suv?1.633:1.454,suv?-.743:-.177,suv?1.29:1.19,.064,suv?2.14:1.002,color,bodyFinish)
 for(let side of [-1,1]){
  const x=.81*side
  for(let i of [-1,1]){
   const z=i*1.408
   q.put(wheel,x,.321,z,.249,.327,.327,'#232626',rubberFinish,true)
   q.put(wheel,x+side*.128,.321,z,.063,.21,.21,steel,bodyFinish,false)
   q.put(wheel,x+side*.166,.321,z,.037,.095,.095,trim,bodyFinish,false)
   for(let j=0;j<6;j++){
     let a=TAU*j/6
     q.box(x+side*.161,.319+.141*Math.cos(a),z+.141*Math.sin(a),.025,.066,.054,trim,bodyFinish,false,0,a)
   }
   q.box(.886*side,.863,i*.641-.283,.057,.041,.172,steel,bodyFinish,false)
  }
  q.beam([side*.844,.858,1.162],[side*.608,suv?1.589:1.42,.333],.041,color,bodyFinish,true,false)
  q.beam([side*.858,.839,-.367],[side*.591,suv?1.598:1.435,-.355],.053,black,bodyFinish,true,false)
  q.beam([side*.828,.869,-1.837],[side*.625,suv?1.567:1.39,suv?-1.786:-.979],.074,color,bodyFinish,true,false)
  q.box(side*.911,.953,.799,.254,.122,.146,color,bodyFinish,false)
  q.box(.558*side,.621,2.174,.436,.163,.113,'#e6eee5',lightFinish,false,-.135*side)
  q.box(side*.621,.673,-2.203,.312,.159,.141,'#9e2927',bodyFinish,false)
 }
 for(let h of [.354,.408,.459,.511])q.box(0,h,2.203,.905,.029,.059,trim,bodyFinish,false)
 for(const s of [-1,1])q.box(0,.508,s*2.255,.436,.137,.033,'#426578',bodyFinish,false)
 q.block(0,0,1.925,4.529,-.16,suv?1.696:1.513)
}
// From the 2026 field looking back to the old gym. Leave free passages
// where the two campus walks enter the infield; no serviceable cars.
export function verge(){
 for(let i=0;i<16;i++){
   const x=-22.33+2.632*i
   if(i===0||i===4||i===6||i===7||i===9||i>=10&&i<14)continue
   const z=50.125+(rng()-.5)*.147
   const q=pen.at(x,z,(i%5===3?PI:0)+(rng()-.4)*.05,ground(x,z)+.024)
   sedan(q,colors[Math.floor(rng()*colors.length)],i%4===1)
 }
 for(const [a,b] of [[-39.4,-12.72],[-10.69,-7.664],[-4.225,4.21],[13.1,19.19]])fence(pen.at((a+b)/2,47.677),b-a,2.525)
 for(let k=0;k<12;k++){
  const x=18.323-2.233*k,z=58.127+.022*k,y=ground(x,z)
  const p=pen.at(x,z,0,y)
  p.cyl(0,.354,0,.047,.701,'#752f31',metal,false)
  p.cyl(0,.039,0,.135,.084,'#313640',metal,false)
  for(let j=0;j<3;j++)p.cyl(0,.633-.205*j,0,.051,.076,'#d6dddd',metal,false)
  p.block(0,0,.124,.124,-.141,.692)
 }
}

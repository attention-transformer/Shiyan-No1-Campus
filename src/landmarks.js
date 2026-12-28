import * as T from 'three'
import AC from '../assets/academic.json'
import {squareDetails} from './south-court.js'
import {monument} from './plaza.js'
import {sculpture,polished,planters} from './statue.js'
import {snackShelter} from './market-stall.js'
import {upperApproach} from './upper-approach.js'
import {approach} from './entrance.js'
import {details,greyStone} from './gate.js'
import {terraceGarden} from './terrace-garden.js'
import {fish} from './fish-plan.js'
import {highPond} from './fishpond.js'
import {trackMarker} from './track-marker.js'
import {seniorCourt} from './courtyard.js'
import {oldStones} from './stones.js'
import {garden} from './garden.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import gateBytes from '../assets/arch.glb'
import domeBytes from '../assets/observatory.glb'
import ribbonBytes from '../assets/ribbon.glb'
import {TAU,PI,H,S,base,south,entry,gateLevel,knoll,lamps,ground,levelAt,block,platform,roads,random} from './site.js'
import {Pen,pen,scene,mesh,paint,poly,mat,glass,metal,bulbs,greenery,uniforms,stucco} from './geometry.js'
const wood='#75402e'
const loader=new GLTFLoader()
async function asset(bytes,p,material){
 const gltf=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
 const root=gltf.scene;root.position.set(p.f.x,p.y,p.f.z);root.rotation.y=-p.f.a
 root.traverse(o=>{if(o.isMesh){o.name=bytes===gateBytes?'校门石构':bytes===domeBytes?'天文圆顶':bytes===ribbonBytes?'雕塑弧带':'园林构件';o.material=material;o.castShadow=true;o.receiveShadow=true}})
 scene.add(root);return root
}
function gateDetails(p){
 details(p)
 approach(p)
}
function pavilion(p){
 // Two nested octagonal eaves. Each roof slope is a separate plane so that
 // its tint and highlight follow the rib instead of looking spherical.
 const red='#c14232',edge='#fff0ca',timber='#8a3628'
 function oct(r0,r1,h,ht,c,side=true){
   const geo=new T.CylinderGeometry(r1,r0,ht-h,8,1,!side,0)
   const root=mesh(geo,mat(c,{side:T.DoubleSide,roughness:.65}))
   root.position.set(p.f.x,p.y+(ht+h)*.5,p.f.z);root.rotation.y=-p.f.a
   root.name='山坡红顶'
 }
 const corner=(i,d,y)=>[Math.sin(i*PI/4)*d,y,Math.cos(i*PI/4)*d]
 // Only the upper roof and a pale octagonal base are clearly visible.
 oct(4.50,4.50,-4.31,4.22,'#eddec3')
 p.cyl(0,-1.84,0,5.02,.34,'#94826f')
 p.cyl(0,.08,0,5.62,.17,'#a8a095',stucco)
 p.cyl(0,.21,0,5.28,.151,'#dfcdb3',stucco)
 platform(p.f,0,0,11.36,11.36,(x,z)=>p.y+(Math.hypot(x,z)<5.28?.285:Math.hypot(x,z)<5.62?.17:0),'pavilion')
 for(let i=0;i<8;i++){
   const [x,,z]=corner(i,4.52,0)
   p.cyl(x,2.48,z,.159,4.39,timber)
   p.cyl(x,.48,z,.236,.49,'#9c937e',stucco)
   p.cyl(x,4.11,z,.241,.156,edge)
   p.block(x,z,.32,.32)
   p.beam(corner(i,4.52,4.22),corner(i+1,4.52,4.22),.153,timber,stucco,true)
   p.beam(corner(i,4.52,3.54),corner(i+.26,4.23,4.23),.091,wood,metal,true)
   p.beam(corner(i,4.52,3.54),corner(i-.26,4.23,4.23),.091,wood,metal,true)
   p.beam(corner(i,6.75,4.35),corner(i+1,6.75,4.35),.116,edge,metal,true)
   p.beam(corner(i,6.75,4.36),corner(i,3.45,6.04),.123,edge,metal,true)
   p.beam(corner(i,3.34,5.86),corner(i,3.34,6.88),.128,red,metal,true)
   p.beam(corner(i,4.91,6.77),corner(i+1,4.91,6.77),.125,edge,metal,true)
   p.beam(corner(i,4.91,6.78),corner(i,.055,10.37),.132,edge,metal,true)
   const row=(j,r,h)=>corner(i,r,h).map((u,k)=>u+(corner(i+1,r,h)[k]-u)*j/12)
   for(let j=1;j<12;j++){
     p.beam(row(j,6.71,4.4),row(j,3.42,6.05),.028,'#b2402c',stucco,false)
     p.beam(row(j,4.89,6.81),row(j,.07,10.43),.025,'#c44331',stucco,false)
   }
 }
 oct(6.72,6.72,4.27,4.39,'#975c42')
 oct(6.72,3.41,4.38,6.025,'#ca4638')
 oct(3.27,3.27,5.99,6.91,'#71362c')
 oct(4.9,4.9,6.63,6.8,'#bc8068')
 oct(4.9,.052,6.79,10.41,'#e05b48')
 p.cyl(0,10.56,0,.156,.77,'#debd73');p.ball(0,11.03,0,.58,.71,.58,'#c78d49')
}
function lamp(f,double=false){
 const x=f.x,z=f.z,y=ground(x,z),p=new Pen(f,y)
 p.cyl(0,2.36,0,.067,4.72,'#34454c');p.cyl(0,.49,0,.138,.98,'#39454b')
 p.block(0,0,.18,.18)
 for(const side of (double?[-1,1]:[1])){
   p.beam([0,3.88,0],[.56*side,4.52,0],.047,'#32434e')
   p.ball(.56*side,4.87,0,.44,.65,.44,'#fff4d7',bulbs)
   lamps.push([f(.56*side,0)[0],y+4.87,f(.56*side,0)[1]])
 }
}
function furnishings(){
 const p=new Pen(south,S)
 squareDetails(p)
 planters(p)
 for(const x of [-23.91,-8.22,6.28,20.04]){
   lamp(south.at(x,80.58),true)
   const bench=p.at(x,80.93)
   for(let i=0;i<4;i++)bench.box(0,.49,.14*i,2.01,.096,.117,'#976144')
   for(let side of [-1,1])bench.box(.82*side,.22,.18,.11,.44,.44,'#3c5152')
   bench.block(0,.2,2,.6,0,.6)
 }
 for(const x of [-34.97,37.68])for(let z of [-23.36,2.31,24.13])lamp(south.at(x,z),true)
 // The pool end is clear in D63. Keep the row on the car-park side.
 for(let x of [-210,-165])lamp(base.at(x,-30),true)
 for(let z=-95;z<-35;z+=15)lamp(base.at(-154.526,z))
 for(let x=-71;x<=17;x+=24)lamp(base.at(x,48.78))
 lamp(base.at(73,47.645))
 for(let [x,z] of [[-31,71],[-51,73.91],[-45,91],[-22,106],[-22,84],[20,93],[-41,115],[32,53],[78,72],[80,15]])lamp(south.at(x,z))
 for(let i of [0,2,3,4])for(const [j,[x,z]] of (roads[i].stations??roads[i].pts).entries()){
   if(i===0){
     if(x>-91||j>21||j>=10&&j<=20||j>9&&j%2)continue
     const [u,v]=roads[0].stations[j-1], [a,b]=roads[0].stations[j+1],d=Math.hypot(a-u,b-v)
     lamp(base.at(x+(b-v)*5.39/d,z-(a-u)*5.39/d))
   }else if(i===2&&j<3)lamp(base.at(x+5.23,j===0?33.696:z))
   else if(i===4&&j===2)lamp(base.at(x,z-5.26))
 }
 for(let x of [-32,36])lamp(south.at(x,74))
 // Flagstaff and low landscaped plinths in the two courts.
 for(const [u,v] of [[-14.59,4.233],[17.6,2.15]])lamp(fish.at(u,v))
 seniorCourt()
}
export async function landmarks(){
 const p=new Pen(south,S),gate=new Pen(entry,gateLevel),sc=p.at(...monument,-.178)
 await Promise.all([
  asset(gateBytes,gate,greyStone()),
  garden(asset),oldStones(asset),trackMarker(asset),
  asset(domeBytes,p.at(AC.DO,AC.DZ,0,AC.DH),polished),
  asset(ribbonBytes,sc.at(0,0,0,.79),polished).then(root=>root.scale.set(.94,.91,1.08))
 ])
 gateDetails(gate);sculpture(sc);furnishings();await highPond(asset);await terraceGarden(asset)
 pavilion(pen.at(knoll[0],knoll[1],.15,knoll[2]+1.88))
 await snackShelter(asset,p)
 await upperApproach(lamp,asset)
}

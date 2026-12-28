// Only what can be seen from the approach is modeled. Beyond the entrance,
// the column rhythm, parking, fittings and turns are illustrative scenery.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import stopBytes from '../assets/garageStop.glb'
import {random,H,PI} from './site.js'
import {pen,paint,mesh,textureGrain,metal,stone,stucco} from './geometry.js'
import {sedan} from './parking.js'
import {lotLevel as D,lotStartZ} from './lot-plan.js'
import {garage,garageFloor,garageBarrier,bayAxes,facePosts,floorProfile} from './garage-plan.js'
import {lampRows,insideConcrete as cement,paintMetal as steel,tireRubber,litStrip,insideCar,coveredFinish} from './garage-light.js'

const {west,east,mid,front,back,deck,soffit}=garage
const white='#e2dfd3',edge='#b7b6ac',teal='#327477',dark='#303a3c',yellow='#edb637'
const rng=random(3245),bayWidth=2.67
const rows=[
 // Offset the parked cars between the side aisles and the central drive.
 {z:29.05,cols:[0,1,3],stock:['#75808d',null,'#bab9b6',null,'#4c5a6c','#d6d8d4','#d8d6d2','#293b44',null]},
 {z:14.08,cols:[0,3,4],stock:['#353f45','#e4e1da',null,'#d7dee3',null,'#8d9ba0','#813f3a','#f2f1e9',null]},
 {z:8.95,cols:[0,4],stock:[null,'#708492','#46484b','#617087','#b7b7b8',null]}
]
const slots=rows.flatMap(({cols,z,stock})=>cols.flatMap((k,i)=>[-1,0,1].map((j)=>{
 const index=i*3+j+1
 return {x:bayAxes[k]+bayWidth*j,z,colour:stock[index],reverse:index%4===1,suv:index%3===1}
})))
function floor(){
 const breadth=east-west,depth=lotStartZ-back
 const map=paint(2048,1280,(c,w,h)=>{
   c.fillStyle='#838887';c.fillRect(0,0,w,h)
   c.save();c.scale(w/breadth,h/depth);c.translate(-west,-back)
   function pool(x,z,rx,rz,color){
     c.save();c.translate(x,z);c.scale(rx,rz)
     const grad=c.createRadialGradient(0,0,.04,0,0,1)
     grad.addColorStop(0,color);grad.addColorStop(1,'#151d2100')
     c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore()
   }
   for(let i=0;i<430;i++)pool(west+rng()*breadth,back+rng()*depth,1.65*rng()+.08,.7+rng(),i%2?'#cdd5d416':'#222c2e14')
   c.fillStyle='#343a3b51'
   for(const x of facePosts)c.fillRect(x-.023,back,.046,depth)
   for(let k=0;k<6;k++)c.fillRect(west,back+5.18*k,breadth,.034)
   for(const k of [2,4]){
     const x=bayAxes[k]
     c.fillStyle='#c8a560';c.fillRect(x-.044,16.82,.088,16.48)
     for(const side of [-1,1]){
       c.fillStyle='#e3e3d5';c.fillRect(x+3.52*side,16.82,.11,16.48)
       for(const z of [20.62,30.4]){
         c.save();c.translate(x+side*1.76,z);c.rotate(side<0?PI:0)
         c.fillRect(-.115,-.42,.23,1.72);c.beginPath()
         c.moveTo(-.52,-.27);c.lineTo(0,-1.36);c.lineTo(.52,-.27);c.fill();c.restore()
       }
       for(const t of [-.75,.75])pool(x+1.79*side+t,26.07,.25,9.06,'#161c1d42')
     }
   }
   // The visible lane descends behind a return. Do not paint a row
   // of dead-end parking spaces directly across its continuation.
   c.strokeStyle='#c3ac69';c.lineWidth=.099
   c.beginPath();c.moveTo(mid,16.85);c.lineTo(mid,15.83)
   c.bezierCurveTo(mid,9.39,mid-2.37,9.04,mid-9.3,9.04)
   c.lineTo(mid-15.7,9.04);c.stroke()
   for(let i=0;i<2;i++){
     c.save();c.translate(mid+1.57,14.17+i*1.21)
     c.fillStyle='#d9d9c9';c.beginPath()
     c.moveTo(-1,.42);c.lineTo(.09,-.43);c.lineTo(1,.42);c.lineTo(.9,.64);c.lineTo(.09,-.12);c.lineTo(-.87,.64);c.fill()
     c.restore()
   }
   // A flush transverse joint and grooved concrete on the internal decline.
   for(let n=0;n<37;n++){
     const z=18.15+n*.212
     c.fillStyle='#262e3033';c.fillRect(west,z,breadth,.036)
     c.fillStyle='#edf0e222';c.fillRect(west,z+.038,breadth,.022)
   }
   for(const {x,z,colour} of slots){
     c.fillStyle='#45636265';c.fillRect(x-bayWidth/2,z-2.48,bayWidth,4.96)
     c.lineWidth=.088;c.strokeStyle='#e3e5d9';c.strokeRect(x-bayWidth/2,z-2.48,bayWidth,4.96)
     if(colour){
       pool(x,z,1.5,3.18,'#101412fd');pool(x,z,1.18,2.64,'#090c0cf9')
       for(const side of [-1,1])for(const end of [-1,1])pool(x+.81*side,z+1.4*end,.36,.5,'#0a0c0c')
     }
   }
   for(const x of facePosts)for(const z of [33.04,26.01,17.22,8.21])pool(x,z,1.33,1.59,'#11171afa')
   c.restore();textureGrain(c,w,h,18)
 })
 const positions=[],uv=[],index=[]
 for(const [i,[z,y]] of floorProfile.entries()){
   for(const x of [west,east]){
     positions.push(x,y,z);uv.push((x-west)/breadth,1-(z-back)/depth)
   }
   const j=2*i
   if(i)index.push(j-2,j-1,j,j,j-1,j+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(index);geo.computeVertexNormals()
 mesh(geo,coveredFinish('floor',map),false,true).name='地下车库 · 下行地坪'
}
async function vehicles(){
 const buf=stopBytes.buffer.slice(stopBytes.byteOffset,stopBytes.byteOffset+stopBytes.byteLength)
 const gltf=await new GLTFLoader().parseAsync(buf,'')
 gltf.scene.updateMatrixWorld(true)
 let shape
 gltf.scene.traverse(node=>{if(node.isMesh)shape=node.geometry.clone().applyMatrix4(node.matrixWorld)})
 shape.computeBoundingBox()
 const low=shape.boundingBox.min.y
 for(const {x,z,colour,reverse,suv} of slots){
   const y=garageFloor(z)
   for(const s of [-1,1]){
     const q=pen.at(x+s*.71,z-1.863,0,y)
     q.put(shape,0,.002-low,0,1,1,1,'#202627',tireRubber,false)
     q.box(0,.132,0,.29,.008,.078,yellow,cement,false)
     q.box(0,.08,.068,.288,.087,.006,yellow,cement,false,0,-.45)
   }
   if(colour)sedan(pen.at(x+.061*(rng()-.5),z+.025,(reverse?PI:0)+.022*(rng()-.5),y+.005),colour,suv,insideCar)
 }
}

// The stepped capitals frame several openings: the eye sees past the first
// line of supports, then across the drive into staggered bays and returns.
function columns(){
 for(const x of facePosts)for(const z of [33.04,26.01,17.22,8.21]){
   const y=garageFloor(z),q=pen.at(x,z,0,y),outer=z>32
   const h=deck-y,w=outer?.86:.68,d=outer?1.02:.76
   q.box(0,h*.5-.045,0,w,h+.11,d,outer?'#d4cbbb':'#c4c9c7',outer?stucco:cement)
   q.box(0,h-.614,0,w+.74,.46,d+.78,edge,cement)
   q.box(0,h-.938,0,w+.34,.221,d+.37,white,cement)
   q.box(0,.754,0,w+.016,1.671,d+.018,teal,cement,false)
   q.box(0,1.69,0,w+.023,.08,d+.021,teal,cement,false)
   q.box(0,.075,0,w+.12,.19,d+.119,'#424746',cement,false)
   // Rubber corner protectors wrap the exposed arrises of each pier.
   for(const s of [-1,1]){
     const edgeX=s*(w*.5-.047),edgeZ=d*.5-.048
     q.box(edgeX,.806,edgeZ,.172,1.26,.172,dark,tireRubber,false)
     for(let i=0;i<4;i++){
       const y=.345+i*.286
       q.box(edgeX,y,edgeZ+.089,.174,.115,.012,yellow,cement,false,0,0,s*.32)
       q.box(edgeX+s*.088,y,edgeZ,.008,.115,.172,yellow,cement,false)
     }
   }
 }
}
function core(){
 const depth=front-back,z=(front+back)*.5,width=east-west
 pen.box(mid,deck-.086,z,width,.176,depth,'#939892',cement)
 for(const x of [west+.108,east-.108]){
   pen.box(x,6.34,z,.235,6.68,depth,'#aeb2b1',cement)
   pen.box(x,4.82,z,.25,.62,depth,teal,cement,false)
 }
 pen.box(mid,6.38,back+.061,width,6.76,.154,'#9aa6a6',cement)
 pen.box(mid,4.72,back+.147,width,.774,.038,teal,cement,false)
 // Partial return walls stop sight lines, rather than drawing a plan of
 // the unobserved building. The stair and driveway remain outside.
 for(const [x,z,w,d] of [[-126.12,14.05,.49,5.43],[-121.86,11.927,8.34,.756],[-104.98,8.31,5.41,4.53],[-130.48,23.33,5.44,.93],[-98.67,20.81,.52,6.69]]){
   const h=garageFloor(z+d*.5)
   pen.box(x,6.12,z,w,6.63,d,'#b0b5b2',cement)
   pen.box(x,h+1.367,z,w+.03,.716,d+.031,teal,cement,false)
   pen.box(x,h+1.859,z,w+.035,.107,d+.034,teal,cement,false)
 }
 for(const x of facePosts){
   pen.box(x,deck-.412,z,.661,.724,depth,'#b8b6ac',cement)
 }
 for(const u of [33.04,26.01,17.22,8.21]){
   pen.box(mid,deck-.486,u,width,.948,.634,'#b7bab7',cement)
 }
}
function services(){
 // Strut pairs and ducts share the column grid. The illuminated faces
 // are instanced, and the floor falloff shares these same lamp centres.
 for(const z of lampRows){
   for(const x of bayAxes){
     for(const dx of [-.745,.745])pen.cyl(x+dx,8.946,z,.019,1.29,dark,steel,false)
     pen.box(x,8.32,z,2.238,.109,.292,'#565e5b',steel,false)
     pen.box(x,8.253,z,2.111,.071,.216,'#ecf8ff',litStrip,false)
     pen.box(x,8.278,z+.132,2.136,.019,.019,'#7d8c8c',steel,false)
   }
   for(const [shift,size,c] of [[-.877,.078,'#ad3d2e'],[-1.179,.099,'#9e4334'],[-1.506,.048,'#82827c']]){
     pen.beam([west,8.328,z+shift],[east,8.328,z+shift],size,c,cement,false,false)
   }
   for(const x of bayAxes){
     for(const dx of [-2.54,1.988]){
       pen.box(x+dx,8.168,z-1.16,.056,.078,.958,dark,steel,false)
       for(const offset of [-.742,-1.592])pen.cyl(x+dx,8.877,z+offset,.013,1.406,'#4d5a5a',steel,false)
     }
   }
 }
 for(const x of [mid-12.022,mid+6.1,mid+13.04]){
   const end=32.13,depth=end-back,z=(back+end)*.5
   pen.box(x,7.874,z,1.061,.403,depth,'#9ba6a2',steel,false)
   for(let v=7.95;v<end;v+=2.166)pen.box(x,7.874,v,1.088,.427,.058,'#616d6c',steel,false)
   pen.box(x,7.874,end+.005,.995,.352,.026,'#212829',tireRubber,false)
   for(let k=-2;k<=2;k++)pen.box(x,7.872+k*.064,end+.027,.98,.026,.068,'#637273',steel,false)
 }
}
function frontage(){
 const width=east-west,h=H-soffit,top=pen.at(mid,front,0,soffit)
 top.box(0,h*.5,-.356,width,h,.794,'#ddd6c4',stucco)
 top.box(0,.088,-.14,width,.176,.655,'#a6a89e',stone)
 top.box(0,.205,.059,width,.031,.05,'#74766d',metal,false)
 top.box(0,h-.061,.065,width+.05,.14,.296,'#e4dfd1',stone)
 for(const x of facePosts){
   pen.box(x,soffit+h*.5,front+.044,.03,h-.127,.026,'#969387',stone,false)
 }
 // Low contrast edge strips keep the deck visually continuous with the
 // existing sports centre. The parking icon is a wayfinding illustration.
 for(const i of [0,5]){
   const q=pen.at(facePosts[i]+(i?.26:-.26),front+.123,0,D)
   q.cyl(0,2.914,0,.068,5.835,'#9c9d98',metal)
   for(let k=0;k<4;k++)q.box(0,1.094+1.339*k,0,.177,.043,.187,'#7d827e',metal,false)
   q.beam([0,.421,0],[0,.097,.289],.068,'#929997',metal,false)
 }
 const grate=pen.at(mid,33.767,0,D)
 grate.box(0,.004,0,width,.007,.262,'#3c4343',stone,false)
 for(let i=0;i<295;i++)grate.box(-width*.5+(i+.5)*width/295,.012,0,.048,.013,.241,'#767b78',metal,false)
 for(let s of [-1,1])grate.box(0,.011,s*.139,width,.021,.029,'#8a8d83',metal,false)
}

function bends(){
 // A short run of reflectors and a deck beam at the bend break the
 // sight line. Everything past the last visible return stays closed.
 const q=pen.at(mid,10.35,0,7.15)
 q.box(0,1.55,0,10.042,1.98,.67,'#969b97',cement,false)
 q.box(0,.49,.21,9.361,.166,.572,'#545e61',steel,false)
 for(const x of [-3.84,-1.51,1.51,3.84])q.box(x,1.214,.316,.172,1.251,.23,'#787e7a',steel,false)
 for(let i=-2;i<=2;i++){
   const p=pen.at(mid+i*.893,6.087,0,4.955)
   p.box(0,0,0,.781,.846,.072,'#263235',tireRubber,false)
   for(const s of [-1,1])p.box(0,.154*s,.043,.47,.134,.017,'#dba538',cement,false,0,0,.755*s)
 }
 const hang=pen.at(mid,21.68,0,7.236)
 hang.box(0,0,0,2.031,.497,.158,'#233a46',steel,false)
 for(const s of [-1,1])hang.cyl(.727*s,1.305,0,.016,2.184,'#495451',steel,false)
 hang.box(-.44,0,.082,.55,.062,.012,'#92aeac',litStrip,false)
 for(const s of [-1,1])hang.box(-.682,.058*s,.09,.18,.06,.012,'#94b5b1',litStrip,false,0,0,.743*s)
 hang.box(0,0,.085,.009,.346,.011,'#dde3d9',cement,false)
 hang.box(.54,0,.085,.037,.31,.012,'#b6cdc6',litStrip,false)
 for(const s of [-1,1])hang.box(.537+.05*s,.085,.09,.164,.045,.013,'#b6cdc6',litStrip,false,0,0,-s*.77)
}
function marker(){
 const tex=paint(768,160,(g,w,h)=>{
   g.fillStyle='#1d3c4e';g.fillRect(0,0,w,h)
   g.fillStyle='#386998';g.fillRect(12,12,138,136)
   g.fillStyle='#f2f4ed';g.font='bold 128px Arial';g.textAlign='center';g.textBaseline='middle'
   g.fillText('P',82,87)
   g.font='bold 77px "Microsoft YaHei", "Noto Sans SC", sans-serif'
   for(let i=0;i<4;i++)g.fillText('地下车库'[i],239+i*94,85)
   g.lineWidth=13;g.strokeStyle='#dbe9dc'
   g.beginPath();g.moveTo(661,131);g.lineTo(661,35);g.moveTo(619,78);g.lineTo(661,35);g.lineTo(703,78);g.stroke()
 })
 const q=pen.at(mid,front+.119,0,soffit+.845)
 q.box(0,0,0,3.823,.827,.138,'#3c484b',metal)
 q.plane(0,0,.073,3.728,.777,new T.MeshBasicMaterial({map:tex,toneMapped:false}),false,false).name='地下车库 · 入口指引'
}
export async function undergroundGarage(){
 garageBarrier(pen,H)
 floor();core();columns();frontage();services();bends();marker()
 await vehicles()
}

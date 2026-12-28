// Gate detail. The 120–121 s shot in school film 4709800 is the only
// frontal view used here. Marker characters are below legible resolution.
import * as T from 'three'
import {TessellateModifier} from 'three/addons/modifiers/TessellateModifier.js'
import rock from '../assets/northMarker.glb'
import {northGate,ground,random,PI,TAU,lamps} from './site.js'
import {pen,Pen,paint,metal,mat,stucco,glass,lit,bulbs,tune,greenery,textureGrain,stone} from './geometry.js'
import {moped} from './ascent.js'
import {hedgerow} from './roadside.js'
import {thicket} from './bamboo.js'
import {lawn} from './groundcover.js'
const rand=random(88465)
const zinc='#a9b1b3',dark='#324555',blue='#2673a1',cream='#dedfd7'
const street=(u,v,a=0,y=0)=>new Pen(northGate.at(u,v,a),ground(...northGate(u,v))+y)
function booth(q){
 // The front of the booth returns into the gate pier. The long side
 // opens onto the rising forecourt. Service shelf and rolled shutter
 // are exterior details, not an accessible interior.
 const b=q.at(-5.472,-3.468,0,.101),W=2.884,D=5.22
 const white='#f0eee7'
 b.box(0,1.316,0,W,2.922,D,white)
 b.block(0,0,W,D,-.61,3.01,'building')
 b.box(0,.215,0,W+.034,.825,D+.037,blue,metal)
 b.box(0,.76,0,W+.038,.133,D+.042,'#2b8eae')
 b.box(0,2.845,0,W+.268,.214,D+.263,'#307eac',metal)
 b.box(0,2.982,0,W+.311,.083,D+.315,'#c0cbd5',metal)
 for(let j=-2;j<=2;j++){
   const x=j*.663
   b.box(x,3.039,0,.037,.047,D+.199,'#a0aeb4',metal,false)
 }
 const side=b.at(W/2,.01,-PI/2)
 for(let i=-2;i<=2;i++){
   let x=i*1.018
   side.box(x,1.651,.026,.978,1.342,.073,i%3?'#274a5e':'#486978',i%2?glass:lit)
   side.box(x-.506,1.617,.088,.047,1.398,.087,zinc,metal,false)
   side.box(x,1.991,.09,1.013,.052,.091,zinc,metal,false)
   side.box(x-.481,1.414,.118,.052,.422,.056,cream,metal,false)
 }
 side.box(0,2.519,.021,5.113,.303,.08,'#1e5c8d',metal)
 side.sign('门 卫 室',1.021,2.522,.069,1.49,.276,'#fffdf4')
 side.box(.021,.945,.107,5.214,.093,.296,'#afbab8',metal)
 const end=b.at(0,-D/2,PI)
 end.box(-.566,1.158,.035,.98,2.416,.08,'#9aabaf',metal)
 end.box(-.561,1.634,.093,.821,1.237,.041,'#325064',glass)
 end.box(-.198,1.229,.139,.045,.246,.066,'#d7d3c9',metal)
 end.box(.587,1.643,.027,1.058,1.314,.089,'#445e6a',glass)
 end.box(.568,1.779,.09,1.14,.065,.037,zinc,metal)
 const rack=b.at(-.231,-2.803,PI)
 rack.box(0,2.497,.454,2.906,.112,1.45,'#3677a2',metal,true,0,.089)
 rack.box(0,2.334,1.147,2.903,.264,.072,blue,metal)
 rack.sign('外卖暂存处',0,2.343,1.191,1.377,.231,'#ffffff')
 for(const x of [-1.309,1.309])rack.box(x,1.119,.994,.06,2.401,.061,'#808c95',metal)
 for(const x of [-1.287,.019,1.287])rack.box(x,.771,.949,.04,1.416,.535,zinc,metal)
 for(const y of [.299,.849,1.411])rack.box(0,y,.903,2.616,.049,.631,'#aeb5b8',metal)
 for(const [x,y,c] of [[.351,.882,'#ddcfb2'],[-.518,.338,'#f3e2d4'],[-.865,.89,'#ccaa83']]){
   rack.box(x,y+.145,.902,.278,.288,.247,c)
   rack.box(x,y+.297,.9,.287,.03,.269,'#e1d5bd')
   for(const s of [-1,1])rack.beam([x+.084*s,y+.407,.91],[x+s*.118,y+.304,.91],.012,cream)
   rack.box(x,y+.41,.91,.171,.026,.024,cream)
 }
 rack.block(0,.764,2.697,1.007,-.36,2.473)
 // The small gate is visible below the opening in the tall pink pier.
 // Keep it at the front of the recessed jamb instead of filling this bay.
 const c=q.at(-9.401,-2.142)
 c.box(0,1.384,0,3.161,3.478,5.089,'#bd887b')
 c.block(0,0,3.163,5.133,-.76,3.212,'building')
 c.box(-.058,3.133,0,3.374,.221,5.387,'#8b8379',metal)
 c.box(.012,1.662,2.557,2.893,2.165,.164,'#294859',glass)
 for(let j=-2;j<=2;j++)c.box(.01+.714*j,1.651,2.663,.046,2.191,.044,'#92a3a6',metal)
 c.box(.037,2.097,2.667,2.915,.045,.056,'#98a4a5',metal)
 c.box(1.612,2.762,2.494,.166,5.61,.493,'#b5a48a')
 c.box(1.62,5.677,1.96,1.181,.189,1.674,'#c5bdaa')
 c.block(1.61,2.464,.187,.541,-.6,5.87)
 const fence=q.at(-7.066,.824)
 for(const x of [-.648,.648]){
  fence.box(x,.503,0,.104,1.281,.167,'#474848',metal)
  fence.ball(x,1.196,0,.129,.117,.133,'#a39171',metal)
 }
 for(let j=-4;j<=4;j++){
    const x=j*.131
    fence.box(x,.447,0,.028,.987,.044,'#293544',metal,false)
    fence.beam([x-.03,.873,.03],[x+.031,.591,.03],.011,'#7d898b',metal,false,false)
 }
 for(let y of [.049,.247,.812,.97])fence.box(0,y,0,1.364,.035,.046,'#344755',metal,false)
 fence.block(0,0,1.373,.113,-.26,1.18)
 const wall=q.at(-5.176,1.084)
 wall.box(0,1.984,0,1.367,.958,.148,'#b59782')
 // The film resolves the paper sizes and two blue stands, not their copy.
 // Fine strokes stand in for notices and no names/phone numbers are used.
 function notice(f,w,h,light,j){
   f.box(0,0,0,w,h,.033,light?'#ebe9df':'#206399',metal,false)
   f.box(0,h*.341,.024,w*.884,h*.113,.021,light?'#4580a2':'#6ca2b8',metal,false)
   for(let k=0;k<j;k++){
     const r=((k*137)%23)/23
     f.box(w*(r-.51)*.079,h*(.196-k*.559/j),.029,w*(.62+.149*r),h*.031,.017,light?'#767972':'#9fc3ce',metal,false)
   }
 }
 for(let [u,y,w,h,lit] of [[-.418,2.334,.515,.133,true],[.173,2.334,.581,.129,true],[-.459,1.994,.461,.462,true],[.149,1.837,.57,.22,false],[-.328,1.535,.711,.392,false],[.431,1.82,.318,.374,false]])notice(wall.at(u,.097,0,y),w,h,lit,6)
 notice(q.at(-7.637,.606,0,1.623),.241,1.738,false,13)
 const board=street(-5.337,1.571)
 board.box(0,.771,0,.848,1.122,.081,'#1a638f',metal)
 for(const k of [-.407,.407]){
   board.box(k,.673,0,.032,1.344,.065,zinc,metal)
   board.box(k,.04,0,.042,.056,.539,zinc)
 }
 for(let j=0;j<3;j++)board.ball(0,.954,.049+j*.017,.448-.076*j,.448-.076*j,.027,['#eff1ea','#b23831','#e3ddce'][j],metal,false)
 board.box(0,.977,.123,.386,.048,.027,'#cc342e',metal,false,0,0,-.781)
 board.sign('校园慢行',0,.584,.054,.591,.184,'#fffdee')
 board.block(0,0,.894,.236,-.31,1.399)
 const note=street(5.978,1.262,-.151)
 for(let k of [-1,1]){
  note.box(k*.393,.693,0,.031,1.426,.067,zinc,metal)
  note.box(k*.393,.038,0,.046,.056,.51,zinc)
 }
 note.box(0,.829,0,.782,1.128,.066,'#1d6496',metal)
 for(let i=0;i<3;i++)for(let j=0;j<6;j++){
   const x=(i-1)*.183,y=.446+j*.158
   note.box(x,y,.038,.066,.104,.021,i===2?'#fce488':'#dde7df',metal,false)
   note.box(x+.013,y-.024,.055,.087,.025,.014,'#62adcf',metal,false)
 }
 note.block(0,0,.869,.212,-.43,1.488)
 // A pair of rose piers returns through the gate at either side of the drive.
 const post=q.at(-4.043,-1.213)
 post.box(0,2.319,0,.129,4.762,.615,'#b88a75')
 post.box(0,4.709,0,.173,.052,.642,'#d1ad96')
 post.block(0,0,.141,.668,-.22,4.784)
 for(let i=0;i<2;i++){
   const s=street(4.812+i*.152,-.148+i*.33)
   s.box(0,.443,0,.151,.893,.124,'#a64437')
   for(let y of [.26,.58,.837])s.box(0,y,0,.16,.146,.128,'#d9bf80')
 }
}
function markerGranite(){
 const map=paint(768,1024,(g,w,h)=>{
   const col=g.createLinearGradient(0,0,116,h)
   col.addColorStop(0,'#bdb5a9');col.addColorStop(.4,'#dcd1c7')
   col.addColorStop(.8,'#c4b5a4');col.addColorStop(1,'#8c8376')
   g.fillStyle=col;g.fillRect(0,0,w,h)
   for(let i=0;i<51000;i++){
    const x=w*rand(),y=h*rand(),r=.36+9.9*rand()**6
    g.fillStyle=rand()>.5?'#44353214':'#fffffc2b'
    g.beginPath();g.ellipse(x,y,r*.87,r,rand()*TAU,0,TAU);g.fill()
   }
   for(let i=0;i<143;i++){
     let x=w*rand(),y=rand()*h
     g.strokeStyle=rand()>.46?'#6b574522':'#fbfbf331';g.lineWidth=rand()*4
     g.beginPath();g.moveTo(x,y)
     for(let j=0;j<18;j++){x+=17*rand()-6;y+=11*rand()-3;g.lineTo(x,y)}
     g.stroke()
   }
   // Trace only the visible red/dark strokes in the 25 by 31 pixel
   // patch at (599,299). Do not substitute an imagined inscription.
   g.save();g.translate(261,316);g.scale(10.75,10.31)
   g.lineCap='round';g.lineJoin='round'
   const traces=[
    [16,3,17,4,16,6,15,8,14,9],[16,6,17,5,18,8,20,9],[16,10,18,9,18,12],
    [18,14,16,15,19,15,16,18,20,17],[17,17,15,19,18,19,19,21,19,22],
    [16,22,19,20,21,22],[8,8,5,10,7,10,7,12],[6,13,6,15,8,14,10,15,9,17,8,17],
    [8,21,6,23,9,22,6,26,5,28],[8,23,9,28,8,30],[6,25,10,24,11,26]
   ]
   for(const [dx,dy,c,k] of [[.12,.138,'#e7dace',.956],[-.09,-.155,'#722c32',1.08],[0,0,'#aa2538',1.13]]){
    for(const t of traces){
     g.strokeStyle=c;g.lineWidth=k*(t[1]>20?1.42:.806)
     g.beginPath()
     for(let j=0;j<t.length;j+=2)g.lineTo(t[j]+dx,t[j+1]+dy)
     g.stroke()
    }
   }
   g.restore()
   textureGrain(g,w,h,45)
 })
 return tune(mat(0xffffff,{map,roughness:.922,bumpMap:map,bumpScale:.021}),'ground')
}
async function marker(asset){
 const p=street(-4.552,-18.487,-.356)
 const root=await asset(rock,p,markerGranite())
 root.scale.y=.918
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert(),v=new T.Vector3()
 root.traverse(o=>{
  if(!o.isMesh)return
  o.name='北门立石'
  const frame=inv.clone().multiply(o.matrixWorld),back=frame.clone().invert()
  const g=new TessellateModifier(.173,8).modify(o.geometry)
  const pos=g.attributes.position,uv=[]
  for(let j=0;j<pos.count;j++){
    v.fromBufferAttribute(pos,j).applyMatrix4(frame)
    const {x,y,z}=v
    const r=.012*Math.cos(13*x+2.82*z)*Math.cos(14*y-5*z)+.017*Math.sin(6*y-12*z+.58*x)+.019*Math.cos(8*x+8*y-7*z)
    v.x+=x*r;v.z+=z*1.49*r;v.y+=r*.7
    uv.push(z>0?.46+x*.31:.027,.113+y*.246)
    v.applyMatrix4(back);pos.setXYZ(j,v.x,v.y,v.z)
  }
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  o.geometry.dispose();o.geometry=g
 })
 p.block(.07,0,2.619,1.466,-.62,3.46)
 lawn(p,0,.628,2.837,.584,133,.081,.298,.028)
 for(let [u,v,k,a]of [[-3.582,-19.27,2.41,-.303],[-.424,-19.914,3.637,-.053],[5.87,-21.62,3.91,-.21],[9.226,-22.18,2.817,-.087]]){
  const row=street(u,v,a)
  row.box(0,.067,0,k,.147,1.371,'#53593d',greenery,false)
  row.box(0,.116,.702,k,.244,.148,'#bab5ab',stone)
  hedgerow(row.at(0,.021,0,.125),k,1.031,.849)
 }
 const colors=['#3d4147','#c2c6bd','#776667','#587076','#252c33','#dedad3']
 for(let [i,u] of [-5.75,-2.617,-1.472,6.624,8.131,9.117].entries()){
   let v=[-16.211,-17.694,-17.828,-19.843,-19.96,-20.131][i]
   let bike=street(u,v,[-.618,-.285,-.441,.442,.333,.137][i],.016)
   moped(bike,colors[i]);bike.block(0,0,.575,1.438,-.132,1.11)
   if(i===0||i===3){
    bike.box(0,.941,-.584,.446,.297,.396,'#31383c')
    bike.box(0,1.08,-.584,.476,.062,.425,'#575956',metal)
    bike.box(0,.982,-.799,.374,.062,.012,'#a13738')
   }
 }
}
function edges(){
 // White delineators at the bend, black slim bollards on the name-wall side.
 for(const [u,v] of [[10.982,-20.353],[14.851,-21.006],[18.785,-21.077],[22.816,-21.44]]){
   let a=street(u,v)
   a.cyl(0,.327,0,.073,.729,'#e5e4d8',stucco)
   a.cyl(0,.58,0,.075,.147,'#a7bba5')
   a.block(0,0,.13,.13,-.131,.691)
 }
 for(let i=0;i<6;i++){
   const u=6.571+2.195*i,v=2.704+.112*i
   const a=street(u,v)
   a.cyl(0,.29,0,.044,.692,'#364348',metal)
   a.cyl(0,.497,0,.049,.065,'#c9cebf',metal,false)
   a.block(0,0,.095,.095,-.22,.633)
 }
 const lamp=street(5.418,-2.427,-.21)
 lamp.cyl(0,3.5,0,.071,7.20,'#a8aaa0')
 lamp.beam([0,7.03,0],[-.449,7.428,0],.069,zinc)
 lamp.beam([-.449,7.428,0],[-1.362,7.566,0],.056,zinc)
 lamp.ball(-1.646,7.523,0,.927,.246,.329,'#b8babc',metal,true,0,0,-.16)
 lamp.ball(-1.646,7.473,0,.824,.197,.304,'#e9e6d9',bulbs,false)
 lamps.push([lamp.f(-1.646,0)[0],lamp.y+7.46,lamp.f(-1.646,0)[1]])
 lamp.block(0,0,.174,.174,-.32,7.21)
}
export async function forecourt(q,asset){
 booth(q);edges()
 thicket(street(-11.53,.01),[[0,0,2.147,4.609,8.342,35],[.849,3.623,2.351,3.31,7.539,20],[1.921,1.942,1.687,2.47,5.246,11]])
 const hedge=street(-10.499,5.221,PI/2,-.436)
 hedgerow(hedge,9.263,1.695,1.537,['#3d5327','#435826','#445735'],true)
 thicket(street(-10.741,8.534),[[0,0,1.528,4.669,5.971,18],[1.051,-3.635,1.75,3.111,4.616,13]])
 thicket(street(-7.78,.752),[[0,0,.249,.524,6.684,3]])
 await marker(asset)
}


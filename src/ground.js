import * as T from 'three'
import {TAU,northGate,south,gym,topography,terrainZ,roadJoint,pondJoint,buildings,random,roads,trees} from './site.js'
import {pen,mesh,paint,textureGrain,groundMat,greenery} from './geometry.js'
import {paintPond} from './fish-plan.js'
import {paintGarden} from './teaching-garden-plan.js'
import {streetCenter,tentSpan,tentLength} from './shelter-plan.js'
import {turn} from './bend-plan.js'
import {drawPlaza} from './plaza.js'
import {lotWest,lotEast,rimZ,trimSlope} from './lot-plan.js'
import {paintTennis} from './tennis.js'
import {paintField} from './field.js'
const r=random(78308)
const concrete='#bfbdb6',asphalt='#6d7376',garden='#678548'
export function drawBase(g,map=false){
 function rect(x,z,w,d,c){g.fillStyle=c;g.fillRect(x-w/2,z-d/2,w,d)}
 function circle(x,z,a,c){g.beginPath();g.arc(x,z,a,0,TAU);g.fillStyle=c;g.fill()}
 function drawpath(points,w,c){
  g.lineJoin=g.lineCap='round';g.strokeStyle=c;g.lineWidth=w;g.beginPath()
  points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()
 }
 function grid(x,z,w,d,pitch,c,l=.12){
   g.fillStyle=c
   for(let i=0;i<=w/pitch+.01;i++)g.fillRect(x-w/2+i*pitch-l/2,z-d/2,l,d)
   for(let j=0;j<=d/pitch+.01;j++)g.fillRect(x-w/2,z-d/2+j*pitch-l/2,w,l)
 }
 if(!map){
  rect(0,80,720,640,'#698346')
  for(let i=0;i<32000;i++)circle(r()*720-360,r()*640-240,r()*4+.5,r()>.4?'#5370312e':'#c4d88029')
 }
 const pave=map?'#f1e9d9':concrete,road=map?'#fff9ec':asphalt,edge=map?'#a9b8a3':'#c3c0b4'
 // Paved landing, secondary loop and two paths round the six-sided shelter.
 const apron=[[-295.1,-101],[-287,-118],[-285.2,-132.5],[-292.13,-146.16],[-310.46,-150.78],[-317.76,-134.8],[-302.2,-125]]
 g.fillStyle=pave;g.beginPath();for(const [x,z] of apron)g.lineTo(x,z);g.closePath();g.fill()
 for(const pts of [
   [[-298.23,-74.15],[-302.2,-76],[-306.53,-76.93],[-310.4,-80.81],[-311.58,-85.7],[-311.3,-89.65],[-307.39,-92.19],[-303.17,-90.66],[-302.43,-87.29],[-298.23,-74.15]],
   [[-307.39,-92.19],[-305.27,-97.43],[-307,-105.65],[-306.1,-109.52],[-303.55,-112.14],[-303.95,-118.04],[-305.83,-124.27],[-306.3,-128.3]],
   [[-287.91,-127.45],[-282.8,-131.68],[-278.6,-133.56],[-268.5,-134.99],[-265.62,-136.43],[-265.09,-139.18],[-267.82,-141.74],[-271.86,-142.04],[-278.38,-141.8],[-289.43,-140.22]],
   [[-278.7,-133.6],[-281.17,-135.61],[-281.46,-138.84],[-278.38,-141.8]]
  ]){
   drawpath(pts,2.106,map?pave:'#908c7e');drawpath(pts,1.704,pave)
  }
 circle(-311.58,-85.7,3.63,pave)
 rect(-183,-50,143,162,pave)
 rect(-200,-65,102,97,road)
 rect(-195,-69,67,69,pave)
 rect(-199,-68.63,61.26,57.69,map?'#d8d6d0':'#82888d')
 grid(-199,-68.63,61.2,57.6,7.2,'#bbbcb4',.42)
 grid(-199,-68.63,61.2,57.6,.9,'#6474764d')
 rect(-214.362,-32,19.49,3.6,garden)
 rect(-175,-32,18,3.6,garden)
 rect(-199.864,-31.143,10.737,5.373,pave)
 for(let i=0;i<5;i++)rect(-195.089-2.589*i,-31.143,.097,5.188,'#e3ded0')
 rect(-232,-66,3.7,65,garden)
 rect(-148,-5,13,71,pave)
 rect(-105,-101,92,47,pave)
 rect(-205,-17,52,4.5,garden)
 rect(-117,-21,60,114,pave)
 rect(0,0,185,101,map?'#d1ced0':'#a8a398')
 rect(-73,50.1,32,4.2,garden)
 rect(-7.68,54.274,56.828,12.777,road)
 rect(0,-61,113,24,pave)
 rect(100,-5,36,76,pave)
 rect(52,85,76,74,pave)
 rect(42,138,47,39,pave)
 drawpath([[28.17,187.694],[30,188.5],[37.6,186.7],[44.6,180.9]],3.213,pave)
 drawpath([[20.47,58.064],[19.17,77.71],[17.977,79.68]],5.51,pave)
 drawpath([[14.386,73.44],[13.898,88.183],[13.712,98.213],[13.881,110.714],[16.489,116.317],[18.25,127.4],[18.786,148.892]],2.298,pave)
 rect(132,-5,6,46,road)
 rect(90,-74,88,7.4,road)
 rect(49,-83,10,26,pave)
 if(map){
   rect(-114,-20,51,107,'#62b6b9')
   g.save();g.translate(-129.8,-92.8);paintTennis(g,true);g.restore()
   rect(-72,-63,31,20,'#c3beb1')
   grid(-114,-15,48,90,18,'#effbfa',.5)
   g.save();paintField(g);g.restore()
   rect(-4.9,-61,97.48,16,'#aba795')
   for(let i=0;i<7;i++)rect(-47.5+11*i+(i>=4?18:0),-61,10.3,11,['#439667','#5aacdc','#ce6353','#eac76a','#eacc65','#dc6e62','#4a9ed3'][i])
 }
 for(const {pts,w,footway} of roads){
  if(footway)continue
  const uphill=pts===roads[1].pts
  drawpath(pts,w+2.9,edge)
  drawpath(pts,w+.6,map?'#bdbaab':'#4a5756')
  drawpath(pts,w,road)
  if(!map){
    if(uphill)g.setLineDash([1.6,2.317])
    drawpath(pts,.11,'#f1c756')
    g.setLineDash([2,.1])
    for(const s of [-1,1]){
     const stripe=pts.map(([x,z],i)=>{
      const prev=pts[i-1]||pts[0],next=pts[i+1]||pts.at(-1)
      const a=Math.atan2(next[1]-prev[1],next[0]-prev[0])
      return [x-Math.sin(a)*(w/2-.33)*s,z+Math.cos(a)*(w/2-.33)*s]
     })
     if(pts===roads[0].pts&&s===1){
       // Keep the uphill edge line off the open vehicle approach.
       drawpath(stripe.slice(0,7),.12,'#e2e4d9')
       drawpath(stripe.slice(9),.12,'#e2e4d9')
       continue
     }
     drawpath(stripe,.12,uphill?'#dfaf38':'#e2e4d9')
    }
    g.setLineDash([])
  }
 }
 circle(-57.66,110.554,6.8,pave)
 if(!map){
  for(let i=0;i<10;i++)rect(-155.49+.695*i,10.64,.394,3.574,ice)
  drawpath([[-156,13.63],[-148.86,13.63]],.157,ice)
  drawpath([[-156,7.66],[-148.86,7.66]],.157,ice)
 }
 drawpath([[-66,-66],[-72,-64],[-77,-46],[-84,-24]],5.4,pave)
 g.save();g.translate(northGate.x,northGate.z);g.rotate(northGate.a)
 rect(4,5.94,29.44,11.945,pave)
 drawpath([[-7.463,.09],[-7.575,12.61],[-4.987,15.189],[3.278,17.12],[11.134,22.385]],5.913,pave)
 drawpath([[-.476,6.73],[-.141,9.17],[1.929,11.011],[7.943,13.706],[13.978,17.218]],8.57,road)
 rect(9.12,8.161,23.42,6.378,road)
 if(map)drawpath([[-1,10.65],[.03,8.35],[.03,4.81]],8.013,road)
 rect(-8.146,-7.43,9.843,15.25,pave)
 // Only a foot trail winds between the cedars behind the stone.
 g.beginPath()
 for(const t of [[-8.48,-17.48],[-4,-18.24],[3,-19.8],[10.2,-21.58],[20.8,-22.9],[26,-23.1],[29.2,-33.1],[8.12,-43.2],[-6,-35.9]])g.lineTo(...t)
 g.closePath();g.fillStyle=map?'#92b077':'#5c813b';g.fill()
 for(const pts of [
  [[2.37,-17.52],[2.5,-20.16],[3.41,-23.317],[3.69,-25.32],[5.492,-27.9],[5.23,-30.56],[2.89,-32.63]],
  [[5.492,-27.9],[8.29,-29.21],[12.02,-28.84],[16.33,-30.37],[19.4,-30.53],[22.907,-34.05],[24.276,-37.885]],
  [[14.4,-21.3],[14.11,-23.77],[14.652,-27.133],[16.33,-30.37]]
 ]){
   drawpath(pts,1.965,'#a8a5a0');drawpath(pts,1.74,map?pave:'#cfbfaa')
 }
 g.restore()
 g.save();g.translate(south.x,south.z);g.rotate(south.a)
 rect(-3.94,.26,110.38,106.48,pave)
 rect(29,96,67,62,pave)
 rect(90,8,73,77,pave)
 rect(-72.14,23,58.3,78,pave)
 rect(-42,57,133,38,pave)
 rect(-60,31,93,58,pave)
 rect(-1,60,138,23,pave)
 rect(-2,120,66,11,road)
 drawpath([[-111,-29],[-105,34],[-97.5,75.2],[-72.1,74.61],[-41,67.53],[-28,70],[-23,94],[-25,114],[41,116],[81,87.8],[79.64,48.01],[75.2,32.3],[64.16,19.5],[64,-21],[59,-31]],7.6,road)
 drawpath([[-112,24],[-92.25,75.1],[-57,71],[-44,67]],6.8,road)
 drawpath([[-108,-4],[-76,-5],[-69,-24],[-51,-36],[-36,-36]],5.3,road)
 drawpath([[-62,58],[-50,51],[-36,46],[-26,46]],5.7,road)
 paintGarden(g,map)
 rect(-101.724,27.689,9.58,17.83,garden)
 circle(-101.74,36.123,4.813,garden)
 circle(-101.74,19.244,4.801,garden)
 drawpath([[-104.49,12],[-104.638,22],[-104.408,30.42],[-102.762,34.09],[-98.77,38.437]],2.48,pave)
 rect(-70,-29,14,9,garden)
 rect(-50.4,64.5,48,19,road)
 rect(2.36,4.85,70.672,60.271,road)
 rect(-37.14,-3,5.54,58.9,garden)
 rect(-14.2,-27.7,13.5,2.84,garden)
 rect(20,-27.7,22,2.84,garden)
 rect(-12.16,38.19,24.13,2.17,garden)
 rect(16.66,38.19,14.24,2.17,garden)
 rect(3,91,52,29,garden)
 drawpath([[-23,69],[-13,75],[-8,84],[11,84],[22,97],[32,98]],3.4,'#d6c6ad')
 drawpath([[-20,100],[-9,91],[14,78],[22,69]],2.76,pave)
 rect(0,86.54,17.4,11.2,pave)
 if(map)rect(0,86.54,16.2,9.82,'#549590')
 if(map)rect(11.9,86.5,5.18,9.57,'#eee5d3')
 drawpath([[6,86],[18,86],[23,92]],3.6,pave)
 drawpath([[-21,86],[-12,86],[-10,92],[-9,96],[5,96],[18,92]],2.3,pave)
 drawpath([[-49,65],[-35,83],[-34,99],[-30.4,147]],9,road)
 drawpath([[-45,55],[-38,53],[-25,49]],4.36,road)
 drawpath([[30,45],[34,40],[42,35],[65,35],[78,33]],7.36,road)
 drawPlaza(g,map)
 rect(56.19,34.32,42.7,14.54,road)
 rect(66.36,19.89,28.4,25,road)
 rect(87.93,14.04,16.27,21.632,garden)
 rect(82.38,38.4,7.03,6.53,garden)
 rect(94.256,26.707,27.27,4.305,pave)
 rect(113.65,33.72,24.2,8.976,garden)
 rect(112.2,13,10.9,38.377,garden)
 rect(107.7,7.077,2.8,6.514,pave)
 // Leave the aisle at the foot of the refectory stair clear of the lawn.
 rect(49.81,84.42,56.36,8.938,pave)
 rect(49.38,90.271,55.01,2.819,garden)
 rect(27.64,77.532,5.802,12.173,pave)
 rect(63.404,-7.502,7.755,31.767,road)
 rect(...streetCenter,tentSpan,tentLength,map?'#57829e':'#a8a6a0')

 if(!map){
 drawpath([[-46,67],[-35,83],[-34,99],[-30.4,147]],.16,'#fbd164')
 for(let j=0;j<2;j++)for(let i=0;i<8;i++)rect(-37.5+i,92+j*33,.5,3,ice)
 }
 g.restore()
 g.save();g.translate(turn.x,turn.z);g.rotate(turn.a)
 rect(22.611,13.536,43.988,18.304,pave)
 rect(17.507,8.415,33.341,3.611,garden)
 rect(40.566,7.125,9.243,1.519,garden)
 drawpath([[46.636,6.58],[49.042,23.574],[46.931,32.527]],4.28,pave)
 g.restore()
 g.save();g.translate(gym.x,gym.z);g.rotate(gym.a)
 g.beginPath()
 for(const [x,z] of [[23.1,-23.16],[45.97,-23.32],[62.94,-24.41],[67.84,-12.916],[64.62,5.087],[49.534,36.792],[34.127,45.691],[30.1,43.28],[26.6,41.3],[23.22,34.68]])g.lineTo(x,z)
 g.closePath();g.fillStyle=map?'#9da87e':'#516c38';g.fill()
 rect(21.11,1.8,4.548,70.8,pave)
 drawpath([[20.7,35.81],[20.6,42],[21.3,48],[18.13,52.75],[12,54.7]],3.84,pave)
 rect(-.302,61.216,39.122,29.286,pave)
 g.save();g.beginPath();g.rect(-23.96,47.611,47.446,27.85);g.clip()
 const tone=map?'#e9e0d0':'#b7aba1'
 rect(-2.176,61.33,44.04,27.566,tone)
 if(!map){
  grid(2.19,61.6,42.4,27.92,1.235,'#847973',.027)
  grid(2.19,61.6,42.4,27.92,2.47,'#926f5d',.126)
 }
 g.restore()
 rect(-21.187,32.442,4.632,30.053,garden)
 rect(-22.917,78.533,6.62,42.94,garden)
 rect(16.003,55.24,9.62,14.957,pave)
 rect(22.672,43.34,7.59,11.278,pave)
 circle(1.25,66.918,8.819,pave)
 rect(-8.942,59.942,7.61,3.87,garden)
 rect(8.942,59.942,7.61,3.87,garden)
 drawpath([[-16.786,76.006],[-8,72.489],[.93,67.58]],4.23,pave)
 if(map){
   circle(1.25,66.918,3.27,'#958b7e')
   circle(22.797,42.21,1.08,'#958b7e')
 }
 g.restore()
 // The path passes through the one gate without a kerb or any treads.
 // Join the grey tiles of the side walk to the light garden paving.
 // The elevated walk terminates at the western gym stair, behind the rock.
 const approach=map?pave:'#bcb3a6'
 drawpath([[16.729,149.606],[20.3,149.69],[24.455,149.695],[26.037,150.08],[26.837,151.601],[26.13,156.577],[29.781,158.03]],3.681,approach)
 if(!map){
   g.save()
   g.beginPath();g.rect(17.751,147.886,8.671,3.643);g.clip()
   grid(21.773,149.695,10.028,4.928,1.235,'#847973',.027)
   g.restore()
 }
 paintPond(g,map)
 drawpath([[-196.48,20.06],[-195.88,17.11],[-201.623,9.32],[-204.141,3.016],[-203.939,-14.004],[-204.323,-24.896],[-211.183,-31.095]],6.172,map?pave:'#bcbab3')
 if(map){
   g.beginPath();g.moveTo(lotWest,33.5)
   g.lineTo(lotEast,33.5)
   for(let x=lotEast;x>=lotWest;x-=2)g.lineTo(x,rimZ(x))
   g.closePath();g.fillStyle='#afb6b6';g.fill()
   return
 }
 // Bake soft, local contact shadows into the same layer as the paving.
 for(const {f,w,d} of buildings){
  g.save();g.translate(f.x,f.z);g.rotate(f.a)
  for(let j=1;j<=10;j++)rect(0,0,w+j*.87,d+j*.87,'#201e1b0b')
  g.restore()
 }
 for(let [x,z,h] of trees){
  if(h<3)continue
  let k=h*.43,shade=g.createRadialGradient(x,z,0,x,z,k)
  shade.addColorStop(0,'#13200d91');shade.addColorStop(.44,'#10190c44');shade.addColorStop(1,'#18230b00')
  rect(x,z,k*2,k*2,shade)
 }
}
const ice='#e9e8de'
export async function terrain(yieldFrame){
 const res=innerWidth<780?4:5
 const tex=paint(720*res,640*res,g=>{
  g.save();g.scale(res,res);g.translate(360,240)
  drawBase(g);g.restore()
 })
 await yieldFrame()
 // Compute the independent mesh while the browser rasterizes the map.
 const geo=terrainGeometry()
 await yieldFrame()
 const a=tex.image
 textureGrain(a.getContext('2d'),a.width,a.height,15)
 const m=groundMat(tex);m.userData.paving=true
 mesh(geo,m,false,true).name='主地形'
 pen.box(0,-88.6,80,5000,4,5000,'#48694c',greenery,false)
}
function terrainGeometry(){
 // Keep full precision until the parking apron is cut. Only the
 // small seams need growing index lists. Trim the final buffer once.
 const cols=360,rows=terrainZ.length-1,total=(cols+1)*(rows+1)
 const pos=new Array(total*3),uv=new Array(total*2)
 const grid=new Uint32Array(rows*cols*6)
 let offset=0
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
  const x=2*j-360,z=terrainZ[i],k=i*(cols+1)+j
  const y=Math.abs(x)<=90&&z>=-52&&z<=48?0:topography(x,z)
  pos[3*k]=x;pos[3*k+1]=y;pos[3*k+2]=z
  uv[2*k]=j/cols;uv[2*k+1]=1-(z+240)/640
  if(i>=rows||j>=cols||x>=-90&&x<90&&z>=-52&&z<48)continue
  if(x>=lotWest&&x<lotEast&&z>=32&&z<52)continue
  if(x===16&&z>=136&&z<=146)continue
  grid[offset++]=k;grid[offset++]=k+cols+1;grid[offset++]=k+1
  grid[offset++]=k+1;grid[offset++]=k+cols+1;grid[offset++]=k+cols+2
 }
 const idx=[]
 // Stitch the garden breakline into the *same* terrain mesh. Split
 // the top and bottom boundary triangles as fans to avoid T junctions.
 let split=-1
 for(let i=terrainZ.indexOf(136);i<=terrainZ.indexOf(146);i++){
   const z=terrainZ[i],next=terrainZ[i+1]
   const a=i*(cols+1)+188,b=a+1,c=a+cols+1,d=c+1
   if(z===146){
     idx.push(a,c,split,split,c,split+1,split+1,c,b,b,c,d)
     break
   }
   const mid=pos.length/3
   for(const x of [roadJoint,pondJoint]){
     pos.push(x,topography(x,next),next)
     uv.push((x+360)/720,1-(next+240)/640)
   }
   if(split<0)idx.push(a,c,b,b,c,mid,b,mid,mid+1,b,mid+1,d)
   else {
     const top=[a,split,split+1,b],low=[c,mid,mid+1,d]
     for(let col=0;col<3;col++)idx.push(top[col],low[col],top[col+1],top[col+1],low[col],low[col+1])
   }
   split=mid
 }
 // Cut only after emitting the complete grid so original vertex IDs stay stable.
 for(let z=32;z<52;z+=2){
  const row=terrainZ.indexOf(z)
  for(let x=lotWest;x<lotEast;x+=2){
   const k=row*(cols+1)+(x+360)/2
   trimSlope(idx,pos,uv,k,k+cols+1,k+1)
   trimSlope(idx,pos,uv,k+1,k+cols+1,k+cols+2)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 // The omitted centre of the grid leaves room for both seams.
 grid.set(idx,offset)
 geo.setIndex(new T.BufferAttribute(grid.slice(0,offset+idx.length),1))
 geo.computeVertexNormals()
 return geo
}
import {buildCity,border} from './city.js'
export function hills(){
 buildCity()
 border()
}

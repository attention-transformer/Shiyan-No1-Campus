// The grey plaza, rose paving grid and pair of stair runs are visible
// from both sides of the bend (D63, M2614, M2793, M3253, M3374, M944).
import * as T from 'three'
import {PI,TAU,random,H,ground,platform,ridge} from './site.js'
import {paint,mat,mesh,stone,metal,greenery,tune,groundMat,textureGrain,uniforms} from './geometry.js'
import bars from '../assets/exerciseRail.glb'
import outlet from '../assets/jetCrown.glb'
const r=random(472108)
export const raise=.378
const riser=raise/3,tread=.354
// Outside edge of the uppermost step. The rounded edge of the planter
// is independent of the tangents so all stair treads remain full width.
export const front=[[-14.66,17.19],[-10.392,16.844],[-4.911,15.516],[-3.564,14.029],[-1.92,12.687],[-.134,11.507],[1.249,10.727],[11.183,5.645],[16.905,4.54],[18.195,3.219]]
const maxX=front.at(-1)[0],minX=front[0][0]
const back=[[-14.66,5.39],[-12.011,3.741],[-5.85,-.035],[.64,-2.464],[11.31,-6.45],[17.817,-5.739],[maxX,-2.847]]
function span(path,u){
 for(let j=1;j<path.length;j++){
  let [a,b]=path[j-1],[c,d]=path[j]
  if(u<=c)return b+(u-a)*(d-b)/(c-a)
 }
 return path.at(-1)[1]
}
function cut(u,off){
 for(let j=1;j<front.length;j++){
  const [x,z]=front[j-1],[a,b]=front[j]
  if(u<=a)return z+(b-z)*(u-x)/(a-x)+off
 }
 return front.at(-1)[1]+off
}
function tiles(){
 const tex=paint(1024,1024,(g,w,h)=>{
  const c=w/4
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){
    const m=Math.floor(r()*19)
    g.fillStyle='rgb('+(182+m)+','+(181+m)+','+(180+m)+')'
    g.fillRect(x*c,y*c,c,c)
  }
  const band=(v,a)=>{
   for(let i=0;i<4;i++){
    g.save()
    g.translate(v,i*c);g.fillStyle=i%2?'#ac8874':'#ae8c7e'
    g.fillRect(-46,0,92,c)
    g.fillStyle='#c6a898';g.fillRect(-48,0,3,c)
    g.fillStyle='#8f776c';g.fillRect(46,0,3,c);g.restore()
   }
  }
  for(let n=0;n<2;n++){
   g.save()
   if(n){g.translate(w,0);g.rotate(PI/2)}
   band(c*2)
   for(let i=0;i<4;i++){
    g.fillStyle='#646360';g.fillRect(i*c,0,3,w)
    g.fillStyle='#e1dedb';g.fillRect(i*c+3,0,2,w)
   }
   g.restore()
  }
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   if(i!==2&&j!==2)continue
   g.save();g.translate(i*c,j*c);g.rotate(PI/4)
   g.fillStyle=i===j?'#665f59':'#837773';g.fillRect(-29,-29,58,58);g.restore()
  }
  textureGrain(g,w,h,48)
 })
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 return groundMat(tex,.62)
}
function finish(color,speckle=72,contrast=5){
 const tex=paint(256,256,(g,w,h)=>{
  g.fillStyle=color;g.fillRect(0,0,w,h)
  for(let i=0;i<3956;i++){
   const w1=1+r()*2
   g.fillStyle=r()<.4?'#39262540':'#fff0ee39'
   g.fillRect(r()*w,r()*h,w1,w1)
  }
  textureGrain(g,w,h,speckle)
 })
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.repeat.set(contrast,1.27)
 return tune(mat(0xffffff,{map:tex,roughness:.54}),'ground')
}
function sheet(q,points,y,material,name){
 const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
 const g=new T.ShapeGeometry(shape)
 const uv=g.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setXY(j,(uv.getX(j)+.517)/2.364,(uv.getY(j)-.591)/2.364)
 g.rotateX(-PI/2)
 const o=mesh(g,material,false,true);o.name=name
 o.position.set(q.f.x,q.y+y,q.f.z);o.rotation.y=-q.f.a
}
function apron(q){
 const boundary=[...back,...front.slice().reverse()]
 sheet(q,boundary,raise,tiles(),'高三部 · 拼花广场')
 const center=(minX+maxX)/2
 // platform() supplies coordinates relative to the centre of the support.
 // Recover both axes before looking up the tread at the actual foot.
 const centerZ=5.45
 platform(q.f,center,centerZ,maxX-minX,24.8,(x,z)=>{
  const u=x+center,v=z+centerZ
  if(v<span(back,u))return ground(...q.f(u,v))
  const distance=v-cut(u,0)
  if(distance<0)return H+raise
  if(distance<tread*2)return H+raise-riser*(1+Math.floor(distance/tread))
  return ground(...q.f(u,v))
 },'fishPaving')
 const grey=finish('#bbb7ae',81,1.6)
 const side='#9a938a',lip='#d2c9c1'
 const skirt=(a,b,hard)=>{
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)
  const p=q.at((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(dz,dx))
  p.box(0,.133,0,length+.015,.487,.086,'#979085',stone)
  if(hard)p.block(0,0,length,.054,0,raise+.2)
 }
 for(let i=1;i<back.length;i++)skirt(back[i-1],back[i],true)
 skirt(front[0],back[0],true);skirt(back.at(-1),front.at(-1),true)
 for(let i=1;i<front.length;i++){
  const [x,z]=front[i-1],[a,b]=front[i]
  const theta=Math.atan2(b-z,a-x),L=Math.hypot(a-x,b-z)
  for(let j=0;j<3;j++){
   const y=raise-j*riser
   const p=q.at((x+a)*.5,(z+b)*.5+j*tread,theta)
   const n=Math.ceil(L/.72)
   for(let k=0;k<n;k++){
    const u=L*((k+.5)/n-.5),w=L/n-.006
    p.box(u,y-riser*.589,-.029,w,riser*.859,.061,'#e6dfd9',grey)
    p.box(u,y-.021,-.029,w,.041,.096,'#eee8e4',grey)
    p.box(u,y-.043,.003,w,.007,.009,'#675952',stone,false)
   }
   if(j<2){
    const h=y-riser
    sheet(q,[[x,z+j*tread],[a,b+j*tread],[a,b+(j+1)*tread],[x,z+(j+1)*tread]],h-.002,grey,'鱼池花阶')
    const pp=q.at((x+a)*.5,(z+b)*.5+j*tread+.15,theta)
    for(let k=1;k<n;k++)pp.box(L*(k/n-.5),h-.001,0,.006,.004,.286,'#847b70',stone,false)
   }
  }
 }
 // Side returns and the little drain in the paving to the left of the main steps.
 for(const [u,v] of [front[0],front.at(-1)])for(let i=0;i<2;i++){
  const h=raise-(i+1)*riser
  q.box(u,h/2,v+(i+.5)*tread,.064,h,tread,side)
 }
 for(let [x,z] of [[3.69,5.827],[-9.217,11.48]]){
  q.cyl(x,raise+.002,z,.287,.006,'#6f726e',metal,false)
  q.cyl(x,raise+.006,z,.264,.005,'#93928c',stone,false)
  for(let j=-3;j<4;j++)q.box(x,raise+.009,z+j*.054,.29-.017*Math.abs(j),.002,.017,'#484844',metal,false)
 }
}
function bloomCluster(){
 const pos=[],col=[],idx=[]
 for(let j=0;j<15;j++){
  const az=r()*TAU,h=.11+.67*r(),d=Math.sqrt(1-h*h)*.466
  const x=d*Math.sin(az),z=d*Math.cos(az),y=h*.497
  const tint=new T.Color(['#fb7896','#eda7ca','#e43256','#e195af','#e2355a'][j%5])
  for(let l=0;l<5;l++){
   const a=az+TAU*l/5,w=.026+.074*r(),t=.085+r()*.061,offset=pos.length/3
   const sa=Math.sin(a),ca=Math.cos(a)
   for(let [u,v,k] of [[0,0,0],[w*.608,t*.49,.026],[w*.44,t,.071],[-w*.506,t,.081],[-w*.62,t*.49,.024]]){
    pos.push(x+sa*v+ca*u,y+k,z+ca*v-sa*u)
    col.push(...tint.clone().multiplyScalar(.53+k*8).toArray())
   }
   for(const n of [0,1,2,0,2,3,0,3,4])idx.push(offset+n)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geo.setIndex(idx);geo.computeVertexNormals();return geo
}
let seasonFlower
export function flowersFor(season){
 if(seasonFlower)seasonFlower.visible=season==='spring'||season==='summer'
}
function flowerbeds(q){
 const leafGeo=new T.BufferGeometry(),p=[],norm=[],tint=[],idx=[]
 for(let j=0;j<1586;j++){
   const t=(j+.47)/1586*1.82-.86,theta=j*2.39996
   const b=Math.sqrt(1-t*t),sn=Math.sin(theta),cs=Math.cos(theta)
   const k=j*4,w=.019+.021*r(),a=.041+.023*r()
   const depth=.476+.074*r(),light=.521+r()*1.289
   const roll=r()*TAU
   for(let [i,h,d] of [[0,-a,.008],[w,-.005,-.01],[0,a,.02],[-w,.003,-.01]]){
     const dx=i*Math.cos(roll)-h*Math.sin(roll),dy=i*Math.sin(roll)+h*Math.cos(roll)
     const dir=b*(depth+d)-t*dy
     p.push(dir*sn+dx*cs,t*(depth+d)+dy*b,dir*cs-dx*sn)
     norm.push(b*sn+dx*11,t+.12+dy*6.72,b*cs+dy*11)
     const tone=light*(.952+5.98*h)
     tint.push(tone,tone,tone*.864)
   }
   idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 leafGeo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 leafGeo.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
 leafGeo.setAttribute('color',new T.Float32BufferAttribute(tint,3));leafGeo.setIndex(idx)
 const leaves=tune(mat('#ffffff',{vertexColors:true,roughness:.889,side:T.DoubleSide}),'ground')
 const hedge=new T.SphereGeometry(.5,21,12)
 const reddish=finish('#b57c67',102,2.34),top=finish('#c49b89',77,1)
 const clusters=bloomCluster()
 seasonFlower=mat('#ffffff',{side:T.DoubleSide,vertexColors:true})
 // Three clipped shrubs rise above the low row of azaleas.
 const trims=['#6c982d','#4f7028','#6e8a24','#3b601e','#536f23']
 for(const [first,last,center] of [[0,1,false],[2,6,true],[7,9,false]]){
  function row(j,off){return [front[j][0],front[j][1]+off]}
  const outline=[]
  for(let i=first;i<=last;i++)outline.push(row(i,-.661))
  for(let i=last;i>=first;i--)outline.push(row(i,1.01))
  sheet(q,outline,.725,mat('#443127'),'杜鹃花坛 · 盆土')
  function curb(a,b,caps=true){
   const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.86)
   const p=q.at((a[0]+b[0])*.5,(a[1]+b[1])*.5,Math.atan2(b[1]-a[1],b[0]-a[0]))
   p.box(0,.369,0,L+.013,.777,.139,'#6a4336')
   p.block(0,0,L+.082,.188,-.2,.828)
   for(let i=0;i<n;i++){
    const x=L*((i+.5)/n-.5)
    p.box(x,.381,0,L/n-.006,.797,.168,'#f5efed',reddish)
    p.box(x,.79,0,L/n-.004,.047,.246,'#f5efed',top)
    p.box(x,.765,0,L/n-.004,.009,.185,'#624640',stone,false)
   }
  }
  for(let i=first;i<last;i++){
   curb(row(i,1.01),row(i+1,1.01));curb(row(i,-.661),row(i+1,-.661))
   const x0=front[i][0],x1=front[i+1][0]
   const n=Math.ceil((x1-x0)/.325)
   for(let k=0;k<n;k++){
    const u=x0+(x1-x0)*(k+.5)/n,v=cut(u,0)
    q.block(u,v+.196,(x1-x0)/n+.054,1.64,0,.797)
    for(let z of [-.264,.18,.646]){
     const h=.229+r()*.106
     q.ball(u,.795+h*.226,v+z,.539+r()*.12,h,.515,trims[k%5],greenery,false)
     if(r()<.409)q.put(clusters,u,.922+h*.272,v+z,.346,h,.383,'#f7e5d9',seasonFlower,false,r()*PI)
    }
   }
  }
  for(let k of [first,last])curb(row(k,-.704),row(k,1.041))
  const centers=center?[-4.057,-2.247,.297]:first===0?[-13.428,-11.56]:[12.253,14.498,16.913]
  centers.forEach((u,i)=>{
    const v=cut(u,0)+.178,b=!!(i%2)
    const colors=b?['#652839','#6c3146','#4f2136']:['#64872a','#6e9e31','#93ab36']
    const a=center?.597:.73
    q.cyl(u,1.023,v,.042,.61,'#684c33',metal,false)
    q.put(hedge,u,1.235,v,a*1.746,.797,a*1.747,b?'#42172b':'#405421',greenery,true)
    q.put(leafGeo,u,1.24,v,a*1.982,.927,a*1.975,colors[0],leaves,false,r()*TAU)
  })
 }
}
async function fixtures(q,asset){
 const shine=mat('#6e7b7a',{metalness:.66,roughness:.29})
 const tube=mat('#7f9285',{metalness:.49,roughness:.376})
 const exercise=q.at(15.979,-2.041,-.387,raise)
 const files=[]
 for(let v of [-.515,.474]){
   const p=exercise.at(.25,v)
   files.push(asset(bars,p,tube))
   for(let s of [-1,1]){
    p.cyl(1.17*s,.876,0,.055,1.768,'#af6743')
    p.cyl(1.17*s,1.733,0,.059,.041,'#cdb68b')
    p.cyl(1.17*s,.056,0,.093,.137,'#8d8377')
    p.block(1.17*s,0,.115,.115,-.04,1.988)
   }
 }
 const ladder=q.at(14.361,-4.981,-.472,raise)
 for(const s of [-1,1]){
  ladder.cyl(s*.571,1.055,0,.062,2.117,'#b77845')
  ladder.cyl(s*.571,2.103,0,.064,.093,'#e4d5af')
 }
 for(let j=0;j<7;j++)ladder.beam([-.58,.246+.301*j,0],[.58,.246+.301*j,0],.029,'#758b76')
 ladder.block(0,0,1.18,.127,-.2,2.119)
 for(const [u,v] of [[-8.48,5.22],[-2.316,-1.914],[7.674,-6.98]]){
   const p=q.at(u,v,0,raise+.206)
   p.cyl(0,.013,0,.041,.282,'#eeece8')
   p.cyl(0,.116,0,.063,.075,'#e2e6e4')
   p.box(.046,.085,0,.071,.052,.033,'#c1b899')
   files.push(asset(outlet,p.at(0,0,0,.149),shine))
 }
 await Promise.all(files)
}
export async function poolTerrace(q,asset){
 apron(q);flowerbeds(q);await fixtures(q,asset)
}

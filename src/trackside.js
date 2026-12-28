import * as T from 'three'
import {PI,base,ground,block,mix,lamps,random,TAU,smooth} from './site.js'
import {pen,mesh,mat,metal,bulbs,stone,stucco,tune,greenery} from './geometry.js'
import {atGrade,skin} from './ascent.js'
import {board} from './bulletins.js'
import {hang} from './groundcover.js'
import {lawn} from './groundcover.js'
import {fence} from './field.js'

const rail='#252e34',rim='#40494b',light='#989d9c',brass='#ae8345'
const r=random(282602)
export function swanNeck(p,height=6.479){
 const grey='#9a9f9e'
 p.cyl(0,height*.5-.291,0,.055,height+.732,grey,metal)
 p.cyl(0,.277,0,.098,1.23,'#81867c',metal)
 let prev=[0,height,0]
 for(let j=1;j<=6;j++){
  const t=j*1.32/6,u=[0,height+.499*Math.sin(t),.499*(1-Math.cos(t))]
  p.beam(prev,u,.056,grey);prev=u
 }
 p.beam(prev,[0,height+.804,1.573],.052,grey)
 p.ball(0,height+.859,1.849,.344,.155,.931,'#c3c7c5',metal,true,0,-.229)
 p.ball(0,height+.821,1.864,.237,.127,.76,'#fbf5db',bulbs,false,0,-.229)
 const [x,z]=p.f(0,1.786);lamps.push([x,p.y+height+.82,z])
 p.block(0,0,.193,.193,-.34,height+.64)
}
// 5020653 80.50 s puts the bay on the track side. The wall curls around
// the white hatching. Its final section shares the exact end of the hill.
function arcWall(m,hedgerow){
 const tail=atGrade(25.2,4.685)
 const knots=[[-90.153,60.862],[-84.61,60.845],[-75.468,60.85],[-65.921,60.957],[-58.816,60.886],[-48.35,60.833],[-36.224,60.724],[-25.021,60.651],[-16.553,60.599],[-10.02,60.993],[-5.459,62.077],[-1.722,64.165],[1.201,67.181],[3.051,70.726],[4.022,73.811],tail.slice(0,2)]
 const face=[],walk=[],cap=[],top=[],side=[]
 let count=0
 const topcoat=tune(mat('#934c37',{roughness:.759,side:T.DoubleSide}),'ground')
 const tile=tune(mat('#b4b1a9',{side:T.DoubleSide}),'ground')
 const pale=mat('#b3ac9c',{side:T.DoubleSide})
 const at=(x,z)=>ground(x,z)
 const ds=[0]
 for(let j=1;j<knots.length;j++)ds.push(ds[j-1]+Math.hypot(knots[j][0]-knots[j-1][0],knots[j][1]-knots[j-1][1]))
 function sample(u){
   let i=1;while(i+1<ds.length&&ds[i]<u)i++
   const f=(u-ds[i-1])/(ds[i]-ds[i-1]),[x,z]=knots[i-1],[a,b]=knots[i]
   const p=mix(x,a,f),q=mix(z,b,f)
   const rot=Math.atan2(b-z,a-x)
   return [p,q,rot,at(p,q)]
 }
 function wallTop(x,z,y){
   return y+2.409+.072*Math.sin(.169*x)+.358*smooth(52,79,z)+.68*smooth(-77,-90,x)
 }
 for(let j=1;j<knots.length;j++){
  const a=ds[j-1],b=ds[j],n=Math.ceil((b-a)/1.257)
  for(let k=j===1?0:1;k<=n;k++){
   const t=mix(a,b,k/n),[x,z,theta,y]=sample(t),H=wallTop(x,z,y)
   const [, ,theta2]=sample(Math.min(ds.at(-1),t+.0001))
   const ang=(theta+theta2)*.5
   const node=(off,dy)=>[x+Math.sin(ang)*off,dy,z-Math.cos(ang)*off]
   const low=y-.574
   face.push([node(0,H),node(0,low),t*.241,H*.271,low*.271])
   side.push([node(-.55,low),node(-.55,H+.134),t,0,1])
   top.push([node(.023,H+.156),node(.023,H-.023),t*.489,0,1])
   cap.push([node(.033,H+.156),node(-.561,H+.156),t*.19,0,1])
   const curb=node(.958,0)
   curb[1]=ground(curb[0],curb[2])+.035
   walk.push([node(.011,y+.051),curb,t*.377,0,1])
   if(k===0)continue
   const d=(b-a)/n,mid=t-.5*d,[X,Z,A,Y]=sample(mid),P=pen.at(X,Z,A,Y)
   const h=wallTop(X,Z,Y)-Y
   P.block(0,.161,d+.108,.587,-.66,h+.352)
   P.box(0,.427*h,.281,d+.079,h+.231,.451,'#9d9b8b',stucco)
   if(k%2||n===1){
    const len=n===1?d:d*2.08
    const q=P.at(0,.195,PI,h+.071)
    hedgerow(q,len+.126,1.432,.91+.39*r(),['#77a73c','#578b39','#618933'],false)
    for(let l=0;l<4;l++){
     const width=.877+.787*r(),drop=.693+.571*r()+.192*Math.sin(t*1.367)
     hang(q,(r()-.5)*len,.568,.552,width,drop,'#9aca43',r()*.46-.214)
    }
   }
   const slope=Math.atan2(y-sample(t-d)[3],d)
   P.box(0,.042,-.456,.013,.011,.933,'#756f66',stone,false,0,0,slope)
   for(let s of [-.741,-.26])P.cyl(0,.053,s,.017,.011,'#393938',metal,false)
  }
 }
 skin(face,m,'运动场弯道 · 毛石墙')
 skin(side,pale,'运动场弯道 · 墙背')
 skin(cap,pale,'运动场弯道 · 压顶')
 skin(top,topcoat,'运动场弯道 · 红褐色饰带')
 skin(walk,tile,'运动场弯道 · 边沟')
 for(let t=3.955;t<ds.at(-1)-1;t+=4.197){
   const [x,z,a,y]=sample(t)
   if(x> -7.602&&z<70.694)continue
   board(pen.at(x,z,a+PI,y+1.232).at(0,.106),count++)
 }
 for(let t=9.94;t<ds.at(-1);t+=23.982){
   const [x,z,a,y]=sample(t)
   swanNeck(pen.at(x,z,a+PI,y+.771).at(0,-.724))
 }
}
function blackFence(hedgerow){
 const torus=new T.TorusGeometry(.047,.008,5,13)
 for(const [start,end,kind] of [[-88.07,-79.477,2],[-75.486,-32.912,2],[-32.912,-29.2,1],[-25.698,-23.553,1]]){
  const n=Math.ceil((end-start)/1.824),step=(end-start)/n
  const along=x=>51.449+1.185*smooth(-27,-60,x)-.317*smooth(-78,-89,x)
  const pos=x=>[x,ground(x,along(x)),along(x)]
  for(let j=0;j<n;j++){
   const [x,y,z]=pos(start+j*step),[X,Y,Z]=pos(start+(j+1)*step)
   const D=Math.hypot(X-x,Z-z),theta=Math.atan2(Z-z,X-x),A=Math.atan2(Y-y,D),L=Math.hypot(D,Y-y)
   const p=pen.at(.5*(x+X),.5*(z+Z),theta,.5*(y+Y))
   const h=kind===2?.829:.51
   p.box(0,.034,0,L+.017,.18,.212,'#acaca6',stone,true,0,0,A)
   p.block(0,0,D+.089,.167,-.352,h+.094)
   for(let k=0;k<(j===n-1?2:1);k++){
    const a=k===0?-D*.5:D*.5,b=(k-.5)*(Y-y)
    p.box(a,b+h*.539,0,.083,h,.082,rail,metal)
    p.box(a,b+h+.012,0,.099,.043,.101,rim,metal,false)
    p.ball(a,b+h+.086,0,.109,.12,.108,rail,metal,false)
   }
   const beam=(v,t,c)=>p.box(0,v,0,L+.022,t,t,c,metal,false,0,0,A)
   beam(h-.114,.068,rail)
   if(kind===2){
    beam(.199,.043,rail)
    const sec=Math.round(D/.143)
    for(let i=1;i<sec;i++){
     const u=i/sec-.5
     p.box(u*D,.452+u*(Y-y),0,.021,.505,.023,rail,metal,false)
     if(i%2)p.put(torus,u*D,.494+u*(Y-y),.011,1,1.201,1,brass,metal,false)
    }
   }
   if(x> -60.641){
    p.box(0,-.04,-.603,D+.048,.209,.998,'#5e6d36',stone,false,0,0,A)
    hedgerow(p.at(0,-.659,0,.012),D,.71,.29,['#91a945','#869248','#849e27'],false)
   }
  }
 }
 // The post-renovation mesh where the oval turns. Keep the entrances open.
 fence(pen.at(-48.79,47.608),18.764,2.526)
 const s=pen.at(-27.542,51.268)
 s.box(0,.064,0,3.849,.164,.208,'#b9b5a3',stone)
 s.block(0,0,3.843,.18,-.28,.207)
}
// Rubber modules and fasteners rise a few centimetres. Walkers do not
// bob with every black/yellow strip across the road.
function bump(x,y,z,theta,phi,width){
 const n=Math.floor(width/.441)
 const p=pen.at(x,z,theta,y)
 for(let j=0;j<n;j++){
  const v=(j+.5-n*.5)*.441,color=j%2?'#d2a84b':'#33383a'
  p.box(v,.016,0,.436,.051,.146,color,stone,false,0,phi)
  for(let side of [-1,1]){
    p.box(v,.018,side*.097,.435,.024,.092,color,stone,false,0,-side*.208+phi)
    p.cyl(v,.044,side*.028,.014,.008,'#71695a',metal,false)
  }
 }
}
export function trackside(m,hedgerow){
 arcWall(m,hedgerow)
 blackFence(hedgerow)
 const [x,z]=atGrade(141)
 bump(x,ground(x,z),z,-.216,.047,6.715)
 bump(-43.581,ground(-43.581,55.33),55.33,PI*.5,-.058,5.841)
}

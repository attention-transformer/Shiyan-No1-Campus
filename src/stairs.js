import {clamp,PI,H,platform} from './site.js'
import {pen,metal,stucco,glass,lit} from './geometry.js'
const cream='#f4eadd',rail='#a2a7a4',step='#c8c4b8'
export function balustrade(q,width,height=1.04,tint=rail){
 let count=Math.max(2,Math.ceil(width/1.55))
 for(let i=0;i<=count;i++)q.cyl((i/count-.5)*width,height/2,0,.034,height,tint,metal,false)
 for(let h of [.11,.45,.71,1])q.box(0,height*h,0,width,h===1?.065:.032,.049,h===1&&tint===rail?'#b9bdc1':tint,metal,false)
 q.block(0,0,width,.087,-.17,height)
}
export function landing(q,w,d,base=-1,c=cream){
 const height=q.y-base
 if(!(height>0))throw new RangeError('平台基底须低于平台顶面，两者均取绝对高程')
 q.box(0,-height/2,0,w,height,d,c)
 q.block(0,0,w,d,-height,-.08,'plinth')
 platform(q.f,0,0,w+.001,d+.001,q.y,'landing')
}
export function flight(q,w,h,n,d,guards=[-1,1],fill=true,tint=rail){
 const t=h/n,b=d/n
 for(let i=0;i<n;i++){
   const y=t*(i+1),z=-b*(i+.5),rise=fill?y:t+.22
   q.box(0,y-rise*.5,z,w,rise,b,step)
   q.box(0,y-.024,z+b*.5-.035,w+.004,.047,.091,'#ece6db',stucco,false)
 }
 if(!fill){
  const theta=Math.atan2(h,d)
  q.box(0,h/2-.24,-d*.5,w,.3,Math.hypot(h,d),cream,stucco,true,0,theta)
 }
 platform(q.f,0,-d/2,w+.002,d+.002,(u,v)=>q.y+t*clamp(Math.ceil((d/2-v)/b),0,n),'stairs')
 for(const side of guards){
  const x=side*(w/2-.06)
  for(let k=0;k<=n;k+=2){
   let y=h*k/n
   q.cyl(x,y+.53,-d*k/n,.027,1.12,tint,metal,false)
  }
  for(let y of [.18,.61,.815,1.06])q.beam([x,y,0],[x,h+y,-d],y===1.06?.042:.018,tint,metal,false,false)
  q.block(x,-d*.5,.07,d,-.4,h+1.12)
 }
}
export function linkSteps(){
 // Three runs, with landings kept as separate collision surfaces.
 const x=-68.7
 const low=pen.at(x,-47.8)
 flight(low,3.48,3.24,18,6.48)
 landing(pen.at(-74.9675,-56.49,0,3.24),25.365,4.42)
 for(let i=0;i<6;i++){
  if(Math.abs(-85+3.2*i-x)<2.6)continue
  let q=pen.at(-85+3.2*i,-54.24)
  q.box(0,1.58,.02,2.38,1.65,.13,'#213343',glass,false)
  for(let j=-1;j<=1;j++)q.box(.6*j,1.61,.094,.079,1.68,.047,cream)
 }
 balustrade(pen.at(-79.13,-54.3,0,3.24),16.47)
 landing(pen.at(-84.3,-60.16,0,3.24),6.7,2.92)
 flight(pen.at(-80.95,-60.16,PI/2,3.24),2.92,3.58,20,8.4)
 landing(pen.at(-67.708,-61.72,0,6.82),9.684,6.04,6.38)
 balustrade(pen.at(-67.708,-58.76,0,6.82),9.684)
 balustrade(pen.at(-62.92,-61.7,PI/2,6.82),5.9)
 flight(pen.at(-72.55,-63.18,-PI/2,6.82),2.92,3.58,20,8.4)
 landing(pen.at(-84.825,-64.05,0,H),7.75,4.56,H-.54)
 balustrade(pen.at(-84.8,-61.88,0,H),7.5)
 landing(pen.at(-75.76,-70.66,0,H),25.84,8.66,H-.61)
 for(let [a,b] of [[-87.55,-64.9],[-72.65,-66.9],[-63.26,-66.9],[-63.26,-59.35],[-72.65,-59.3],[-81.37,-64.96]]){
   pen.box(a,H*.48,b,.71,H*1.06,.71,cream)
   pen.block(a,b,.72,.72,-2,H-.06)
 }
 for(let j=0;j<3;j++){
  let y=j*3.32+1.64
  pen.box(-75.9,y,-72,25.3,3.36,6.1,cream)
  pen.box(-75.9,y,-68.87,24.9,2.62,.27,'#334453',glass)
  for(let u=-88;u<-63;u+=4.8)pen.box(u,y,-68.4,.75,3.34,.84,cream)
 }
 pen.block(-75.9,-72,25.3,6.4,-2,H-.12,'plinth')
 balustrade(pen.at(-71.86,-66.44,0,H),17.97)
}
export function apronFlights(){
 // Split runs mirror the 2026 side photograph. Flats separate each pair of flights.
 function both(x,s){
  const rot=s*PI/2
  flight(pen.at(x,-50.521,rot),1.918,1.62,9,3.612)
  const flat=pen.at(x+4.274*s,-50.521,rot,1.62)
  landing(flat,1.918,1.324,-.22,cream)
  for(let side of [-1,1])balustrade(flat.at(side*.9,0,PI/2),1.321)
  const upper=pen.at(x+s*4.936,-50.521,rot)
  upper.box(0,.79,-1.806,1.918,1.66,3.612,cream)
  flight(upper.at(0,0,0,1.62),1.918,1.62,9,3.612)
  // Continuous inclined masonry cheek and an open picket rail facing the track.
  const q=pen.at(x,-50.521,rot)
  for(let j=0;j<2;j++){
   const t=q.at(s*.943,-4.936*j,0,1.62*j)
   t.box(0,.867,-1.806,.151,.373,4.015,cream,stucco,true,0,Math.atan2(1.62,3.612))
   for(let k=1;k<18;k+=2)t.box(-s*.044,.613+1.62*k/18,-3.612*k/18,.027,.907,.033,rail,metal,false)
  }
  flat.box(s*.944,.054,0,.153,.272,1.416,cream)
 }
 for(let x of [-36.98,30.83]){
    landing(pen.at(x,-50.521,0,3.24),2.223,1.959,-.13,cream)
    balustrade(pen.at(x,-49.581,0,3.24),2.199)
    for(let side of [-1,1])both(x-side*9.654,side)
 }
 for(let side of [-1,1])both(side*19.751,-side)
}

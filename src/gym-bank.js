// The footpath is above the descending road. Its walk surface, deck and
// the upper edge of the planted slope use one set of cross sections.
import * as T from 'three'
import {gym,platform,random,PI,clamp} from './site.js'
import {mesh,mat,tune,greenery,stone} from './geometry.js'
import {sideLevel,sections,bankPoint,crestLine,vergeLine,westU,innerU,halfWalk,backTurn,walkStart,walkEnd} from './sidewalk-plan.js'
const r=random(40168)
export function westDeck(g){
 for(const [x1,x2,a,b] of sections){
   const len=b-a,w=x2-x1,x=(x1+x2)*.5,z=(a+b)*.5
   const y=sideLevel(z),rise=sideLevel(a)-sideLevel(b),turn=Math.atan2(rise,len)
   const q=g.at(x,z)
   platform(q.f,0,0,w+.002,len+.002,(u,v)=>sideLevel(z+v),'highWalk')
   // Rotate the underside with the paving, including the return at
   // the outboard corner of the table-tennis hall.
   const h=.158
   q.box(0,y-h*.5*Math.cos(turn),-h*.5*Math.sin(turn),w,h,Math.hypot(len,rise),'#b9b5a9',stone,true,0,turn)
   const n=Math.round(len/1.224)
   for(let j=0;j<n;j++){
     const at=len*(j+.01)/n-len*.5
     q.box(0,sideLevel(z+at)+.003,at,w-.013,.005,.014,'#787773',stone,false,0,turn)
   }
 }
 // Soil returns around the two corners join the same deck. Keep the
 // sealed face inside the embankment, without a roadside wall.
 const pos=[],indices=[],col=[]
 function strip(samples,n,at){
   const start=pos.length/3
   for(let j=0;j<samples.length;j++){
     for(let i=0;i<=n;i++){
       const f=i/n,[u,y,v]=at(samples[j],f)
       const p=start+j*(n+1)+i
       const m=(.69+.29*r())*(.88+.129*Math.sin(u*1.7+v*.841))
       pos.push(u,y,v);col.push(m*.154,m*.212,m*.067)
       if(i&&j){
        const a=p-1-n
        indices.push(a-1,p-1,p,a-1,p,a)
       }
     }
   }
 }
 const values=(a,b,d)=>Array.from({length:Math.ceil((b-a)/d)+1},(_,i)=>a+(b-a)*i/Math.ceil((b-a)/d))
 strip(values(-35.51,47.926,.347),14,bankPoint)
 strip(values(backTurn+halfWalk,47.926,.31),6,(v,f)=>{
   const start=bankPoint(v,1)
   const end=v>walkEnd?-18.808:innerU-halfWalk
   return [start[0]+(end-start[0])*f,start[1]-.068*f,v]
 })
 strip(values(walkStart,backTurn-halfWalk,.74),2,(v,f)=>[-24.725+.408*f,sideLevel(v)-.03-.088*f,v])
 strip(values(backTurn+halfWalk,walkEnd,.274),4,(v,f)=>[innerU+halfWalk-.036+1.095*f,sideLevel(v)-.028-.053*f,v])
 strip(values(-35.51,walkStart,.44),4,(v,f)=>[crestLine(v)+2.237*f,bankPoint(v,1)[1]-.019,v])
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 const o=mesh(geo,tune(mat(0xffffff,{vertexColors:true,side:T.DoubleSide}),'ground'),false)
 o.position.set(gym.x,0,gym.z);o.rotation.y=-gym.a
 o.name='原体育馆 · 树木覆盖的高差'
 // Roots sit on the bank rather than on either path. A visitor can't
 // descend the steep, densely planted part as if it were a road.
 for(let v=-32;v<47.18;v+=.691){
   const u=vergeLine(v),w=crestLine(v)-u
   const top=bankPoint(v,1)[1]
   const bottom=bankPoint(v,0)[1]
   if(w>1.1)g.block((u+crestLine(v))*.5,v,w-.676,.724,bottom-.22,top+.79,'shrubs')
   for(let k=0;k<4;k++){
      const f=.14+(k+r()*.71)*.204
      const [a,y,b]=bankPoint(v+.246*r(),f)
      const h=1.058+r()*1.661
      g.ball(a,y+.188,b,Math.min(1.759,w*.525),h,1.197+.818*r(),['#47652c','#445d2c','#395423','#697936'][Math.floor(4*r())],greenery,false)
   }
 }
 // Separate low clusters below the bend. A single stretched crown here
 // used to obscure the turn and look like a hedge across the deck.
 const cover=random(471592)
 for(let v=backTurn+halfWalk+.276;v<25.14;v+=.462){
   const end=innerU-halfWalk-.235,top=bankPoint(v,1)[1]
   for(let u=crestLine(v)+.158;u<end;u+=.384+cover()*.226){
     const w=.645+cover()*.386,h=.32+.453*cover()
     g.ball(u,top+.106,v+.153*cover(),w,h,.687+cover()*.377,['#4d622b','#364f2b','#546d2b','#425727'][Math.floor(4*cover())],greenery,false)
   }
 }
}


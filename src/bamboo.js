import * as T from 'three'
import {mat,paint,metal,greenery,uniforms} from './geometry.js'
import {TAU,PI,random} from './site.js'
import {hang} from './groundcover.js'
import {pendantCrown} from './weeping.js'
let leafMap
function sprays(){
 const r=random(48311)
 const map=leafMap??=paint(512,384,(g,w,h)=>{
  g.lineCap='round'
  const leaf=(x,y,theta,len)=>{
   g.save();g.translate(x,y);g.rotate(theta)
   g.beginPath();g.moveTo(0,0)
   g.quadraticCurveTo(.48*len,-.17*len,len,.37*len)
   g.bezierCurveTo(.64*len,.066*len,.194*len,.213*len,0,0)
   const lum=123+120*r()
   g.fillStyle='rgb('+lum+','+lum+','+lum*.81+')';g.fill()
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.477*len,-.04*len,len,.37*len)
   g.strokeStyle='rgba(223,245,167,.57)';g.lineWidth=.7;g.stroke()
   g.restore()
  }
  for(let i=0;i<15;i++){
   const startX=254+(r()-.5)*73,endX=89+334*r(),endY=64+154*r(),dy=304-endY
   g.beginPath();g.moveTo(startX,302);g.lineTo(endX,endY);g.strokeStyle='#98a472';g.lineWidth=2.4;g.stroke()
   for(let k=1;k<=9;k++){
    const f=k/9,a=(k%2?1:-1)
    leaf(startX*(1-f)+endX*f,304-f*dy,(-PI/2+.5*(endX-startX)/156)+a*(1.02+.6*r()),37+r()*54)
   }
  }
 })
 const m=mat('#ffffff',{map,alphaTest:.27,alphaToCoverage:true,side:T.DoubleSide,roughness:.92})
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms)
  s.fragmentShader='uniform float night,frost;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight+=diffuseColor.rgb*.231*(1.-night);
   outgoingLight=mix(outgoingLight,vec3(.791,.862,.971)*(1.-.927*night),frost*.44*max(0.,normal.y));
   #include <opaque_fragment>`)
 }
 return m
}
export function thicket(q,patch=null){
 const r=random(887723)
 const cane=['#758d38','#5a712c','#9f9b48','#4e672b'],leaves=['#70862c','#848d27','#7f9a38','#7ca12d','#5a781b','#55702b']
 const m=sprays(),sprig=new T.PlaneGeometry(1,1,2,2)
 const a=sprig.attributes.position
 for(let j=0;j<a.count;j++)a.setZ(j,.16-.718*a.getX(j)**2+.428*a.getY(j)**2)
 sprig.computeVertexNormals()
 for(const [u,v,w,d,h,n] of (patch||[[16.882,-10.13,5.55,4.6,7.76,62],[19.336,-3.948,2.76,6.437,8.99,44],[12.201,-12.387,4.352,3.822,4.069,21],[-8.234,-.767,1.72,2.114,2.1,11]])){
  q.block(u,v,w*.802,d*.816,-.2,2.47)
  for(let i=0;i<n;i++){
   const x=u+(r()-.5)*w,z=v+(r()-.5)*d,t=h*(.482+.591*r())
   const ox=(r()-.5)*1.747,oz=(r()-.5)*1.717
   const radius=.017+r()*.029
   q.beam([x,-.19,z],[x+ox,t,z+oz],radius,cane[i%4],metal,false,false)
   if(x>16)q.beam([x,.027,z],[x+ox/t,1.041,z+oz/t],radius+.004,'#d0cec1',metal,false,false)
   for(let j=0;j<14;j++){
    const l=.325+r()*.649
    const b=r()*TAU,L=.526+r()*.644
    const k=.3+Math.sin(l*PI)*L
    const cx=x+ox*l,cy=t*l,cz=z+oz*l
    const ex=cx+Math.sin(b)*k,ez=cz+Math.cos(b)*k
    q.beam([cx,cy,cz],[ex,cy+.26,ez],.009,cane[i%4],metal,false,false)
    q.put(sprig,ex,cy+.248,ez,L*1.971,L*1.48,L,leaves[(j+i)%6],m,false,b,(r()-.5)*1.69,(r()-.5)*.94)
   }
  }
 }
 if(patch)return
 // Long arching curtains above the natural recess on the left.
 pendantCrown(q)
 for(let i=0;i<79;i++){
   const a=TAU*i/79,d=.378+r()*1.493
   const x=-4.961+d*1.08*Math.sin(a),z=-5.775+d*Math.cos(a)
   const top=5.737-.324*d*d+r()*.393
   q.ball(x,top-.535,z,.637+.774*r(),.83,.762,['#627c2d','#526a32','#659749'][i%3],greenery,false)
   hang(q,x,top+.137,z,.828+r()*.835,1.975+r()*1.526,['#89a239','#697c2d','#73a444'][i%3],a-PI/2)
 }
 for(let i=0;i<18;i++){
   const u=2.917+r()*.937,v=-11.091+r()*.54,h=4.609+r()*.34
   q.ball(u,h-.155,v,.798,.693,.813,'#526526',greenery,false)
   hang(q,u,h+.113,v+.255,.35+r()*.615,.63+r()*.93,'#819642',r()*PI)
 }
}

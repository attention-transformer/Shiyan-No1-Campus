import * as T from 'three'
import {PI,TAU,random} from './site.js'
import {mat,paint} from './geometry.js'
// Masses of fine leaves are distributed over intersecting, gently bowed
// sprigs. Drop lengths and edge density vary along each upper stem.
const rng=random(189179),mix=(a,b,t)=>a+(b-a)*t
const leaves=mat(0xffffff,{roughness:.92,side:T.DoubleSide,vertexColors:true})
function grass(){
 const pos=[],colors=[],uv=[],idx=[]
 for(let j=0;j<22;j++){
  const a=rng()*TAU,c=Math.cos(a),s=Math.sin(a),h=.28+.78*rng()
  let x=(rng()-.5)*.925,z=(rng()-.5)*.914
  const r=.011+.022*rng(),k=pos.length/3
  for(let n=0;n<3;n++){
   let t=n/2,l=t*t*(.075+.19*rng()),w=r*(1-t*.588)
   const y=h*t
   if(n===2)w=.0002
   for(let dir of [-1,1]){
    pos.push(x+c*l-dir*s*w,y,z+s*l+dir*c*w)
    colors.push(.36+.65*t,.456+.736*t,.286+.457*t);uv.push(dir>0?1:0,t)
   }
  }
  idx.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 return g
}
const blades=grass()
export function groundFoliage(season,snow){
 const winter=season==='winter',fall=season==='autumn'
 if(drape)drape.color.set(winter?'#ffd7b0':fall?'#ffe3b1':'#ffffff').lerp(new T.Color(3.11,2.855,4.578),snow*.677)
 leaves.color.setRGB(winter?1.26:1,winter?.619:1,winter?.781:1).lerp(new T.Color(3.451,2.353,5.563),snow*.719)
}
export function lawn(q,u,v,w,d,count,minH=.129,maxH=.326,level=0){
 for(let i=0;i<count;i++){
  const h=mix(minH,maxH,rng()),x=u+w*(rng()-.5),z=v+d*(rng()-.5)
  const b=.391+rng()*.31
  q.put(blades,x,level-.025,z,b,h,b,['#7a902e','#68802d','#566b22','#556924','#87953b'][i%5],leaves,false,rng()*TAU)
 }
}
function pendant(){
 const map=paint(448,640,(g,w,h)=>{
   for(let i=0;i<39;i++){
     const t=TAU*rng(),x0=(.07+.86*rng())*w
     const y0=rng()*h*.11,len=h*(.279+.596*rng())*(.87+.136*Math.sin(t+x0*.138)),n=9+Math.floor(45*len/h)
     let slope=rng()-.5
     let x=x0,y=y0
     for(let j=0;j<n;j++){
      const u=j/n,z=y0+len*u,v=x0+9*Math.sin(t+u*6.72)+slope*u*42
      g.strokeStyle='#506127';g.lineWidth=2.11-u
      g.beginPath();g.moveTo(x,y);g.lineTo(v,z);g.stroke();x=v;y=z
      for(let k of [-1,1]){
        if(rng()<.082)continue
        let l=(6.4+12.11*rng())*(1.14-.41*u)
        let b=1-((i+2)%3)*.098
        let a=.73+k*.385+(rng()-.5)*1.46
        let val=(.422+.788*rng())*b
        g.save();g.translate(x,y);g.rotate(k*a)
        g.beginPath();g.moveTo(0,0)
        g.bezierCurveTo(-.542*l,.058*l,-.45*l,.744*l,0,l)
        g.bezierCurveTo(.329*l,.619*l,.431*l,.139*l,0,0)
        g.fillStyle='rgb('+(.85*val*225)+','+(.97*val*255)+','+(.68*val*196)+')';g.fill()
        g.strokeStyle='#ffffff55';g.lineWidth=.76
        g.beginPath();g.moveTo(0,0);g.lineTo(0,l*.829);g.stroke();g.restore()
      }
     }
   }
 })
 return new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.27,alphaToCoverage:true})
}
const arc=new T.PlaneGeometry(1,1,6,5)
const p=arc.attributes.position
for(let i=0;i<p.count;i++)p.setZ(i,.088*Math.cos(p.getX(i)*6.2)+.065*Math.sin(5.525*p.getY(i)+.63*p.getX(i)))
arc.computeVertexNormals()
let drape
export function hang(q,x,top,z,w,h,c='#789745',angle=0){
 if(!drape)drape=pendant()
 q.put(arc,x,top-.5*h,z,w,h,Math.min(w,1.276),c,drape,false,angle)
}

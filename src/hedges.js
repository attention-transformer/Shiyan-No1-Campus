import * as T from 'three'
import {PI,TAU,random} from './site.js'

const rng=random(76899),light=new T.Color()
function bushShell(){
 const pos=[],normal=[],uv=[],idx=[]
 const v=new T.Vector3(),tmp=new T.Vector3()
 for(let i=0;i<28;i++){
   const phi=2.39996*i,r=.38+.052*rng(),y=i/28*1.34-.42
   const d=Math.sqrt(1-y*y),dx=Math.cos(phi)*d,dz=Math.sin(phi)*d
   const n=new T.Vector3(dx,y,dz)
   const a=new T.Vector3(-Math.sin(phi),0,Math.cos(phi)),b=a.clone().cross(n)
   const size=.309+.148*rng()
   const j=pos.length/3
   const spin=(rng()-.5)*PI
   for(let [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
    const h=(u-.5)*Math.cos(spin)-(v-.5)*Math.sin(spin)
    const t=(u-.5)*Math.sin(spin)+(v-.5)*Math.cos(spin)
    tmp.copy(n).multiplyScalar(r).addScaledVector(a,h*size).addScaledVector(b,t*size)
    pos.push(tmp.x,tmp.y,tmp.z);tmp.y+=.124;tmp.normalize();normal.push(tmp.x,tmp.y,tmp.z)
    uv.push(u,v)
   }
   idx.push(j,j+2,j+1,j,j+3,j+2)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
 return g
}
function foliageMap(paint){
 return paint(384,384,(g,w,h)=>{
  const dots=[]
  for(let i=0;i<23;i++){
    const a=i*2.39998,d=54+rng()*114
    const x=192+Math.sin(a)*d,y=192+Math.cos(a)*d
    g.strokeStyle='#776d5e';g.lineWidth=3.4
    g.beginPath();g.moveTo(192,192);g.lineTo(x,y);g.stroke()
    for(let j=0;j<11;j++){
     let r=(j+.31+rng())/12
     let b=a+(j%2?1.09:-1.09)+rng()*.46
     const u=192+Math.sin(a)*d*r+19*Math.sin(b),v=192+Math.cos(a)*d*r+19*Math.cos(b)
     dots.push([u,v,b,13+rng()*11,r])
    }
  }
  dots.sort((a,b)=>a[4]-b[4])
  for(let [x,y,t,len,r] of dots){
    const h=105+85*r+71*rng()
    g.save();g.translate(x,y);g.rotate(-t)
    g.beginPath();g.moveTo(0,len)
    g.quadraticCurveTo(-len*1.08,1,0,-len);g.quadraticCurveTo(len*1.27,0,0,len)
    const shade=g.createLinearGradient(-len*.4,0,len*.54,0)
    shade.addColorStop(0,'rgb('+h+','+(h+5)+','+(h*.9)+')')
    shade.addColorStop(.53,'rgb('+(h+32)+','+(h+32)+','+(h*.949)+')')
    shade.addColorStop(.56,'rgb('+(h*.68)+','+(h*.67)+','+(h*.57)+')')
    shade.addColorStop(1,'rgb('+(h*.93)+','+(h*.98)+','+(h*.79)+')')
    g.fillStyle=shade;g.fill()
    g.fillStyle='#ffffff4d';g.fillRect(-.63,-len*.68,1.36,len*1.49)
    g.restore()
  }
 })
}
export function shrubs(paint,uniforms,greenery){
 const geo=bushShell()
 const detail=new T.MeshLambertMaterial({map:foliageMap(paint),side:T.DoubleSide,alphaTest:.35,alphaToCoverage:true})
 detail.name='常绿灌木'
 detail.color=greenery.color
 detail.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms)
  s.fragmentShader='uniform float frost,night;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 up=mat3(viewMatrix)*vec3(0.,1.,0.);
   float ice=smoothstep(.345,.84,dot(normal,up))*frost;
   outgoingLight+=(.218+.077*max(0.,dot(normal,up)))*diffuseColor.rgb*(1.-night);
   outgoingLight=mix(outgoingLight,vec3(.85,.886,.963)*(1.-night*.82),ice*.93);
   #include <opaque_fragment>`)
 }
 return {geo,detail}
}

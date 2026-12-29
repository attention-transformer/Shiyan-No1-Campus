// Field-side slope and the wall over the senior plaza have irregular stone
// courses with broad pale lime joints. A periodic Voronoi layout keeps seams
// aligned around the bends. Each stone has a different relief and aggregate.
import * as T from 'three'
import {mat,paint,tune} from './geometry.js'
import {random,TAU} from './site.js'
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const mod=(a,m)=>(a%m+m)%m
function clip(vertices,x,y,limit){
 const next=[]
 for(let i=0;i<vertices.length;i++){
  const a=vertices[i],b=vertices[(i+1)%vertices.length]
  const da=a[0]*x+a[1]*y-limit,db=b[0]*x+b[1]*y-limit
  if(da<0)next.push(a)
  if(da*db<0){
   const t=da/(da-db)
   next.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])
  }
 }
 return next
}
function cells(){
 const r=random(7773228),nx=12,ny=14
 const jitter=Array.from({length:nx*ny},()=>[.139+.731*r(),.074+.841*r(),.726+.40*r(),r()])
 const point=(i,j)=>{
  const [dx,dy,t,s]=jitter[mod(i,nx)*ny+mod(j,ny)]
  return [(i+dx)*1024/nx,(j+dy)*1024/ny,t,s]
 }
 const patches=[]
 for(let i=-1;i<=nx;i++)for(let j=-1;j<=ny;j++){
  const [x,y,t,s]=point(i,j)
  let poly=[[-168,-168],[168,-168],[168,168],[-168,168]]
  for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
   if(!u&&!v)continue
   const [a,b]=point(i+u,j+v)
   poly=clip(poly,a-x,b-y,((a-x)**2+(b-y)**2)/2)
  }
  const outline=new Path2D()
  for(let k=0;k<poly.length;k++){
   const a=poly[(k+poly.length-1)%poly.length],p=poly[k],b=poly[(k+1)%poly.length]
   const corner=(a,b,t)=>[x+a[0]*(1-t)+b[0]*t,y+a[1]*(1-t)+b[1]*t]
   const start=corner(p,a,.211),end=corner(p,b,.211)
   if(k)outline.lineTo(...start);else outline.moveTo(...start)
   outline.quadraticCurveTo(x+p[0],y+p[1],...end)
  }
  outline.closePath();patches.push({x,y,t,s,outline})
 }
 return patches
}
function surface(patches,bump){
 const tex=paint(1024,1024,(g,w,h)=>{
  const r=random(9948308)
  g.lineJoin='round'
  g.fillStyle=bump?'#383838':'#cfc8b6';g.fillRect(0,0,w,h)
  const types=[[163,158,141],[158,160,155],[141,131,115],[174,153,126],[135,134,126],[176,173,165],[155,147,127]]
  for(const {x,y,t,s,outline} of patches){
   const rgb=types[Math.floor(types.length*s)]
   const tint=(q)=>'rgb('+rgb.map(c=>Math.floor((bump?178:c)*q*t)).join(',')+')'
   const fill=g.createLinearGradient(x-28,y-31,x+28,y+31)
   fill.addColorStop(0,tint(1.09));fill.addColorStop(.45,tint(1))
   fill.addColorStop(1,tint(.837))
   g.fillStyle=fill;g.fill(outline)
   g.strokeStyle=bump?'#707070':'#6d6558';g.lineWidth=8;g.stroke(outline)
   g.strokeStyle=bump?'#393939':'#ccc6b7';g.lineWidth=5;g.stroke(outline)
   g.save();g.clip(outline)
   for(let n=0;n<17;n++){
    const a=r()*TAU
    g.fillStyle=r()<.56?'#e4e0d32b':'#3328201a'
    g.beginPath();g.ellipse(x+(r()-.5)*89,y+(r()-.5)*85,5+18*r(),1+6*r(),a,0,TAU);g.fill()
   }
   g.restore()
  }
  const pixels=g.getImageData(0,0,w,h)
  const noise=new Float32Array(w*h)
  for(let n=0;n<noise.length;n++)noise[n]=r()-.5
  function fbm(x,y,n){
   x/=n;y/=n
   const i=Math.floor(x),j=Math.floor(y),p=x-i,q=y-j
   // n divides the tile. Only the right/bottom neighbour can wrap.
   const next=i+1===w/n?0:i+1,row=j*w,below=j+1===h/n?0:row+w
   return (noise[row+i]*(1-p)+noise[row+next]*p)*(1-q)+(noise[below+i]*(1-p)+noise[below+next]*p)*q
  }
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const n=i+j*w,d=pixels.data,v=4*n
   const rough=fbm(i,j,32)*18+fbm(i,j,8)*26+fbm(i,j,4)*21+noise[n]*49
   const k=(bump?.689:1)*rough
   for(let l=0;l<3;l++)d[v+l]=clamp(d[v+l]+k,0,255)
  }
  g.putImageData(pixels,0,0)
 })
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8
 if(bump)tex.colorSpace=T.NoColorSpace
 return tex
}
let pair
export function rubble(color='#fffdf5'){
 if(!pair){const c=cells();pair=[surface(c,false),surface(c,true)]}
 const m=tune(mat(color,{side:T.DoubleSide,map:pair[0],bumpMap:pair[1],bumpScale:.023,roughness:.91}),'ground')
 const compile=m.onBeforeCompile
 m.onBeforeCompile=s=>{
  compile(s)
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 wallCoord=vec2(wPos.x*.91+wPos.z,wPos.y);
    float moisture=texture2D(granules,wallCoord*vec2(.0041,.00038)).g;
    float dust=texture2D(granules,wallCoord*.0015).g;
    float root=smoothstep(.51,.89,moisture)*smoothstep(.51,.86,dust);
    diffuseColor.rgb*=mix(vec3(.844,.897,.932),vec3(1.131,1.163,1.141),dust);
    diffuseColor.rgb*=1.-.572*root;
  `)
 }
 m.name='山墙 · 不规则勾缝毛石'
 m.customProgramCacheKey=()=> 'rubbleCourses'
 return m
}

({indices=[0,1,2,6,7,8],interval=.1})=>{
 const {roads,ground,levelAt,terrainZ,H}=campus.site
 const main=campus.scene.children.find(o=>o.name==='主地形')
 const pos=main.geometry.attributes.position
 const deck=campus.scene.children.find(o=>o.name==='北区上行车道').geometry.attributes.position
 // Barycentric samples of the raised deck, independent of the navigation solver.
 const deckFaces=[]
 for(let j=0;j<deck.count;j+=4)for(const ns of [[0,1,2],[2,1,3]]){
   const [[x,y,z],[a,b,c],[d,e,f]]=ns.map(k=>[deck.getX(j+k),deck.getY(j+k),deck.getZ(j+k)])
   const det=(a-x)*(f-z)-(c-z)*(d-x)
   deckFaces.push({x,y,z,a,b,c,d,e,f,det,min:Math.min(x,a,d)-.001,max:Math.max(x,a,d)+.001})
 }
 function raised(X,Z,h){
  if(X> -190)return h
  for(const {x,y,z,a,b,c,d,e,f,det,min,max} of deckFaces){
   if(X<min||X>max)continue
   const u=((X-x)*(f-z)-(Z-z)*(d-x))/det,v=((Z-z)*(a-x)-(X-x)*(c-z))/det
   if(u>=-.000003&&v>=-.000003&&u+v<=1.000003)return Math.max(h,y+u*(b-y)+v*(e-y))
  }
  return h
 }
// North road reference. Different from mesh code, using cubic Bezier
// control heights between the eight design stations. No call to ground,
// ridge.sample or roadRise is made in this analytic comparison.
function northDesign(H,x,z){
 const t=-x-z
 const f=(a,b,v)=>{const w=Math.max(0,Math.min(1,(v-a)/(b-a)));return (3-2*w)*w*w}
 const ramp=(u,L)=>u<0?0:u<L?.5*u*u/L:u-.5*L
 const pts=[[188,0,0],[201,.287,.045],[220,1.345,.063],[258,3.67,.061],[291,5.873,.079],[316,7.903,.088],[350,11.114,.101],[386,14.126,.11]]
 if(t<=188)return H
 for(let j=1;j<pts.length;j++){
   if(t>pts[j][0])continue
   const [a,h,m]=pts[j-1],[b,k,n]=pts[j],d=b-a,p=(t-a)/d,q=1-p
   return H+h*q*q*q+3*(h+d*m/3)*q*q*p+3*(k-d*n/3)*q*p*p+k*p*p*p
 }
 const y=19.45-.11*ramp(436-t,3.2)
 if(t<=408)return H+y
 const c=Math.cos(1.12),s=Math.sin(1.12)
 const u=c*(322.26+x)+s*(134.56+z),v=c*(z+134.56)-s*(x+322.26)
 if(v>0)return H+18.91-.141*v-.108*ramp(u-2.32,3.33)*f(.1,7.9,v)
 const h=18.91+.0367*Math.min(-v,14.71)
 const k=h+f(2.15,10.84,u)*f(0,-6,v)*(19.45-h)
 return H+k+f(7,14,u)*f(0,-6,v)*(y-k)
}
 const design=(i,x,z,y)=>i!==0||x> -183?y:northDesign(H,x,z)
 const result=[],r4=v=>Math.round(v*1e4)*.0001
 const meshHeight=(x,z)=>{
   const i=Math.floor((x+360)/2),j=terrainZ.findIndex(w=>w>z)-1,k=j*361+i,dx=(x+360)/2-i,dz=(z-terrainZ[j])/(terrainZ[j+1]-terrainZ[j])
   const y=p=>pos.getY(p)
   return raised(x,z,dx+dz<=1?y(k)*(1-dx-dz)+y(k+1)*dx+y(k+361)*dz:y(k+362)*(dx+dz-1)+y(k+1)*(1-dz)+y(k+361)*(1-dx))
 }
 for(let i of indices){
  const {pts}=roads[i],lanes=[-.48,-.38,-.255,-.13,0,.13,.255,.38,.48]
  let base=0
  for(let j=1;j<pts.length;j++){
   const w=roads[i].sectionWidths?.[j-1]??roads[i].w
   const [x0,z0,y0]=pts[j-1],[x1,z1,y1]=pts[j]
   const l=Math.hypot(x1-x0,z1-z0),nx=(z0-z1)/l,nz=(x1-x0)/l,n=Math.ceil(l/interval)
   const div=[]
   for(let k=0;k<=n;k++){
    const u=k/n,x=x0+(x1-x0)*u,z=z0+(z1-z0)*u,y=y0+(y1-y0)*u
    const stripe=lanes.map(f=>{
      const a=x+f*w*nx,b=z+f*w*nz,g=meshHeight(a,b)
      return [g-design(i,a,b,y),g-levelAt(a,b),g-ground(a,b),g].map(r4)
    })
    div.push([r4(base+l*u),r4(x),r4(z),r4(design(i,x,z,y)),...stripe])
   }
   result.push([i,j,l,div]);base+=l
  }
 }
 return result
}

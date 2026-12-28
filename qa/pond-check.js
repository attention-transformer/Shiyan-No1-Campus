() => {
 const {scene,site,nav}=campus
 const {levelAt,walkable,H,ground}=site
 const point=(u,v)=>[-244+v,-31-u]
 const meshes=scene.children.filter(x=>x.name==='鱼池花阶'||x.name==='高三部 · 拼花广场')
 const faces=[]
 for(const obj of meshes){
  obj.updateWorldMatrix(true,false)
  const {index,attributes:{position:pos}}=obj.geometry
  const verts=[]
  for(let k=0;k<pos.count;k++){
    const p=obj.position.clone().fromBufferAttribute(pos,k).applyMatrix4(obj.matrixWorld)
    verts.push([p.x,p.z,p.y])
  }
  for(let k=0;k<index.count;k+=3)faces.push([0,1,2].map(j=>verts[index.getX(k+j)]))
 }
 function surface(x,z){
  let value=ground(x,z)
  for(const [[a,b,c],[d,e,f],[h,i,j]] of faces){
   const den=(d-a)*(i-b)-(e-b)*(h-a)
   if(Math.abs(den)<1e-8)continue
   const s=((x-a)*(i-b)-(z-b)*(h-a))/den,t=((d-a)*(z-b)-(e-b)*(x-a))/den
   if(s>=-1e-6&&t>=-1e-6&&s+t<=1.000001)value=Math.max(value,c+(f-c)*s+(j-c)*t)
  }
  return value
 }
 let count=0,bad=[],stepTests=[],maxGap=0
 const sample=(u,v)=>{
  const [x,z]=point(u,v),height=levelAt(x,z),gap=Math.abs(surface(x,z)-height)
  count++;maxGap=Math.max(maxGap,gap)
  if(gap>.003&&bad.length<6)bad.push({u,v,gap,height})
 }
 // Walk along each flight, then across the risers using the real movement
 // controls, with and without sprinting. Locate edges from rendered geometry.
 for(const u of [-9.5,-8.5,-7.5,-6.5,-5.66,2,3,4,5,6,7,8,9,10]){
  let top
  for(let v=20;v>0;v-=.017){
   if(surface(...point(u,v))>H+.045){top=v;break}
  }
  if(top===undefined){bad.push({u,reason:'missing edge'});continue}
  let last=levelAt(...point(u,top+.71)),rises=0,worst=0
  for(let i=0;i<=200;i++){
   const v=top+.71-i*.01273
   sample(u,v)
   const [x,z]=point(u,v),height=levelAt(x,z)
   if(height-last>.061)rises++
   if((height<last-1e-6||!walkable(x,z,last))&&bad.length<8)bad.push({u,v,reason:'blocked',last,height,obstacle:site.obstacle(x,z)?.type})
   worst=Math.max(worst,Math.abs(height-last));last=height
  }
  for(const run of [false,true]){
   const pos=point(u,top+1.04)
   nav.land(...pos,-Math.PI*.5)
   const {s,keys}=nav,dt=1/60
   keys.add('KeyW');if(run)keys.add('ShiftLeft')
   let ticks=0,peakRise=0,peakDrop=0
   while(s.x>pos[0]-2.344&&ticks++<150){
    const y=s.y;nav.update(dt)
    peakRise=Math.max(peakRise,s.y-y);peakDrop=Math.max(peakDrop,y-s.y)
   }
   keys.clear()
   for(let k=0;k<60;k++)nav.update(dt)
   const drift=Math.abs(s.y-levelAt(s.x,s.z)-1.66)
   if(ticks>=150||peakDrop>.0005||drift>.0001||rises!==3||worst>.128||peakRise>.095)bad.push({u,run,rises,worst,peakRise,peakDrop,ticks,drift})
   stepTests.push({u,run,rises,worst,peakRise,peakDrop,ticks,drift})
  }
 }
 nav.visit(41)
 const {s,keys}=nav
 const before=[s.x,s.z]
 keys.add('KeyW');keys.add('ShiftLeft')
 const trace=[]
 for(let i=0;i<260;i++){
   if(i===18||i===83||i===160)nav.walker.jump()
   nav.update(1/90)
   if(i%16===0)trace.push([s.x,s.z,s.y])
   if(!walkable(s.x,s.z)&&bad.length<8)bad.push({reason:'walked into pond',i})
 }
 keys.clear()
 if(Math.hypot(before[0]-s.x,before[1]-s.z)>5.7)bad.push({reason:'crossed rim'})
 return {meshes:meshes.length,faces:faces.length,count,maxGap,bad,stepTests,trace}
}

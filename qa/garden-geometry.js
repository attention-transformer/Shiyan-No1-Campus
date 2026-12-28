// Check the geometry that reached the browser, not a second copy of
// the dimensions from the source files. Measurements here describe
// changes to the *model*. They are not a physical survey of the campus.
()=>{
 const {site,scene}=campus,{gym,south,ground,levelAt,S}=site
 const row={},issues=[],get=k=>scene.getObjectByName(k)
 const test=(ok,name)=>{if(!ok)issues.push(name)}
 const point=scene.position.clone()
 const vector=(o,i)=>point.fromBufferAttribute(o.geometry.attributes.position,i).applyMatrix4(o.matrixWorld)
 const pool=get('智苑 · 高一楼后小鱼塘'),rock=get('智苑 · 池边竖叠假山')
 const jet=get('智苑 · 池中喷水与落水飞沫'),fall=get('智苑 · 两级跌水')
 scene.updateMatrixWorld(true)
 const g=pool.geometry,P=g.attributes.position,A=g.index.array
 const palm=site.walls.filter(o=>o.type==='pot').find(o=>Math.hypot(...gym.back(o.f.x,o.f.z).map((v,i)=>v-[ -7.5,54.3][i]))<1)
 const edge=[...Array(P.count)].map((_,i)=>{const {x,z}=vector(pool,i);return [x,z]})
 let area=0
 for(let j=0;j<A.length;j+=3){
   const [x,z]=edge[A[j]],[u,v]=edge[A[j+1]],[w,d]=edge[A[j+2]]
   area+=Math.abs((u-x)*(d-z)-(v-z)*(w-x))*.5
 }
 row.area=area
 row.multiple=area/30.102626
 test(row.multiple>2.4&&row.multiple<3,'两弯池岸面积')
 const rails=site.walls.filter(o=>o.type==='fence'&&o.d>.6)
 row.railGap=Math.min(...edge.map(([x,z])=>Math.min(...rails.map(o=>{
   const [a,b]=o.f.back(x,z)
   return Math.hypot(Math.max(0,Math.abs(a)-o.w/2),Math.max(0,Math.abs(b)-.37))-.2005
 }))))
 test(Math.abs(row.railGap)<.025,'池沿贴围栏')
 row.palmGap=palm?Math.min(...edge.map(([x,z])=>Math.hypot(x-palm.f.x,z-palm.f.z)))-.45-.2005:null
 test(palm&&row.palmGap>-.05&&row.palmGap<.15,'池沿到苏铁旁')
 row.crest=-1e3
 for(let i=0;i<rock.geometry.attributes.position.count;i++)row.crest=Math.max(row.crest,vector(rock,i).y-S)
 let cap=0
 const [X,Z]=gym(0,43.658)
 scene.traverse(o=>{
   if(!o.isInstancedMesh||o.geometry.type!=='BoxGeometry')return
   const m=o.instanceMatrix.array
   for(let i=0;i<m.length;i+=16){
     if(Math.abs(m[i+12]-X)>.41||Math.abs(m[i+14]-Z)>.41)continue
     const w=Math.hypot(m[i],m[i+1],m[i+2])
     if(w<26||w>31)continue
     const top=m[i+13]+.5*(Math.abs(m[i+1])+Math.abs(m[i+5])+Math.abs(m[i+9]))
     if(top>S+8.3)continue
     cap=Math.max(cap,top-S)
   }
 })
 row.cap=cap
 row.difference=cap-row.crest
 test(row.difference>0&&row.difference<.19,'假山实际最高顶点低于标语墙压顶')
 const mid=(p)=>gym.back(p.f.x,p.f.z)
 const core=site.platforms.find(o=>o.kind==='stairs'&&Math.abs(mid(o)[0])<.2&&Math.abs(mid(o)[1]-50.8)<.1)
 const landing=site.platforms.find(o=>o.kind==='landing'&&Math.abs(mid(o)[0])<.2&&Math.abs(mid(o)[1]-32.7)<.1)
 row.centerWidth=core.w
 row.totalWidth=landing.w
 row.ratio=core.w/landing.w
 test(Math.abs(row.ratio-304/850)<.012,'正面楼梯两侧转角比例')
 const handrails=site.walls.filter(o=>o.type==='stairRail')
 row.leftRails=handrails.filter(o=>mid(o)[0]<-6&&mid(o)[1]>=38).length
 test(row.leftRails>=7&&handrails.every(o=>mid(o)[1]>37.99&&mid(o)[1]+o.d/2<54.16),'仅梯段、转角和上层花带有扶手')
 row.plumes=new Set()
 if(jet&&fall){
   const pos=jet.geometry.attributes.position
   for(let i=0;i<pos.count;i+=4)if(Math.abs(pos.getY(i)-.611)<.01)row.plumes.add(pos.getX(i))
 }
 row.plumes=row.plumes.size
 test(fall&&jet&&jet.material.uniforms.clock===fall.material.uniforms.clock&&row.plumes===4,'跌水与喷泉共用时钟')
 fall.geometry.computeBoundingBox()
 const limits=fall.geometry.boundingBox
 row.fallHeight=limits.max.y-limits.min.y
 test(row.fallHeight>3.6&&limits.min.y<.205,'两级水帘落到池面')
 const diff=[]
 for(let v=-19;v<=32;v++){
   const [x,z]=gym(v<18?-25.832:-20.052,v)
   diff.push(levelAt(x,z)-ground(9.6,z))
 }
 row.heightDifference=[diff[0],diff.at(-1)]
 test(diff.every((x,i)=>x>0&&(!i||x>diff[i-1]))&&diff.at(-1)>diff[0]+2,'树带两侧高差向下坡增大')
 const strayFence=site.walls.filter(o=>o.type==='fence'&&mid(o)[0]<-17&&mid(o)[0]>-31&&mid(o)[1]>=-19&&mid(o)[1]<35)
 test(strayFence.length===0&&!!get('原体育馆 · 树木覆盖的高差'),'小道和车道之间无隔栏')
 const road=get('楼间花园 · 草坪窄弯道')
 let wmin=1e6,wmax=-1
 for(let i=0;i<road.geometry.attributes.position.count;i+=2){
   const a=vector(road,i).clone().distanceTo(vector(road,i+1))
   wmin=Math.min(wmin,a);wmax=Math.max(wmax,a)
 }
 row.pathWidths=[wmin,wmax]
 test(wmin>.95&&wmax<1.2,'楼间草坪窄路')
 const roof=get('楼间小卖部 · 折叠遮阳棚'),box=[1e3,-1e3,1e3,-1e3]
 roof.traverse(o=>{
   if(!o.geometry)return
   for(let i=0;i<o.geometry.attributes.position.count;i++){
     const {x,z}=vector(o,i),[u,v]=south.back(x,z)
     box[0]=Math.min(box[0],u);box[1]=Math.max(box[1],u);box[2]=Math.min(box[2],v);box[3]=Math.max(box[3],v)
   }
 })
 row.canopy=box
 test(box.every((n,i)=>Math.abs(n-[53.565,67.618,-12.424,4.1][i])<.028),'楼间棚盖净空')
 // Independently interrogate the actual submitted triangles around
 // the two added rows of vertices by the roadside. Account for coverage
 // as well as heights so dropping a face cannot conceal a bad sample.
 const mesh=get('主地形').geometry,V=mesh.attributes.position,I=mesh.index.array
 let gap=0,count=0,coverage=0
 for(let i=0;i<I.length;i+=3){
   const a=I[i],b=I[i+1],c=I[i+2],ax=V.getX(a),az=V.getZ(a)
   if(ax<14||ax>20||az<136||az>147)continue
   const bx=V.getX(b),cx=V.getX(c),bz=V.getZ(b),cz=V.getZ(c)
   if(Math.min(ax,bx,cx)<14||Math.max(ax,bx,cx)>20||Math.min(az,bz,cz)<136||Math.max(az,bz,cz)>147)continue
   const double=(az-cz)*(bx-cx)-(ax-cx)*(bz-cz)
   test(double>0,'路面三角形翻转')
   coverage+=.5*double
   for(let u=1;u<10;u++)for(let v=1;v<=10-u;v++){
     const r=u/11,s=v/11,t=1-r-s
     const x=ax*r+bx*s+cx*t,z=az*r+bz*s+cz*t
     const y=V.getY(a)*r+V.getY(b)*s+V.getY(c)*t
     gap=Math.max(gap,Math.abs(y-ground(x,z)))
     count++
   }
 }
 row.seam={gap,count,coverage}
 test(gap<.0001&&Math.abs(coverage-66)<.0001,'围栏下方坡道与池岸的拼接')
 return {issues,...row}
}

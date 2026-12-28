()=>{
 const {scene,site,stops,nav}=campus
 const {ground,levelAt,walkable,obstacle,roads,northGate,base,H}=site
 const bad=[],test=(ok,name,d)=>{if(!ok)bad.push([name,d])}
 const get=name=>scene.getObjectByName(name)
 for(const name of ['北门立石','离高考还有XXX天','网球网','楼间网球场 · 单双打线','智苑 · 高一楼后小鱼塘','高三部鱼池','园中水面','楼间小卖部 · 折叠遮阳棚','体育中心 · 车库前场'])test(!!get(name),name)
 let booth=0,median=0
 for(let j=0;j<=110;j++){
   const [x,z]=northGate(-5.21,.239-j*.056)
   if(!obstacle(x,z,ground(x,z),.001))booth++
 }
 test(!booth,'门卫室沿纵轴留缝',booth)
 for(const s of site.ridge.sections){
   if(s.t<=198||s.t>=402)continue
   const [x,y,z]=s.point()
   if(!obstacle(x,z,y,.08))median++
 }
 test(!median,'中心隔栏断开',median)
 const podium=site.buildings.find(p=>Math.abs(p.f.x+250.55)<.1&&Math.abs(p.f.z+83.05)<.1)
 test(!!podium,'高三西楼')
 const baseHeights=Array.from({length:82},(_,i)=>+ground(-250.55,-105+i*.61).toFixed(4))
 test(baseHeights.every(x=>x===H),'高三楼共用底层标高', [Math.min(...baseHeights),Math.max(...baseHeights)])
 const arrivals=[]
 for(const [key,x,z,side] of [['高三侧入口',-196.436,18.829,1],['高三正入口',-152.4,24.626,1],['球场',-139.62,-43.631,0]]){
   for(let i=-10;i<=10;i++){
     const X=x+(side?0:i*.19),Z=z+(side?i*.19:0)
     if(!walkable(X,Z))arrivals.push([key,X,Z])
   }
 }
 test(!arrivals.length,'入口阻挡',arrivals.slice(0,3))
 const channels=[]
 function sampleGap(x,begin,end){
   const parts=[]
   for(let j=0;j<=Math.ceil((end-begin)*25);j++){
     const z=begin+j*.04
     if(!obstacle(x,z,H,.24)){
       if(!parts.length||parts.at(-1)[1]<z-.07)parts.push([z,z])
       parts.at(-1)[1]=z
     }
   }
   return parts
 }
 const court=sampleGap(-139.62,-74.39,33.13)
 test(court.length===1&&court[0][0]<-44.91&&court[0][1]>-42.741,'球场红圈位置',court)
 const banner=get('离高考还有XXX天').position
 // Check the projected markers in the *original* 972 x 602 screenshot.
 // The camera fit comes from the nine louvre corners in solve_view.py.
 function project(x,y,z){
   const X=x+152.8923,Y=y-12.4525,Z=z+31.8539,a=32.429*Math.PI/180,b=-1.173*Math.PI/180
   const along=X*Math.sin(a)-Z*Math.cos(a),f=842.809/(along*Math.cos(b)+Y*Math.sin(b))
   return [441.628+f*(X*Math.cos(a)+Z*Math.sin(a)),291.509-f*(Y*Math.cos(b)-along*Math.sin(b))]
 }
 const yellow=project(...banner.toArray()),red=project(-139.62,12.255,(court[0][0]+court[0][1])/2)
 test(Math.hypot(yellow[0]-283,yellow[1]-249)<24,'倒计时黄圈',yellow)
 test(Math.hypot(red[0]-683,red[1]-284)<23,'球场红圈',red)
 const lane=roads[1].pts
 // Compute the mitred roadside points independently, at the iron barrier.
 const distances=[0],dirs=[]
 for(let j=1;j<lane.length;j++){
   const [x,z]=lane[j-1],[a,b]=lane[j]
   distances.push(distances.at(-1)+Math.hypot(a-x,b-z))
   dirs.push(Math.atan2(b-z,a-x))
 }
 function side(j){
   const [x,z]=lane[j],a=dirs[Math.max(0,j-1)],b=dirs[Math.min(j,dirs.length-1)],m=(a+b)/2,k=3.853/Math.cos((b-a)/2)
   return [x+k*Math.sin(m),z-k*Math.cos(m)]
 }
 for(let i=0;i<=2365;i++){
   const s=90.325+i*.041,j=distances.findIndex(x=>x>=s),t=(s-distances[j-1])/(distances[j]-distances[j-1])
   const p=side(j-1),q=side(j)
   const x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t
   if(obstacle(x,z,levelAt(x,z),.16))continue
   if(!channels.length||channels.at(-1)[1]<s-.052)channels.push([s,s])
   channels.at(-1)[1]=s
 }
 test(channels.length===1&&channels[0][0]>96&&channels[0][1]<102&&channels[0][1]-channels[0][0]>3,'唯一推拉门',channels)
 const gate=get('智苑 · 沿轨滑动铁栅门')
 const gateAt=id=>{campus.visit(id);return gate.position.clone()}
 const closed=gateAt(28)
 const approach=nav.trails[23]
 let slide=0
 for(let j=0;j<=30;j++){
   const [x,z]=approach.at(approach.length*j/30)
   const d=Math.hypot(x-closed.x,z-closed.z)
   if(d<1.7){
     campus.view([x,levelAt(x,z)+1.66,z],[x+3,levelAt(x,z)+1.66,z],58)
     slide=Math.max(slide,gate.position.distanceTo(closed))
   }
 }
 const restored=gateAt(28).distanceTo(closed)
 test(slide>4.28&&restored<.001,'门扇移动及复位',[slide,restored])
 // The newly confirmed grade at the fishpond is shared by street,
 // entrance, and garden. Independently compare the rendered vertices
 // and the actual walking surface, checking that no ghost handrail remains.
 const S=site.S
 const flat={steps:0,peak:0,probes:0,vertexPeak:0,vertices:0,blocks:0}
 const surface=get('主地形').geometry.attributes.position
 for(let v=0;v<surface.count;v++){
   const x=surface.getX(v),z=surface.getZ(v)
   if(x<10||x>28||z<146||z>152)continue
   flat.vertices++
   flat.vertexPeak=Math.max(flat.vertexPeak,Math.abs(surface.getY(v)-S))
 }
 function checkFloor(x,z){
   const delta=Math.abs(levelAt(x,z)-S)
   flat.probes++
   flat.peak=Math.max(delta,flat.peak)
   if(!walkable(x,z,S))flat.blocks++
 }
 for(let i=0;i<=294;i++)for(let j=0;j<=32;j++)checkFloor(11.76+i*.05,148.811+j*.05)
 for(const route of [23,24]){
    const trail=nav.trails[route]
    for(let n=0;n<=500;n++)checkFloor(...trail.at(trail.length*n/500))
 }
 // All stair runs and their plinths must be outside the old gate strip.
 for(const o of site.platforms)if(o.f.x>17.25&&o.f.x<26.59&&o.f.z>147.92&&o.f.z<151.43)flat.steps++
 test(flat.steps===0&&flat.blocks===0&&flat.peak<1e-6&&flat.vertices>=40&&flat.vertexPeak<1e-5,'图 8 门里门外平路',flat)
 const park=get('体育中心 · 车库前场').geometry
 const v=park.attributes.position,indices=park.index.array
 let gap=0,pavement=0,errAt=null,samples=0
 for(let j=0;j<indices.length;j+=3){
   const a=indices[j],b=indices[j+1],c=indices[j+2]
   for(const [u,w] of [[1/3,1/3],[.127,.501],[.568,.311]]){
     const coord=f=>v[f](a)*u+v[f](b)*w+v[f](c)*(1-u-w)
     const x=coord('getX'),z=coord('getZ'),h=coord('getY'),delta=Math.abs(ground(x,z)-h)
     if(delta>gap){gap=delta;errAt=[x,z,h,ground(x,z)]}
     pavement=Math.max(pavement,Math.abs(levelAt(x,z)-h))
     samples++
   }
 }
 test(gap<.001&&pavement<.001,'停车场三角面',[gap,pavement,errAt])
 return {bad,flat,booth,median,baseHeights:[Math.min(...baseHeights),Math.max(...baseHeights)],court,banner:banner.toArray(),yellow,red,channels,slide,restored,parking:{samples,gap,pavement,errAt}}
}

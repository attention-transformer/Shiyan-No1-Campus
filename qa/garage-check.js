()=>{
 // Test the released scene, including other nearby colliders, rather than
 // constructing an isolated parking model for the browser checks.
 const {site,nav,scene,camera,stops}=campus
 const bad=[],require=(ok,msg,detail)=>{if(!ok)bad.push([msg,detail])}
 const barrier=site.walls.filter(o=>o.type==='garage')
 require(barrier.length===1,'车库边界数量',barrier.length)
 if(!barrier.length)return {bad}
 const {x:mid,z:stop}=barrier[0].f
 const front=33.5,floor=site.levelAt(mid,stop),axes=[-130.82,-121.62,-112.42,-103.22,-94.02]
 const ramp=scene.getObjectByName('地下车库 · 下行地坪')
 require(!!ramp&&!!scene.getObjectByName('地下车库 · 入口指引'),'车库地坪或标识')
 const v=ramp.geometry.attributes.position
 const low=v.getY(v.count-1)
 require(Math.abs(v.getY(0)-floor)<.001&&low<floor-1,'前沿接平、内部下行',[floor,low])
 let probes=0,passages=0,walks=0,flights=0
 for(let x=-135.91;x<=-88.92;x+=.063){
   require(site.obstacle(x,stop,floor,.015)?.type==='garage','边界缺口',x)
   // The existing west retaining wall has a 74 mm cap and the walker
   // needs 300 mm of clearance. Verify that end stop separately.
   const onCap=x<-136+.074+.30
   require(site.walkable(x,stop+.863,floor)!==onCap,onCap?'尽端挡墙可穿越':'外侧通道被堵',x)
   probes++
 }
 // Check actual, transformed mesh instances. An accidental return of the
 // solid podium or a false wall would hide these sight lines in-game.
 scene.updateMatrixWorld(true)
 const m=camera.matrixWorld.clone(),p=camera.position.clone(),boxes=[]
 scene.traverse(o=>{
   if(!o.isInstancedMesh||o.geometry.type!=='BoxGeometry'||!o.visible)return
   for(let i=0;i<o.count;i++){
     o.getMatrixAt(i,m)
     m.premultiply(o.matrixWorld)
     const a=m.elements
     const half=j=>(Math.abs(a[j])+Math.abs(a[j+4])+Math.abs(a[j+8]))*.5
     if(Math.abs(a[12]-mid)>24+half(0)||Math.abs(a[14]-32.5)>2+half(2))continue
     boxes.push(m.clone().invert())
   }
 })
 const filled=(x,y,z)=>boxes.some(inverse=>{
    p.set(x,y,z).applyMatrix4(inverse)
    return Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<=.5
 })
 for(const x of axes){
   for(const offset of [-2.65,0,2.65])for(const h of [1.14,1.66,2.6]){
     let clear=true
     for(let z=front+.4;z>front-1.65;z-=.09)if(filled(x+offset,floor+h,z))clear=false
     require(clear,'入口被实体覆盖',[x,offset,h]);passages++
   }
   require(filled(x,9.25,33.04)&&filled(x-4.6,6.1,33.04),'门楣或承重柱缺失',x)
   require(Math.abs(site.levelAt(x,front-3.2)-site.H)<.01,'球场标高变化',x)
   for(const action of ['walk','run','jump','crouch']){
     require(nav.land(x,stop+1.825,0)&&Math.abs(nav.s.x-x)<.02,'起点被挪动',x)
     nav.keys.add('KeyW')
     if(action==='run'||action==='jump')nav.keys.add('ShiftLeft')
     if(action==='jump')nav.walker.jump()
     if(action==='crouch')nav.keys.add('KeyC')
     for(let i=0;i<160;i++)nav.update(1/60)
     require(nav.s.z>stop&&nav.s.z<stop+.57&&nav.s.y<site.H,'第一人称穿墙或被提前阻挡',[x,action,nav.s.z])
     nav.clear()
     nav.shift(.76,0)
     require(Math.abs(nav.s.x-x-.76)<.01,'不能沿前场行走',[x,action])
     walks++
   }
   for(const h of [1.1,1.66,3.67]){
     nav.view([x,floor+h,stop+1.87],[x,floor+h,22.09])
     nav.shift(0,23)
     require(nav.s.z>stop&&nav.s.z<stop+.51&&nav.s.y<site.H,'低空越界',[x,h,nav.s.z])
     flights++
   }
 }
 const edges=[28,29].map(i=>nav.trails[i].check().length)
 require(!edges.some(Boolean),'车库导览遇阻',edges)
 require(stops[75].name.includes('地下车库')&&nav.visit(75)&&nav.s.z>stop,'车库落点')
 nav.home();nav.update(0)
 return {bad,probes,passages,walks,flights,edges,drop:+(floor-low).toFixed(3)}
}

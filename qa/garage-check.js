()=>{
 // Test the released scene, including other nearby colliders, rather than
 // constructing an isolated parking model for the browser checks.
 const {site,nav,scene,camera,stops}=campus
 const bad=[],require=(ok,msg,detail)=>{if(!ok)bad.push([msg,detail])}
 const barrier=site.walls.filter(o=>o.type==='garage')
 require(barrier.length===1,'车库边界数量',barrier.length)
 if(!barrier.length)return {bad}
 const {x:mid,z:stop}=barrier[0].f
 const front=33.5,floor=site.levelAt(mid,stop),axes=[-3.46,-1.76,0,1.76,3.46].map(dx=>mid+dx)
 const width=barrier[0].w
 require(width>6.5&&width<9.2&&Math.abs(mid+112.42)<.001,'仅中央单洞双车道',[mid,width])
 require(site.walls.filter(o=>o.type==='garage-wall').length===2,'两侧实墙碰撞')
 const ramp=scene.getObjectByName('地下车库 · 下行地坪')
 require(!!ramp&&!!scene.getObjectByName('地下车库 · 入口指引'),'车库地坪或标识')
 const v=ramp.geometry.attributes.position
 const low=v.getY(v.count-1)
 require(Math.abs(v.getY(0)-floor)<.001&&low<floor-1,'前沿接平、内部下行',[floor,low])
 const depth=front-v.getZ(v.count-1)
 require(depth>50,'车道纵深不足',depth)
 let probes=0,passages=0,walks=0,flights=0,threshold=0
 for(let i=0;i<=240;i++){
   const x=mid-width/2+width*i/240
   const height=site.levelAt(x,stop)
   require(Math.abs(height-floor)<.0001&&site.levelAt(x,34.95)<floor+.13,'路面挡住门槛',[x,height])
   threshold++
 }
 for(let x=-135.91;x<=-88.92;x+=.063){
   const type=Math.abs(x-mid)<width*.5?'garage':'garage-wall'
   require(site.obstacle(x,stop,site.levelAt(x,stop),0)?.type===type,'墙身或入口边界缺口',x)
   require(site.walkable(x,stop+.863),'外侧通道被堵',x)
   probes++
 }
 // Walk across the old roadside rail, then right up to the garage.
 // Catch both visual-only fences and colliders left behind after removal.
 for(const name of ['停车场 · 沿路挡墙','停车场 · 尽端挡墙'])require(!scene.getObjectByName(name),'旧挡墙残留',name)
 const knee=(x,a,b,u,v)=>b+(v-b)*(x-a)/(u-a)
 let approach=0,crossings=0
 for(let i=0;i<=466;i++){
   const x=-135.5+i*.1
   const rim=x<=-118?knee(x,-136,38.768,-118,44.925):x<=-104?knee(x,-118,44.925,-104,48.932):x<=-90?knee(x,-104,48.932,-90,51.056):51.056
   let h=site.levelAt(x,rim+1.7)
   for(let z=rim+1.7;z>stop+.55;z-=.12){
     const y=site.levelAt(x,z)
     require(site.walkable(x,z,h)&&Math.abs(h-y)<.05,'车道仍有阻拦或台坎',[x,z,y,h])
     h=y;approach++
   }
 }
 for(const x of [-133.2,-128,-123.47,-118,-114.3,-110.66,-106,-101,-94.02,-90.8]){
   const start=x< -118?50.1+(x+118)*7.4/22:x< -103?50.1+(x+118)*4.25/15:54.35+(x+103)*1.65/13
   require(nav.land(x,start,0)&&Math.abs(nav.s.x-x)<.01,'无法站在原车道',x)
   nav.shift(0,30)
   require(nav.s.z>stop&&nav.s.z<stop+.55,'坡道无法到达车库立面',[x,start,nav.s.z])
   crossings++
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
     if(Math.abs(a[12]-mid)>24+half(0)||Math.abs(a[14]-8.5)>27+half(2))continue
     if(a[13]-half(1)>10||a[13]+half(1)<3)continue
     boxes.push(m.clone().invert())
   }
 })
 const filled=(x,y,z)=>boxes.some(inverse=>{
    p.set(x,y,z).applyMatrix4(inverse)
    return Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<=.5
 })
 // Four former openings have solid infill. The two lanes remain visible
 // for over forty metres at eye height, including along the centre line.
 for(const dx of [-18.4,-9.2,9.2,18.4]){
   require(filled(mid+dx,7.8,33.12),'侧面旧开口未封闭',dx)
 }
 for(const dx of [-4.6,4.6])require(filled(mid+dx,6.1,33.04),'缺少门柱',dx)
 let deep=0
 for(const dx of [-1.74,0,1.74])for(let z=front-.02;z>-10;z-=.23){
   require(!filled(mid+dx,floor+1.54,z),'库内视线中断',[dx,z]);deep++
 }
 for(const x of axes){
   for(const offset of [-.412,0,.412])for(const ratio of [.25,.5,.77]){
     const h=floor+3.98*ratio
     let clear=true
     for(let z=front+.4;z>front-1.65;z-=.09)if(filled(x+offset,h,z))clear=false
     require(clear,'入口被实体覆盖',[x,offset,h]);passages++
   }
   require(filled(x,9.25,33.04),'门楣缺失',x)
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
     const y=site.levelAt(x,stop+1.87)+h
     nav.view([x,y,stop+1.87],[x,y,22.09])
     nav.shift(0,23)
     require(nav.s.z>stop&&nav.s.z<stop+.51&&Math.abs(nav.s.y-y)<.01,'低空越界',[x,h,nav.s.z])
     flights++
   }
 }
 const edges=[28,29].map(i=>nav.trails[i].check().length)
 require(!edges.some(Boolean),'车库导览遇阻',edges)
 require(stops[75].name.includes('地下车库')&&nav.visit(75)&&nav.s.z>stop,'车库落点')
 nav.home();nav.update(0)
 return {bad,width:+width.toFixed(2),depth:+depth.toFixed(2),threshold,deep,probes,approach,crossings,passages,walks,flights,edges,drop:+(floor-low).toFixed(3)}
}

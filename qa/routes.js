({delta=.5}={})=>{
 const {stops,site,nav}=campus,{walkable,ground,levelAt,safePoint,obstacle,inCampus}=site
 const lo=-348,west=-185,W=Math.ceil(671/delta),H=Math.ceil(586/delta),size=W*H
 const levels=new Float32Array(size).fill(-999),prev=new Int32Array(size).fill(-1),q=new Int32Array(size)
 const idx=(x,z)=>Math.round((x-lo)/delta)+Math.round((z-west)/delta)*W,point=i=>[lo+i%W*delta,west+Math.floor(i/W)*delta]
 const valid=(i,a,b)=>{
   if(levels[i]===-999){
    const [x,z]=point(i)
    levels[i]=walkable(x,z)?levelAt(x,z):-998
   }
   return levels[i]!==-998
 }
 const invalid=new Set()
 const minChecks=Math.ceil(delta/.11)
 function traversable(from,to,base){
  let [x,z]=point(from),[a,b]=point(to)
  for(let j=1;j<=minChecks;j++){
   const X=x+(a-x)*j/minChecks,Z=z+(b-z)*j/minChecks
   if(!walkable(X,Z,base))return false
   base=levelAt(X,Z)
  }
  return true
 }
 const start=idx(stops[0].x,stops[0].z)
 let head=0,n=0
 valid(start);q[n++]=start;prev[start]=start
 const offsets=[-1,1,W,-W]
 while(head<n){
   const top=q[head++]
   for(const di of offsets){
    const i=top+di
    if(i<0||i>=size||prev[i]!==-1||!valid(i)||Math.abs(levels[i]-levels[top])>Math.max(.74,delta*.98))continue
    if(!traversable(top,i,levels[top]))continue
    q[n++]=i;prev[i]=top
   }
 }
 const distances=[],all=[],visited=[]
 const result=stops.map(({x,z,name},k)=>{
  const p=safePoint(x,z)
  let id=idx(...p),d=0
  if(prev[id]===-1){
    let best=Infinity
    for(let j=0;j<n;j++){
     const [X,Z]=point(q[j]),t=(X-x)**2+(Z-z)**2
     if(t<best){best=t;id=q[j]}
    }
    d=Math.sqrt(best)
  }
  let i=id,v=[i],raw=[i]
  while(i!==start){
   const a=prev[i],b=prev[a]
   if(a-i!==b-a)v.push(a)
   i=a;raw.push(i)
  }
  let points=v.map(point).reverse()
  const checks=[]
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[c,d]=points[j]
    const l=Math.round(Math.hypot(c-a,d-b)/delta)*minChecks
    let y=levelAt(a,b)
    for(let m=1;m<=l;m++){
     const u=a+(c-a)*m/l,w=b+(d-b)*m/l
     if(!walkable(u,w,y)){checks.push([Math.round(u*100)/100,Math.round(w*100)/100,obstacle(u,w)?.type||'edge']);break}
     y=levelAt(u,w)
    }
  }
  return {k,name,p,adjust:+Math.hypot(x-p[0],z-p[1]).toFixed(2),y:+levelAt(...p).toFixed(2),toReached:+d.toFixed(2),end:point(id),distance:raw.length*delta,checks}
 })
 return {samples:n,result}
}

({stops,poses=[]})=>{
 const {renderer,scene,camera}=campus,gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
 const a=new Uint8Array(w*h*4),b=new Uint8Array(a.length)
 const ponds=scene.children.filter(o=>o.userData.view&&o.isReflector)
 if(ponds.length!==3)throw new Error('water surfaces: '+ponds.length)
 const grab=(dst,full)=>{
   for(const m of ponds)m.userData.view.full=full
   campus.draw(0)
   const {calls,triangles}=renderer.info.render
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,dst)
   return [calls,triangles]
 }
 const rows=[]
 try{
   for(const n of [...stops,...poses]){
   if(typeof n==='number')campus.nav.visit(n)
     else campus.nav.view(...n)
     const v=grab(a,false)
     if(!a.some((n,i)=>n>15&&i%4!==3))throw Error('Empty water check frame')
     const info=ponds.map(o=>[o.name,+o.userData.view.area.toFixed(3)])
     const q=grab(b,true)
     let diff=0,max=0,small=0,peak
     for(let i=0;i<a.length;i+=4){
       const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
       if(d>max){max=d;peak=[i/4%w,h-1-Math.floor(i/4/w)]}
       if(d>3)diff++
       if(d>0)small++
     }
     rows.push({n,info,v,q,diff,small,max,peak})
   }
 }finally{for(const o of ponds)o.userData.view.full=false}
 return rows
}

// Each pass starts at a route end. Drive the same steering, W input,
// grounded motion and collision handling as a visitor. Never set position
// during a pass. Report rejected movement, wrong turns and step heights.
()=>{
 const {nav,site}=campus,{levelAt,walkable,S}=site,{s}=nav,rows=[]
 for(const fps of [30,60,144]){
  for(const id of [22,23,24,25,26])for(const back of [false,true]){
   const trail=nav.trails[id],length=trail.length
   const result={id,back,fps,steps:0,up:0,down:0,rejected:0,maxStep:0,maxEye:0,offCourse:0,stuck:null}
   const at=d=>trail.at(back?length-d:d)
   const frame=1/fps
   if(!nav.land(...at(0),0))throw new Error('无法落地 '+id)
   const gap=(p)=>Math.hypot(p[0]-s.x,p[1]-s.z)
   nav.keys.add('KeyW')
   let d=0,prev=levelAt(s.x,s.z),eye=s.y,frames=0
   while(gap(at(length))>.137&&frames<fps*(length/1.95+2.5)){
     let nearest=gap(at(d)),here=d
     for(let j=.03;j<.353;j+=.03){
       const delta=gap(at(Math.min(length,d+j)))
       if(delta<nearest){nearest=delta;here=Math.min(length,d+j)}
     }
     d=here
     result.offCourse=Math.max(result.offCourse,nearest)
     const [x,z]=at(d+.389)
     s.yaw=Math.atan2(x-s.x,s.z-z)
     nav.update(frame);frames++
     const height=levelAt(s.x,s.z),dy=height-prev
     if(!s.grounded||!walkable(s.x,s.z,prev))result.rejected++
     if(Math.abs(dy)>.12){
       result.steps++
       if(dy>0)result.up++
       else result.down++
     }
     result.maxStep=Math.max(result.maxStep,Math.abs(dy))
     result.maxEye=Math.max(result.maxEye,Math.abs(s.y-eye))
     eye=s.y;prev=height
     if(frames>15&&s.speedMps<.1){result.stuck=[s.x,s.z,d];break}
   }
   nav.keys.delete('KeyW')
   result.residual=gap(at(length))
   result.frames=frames
   result.pass=result.rejected===0&&!result.stuck&&result.residual<.15&&result.offCourse<.426&&result.maxStep<.191&&
      (id!==22||result.steps===45&&(back?result.down:result.up)===0)&&
      (![23,24].includes(id)||result.maxEye<.00001&&Math.abs(prev-S)<.00001)
   rows.push(result)
  }
 }
 return rows
}

// The camera resolution is never adjusted in either manual quality mode.
// One slow two-second window protects controls. Recovery requires three
// stable windows and has a separate cooldown so the two rules cannot race.
export function autoQuality(){
 let elapsed=0,frames=0,stable=0,cooldown=0,slow=0,worst=0
 const output={factor:1,fps:0,drops:0,recoveries:0}
 function reset(){
  elapsed=frames=stable=slow=cooldown=worst=0
  output.factor=1
 }
 function sample(dt,automatic){
  if(dt<=0||!Number.isFinite(dt))return false
  elapsed+=dt
  frames++
  worst=Math.max(worst,dt)
  if(dt>.05)slow++
  if(elapsed<2)return false
  const fps=output.fps=frames/elapsed
  const healthy=fps>=34&&slow/frames<.05
  cooldown=Math.max(0,cooldown-elapsed)
  // A single long operation (photo/reload) is not sustained overload.
  const overloaded=frames>=3&&(frames-1)<23*(elapsed-worst)
  elapsed=frames=slow=worst=0
  if(!automatic)return false
  stable=healthy?stable+1:0
  if(overloaded&&output.factor===1&&cooldown===0){
   output.factor=.74;output.drops++;stable=0
   return true
  }
  if(stable>=3&&output.factor<1){
   output.factor=1;output.recoveries++;stable=0;cooldown=6
   return true
  }
  return false
 }
 return {output,reset,sample}
}

import {clamp,mix,levelAt,obstacle,PI} from './site.js'

export const eyeHeight=1.66
export const walkDefaults={sensitivity:100,fov:65,bob:false,footsteps:false}
// Positions in metres. Never integrate the horizontal collision against
// the airborne eye, or a jump could bypass the barrier around the pond.
// Follow the road exactly. Ease only a discrete change between treads.
export function walking(s,keys,stick,preferences,advance){
 const gait={onStep:null}
 let vx=0,vz=0,air=0,vy=0,crouch=0,phase=0,offset=0,impact=0,amplitude=0
 let floor=0,queued=0,manualZoom=false
 function stop(){
  vx=vz=queued=0
  amplitude=phase=0
  stick.crouch=stick.run=false
 }
 function reset(){
  stop()
  air=vy=crouch=impact=offset=0;manualZoom=false
  floor=levelAt(s.x,s.z)
  s.grounded=true;s.crouch=0;s.speedMps=0;s.jumping=false
 }
 function jump(){
  if(s.mode!=='walk')return
  queued=.108
 }
 function zoom(v){manualZoom=true;s.fov=clamp(v,22,90)}
 function field(v){
  preferences.fov=clamp(v,48,88)
  if(s.mode==='walk'){manualZoom=false;s.fov=preferences.fov}
 }
 function integrate(dt,x,z,run){
  const duck=stick.crouch||keys.has('ControlLeft')||keys.has('ControlRight')||keys.has('KeyC')
  crouch=mix(crouch,+duck,1-Math.exp(-dt*14.4))
  const speed=mix(run||stick.run?5.68:2.59,1.18,crouch)
  const mag=Math.hypot(x,z),scale=speed/Math.max(1,mag)
  const c=Math.cos(s.yaw),k=Math.sin(s.yaw)
  const ease=1-Math.exp(-dt*(air>0?7.45:mag?16.2:26.8))
  vx=mix(vx,(c*x+k*z)*scale,ease);vz=mix(vz,(k*x-c*z)*scale,ease)
  const beforeX=s.x,beforeZ=s.z
  if(Math.abs(vx)+Math.abs(vz)>.007)advance(vx*dt,vz*dt)
  const moved=Math.hypot(s.x-beforeX,s.z-beforeZ)
  s.speedMps=moved/dt
  const h=levelAt(s.x,s.z),rise=h-floor
  if(Math.abs(rise)>.029&&air<=0)offset-=rise
  floor=h
  offset=clamp(offset*Math.exp(-dt*18.9),-.226,.226)
  if(queued>0&&air<=0&&!duck){
   if(!obstacle(s.x,s.z,floor+.521,.16)){
    vy=3.53;queued=0
   }
  }
  queued=Math.max(0,queued-dt)
  if(air>0||vy>0){
   // Airborne height references the local floor. Uphill landings are
   // earlier, downhill ones later, with a bounded visual landing impulse.
   const grav=12.49
   air+=vy*dt-.5*grav*dt*dt-rise
   vy-=grav*dt
   if(air>0&&obstacle(s.x,s.z,floor+air,.16)){
    air=Math.max(0,air-.055);vy=Math.min(0,vy)
   }
   if(air<=0){
    air=vy=0
    impact=preferences.bob&&!preferences.reduced?-.049:0
    if(preferences.footsteps)gait.onStep?.(s,1.15,true)
   }
  }
  impact*=Math.exp(-dt*16.6)
  if(!manualZoom&&moved>.0001){
   s.fov=mix(s.fov,preferences.fov,1-Math.exp(-dt*5.8))
   if(Math.abs(s.fov-preferences.fov)<.008)s.fov=preferences.fov
  }
  if(air<=0&&moved>.00005){
   const stride=mix(.851,1.442,clamp((s.speedMps-2.5)/3.12))*(1-.28*crouch)
   phase+=moved/stride
   if(phase>=1){
     phase-=1
     if(preferences.footsteps)gait.onStep?.(s,(.53+.43*clamp(s.speedMps/4.98))*(1-.54*crouch),false)
   }
  }
  amplitude=mix(amplitude,preferences.bob&&!preferences.reduced&&air<=0?clamp(s.speedMps/3.58):0,1-Math.exp(-dt*19))
  const sway=preferences.reduced?0:.026*amplitude*Math.sin(phase*2*PI)
  s.y=floor+offset+eyeHeight-.557*crouch+air+impact+sway
  s.crouch=crouch;s.grounded=air<=0;s.jumping=!s.grounded
 }
 function tick(dt,x,z,run){
  const count=Math.ceil(dt*90)
  for(let i=0;i<count;i++)integrate(dt/count,x,z,run)
 }
 function settling(){
  return queued>0||air>0||Math.abs(vx)+Math.abs(vz)>.007||Math.abs(offset)>.00001||
    Math.abs(impact)>.00001||crouch>.00001||amplitude>.00001
 }
 return Object.assign(gait,{stop,reset,jump,field,zoom,tick,settling,zoomed:()=>manualZoom})
}

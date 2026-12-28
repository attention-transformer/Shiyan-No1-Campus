import {radius,random,onRoad} from './site.js'

// A short filtered noise impulse. There is no recording, music or network
// request. The audio device is opened only when the walker opts in.
export function makeFootfalls(nav,climate,notify){
 let context,noise,master,last=-1
 const rand=random(79888)
 function activate(){
  if(!nav.preferences.footsteps)return
  try{
   if(!context){
    context=new (window.AudioContext||window.webkitAudioContext)()
    master=context.createGain();master.gain.value=.19;master.connect(context.destination)
    noise=context.createBuffer(1,Math.ceil(context.sampleRate*.493),context.sampleRate)
    const a=noise.getChannelData(0)
    for(let i=0;i<a.length;i++)a[i]=rand()*2-1
   }
   if(context.state==='suspended')context.resume().catch(fail)
  }catch{fail()}
 }
 function fail(){
  nav.preferences.footsteps=false
  document.getElementById('footsteps').checked=false
  notify('当前浏览器无法播放脚步声，其他操作可继续使用')
 }
 function puff(t,freq,Q,gain,length){
   const source=context.createBufferSource(),tone=context.createBiquadFilter(),vol=context.createGain()
   source.buffer=noise
   tone.type='bandpass';tone.frequency.value=freq*(.936+.139*rand());tone.Q.value=Q
   vol.gain.setValueAtTime(.0001,t)
   vol.gain.exponentialRampToValueAtTime(gain,t+.0095)
   vol.gain.exponentialRampToValueAtTime(.0001,t+length)
   source.connect(tone);tone.connect(vol);vol.connect(master)
   source.start(t,rand()*.167);source.stop(t+length+.012)
 }
 nav.walker.onStep=(s,power,landing)=>{
  if(context?.state!=='running'||document.hidden)return
  const t=context.currentTime
  if(t-last<.095)return
  last=t
  const wet=climate.state.weather==='rain'
  const snow=climate.state.weather==='snow'
  const grass=radius(s.x,s.z)<36.7&&Math.abs(s.x)<81&&Math.abs(s.z)<37
  const hard=!grass&&!onRoad(s.x,s.z,0,true)
  const base=landing?93:hard?148:grass?84:122
  puff(t,base,.691,power*1.17,.144)
  puff(t+.019,grass?714:hard?1650:1100,.644,power*(hard?.29:.18),.107)
  if(wet||snow||grass)puff(t+.025,wet?3417:snow?2756:4204,.714,power*(snow?.161:.119),.21)
 }
 function switchSound(allowed){
  nav.preferences.footsteps=!!allowed
  if(allowed)activate()
  else if(context?.state==='running')context.suspend().catch(()=>{})
 }
 return {activate,switchSound}
}

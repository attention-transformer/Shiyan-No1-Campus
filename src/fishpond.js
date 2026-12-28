// 4531185 01:18–01:22, 4993715 photo 8, ginkgo field card 45.
// The school's southern pergola pool is a separate object in garden.js.
import {buildStones} from './limestone.js'
import {poolTerrace,raise} from './pool-terrace.js'
import {thicket} from './bamboo.js'
import {pondWater} from './pool-water.js'
import {lawn} from './groundcover.js'
import {stonework} from './stonework.js'
import {PI,TAU,random,H} from './site.js'
import {Pen,stone,stucco,metal,greenery} from './geometry.js'
import {fish,rim,ginkgoGrove} from './fish-plan.js'
import {rimBand} from './garden.js'
import {sedan} from './parking.js'
import {hedgerow} from './roadside.js'
const rand=random(4991131)
const bark='#695240'
function supports(q){
 // Tufts stop at the stone edging and the parking strip.
 lawn(q,-17.912,10.897,4.573,9.63,408,.125,.311)
 lawn(q,-18.83,15.36,6.24,2.13,142,.09,.261)
 lawn(q,-16.347,12.891,3.014,3.62,86,.105,.264)
 for(const [x,z] of [[-16.117,7.125],[-16.51,10.267],[-16.825,12.357],[-16.632,15.442]]){
   q.ball(x,.237,z,1.039,.487,1.031,'#7fa833',greenery,false)
 }
 const u=-16.996,v=6.89
 q.cyl(u,1.822,v,.114,.156,'#2d8283',metal,false)
 q.box(u,1.827,v+.127,.343,.176,.035,'#337e7d',metal,false)
 q.sign('银杏',u,1.826,v+.149,.207,.094,'#eff5dd')

 for(const [u,v,h] of ginkgoGrove.slice(0,4)){
   const p=q.at(u,v,rand())
   for(let j=0;j<3;j++){
     const a=j*TAU/3
     p.beam([.72*Math.cos(a),.027,.72*Math.sin(a)],[.183*Math.cos(a),1.783,.183*Math.sin(a)],.048,'#967953',stucco)
     p.cyl(.183*Math.cos(a),1.691,.183*Math.sin(a),.067,.163,'#3e3e2b')
   }
   p.cyl(0,1.654,0,.19,.115,'#60563d')
 }
 const post=q.at(-13.34,12.645,-.578)
 post.cyl(0,.887,0,.084,1.786,bark,stucco)
 post.cyl(0,.315,0,.102,.63,'#584731')
 for(let s of [-1,1]){
   post.ball(.244*s,1.525+s*.161,0,.652,.296,.066,'#b29771',stucco,false,0,0,s*.161)
   post.ball(.244*s,1.525+s*.161,.018,.614,.265,.052,'#c9af83',stucco,false,0,0,s*.161)
   for(let k of [-1,1])post.beam([.351*s,1.528+s*.167,.051],[.293*s,1.528+s*.167+.045*k,.051],.009,'#553e2e',metal,false,false)
 }
 post.block(0,0,.19,.19,0,1.86)
 const tag=q.at(-18.462,16.319,.049)
 tag.box(0,.318,0,.49,.621,.095,'#73573f')
 tag.ball(0,.63,0,.49,.395,.095,'#73573f')
 for(let x of [-.14,.14])tag.ball(x,.415,.049,.028,.029,.017,'#e6dabf',metal,false)
 tag.block(0,0,.52,.14,0,.79)
}
function banks(q){
 // Rose granite coping and joints along the pool, no board crossing the water.
 rimBand(q,rim,.286,-.516,.797,'#bbaba4')
 rimBand(q,rim,.388,.263,.058,'#d5b2a0')
 for(let k=0;k<rim.length;k++){
  const a=rim[k],b=rim[(k+1)%rim.length],angle=Math.atan2(b[1]-a[1],b[0]-a[0])
  const d=Math.hypot(a[0]-b[0],a[1]-b[1])
  const p=q.at((a[0]+b[0])*.5,(a[1]+b[1])*.5,angle)
  p.block(0,0,d+.061,.352,-.62,.39)
  p.box(-d*.495,.141,.144,.008,.262,.007,'#796a65',stone,false)
  p.box(-d*.495,.321,0,.008,.002,.358,'#978079',stone,false)
 }
 // Block the inside as well: switching from flight to walk finds a dry spot.
 for(let u=-13.82;u<14.973;u+=.429){
   const vals=[]
   for(let i=0;i<rim.length;i++){
     const [x,z]=rim[i],[a,b]=rim[(i+1)%rim.length]
     if((x<=u&&u<a)||(a<=u&&u<x))vals.push(z+(u-x)*(b-z)/(a-x))
   }
   vals.sort((a,b)=>a-b)
   for(let i=0;i<vals.length-1;i+=2)q.block(u,(vals[i]+vals[i+1])*.5,.456,vals[i+1]-vals[i],-.62,.43)
 }
}
function gardenEdge(q){
 const grass=['#426327','#567730','#689241'],purples=['#622e35','#8d4c45','#712935']
 for(const [x,z,w,h] of [[4.1,-13.15,3.917,1.561],[8.069,-14.826,4.34,1.611],[12.4,-14.12,4.816,1.916],[14.75,-12.11,3.127,2.12],[15.647,-9.46,3.486,1.761],[17.566,-7.012,3.625,2.307],[19.23,-2.481,1.632,1.255],[-3.12,-7.11,1.839,1.61]]){
  for(let i=0;i<7;i++)q.ball(x+(rand()-.5)*w,h*(.571+.22*rand()),z+(rand()-.5)*2.386,1.24+rand()*.976,h*(.946+rand()*.416),1.483+rand(),grass[i%3],greenery)
 }
 const path=[[-15.96,2],[-15.414,5.54],[-14.677,8.34],[-14.017,11.483],[-13.671,14.238],[-14.091,16.683],[-16.91,17.794],[-21.42,18.62],[-22.332,18.38]]
 for(let i=0;i<path.length-1;i++){
  const [x,z]=path[i],[a,b]=path[i+1],d=Math.hypot(x-a,z-b)
  q.box((x+a)/2,.038,(z+b)/2,d+.061,.125,.126,'#b5b4a2',stone,true,Math.atan2(b-z,a-x))
 }
 for(let i=-3;i<=0;i++){
  const t=q.at(-10.84+(i+.5)*2.611,22.426+.145*(10.84-(i+.5)*2.611),-.145,.018)
  sedan(t,['#c4c9cc','#f3f4ef','#52565a','#f9f7ee'][i+3],i%3===0)
  if(i<1)hedgerow(t.at(0,-3.12),2.612,1.47,.64,i%2?purples:grass,false)
 }
}
export async function highPond(asset){
 const site=new Pen(fish,H),q=site.at(0,0,0,raise)
 pondWater(q);banks(q);buildStones(q)
 supports(site);gardenEdge(site);thicket(q)
 const furnishing=poolTerrace(site,asset)
 const {rock,sprout}=await stonework()
 for(const [u,v,h] of [[-11.611,2.15,.911],[-12.368,3.161,.45],[-9.937,.17,1.473],[-7.153,-1.41,.707],[-5.15,-3.831,2.09],[-5.06,-4.691,1.02],[-2.8,-5.105,2.032],[.25,-7.952,2.46],[10.811,-10.281,.552],[13.39,-6.303,.625]]){
   for(let j=0;j<4;j++)sprout(q,u+(rand()-.5)*.818,v+(rand()-.5)*.396,h-.139+rand()*.147,.558+rand()*.611)
 }
 for(let j=0;j<36;j++){
  let u=-12.18+rand()*6.1,v=2.955-(u+12.6)*.856
  rock(q,u,v,.321+rand()*.089,.562+rand()*.713,.54+rand()*.52,.231+rand()*.388,1.02)
 }
 await furnishing
}

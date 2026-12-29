import test from 'node:test'
import assert from 'node:assert/strict'
import {grades} from '../qa/grade-scan.mjs'
import {ground,roads,H,S,northGate,ridge} from '../src/site.js'
import {fish,rim} from '../src/fish-plan.js'
import {trails} from '../src/trails.js'
import {dailyTimes,daylightAt} from '../src/sun.js'

for(const [index,name,middle,across,slope] of [
  // The 13.8 m climb now ends at the gate after 88 m instead of 150 m.
  // At bends a lateral sample reaches an adjacent section first.
  [1,'南校门至操场',.021,.151,.166],
  [0,'操场至北区',.031,.066,.163],
  [8,'体育馆支路',.067,.14,.129]
])test(name+'的路床和人行高度',()=>{
 const g=grades(index,.1)
 assert.ok(g.centre<middle,g.centre)
 assert.ok(Math.max(g.high,-g.low)<across,JSON.stringify(g))
 for(const {section,steepest,reversed} of g.limits){
   const forecourt=index===0&&section>=25
   if(index===1){
     const design=[0,0,.154,4.44/27,3.94/24,3.88/27,0,0,0,0]
     const localMax=Math.max(...design.slice(section-1,section+2))
     assert.ok(steepest<=localMax+.001,JSON.stringify({section,steepest}))
   }
   const limit=forecourt?(section===25?.181:section>=29?.217:.095):slope
   assert.ok(steepest<limit,JSON.stringify({section,steepest,limit}))
   // A triangular interpolation has one off-axis cell straddling the
   // summit. It may shift the analytic peak by a fraction of a millimetre.
   if(index===0&&section===26)assert.ok(reversed<.0013,reversed)
   else assert.equal(reversed,0)
 }
 const samples=[]
 const meter=roads[index].pts
 for(let i=1;i<meter.length;i++){
   const [x0,z0]=meter[i-1],[x1,z1]=meter[i]
   let n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.1)
   for(let k=0;k<=n;k++){
     const t=k/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,y=ground(x,z)
     samples.push({x,z,y,i,k})
   }
 }
 const top=index===0?assertSingleCrest(samples):0
 if(index!==0)checkMonotone(samples,top)
})
function checkMonotone(samples,top){
 for(let j=1;j<samples.length;j++){
   const {y,i,k}=samples[j],d=(y-samples[j-1].y)*(j<=top?1:-1)
   assert.ok(d>=-1.e-6,`路段 ${i}，第 ${k} 点，反坡 ${d} m`)
 }
}
function assertSingleCrest(samples){
 const top=samples.reduce((a,p,n)=>p.y>samples[a].y?n:a,0)
 const {x,z,y}=samples[top]
 assert.ok(Math.abs(-x-z-436)<.1&&Math.abs(y-H-19.45)<.00024,JSON.stringify({x,z,y}))
 checkMonotone(samples,top)
 return top
}
test('从保安室到石碑微升，出北校门外向下，两条分流道连续无凹坑',()=>{
 for(const u of [-1.94,0,1.93]){
   const gate=ground(...northGate(u,0))
   assert.ok(Math.abs(gate-H-18.91)<.062)
   let prev=gate
   for(let k=1;k<=118;k++){
     const y=ground(...northGate(u,k*.1))
     assert.ok(y<prev-1e-5,JSON.stringify({u,k,y,prev}))
     prev=y
   }
   assert.ok(prev<gate-1.56)
   prev=gate
   for(let k=1;k<=136;k++){
     const y=ground(...northGate(u,-k*.1))
     assert.ok(y>=prev-1e-6,JSON.stringify({u,k,y,prev}))
     prev=y
   }
   assert.ok(prev>gate+.43&&prev<gate+.607)
 }
 for(const [id,direction] of [[9,-1],[16,1]]){
   const lane=trails[id],samples=[]
   let divided=0
   for(let k=0;k<=Math.ceil(lane.length/.034);k++){
     const [x,z]=lane.at(k*.034),y=ground(x,z)
     samples.push({x,y,z,k,i:id})
     const t=-x-z
     if(t>195&&t<403&&x< -192){
       const p=ridge.sample(x,z)
       assert.ok(p&&direction*p.d>1.35&&direction*p.d<2.46,JSON.stringify({x,z,d:p?.d}))
       divided++
     }
   }
   assert.ok(divided>4400)
   assertSingleCrest(samples)
   assert.ok(samples.some(p=>Math.abs(p.y-H)<1.e-6))
 }
})
test('坡道交叉口和真实几何采样在同一坐标系中',()=>{
 assert.equal(ground(0,0),0)
 assert.equal(ground(-206,-60),H)
 assert.equal(ground(...roads[1].pts.at(-1).slice(0,2)),S)
 assert.equal(ground(14.45,156.01),S)
})
test('图 8 推拉门到鱼塘、花园保持连续平路，路缘无残留台阶',()=>{
 for(let i=0;i<=144;i++){
   for(let j=0;j<=32;j++){
     const x=11.8+.1*i,z=148.3+.1*j
     assert.equal(ground(x,z),S)
   }
 }
 for(let n=0;n<=128;n++){
   const [x,z]=trails[23].at(trails[23].length*n/128)
   assert.equal(ground(x,z),S)
 }
 for(let n=0;n<=128;n++){
   const [x,z]=trails[24].at(trails[24].length*n/128)
   assert.equal(ground(x,z),S)
 }
})
test('自动导览过门和入园转弯连续，身体和地面保持相同高度',()=>{
 for(const [id,limit] of [[9,42],[16,35],[22,63],[23,46],[24,41]]){
   const route=trails[id]
   let prev
   for(let i=0;i<=Math.floor(route.duration*60);i++){
     const t=i/(60*route.duration)
     const [x,y,z,yaw,pitch,d]=route.pose(t)
     assert.ok([x,y,z,yaw,pitch].every(Number.isFinite))
     if(id===23||id===24)assert.ok(Math.abs(y-S-1.66)<1e-6)
     if(prev!==undefined){
       const turn=Math.abs(Math.atan2(Math.sin(yaw-prev),Math.cos(yaw-prev)))
       assert.ok(turn*60*180/Math.PI<=limit,route.name+'，路程 '+d)
     }
     prev=yaw
   }
 }
})
test('高三部鱼池是闭合的不自交多边形，沿池路线不下水',()=>{
 const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])
 const edges=rim.map((v,i)=>[v,rim[(i+1)%rim.length]])
 for(let i=0;i<edges.length;i++){
   const [a,b]=edges[i]
   for(let j=i+2;j<edges.length;j++){
    const [c,d]=edges[j]
    assert.ok(cross(c,d,a)*cross(c,d,b)>=0||cross(a,b,c)*cross(a,b,d)>=0)
   }
 }
 const route=trails.find(t=>t.name.includes('鱼池'))
 assert.ok(route.length>23)
 for(let t=0;t<=route.length;t+=.07){
  const [x,z]=fish.back(...route.at(t))
  let n=0
  for(let [[u,v],[a,b]] of edges){
    if((v>z)!==(b>z)&&x<u+(a-u)*(z-v)/(b-v))n++
  }
  assert.equal(n%2,0)
 }
})
test('四季每天 1440 分钟的太阳高度和光照插值均有效',()=>{
 for(let season of ['spring','summer','autumn','winter']){
   let times=Object.values(dailyTimes(season))
   assert.equal(times.length,6)
   assert.deepEqual([...times].sort((a,b)=>a-b),times)
   for(let i=0;i<1440;i++){
     const a=daylightAt(season,i)
     assert.ok([...a.light,a.elevation,a.night,a.k,a.lights].every(Number.isFinite))
     assert.ok(a.k>=0&&a.k<=1&&a.night>=0&&a.night<=1)
   }
 }
})

test('高三部鱼池整圈、池心和题石处都露出水面，坡道仍走上层',()=>{
 const terrace=(u,v)=>{
  const [x,z]=fish(u,v)
  assert.ok(Math.abs(ground(x,z)-H)<1e-6,'池底被坡地遮住 '+[u,v])
 }
 terrace(-3.37,-4.15)
 for(const [u,v] of rim){
   for(let i=1;i<=12;i++)terrace(u*i/12,v*i/12)
 }
 let rows=0
 for(const s of ridge.sections){
   if(s.t<256||s.t>298)continue
   rows++
   for(const d of [-5,0,2,5]){
     const [x,y,z]=s.point(d)
     assert.ok(Math.abs(ground(x,z)-y)<1e-6&&y>H+3)
   }
 }
 assert.ok(rows>10)
})

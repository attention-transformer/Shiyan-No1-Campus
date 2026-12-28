import test from 'node:test'
import assert from 'node:assert/strict'
import {grades} from '../qa/grade-scan.mjs'
import {gym,ground,S} from '../src/site.js'
import {atGrade,railOffset,railCap} from '../src/ascent-plan.js'
import {poolPlan,waterRows,lipWidth,poolLocal,localToGarden,palm,stairHalf,wallTop,copingY} from '../src/wisdom-plan.js'
import {westU,innerU,backTurn,sideLevel,flankWay} from '../src/sidewalk-plan.js'
import {lawnBounds,throughGrass,smallTrees,walkWidth,flowers} from '../src/teaching-garden-plan.js'
import {streetCenter,stallEdges,tentSpan,tentLength} from '../src/shelter-plan.js'

const area=outline=>Math.abs(outline.reduce((s,[x,z],i)=>{
 const [u,v]=outline[(i+1)%outline.length]
 return s+.5*(x*v-z*u)
},0))
const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v)
const orientation=([x,z],[u,v],[a,b])=>(u-x)*(b-z)-(v-z)*(a-x)
function simple(points){
 for(let i=0;i<points.length-1;i++)for(let j=i+2;j<points.length-1;j++){
   const a=points[i],b=points[i+1],c=points[j],d=points[j+1]
   assert.ok(orientation(a,b,c)*orientation(a,b,d)>=0||orientation(c,d,a)*orientation(c,d,b)>=0,
     '交叉边 '+[i,j])
 }
}
test('智苑池岸贴临路围栏内沿，在苏铁盆边收住，池岸不穿楼梯',()=>{
 const f=atGrade(94,railOffset),v=atGrade(93.8,railOffset)
 const edge=poolPlan.map(localToGarden)
 const span=Math.min(...edge.map(p=>orientation(f,v,gym(...p))/distance(v,f)))-railCap/2-lipWidth/2
 assert.ok(Math.abs(span)<.003,span)
 const end=Math.min(...poolPlan.map(o=>distance(o,poolLocal(palm))))-.45-lipWidth/2
 assert.ok(end>-.01&&end<.1,end)
 assert.ok(edge.every(([u])=>u+lipWidth/2< -stairHalf))
 assert.ok(copingY<wallTop&&wallTop-copingY<.18)
})
test('池岸贴栏不会把车道外缘往下拉，按全宽扫到两边路缘',()=>{
 const scan=grades(1,.025,.5)
 assert.ok(scan.low>-.067&&scan.high<.15,JSON.stringify(scan.segments))
 assert.ok(scan.ds<.166&&scan.reverse<1e-7,JSON.stringify(scan.limits))
 for(const p of poolPlan)assert.ok(ground(...gym(...localToGarden(p)))-S<.1)
})
test('两弯水面连续无交叉，沿弧线的碰撞片覆盖池面',()=>{
 simple(poolPlan.concat([poolPlan[0]]))
 const original=30.102626
 const size=area(poolPlan)
 assert.ok(size>2.4*original&&size<3*original)
 const rows=waterRows()
 assert.ok(rows.every(([x,z,w,d])=>[x,z,w,d].every(Number.isFinite)&&w>0&&d>0))
 assert.ok(Math.abs(rows.reduce((s,[x,z,w,d])=>s+w*(d-.003),0)-size)<.4)
})
test('球馆旁小道逐步高出车道，到体育馆前接左侧楼梯',()=>{
 let gap=0
 for(let v=-19;v<=32;v+=1){
   const u=v<backTurn?westU:innerU,[,z]=gym(u,v)
   const delta=sideLevel(v)-ground(9.6,z)
   assert.ok(delta>gap,[v,delta,gap])
   gap=delta
 }
 assert.ok(gap>4)
 const points=flankWay.filter(([,v])=>v>38&&v<46)
 assert.ok(points.length>=3&&points.every(([u])=>u<0))
 assert.ok(points[0][0]<-15&&points.at(-1)[0]>-stairHalf)
})
test('教学楼之间仅有一条窄弯路，连接草坪两端，树与路面分开',()=>{
 const [l,r,t,b]=lawnBounds
 assert.ok(throughGrass[0][1]>b&&throughGrass.at(-1)[1]<t)
 assert.ok(throughGrass.every(([x])=>x>l&&x<r))
 assert.ok(walkWidth<1.31&&walkWidth>.73)
 assert.ok(throughGrass.some(([x],i)=>i&&x>throughGrass[i-1][0])&&throughGrass.some(([x],i)=>i&&x<throughGrass[i-1][0]))
 simple(throughGrass)
 for(const tree of smallTrees){
   assert.ok(tree[2]<7)
   for(const p of throughGrass)assert.ok(distance(p,tree)>1+walkWidth/2)
 }
 assert.ok(flowers.length>0)
})
test('生活区棚布四边与两楼净空对齐',()=>{
 const [u,v]=streetCenter
 const extents=[u-tentSpan/2,u+tentSpan/2,v-tentLength/2,v+tentLength/2]
 assert.ok(extents.every((a,i)=>Math.abs(a-stallEdges[i])<1e-6))
 assert.ok(tentSpan>13&&tentLength>15)
})

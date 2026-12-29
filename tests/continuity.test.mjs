import test from 'node:test'
import assert from 'node:assert/strict'
import {readdir,readFile} from 'node:fs/promises'
import {PerspectiveCamera,Vector3} from 'three'
import {original} from './entries-321.mjs'
import {area,createNavigator,stops,tour} from '../src/navigation.js'
import {readStart} from '../src/visit-session.js'
import {autoQuality} from '../src/quality.js'
import {frame,random} from '../src/coordinates.js'
import {south,H,S} from '../src/site.js'
import {trails} from '../src/trails.js'
import stations from '../assets/stations.json' with {type:'json'}

test('雕塑镜头的中段与前景树池保持距离，仍然对准原来的双人像',()=>{
 // The old midpoint ran through foliage. This independent clearance
 // protects the full path, not just the start and end of the shot.
 const nav=createNavigator(new PerspectiveCamera(55,16/9))
 nav.guide(1)
 nav.s.paused=true
 for(let i=0;i<=120;i++){
  nav.s.progress=i/121
  nav.update(0)
  const [x,z]=south.back(nav.s.x,nav.s.z)
  const [a,b]=south.back(nav.s.look[0],nav.s.look[2])
  assert.ok(Math.hypot(a-4.35,b-57.65)<.01)
  assert.ok(Math.hypot(x-9.94,z-68.97)>3.55,'被树冠遮挡 '+i)
  assert.ok(Math.hypot(x-a,z-b)>8.4,'雕塑被裁切 '+i)
 }
})

for(const [type,names] of Object.entries({
 place:stops.map(s=>s.name),walk:trails.map(s=>s.name),
 shot:tour.map(s=>s[0]),match:Object.keys(stations)
})){
 test('3.2.1 公开入口的编号和原名保持对应 · '+type,()=>{
  assert.deepEqual(names.slice(0,original[type].length),original[type])
  const first=Number(type==='match')
  for(let i=0;i<names.length;i++){
   const id=i+first
   assert.deepEqual(readStart('#'+type+'='+id),{type,id})
  }
  assert.equal(readStart('#'+type+'='+(names.length+first)),null)
 })
}
test('首页和错误编号有明确状态，负数和多段参数不能落到其他路线',()=>{
 assert.deepEqual(readStart(''),{type:'home'})
 for(const hash of ['#match=0','#walk=-1','#shot=1a','#place=1&walk=1','#walk=','#place=NaN','#constructor=1'])assert.equal(readStart(hash),null)
})

const navigator=()=>{
 const nav=createNavigator(new PerspectiveCamera(53,16/9,.15,3600))
 nav.home()
 return nav
}
test('连续按导览 20 次，保持当前路线、速度和位置',()=>{
 const n=navigator()
 n.follow(9);n.s.speed=1.5;n.update(.9)
 const before={...n.s}
 for(let i=0;i<20;i++)n.mode('tour')
 assert.deepEqual(n.s,before)
 n.mode('fly');n.shift(2,1,1)
 n.mode('tour')
 assert.equal(n.s.route,9)
 assert.equal(n.s.speed,1.5)
 assert.equal(n.s.progress,before.progress)
})
test('打断镜头后能接着移动，回到原镜头时不继承按键',()=>{
 const n=navigator()
 n.guide(3);n.update(1)
 n.keys.add('KeyW')
 n.update(.03)
 assert.ok(n.keys.has('KeyW'))
 assert.equal(n.s.mode,'fly')
 n.keys.delete('KeyW');n.toggleTour()
 assert.equal(n.s.step,3)
 assert.ok(n.s.progress>0)
 assert.equal(n.keys.size,0)
})
test('撤销一次跳转和沿路退回各自保留状态',()=>{
 const n=navigator()
 n.visit(13)
 n.keys.add('KeyW')
 for(let i=0;i<60;i++)n.update(.02)
 assert.ok(n.canBack())
 const a=n.snapshot()
 n.visit(66)
 assert.ok(!n.canBack())
 assert.ok(n.restore(a))
 assert.equal(n.s.x,a.pose.x)
 assert.equal(n.s.z,a.pose.z)
 assert.equal(n.keys.size,0)
 assert.ok(n.back())
 assert.notEqual(n.s.z,a.pose.z)
})
test('恢复中的导览停在原地，无效记录不能破坏当前位置',()=>{
 const n=navigator()
 n.follow(28);n.update(.86)
 const a=n.snapshot()
 n.home();assert.ok(n.restore(a))
 assert.equal(n.s.paused,true)
 n.update(1);assert.equal(n.s.progress,a.pose.progress)
 for(const bad of [{x:NaN},{route:999},{step:-1},{step:'1'},{speed:9},{y:1e6},{look:[0,1]},{progress:1.001}]){
  assert.equal(n.restore({...a,pose:{...a.pose,...bad}}),false)
  assert.equal(n.s.route,28)
 }
})
test('损坏的路线书签或脚步历史不会覆盖有效的相机',()=>{
 const n=navigator()
 n.follow(5);n.update(.28);n.mode('fly')
 const a=n.snapshot()
 for(const bad of [{steps:null,interrupted:{}},{interrupted:{...a.interrupted,route:99}},{steps:[{}]},{steps:[[1,NaN]]}]){
  assert.equal(n.restore({...a,...bad}),false)
  assert.deepEqual(n.snapshot(),a)
 }
 n.visit(41)
 assert.equal(n.restore(a),true)
 n.toggleTour()
 assert.equal(n.s.route,5)
})
test('单次慢操作不触发自动降档',()=>{
 const q=autoQuality()
 for(let i=0;i<32;i++)q.sample(1/60,true)
 q.sample(1.51,true)
 assert.equal(q.output.drops,0)
})
test('自动画质只在持续低帧后降档，恢复时有冷却，手动选择始终优先',()=>{
 const q=autoQuality()
 function sample(seconds,rate,automatic=true){
  for(let i=0;i<seconds*rate;i++)q.sample(1/rate,automatic)
 }
 sample(3,14);assert.equal(q.output.factor,.74)
 sample(4,60);assert.equal(q.output.factor,.74)
 sample(5,60);assert.equal(q.output.factor,1)
 sample(2,14);assert.equal(q.output.drops,1)
 q.reset();sample(7,10,false)
 assert.equal(q.output.factor,1)
 assert.equal(q.output.drops,1)
 assert.equal(q.output.recoveries,1)
})
test('局部坐标可逆，种子随机序列不因抽取工具而变化',()=>{
 const q=frame(-322.26,-134.56,1.12).at(-.1,3,.3)
 const v=q.back(...q(21,-7))
 assert.ok(Math.abs(v[0]-21)<1e-9&&Math.abs(v[1]+7)<1e-9)
 const next=random(615)
 let seed=615
 for(let i=0;i<1000;i++){
  seed=(1664525*seed+1013904223)%4294967296
  assert.equal(next(),seed/4294967296)
 }
})
test('五处容易混同的地点按原坐标命名',()=>{
 for(const i of [28,41,66,67,75]){
  const p=stops[i]
  assert.equal(area(p.x,p.z),original.place[i],String(i))
 }
})
test('应用源码的静态相对导入保持无环',async()=>{
 const root=new URL('../src/',import.meta.url)
 const files=(await readdir(root)).filter(n=>n.endsWith('.js'))
 const graph=new Map()
 for(const name of files){
  const src=await readFile(new URL(name,root),'utf8')
  const refs=[...src.matchAll(/^(?:import|export)\s+(?:[^'";]*?\bfrom\s*)?['"]\.\/([^'"]+\.js)['"]/gm)]
  graph.set(name,refs.map(match=>match[1]))
 }
 const done=new Set()
 function visit(node,path=[]){
  if(done.has(node))return
  assert.ok(!path.includes(node),[...path,node].join(' → '))
  for(const child of graph.get(node))visit(child,[...path,node])
  done.add(node)
 }
 for(const name of files)visit(name)
 assert.ok(graph.get('ascent.js').includes('road-lamp.js'))
})

test('手机和常见横屏的入口、题字都在镜头内，保留共同落脚点',()=>{
 for(const aspect of [.38,390/844,1,1.14,4/3,1.6,16/9,2.15]){
  const camera=new PerspectiveCamera(55,aspect)
  const n=createNavigator(camera)
  function inFrame(x,z,y){
    const p=new Vector3(x,y,z).project(camera)
    assert.ok(Math.abs(p.x)<.97&&Math.abs(p.y)<.9&&p.z<1,
       [aspect,x,z,y,p.x,p.y].join(' '))
  }
  const stone=k=>inFrame(-27.442+k*1.56,49.675-.56*k,1.31)
  function place(i){
    assert.equal(n.visit(i),true)
    n.update(0)
    assert.equal(n.s.x,stops[i].x)
    assert.equal(n.s.z,stops[i].z)
  }
  for(const k of [-1,1]){
   place(3);inFrame(...south(-59.53+3*k,56.57-2.78*k),S+8.38)
   place(9);inFrame(...south(30.58,64.54+3.3*k),S+3.585)
   place(47);stone(k)
   place(55)
   inFrame(-146.213+2.864*k,-48.49,H+2.746)
   inFrame(-139.62,-43.932+1.8*k,H+2)
   place(57);inFrame(-170.677+k*2,-24.848,H+3.31)
   n.guide(6);n.s.paused=true
   for(let i=0;i<60;i++){n.s.progress=i/60;n.update(0);stone(k)}
  }
 }
})

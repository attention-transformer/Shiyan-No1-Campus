import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {createNavigator} from '../src/navigation.js'
import {ground,roads} from '../src/site.js'
import {eyeHeight} from '../src/walking.js'

const create=()=>createNavigator(new PerspectiveCamera(60,16/9,.115,3600))
function advance(nav,duration,fps){
 for(let i=0;i<Math.round(duration*fps);i++)nav.update(1/fps)
}
for(const fps of [30,60,144]){
 test('从坡下到坡顶，镜头不随帧率下陷或抖动 · '+fps+'fps',()=>{
  const nav=create(),{s,keys}=nav
  const path=roads[1].pts.slice(1,8).reverse()
  assert.ok(nav.land(...path[0].slice(0,2),0))
  keys.add('KeyW');keys.add('ShiftLeft')
  let lowest=1e10,maxGap=0,steps=0
  for(const [x,z] of path.slice(1)){
   for(let i=0;i<fps*8;i++){
    const d=Math.hypot(x-s.x,z-s.z)
    if(d<.24)break
    const before=s.y
    s.yaw=Math.atan2(x-s.x,s.z-z);nav.update(1/fps)
    maxGap=Math.max(maxGap,Math.abs(s.y-ground(s.x,s.z)-eyeHeight))
    lowest=Math.min(lowest,s.y-before);steps++
   }
   assert.ok(Math.hypot(x-s.x,z-s.z)<.24,JSON.stringify([x,z,s]))
  }
  assert.ok(maxGap<1e-5,maxGap)
  assert.ok(lowest>=-1.e-6,lowest)
  assert.ok(steps/fps>26&&steps/fps<28,steps/fps)
  keys.clear();advance(nav,1,fps)
  const still=[s.x,s.y,s.z]
  advance(nav,3,fps)
  assert.deepEqual([s.x,s.y,s.z],still)
 })
}
test('跳跃、着地、蹲下再站起没有多余高度和惯性',()=>{
 const nav=create(),{s,keys}=nav
 nav.visit(13)
 const height=s.y
 nav.walker.jump();let apex=height
 for(let i=0;i<90;i++){
  nav.update(1/90);apex=Math.max(apex,s.y)
 }
 assert.ok(apex-height>.49&&apex-height<.51)
 assert.ok(s.grounded&&Math.abs(s.y-height)<1e-6)
 keys.add('KeyC');advance(nav,1,60)
 assert.ok(Math.abs(s.y-height+.557)<1e-5)
 nav.walker.jump();advance(nav,.3,60);assert.ok(s.grounded)
 nav.clear();advance(nav,1,60)
 assert.ok(Math.abs(s.y-height)<1e-5)
})
test('直走和斜走速度一致，复位不会继承上一个地点的速度',()=>{
 const walk=keys=>{
   const nav=create(),{s}=nav
   nav.visit(13)
   const {x,z}=s
   keys.forEach(x=>nav.keys.add(x));advance(nav,.85,60)
   const d=Math.hypot(x-s.x,z-s.z)
   nav.visit(41)
   const next=[s.x,s.y,s.z]
   advance(nav,1,60)
   assert.deepEqual([s.x,s.y,s.z],next)
   return d
 }
 assert.ok(Math.abs(walk(['KeyW'])-walk(['KeyW','KeyA']))<.0001)
})


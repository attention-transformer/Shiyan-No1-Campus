import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {garage,garageFloor,garageBarrier,sheltered,bayAxes,facePosts,portal,onPortal} from '../src/garage-plan.js'
import {lotLevel,lotStartZ} from '../src/lot-plan.js'
import {base,block,levelAt,H,obstacle,indexWalls} from '../src/site.js'
import {area,createNavigator,stops} from '../src/navigation.js'
import {eyeHeight} from '../src/walking.js'

const {west,east,mid,stop,front,back,deck}=garage
const makeNav=()=>createNavigator(new PerspectiveCamera(65,16/9,.115,3600))
garageBarrier({block:(...args)=>block(base,...args)},H)
indexWalls()

test('球场下车库与前场接平，库内向下，雨雪只避开顶板下方',()=>{
 assert.equal(garageFloor(lotStartZ),lotLevel)
 assert.equal(garageFloor(front),levelAt(mid,stop))
 let last=lotLevel
 for(let z=front;z>back;z-=.1){
   const h=garageFloor(z)
   assert.ok(h<=last&&last-h<.02)
   last=h
   assert.ok(sheltered(mid,h+eyeHeight,z))
   assert.ok(!sheltered(mid,H,z))
   assert.equal(levelAt(mid,z),H)
 }
 assert.ok(lotLevel-last>1)
 assert.ok(deck<H&&!sheltered(mid,lotLevel+1,stop))
 assert.ok(!sheltered(east+1,lotLevel+1,front-1))
})
test('单个入口设空气墙，两边实墙封闭，外侧通道连续',()=>{
 assert.ok(stop>front)
 assert.equal(facePosts.length,bayAxes.length+1)
 assert.ok(portal.width>6.5&&portal.width<9.2)
 assert.equal(onPortal(mid),true)
 assert.equal(bayAxes.filter(onPortal).length,1)
 assert.ok(front-back>=50)
 for(let x=west;x<=east;x+=.05){
   for(const h of [lotLevel,lotLevel+.5,lotLevel+2,garage.soffit]){
     assert.equal(obstacle(x,stop,h,0)?.type,onPortal(x)?'garage':'garage-wall')
   }
   assert.equal(obstacle(x,stop,H),undefined)
   assert.equal(obstacle(x,stop+.65,lotLevel),undefined)
 }
})
for(const fps of [30,60,144]){
 test('入口及两侧墙体五点跑、跳、蹲行都不能穿越 · '+fps+'fps',()=>{
   const nav=makeNav()
   for(const x of bayAxes)for(const action of ['sprint','jump','crouch']){
     assert.ok(nav.land(x,stop+1.47,0))
     nav.keys.add('KeyW')
     nav.keys.add(action==='crouch'?'KeyC':'ShiftLeft')
     if(action==='jump')nav.walker.jump()
     for(let i=0;i<fps*2;i++){
       nav.update(1/fps)
       assert.ok(nav.s.z>stop&&nav.s.y<H)
     }
     assert.ok(nav.s.z<stop+.55)
     nav.clear()
     nav.shift(1.11,0)
     assert.ok(Math.abs(nav.s.x-x-1.11)<1e-6)
   }
 })
}
test('低空大步长、斜飞和滚轮不会越界，升到球场之上可通过',()=>{
 const nav=makeNav()
 for(const x of [...bayAxes,west+.12,east-.12])for(const offset of [0,(mid-x)*.4]){
   nav.view([x,lotLevel+eyeHeight,stop+1.59],[x,lotLevel+eyeHeight,back])
   nav.shift(offset,28)
   assert.ok(nav.s.z>stop&&nav.s.z<stop+.52&&nav.s.y<H)
   nav.zoom(-1)
   assert.ok(nav.s.z>stop)
   nav.shift(0,0,9)
   nav.shift(0,8)
   assert.ok(nav.s.y>H&&nav.s.z<front-5)
 }
})
test('区分临街坡道、门外通道、车库边界与上方球场',()=>{
 assert.match(area(-123.47,44.616),/车库旁坡道/)
 assert.match(area(mid,38.8),/车库前场/)
 assert.match(area(mid,stop+.45),/入口止步/)
 assert.match(area(mid+7,stop+.45),/车库前场/)
 assert.match(area(mid,31.2),/屋顶篮球场/)
 assert.equal(area(-67,37),'蓝色跑道')
})
test('原有停车场链接仍落在前场并朝向门洞',()=>{
 const nav=makeNav()
 assert.match(stops[75].name,/地下车库/)
 assert.ok(nav.visit(75))
 assert.equal(nav.s.mode,'walk')
 assert.ok(nav.s.z>stop&&nav.s.y<H)
 nav.shift(0,24)
 assert.ok(nav.s.z>stop&&nav.s.z<stop+.55)
})

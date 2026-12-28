import test from 'node:test'
import assert from 'node:assert/strict'
import {lotWest,lotEast,lotLevel,lotStartZ,lotSurface,aisle,rimZ} from '../src/lot-plan.js'
import {levelAt,roadGrade} from '../src/site.js'
import {garage,garageFloor,portal} from '../src/garage-plan.js'
import {trails} from '../src/trails.js'

test('车库整段沿街接缝和上坡端侧边逐厘米接平',()=>{
 for(let i=0;i<=(lotEast-lotWest)*100;i++){
   const x=lotWest+i/100,z=rimZ(x)
   assert.ok(Math.abs(lotSurface(x,z,roadGrade)-roadGrade(x,z))<1e-7)
   assert.ok(Math.abs(levelAt(x,z+.01)-levelAt(x,z-.01))<.005)
 }
 for(let z=lotStartZ+.01;z<=rimZ(lotWest);z+=.01){
   assert.ok(Math.abs(lotSurface(lotWest,z,roadGrade)-roadGrade(lotWest,z))<1e-7)
 }
})

test('从车道转进中间开口，中心及两侧连续下坡，无反坡或突然下坠',()=>{
 const path=trails[28]
 assert.match(path.name,/从坡道到地下车库/)
 const [x0,z0]=path.at(0),[x1,z1]=path.at(path.length)
 assert.ok(z0>rimZ(x0)&&z1>garage.stop&&z1<garage.stop+1.2)
 assert.ok(Math.abs(x1-(garage.mid+1.76))<.2)
 for(const side of [-1.5,-.85,0,.85,1.5]){
   let last
   for(let i=0;i<=800;i++){
     const d=path.length*i/800,[x,z]=path.at(d)
     // Average the direction over one wheelbase, independent of frame rate.
     const [a,b]=path.at(d-1.35),[c,e]=path.at(d+1.35)
     const k=side/Math.hypot(c-a,e-b),u=x-(e-b)*k,v=z+(c-a)*k
     const h=levelAt(u,v)
     if(last){
       const distance=Math.hypot(u-last.u,v-last.v)
       assert.ok(h<=last.h+1e-6&&last.h-h<=.16*distance,`坡道异常 ${u}, ${v}`)
     }
     last={u,v,h}
   }
 }
})

test('同一门洞内进出两车道全宽接平，路面不抬高遮挡下沿',()=>{
 for(let j=0;j<=240;j++){
   const x=portal.left+portal.width*j/240
   let prev=levelAt(x,rimZ(x))
   assert.ok(prev>lotLevel+.12)
   for(let z=rimZ(x)-.025;z>aisle;z-=.025){
     const h=levelAt(x,z)
     assert.ok(h<=prev+1e-6&&prev-h<.004)
     prev=h
   }
   assert.ok(Math.abs(prev-lotLevel)<.004)
   assert.equal(levelAt(x,garage.stop),garageFloor(lotStartZ))
   assert.equal(levelAt(x,aisle),lotLevel)
 }
})

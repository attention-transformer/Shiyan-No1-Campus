import {InstancedMesh} from 'three'

// The renderer stores these exact 16 float32s. Collect them once at that
// precision in short pages, avoiding a growing array of JS numbers and
// its retained capacity during construction of several hundred batches.
const count=64
export class Placements{
 constructor(){this.length=0;this.pages=[]}
 append(matrix){
  const i=this.length++%count
  if(i===0)this.pages.push(new Float32Array(count*16))
  this.pages[this.pages.length-1].set(matrix.elements,16*i)
 }
 mesh(geometry,material){
  const mesh=new InstancedMesh(geometry,material,this.length)
  const target=mesh.instanceMatrix.array
  let at=0
  for(const page of this.pages){
   target.set(page.subarray(0,target.length-at),at)
   at+=page.length
  }
  this.pages.length=this.length=0
  return mesh
 }
}

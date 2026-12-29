import * as T from 'three'
import asphalt from '../assets/surfaces/asphalt_02.jpg'
import floor from '../assets/surfaces/concrete_floor_02.jpg'
import wall from '../assets/surfaces/concrete_wall_004.jpg'
import grass from '../assets/surfaces/leafy_grass.jpg'
import bark from '../assets/surfaces/bark_willow_02.jpg'
import {roads,clamp} from './site.js'
import {treeBark} from './nature.js'

// Linear masks for road edges and paint. The value at each texel is distance in metres,
// so a 10 cm stripe keeps a clean boundary even at a very shallow viewing angle.
function roadMask(){
 const w=1440,h=1280,half=T.DataUtils.toHalfFloat
 // A byte-quantised centre line used to wobble on oblique streets.
 const data=new Uint16Array(w*h*4).fill(half(1))
 for(let i=0;i<roads.length;i++){
  let r=roads[i],climb=i===1
  if(r.footway)continue
  for(let k=1;k<r.pts.length;k++){
    const width=r.sectionWidths?.[k-1]??(i===9?8.5:i===1&&k>1&&k<8?6.82:r.w)
    const [a,b]=r.pts[k-1],[x,z]=r.pts[k],u=x-a,v=z-b
    const left=Math.floor(2*(Math.min(x,a)+352)),right=Math.ceil(2*(Math.max(x,a)+368))
    const top=Math.floor(2*(Math.min(z,b)+232)),bottom=Math.ceil(2*(Math.max(z,b)+248))
    for(let i=Math.max(0,top);i<Math.min(h,bottom);i++)for(let j=Math.max(0,left);j<Math.min(w,right);j++){
     const X=j*.5-359.75-a,Z=i*.5-239.75-b
     const t=clamp((u*X+v*Z)/(u*u+v*v))
     const d=Math.hypot(X-u*t,Z-v*t),index=(i*w+j)*4
     const R=half(clamp((d-width/2+6)/12))
     if(R<data[index]){
       data[index]=R
       data[index+1]=half(clamp(((X*v-Z*u)/Math.sqrt(u*u+v*v)*20+128)/255))
       data[index+2]=half(clamp((d+2)*25/255))
       data[index+3]=half(climb&&k>1&&k<8?0:1)
     }
    }
  }
 }
 const mask=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType)
 mask.minFilter=mask.magFilter=T.LinearFilter
 mask.needsUpdate=true;return mask
}
export async function materials(uniforms){
 // Keep the uniform cells stable for the material variants that link
 // before the photo decodes. Drawing still waits for all source pixels.
 const loader=new T.TextureLoader()
 uniforms.street={value:null}
 await Promise.all(Object.entries({roadPhoto:asphalt,stonePhoto:floor,blockPhoto:wall,grassPhoto:grass,bark}).map(async([k,source])=>{
  if(k!=='bark')uniforms[k]={value:null}
  const tex=await loader.loadAsync(source)
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=k==='bark'?4:8
  if(k==='bark'){tex.colorSpace=T.SRGBColorSpace;treeBark.map.dispose();treeBark.map=tex;treeBark.color.set(0xf9f9f5)}
  else uniforms[k].value=tex
 }))
 uniforms.street.value=roadMask()
}

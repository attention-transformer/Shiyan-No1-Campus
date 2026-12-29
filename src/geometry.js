import * as T from 'three'
import {Placements} from './instances.js'
import {addSolid} from './visibility.js'
import {fineShade,shadowChunk} from './near-shadow.js'
import {shrubs} from './hedges.js'
import {lightingGLSL,coating} from './lighting.js'
import {base,PI,random,block,localSouthGLSL} from './site.js'
export const scene=new T.Scene(), uniforms={night:{value:0},wet:{value:0},frost:{value:0},clock:{value:0}}
export const mat=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.82,...opts})
export const stucco=mat(0xffffff),metal=mat(0xffffff,{roughness:.38,metalness:.26}),glass=mat(0xffffff,{roughness:.24,metalness:.13}),lit=mat(0xffffff,{roughness:.36}),greenery=mat(0xffffff),city=mat(0xffffff),soil=mat(0xffffff),stone=mat(0xffffff),bulbs=mat(0xffffff)
export const curtainGlass=mat(0xffffff,{roughness:.223,metalness:.082})
curtainGlass.userData.unbroken=true
export const flat=new T.MeshBasicMaterial()
export const surfaces=[]
export function tune(m,type){
 m.userData.finish=type
 m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,uniforms)
   s.vertexShader='varying vec3 wPos; varying vec3 wN;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    vec4 vertex=vec4(transformed,1.);
    #ifdef USE_INSTANCING
    vertex=instanceMatrix*vertex;
    #endif
    wPos=(modelMatrix*vertex).xyz;
    wN=inverseTransformDirection(transformedNormal,viewMatrix);`)
   const lib=m.userData.paving?lightingGLSL:simpleLighting
   s.fragmentShader='varying vec3 wPos; varying vec3 wN; uniform float night,wet,frost,clock;\n'+lib+'\n'+fineShade+'\n'+s.fragmentShader
    .replace('#include <lights_fragment_begin>',shadowChunk)
    .replace('#include <color_fragment>',`#include <color_fragment>
     float up=smoothstep(.42,.98,wN.y);
     float n=fract(sin(dot(floor(wPos.xz*1.7),vec2(23.14,76.84)))*8741.5);
     ${type==='ground'||type==='roof'?`
      ${type==='ground'&&m.userData.paving?'diffuseColor.rgb=pavement(diffuseColor.rgb,wPos);':''}
      diffuseColor.rgb=grit(diffuseColor.rgb,wPos,wN,up);
      diffuseColor.rgb*=1.-wet*.28;
      ${type==='roof'?`
       vec2 planeUV=vec2(dot(wPos.xz,vec2(wN.z,-wN.x)),wPos.y)/${m.userData.tiles?'vec2(.326,.207)':'vec2(1.)'};
       float mortar=joint(planeUV/vec2(.61,.395),.006);
       float tiles=squareValue(floor(planeUV/vec2(.61,.395)));
       float visible=1.-smoothstep(12.,79.,length(wPos-cameraPosition));
       diffuseColor.rgb*=1.+visible*(1.-up)*(.67*(texture2D(blockPhoto,planeUV*.24).g-.49));
       diffuseColor.rgb*=1.+visible*(1.-up)*((tiles-.5)*.04-.198*mortar);
       `:''}
      if(frost>.0&&up>.0){
       float snowGrain=texture2D(granules,wPos.xz*.0051).r;
       float flurry=texture2D(granules,wPos.xz*.00056).g;
       float cover=.88+.12*snowGrain;
       ${type==='ground'&&m.userData.paving?`
       vec2 loc=${localSouthGLSL('wPos.xz')};
       float edge=texture2D(street,(wPos.xz+vec2(360.,240.))/vec2(720.,640.)).r*12.-6.;
       float shovel=1.-smoothstep(-2.45,-1.42,edge+.78*flurry+.16*snowGrain);
       float lane=min(abs(loc.x-4.77),abs(loc.y-45.2));
       float mainWalk=(1.-smoothstep(.84,1.61,lane+.46*flurry))*step(-36.,loc.y)*step(loc.y,65.)*step(-48.,loc.x)*step(loc.x,49.);
       if(abs(loc.x)<40.&&loc.y> -28.&&loc.y<81.){
         vec2 running=walkingLane(loc);
         float paint=1.-smoothstep(.64,1.94,abs(running.x)+.71*flurry);
         mainWalk=max(mainWalk,paint*.91);
       }
       cover*=1.-max(mainWalk,shovel)*(.98-.37*flurry);
       cover*=.96-.41*smoothstep(.57,.84,flurry)*step(.45,snowGrain);`:''}
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.77,.847,.93),up*frost*cover);
      }`:''}
    `)
    .replace('#include <opaque_fragment>',`
    ${coating}
    ${type==='glass'||type==='lit'?`
      vec3 r=reflect(-E,normalize(wN));
      float a=1.-clamp(dot(norm,E),0.,1.);
      vec3 sky=traceCampus(wPos+norm*.23,r);
      vec2 paneCoord=vec2(dot(wPos.xz,vec2(norm.z,-norm.x)),wPos.y+13.74);
      float grad=fract(paneCoord.y*.259);
      vec2 ind=floor(paneCoord/vec2(1.16,3.86));
      float curtain=squareValue(ind);
      float roller=squareValue(floor(paneCoord/vec2(3.57,3.86)));
      float shine=squareValue(ind+.53);
      float blind=smoothstep(.77,.83,roller)*smoothstep(1.09-roller*.66,1.12-roller*.66,grad)*(.54+.43*shine);
      float vertical=.5+.5*cos(paneCoord.x*48.);
      float distanceFalloff=1.-smoothstep(22.,62.,d);
      float stripe=mix(.4,vertical,distanceFalloff);
      float tile=texture2D(granules,paneCoord*.012).r;
      float shade=(.46+.36*grad)*(.48+.89*curtain);
      vec3 backing=mix(outgoingLight*shade,vec3(.47,.464,.413)*(.48+stripe*.45)*(1.-night*.93),blind);
      float greenTint=clamp((diffuseColor.g-diffuseColor.b)*12.,0.,1.);
      vec3 reflection=sky*mix(vec3(.52,.69,.78),vec3(.44,.79,.59),greenTint);
      float fresnel=clamp(.141+.515*pow(a,2.3)+.105*shine,.1,.8);
      ${m.userData.unbroken?`
       // Curtain walls span multiple floors: keep their sky and borrowed
       // landscape continuous, with a low iron tint instead of window blinds.
       reflection=sky*vec3(.409,.672,.659);
       ${m.userData.gymWindow?'reflection=sky*vec3(.239,1.103,.303);':''}
       float fade=.5+.5*clamp(r.y*1.65+.49,0.,1.);
       fresnel=clamp(.404+.31*pow(a,2.3)+.037*shine,.31,.87)*fade;
       backing=outgoingLight*vec3(.66,.65,.59)*(.47+.08*shine);
      `:''}
      outgoingLight=mix(backing,reflection,fresnel)*(.95+.1*tile);
      ${type==='lit'?`
       float lighting=.75+.21*curtain;
       float slat=1.-smoothstep(.55,.84,grad);
       float intensity=lighting*(.68+.43*slat+.136*stripe*blind);
       outgoingLight+=night*mix(vec3(1.71,1.08,.515),vec3(1.19,1.33,1.39),roller)*intensity*(1.-.52*blind);
      `:''}
    `:''}
    ${type==='lamp'?'outgoingLight+=night*vec3(3.4,2.3,1.24);':''}
    ${type==='ground'||type==='roof'?`
     float sheen=pow(1.-max(0.,dot(normalize(wN),E)),3.);
     if(wet>.0 && up>.93 && d<94.){
       float ripple=texture2D(granules,wPos.xz*.000677).g;
       vec2 distort=texture2D(granules,wPos.xz*.008+clock*.0026).rg-.5;
       vec3 ref=reflect(-E,normalize(norm+vec3(distort.x,.0,distort.y)*.092));
       vec3 bounce=traceCampus(wPos+norm*.21,ref);
       float coverage=smoothstep(.27,.79,ripple)*(.16+.69*sheen)*(1.-smoothstep(53.,94.,d));
       outgoingLight=mix(outgoingLight,bounce,coverage*wet);
     }
     outgoingLight+=wet*up*sheen*mix(vec3(.27,.36,.43),vec3(.036,.06,.105),night)*(.8+.12*sin(wPos.z*7.+sin(wPos.x*3.)));
     `:''}
    #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>type+(m.userData.paving?'P':'')+(m.userData.unbroken?'C':'')+(m.userData.gymWindow?'W':'')+(m.userData.tiles?'T':'')
 return m
}
const simpleLighting=lightingGLSL.replace(/vec3 pavement\([\s\S]*?(?=vec3 grit\()/,'')
tune(stucco,'roof');tune(glass,'glass');tune(curtainGlass,'glass');tune(lit,'lit');tune(bulbs,'lamp');tune(stone,'ground')
// Only objects created through this helper opt into a fixed placement.
// Their colours, uniforms and visibility are still dynamic.
export const fixedRoots=new WeakSet()
export function addScenery(o){
 fixedRoots.add(o)
 scene.add(o)
}
export function mesh(geo,m,shadow=true,receive=true){
 const o=new T.Mesh(geo,m);o.castShadow=shadow;o.receiveShadow=receive;addScenery(o);return o
}
// Baked transforms do not move relative to the scene. Keep the root
// stationary so Three does not force every descendant to recompute its
// world transform. The gate, precipitation, camera and lights stay live.
scene.matrixAutoUpdate=false
export function addStaticBatch(object){
 object.updateMatrix()
 object.matrixAutoUpdate=false
 addScenery(object)
}
export const solids=[]
const batches=new Map(),dummy=new T.Object3D(),tone=new T.Color(),up=new T.Vector3(0,1,0)
const boxGeo=new T.BoxGeometry(),barGeo=new T.CylinderGeometry(.5,.5,1,8),roundGeo=new T.CylinderGeometry(.5,.5,1,32),ballGeo=new T.SphereGeometry(.5,12,8)
const signMaps=new Map()
const keycol=new Map(),bushCore=new T.IcosahedronGeometry(.506,0)
// Frusta for pruned trees. Neither cut end is exposed at a fork.
const branchGeo=new T.CylinderGeometry(.21,.5,1,6,1,true)
const twigGeo=new T.CylinderGeometry(.089,.5,1,4,1,true)
let hedgeParts
export function color(c){
 if(c instanceof T.Color)return c
 if(!keycol.has(c))keycol.set(c,new T.Color(c));return keycol.get(c)
}
export function batch(geo,m,c,cast=true){
 if(m===greenery&&(geo===ballGeo||geo.type==='IcosahedronGeometry')){
  if(!hedgeParts)hedgeParts=shrubs(paint,uniforms,greenery)
  const tone=color(c).clone().multiplyScalar(1.43)
  batch(hedgeParts.geo,hedgeParts.detail,tone,false)
  dummy.scale.multiplyScalar(.77)
  geo=bushCore
  c=color(c).clone().multiplyScalar(.68)
 }
 dummy.updateMatrix()
 const far=m===city,sector=far?500:110, p=dummy.position
 const key=[geo.id,m.id,+cast,Math.floor(p.x/sector),Math.floor(p.z/sector)].join('/')
 if(!batches.has(key))batches.set(key,{geo,m,cast,placements:new Placements(),colors:[]})
 const set=batches.get(key)
 set.placements.append(dummy.matrix)
 const col=color(c)
 set.colors.push(col.r,col.g,col.b)
}
export function flush(){
 for(const {geo,m,cast,placements,colors} of batches.values()){
  const o=placements.mesh(geo,m)
  o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(colors),3)
  o.castShadow=cast;o.receiveShadow=m!==city;o.computeBoundingSphere()
  addStaticBatch(o)
 }
 batches.clear();signMaps.clear()
}
export class Pen{
 constructor(f=base,y=0){this.f=f;this.y=y}
 at(x,z,a=0,h=0){return new Pen(this.f.at(x,z,a),this.y+h)}
 put(g,x,h,z,w,t,d,c,m=stucco,cast=true,rot=0,rx=0,rz=0){
  const [X,Z]=this.f(x,z)
  dummy.position.set(X,this.y+h,Z);dummy.rotation.set(rx,-this.f.a-rot,rz,'YXZ');dummy.scale.set(w,t,d)
  if(g===boxGeo&&m===stucco&&!rx&&!rz)addSolid(solids,X,this.y+h,Z,this.f.a+rot,w,t,d)
  batch(g,m,c,cast)
 }
 box(x,h,z,w,t,d,c,m,cast,rot,rx,rz){this.put(boxGeo,x,h,z,w,t,d,c,m,cast,rot,rx,rz)}
 cyl(x,h,z,r,t,c,m=metal,cast=true,r2=r){this.put(r<.3?barGeo:roundGeo,x,h,z,r*2,t,r2*2,c,m,cast)}
 ball(x,h,z,w,t,d,c,m=metal,cast=true,rot=0,rx=0,rz=0){this.put(ballGeo,x,h,z,w,t,d,c,m,cast,rot,rx,rz)}
 limb(a,b,r,c,m,twig=false){this.beam(a,b,r,c,m,false,!twig,twig?twigGeo:branchGeo)}
 beam(a,b,r,c,m=metal,square=false,cast=true,shape=null){
  const [x,y,z]=a,[u,v,w]=b,[X,Z]=this.f(x,z),[U,W]=this.f(u,w)
  const axis=new T.Vector3(U-X,v-y,W-Z)
  dummy.position.set((U+X)/2,this.y+(y+v)/2,(W+Z)/2)
  dummy.scale.set(r*2,axis.length(),r*2)
  dummy.quaternion.setFromUnitVectors(up,axis.normalize())
  batch(shape||(square?boxGeo:barGeo),m,c,cast)
 }
 block(x,z,w,d,min=-50,max=80,type){block(this.f,x,z,w,d,min+this.y,max+this.y,type)}
 plane(x,h,z,w,d,m,floor=false,receive=true){
  const o=mesh(new T.PlaneGeometry(w,d),m,false,receive)
  let [X,Z]=this.f(x,z);o.position.set(X,this.y+h,Z);o.rotation.set(floor?-PI/2:0,-this.f.a,0,'YXZ')
  return o
 }
 sign(text,x,h,z,w,t,ink='#ad221d',bg='',font='bold',other={}){
  const vertical=other.vertical,ratio=w/t
  const pw=vertical?128:Math.min(2048,Math.max(72,Math.round(128*ratio))),ph=vertical?Math.min(2048,Math.round(128/ratio)):128
  // Share the raster only. Signs keep their own geometry, draw order,
  // depth and opacity, even when a caption appears at several entrances.
  const key=JSON.stringify([text,pw,ph,ink,bg,font,!!vertical])
  const map=signMaps.get(key)??paint(pw,ph,(g,W,H)=>{
   if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}
   g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle'
   let chars=Array.from(text),step=(vertical?H:W)/chars.length
   const size=Math.min(vertical?W:H,step)*.94
   g.font=font+' '+size+'px "STKaiti","KaiTi","SimSun",serif'
   chars.forEach((ch,i)=>g.fillText(ch,vertical?W/2:step*(.5+i),vertical?step*(.55+i):H*.56))
  })
  signMaps.set(key,map)
  const m=new T.MeshBasicMaterial({map,transparent:!bg,depthWrite:!!bg,alphaTest:bg?0:.04,toneMapped:false})
  return this.plane(x,h,z,w,t,m,false,false)
 }
}
export function paint(w,h,draw){
 const a=document.createElement('canvas');a.width=w;a.height=h
 const ctx=a.getContext('2d');draw(ctx,w,h)
 const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=12
 return tex
}
// Link the shared terrain and instanced programs while their geometry is built.
// No buffer, pixel or draw is submitted. The real meshes own it at release.
export function prepareMaterials(compile){
 if(!compile)return ()=>{}
 const mapped=tune(mat(0xffffff,{map:new T.Texture()}),'ground')
 mapped.userData.paving=true
 const shape=new T.Mesh(new T.BufferGeometry(),mapped)
 const group=new T.Group()
 // Ask about the real instanced variants while pigments and placements
 // are still being authored. Zero instances, no attribute upload.
 const example=new T.InstancedMesh(boxGeo,[stucco,metal,glass,lit,stone,bulbs,curtainGlass],0)
 example.instanceColor=new T.InstancedBufferAttribute(new Float32Array(0),3)
 group.add(shape,example)
 compile(group)
 return ()=>{example.dispose();mapped.dispose();mapped.map.dispose();shape.geometry.dispose()}
}
export function groundMat(map,roughness=.87){
 const m=tune(mat(0xffffff,{map,roughness}),'ground');surfaces.push([m,roughness]);return m
}
export function poly(points,indices,c,m=stucco,cast=true){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));geo.setIndex(indices)
 geo.setAttribute('color',new T.Float32BufferAttribute(points.flatMap(()=>color(c).toArray()),3));geo.computeVertexNormals()
 const material=m.clone();material.vertexColors=true;material.side=T.DoubleSide
 return mesh(geo,material,cast)
}
export const pen=new Pen()
export function textureGrain(g,w,h,k=8){
 // Same seeded sequence, signed offsets and Uint8Clamped rounding as
 // random(615). One array lookup per channel, no per-texel closure.
 const image=g.getImageData(0,0,w,h)
 const pixels=image.data,scale=k/4294967296
 let seed=615
 for(let j=0;j<pixels.length;j+=4){
   seed=Math.imul(1664525,seed)+1013904223|0
   const v=((seed>>>0)-2147483648)*scale
   pixels[j]+=v;pixels[j+1]+=v;pixels[j+2]+=v
 }
 g.putImageData(image,0,0)
}

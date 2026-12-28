import * as T from 'three'
import {mesh,mat,metal,stucco,glass,bulbs,tune,uniforms} from './geometry.js'
import {lamps,PI,south,localEntryGLSL,gateLevel} from './site.js'
import outlines from '../assets/inscription.json'

function contains(a,p){
 let inside=false
 for(let i=0,j=a.length-1;i<a.length;j=i++){
   const x=a[i],y=a[j]
   if((x.y>p.y)!==(y.y>p.y)&&p.x<(y.x-x.x)*(p.y-x.y)/(y.y-x.y)+x.x)inside=!inside
 }
 return inside
}
const brass=mat('#ebb349',{metalness:.65,roughness:.238})
brass.onBeforeCompile=s=>{
 Object.assign(s.uniforms,uniforms)
 s.fragmentShader='uniform float night;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 n=inverseTransformDirection(normal,viewMatrix);
  float highlight=smoothstep(.17,.38,n.y+.23*sin(dot(n,vec3(7.,2.,4.))));
  vec3 e=normalize(inverseTransformDirection(normalize(vViewPosition),viewMatrix));
  vec3 r=reflect(-e,n);
  float reflection=smoothstep(-.16,.09,r.y)*.72+.63*smoothstep(.43,.47,r.y);
  outgoingLight+=vec3(1.,.623,.137)*(.09+.64*highlight+.47*reflection+.84*night);
  outgoingLight+=vec3(.74,.62,.46)*smoothstep(.96,.99,dot(r,normalize(vec3(.2,.59,.4))));
  #include <opaque_fragment>`)
}
const darkRed=mat('#a91f14',{roughness:.44})
export function character(c,q,size,colour=brass){
 let loops=outlines[c].map(path=>{
  const a=[]
  for(let i=0;i<path.length;i+=2)a.push(new T.Vector2(path[i]*size/960,path[i+1]*size/960))
  return {a,area:Math.abs(T.ShapeUtils.area(a)),depth:0}
 }).filter(k=>k.a.length>=3).sort((a,b)=>b.area-a.area)
 const paths=[]
 loops.forEach((k,i)=>{
  const parent=loops.slice(0,i).reverse().find(u=>contains(u.a,k.a[0]))
  k.depth=parent?parent.depth+1:0
  if(k.depth%2===0){k.shape=new T.Shape(k.a);paths.push(k.shape)}
  else parent.shape.holes.push(new T.Path(k.a))
 })
 const o=mesh(new T.ExtrudeGeometry(paths,{depth:.084,bevelThickness:.009,bevelSize:.0068,bevelSegments:2,steps:1}),colour)
 o.name=c;o.position.set(q.f.x,q.y,q.f.z);o.rotation.y=-q.f.a
}
export function gymLetters(q){
 Array.from('体育馆').forEach((c,i)=>character(c,q.at((i-1)*6.25,30.4,0,14.16),2.13,darkRed))
}
export function greyStone(){
 const m=mat('#c4bdb1',{roughness:.71})
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms)
  s.vertexShader='varying vec3 sitePos;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n sitePos=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader='varying vec3 sitePos; uniform float night,wet;uniform sampler2D granules,stonePhoto;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
     vec2 stoneUV=vec2(sitePos.x*${south.c}+sitePos.z*${south.s}+(sitePos.z*${south.c}-sitePos.x*${south.s})*.639,sitePos.y);
     float g=texture2D(stonePhoto,stoneUV*.372).g;
     float s=texture2D(granules,stoneUV*.21).r;
     float b=texture2D(granules,stoneUV*.005).r;
     float grain=texture2D(granules,stoneUV*.038).g;
     float streak=texture2D(granules,stoneUV*vec2(.021,.00085)).b;
     float dirt=smoothstep(.2,.6,grain)*(.35+.65*streak);
     diffuseColor.rgb*=.82+.58*(g-.5)+.28*(s-.5)+.19*(b-.49)+.16*dirt;
     diffuseColor.rgb*=.73+.27*smoothstep(${gateLevel},${gateLevel+.77},sitePos.y);
     diffuseColor.rgb*=1.-.3*wet;`)
   .replace('#include <opaque_fragment>',`
      vec2 gate=${localEntryGLSL('sitePos.xz')};
      float dz=gate.y-.0502*gate.x*gate.x;
      float u=gate.x-.843*clamp(floor(gate.x/.843+.5),-3.,3.);
      float drop=clamp(${gateLevel+7.28}-sitePos.y,0.,2.7);
      float penumbra=.151+.36*drop;
      float glare=exp(-u*u/(penumbra*penumbra))*(1.-smoothstep(.86,2.26,drop));
      outgoingLight+=night*vec3(.75,.49,.248)*(.08+1.28*glare*smoothstep(.584,.853,dz))*smoothstep(${gateLevel+1.8},${gateLevel+5.54},sitePos.y);
      #include <opaque_fragment>`)
 }
 return m
}
export function details(p){
 const iron='#393b3a',seam='#8c847d',rim='#aaa190'
 // Seven individual metal glyphs follow the curve. The tiny seal to the right
 // is indicated with a metal plaque since its lettering is unresolved.
 Array.from('十堰市第一中学').forEach((ch,i)=>{
   const x=.843*(i-3)-.108
   const q=p.at(x,.877+x*x*.0502,Math.atan(.1004*x))
   character(ch,q.at(0,0,0,6.478),.962)
   q.box(0,6.51,-.041,.091,.291,.098,'#614836',metal)
   q.box(0,7.251,.061,.161,.076,.29,iron,metal)
   q.box(0,7.207,.232,.225,.133,.113,'#333230',metal,false,0,-.34)
   q.box(0,7.16,.214,.164,.064,.102,'#e6dcab',bulbs)
 })
 // Back of the lintel, read directly at 00:22 in school feature 4997701.
 Array.from('幸福是奋斗出来的').forEach((ch,i)=>{
   const x=.879*(3.5-i)
   const q=p.at(x,-.849+x*x*.0502,PI+Math.atan(.1004*x))
   character(ch,q.at(0,0,0,6.475),.823,darkRed)
   q.box(0,6.51,-.041,.091,.289,.091,'#604c44',metal,false)
 })
 const stamp=p.at(3.074,1.349,.299)
 stamp.box(0,6.051,.021,.187,.183,.04,'#c89b46',metal,false)
 for(let k=0;k<3;k++)stamp.box(.02,6.312+.163*k,.01,.076,.096,.039,'#dabc79',metal,false,.1,.12,k===1?-.52:.31)
 for(let i=-9;i<=9;i++){
   let x=i*.431+.165,a=Math.atan(.1004*x)
   p.box(x,6.456,.818+x*x*.0502,.013,1.421,.021,seam,metal,false,a)
   p.box(x,6.456,-.817+x*x*.0502,.013,1.421,.021,seam,metal,false,a)
   p.box(x,5.745,x*x*.0502,.017,.019,1.612,'#74675c',metal,false)
 }
 for(const s of [-1,1]){
   const cap=p.at(s*5.333,0)
   const outline=[[3.889,3.585],[5.76,3.585],[6.106,3.558],[6.35,3.43],[6.544,3.237],[6.71,2.933],[6.77,2.616],[6.75,2.152],[6.651,1.644],[6.464,1.157],[6.196,.689],[5.831,.212],[5.411,-.056],[3.893,-.059],[3.889,3.585]]
   for(let i=1;i<outline.length;i++){
    const [x,z]=outline[i-1],[a,b]=outline[i]
    p.beam([x*s,7.81,z],[a*s,7.81,b],.036,rim,metal,true,false)
    p.beam([x*s,5.721,z],[a*s,5.721,b],.02,seam,metal,true,false)
   }
   for(let [x,z] of [[4.427,3.593],[5.117,3.593],[5.737,3.592],[6.544,3.237],[6.77,2.616],[6.651,1.644],[6.196,.689]])
     p.box(x*s,6.748,z,.021,2.043,.022,seam,metal,false)
   for(const [x,z] of [[4.423,.627],[5.015,3.026],[6.152,1.832]]){
    const q=p.at(s*x,z)
    for(let j=1;j<=4;j++)q.cyl(0,1.161*j,0,.467,.017,seam,metal,false)
    q.cyl(0,.11,0,.49,.222,'#a49d92')
    q.block(0,0,.929,.929,-.13,5.81)
   }
   for(let k of [-1,1]){
    cap.box(k*.332,7.94,1.315,.36,.09,.421,iron,metal,false,0,-.34)
    cap.box(k*.332,7.964,1.325,.33,.059,.399,'#f1e8c8',bulbs,false,0,-.34)
   }
 }
 // Scissor gate at the outer left pillar.
 const a=p.at(-4.41,2.968)
 for(let j=0;j<10;j++){
   const x=j*.195
   a.box(x,.914,0,.046,1.541,.092,'#b3a388',metal,false)
   a.beam([x-.14,1.5,.081],[x+.14,.289,.081],.018,'#cec6b0',metal,false,false)
   for(let e of [-1,1])a.beam([x-.18,.31,.106*e],[x+.18,1.52,.106*e],.023,'#ae9b78',metal,false,false)
   a.cyl(x,1.703,0,.043,.123,'#b09e7c')
   a.ball(x,.14,0,.239,.258,.144,'#373633',metal,false)
 }
 a.box(1.944,.884,0,.38,1.646,.51,'#686759')
 a.box(1.944,1.143,.266,.322,.332,.035,'#222626',glass)
 a.box(1.944,1.455,.276,.302,.083,.037,'#802820')
 a.block(.95,0,2.43,.51)
 p.box(0,.029,2.912,9.26,.046,.072,'#79716a',metal,false)
}

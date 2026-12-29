import * as T from 'three'
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'
import {mesh,mat,paint,tune,color} from './geometry.js'
import {random,TAU,clamp} from './site.js'
// Front elevation. Coordinates refer to a 1320 x 800 rectified study of
// M2614. The left lobe and hidden backs are constrained separately by
// 4531185 (78.42s), D63, D74, X157 and M3374. No pictures are billboarded.
const elevation=[
 // Crown, then successive staggered courses. The index selects the lithology.
 [405,156,77,25,2],[546,122,93,46,3],[492,151,105,38,1],[585,141,62,27,4],
 [586,170,102,52,0],[704,165,101,42,0],[898,155,86,51,4],[930,193,93,39,1],
 [863,199,57,38,0],[887,225,113,36,4],[483,187,88,43,4],[530,184,52,33,3],
 [564,211,91,40,5],[645,236,122,97,6],[728,204,81,49,4],[744,238,91,44,3],
 [792,228,57,60,1],[384,211,116,84,0],[478,241,106,84,4],[562,240,68,19,2],
 [564,256,67,24,2],[711,262,111,48,4],[810,277,95,58,2],[884,266,116,88,0],
 [988,255,82,59,2],[1008,292,54,51,5],[973,293,82,42,1],[790,314,47,72,3],
 [280,263,91,48,0],[369,272,92,55,4],[452,261,88,36,2],[456,307,126,69,0],
 [531,294,64,43,5],[579,291,98,53,4],[670,293,98,31,3],[735,291,79,30,2],
 [84,250,117,57,3],[154,275,101,46,0],[213,291,92,42,5],[279,291,67,31,1],
 [160,311,117,60,4],[289,318,71,46,3],[374,318,67,49,0],[738,321,63,42,0],
 [832,325,84,55,1],[889,318,74,37,3],[965,320,85,30,4],[1019,344,94,44,6],
 [1070,339,85,50,3],[44,341,105,86,1],[128,358,116,52,1],[207,354,87,52,2],
 [289,361,81,44,4],[378,360,102,72,4],[474,354,122,55,1],[575,345,92,84,6],
 [666,334,96,69,3],[732,366,78,52,0],[822,370,83,62,4],[899,371,74,85,0],
 [959,375,77,95,3],[1006,391,84,47,4],[1084,390,99,57,6],[41,402,77,59,3],
 [95,417,76,50,3],[152,407,84,71,4],[289,395,78,37,6],[330,390,86,42,4],
 [392,422,96,81,0],[467,398,78,62,4],[530,414,87,74,2],[613,414,98,63,4],
 [699,397,99,47,0],[778,429,101,85,2],[863,429,106,69,4],[951,436,97,59,4],
 [1030,430,107,41,3],[1099,442,67,70,4],[18,466,99,51,4],[100,464,92,53,1],
 [280,463,121,65,4],[390,472,121,51,2],[511,465,131,68,4],[640,458,127,71,5],
 [716,458,98,69,1],[848,466,144,44,4],[955,478,102,39,0],[1049,466,98,44,4],
 [1238,470,105,82,4]
]
const tints=['#c1b2a2','#a9a39a','#847d76','#9d907f','#c6bdae','#9d9786','#b6967b','#ded6ca']
function brush(){
 // Visible strokes, including the broken red at the ends of each cut.
 // The sign is projected into the rounded face, never on a floating quad.
 const t=paint(384,384,g=>{
  g.fillStyle='black';g.fillRect(0,0,384,384);g.save()
  g.translate(5,24);g.scale(3.6,3.6);g.fillStyle='#fff'
  for(const d of [
   'M23 15 C23 6 34 6 34 14 Q33 27 30 49 L28 79 Q25 94 19 78 L23 40 L23 15',
   'M10 42 C13 35 18 36 20 40 C16 56 8 62 6 52 Q6 48 10 42',
   'M33 35 Q35 26 45 31 Q51 39 36 43 L33 41 Z',
   'M58 14 Q66 1 77 5 Q85 10 78 19 Q72 16 67 20 Q64 15 54 23 Z',
   'M44 44 Q56 40 61 31 L70 28 L68 35 Q82 29 87 30 Q97 36 93 45 L88 43 Q83 36 77 38 Q58 43 51 54 Q41 51 41 47 Z',
   'M55 60 Q52 57 55 54 Q63 53 61 62 Q60 70 64 70 L60 76 Q51 75 55 60',
   'M63 57 Q69 49 76 50 L83 55 Q82 61 76 68 Q76 74 69 74 L63 73 L70 65 Q78 50 63 57'
  ])g.fill(new Path2D(d))
  g.restore()
 })
 t.colorSpace=T.NoColorSpace
 return t
}
function mineral(vertical=false){
 const m=tune(mat(0xffffff,{vertexColors:true,roughness:.891}),'ground')
 const apply=m.onBeforeCompile,ink=brush()
 m.name='鱼池 · 叠石、矿脉、渗水与阴刻'
 m.customProgramCacheKey=()=>vertical?'cascadeLimestone':'riverLimestone'
 m.onBeforeCompile=s=>{
  apply(s)
  s.uniforms.cutMark={value:ink}
  s.vertexShader='attribute vec3 glyph; varying vec3 imprint; varying float stoneY;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    imprint=glyph;stoneY=position.y;`)
  s.fragmentShader='varying vec3 imprint;varying float stoneY;uniform sampler2D cutMark;\n'+s.fragmentShader
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 ws=normalize(wN);
   vec2 face=vec2(-wPos.z+.61*wPos.x,wPos.y);
   vec2 grainPos=face*.094;
   float fine=texture2D(granules,face*.269).r;
   float freckles=texture2D(granules,face*.071).g;
   float chip=texture2D(blockPhoto,grainPos*3.24).r;
   float mineral=texture2D(granules,grainPos*.117+.0004*chip).g;
   float lamina=texture2D(granules,vec2(grainPos.x*.73,grainPos.y*.039)+.003*mineral).g;
   float stains=(.185+.678*smoothstep(.483,.97,-imprint.z))*(1.-smoothstep(.05,.3,imprint.z));
   float wetness=smoothstep(.517,.762,lamina)*(.57+.61*mineral)*smoothstep(.384,.921,1.-ws.y)*stains;
   vec2 worn=vec2(face.x*.0054+.0007*chip+.0003*mineral,face.y*.001794);
   float drips=texture2D(granules,worn).r*.641+texture2D(granules,worn*vec2(4.041,1.321)).g*.359;
   float patina=smoothstep(.482,.736,drips)*(1.-smoothstep(-.235,.753,ws.y))*stains;
   // Use height above this pond, not the old absolute high-school datum.
   float tide=(1.-smoothstep(.623,.759+.117*drips,stoneY))*stains;
   float vein=abs(texture2D(granules,grainPos*.239+freckles*.0017).g-.298);
   float fissure=(1.-smoothstep(.001,.009+fwidth(vein)*.29,vein))*(1.-smoothstep(4.7,15.,distance(cameraPosition,wPos)));
   // The rock in the gym pond is seen at arm's length. Filter the
   // narrow subpixel seams so their normal derivatives do not sparkle.
   ${vertical?'fissure*=.195*smoothstep(.65,2.13,length(wPos-cameraPosition));':''}
   float rockTone=.74+.59*mineral+.429*(chip-.44)+.64*(fine-.5)+.35*(freckles-.45);
   diffuseColor.rgb*=max(.104,rockTone*(1.-.59*wetness-.459*patina)-.398*fissure);
   diffuseColor.rgb*=mix(vec3(1.),vec3(.544,.625,.524),tide);
   diffuseColor.rgb*=mix(vec3(.86,.887,.945),vec3(1.06,1.027,.972),smoothstep(.15,.74,mineral));
   float red=texture2D(cutMark,imprint.xy).r*smoothstep(.12,.51,imprint.z);
   float shadowInk=texture2D(cutMark,imprint.xy+vec2(.004,-.012)).r*smoothstep(.12,.51,imprint.z);
   diffuseColor.rgb*=1.-.22*shadowInk;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.557,.027,.043)*(.29+.63*red+.51*fine),red*.941);
   `)
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 pa=dFdx(-vViewPosition),pb=dFdy(-vViewPosition);
    float nh=(.00229*chip+.000567*fine+.00162*freckles-.00355*fissure-.00478*red-.001416*patina);
    vec3 tu=cross(pb,normal),tv=cross(normal,pa);
    float detN=dot(pa,tu);
    normal=normalize(normal-(tu*dFdx(nh)+tv*dFdy(nh))*sign(detN)/max(abs(detN),1.e-8));
   `)
 }
 return m
}
export function buildStones(q){
 const r=random(789219),stones=[]
 const rock=(u,v,y,w,h,d,tint,tilt=0,key=false)=>{
  stones.push({u,v,y,w,h,d,tint,tilt,key,k:TAU*r(),twist:(r()-.5)*.29})
 }
 // Reproject the courses instead of placing them on a wall parallel
 // to the screen. The face points toward the right-hand stair. A pair
 // of drone frames and the two independent elevations constrain these
 // axes, the projecting pale stone and the lean of the upper courses.
 // See qa/stereo.py. The thickness of hidden courses is inferred.
 const shore=u=>u< -6.95?2.336-(u+12.334)*.886:u<7.59?-6.461-.546*u:-10.606+.46*(u-7.59)
 const inner=(u,v)=>Math.max(-10.689-.932*u,v)
 const outward=.5043
 const face=(x,y,relief=0)=>{
  const step=(x-642)*.01463*(1+.0241*(y-2.265))
  const back=.496*(y-.864)+relief
  const u=2.046+Math.cos(outward)*step-Math.sin(outward)*back
  const v=-7.801-Math.sin(outward)*step-Math.cos(outward)*back
  return [u,inner(u,v)]
 }
 for(const [px,py,width,height,c] of elevation){
  const y=.862+(428-py)*.01491
  const d=(width*.006+height*.0065)*1.29+.52
  if(px>1190){
   rock(10.473,-5.998,.649,1.321,1.196,1.119,4,.221)
   rock(8.049,-9.331,.705,1.24,1.259,1.402,4,-.132)
  }else{
   const [u,v]=face(px,y,(r()-.5)*.472+.231)
   rock(u,v,y,width*.01643,height*.01599,d*1.111,c,(r()-.5)*.369)
   stones.at(-1).twist-=outward
  }
 }
 // Dark seam just below the inscription in M2614 and D74.
 rock(-3.497,-4.398,.897,1.515,1.499,1.547,7,.017,true)
 for(let n=0;n<12;n++){
  let x=-4.966+n*.232
  rock(x,-4.092-.453*(x+3.617)+r()*.31,.252+r()*.091,.526+r()*.364,.181+r()*.197,.51+r()*.493,n%2?2:1,r()*.124)
 }
 for(let i=0;i<33;i++){
  const u=-12.762+i*.679,v=shore(u)-.432
  const mound=1.107+1.971*Math.exp(-(((u+9.843)/1.517)**2))+.575*Math.exp(-(((u+6.861)/1.913)**2))+3.569*Math.exp(-(((u-.611)/5.575)**2))
  if(u< -6.016){
   let y=.02
   while(y<mound-.19){
    const h=.389+r()*.58
    const U=u+(r()-.5)*.31
    rock(U,inner(U,v-.229*y+.491),y+.427*h,.883+r()*.628,h*1.346,1.142+r()*.412,Math.floor(6*r()),(r()-.5)*.72)
    y+=h*.937
   }
  }
  if(u> -11.41){
   for(let j=0;j<Math.ceil(mound/1.263);j++){
    const step=mound/Math.ceil(mound/1.263),a=u+(r()-.5)*.598
    rock(a,inner(a,v-1.867-.469*j),j*step+.385*step,1.54+r(),step*1.446,1.72+r()*.51,Math.floor(r()*5),(r()-.5)*.263)
   }
  }
 }
 // Close the gap behind the projecting key stone without laying a
 // second face over the carving. Thin, dark stones under both courses.
 for(let i=-3;i<=4;i++){
  const u=-3.65+.493*i,v=-5.245-.493*.54*i
  rock(u,v,.565,.953,.866,.899,2,.14*r())
  rock(u,v-.298,1.408,1.012,.817,1.212,3,.15*r())
 }
 // A strip of partially submerged footstones follows the same turning line.
 for(let j=0;j<71;j++){
  const u=-12.513+j*.31
  const v=inner(u,shore(u)+.066+r()*.485)
  rock(u,v,.184+r()*.134,.477+r()*.63,.126+r()*.216,.496+r()*.61,j%5,(r()-.5)*.381)
  if(u>=-5.29)rock(u,v-.645,.34,.764+r()*.675,.42+r()*.354,1.19,j%2?1:2,(r()-.5)*.47)
 }
 // Vary the stone silhouettes rather than scaling a single boulder. The
 // nearest solid angle is sampled at each vertex to darken contact seams.
 for(const o of stones){
  if(o.key||o.y<.406||o.y-o.h/2>1.647)continue
  const u=o.u+3.497,v=o.v+4.398,right=.897*u-.442*v,forward=.442*u+.897*v
  if(Math.abs(right)>.56+o.w*.599||forward+o.d*.53<.15)continue
  const delta=Math.min(1.05,(forward+.54*o.d-.09)*.937)
  o.u-=delta*.442;o.v-=delta*.897
 }
 drawFolds(q,stones,r)
 // Keep walkers out of the gaps at the back, but not on the higher road.
 for(let i=-13;i<11;i++)q.block(i,shore(i)-1.393,1.234,i< -5?2.438:3.881,-.61,i< -6?2.43:4.53)
}
// Share mineral response and contact darkening only. The two rock
// groups have different profiles, colour samples and arrangement.
export function drawFolds(q,stones,r,vertical=false){
 // The unit normals are sampled from the unmodified sphere. Keep
 // one scratch surface per resolution and rewrite every vertex; only
 // the final coloured mesh survives. No random samples in the size pass.
 const shapes=[[11,7],[19,13],[37,23]].map(([w,h])=>{
   const geo=new T.SphereGeometry(1,w,h)
   return {geo,unit:geo.attributes.position.clone()}
 })
 function pick({key,w,d}){
  if(key)return shapes[2]
  return shapes[vertical||w>1.036&&d<2.58?1:0]
 }
 let count=0,length=0
 for(const b of stones){
   const {geo,unit}=pick(b)
   count+=unit.count
   length+=geo.index.count
 }
 const attr=()=>new T.BufferAttribute(new Float32Array(count*3),3)
 const positions=attr(),normals=attr(),colors=attr(),glyphs=attr()
 const indices=count>65535?new Uint32Array(length):new Uint16Array(length)
 let offset=0,cursor=0
 const dir=new T.Vector3(),v3=new T.Vector3(),scaled=new T.Vector3()
 const ring=r=>Math.sqrt(r.w*r.w+r.h*r.h+r.d*r.d)*.5
 for(const b of stones){
  const {u,v,y,w,h,d,tint,tilt,key,k,twist}=b
  const keyAngle=key?-.531:twist
  const rot=new T.Euler(key?-.064:(vertical?.041:.152)*Math.cos(k),-keyAngle,tilt,'YXZ')
  const {geo:g,unit}=pick(b),p=g.attributes.position
  const exp=key?4.931:vertical?12.4+r()*10.43:2.109+r()*3.569
  const facets=[]
  if(!key)for(let j=0;j<(vertical?3:6);j++){
    const a=r()*TAU,c=.215+r()*.667,b=Math.sqrt(1-c*c)
    facets.push([Math.sin(a)*b,Math.cos(a)*b,c,(vertical?.856:.786)+r()*.466])
  }
  const tone=color(vertical?tint:tints[tint]).clone().multiplyScalar(.881+r()*.186)
  const others=stones.filter(o=>o!==b&&Math.hypot(o.u-u,o.v-v,o.y-y)<(ring(o)+ring(b))*.97+.309)
  for(let j=0;j<p.count;j++){
   dir.fromBufferAttribute(unit,j)
   const x=dir.x,z=dir.z,a=dir.y
   let radius=(Math.abs(x)**exp+Math.abs(z)**exp+Math.abs(a)**exp)**(-1/exp)
   const wobble=.044*Math.sin(4.3*x+3.9*a+2.35*z+k)+.04*Math.sin(2.34*x-6.7*z+k*.61)+.016*Math.cos(11.4*x-9*a+2.27*k+5*z)
   if(!key){
    for(const side of facets){
     const q=side[0]*x+side[1]*a+side[2]*z
     if(q>.3){
      const u=side[3]/q
      const d=Math.max(0,.114-Math.abs(u-radius))
      radius=Math.min(radius,u)-d*d/.456
     }
    }
   }
   radius*=1.+(key?.446:vertical?.698:1.67)*wobble
   v3.copy(dir).multiplyScalar(radius)
   if(vertical){
    const t=Math.sin(a*6.72-k)+.43*Math.cos(x*5.13+k)
    v3.x*=1.+.029*t+.021*Math.sin(v3.y*17.3+v3.z*1.138+k)
    v3.z*=1.+.039*t+.023*Math.sin(v3.y*22.3-v3.x*1.923+k)
    v3.y*=.995+.018*Math.sin(v3.x*18.42+v3.z*12.09+k)
   }
   v3.x+=(key?.09:vertical?.085:.139)*a*Math.sin(k*3.287)
   v3.y+=.053*x*z+.053*Math.cos(5*k)*z
   if(key){
    v3.x+=.082*a
    v3.x*=1.-.263*Math.max(0,a)
    v3.z-=.344*Math.max(0,a)
    v3.z-=.257*Math.max(0,-a-.219)
    v3.y-=Math.max(0,x-.18)*.239
    glyphs.setXYZ(offset+j,v3.x*1.247+.497,v3.y*1.247+.169,z)
   }else glyphs.setXYZ(offset+j,0,0,-k/TAU)
   v3.x*=w*.5;v3.y*=h*.5;v3.z*=d*.5
   v3.applyEuler(rot)
   const X=u+v3.x,Z=v+v3.z,Y=y+v3.y
   p.setXYZ(j,X,Y,Z)
   let ao=1
   for(const o of others){
    const xx=2*(X-o.u)/o.w,yy=2*(Y-o.y)/o.h,zz=2*(Z-o.v)/o.d
    const square=xx*xx+yy*yy+zz*zz
    if(square<2.62)ao=Math.min(ao,.345+.655*clamp((square-1.116)/1.26))
   }
   const lum=(key?.95+.05*ao:.061+.939*ao)*(.774+.226*clamp(.6+.84*a))*(.58+.42*clamp((Y-.167)*3.071))
   colors.setXYZ(offset+j,tone.r*lum,tone.g*lum,tone.b*lum)
  }
  positions.array.set(p.array,3*offset)
  g.computeVertexNormals()
  // Average split UV seams and blend out the tiny polar triangles.
  for(let j=0;j<p.count;j++){
   const nx=scaled.fromBufferAttribute(p,j)
   dir.set((nx.x-u)/(w*w),(nx.y-y)/(h*h),(nx.z-v)/(d*d)).normalize()
   v3.fromBufferAttribute(g.attributes.normal,j)
   if(Math.abs(unit.getY(j))>.989)v3.copy(dir)
   v3.lerp(dir,vertical?.025:.116).normalize()
   normals.setXYZ(offset+j,v3.x,v3.y,v3.z)
  }
  const index=g.index.array
  for(let j=0;j<index.length;j++)indices[cursor++]=offset+index[j]
  offset+=p.count
 }
 for(const {geo} of shapes)geo.dispose()
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',positions)
 geo.setAttribute('normal',normals)
 geo.setAttribute('color',colors)
 geo.setAttribute('glyph',glyphs)
 geo.setIndex(new T.BufferAttribute(indices,1))
 geo.computeBoundingSphere()
 // Steep limestone sheets keep their ledges. Smooth seams only within
 // each flank and keep the softer senior-pond material independently lit.
 const part=vertical?toCreasedNormals(geo,.717):geo
 if(vertical){geo.dispose();part.computeBoundingSphere()}
 const o=mesh(part,mineral(vertical));o.position.set(q.f.x,q.y,q.f.z);o.rotation.y=-q.f.a
 o.name=vertical?'智苑 · 池边竖叠假山':'高三部鱼池 · 依正面照片排布的卵石假山'
 return o
}

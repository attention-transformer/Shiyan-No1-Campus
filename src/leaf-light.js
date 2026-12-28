import * as THREE from 'three';
import {buildLeafField} from './leaf-field.js';
import {seed,noise} from './topography.js';

// The curved cluster is fixed in the branch's frame. Both sides share
// one outer crown normal irrespective of where the camera is looking.
function whorl(tier=0){
  const a=[0,0,.108],tex=[.5,.5],indices=[];
  for(let i=0;i<8;i++){
    const v=i*Math.PI*.25,r=i%2?.589:.508;
    const u=r*Math.cos(v),w=r*Math.sin(v);
    a.push(u,w,Math.sin(v*3+.32)*.044-.026);
    tex.push(.5+u,.5+w);
    indices.push(0,i+1,(i+1)%8+1);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(a,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));
  geo.setAttribute('tier',new THREE.BufferAttribute(new Float32Array(9).fill(tier),1));
  geo.setIndex(indices);geo.computeVertexNormals();return geo;
}
function atlas(isAutumn){
  const {data,width,height}=buildLeafField(384,isAutumn);
  const map=new THREE.DataTexture(data,width,height,THREE.RGBAFormat);
  map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;
  map.anisotropy=2;map.needsUpdate=true;
  return map;
}
const identity=`
  vec3 base=instanceMatrix[3].xyz;
  float span=length(instanceMatrix[0].xyz);
  float pick=fract(dot(base,vec3(3.708,4.576,2.323))+.651*span);
  float retained=step(winterDrop*abscission,pick);
  float tray=span>2.67?step(.6,pick):(span>1.27?1.+step(.515,pick):(span>.781?2.+step(.436,pick):3.));
  vMapUv=.5*(clamp(uv,.006,.994)+vec2(mod(tray,2.),floor(tray*.5)));
`;
const parameters=`
  uniform float forestClock,forestWet,forestNight;
  uniform vec3 forestSun,forestWarm,forestSeason;
`;
const foliage=`
  varying vec3 sprayUp;
  varying vec3 sprayRight;
  varying vec3 crownNormal;
  varying vec4 treeLight;
`;
const animate=`
  float blend=(1.-smoothstep(15.,29.,length(forestEye-crown.xyz)))*forestDetail;
  float extent=mix(1.,1.-.303*blend,max(0.,tier));
  extent=mix(extent,blend,max(0.,-tier));
  extent*=retained;
  transformed*=extent;
  vec3 local=transformed;
  vec3 worldBase=(instanceMatrix*vec4(local,1.)).xyz;
  float gust=sin(dot(crown.xyz,vec3(.28,.63,.45))-forestClock*1.57)
     +.46*sin(base.z*1.19+forestClock*2.46+base.x*1.32);
  float flutter=sin(3.7*base.z+2.77*base.y+forestClock*3.67+uv.y*2.15);
  float breeze=(.011+.009*forestWet)*gust*(.41+.59*uv.y);
  // Relative amplitude falls with the branch diameter. Branches meet
  // their tips even at the closest viewing distance.
  transformed.x+=extent*(breeze*.47+flutter*.0041);
  transformed.y+=extent*flutter*(.009+.005*forestWet)*(uv.x-.21);
  vec3 delta=(worldBase-crown.xyz)*crown.w;
  vec3 outer=normalize(delta+vec3(.0005,.071,-.0005));
  vec3 side=normalize(instanceMatrix[0].xyz);
  vec3 rise=normalize(instanceMatrix[1].xyz);
  sprayRight=side;sprayUp=rise;
  vec3 lobe=side*local.x+rise*local.y;
  crownNormal=outer*.68+lobe*.73+vec3(0.,.62,0.);
  float internal=clamp(length(delta)*.81+.29*outer.y,0.,1.);
  float toward=dot(outer,forestSun);
  float lit=clamp(.61+toward*.47+internal*.08,0.,1.);
  treeLight.x=(.564+.395*internal+.161*pick)*(.99+.096*outer.y);
  treeLight.y=lit;
  treeLight.z=dot(normalize(worldBase-cameraPosition),forestSun);
  treeLight.w=pick;
`;
const reflectNormal=`
  #include <normal_fragment_begin>
  vec2 bladeSlope=(pigment.gb-.502)*2.;
  vec3 blade=sprayRight*bladeSlope.x+sprayUp*bladeSlope.y;
  vec3 leafN=normalize(crownNormal+blade*.663+vec3(.001,.105,0.));
  normal=normalize(mat3(viewMatrix)*leafN);
`;
const tissue=`
  vec4 pigment=texture2D(map,vMapUv);
  float closeUp=1.-smoothstep(5.,36.,length(vViewPosition));
  diffuseColor.a*=smoothstep(.116+.187*closeUp,.45+.285*closeUp,pigment.a);
  // Store a luminance separate from the blade's colour, so sunlit
  // shoots and the inner twigs are legible against the canopy.
  float bladeValue=mix(.291,1.38,pow(clamp(pigment.r,0.,1.),1.32));
  diffuseColor.rgb*=bladeValue*treeLight.x;
  diffuseColor.r*=.925+.207*treeLight.w;
  diffuseColor.b*=1.04-.207*treeLight.w;
`;
const scatter=`
  float lit=treeLight.y;
  float rim=max(0.,treeLight.z);
  float fwd=rim*rim; fwd*=fwd;
  float dry=1.-forestWet;
  float day=(1.-forestNight)*dry;
  float edge=1.-smoothstep(.722,.971,pigment.a);
  vec3 leafSun=mix(vec3(1.),forestWarm,.59);
  float bulge=max(dot(leafN,forestSun),0.);
  float moss=1.-.77*forestSeason.z;
  vec3 amber=vec3(1.32,.93,.37);
  vec3 through=mix(vec3(1.25,1.12,.57),amber,forestSeason.y);
  float sunspot=clamp(dot(reflectedLight.directDiffuse,vec3(1.))/max(.035,dot(diffuseColor.rgb,vec3(1.))),0.,1.);
  float thin=.052+.49*fwd+.091*edge;
  vec3 tissue=diffuseColor.rgb*through*leafSun*thin*(.19+.53*lit+.46*sunspot)*day;
  outgoingLight=outgoingLight*(.71+.413*lit)+tissue*moss;
  // Soft cold sky fill on the underside, a narrow glint on wet edges.
  outgoingLight+=diffuseColor.rgb*vec3(.128,.177,.248)*(.94+.06*lit)*(1.-.872*forestNight);
  vec3 halfWay=normalize(mat3(viewMatrix)*forestSun+normalize(vViewPosition));
  float gloss=pow(max(dot(normal,halfWay),0.),18.);
  outgoingLight+=gloss*lit*mix(.021,.098,forestWet)*leafSun*(1.-.94*forestNight);
  float snow=forestSeason.z*smoothstep(.22,.84,leafN.y+bladeSlope.x*.14);
  outgoingLight+=snow*(.091+.181*bulge)*mix(vec3(.79,.86,.965),vec3(.086,.122,.214),forestNight);
  vec3 lateLight=diffuseColor.rgb*vec3(1.2,.925,.36);
  outgoingLight+=forestSeason.y*(.035+.166*lit+.161*sunspot)*day*lateLight;
  #include <opaque_fragment>
`;

function timber(){
  const size=256,bytes=new Uint8Array(size*size*4),r=seed(83646);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=i/size,y=j/size;
    const warp=noise(x*7,y*2)*2.54+noise(x*17,y*4)*1.99;
    const line=noise(x*27+warp,y*3),b=noise(x*112+warp*4.1,y*22);
    const folds=Math.abs(line-.5),c=103+line*37+42*b+64*r()-49*Math.max(0,1-12*folds);
    const index=(j*size+i)*4;
    bytes[index]=c;bytes[index+1]=c*.879;bytes[index+2]=c*.79;bytes[index+3]=255;
  }
  const t=new THREE.DataTexture(bytes,size,size,THREE.RGBAFormat);
  t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.generateMipmaps=true;
  t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;
  t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;
  const mat=new THREE.MeshLambertMaterial({color:0xb9aea3,map:t});
  mat.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',
     '#include <color_fragment>\n diffuseColor.rgb=diffuseColor.rgb*1.61+vec3(.056,.053,.043);')
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
      vMapUv=vec2(uv.x,uv.y*max(.43,length(instanceMatrix[1].xyz)*1.33))+instanceMatrix[3].xz*.11;
    `);
  };
  return mat;
}
export function leafLight(sky){
  const broad=atlas(false);
  let lobed;
  const uniforms={winterDrop:{value:0},forestEye:{value:new THREE.Vector3()},forestDetail:{value:1},forestSun:sky.u.uSun,forestWarm:sky.u.uWarm,forestClock:sky.u.uClock,
    forestNight:sky.u.uNight,forestWet:sky.u.uCover,forestSeason:{value:new THREE.Vector3()}};
  const material=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,map:broad,alphaTest:.32,alphaToCoverage:true});
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms);
    s.vertexShader='attribute float tier;attribute vec4 crown;attribute float abscission;uniform float winterDrop;uniform vec3 forestEye;uniform float forestDetail;\n'+parameters+foliage+s.vertexShader
      .replace('#include <uv_vertex>','#include <uv_vertex>\n'+identity)
      .replace('#include <begin_vertex>','#include <begin_vertex>\n'+animate);
    s.fragmentShader=parameters+foliage+s.fragmentShader
      .replace('#include <map_fragment>',tissue)
      .replace('#include <normal_fragment_begin>',reflectNormal)
      .replace('#include <opaque_fragment>',scatter);
  };
  const depth=new THREE.MeshDepthMaterial({map:broad,alphaTest:.415,side:THREE.DoubleSide,depthPacking:THREE.RGBADepthPacking});
  depth.onBeforeCompile=s=>{
    s.uniforms.winterDrop=uniforms.winterDrop;
    s.vertexShader='attribute float abscission;uniform float winterDrop;\n'+s.vertexShader
      .replace('#include <uv_vertex>','#include <uv_vertex>\n'+identity)
      .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed*=retained;');
  };
  material.userData.canopy=true;
  material.userData.depth=depth;
  function season(name,snow=0){
    uniforms.winterDrop.value=name==='winter'?1:name==='autumn'?.152:0;
    uniforms.forestSeason.value.set(+(name==='spring'),+(name==='autumn'),snow);
    if(name==='autumn'&&!lobed)lobed=atlas(true);
    material.map=depth.map=name==='autumn'?lobed:broad;
  }
  function move(pos,detail){
    uniforms.forestEye.value.copy(pos);
    uniforms.forestDetail.value=detail==='eco'||pos.y>25?0:1;
  }
  return {uniforms,material,geometry:whorl(),coarse:whorl(1),fine:whorl(-1),wood:timber(),season,move};
}

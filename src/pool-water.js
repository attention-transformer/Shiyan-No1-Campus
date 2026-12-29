import * as T from 'three'
import {uniforms,paint,mesh,mat} from './geometry.js'
import {random} from './site.js'
import {reflectedWater} from './garden.js'
import {rim} from './fish-plan.js'
import {fineShade} from './near-shadow.js'
let mosaicMap
function mosaics(){
 const r=random(4232)
 const tex=paint(512,512,(g,w,h)=>{
  g.fillStyle='#8ab1bd';g.fillRect(0,0,w,h)
  for(let i=0;i<32;i++)for(let j=0;j<32;j++){
   const t=r()
   g.fillStyle=t<.06?'#a3dcdd':t<.21?'#639aac':t<.39?'#4b8caf':t<.59?'#2f7395':t<.77?'#337da7':t<.92?'#29769f':'#225778'
   g.fillRect(i*16,j*16,15,15)
  }
 })
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.anisotropy=8;return tex
}
export function pondWater(q,rimShape=rim,name='高三部鱼池',fishCode='',splash='',poolHeight=.205){
 const points=rimShape
 const tile=mosaicMap??=mosaics()
 const o=reflectedWater(q,points,poolHeight,name)
 const pos=[],uv=[],idx=[]
 let l=0
 for(let i=0;i<=points.length;i++){
  const [x,z]=points[i%points.length],a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length]
  const dx=b[0]-a[0],dz=b[1]-a[1],m=.155/Math.hypot(dx,dz)
  if(i)l+=Math.hypot(a[0]-x,a[1]-z)
  pos.push(x-dz*m,.289,z+dx*m,x-dz*m,.113,z+dx*m)
  uv.push(l,0,l,.198)
  const n=i*2
  if(i)idx.push(n-2,n-1,n,n-1,n+1,n)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 const lip=mesh(g,mat('#eef5fd',{map:tile,side:T.DoubleSide,roughness:.364}),false)
 lip.name='蓝色马赛克池壁'
 lip.position.set(q.f.x,q.y,q.f.z);lip.rotation.y=-q.f.a
 const fields=o.material.uniforms
 fields.waterFromWorld={value:new Float32Array([q.f.c,-q.f.s,q.f.s,q.f.c])}
 fields.waterOrigin={value:new T.Vector2(q.f.x,q.f.z)}
 fields.floorTiles={value:tile}
 const draw=o.onBeforeRender
 o.onBeforeRender=function(renderer,scene,camera,...args){
  for(const key of ['sunVector','cloud','sunColor','walkingShadow','walkProject','walkPitch','landSeason'])fields[key]=uniforms[key]
  return draw.call(this,renderer,scene,camera,...args)
 }
 o.material.fragmentShader=`
 varying vec3 vWorld;
 varying vec4 vUv;
 uniform sampler2D tDiffuse,floorTiles;
 uniform mat2 waterFromWorld;
 uniform vec2 waterOrigin;
 uniform float clock,wet,night,cloud,landSeason;
 uniform vec3 sunVector,sunColor;
 vec3 wPos,wN;
 ${fishCode}
 ${fineShade}
 float noise21(vec2 p){
   vec3 q=fract(p.xyx*vec3(.1027,.1281,.1379));q+=dot(q,q.zxy+34.33);
   return fract((q.x+q.y)*q.z);
 }
 vec2 circles(vec2 xy,float t){
   vec2 f=fract(xy)-.5,k=floor(xy);
   float s=noise21(k+1.35),w=fract(t+s);
   vec2 d=f-(vec2(noise21(k),s)-.5)*.427;
   float r=length(d);
   float age=smoothstep(0.,.13,w)*(1.-smoothstep(.19,.99,w));
   float wave=sin((r-.423*w)*124.)*age*(1.-smoothstep(.01,.068,abs(r-.423*w)));
   return d*wave/max(.042,r);
 }
 float petals(vec2 pt,float w,float time){
   vec2 q=pt*3.325;
   vec2 f=fract(q)-.5,k=floor(q);
   float id=noise21(k);
   f-=(vec2(noise21(k+14.99),noise21(k+2.54))-.5)*.71;
   float ang=id*23.14+.46*cos(time*.426+id*8.625);
   f=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*f;
   float d=length(f*vec2(1.31,.886));
   float aa=min(.068,w*1.62);
   return (1.-smoothstep(.046-aa,.063+aa,d))*smoothstep(.433,.699,id);
 }
 void main(){
   wPos=vWorld;wN=vec3(0.,1.,0.);
   vec2 a=vWorld.xz;
   vec2 p=vec2(-a.y-31.,a.x+244.);
   float scale=length(fwidth(p));
   float t=clock*.838;
   vec2 swell=vec2(cos(3.41*p.x-2.41*p.y+t+.758*sin(4.*p.y)),sin(dot(p,vec2(-4.87,5.67))+1.74*t));
   vec2 detail=vec2(cos(p.x*15.3-27.16*p.y+2.37*t),sin(p.x*28.4+11.*p.y+3.37*t));
   vec2 micro=vec2(sin(57.*p.x+5.4*t+8.2*p.y),cos(45.15*p.y-7.12*t+sin(35.*p.x)));
   vec2 grad=(.47*swell+.29*detail*(1.-smoothstep(.061,.184,scale))+.23*micro*(1.-smoothstep(.022,.068,scale)));
   if(wet>.01)grad+=wet*(circles(p*1.86,t*1.13)+circles(p*2.51,t*1.56))*(1.-smoothstep(.018,.06,scale));
   ${splash}
   vec3 E=normalize(cameraPosition-vWorld);
   vec3 n=normalize(vec3(grad.x*.036,1.,grad.y*.036));
   vec3 R=reflect(-E,n);
   vec3 T=refract(-E,n,.75188);
   vec2 bottom=a-T.xz*.382/min(-.26,T.y);
   vec2 uv=vUv.xy/vUv.w;
   vec3 reflected=texture2D(tDiffuse,clamp(uv+grad*.0058,.001,.999)).rgb;
   float f=smoothstep(${fishCode?'32.,47.':'71.,96.'},length(cameraPosition-vWorld));
   reflected=mix(reflected,vec3(.236,.362,.458)*(1.-night*.964),f);
   vec3 tile=texture2D(floorTiles,bottom*1.124+grad*.0134).rgb;
   float sun=walkVisibility(1.)*(1.-cloud*.92)*smoothstep(-.06,.68,sunVector.y);
   float side=smoothstep(-2.9,.815,p.y+.33*p.x);
   float silt=.59*(1.-smoothstep(-10.65,-3.16,p.x))+.175*(1.-side);
   float clarity=.598+.193*sun+.11*side;
   if(landSeason>1.5)silt+=.377;
   ${fishCode?'silt=.23+silt*.161;clarity-=.053;':''}
   float focus=cos(bottom.x*11.21+1.92*sin(bottom.y*5.72+t)+t*1.47)+sin(dot(bottom,vec2(7.1,10.7))+swell.y*.93-t);
   float caustic=pow(clamp(1.-abs(focus)*1.45,0.,1.),3.)*.46*(1.-smoothstep(.045,.151,scale))*sun;
   vec3 bed=mix(vec3(.016,.087,.089),tile,clarity)*(.373+.467*sun+.244*side+caustic);
   vec3 green=mix(vec3(.024,.075,.052),vec3(.127,.127,.048),smoothstep(.12,.711,silt));
   bed=mix(bed,green,clamp(.171+.379*cloud+silt,.0,.845));
   ${fishCode?'if(scale<.034)bed=shoal(bed,waterFromWorld*((bottom+a)*.5-waterOrigin),t,scale,sun);':''}
   ${fishCode?'bed*=vec3(.71,.746,.525);':''}
   bed*=1.-.892*night;
   float mu=clamp(dot(E,n),0.,1.);
   float fresnel=.092+.753*pow(1.-mu,3.26);
   vec3 color=mix(bed,reflected*vec3(.942,.985,.974),fresnel);
   color+=pow(max(0.,dot(R,sunVector)),516.)*sun*sunColor*.614;
   if(landSeason<.5&&scale<.073){
     vec2 drift=p+vec2(.049*cos(.234*t+p.x*.31),.084*sin(.251*t-p.y*.142));
     float layer=petals(drift,scale,t);
     float bank=1.-smoothstep(.61,3.167,abs(p.y+.531*p.x-3.271));
     layer=max(layer,bank*petals(drift*1.227+vec2(.089,.214),scale,t*.66));
     color=mix(color,vec3(.984,.748,.773)*(.439+.73*sun)*(1.-night*.914),layer*(1.-smoothstep(.021,.068,scale)));
   }
   ${splash?'color=mix(color,vec3(.613,.813,.849)*(.638+.31*sun)*(1.-.861*night),min(.82,aerated));':''}
   gl_FragColor=vec4(color,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`
 return o
}

// An enclosed space needs its own light falloff. The outdoor shader's sky
// reflection, snow settling and rain sheen must stop at the deck edge.
import * as T from 'three'
import {uniforms,mat} from './geometry.js'
import {garage,portal} from './garage-plan.js'
export const lampRows=[30.94,23.2,15.46,7.72,-.02,-7.76,-15.5]
export function coveredFinish(kind='concrete',map=null){
 const surface=mat(0xffffff,{map,metalness:kind==='car'?.16:.02,roughness:kind==='floor'?.41:.74})
 surface.name='车库 · '+kind
 surface.customProgramCacheKey=()=> 'garage-3.2-'+kind
 surface.onBeforeCompile=program=>{
  program.uniforms.indoorNight=uniforms.night
  program.uniforms.indoorRain=uniforms.wet
  program.vertexShader='varying vec3 vGarage;\n'+program.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
     vec4 deckPoint=vec4(transformed,1.);
     #ifdef USE_INSTANCING
       deckPoint=instanceMatrix*deckPoint;
     #endif
     vGarage=(modelMatrix*deckPoint).xyz;`)
  program.fragmentShader='varying vec3 vGarage; uniform float indoorNight,indoorRain;\n'+program.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 w=vGarage;
    float inward=max(0.,${garage.front.toFixed(3)}-w.z);
    float bay=mod(w.x+${(-garage.mid+garage.pitch/2).toFixed(4)},${garage.pitch.toFixed(4)})-${(garage.pitch/2).toFixed(4)};
    float row=mod(w.z-${lampRows[0]}+3.87,7.74)-3.87;
    float pool=exp(-.104*bay*bay-.17*row*row);
    float band=exp(-.475*abs(bay)-.45*abs(row));
    float opening=1.-smoothstep(${(portal.width*.5).toFixed(3)},${(portal.width*.5+1.35).toFixed(3)}+.52*inward,abs(w.x-(${garage.mid.toFixed(4)})));
    float daylight=opening*exp(-.206*inward)*(1.-.91*indoorNight)*(1.-.34*indoorRain);
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    vec3 eye=normalize(cameraPosition-w);
    float downLight=.75+.25*n.y;
    float ao=1.-.41*exp(-3.5*abs(w.y-(4.297-1.08*smoothstep(7.05,16.5,inward))));
    float recess=mix(1.,.145,smoothstep(6.,55.,inward));
    vec3 indirect=vec3(.077,.09,.11)+daylight*vec3(.285,.312,.34);
    vec3 tube=vec3(.91,.957,1.)*(.42*pool+.14*band)*downLight;
    float micro=fract(52.982*fract(dot(floor((w.xy+w.zz*vec2(.97,.32))*151.),vec2(.06711,.00584))));
    vec3 litBase=diffuseColor.rgb*(indirect+tube)*recess*ao;
    outgoingLight=litBase+min(outgoingLight,vec3(.83))*daylight*.32;
    ${kind==='concrete'?`
    outgoingLight*=.967+.066*micro;
    outgoingLight+=vec3(.009,.011,.012)*smoothstep(6.8,9.5,w.y)*pool;
    `:''}
    ${kind==='car'||kind==='glass'?`
    vec3 r=reflect(-eye,n);
    vec3 shine=w+r*clamp((8.24-w.y)/max(.08,r.y),0.,22.);
    float dx=abs(mod(shine.x+${(-garage.mid+garage.pitch/2).toFixed(4)},${garage.pitch.toFixed(4)})-${(garage.pitch/2).toFixed(4)});
    float dz=abs(mod(shine.z-${lampRows[0]}+3.87,7.74)-3.87);
    float strip=(1.-smoothstep(.9,1.65,dx))*(1.-smoothstep(.04,.34,dz));
    float value=pow(1.-clamp(dot(n,eye),0.,1.),3.);
    outgoingLight*=.645+.1*max(0.,n.y);
    outgoingLight+=vec3(.59,.77,.86)*(.14*strip*step(0.,r.y)+(.01+.075*daylight)*max(0.,n.y)+.052*value)*recess;
    ${kind==='glass'?`
    float gate=pow(max(0.,r.z),3.)*daylight;
    outgoingLight+=vec3(.087,.102,.13)*(.45+max(0.,r.y))*gate+.035*pool*smoothstep(.24,.54,n.y);
    `:''}
    `:''}
    ${kind==='floor'?`
    // Worn satin concrete. A broken highlight lines up with each row of
    // lights, without reflecting the outdoor sky onto the covered floor.
    vec3 mirror=w+reflect(-eye,n)*clamp((8.24-w.y)/max(.07,eye.y),0.,53.);
    float dx=abs(mod(mirror.x+${(-garage.mid+garage.pitch/2).toFixed(4)},${garage.pitch.toFixed(4)})-${(garage.pitch/2).toFixed(4)});
    float dz=abs(mod(mirror.z-${lampRows[0]}+3.87,7.74)-3.87);
    float ripple=(.69+.31*micro)*exp(-dx*dx*.53-dz*dz*.22);
    outgoingLight+=vec3(.07,.08,.092)*ripple*recess*(1.-smoothstep(24.,35.,w.z));
    outgoingLight+=vec3(.036,.042,.045)*indoorRain*exp(-inward*.78);
    `:''}
    #include <opaque_fragment>`)
 }
 return surface
}
export const insideConcrete=coveredFinish()
export const tireRubber=coveredFinish('rubber')
export const paintMetal=coveredFinish('car')
export const screenGlass=coveredFinish('glass')
export const litStrip=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false})
export const insideCar={body:paintMetal,window:screenGlass,rubber:tireRubber,light:paintMetal}

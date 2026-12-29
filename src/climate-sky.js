import {cloudCells} from './cloud-field.js';
import {cloudTransport} from './sky-transport.js';
import * as THREE from 'three';
import skylight from '../assets/skylight.jpg'
const domeTexture=new THREE.TextureLoader().load(skylight,texture=>texture.image.decode?.().catch(()=>{}))
domeTexture.wrapS=THREE.RepeatWrapping
domeTexture.anisotropy=4

// Periodic, locally generated noise. Baking the octaves once keeps the sky
// inexpensive on mobile and avoids texture seams when the viewer turns.
function cloudTexture() {
  const size = 512;
  const pixels = new Uint8Array(size * size * 4);
  const hash = (x, y) => {
    const n = Math.imul(x + 39, 374761393) + Math.imul(y + 11, 668265263);
    return ((Math.imul(n ^ (n >>> 13), 1274126177) >>> 0) / 4294967296);
  };
  const smooth = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;
  function noise(x, y, cells) {
    x = x / size * cells;
    y = y / size * cells;
    const i = Math.floor(x), j = Math.floor(y);
    const u = smooth(x - i), v = smooth(y - j);
    const get = (a, b) => hash(a % cells, b % cells);
    return mix(mix(get(i, j), get(i + 1, j), u),
      mix(get(i, j + 1), get(i + 1, j + 1), u), v);
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let density = 0;
      for (let i = 0; i < 7; i++) density += noise(x, y, 4 << i) * (0.51 ** i);
      const offset = (y * size + x) * 4;
      const shade = Math.round(density * 126);
      pixels.set([shade, shade, shade, 255], offset);
    }
  }
  const tex = new THREE.DataTexture(pixels, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

export const daylight = {
  // World direction is an artistic light setting, not a dated solar ephemeris.
  dawn:      ['#384b92','#ffac76','#ffb67b',[.15,.137,-.98],2.58,1.1],
  morning:   ['#2b72bc','#c9e4f6','#ffe2b5',[.6,.51,-.75],3.63,1.35],
  noon:      ['#256cc3','#8fbeed','#fff2de',[.42,.87,.57],3.74,1.365],
  afternoon: ['#226bb7','#ffeedb','#ffce8b',[-.69,.44,.58],3.8,1.3],
  dusk:      ['#43256f','#ff8966','#ff9c4a',[-.68,.103,.72],2.67,1.06],
  night:     ['#050f2d','#466197','#a4caff',[.50,.328,-.79],.79,.83]
};

export function skyDome(scene) {
  const field=cloudCells();
  const volume=new THREE.Data3DTexture(field.data,field.size,field.size,field.depth);
  volume.wrapS=volume.wrapT=volume.wrapR=THREE.RepeatWrapping;
  volume.magFilter=THREE.LinearFilter;
  volume.minFilter=THREE.LinearMipmapLinearFilter;
  volume.generateMipmaps=true;
  volume.needsUpdate=true;
  const u = {
    uDomeSky:{value:domeTexture},uCloudCells:{value:volume},uWeatherDetail:{value:1},
    uTop: {value:new THREE.Color()}, uLow: {value:new THREE.Color()},
    uWarm: {value:new THREE.Color()}, uSun: {value:new THREE.Vector3()},
    uNight: {value:0}, uCover: {value:0}, uCloud: {value:cloudTexture()},
    uClock: {value:0}, uSeasonCloud:{value:new THREE.Vector3(1,1,0)}
  };
  const material = new THREE.ShaderMaterial({
    uniforms:u, side:THREE.BackSide, depthTest:true, depthWrite:false,
    vertexShader:`
      varying vec3 vRay;
      void main() {
        vRay = position;
        vec4 p = projectionMatrix * vec4(mat3(viewMatrix)*position,1.);
        gl_Position = p.xyww;
      }`,
    fragmentShader:`
      #include <common>
      varying vec3 vRay;
      uniform vec3 uTop,uLow,uWarm,uSun;
      uniform vec3 uSeasonCloud;
      uniform float uCover,uNight,uClock;
      uniform sampler2D uCloud;
      float hash21(vec2 p){
        vec3 h=fract(p.xyx*vec3(.1031,.103,.0973));
        h+=dot(h,h.yzx+33.33);
        return fract((h.x+h.y)*h.z);
      }
      float noise2(vec2 p){return texture2D(uCloud,p).r;}
      ${cloudTransport}
      vec3 stars(vec3 r){
        vec2 seed=vec2(atan(r.z,r.x)*.5/PI,asin(min(r.y,1.))/PI);
        vec3 stars=vec3(0.);
        for(int i=0;i<2;i++){
          vec2 p=seed*vec2(480.,240.)*(1.+float(i)*1.5);
          vec2 cell=floor(p);
          float s=hash21(cell+floor(uSeasonCloud.xy*160.)),b=hash21(cell.yx+3.41);
          float rad=length(fract(p)-.16-.68*vec2(b,hash21(cell+313.4)));
          float size=.078+.072*b;
          float w=1.-smoothstep(.02,size,rad);
          stars+=mix(vec3(.6,.8,1.),vec3(1.,.87,.68),b)*w*w*step(.935+float(i)*.015,s)*
            (.74+.26*sin(uClock*(.4+b*2.)+s*412.))*mix(.25,2.,b*b);
        }
        return stars;
      }
      // Decode a compressed upper hemisphere from a CC0 sky scan. Its horizon is
      // discarded. Colour, disc, atmospheric extinction and storms are local.
      uniform sampler2D uDomeSky;
      vec3 cirrus(vec3 ray,float h,vec3 base,float toward){
        vec3 v=normalize(ray+vec3(-.000093*uClock,.0,.000046*uClock)*h);
        float elev=asin(clamp(v.y,.0,1.));
        float wrap=atan(v.x,-v.z)*.15915494309;
        float height=(elev+.102*pow(1.-h,2.3))*.63661977;
        vec2 coord=vec2(wrap+.189+.025*uSeasonCloud.y,height);
        vec3 q=texture2D(uDomeSky,coord).rgb;
        q=q*q;
        vec3 film=q/max(vec3(.025),1.-q);
        float coarse=max(0.,(film.r-.075-.16*pow(1.-h,4.)));
        float white=smoothstep(.052,.76,coarse);
        float highlight=clamp(coarse*1.33,0.,1.65);
        vec3 blue=mix(uTop*vec3(.82,.947,1.034),uLow*.795,exp(-h*13.74));
        blue+=vec3(.055,.065,.071)*clamp(film.b-.29,.0,.5);
        vec3 cap=mix(vec3(.28,.41,.63),vec3(2.54,2.58,2.77),clamp(highlight*.71,.0,1.));
        vec3 shade=mix(blue,cap,white);
        shade=mix(shade,base,.81*smoothstep(.55,1.,toward));
        return shade;
      }
      void main() {
        vec3 ray=normalize(vRay);
        float h=max(ray.y,0.);
        float toward=max(0.,dot(ray,uSun));
        float lowSun=(1.-smoothstep(.132,.36,uSun.y))*(1.-uNight)*(1.-uCover);
        float haze=exp(-h*(mix(4.65,11.6,(1.-lowSun)*(1.-uCover)*(1.-uNight))));
        vec3 base=mix(uTop,uLow,haze);
        vec3 band=mix(vec3(.94,.14,.24),vec3(1.08,.27,.085),toward);
        base=mix(base,band,lowSun*.65*exp(-14.*abs(h-.136)));
        base=mix(base,vec3(.27,.096,.32),lowSun*.4*exp(-9.*abs(h-.30)));
        float angle=length(ray-uSun);
        float apparentRadius=mix(.0106,.0162,lowSun);
        float disc=1.-smoothstep(apparentRadius,apparentRadius+.0017,angle);
        float ice=pow(toward,12.)*.12+.21*pow(toward,160.);
        if(uNight>.5){
          base+=stars(ray)*smoothstep(.016,.29,h)*(1.-uCover);
          vec2 uv=vec2(dot(ray-uSun,normalize(cross(uSun,vec3(0.,1.,0.)))),ray.y-uSun.y)*12.;
          float craters=smoothstep(.29,.73,noise2(uv)+.23*(noise2(uv*3.)-.4));
          float lunar=smoothstep(.015,.019,angle);
          float maria=.97+.18*noise2(uv*4.2);
          base+=vec3(.6,.76,1.)*(ice*.23+pow(toward,1800.)*.29+(1.-smoothstep(.018,.019,angle))*(2.34-craters*1.68)*maria*(1.-.41*lunar));
        }else{
          base+=uWarm*(1.-uCover)*(ice+pow(toward,13.)*(.13+lowSun*.68)+pow(toward,700.)*.95+disc*15.);
        }
        float photographic=(1.-smoothstep(.11,.74,uCover))*(1.-uNight)*smoothstep(.164,.52,uSun.y);
        vec3 rgb=base;
        float factor=photographic*smoothstep(.001,.052,h);
        if(factor<.976)rgb=overSky(base,ray,h,toward,lowSun);
        if(factor>.0)rgb=mix(rgb,cirrus(ray,h,base,toward),factor);
        gl_FragColor=vec4(rgb,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1,36,20),material);
  mesh.name='十堰 · 三维云层与星月';
  mesh.frustumCulled=false;mesh.renderOrder=999;
  scene.add(mesh);
  return {mesh,u};
}

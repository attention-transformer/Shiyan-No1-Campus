import * as T from 'three';
import {directions,domeProjection} from './dome-grid.js';

// One depth atlas for the whole campus. It is rendered once from the
// static building silhouettes, not every frame or when the clock changes.
// A single comparison sampler, with hardware four-tap filtering, handles
// all nine sky directions. No readback or image files are needed.
export function campusDome(renderer,small){
  const active=renderer.capabilities.maxTextureSize>=1536;
  const w=small?512:1024,h=w*7/8;
  const depth=active?new T.DepthTexture(w*3,h*3,T.UnsignedShortType):null;
  if(depth){
    depth.compareFunction=T.LessEqualCompare;
    depth.minFilter=depth.magFilter=T.LinearFilter;
  }
  const target=active?new T.WebGLRenderTarget(w*3,h*3,{
    format:T.RedFormat,type:T.UnsignedByteType,depthBuffer:true,depthTexture:depth,stencilBuffer:false
  }):null;
  const uniforms={
    skyDepth:{value:depth},skyRays:{value:directions.map(p=>new T.Vector4(...p))},
    skyPitch:{value:active?768/w:0}
  };
  function capture(group){
    if(!target)return;
    const last=renderer.getRenderTarget(),auto=renderer.autoClear;
    const eye=new T.OrthographicCamera(-1,1,1,-1,.1,1);
    try{
      renderer.autoClear=false;
      renderer.setRenderTarget(target);renderer.clear(false,true,false);
      for(const dir of directions){
        target.viewport.set(dir[2]*w,dir[3]*h,w,h);
        eye.projectionMatrix.set(...domeProjection(dir));
        eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
        renderer.setRenderTarget(target);renderer.render(group,eye);
      }
    }finally{
      renderer.autoClear=auto;
      renderer.setRenderTarget(last);
    }
  }
  return {capture,uniforms};
}

export const skyVisibility=`
  uniform highp sampler2DShadow skyDepth;
  uniform vec4 skyRays[9];
  uniform float skyPitch,cloud;
  

  // Estimate the fraction of diffuse sky lighting that reaches a surface.
  // Small moments of shade are kept warm by reflected ground light. Mask
  // large self-occlusion with a normal bias tied to the footprint of a texel.
  float blockedSky(vec3 viewPoint,vec3 n,vec3 hdrColor){
    if(skyPitch<.01)return 0.;
    vec3 p=wPos;
    if(p.y>78.||p.y< -26.)return 0.;
    vec3 normal=normalize(wN);
    float radial=abs(normal.y);
    vec3 pos=p+normal*skyPitch*mix(.769,.223,radial);
    float total=0.,shade=0.;
    float threshold=(90.-pos.y-.105)/122.;
    #pragma unroll_loop_start
    for ( int i = 0; i < 9; i ++ ) {
     {
      vec4 d=skyRays[ i ];
      vec3 L=normalize(vec3(d.x,1.,d.y));
      float weight=.16+max(0.,dot(normal,L));
      vec2 uv=(pos.xz-pos.y*d.xy+vec2(18.,-65.))/vec2(768.,-672.)+.5;
      float inside=1.-smoothstep(.462,.497,max(abs(uv.x-.5),abs(uv.y-.5)));
      float visibility=textureLod(skyDepth,vec3((d.zw+clamp(uv,.003,.997))/3.,threshold),0.);
      shade+=weight*(1.-visibility)*inside;
      total+=weight;
     }
    }
    #pragma unroll_loop_end
    float amount=clamp(shade/total,0.,1.);
    float lit=smoothstep(.23,1.39,dot(hdrColor,vec3(.23,.677,.093)));
    float strength=mix(.468,.143,night)*(1.-lit*.72*(1.-cloud));
    // A soffit sees mostly light reflected from below. Give that lobe
    // a base radiance even where direct upward rays are fully blocked.
    strength*=mix(1.,.65,smoothstep(.24,.78,-normal.y));
    strength*=mix(.65,1.,smoothstep(.01,.22,max(hdrColor.r,max(hdrColor.g,hdrColor.b))));
    return strength*amount*(1.-smoothstep(180.,390.,-viewPoint.z));
  }
`;

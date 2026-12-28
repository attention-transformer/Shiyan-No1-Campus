export const densityProfile=`
float weather(vec4 field){
  return .715*field.r+.175*field.g+.076*field.b+.034*field.a;
}
float depthAt(vec4 cell,float t,float cut) {
  float cap=abs(t-.341);
  float walls=.232*cap*cap+.336*cap*cap*cap+.224*(1.-smoothstep(-.03,.21,t));
  return weather(cell)-walls-cut;
}
`;
// Angles are camera rays, distances in model units (two metres each).
// The curved altitude shell and wind are in campus space, independent of yaw.
export const cloudTransport=`
uniform highp sampler3D uCloudCells;
uniform float uWeatherDetail;
float fb(vec2 x,float d){return textureLod(uCloud,x,d).r;}
vec2 circulate(vec2 x,float k){return mat2(cos(k),-sin(k),sin(k),cos(k))*x;}

vec3 veilLight(vec3 base,vec3 ray,float h,float lowSun,float toward){
  vec2 high=ray.xz/max(.053,h+.044)*.178+cameraPosition.xz*.000085+uClock*vec2(.0007,-.000175);
  high=circulate(high,uSeasonCloud.y+1.58);
  high=high*vec2(.63,2.4)+uSeasonCloud.xy;
  vec2 d=vec2(noise2(high*.31),noise2(high*.41+2.37))-.5;
  high+=d*.137;
  float v=noise2(high)*.51+.32*noise2(high*2.77)+.17*noise2(high*7.11+d*.26);
  float amount=.009+.18*smoothstep(.44,.76,v);
  vec3 petal=mix(mix(uLow,vec3(1.14,1.06,1.),.42),mix(vec3(.962,.456,.49),uWarm*1.45,toward),lowSun);
  return mix(base,petal,amount*(1.-uNight*.963)*smoothstep(.05,.232,h));
}
${densityProfile}
vec3 overSky(vec3 base,vec3 ray,float h,float toward,float lowSun){
  base=veilLight(base,ray,h,lowSun,toward);
  // A distant point near a horizontal ray intersects the shell farther
  // away than an overhead ray. Limit grazing distance with a curved horizon.
  float alt=max(185.,552.-cameraPosition.y-uCover*166.);
  float slope=sqrt(max(.00001,h*h+alt*.00000295));
  float thickness=(138.+75.*uCover)*(2.1-uSeasonCloud.x)*.93;
  vec2 wind=uClock*vec2(.000491,.000229);
  vec2 drift=uSeasonCloud.xy*vec2(1.171,.673)+vec2(.271,-1.63)+wind;
  vec2 sea=ray.xz/slope;
  vec2 fac=vec2(1.,.89)*vec2(.56+.41*uSeasonCloud.x,.68+.32*uSeasonCloud.y)*.00031;
  vec2 p=(cameraPosition.xz+sea*alt)*fac;
  vec2 rayDelta=sea*thickness*fac;
  vec2 footprint=vec2(length(dFdx(p)),length(dFdy(p)));
  float mip=clamp(log2(max(.0001,110.*max(footprint.x,footprint.y))),-5.5,5.);
  if(ray.y<=.006)return mix(uLow,base,smoothstep(-.029,.091,ray.y));
  // A broad weather pattern and the small three-dimensional cells have
  // incommensurate periods so the horizon doesn't show a repeated strip.
  vec2 weatherUv=(p+.38*rayDelta)*.627+drift*.75;
  float front=fb(weatherUv,mip+1.04);
  float field=fb((weatherUv.yx+drift*.4)*1.931,mip+1.82);
  float cut=.548-uCover*.227+uSeasonCloud.z+uNight*.047+.117*(.5-front)+.049*(.5-field);
  float towardSoft=pow(toward,3.);
  float phase=pow(toward,38.)*.93+.16*towardSoft;
  vec3 rim=mix(vec3(1.36,1.46,1.63),uWarm*vec3(2.64,2.06,1.917),lowSun);
  vec3 shade=mix(vec3(.187,.281,.431),vec3(.092,.12,.159),uCover);
  shade=mix(shade,vec3(.213,.083,.19),lowSun);
  vec3 stepLight=vec3(uSun.xz,.54+uSun.y*.55)*vec3(.0097,.0097,.0213);
  float n=uWeatherDetail<.5?10.:(uWeatherDetail<1.5?16.:23.);
  float jitter=hash21(gl_FragCoord.xy);
  float alpha=0.;
  vec3 glow=vec3(0.);
  float inc=1./n;
  float dt=(.483+.034*jitter)*inc;
  float cost=inc*min(26.,8.98/(.227+slope));
  for(int k=0;k<23;k++) {
    if(float(k)>=n||alpha>.987) break;
    float t=dt+inc*float(k);
    vec2 uv=p+rayDelta*t+drift+t*vec2(-.008,.003);
    vec3 q=vec3(uv,.137*uSeasonCloud.y+.141*t);
    vec4 values=textureLod(uCloudCells,q,mip);
    float den=depthAt(values,t,cut);
    if(den<-.082)continue;
    vec4 torn=textureLod(uCloudCells,q*3.872+vec3(wind*-.71,.136),mip+1.87);
    vec4 edge=textureLod(uCloudCells,q.yzx*13.413+vec3(.24,wind.yx),mip+3.75);
    float scallop=.145*(torn.g-.445)+.092*(torn.r-.5)+.068*(torn.a-.417);
    float fibre=.098*(edge.g-.433)+.058*(edge.b-.497);
    den+=scallop+fibre*mix(.49,1.,smoothstep(-.05,.105,.103-den));
    den+=.045*(fb(uv*29.+t*.023-wind,mip+7.11)-.45);
    
    float amount=smoothstep(.0,.127,den);
    if(amount<.003)continue;
    float close=depthAt(textureLod(uCloudCells,q+stepLight*.49,mip+.33),t+.058,cut);
    float far=depthAt(textureLod(uCloudCells,q+stepLight*1.72,mip+1.17),t+.204,cut);
    float mass=max(.0,.47*close+.53*far);
    float shadow=exp(-18.9*mass-4.5*max(0.,den));
    float rimStrength=(1.-smoothstep(.0,.078,den))*(.31+.76*shadow);
    float lit=clamp(.037+.303*t+.60*shadow+.276*(values.g-.45)+.87*(den-close)+.31*(torn.r-.5)-uCover*.193,.017,1.);
    vec3 radiance=mix(shade,rim,lit*(1.-.905*uCover))*(.86+.24*torn.r+.18*(edge.r-.5));
    radiance+=uWarm*(1.-uCover)*phase*(2.42*rimStrength+shadow*.975);
    radiance=mix(radiance,mix(uTop,uLow,.12+.48*lit)+vec3(.16,.217,.38)*phase*rimStrength,uNight);
    radiance=mix(radiance,uLow*.85,(1.-smoothstep(.021,.31,h))*.56);
    float opac=(1.-exp(-amount*cost))*(1.-alpha);
    glow+=opac*radiance;alpha+=opac;
  }
  float fade=smoothstep(.012,.142,ray.y);
  vec3 rgb=base*(1.-alpha*fade)+glow*fade;
  return mix(uLow,rgb,smoothstep(-.029,.091,ray.y));
}
`;

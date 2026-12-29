import * as T from 'three'
import {plazaGLSL} from './plaza.js'
import {drivePaint} from './drive-paint.js'
import {campusDome,skyVisibility} from './sky-visibility.js'
import {gym,south,localNorthGLSL,localEntryGLSL,localSouthGLSL,H,clamp,ground,buildings,trees,lamps,roof,inside,random} from './site.js'

// A metric surface model for tracing reflected rays. RGBA contain the top,
// underside of crown, highest solid wall and the terrain height, in 0.4 m increments.
export function buildRelief(){
 const w=1440,h=1280,a=new Uint8Array(w*h*4)
 const encode=v=>clamp(Math.floor((v+28)*2.5+.5),1,255)
 for(let i=0;i<h;i+=4)for(let j=0;j<w;j+=4){
   const x=j*.5-360,z=i*.5-240,d=encode(inside(x,z,roof)?H:ground(x,z))
   for(let k=0;k<4;k++)for(let l=0;l<4;l++)a[((i+k)*w+j+l)*4+3]=d
 }
 function stamp(x,z,dx,dz,cb){
  for(let i=Math.max(0,Math.floor((z+240-dz)*2));i<Math.min(h,Math.ceil((z+240+dz)*2));i++)
    for(let j=Math.max(0,Math.floor((x+360-dx)*2));j<Math.min(w,Math.ceil((x+360+dx)*2));j++)
     cb((i*w+j)*4,j*.5-359.75,i*.5-239.75)
 }
 for(const {f,w,d,y1} of buildings){
   const rw=Math.abs(f.c)*w/2+Math.abs(f.s)*d/2,rd=Math.abs(f.s)*w/2+Math.abs(f.c)*d/2
   stamp(f.x,f.z,rw,rd,(k,x,z)=>{
    let [u,v]=f.back(x,z)
    if(Math.abs(u)<w/2&&Math.abs(v)<d/2)a[k+2]=Math.max(a[k+2],encode(y1))
   })
 }
 for(const [x,z,t,type] of trees){
   const r=(type===3?.25:.43)*t,y=ground(x,z)
   stamp(x,z,r,r,(k,X,Z)=>{
    let dist=(X-x)**2+(Z-z)**2
    if(dist>=r*r)return
    let size=t*.32*Math.sqrt(1-dist/(r*r)),hi=encode(y+.68*t+size)
    if(a[k]<hi){a[k]=hi;a[k+1]=encode(y+.64*t-size)}
   })
 }
 const map=new T.DataTexture(a,w,h,T.RGBAFormat)
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;return map
}
export function localIrradiance(){
 const W=1440,H=1280,a=new Uint8Array(W*H*4)
 function disk(x,z,range,s,c){
  const i0=Math.max(0,Math.floor((x+360-range)*2)),j0=Math.max(0,Math.floor((z+240-range)*2))
  for(let j=j0;j<Math.min(H,(z+240+range)*2);j++)for(let i=i0;i<Math.min(W,(x+360+range)*2);i++){
   const q=((i*.5-x-359.75)**2+(j*.5-z-239.75)**2)/(range*range)
   if(q>=1)continue
   const v=255*s*(1-q)**2/(1+3*q),k=(j*W+i)*4
   for(let b=0;b<3;b++)a[k+b]=clamp(a[k+b]+v*c[b],0,255)
  }
 }
 const glow=[1,.64,.27],cool=[.52,.76,1]
 for(const [x,y,z] of lamps)disk(x,z,10.4,.58,glow)
 // Low reflected light on the high terrace from the adjacent walkway
 // and the lamps above its retaining wall.
 disk(-239.73,-37.371,18.231,.138,[.763,.781,.833])
 disk(-243.294,-25.162,15.781,.113,[.883,.741,.522])
 for(const {f,w,d} of buildings)if(w>10){
  for(let x=-w*.5+2;x<w*.5;x+=7.5)for(let side of [-1,1]){
    let [X,Z]=f(x,side*(d*.5+.3))
    disk(X,Z,12,.19,side===1?glow:cool)
  }
 }
 for(let i=-1;i<=1;i++){
   disk(-80,i*26,27,.34,cool);disk(i*33,-48,24,.24,cool)
 }
 for(const [x,z] of [[4.4,57],[12,66],[-33,100],[5,83],[-67,52],[-49,45],[2,-34],[51,40]])disk(...south(x,z),9.5,.52,glow)
 const light=new T.DataTexture(a,W,H,T.RGBAFormat);light.minFilter=light.magFilter=T.LinearFilter;light.needsUpdate=true
 return light
}
// These uniform objects must keep their identity. Programs may already be
// linking while the rest of the site is planted. No draw uses an empty map.
export function prepareLighting(renderer,scene,uniforms){
 const dome=campusDome(renderer,innerWidth<=780||renderer.capabilities.maxTextureSize<3072)
 Object.assign(uniforms,dome.uniforms,{
  streetLight:{value:null},silhouette:{value:null},granules:{value:null},
  reflectionSteps:{value:21},cloud:{value:.02},inkSky:{value:new T.Color()},
  hazeSky:{value:new T.Color()},sunVector:{value:new T.Vector3()},
  sunColor:{value:new T.Color()},landSeason:{value:0}
 })
 return async function finishLight(prepare,yieldFrame){
  const temp=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
  const hidden=[]
  scene.traverse(o=>{
   if(o.visible&&o.isMesh&&(o.material.userData.canopy||o.material.transparent||!o.castShadow&&o.name!=='主地形')){
     hidden.push(o);o.visible=false
   }
  })
  scene.overrideMaterial=temp
  try{dome.capture(scene)}finally{scene.overrideMaterial=null;hidden.forEach(o=>o.visible=true);temp.dispose()}
  await yieldFrame()
  prepare?.()
  uniforms.silhouette.value=buildRelief()
  const rand=random(11973),n=512,data=new Uint8Array(n*n*4)
  for(let i=0;i<data.length;i++)data[i]=rand()*256
  const grain=new T.DataTexture(data,n,n,T.RGBAFormat)
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.generateMipmaps=true;grain.minFilter=T.LinearMipMapLinearFilter;grain.magFilter=T.LinearFilter
  grain.anisotropy=4;grain.needsUpdate=true
  uniforms.streetLight.value=localIrradiance()
  uniforms.granules.value=grain
 }
}
export const lightingGLSL=skyVisibility+drivePaint+`
 uniform sampler2D silhouette,granules,roadPhoto,stonePhoto,grassPhoto,blockPhoto,street,streetLight;
 uniform vec3 hazeSky,inkSky,sunVector,sunColor;
 uniform float landSeason;
 uniform int reflectionSteps;
 float squareValue(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
 }
 vec4 here(vec2 p){return textureLod(silhouette,(p+vec2(360.,240.))/vec2(720.,640.),0.)*102.-28.;}
 vec3 traceCampus(vec3 p,vec3 v){
   float fade=1.-night*.87;
   vec3 sky=mix(hazeSky,inkSky,smoothstep(-.07,.55,v.y));
   float shine=pow(max(0.,dot(v,sunVector)),215.);
   sky+=shine*sunColor*(1.-cloud)*2.22;
   float dist=.82;
   bool past=false;
   for(int i=0;i<reflectionSteps;i++){
     vec3 q=p+v*dist;
     vec4 cell=here(q.xz);
     bool leaf=(cell.x>q.y&&cell.y<q.y);
     bool wall=cell.z>q.y;
     if(past&&(wall||leaf||q.y<cell.w)){
      float rnd=textureLod(granules,q.xz*.003+q.y*.00064,1.).r;
      if(leaf)return mix(vec3(.014,.038,.01),vec3(.036,.094,.024),rnd)*fade;
      if(wall){
       vec2 pane=(vec2(q.x+q.z,q.y)-vec2(0.,cell.w))/vec2(3.62,3.72);
       float glass=step(.18,fract(pane.x))*step(.3,fract(pane.y))*step(fract(pane.y),.85);
       return mix(vec3(.43,.41,.383)*(.36+rnd*.48),vec3(.048,.071,.092),glass)*fade+night*glass*step(.68,squareValue(floor(pane)))*vec3(.63,.38,.14);
      }
      return mix(vec3(.12,.123,.117),vec3(.24,.23,.185),rnd)*fade;
     }
     if(q.y>cell.z+.08)past=true;
     dist+=.99+dist*.19;
     if(q.y>66.)break;
   }
   return sky*mix(.42,.95,smoothstep(.0,.3,v.y));
 }
 float joint(vec2 uv,float width){
   vec2 deriv=min(fwidth(uv),vec2(1.5)),gap=abs(fract(uv+.5)-.5);
   vec2 v=1.-smoothstep(vec2(width)-deriv*.45,vec2(width)+deriv*.45+.0002,gap);
   return max(v.x,v.y)*(1.-smoothstep(.041,.286,max(deriv.x,deriv.y)));
 }
${plazaGLSL}
 vec3 pavement(vec3 surface,vec3 p){
   vec2 w=p.xz;
   float d=distance(cameraPosition,p);
   vec2 q=${localSouthGLSL('w')};
   float contact=1.-smoothstep(24.,130.,d);
   float mottle=texture2D(granules,w*.000096).g;
   float detail=texture2D(granules,w*.0537).r;
   vec3 color=surface*(.92+.16*mottle);
   vec2 st=w*vec2(.162,.168);
   vec4 field=texture2D(street,(w+vec2(360.,240.))/vec2(720.,640.));
   float road=field.x*12.-6.;
   float center=(field.y*255.-128.)/20.;
   vec2 gate=${localEntryGLSL('w')};
   if(gate.y> -15.9&&gate.y<50.&&abs(gate.x)<6.3){
    center=gate.x;
    road=abs(gate.x)-4.25;
   }
   vec2 ng=${localNorthGLSL('w')};
   // Straight edge at the wicket, followed by the right-hand return
   // around the cedar wall. Preserve the short white separator visible
   // through the gate in the school film, including on wet pavement.
   float apex=1.-smoothstep(6.07,14.04,ng.x);
   float arc=length(ng-vec2(14.773,-.124))-15.034;
   float bend=smoothstep(-20.,-16.873,ng.y)*(1.-smoothstep(-.105,.352,ng.y))*apex;
   if(ng.x> -9.91&&ng.x<14.04&&bend>.001){
     road=mix(road,abs(arc)-4.,bend);
     center=mix(center,arc,bend);
   }
   bool atNorth=ng.x> -6.3&&ng.x<21.184&&ng.y>.03&&ng.y<23.01;
   bool northFront=ng.y>1.917&&ng.y<23.&&ng.x> -6.3&&ng.x<24.1;
   if(atNorth){
     // The approach fans out to join the descending street. Use one
     // field for the tarmac, tiled edge and box, including the flare
     // at the crossing, so the hatch isn't sliced by the old centre.
     float walkingEdge=-4.168-.061*min(ng.y,9.78)-ng.x;
     float bound=ng.y-(14.37+.404*ng.x+.031*max(0.,ng.x-5.)*max(0.,ng.x-5.));
     float right=ng.x-19.32+.27*(ng.y-11.69);
     float pavementEdge=max(max(walkingEdge,bound),right);
     float weight=(1.-smoothstep(9.94,21.077,ng.x))*(1.-smoothstep(15.2,22.74,ng.y));
     road=mix(road,pavementEdge,weight);
   }
   float curbAA=clamp(fwidth(road)*.58,.007,.32);
   float border=1.-smoothstep(.04-curbAA,.04+curbAA,abs(road+.33));
   float mid=1.-smoothstep(.066-curbAA,.066+curbAA,abs(center));
   vec3 asphalt=texture2D(roadPhoto,st).rgb;
   vec3 aggregate=texture2D(stonePhoto,w*.254).rgb;
   vec3 meadow=texture2D(grassPhoto,.32*w).rgb;
   bool precinct=q.x> -37.7&&q.x<39.51&&q.y> -32.68&&q.y<81.7;
   vec2 lanes=precinct?walkingLane(q):vec2(12.);
   bool square=precinct&&lanes.y<0.&&q.y<35.95;
   bool nSquare=w.x>-229.61&&w.x< -168.39&&w.y> -97.43&&w.y< -39.83;
   if(precinct&&q.y>35.9&&lanes.y<0.)color=graniteCourt(q,mottle,detail,contact,aggregate.g);
   else if(square||nSquare){
    vec2 c=square?q-vec2(4.40,6.9625):w+vec2(199.,68.63);
    vec2 uv=c/(square?vec2(.995,.50208):vec2(.90));
    float tone=squareValue(floor(uv)+7.);
    float stripe=joint((c+(square?vec2(23.88,27.1125):vec2(30.6,28.8)))/(square?vec2(5.97,6.025):vec2(7.2)),square?.043:.031);
    float seam=joint(uv,.012);
    {
     color=mix(nSquare?vec3(.102,.119,.135):vec3(.134,.214,.286),vec3(.013,.021,.033),stripe*.967);
     if(square){
       vec2 limits=abs(c)-vec2(24.12,27.335);
       float band=max(limits.x,limits.y);
       float foot=1.-smoothstep(.03,.31,band);
       vec3 stone=mix(vec3(.298,.377,.428),vec3(.503,.566,.604),.33+.24*tone+.23*smoothstep(-.19,.19,cos(c.y*.398)));
       color=mix(stone*vec3(.769,.824,.832),color,foot);
       if(q.y< -14.26&&q.y> -20.12&&abs(c.x)<3.99){
         color=mix(vec3(.091,.149,.033),vec3(.205,.268,.055),.49*mottle+.5*detail);
         seam=0.;
       }
     }
     if(nSquare){
       color=mix(color,vec3(.291,.278,.257),stripe*.986);
         vec2 k=vec2(abs(abs(w.x+202.36)-13.9),abs(abs(c.y)-13.82));
         float tiles=1.-joint(k/1.687,.062);
         if(max(k.x,k.y)<2.637)color*=mix(.425,.128,tiles);
     }
    }
    color*=.58+.865*aggregate.g;
    color*=.92+.09*mottle+.14*(tone-.5)*contact-.38*seam+.08*detail;
   }else if((q.x>52.3&&q.x<79.7&&q.y>9.1&&q.y<38.83)||
     (q.x>29.4&&q.x<79.2&&q.y>29.03&&q.y<42.51)){
     // Painted staggered bays on each side of the driving aisle.
     float aa=clamp(fwidth(q.x)*.63,.011,.159);
     float x=abs(abs(q.x-62.4)-6.1);
     float lineY=abs(fract((q.y-9.477)/2.745+.5)-.5)*2.745;
     float stripe=min(abs(x-2.54),max(lineY,x-2.54));
     float bay=1.-smoothstep(.039-aa,.047+aa,max(stripe,max(9.46-q.y,q.y-31.46)));
     if(q.x<36.56&&q.x>30.12&&q.y>35.8){
       vec2 st=q-vec2(33.29,38.59);
       bay=max(bay,(1.-smoothstep(.049-aa,.057+aa,min(abs(abs(st.x)-3.16),abs(st.y+2.736)))));
       bay=max(bay,joint(mat2(.707,.707,-.707,.707)*st/1.157,.039));
     }
     if(q.x>=41.02&&q.x<78.32)bay=max(bay,1.-smoothstep(.047-aa,.063+aa,abs(abs(q.y-35.25)-3.21)));
     if(q.x>40.79&&q.x<73.346){
       float cutoff=abs(fract((q.x-40.829)/5.416+.5)-.5)*5.416;
       float edge=abs(q.y-39.745)-1.283;
       bay=max(bay,1.-smoothstep(.043-aa,.052+aa,max(edge,min(abs(edge),cutoff))));
     }
     color=mix(vec3(.111,.122,.14)*(.55+1.32*asphalt.g),vec3(.875,.68,.334),bay*(.78+.23*detail));
   }else if(road<1.34){
    vec3 paint=vec3(.124,.132,.15)*(.4+asphalt.g*1.66)*(.82+.33*detail);
    float mark=step(1.77,field.z*10.2)*mid*(1.-smoothstep(-.56,-.49,road));
     if(abs(gate.x)<9.&&gate.y> -5.&&gate.y<9.){
     if(gate.y>3.26&&gate.y<8.15){
      mark=1.-smoothstep(.044-curbAA,.044+curbAA,abs(abs(gate.y-5.7)-2.42));
      mark=max(mark,joint(mat2(.707,.707,-.707,.707)*gate/1.56,.033));
     }
    }else if(q.y>74.&&q.y<94.&&q.x> -42.&&q.x< -26.)mark=mid;
     if(gate.y>8.15&&gate.y<11.3&&abs(gate.x)<4.2)mark=0.;
         // Crossing visible beside the upper refectory in April 2025.
     if(northFront)mark=0.;
     if(atNorth||abs(ng.x)<15.&&ng.y> -13.&&ng.y<=.03){
      mark=0.;
      if(atNorth){
       border*=1.-smoothstep(.28,1.4,ng.y);
       float u=ng.x+.056*ng.y;
       if(ng.y>3.591&&ng.y<12.866&&u<10.44&&u> -4.116){
        float edge=min(4.621-abs(ng.y-8.24),7.264-abs(u-3.147));
        mark=max(1.-smoothstep(.087,.121,edge),joint(mat2(.762,.649,-.649,.762)*vec2(u,ng.y)/1.474,.036));
       }
       vec2 xy=mat2(.89,-.456,.456,.89)*(ng-vec2(12.811,8.57));
       if(abs(xy.x)<2.61&&abs(xy.y)<4.15){
        float cross=abs(fract(xy.x/.87)-.5);
        mark=0.;
        border=max(border,1.-smoothstep(.246-curbAA,.246+curbAA,cross));
       }
      }
     }
     if(bend>.001){
       float dash=1.-smoothstep(.548-curbAA,.548+curbAA,abs(fract((ng.y+.38)/2.16)-.5)*2.16);
       float stripe=1.-smoothstep(.046-curbAA,.046+curbAA,abs(arc-.827));
       stripe*=max(dash,smoothstep(-6.58,-3.31,ng.y));
       border=max(border,stripe*bend);
       paint*=1.+.244*bend;
     }
     // Separate material mask keeps the paint aligned at grazing angles.
     float dy=abs(w.y-10.64);
     if(abs(w.x+152.36)<3.54&&dy<3.13){
       float x=abs(fract((w.x+155.49)/.695+.5)-.5)*.695;
       float aa=max(.013,curbAA);
       float bar=(1.-smoothstep(.189-aa,.189+aa,x))*(1.-smoothstep(1.765-aa,1.765+aa,dy));
       border=max(border,max(bar,1.-smoothstep(.08-aa,.08+aa,abs(dy-2.994))));
       mark*=smoothstep(2.91,3.1,dy);
     }
     if(!atNorth&&w.x> -325.4&&w.x< -283.85&&w.y< -104.)mark*=smoothstep(-129.,-114.,w.y);
     // Centre is positive on the right when travelling downhill. Keep
     // the two painted directions opposite, even after the bend.
     float station=-w.x-w.y;
     if(w.x<-194.&&w.x>-304.5&&station>187.7&&station<433.6&&ng.y<.1){
       float p=abs(fract((station-4.)/5.66)-.5)*5.66;
       if(station<403.)mark=mid*(1.-smoothstep(1.61-curbAA,1.61+curbAA,p));
       float axial=(mod(station-195.17,54.7)-27.35)*(center>0.?-1.:1.)*.762;
       float width=abs(abs(center)-1.96);
       float shaft=max(width-.119,abs(axial+.52)-1.17);
       float head=max(abs(axial-.93)-.771,abs(width-.403*(1.7-axial))-.134);
       float glyph=min(head,min(shaft,max(width-.119,abs(axial-.775)-.78)));
       border=max(border,1.-smoothstep(-curbAA,curbAA,glyph));
     }
     // 4653857, 04:01–04:05. Dashed centre and warm yellow edges
     // on the wooded climb. Fade the dashed pattern below a pixel.
     float climb=1.-field.a;
     if(w.x< -181.&&w.x> -208.&&w.y>12.&&w.y<23.8){
       vec2 mouth=mat2(.95,-.312,.312,.95)*(w-vec2(-196.46,18.802));
       float stripe=abs(fract((mouth.x+.21)*1.37)-.5);
       float ramp=1.-smoothstep(3.031,3.311,abs(mouth.x));
       float crossing=1.-smoothstep(.217-curbAA,.217+curbAA,stripe);
       border=mix(border,crossing*(1.-smoothstep(1.04,1.154,abs(mouth.y-1.735))),ramp);
     }
     float period=abs(fract((w.y+.725)/3.917)-.5)*3.917;
     float dashAA=clamp(fwidth(w.y)*.52,.002,.835);
     float dashed=1.-smoothstep(.804-dashAA,.804+dashAA,period);
     mark*=mix(1.,dashed,climb);
     paint*=1.+climb*.176;
     // An open turn-in to the underground garage replaces the continuous
     // outside edge stripe. Keep the marking on the opposite uphill side.
     if(w.x> -136.&&w.x< -90.){
       float innerSide=mix(42.7,50.1,clamp((w.x+140.)/22.,0.,1.))
                    +4.25*clamp((w.x+118.)/15.,0.,1.)
                    +1.65*clamp((w.x+103.)/13.,0.,1.);
       if(w.y>innerSide-6.2&&w.y<innerSide-1.)border=0.;
     }
     float stencil=.78+.22*detail;
    paint=mix(paint,vec3(.863,.623,.197)*stencil,mark);
    paint=mix(paint,mix(vec3(.77,.76,.69),vec3(.947,.546,.071),climb)*stencil,border);
    paint=mix(paint,vec3(.33,.34,.33)*(.52+.94*aggregate.g),smoothstep(-curbAA,curbAA,road));
    color=mix(paint,color,smoothstep(1.13,1.34,road));
   }else if(surface.g>surface.r*1.2&&surface.g>surface.b*1.5){
    vec3 autumn=vec3(.52,.41,.087),dormant=vec3(.48,.361,.189);
    if(landSeason>1.5)color=mix(color,landSeason>2.5?dormant:autumn,landSeason>2.5?.72:.15);
    color*=vec3(.74,.79,.9)*(.2+meadow*1.48)*(.74+.46*texture2D(granules,w*.000353).x);
   }else{
    color*=.52+.99*aggregate.g;
   }
   if(ng.x> -12.134&&ng.x< -4.074&&ng.y> -.57&&ng.y<14.73){
     vec2 uv=ng/vec2(.428,.761);
     float pat=joint(uv,.019);
     float band=1.-smoothstep(.026,.063,abs(abs(ng.x+5.561)-.205));
     float stripe=(1.-smoothstep(.095,.143,abs(ng.x+5.56)))*(1.-smoothstep(.15,.171,abs(fract(ng.y/.781)-.5)));
     vec3 tile=mix(vec3(.319,.321,.314),vec3(.361,.366,.373),squareValue(floor(uv)));
     tile*=.81+.39*aggregate.g-.11*band-.14*pat;
     tile=mix(tile,vec3(.682,.653,.609),stripe);
     color=mix(color,tile,smoothstep(-.09,.13,road)*(1.-smoothstep(10.,14.7,ng.y)));
   }
   // Rectangular rose-grey forecourt flags, bounded by the grass around the stele.
   if(ng.y< -3.52&&ng.y> -22.55&&ng.x> -11.36&&ng.x<23.7&&road>.08){
     float garden=ng.y+17.6+.293*clamp(ng.x+6.,0.,17.922);
     float foot=ng.x+8.201+.51*max(0.,ng.y+8.);
     if(ng.y< -10.1&&ng.x<15.7&&ng.y> -18.1)garden+=.12;
     vec2 uv=mat2(.833,.554,-.554,.833)*ng/vec2(.759,.42);
     float pat=joint(uv,.022);
     float line=1.-smoothstep(.041-curbAA,.041+curbAA,abs(fract((ng.x+.378*ng.y)/2.812+.5)-.5)*2.812);
     if(ng.y< -12.51&&ng.y> -21.74&&ng.x> -6.19&&ng.x<9.87&&garden>.171){
       vec3 tile=mix(vec3(.453,.337,.31),vec3(.604,.481,.451),squareValue(floor(uv)));
       color=mix(color,tile*(.59+.79*aggregate.g)*(1.-.229*pat),smoothstep(.062,.413,road));
       color=mix(color,vec3(.88,.825,.776),line*.673*smoothstep(1.3,1.66,road));
     }
   }
   // Courses of warm rectangular flagstone around the bronze instrument.
   if(w.x>15.&&w.x<70.&&w.y>130.&&w.y<176.&&road>.06){
     vec2 v=mat2(${[gym.c,-gym.s,gym.s,gym.c].map(x=>x.toFixed(7)).join(',')})*(w-vec2(${gym.x},${gym.z}));
     // Pale grey granite squares set in a muted terracotta lattice,
     // visible right up to the curved coping in D7, X245 and 4590276.
     if(v.y>47.62&&v.y<63.17&&v.x<17.04&&v.x> -24.06){
       vec2 cell=(v+vec2(1.42,.61))/1.82;
       float band=joint(cell,.077);
       float grout=max(joint(cell*2.,.008),.72*joint(cell+.032,.004));
       float grain=squareValue(floor(cell*2.));
       vec3 slab=mix(vec3(.322,.312,.301),vec3(.446,.449,.433),grain);
       vec3 trim=vec3(.315,.185,.119)*(.794+.338*squareValue(floor(cell*4.)));
       vec3 tile=mix(slab,trim,band*.846)*(.637+.841*aggregate.g)*(.988-.361*grout+.097*(detail-.5));
       color=mix(color,tile,smoothstep(.089,.426,road));
     }
     vec2 stoneUV=(v-vec2(1.25,66.918))/vec2(.763,.51);
     float tile=squareValue(floor(stoneUV));
     if((abs(v.x)<11.2&&v.y>=63.17&&v.y<71.74)||length(v-vec2(1.25,66.918))<8.624||(v.x>18.936&&v.x<26.321&&v.y>37.58&&v.y<47.81)){
      vec3 limestone=mix(vec3(.237,.192,.152),vec3(.365,.325,.264),.35+tile*.65);
      vec2 r=v-vec2(1.25,66.918);
      float band=abs(length(r)-5.539);
      color=limestone*(.51+aggregate.r*1.04)*(.965+.12*detail-.31*joint(stoneUV,.008)-.19*(1.-smoothstep(.19,.226,band)));
     }
   }
   if(w.y>47.68&&w.y<77.2&&w.x> -93.&&w.x<27.6){
     float aa=clamp(.487*max(fwidth(w.x),fwidth(w.y)),.006,.178);
     color=fieldCorner(w,color,asphalt,detail,mottle,aa);
   }
   if(precinct){
     float t=lanes.y;
     if(t>1.88){
       float pad=clamp(4.39-t,0.,1.);
       if(q.y<29.2&&(q.x< -22.||q.x>26.||q.y< -20.79))pad=max(pad,smoothstep(-32.51,-26.41,q.y));
       if(q.x< -32.&&q.y> -29.9&&q.y<26.97){
         float grd=1.-smoothstep(.015,.16,q.x+34.38);
         pad*=1.-grd;
         color=mix(color,vec3(.054,.119,.023)*(.72+meadow.g),grd);
       }
       color=mix(color,vec3(.092,.119,.14)*(.37+1.52*asphalt.g),pad);
     }
     color=blueLanes(q,lanes,mottle,detail,color);
   }
   return color;
 }
 vec3 grit(vec3 color,vec3 p,vec3 n,float horizontal){
   float d=distance(p,cameraPosition);
   vec2 uv=abs(n.y)>.59?p.xz:vec2(p.x*.86+p.z*.72,p.y);
   float weight=1.-smoothstep(15.,85.,d);
   vec4 seed=texture2D(granules,uv*.142);
   vec4 stones=texture2D(granules,uv*.027);
   float v=seed.x-.5+.22*(stones.r-.5);
   float a=horizontal>.5?.50:.215;
   return color*(1.+a*v*weight+.085*(stones.g-.5));
 }
`
export const coating=`
 float d=distance(wPos,cameraPosition);
 vec3 norm=normalize(wN);
 vec3 E=normalize(cameraPosition-wPos);
 float skyBlock=blockedSky(-vViewPosition,normal,outgoingLight);
 outgoingLight*=1.-skyBlock;
 if(night>.0){
   vec2 tile=(wPos.xz+vec2(360.,240.))/vec2(720.,640.);
   vec3 light=texture2D(streetLight,tile).rgb;
   float floorY=here(wPos.xz).w;
   float atten=1.-smoothstep(2.,10.,wPos.y-floorY);
   outgoingLight+=night*atten*light*(.046+diffuseColor.rgb*1.21)*(.61+.46*max(0.,norm.y));
 }
`

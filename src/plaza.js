// Horizontal resection of the south panorama, not the obsolete sculpture in the scale model.
// Local axis through the striped pedestrian entrance, tree seat and three concentric rings.
export const monument=[4.35,57.65]
export const treesInPlaza=[
 [3.2,47.8,5.1,0,1],[-7.9,51.2,7.26,1,1],[-6.7,64.6,8.7,0,1],
 [19.6,44.51,7.26,0,2],[20.9,55.16,7.63,1,2],[21.25,72.01,9.1,0,2],
 [9.94,68.97,7.1,1,2],[-.98,64.1,6.2,1,0],[-22.1,46.6,6.7,1,0],[-18.2,58.1,7.2,0,0],[-12,64.3,6.7,0,0]
]
// 190.81 s, 4653857. Grid and stone bands tied to the 2026 overhead section.
// Rounded concrete ends have a continuous bench along the two flat sides.
export const courtBeds=[
 [30.48,26.27,4.82,6.37],[30.48,18.38,7.56,7.37],[30.48,10.17,5.42,6.14],
 [30.48,2.21,3.49,5.93],[30.48,-5.50,5.15,7.1],[30.48,-12.49,5.4,6.77],[30.48,-18.68,2.69,5.4],
 ...[26.25,18.63,11.18,3.62,-4.06,-11.4,-18.44].map((z,i)=>[-21.88,z,[5.49,6.8,5.4,5.24,6.12,5.7,3.28][i],9.72+.44*Math.cos(i)])
]
export const flagBase=[4.40,-17.35]
export const edge=[[-23.4,38.13],[21.8,38.13],[24.8,41.9],[24.8,74.8],[-2.6,74.8],[-21.82,58.3],[-24,42]]
export function drawPlaza(g,map){
 const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x-w*.5,y-h*.5,w,h)}
 g.lineJoin=g.lineCap='round'
 const round=(w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 g.beginPath();g.moveTo(-26.5,35.95);g.lineTo(-26.5,-18)
 g.quadraticCurveTo(-26.5,-22.1,-22.3,-22.1);g.lineTo(31.9,-22.1)
 g.quadraticCurveTo(34.61,-22.1,34.61,-19.2)
 g.lineTo(34.61,23.5);g.bezierCurveTo(34.61,34.77,26.62,33.9,26.62,43.15)
 g.lineTo(26.62,73.6);g.quadraticCurveTo(26.62,76.66,23.62,76.66)
 g.lineTo(-.08,76.66);g.quadraticCurveTo(-4.22,76.66,-7.69,73.42)
 g.lineTo(-20.94,62.07);g.quadraticCurveTo(-24.4,59.17,-24.8,53.8);g.closePath()
 g.fillStyle=map?'#d4d6d8':'#a5b0b5';g.fill()
 round(8.84,map?'#ddddd7':'#676a6c');round(4.09,map?'#72b9dc':'#2878ad')
 fill(3.1,35.89,53.92,3.93,map?'#72b9dc':'#2878ad')
 for(let j=0;j<=8;j++)fill(-19.48+5.97*j,6.959,.452,54.27,map?'#86898a':'#384658')
 for(let j=0;j<=9;j++)fill(4.4,-20.15+6.025*j,47.74,.452,map?'#86898a':'#384658')
 for(let [x,z,len] of courtBeds){
   g.beginPath();g.moveTo(x,z+len*.5-1.137);g.lineTo(x,z-len*.5+1.137)
   round(2.346,'#edece7');round(1.734,'#607545')
 }
 fill(4.88,35.91,7.88,3.949,'#d8af6d')
 fill(...flagBase,7.46,5.63,'#73834e');fill(...flagBase,4.35,2.53,'#efede5')
 for(const r of [6.93,5.75,4.94,2.8]){
   g.beginPath();g.arc(...monument,r,0,Math.PI*2)
   if(r>3)round(.44,map?'#8e908d':'#cad2ce')
   else{g.fillStyle='#456833';g.fill()}
 }
 for(let [u,v,h,i,s] of treesInPlaza){
   g.fillStyle='#46715b'
   if(!s)g.fillRect(u-.78,v-.78,1.56,1.56)
   else{g.beginPath();g.arc(u,v,s===1?1.86:1.34,0,Math.PI*2);g.fill()}
 }
}
export const plazaGLSL=`
 float corner(float a,float b,float k){
  float e=max(k-abs(a-b),0.);
  return max(a,b)+e*e*.25/k;
 }
 // x distance to either inside edge, y to the outside edge.
 // Adjacent loops share the lane across the yellow doorway.
 vec2 walkingLane(vec2 q){
   float a= -26.53+.092*max(q.y-35.8,0.)-q.x;
   float w=(q.y-24.7)/19.6;
   float f=smoothstep(24.7,44.3,q.y);
   float m=clamp(w,0.,1.);
   float b=(q.x-34.71+8.08*f)*inversesqrt(1.+6.116*m*m*(1.-m)*(1.-m));
   float outer=corner(corner(corner(max(a,b),-22.249-q.y,3.84),q.y-76.67,4.42), (q.y-.857*q.x-79.52)*.759,6.29);
   float hi=corner(outer,q.y-35.931,4.82);
   float lo=corner(outer,35.931-q.y,6.346);
   return vec2(min(hi,lo),outer);
 }
 float forecourtMask(vec2 q){
  return max(walkingLane(q).x,37.95-q.y);
 }
 vec3 blueLanes(vec2 q,vec2 uv,float stain,float noise,vec3 base){
   float aa=clamp(fwidth(uv.x)*.61,.006,.34);
   float line=min(abs(uv.x),min(abs(uv.x+1.922),abs(uv.y-1.936)));
   float amount=smoothstep(-2.034-aa,-1.948+aa,uv.x)*(1.-smoothstep(1.99-aa,2.047+aa,uv.y));
   vec3 paint=mix(vec3(.046,.392,.576),vec3(.023,.123,.328),smoothstep(-aa,aa,uv.x));
   if(abs(q.y-35.93)<1.93&&q.x>.913&&q.x<8.86){
     float stripe=abs(fract((q.x-.913)/1.589)-.5);
     paint=mix(vec3(.641,.389,.119),vec3(.814,.603,.251),smoothstep(.175,.21,stripe));
     line=abs(abs(q.y-35.929)-1.94);
   }
   float wear=.62+.25*stain+.13*noise;
   paint=mix(paint,vec3(.78,.819,.812),wear*(1.-smoothstep(.045-aa,.057+aa,line)));
   return mix(base,paint*(.76+.165*noise+.233*stain),amount);
 }
 vec3 graniteCourt(vec2 q,float stain,float noise,float fade,float aggregate){
   vec2 center=q-vec2(4.35,57.65);
   float r=length(center);
   vec2 uv=q/vec2(.86,.43);
   uv.x+=.5*mod(floor(uv.y),2.);
   float tone=squareValue(floor(uv)+7.);
   float seam=joint(uv,.0097);
   vec2 uvx=abs(center);
   float axis=min(uvx.x,uvx.y);
   float tile=joint(q/vec2(.646,.642),.007);
   float cross=1.-smoothstep(3.68,3.75,axis);
   float body=1.-smoothstep(10.76,10.86,uvx.x+uvx.y);
   float radial=1.-smoothstep(.195,.233+min(.22,fwidth(r)),min(abs(r-5.34),min(abs(r-4.06),abs(r-6.75))));
   float walk=1.-smoothstep(.50,.55,abs(axis-1.82));
   vec3 left=mix(vec3(.203,.25,.31),vec3(.421,.475,.51),tone);
   vec3 dark=mix(vec3(.143,.173,.212),vec3(.258,.301,.351),.38+.29*tone);
   // The inlaid rings sit entirely inside the tiled diamond
   // (7.01 * sqrt(2) < 10.76). Shade each fragment only once.
   if(r<7.01){
     left=mix(vec3(.248,.284,.32),vec3(.543,.594,.62),radial);
     seam=tile*1.12;
     left+=.065*squareValue(floor(center/.646));
   }else if(axis<3.77||body>.0){
     left=mix(left,dark,max(body,cross));
     if((center.y<1.24||uvx.x>4.)&&r>10.)left+=walk*vec3(.18,.19,.21);
     seam=tile*1.12;
   }
   return left*(.49+.913*aggregate)*(.865+.18*stain+.13*(tone-.5)*fade-.32*seam+.13*noise);
 }
`

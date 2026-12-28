// Without an explicit branch mask, the nearest road alone wins at the
// bend. That produces a stripe right through the triangular exclusion area.
// Coordinates estimated from the athletics film, see qa/corner-fit.py.
export const drivePaint=`
float triStripe(vec2 p,vec2 a,vec2 b){
 vec2 v=b-a;
 return dot(p-a,vec2(-v.y,v.x))/length(v);
}
vec3 fieldCorner(vec2 p,vec3 old,vec3 asphalt,float detail,float soil,float aa){
 float x=p.x,z=p.y;
 float d=length((p-vec2(-10.04,75.26))*vec2(1.,1.036));
 float inside=min(min(60.44-z,x+94.8),27.6-x);
 float turn=min(min(d-14.02,77.2-z),min(18.71-x,x+10.15));
 float hill=10.436-(z-58.)*.0936;
 if(z>68.)hill=9.5-(z-68.)*.040741;
 float leg=min(4.867-abs(x-hill),z-58.);
 float mask=max(inside,max(turn,leg));
 if(mask<-.18)return old;
 float blend=smoothstep(-.18,.143,mask);
 blend*=1.-smoothstep(68.41,76.957,z);
 blend*=smoothstep(-92.38,-83.61,x)*(1.-smoothstep(19.232,27.438,x));
 vec3 gravel=vec3(.165,.178,.194)*(.433+1.44*asphalt.g)*(.879+.265*detail)*(.84+.259*soil);
 vec3 gold=vec3(.827,.572,.197)*(.77+.229*detail),chalk=vec3(.895,.902,.879)*(.79+.206*detail);
 // Pitched parking grid next to the chain mesh. A passage stays open.
 if(z<52.79&&x>=-23.681&&x<=19.92){
   float split=abs(fract((x+23.646)/2.632+.5)-.5)*2.632;
   bool entry=(x>2.65&&x<13.19)||(x> -7.76&&x< -4.37);
   float line=abs(z-52.498);
   float stripe=1.-smoothstep(.046-aa,.046+aa,max(min(line,split),z-52.47));
   gravel=mix(gravel,gold,stripe*(entry?.04:.958));
 }
 // Hatching and the quiet lane that forks off to the old gym.
 vec2 A=vec2(-11.9,58.007),B=vec2(17.581,58.007),C=vec2(6.197,67.185);
 float tri=min(triStripe(p,A,B),min(triStripe(p,B,C),triStripe(p,C,A)));
 float hatch=abs(fract((x+.624*z)*.641+.5)-.5)*1.56;
 float h=1.-smoothstep(.102-aa,.102+aa,hatch);
 h=max(h,1.-smoothstep(.085-aa,.085+aa,abs(tri)));
 h*=smoothstep(-.087-aa,-.087+aa,tri);
 float stop=1.-smoothstep(.055-aa,.055+aa,abs(z-52.762));
 if(x< -23.65)stop=1.-smoothstep(.06-aa,.06+aa,abs(z-52.794-.108*cos(.094*x)));
 else stop*=smoothstep(13.,14.,x);
 vec3 linePaint=chalk;
 float centre=abs(z-(55.67-.55*smoothstep(-67.,-35.,x)+.29*smoothstep(-33.,-16.,x)));
 float damper=1.-smoothstep(.79-aa,.79+aa,abs(fract((x+.418)/3.96)-.5)*3.96);
 float centerDash=(1.-smoothstep(.056-aa,.056+aa,centre))*damper;
 float curb=abs(z-59.268);
 if(x> -11.)curb=abs(d-16.207);
 float top=1.-smoothstep(.053-aa,.053+aa,curb);
 if(x>10.9)top=0.;
 if(z>60.34){
  float dash=abs(fract((z+.623)/3.912)-.5)*3.912;
  float stem=1.-smoothstep(.064-aa,.064+aa,abs(x-hill));
  top=max(top,(1.-smoothstep(.047-aa,.047+aa,abs(x-hill-3.146)))*smoothstep(63.,69.,z));
  centerDash=max(centerDash,smoothstep(65.42,69.,z)*stem*(1.-smoothstep(.8-aa,.8+aa,dash)));
 }
 if(x< -23.72&&z<51.83){
  vec3 grass=vec3(.12,.17,.047)*(.567+.78*soil);
  gravel=mix(gravel,grass,1.-smoothstep(51.13,51.81,z));
 }
 if(x> -23.72&&x< -11.91&&z<52.51)stop=0.;
 gravel=mix(gravel,gold,max(top,max(centerDash,stop)));
 gravel=mix(gravel,linePaint,h);
 return mix(old,gravel,blend);
}
`

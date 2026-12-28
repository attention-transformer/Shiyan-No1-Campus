// The water feature by the OLD gym steps. Never share its dimensions
// with the senior pool. Image 8 fixes the bed; the school maintenance
// photographs 4802991 (19 Aug 2025) show a rounded stone coping, blue
// mosaic floor, upright limestone, dark grottoes and thin supply pipes.
import {random} from './site.js'
import {stone,greenery} from './geometry.js'
import {pondWater} from './pool-water.js'
import {rimBand} from './garden.js'
import {poolOrigin,lipWidth,poolPlan as outline,waterRows,waterLevel,copingY,palm} from './wisdom-plan.js'
import {wisdomRock} from './wisdom-rock.js'
import {wisdomFlow,splash} from './wisdom-flow.js'
import {cycad} from './teaching-garden.js'
// Visible below the waterline. Motion stays inside a narrow band of deep
// water, clear of the coping and rock face. The fish are for the tour;
// the real fish population, species and colours are not documented.
const school=`
vec3 shoal(vec3 bed,vec2 p,float t,float pixel,float sun){
 for(int i=0;i<8;i++){
  float id=float(i);
  float speed=(.24+.061*sin(3.21*id))*(1.-.58*step(2.5,landSeason));
  float a=id*2.39+t*speed+.109*sin(.65*t+id);
  float dx=1.629+.612*cos(1.47*id+.18*t);
  float dz=.386+.084*sin(1.79*id);
  vec2 c=vec2(-1.252+dx*cos(a),1.453+dz*sin(a)+.096*cos(id));
  vec2 d=normalize(vec2(-dx*sin(a),dz*cos(a)));
  vec2 v=p-c;
  if(abs(v.x)+abs(v.y)>.636)continue;
  vec2 q=vec2(dot(v,d),dot(v,vec2(-d.y,d.x)))/(.158+.031*sin(id*6.81));
  float flick=sin(6.47*t+1.69*id+3.83*q.x);
  q.y+=.124*flick*max(.0,-q.x)*max(.0,-q.x);
  float aa=clamp(pixel*3.21,.012,.28);
  float body=length(q*vec2(1.,3.32-.79*q.x));
  float tail=length(vec2((q.x+1.103)*2.61,q.y*4.03+.11*flick));
  float fin=length(vec2((q.x+.002+.47*abs(q.y))*6.1,(abs(q.y)-.272)*6.94));
  float edge=min(body,min(tail,fin));
  float k=1.-smoothstep(.948-aa,1.036+aa,edge);
  float spots=sin(9.41*q.x+.62*sin(q.y*11.4)+id)+sin(q.y*8.1-id);
  vec3 tint=mix(vec3(.779,.153,.024),vec3(.917,.824,.66),smoothstep(.261,.679,spots));
  if(i==1||i==6)tint=vec3(.805,.366,.018);
  if(i==3)tint=vec3(.046,.05,.063);
  float spec=(1.-.244*abs(q.x))*(.941-.401*abs(q.y));
  vec3 fish=tint*spec*(.34+.52*sun)+vec3(.023,.055,.074);
  k*=.883*(1.-smoothstep(.013,.034,pixel));
  bed=mix(bed,fish,k*(.68+.32*(1.-step(1.,body))));
 }
 return bed;
}`
export function wisdomPond(garden){
 const q=garden.at(...poolOrigin)
 const water=pondWater(q,outline,'智苑 · 高一楼后小鱼塘',school,splash,waterLevel)
 rimBand(q,outline,.293,-.389,.673,'#a5948b')
 rimBand(q,outline,lipWidth,.283,.101,'#ba9f8f')
 let offset=.286
 for(let i=0;i<outline.length;i++){
  const a=outline[i],b=outline[(i+1)%outline.length]
  const p=q.at(.5*(a[0]+b[0]),.5*(a[1]+b[1]),Math.atan2(b[1]-a[1],b[0]-a[0]))
  const w=Math.hypot(b[0]-a[0],b[1]-a[1])
  while(offset<w){
    p.box(-w/2+offset,.385,0,.011,.003,.373,'#816659',stone,false)
    offset+=.824
  }
  offset-=w
  p.block(0,0,w+.014,lipWidth,-1.68,.616,'pondEdge')
 }
 for(const [x,z,w,d] of waterRows())q.block(x,z,w,d,-.89,.601,'water')
 q.block(0,-1.702,11.274,2.666,-.713,copingY,'rock')
 wisdomRock(q)
 wisdomFlow(q)
 // Cycad and terracotta pot at the end of the second bay. It stands
 // beside the last step, not on the pedestrian line through the gate.
 const plant=garden.at(...palm)
 plant.cyl(0,.264,0,.408,.521,'#896143',stone)
 plant.cyl(0,.518,0,.45,.085,'#ac825e',stone)
 plant.cyl(0,.565,0,.39,.021,'#473b2b',greenery,false)
 plant.block(0,0,.79,.79,0,1.36,'pot')
 cycad(plant.at(0,0,0,.53),1.226,random(174))
 return water
}

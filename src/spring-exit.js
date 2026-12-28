// Spring Garden refectory. The name fascia faces -u in the southern
// frame. The right-hand exit is therefore on +v, outboard of the wall.
// Photo 06 and film 4653857 constrain the end of the aisle. The flights
// behind the tree line are estimated from the existing storey heights.
import {PI,S,lamps} from './site.js'
import {metal,stone,glass,stucco,bulbs,greenery} from './geometry.js'
import {doors} from './facade.js'
import {balustrade,flight,landing} from './stairs.js'
const grey='#b5b4ad',white='#e1dfd5',trim='#7b8588',iron='#34413f'
const edge=82.15,centre=84.169,w=3.782,run=4.238,mid=1.89,apron=4.114
function exit(q,index){
 q.box(0,1.568,.109,3.583,3.159,.247,'#bebfb9')
 q.box(0,1.391,.237,3.213,2.769,.148,'#294348',glass)
 doors(q,0,3.192,.344,2.77)
 for(let s of [-1,1]){
  q.box(1.694*s,1.448,.305,.174,2.964,.261,white)
  q.box(1.724*s,1.447,.451,.049,2.834,.024,grey,metal,false)
 }
 q.box(0,2.992,.382,1.037,.337,.129,'#36423e',metal)
 q.sign('安全出口',0,2.994,.459,.956,.276,'#f3ffeb','#1c7248')
 q.box(0,3.206,.964,4.034,.105,1.994,trim,metal)
 for(let k of [-1,1]){
  q.beam([k*1.637,3.928,.016],[k*1.637,3.249,1.842],.026,trim)
  q.box(k*1.637,3.919,.059,.103,.124,.083,grey)
 }
 q.box(0,3.13,1.097,1.211,.058,.119,'#f2f2df',bulbs,false)
 q.sign(index+'F',-1.742,1.727,.486,.347,.303,'#f0f3f2','#285576')
 const [x,z]=q.f(0,1.141);lamps.push([x,q.y+3.06,z])
}
function grille(q,length,height=1.05){
 const n=Math.round(length/.154)
 for(let j=0;j<=n;j++){
   const x=length*(j/n-.5)
   q.box(x,height*.5,0,.024,height,.03,iron,metal,false)
 }
}
function porch(p,u,h,d,door=false,top=false){
 const q=p.at(u,centre,PI/2,h)
 landing(q,w,d,S-.32,'#c9c8be')
 // The outer guard spans the apron. Inner face is open only at the doors.
 for(let side of door?[1]:[-1,1]){
   const a=q.at(side*(w/2-.06),0,PI/2)
   balustrade(a,d,1.06,trim)
   grille(a,d)
 }
 if(door){
   exit(p.at(u,edge,0,h),top?3:2)
   q.box(-w*.5,.012,0,.502,.04,d,grey,stone)
   if(top){
    balustrade(q.at(0,-d*.5+.044),w-.114,1.064,trim)
    grille(q.at(0,-d*.5+.044),w-.114)
   }
 }
 const out=q.at(w/2,0,PI/2)
 out.box(0,-.167,-.042,d,.313,.186,white)
 for(let j of [-1,1])out.box(j*(d/2-.128),-h*.5,-.008,.107,h,.127,'#b1afa4')
 // Shallow reveals in the otherwise closed stair core.
 if(door){
   out.box(0,1.389-h,.008,2.846,2.781,.149,'#293941',glass)
   doors(out.at(0,0,0,-h),0,2.841,.122,2.761)
   out.box(0,2.836-h,.15,3.196,.118,.521,trim,metal)
 }else if(h>3){
   for(let i=0;i<10;i++)out.box(0,2.319-h+i*.063,.016,1.318,.039,.117,'#7a8584',metal,false,0,.426)
 }
}
function runStair(p,u,h,rise){
 const q=p.at(u,centre,PI/2,h)
 if(h>0)q.box(0,-h*.5-.064,-run*.5,w,h+.128,run,'#cccbc3')
 flight(q,w,rise,13,run,[-1,1],true,trim)
 for(const side of [-1,1]){
  const x=side*(w/2-.06)
  for(let i=0;i<13;i++)for(let j of [.33,.77]){
   const z=-(i+j)*run/13,y=(i+j)*rise/13
   q.box(x,y+.513,z,.022,1.061,.029,trim,metal,false)
  }
  q.beam([x,-.074,0],[x,rise-.074,-run],.116,white,stucco,true)
  q.beam([x,-.213,0],[x,rise-.213,-run],.081,grey,stucco,true)
 }
}
// In film 4653857 the return between 春华园 and the older residential
// windows has dark narrow railings, a low planter and shrubs, not a lawn.
function edgeStrip(p){
 const q=p.at(49.38,91.056),len=54.955
 q.box(0,.038,-.797,len,.121,2.841,'#5c713b',greenery,false)
 q.box(0,.085,-2.203,len,.193,.136,'#c3bfb1',stone)
 q.box(0,.106,.069,len,.312,.297,'#a69e90')
 q.block(0,.069,len,.326,-.5,2.077)
 for(let i=0;i<=37;i++){
  const x=(i-18.5)*len/37
  q.box(x,1.042,0,.067,1.994,.073,iron,metal)
  q.box(x,2.03,0,.092,.051,.094,iron,metal)
  if(i%3!==1){
    q.ball(x,.438,-1.404,1.274,.849,1.093,i%2?'#4c6429':'#4a332e',greenery,false)
    q.ball(x-.615,.414,-1.424,.84,.578,.989,'#546834',greenery,false)
  }
 }
 grille(q.at(0,0,0,.25),len,1.714)
 for(let y of [.38,1.706,1.921])q.box(0,y,0,len,.05,.063,iron,metal,false)
 // Narrow stormwater channel along the sidewalk, clear of both guards.
 q.box(0,.043,-2.426,len,.066,.272,'#686c69',metal,false)
 for(let i=-51;i<=51;i++)q.box(i*.53,.084,-2.427,.037,.021,.272,'#444a46',metal,false)
}
export function springExit(p){
 let u=34.61,h=0
 for(let floor=0;floor<2;floor++){
  const rise=(4.149+(floor?0:.381))*.5
  for(let leg=0;leg<2;leg++){
   runStair(p,u,h,rise)
   h+=rise
   u+=run
   const len=leg?apron:mid
   porch(p,u+len*.5,h,len,leg===1,floor===1)
   u+=len
  }
 }
 // Repeated panels along the return, clear of both new doorways.
 for(let [x,level] of [[38.423,1],[38.423,2],[42.342,2],[52.789,2],[68.23,0],[68.23,1],[68.23,2],[72.1,0],[72.1,1],[72.1,2]]){
   const q=p.at(x,edge,0,4.149*level+2.549)
   q.box(0,0,.097,2.615,1.811,.191,grey)
   q.box(0,0,.19,2.478,1.69,.072,'#365562',glass)
   for(const i of [-1,0,1])q.box(i*.644,0,.239,.043,1.72,.047,white,metal,false)
   q.box(0,.488,.235,2.53,.053,.064,white,metal,false)
   q.box(0,-.921,.197,2.78,.127,.319,white)
 }
 for(let x of [33.682,63.792,73.948]){
   const q=p.at(x,edge)
   q.cyl(0,6.208,.191,.078,12.448,trim,metal)
   for(let i=0;i<6;i++)q.box(0,1.34+i*2.06,.181,.195,.062,.367,grey,metal)
   q.beam([0,.486,.191],[0,.163,.468],.073,trim,metal)
 }
 // Small awning and ground-level service door beyond the last flight.
 exit(p.at(65.646,edge,0,.032),1)
 edgeStrip(p)
}

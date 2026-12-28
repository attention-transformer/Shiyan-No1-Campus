// Old flats at the uphill bend. In 4653857 (03:52–03:57, 04:21–04:25)
// the first block has red coping and the staggered block behind it has
// enclosed white balcony ribbons, grey end wall and solar water heaters.
// 4997701 (00:23–00:25) shows the ramp and information cases at the corner.
import {turn,olderBlock,redEave,noticeLine} from './bend-plan.js'
import {PI,S,random} from './site.js'
import {Pen,glass,metal,greenery,stucco,lit,stone} from './geometry.js'
import {window as sash} from './entrance.js'
import {cooler} from './facade.js'
import {hedgerow} from './roadside.js'
import {moped} from './ascent.js'
import {culturePanel} from './bulletins.js'
const rng=random(2782),clay='#a42f32',cladding='#e4e2d9',old='#c3bcae',stain='#817d70',silver='#afbabd'
function heater(p,tint){
 const q=p.at(0,0,PI)
 q.beam([-.907,1.515,-.528],[.907,1.515,-.528],.233,tint,metal)
 for(let s of [-1,1]){
  q.beam([s*.809,.02,-.525],[s*.809,1.487,-.525],.043,silver,metal,true)
  q.beam([s*.81,.067,1.156],[s*.81,1.446,-.534],.044,stain,metal,true)
  q.beam([s*.81,.069,1.17],[s*.81,.069,-.539],.053,silver,metal,true)
  q.beam([s*.912,1.51,-.529],[s*.956,1.51,-.529],.214,'#646872',metal)
 }
 q.beam([-.897,.178,1.107],[.895,.178,1.107],.068,tint,metal,true)
 for(let j=-8;j<9;j++){
   const b=j*.089
   q.beam([b,.212,1.091],[b,1.475,-.503],.04,'#21394d',metal,false,false)
 }
}
function roof(q,w,d,top,red){
 const p=q.at(0,0,0,top)
 p.box(0,0,-d*.5,w+.335,.35,d+.43,red?clay:'#77766d')
 p.box(0,.18,-d*.5,w-.347,.035,d-.47,'#828279')
 for(let v of [.054,-d-.04]){
  p.box(0,.193,v,w+.162,.394,.172,red?'#b23333':'#909594')
  p.box(0,.417,v,w+.282,.07,.266,red?'#7c292a':'#8c9491',metal)
 }
 for(let j=0;j<(red?5:9);j++){
  const u=j*2.331-w*.384,v=(j%2)*.439-1.994
  heater(p.at(u,v,rng()*.179-.071,.213),['#6e7e91','#b8babc','#477463','#2f4964','#934748'][j%5])
 }
 if(!red){
   const m=p.at(3.681,-7.312,0,.15)
   m.box(0,.609,0,2.13,1.26,1.96,'#807e78')
   m.box(0,2.388,0,3.387,2.484,2.695,'#b8b3a0',metal)
   for(let n=0;n<=4;n++)m.box(-1.699+.85*n,2.33,0,.08,2.66,2.788,'#4a514c',metal)
   for(let y of [1.181,2.383,3.612])m.box(0,y,0,3.499,.089,2.821,'#454644',metal)
   m.beam([-1.7,1.272,1.448],[-1.7,.197,1.448],.083,'#868679',metal)
 }
}
function older(p){
 const w=29.33,d=11.02,floors=7,step=3.101,top=step*floors+.486
 p.box(0,(top-2.18)/2,-d*.5,w,top+2.18,d,old)
 p.block(0,-d*.5,w+.08,d+.14,-3,top+.272,'building')
 p.box(0,.543,.404,w,1.349,1.127,'#777266')
 for(let i=0;i<floors;i++){
   const y=.398+i*step
   for(let j=0;j<4;j++){
    const x=(j-1.5)*7.246,m=p.at(x,.18)
    m.box(0,y+.47,0,7.167,1.191,2.101,i%3?cladding:'#d2cdbd')
    m.box(0,y+2.773,0,7.171,.604,2.092,i>3?cladding:'#ddd6c9')
    m.box(0,y+1.83,.473,7.14,1.63,1.128,'#99a49f')
    for(let k=0;k<7;k++){
     const X=(k-3)*.998,tone=['#485661','#315450','#284043','#5c777c','#495056'][Math.floor(5*rng())]
     m.box(X,y+1.817,1.062,.957,1.482,.077,tone,rng()<.17?lit:glass,false)
     m.box(X+.489,y+1.838,1.117,.045,1.692,.079,stain,metal,false)
    }
    for(let h of [1.052,2.241,2.583])m.box(0,y+h,1.123,7.096,.053,.077,silver,metal,false)
    if((i+j)%3!==1)cooler(m.at(0,1.116),-2.431,y+.604)
    if(i>1&&rng()>.54)m.box(0,y+2.641,1.35,5.963,.059,.862,'#a59d97',metal,true,0,.184)
    sash(p.at(0,-d,PI),x,y+1.873,2.224,1.642,.078,i<2)
   }
 }
 for(const k of [-1,0,1]){
  p.cyl(7.232*k,top*.489,1.356,.082,top,stain,metal)
  p.cyl(7.232*k+.138,top*.489,1.341,.039,top,'#9f9b8d',metal)
 }
 p.block(0,.672,w,1.339,-.248,top)
 for(let s of [-1,1]){
  const ret=p.at(s*w*.5,-d*.5,-s*PI/2)
  for(let i=0;i<floors;i++){
   const y=i*step+2.03
   sash(ret,-2.718,y,1.201,1.43,.068,i%2===0)
   sash(ret,1.68,y,.882,1.26,.057,i<2)
   if(i%3)cooler(ret,1.364,y-1.206)
   ret.box(-2.68,y+.899,.311,1.616,.132,.717,stain)
  }
  ret.cyl(-.092,top*.5,.171,.077,top,cladding,metal)
 }
 roof(p,w,d,top,false)
}
function tiled(q){
 const w=24.752,d=10.11,t=18.827
 q.box(0,(t-2.11)*.5,-d*.5,w,t+2.11,d,cladding)
 q.block(0,-d*.5,w+.026,d+.1,-3,t+.422,'building')
 for(let i=0;i<6;i++){
  const y=1.699+i*3.102
  for(let j=0;j<6;j++){
   const x=(j-2.5)*4.066,bay=j%3!==1
   sash(q,x,y,bay?3.549:1.808,1.844,.019,i===0||i===1&&j%2,bay)
   if(i>0&&rng()<.59)cooler(q.at(0,bay?.888:.11),x+.437,y-1.396)
   if(j>0&&j%2===1)sash(q.at(0,-d,PI),x,y,2.208,1.594,.091,i<3)
  }
 }
 q.block(0,.502,w,.975,-.328,t)
 for(let j=0;j<3;j++)q.cyl(8.118*(j-1),t*.491,1.064,.072,t,'#969181',metal)
 for(let k=0;k<4;k++)q.beam([-12.233,3.04+k*.064,1.153],[12.217,2.856+k*.069,1.131],.016,'#383735',metal)
 for(let s of [-1,1]){
   const end=q.at(s*w*.5,-d/2,-s*PI/2)
   for(let h=.32;h<t;h+=.29)end.box(0,h,.006,d,.013,.021,'#b1b2ac',stucco,false)
   for(let i=0;i<6;i++){
    sash(end,.156,1.782+i*3.127,1.008,1.416,.066,i<2)
    if(i<3)cooler(end,1.361,.586+i*3.064)
   }
 }
 roof(q,w,d,t,true)
}
// Photograph 4802933 (M1340) shows an open base beneath three blue
// framed cases. The insert reproduces the two legible headings only.
function campusBoards(q){
 const W=11.636,dark='#124483',blue='#286aac',silver='#d1dee3'
 q.block(0,0,W+.152,.421,-1,2.715)
 q.box(0,1.813,0,W,1.724,.133,dark,metal)
 for(let j=0;j<=3;j++){
   const u=W*(j/3-.5)
   q.box(u,1.326,0,.167,2.795,.203,dark,metal)
   q.box(u,1.332,0,.112,2.756,.25,silver,metal)
   q.box(u,.06,0,.342,.159,.414,'#969b98',stone)
   for(let s of [-1,1])q.box(u+s*.119,.162,0,.044,.046,.118,'#6a7077',metal)
 }
 for(let s of [-1,1]){
   const a=s<0?q:q.at(0,0,PI)
   for(let j=-1;j<=1;j++){
     const m=a.at(j*W/3,.084)
     m.box(0,1.592,0,3.716,1.371,.067,'#f8f7f2')
     culturePanel(m.at(0,.038,0,1.592),j+1)
     m.box(0,2.435,0,3.711,.299,.068,'#edf2f4',metal)
     m.sign('校 园 文 化 宣 传',0,2.44,.038,1.616,.193,'#123e67')
     m.box(0,2.276,.039,3.684,.049,.026,'#17688c',metal)
     m.box(0,.884,-.006,3.756,.069,.088,blue,metal)
   }
 }
 q.box(0,2.727,0,W+.613,.094,.536,blue,metal)
 q.box(0,2.659,0,W+.293,.048,.394,silver,metal)
 // Stay inside the sidewalk. Leave the centre clear to read the display.
 for(const [u,a,tint,caseOn] of [[-4.724,1.278,'#d9e3d5',1],[-2.796,1.936,'#41454a',0],[2.791,-1.299,'#86aba7',1],[4.68,-1.772,'#343c44',1]]){
   const ride=q.at(u,1.189,a,.024)
   moped(ride,tint)
   ride.block(0,0,.601,1.506,-.073,1.187)
   if(caseOn){
      ride.box(0,.975,-.601,.454,.316,.403,'#363c41')
      ride.box(0,1.125,-.595,.479,.054,.42,'#44474b',metal)
      ride.box(0,.995,-.815,.407,.074,.031,'#b23b3c')
   }
 }
}
export function bendCourtyard(){
 older(new Pen(olderBlock,S))
 tiled(new Pen(redEave,S))
 campusBoards(new Pen(noticeLine,S))
 const q=new Pen(turn,S)
 for(let x of [5.574,12.81,20.189,27.64]){
   const border=q.at(x,5.898)
   border.box(0,.161,0,7.176,.41,1.249,'#aba592')
   border.box(0,.403,0,7.248,.124,1.339,'#c2bbab')
   border.block(0,0,7.201,1.284,-.68,.591)
   hedgerow(border.at(0,0,0,.483),7.01,1.019,.706,['#677132','#61752b','#49713a'],false)
   for(let k=-1;k<=1;k++)border.ball(k*2.119,1.085,.013,1.325,1.003,1.308,k===0?'#693f3c':'#45582b',greenery)
 }
}

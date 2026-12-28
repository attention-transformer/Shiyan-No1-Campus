// The location is fixed by the alumnus's sixth screenshot. Gym return
// glazing follows the track photos. Table colours and wheels are suggested by
// the school's 2026-11-17 photos. Room depth and number of tables are inferred.
import {PI,platform} from './site.js'
import {hallAxis,hallWidth,porchLevel} from './sidewalk-plan.js'
import {westDeck} from './gym-bank.js'
import {metal,stone,stucco,glass,bulbs,mat,tune,pen} from './geometry.js'
import {landing} from './stairs.js'
const white='#f1f1e9',trim='#c1c6c4',slate='#445053',gray='#837f73',floor='#6c849c',edge='#27343d'
const panes=tune(mat(0xffffff,{transparent:true,opacity:.336,depthWrite:false,roughness:.197}),'glass')

function table(p){
 const ink='#244c89'
 p.box(0,.744,0,1.525,.032,2.74,ink,metal)
 p.box(0,.708,0,1.532,.046,2.744,'#243052',metal)
 p.box(0,.761,0,.006,.006,2.741,white,stucco,false)
 for(let s of [-1,1]){
  p.box(s*.755,.761,0,.018,.007,2.74,white,stucco,false)
  p.box(0,.761,s*1.358,1.525,.007,.017,white,stucco,false)
  p.box(s*.868,.798,0,.044,.24,.042,'#131c2f',metal)
  p.box(s*.811,.701,0,.13,.045,.053,'#1d2d42',metal)
  for(let t of [-1,1]){
    const q=p.at(.534*s,.885*t)
    q.box(0,.411,0,.059,.59,.053,trim,metal)
    q.box(0,.12,0,.077,.073,.575,trim,metal)
    q.beam([0,.234,0],[0,.702,-t*.418],.013,slate,metal,true)
    for(let k of [-.213,.21]){
     q.ball(0,.066,k,.065,.116,.116,'#191821',metal)
     q.ball(0,.063,k,.073,.055,.055,'#b6bec1',metal,false)
    }
  }
  p.box(0,.294,.884*s,1.089,.045,.052,trim,metal)
 }
 for(let i=-45;i<=45;i++)p.box(i*.019,.838,0,.004,.149,.004,'#151925',metal,false)
 for(let i=0;i<8;i++)p.box(0,.774+i*.019,0,1.736,.004,.004,'#161825',metal,false)
 p.box(0,.908,0,1.752,.017,.011,white,stucco,false)
 p.block(0,0,1.681,2.76,-.14,.954)
}
// Clear panels at an adult's eye height, with a genuinely open return door.
function sash(q,x,w,h,y,d=0,trans=true){
 q.box(x,y,d,w,h,.039,trans?'#6caaa5':'#28555c',trans?panes:glass,false)
 for(const j of [-1,1]){
  q.box(x+j*w/2,y,d+.033,.059,h,.079,trim,metal)
  q.box(x,y+j*h/2,d+.033,w+.056,.058,.079,trim,metal)
 }
 q.box(x,y+h*.22,d+.056,w+.012,.042,.046,trim,metal,false)
 if(w>2.158)q.box(x,y,d+.044,.054,h,.069,trim,metal)
}
export function tableTennis(gym){
 const q=gym.at(hallAxis,-12.502,PI)
 q.box(0,-.736,-14.507,hallWidth,1.579,29.14,floor,stone)
 platform(q.f,0,-14.505,hallWidth+.016,29.162,.053,'sports')
 q.box(0,4.544,-14.505,hallWidth,.211,29.06,'#d4d9dc')
 q.box(0,2.226,-28.872,hallWidth-.03,4.724,.24,'#d8dcdb')
 q.box(0,.696,-28.742,hallWidth-.03,1.474,.04,'#859aab')
 q.block(0,-28.902,hallWidth+.09,.328,-.141,4.82)
 for(let s of [-1,1]){
  const k=q.at(s*(hallWidth/2-.067),-14.5,-s*PI/2)
  k.block(0,0,29.1,.204,-.09,4.747)
  k.box(0,.509,0,28.99,1.097,.154,'#a6b4bd')
  k.box(0,3.96,0,29.038,1.153,.127,white)
  for(let i=-3;i<4;i++){
   const x=i*4.118
   k.box(x,2.28,0,4.107,2.42,.116,'#d1d3cb')
   if(s===1)sash(k,x,3.071,2.258,2.251,.116,false)
   sash(k.at(0,0,PI),-x,3.092,2.29,2.251,.124,false)
   k.box(x+2.029,2.363,-.063,.286,4.791,.258,trim)
  }
 }
 for(let u of [-1,1]){
   q.box(u*2.873,2.388,0,.64,4.78,.29,'#cfcabf')
   q.box(u*1.95,.396,.008,1.524,.711,.209,'#bdc4c3')
   q.block(u*2.182,0,2.111,.234,-.324,4.581)
   sash(q,u*1.922,1.464,3.712,2.594,.099)
   q.box(u*1.154,1.461,-.567,.085,2.769,1.27,'#4e7170',panes,false)
   q.box(u*1.148,1.41,-1.189,.079,2.761,.092,slate,metal)
   q.box(u*1.078,1.214,-1.024,.026,.629,.031,trim,metal)
   q.block(u*1.162,-.65,.117,1.212,-.15,2.944)
 }
 sash(q,0,2.441,1.567,3.737,.107)
 q.box(0,3.128,.48,5.951,.872,.256,slate)
 q.sign('乒乓球馆',0,3.143,.618,3.564,.588,'#fcfcf3')
 q.box(0,2.743,.893,6.05,.119,1.934,'#55716d',metal)
 for(let i=-2;i<=2;i++)q.beam([i*1.389,3.991,.251],[i*1.389,2.806,1.778],.021,trim,metal)
 for(let k=0;k<6;k++){
   const z=-2.19-4.742*k
   q.box(0,4.211,z,6.33,.463,.28,white)
   for(let u of [-1,1]){
    q.box(2.08*u,4.062,z-1.161,1.61,.121,.303,slate,metal,false)
    q.box(2.08*u,3.974,z-1.161,1.544,.067,.274,'#f6f9ff',bulbs,false)
    q.box(2.953*u,2.274,z,.362,4.576,.42,white)
   }
 }
 for(let v of [-4.34,-10.873,-17.44,-23.94])table(q.at(0,v,0,.054))
 const bat=q.at(.264,-3.69,.385,.82)
 bat.ball(0,.036,0,.152,.026,.182,'#a53c26')
 bat.box(0,.036,.122,.037,.02,.112,'#cb9958')
 bat.ball(.178,.015,-.053,.043,.043,.043,white,stucco)
}
// Keep the porch on the high, gym-facing side, all the way to the
// red-column landing. Descent into the garden uses the original left
// stair. There is no second stair beside the sliding gate.
export function westPath(g){
 const h=porchLevel
 const q=g.at(hallAxis,-17.239)
 landing(g.at(-21.548,-28.795,0,h),6.824,13.656,-3.56,'#bcb9ac')
 landing(q.at(0,0,0,h),6.736,9.516,-3.991,'#bdbbb4')
 for(let i=-5;i<=5;i++)q.box(0,.054,i*.85,6.72,.005,.017,'#96938a',stone,false)
 for(let i=-3;i<4;i++)q.box(i*.879,.054,0,.016,.005,9.38,'#96938a',stone,false)
 const sign=g.at(-18.997,-20.14,PI/2)
 sign.box(0,1.829,.075,5.802,3.677,.258,'#c2bfb5')
 sign.block(0,0,5.93,.45,-.55,3.912)
 for(let i=-1;i<=1;i++)sash(sign,i*1.788,1.724,2.22,1.64,.225,false)
 sign.box(0,3.077,.267,5.926,.678,.113,'#315756')
 for(const [u,k] of [[-.369,-1],[.367,1]]){
  const b=sign.at(u,.331)
  b.ball(0,3.119,0,.309,.33,.026,k>0?'#e6ece9':'#cd5545')
  b.beam([-.02*k,3.049,.006],[-.232*k,2.846,.007],.036,trim,metal,true)
 }
 sign.ball(0,3.196,.361,.093,.093,.044,white)
 westDeck(g)
}

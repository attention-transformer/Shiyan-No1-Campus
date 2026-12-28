import {pen,glass,lit,stucco,metal,greenery,bulbs} from './geometry.js'
import {PI,random} from './site.js'
import {flight,landing,balustrade} from './stairs.js'
import {cooler,doors} from './facade.js'
import {gymLetters} from './gate.js'
import {fence} from './field.js'

const ivory='#ecebe5',grout='#bab8ad',steel='#c0c6c3',rust='#9c3933',rand=random(722)
function ribbon(q,x,h,z,w,t,n,c,vertical=true){
 q.box(x,h,z-.03,w+.14,t+.21,.155,'#8d968e',stucco,false)
 q.box(x,h,z+.05,w,t,.114,c,glass,false)
 for(let j=0;j<=n;j++){
   const X=x+w*(j/n-.5)
   q.box(X,h,z+.126,vertical?.066:.049,t+.026,.054,steel,metal,false)
 }
 for(let m of [-.5,.5])q.box(x,h+t*m,z+.139,w+.098,.081,.132,steel,metal,false)
 if(vertical)q.box(x,h+t*.22,z+.129,w,.055,.052,steel,metal,false)
}
function annex(){
 const b=pen.at(77.61,64.56,PI+.04),w=19,d=12.13
 b.box(0,2.71,0,w,9.28,d,'#e1d5bb');b.block(0,0,w,d,-2,7.4,'building')
 b.box(0,7.44,0,w+.28,.27,d+.31,'#bbb9ae')
 const f=b.at(0,d/2)
 for(let i=-2;i<=2;i++){
   ribbon(f,i*3.64,5.42,.015,2.31,1.55,3,'#284349',false)
   if(i!==2){
    ribbon(f,i*3.64,1.96,.015,2.13,1.76,3,'#304248',false)
    for(let k=-5;k<=5;k++)f.cyl(i*3.64+k*.183,1.93,.225,.014,1.93,'#97978a',metal,false)
   }
   if(i===1||i===-2)cooler(f,i*3.64,4.18)
 }
 f.box(7.28,1.38,.089,2.23,2.76,.14,'#6c9295')
 for(let sign of [-1,1]){
  f.box(sign*9.36,3.65,.061,.25,7.27,.4,'#d7d2c5')
  f.cyl(sign*9.04,3.65,.161,.095,7.25,'#aca89a')
  const g=b.at(sign*w/2,0,-sign*PI/2)
  for(let i=-1;i<=1;i++)for(let y of [1.95,5.42])ribbon(g,i*3.54,y,.033,1.83,1.49,3,'#334958',false)
 }
 f.box(0,3.39,.213,w,.26,.512,ivory)
 f.box(7.28,2.9,.574,2.75,.173,1.167,'#8a9f9b')
}
// Field side. September 2026 school video 4994816, 00:24–00:31.
// All dimensions estimated. The transverse landing is shared by the two upper runs.
export function fieldEntrance(gym){
 const q=gym.at(0,-26.5,PI),deck=2.64,upper=6.76
 gymLetters(gym.at(0,0,PI))
 for(let k=-2;k<=2;k++){
   ribbon(q,k*7.34,11.61,3.838,6.92,2.31,6,k%2?'#359965':'#2b9367',false)
   ribbon(q,k*7.05,7.86,.093,6.66,1.89,6,'#468b77')
 }
 for(let x=-18.62;x<=18.64;x+=.358)q.box(x,9.85,3.82,.021,.98,.039,'#b7bab5',metal,false)
 q.box(0,9.05,3.875,37.64,.135,.25,grout)
 q.box(0,8.97,2.43,37.54,.124,3.04,'#b3a796')
 for(let i=-1;i<=1;i++)doors(q.at(0,0,0,upper),i*2.023,2,.268,2.13)
 for(let i=-7;i<=7;i++)q.box(i*2.45,8.95,2.03,.105,.15,3.65,'#aba49a',stucco,false)
 landing(q.at(0,3.28,0,deck),32.86,6.56,-.68,'#bebbb1')
 flight(q.at(0,13.6),30.02,deck,16,7.04,[])
 for(let side of [-1,1]){
   for(let i=0;i<16;i++){
     const h=(i+1)*.165
     q.box(side*15.06,h*.5,13.38-i*.44,.19,h+.14,.44,grout)
   }
   flight(q.at(side*15.26,3.21,-side*PI/2,deck),3.25,upper-deck,24,8.66,[-1,1],false)
   for(let x of [3.83,8.93,15.87]){
    const z=x>10?.41:4.516,ht=x>10?4.33:3.93
    q.box(side*x,deck+ht/2,z,.49,ht,.49,rust)
    q.box(side*x,deck+.184,z,.55,.382,.55,'#51423b')
    q.block(side*x,z,.53,.53,deck,upper-.18)
   }
   for(let z of [7.02,13.4])q.box(side*16.64,.44,z,2.3,.88,.32,grout)
   q.box(side*16.63,.41,9.98,3.13,.848,7.49,'#c2bdac')
   q.block(side*16.63,9.98,3.13,7.49,-1,1.03)
   for(let k=0;k<16;k++){
     const x=side*(15.71+(k%2)*1.49),v=6.77+.937*Math.floor(k*.5)
     q.ball(x,.99+.12*rand(),v,1.61,.82+rand()*.36,1.3,k%4?'#758f37':'#496629',greenery)
   }
   q.box(side*16.47,deck-.17,3.35,.34,.86,6.84,grout)
   balustrade(q.at(side*16.41,3.49,PI/2,deck),6.49)
   ribbon(q,side*11.74,4.47,.067,6.5,2.63,6,'#335755')
   for(let i=-1;i<=1;i++)q.box(side*10+i*2.2,6.693,1.89,1.27,.053,.15,'#e2ddc6',bulbs,false)
 }
 landing(q.at(0,2.526,0,upper),13.2,5.052,upper-.45,'#9b5651')
 balustrade(q.at(0,4.984,0,upper),13.18,.985)
 q.box(0,6.278,4.94,13.23,.3,.23,'#9a3b31')
 q.box(0,4.46,.085,12.9,3.74,.136,'#344649',lit)
 q.box(0,6.11,.26,13.36,.39,.57,'#955049')
 for(let i=-2;i<=2;i++)doors(q.at(0,0,0,deck),i*2.45,2.426,.229,3.36)
 for(let x of [-6.25,6.25,-1.24,1.24])q.box(x,4.37,.279,.31,3.51,.53,ivory)
 for(let h of [2.684,6.554])q.box(0,h,2.72,12.81,.073,.091,grout,metal,false)
 for(let s of [-1,1]){
  const end=42.95+s*4.5,max=s===-1?19.3:66.6
  fence(pen.at((end+max)*.5,47.495),Math.abs(end-max),2.77)
 }
 fence(pen.at(78.77,47.495),16.54,2.77)
 annex()
}

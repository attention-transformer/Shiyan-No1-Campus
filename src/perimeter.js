import {pen,glass,lit,metal,stucco} from './geometry.js'
import {PI,random} from './site.js'
import {cooler} from './facade.js'
const ivory='#e7e7df',off='#d9d8ce',silver='#a9acaa',smoke='#435052',blue='#2a5c79',flashing='#c72d2d'
const rnd=random(68242)
function pane(q,x,y,w,h,b=0,green=false,n=3){
 q.box(x,y,b+.015,w+.142,h+.14,.123,'#989e9b',stucco,false)
 q.box(x,y,b+.088,w,h,.091,green?'#2e6161':rnd()>.35?'#394e60':'#275774',rnd()<.23?lit:glass,false)
 for(let i=0;i<=n;i++)q.box(x+w*(i/n-.5),y,b+.149,.047,h+.056,.041,off,metal,false)
 q.box(x,y+h*.281,b+.148,w,.055,.057,silver,metal,false)
 q.box(x,y-.5*h-.083,b+.15,w+.285,.161,.311,'#bab9b1',stucco,false)
}
function veranda(q,u,t,w,s,c){
 q.box(u,t*.5,.355,w,t,.83,ivory)
 for(let j=0;j<7;j++){
   const y=3.18*j+1.685
   pane(q,u,y,w-.225,1.788,.783,false,3)
   q.box(u,y-.972,.899,w-.09,.553,.294,c,metal,false)
   for(let k of [-1,1]){
    q.box(u+w*.513*k,y,.39,.075,1.69,.52,'#2a4a5a',glass,false)
    q.box(u+w*.512*k,y+.437,.46,.093,.067,.59,silver,metal,false)
   }
 }
 q.box(u,t+.058,.417,w+.217,.155,1.463,'#937e72',metal)
 q.box(u,t+.678,.838,w+.333,1.28,.141,flashing,metal,true,0,-.319)
}
function lift(q,t){
 q.box(-5.11,t*.511,1.43,2.86,t*1.064,2.984,'#174367',glass)
 q.block(-5.11,1.43,2.833,2.98,-.231,t*1.06,'building')
 for(let s of [-1,1]){
   q.box(-5.11+1.386*s,t*.522,2.942,.154,t*1.05,.192,smoke,metal)
   q.box(-5.11+1.46*s,t*.509,1.534,.121,t*1.057,2.925,'#183c54',glass)
   q.box(-5.11+1.64*s,t+1.308,1.48,.18,.271,3.48,'#316591')
 }
 for(let i=0;i<=7;i++){
  q.box(-5.11,3.18*i+.22,2.983,2.732,.152,.132,'#6994ad',metal,false)
  q.box(-5.11,3.18*i+1.346,2.958,.084,2.976,.129,'#7099a8',metal,false)
  for(let k of [-1,1])q.box(-5.11+1.528*k,3.18*i+.22,1.442,.092,.071,2.91,blue,metal,false)
 }
 q.box(-5.11,t+1.48,1.472,3.329,.191,3.554,'#377294',metal)
}
function residence(b,index){
 const w=9.73,d=21.86,t=22.26
 b.box(0,t*.5-2.6,0,w,t+5.2,d,index%2?'#ebebe5':'#dee0dd')
 b.block(0,0,w+.195,d+.32,-9,t+1.28,'building')
 b.box(0,t+.037,0,w+.173,.122,d+.19,'#857f78')
 b.box(0,t+.12,0,w-.833,.22,d-1.38,'#999487')
 for(let s of [-1,1]){
   // Pale blank end wall and a narrow relief joint face the running track.
   const end=b.at(0,s*d*.5,s===1?0:PI)
   end.box(0,t*.5,.074,w-.76,t-.4,.18,'#ebebe7')
   for(let i=0;i<67;i++)end.box(0,.316+i*.32,.17,w-.76,.014,.016,'#b6b7b6',metal,false)
   for(let k of [-1,1])end.box(k*(w*.5-.089),t*.5,.14,.234,t,.38,'#c0c4c3')
   end.box(.11,15.32,.202,.316,.441,.075,'#a76a5c',metal,false)
   end.box(0,t+.695,.12,w+.843,1.306,.174,flashing,metal,true,0,-.33)
   end.box(0,t+1.33,-.132,w+.383,.122,.274,'#933f3a',metal)
   end.box(0,t+.131,.318,w+.917,.187,.272,'#973233')
   const q=b.at(s*w*.5,0,-s*PI/2)
   q.box(0,t+.691,.138,d+.56,1.293,.156,'#b93236',metal,true,0,-.331)
   q.box(0,t+1.34,-.121,d+.141,.123,.285,'#813838')
   q.box(0,t+.125,.337,d+.66,.193,.266,'#873a33')
   q.box(0,t*.486,.061,.406,t*.976,.246,'#b6beba')
   for(let v of [-10.35,-3.48,2.54,9.95])q.cyl(v,t*.49,.183,.092,t*.995,'#bdc3c3')
   for(let j=0;j<7;j++){
    const y=1.618+j*3.18
    for(let i of [-9.13,-6.26,-3.998,1.039,3.677,8.783]){
     if(i< -3.5&&i>-8&&s===-1)continue
     let narrow=i===1.039||i===-3.998
     const width=narrow?.811:1.716
     pane(q,i,y,width,1.651,.092,false,narrow?1:2)
     if(!narrow){
       if(rnd()<.56)cooler(q.at(0,.179),i-.64,y-1.255)
       if(rnd()<.55)q.box(i,y+1.031,.421,2.113,.093,.924,rnd()>.4?'#7c98ab':'#c6cac5',metal,false,0,.145)
       if(j===0||j>3&&rnd()<.29){
         for(let k=-6;k<=6;k++)q.box(i+k*.138,y,.435,.021,1.934,.044,'#a3a59e',metal,false)
         for(let k of [-1,1])q.box(i,y+.89*k,.421,1.969,.062,.254,'#a6a8a7',metal,false)
       }
     }
    }
   }
   veranda(q,-1.61,t,2.67,s,'#c34441')
   veranda(q,6.168,t,2.025,s,'#e0e1df')
   if(s===-1)lift(q,t)
 }
 for(let i=0;i<3;i++){
  const unit=b.at(-1.844+1.65*i,4.496*i-4.6)
  unit.box(0,t+.646,0,1.221,.852,1.749,'#a7a7a2')
  unit.box(0,t+1.108,0,1.266,.11,1.812,'#828584',metal,false)
 }
 b.cyl(-2.7,t+1.44,-7.72,.052,2.497,'#797d7a')
}
function tallResidence(){
 const f=pen.at(109.82,18.376,-PI/2),w=23.64,d=16.86,n=16,h=3.077,t=h*n
 f.box(0,t/2-2,0,w,t+4,d,'#c8c1b0')
 f.block(0,0,w+.13,d+2.48,-10,t+1.46,'building')
 f.box(0,t+.061,0,w+.32,.21,d+.43,'#acaaa4')
 f.box(0,t+1.051,0,8.283,2.331,8.014,'#cbc6bb')
 f.box(0,t+2.324,0,8.872,.234,8.452,'#a4a59f')
 for(let s of [-1,1]){
  const front=f.at(0,d*.5*s,s>0?0:PI),end=f.at(w*.5*s,0,-s*PI*.5)
  front.box(0,t*.51,.063,1.284,t*1.018,.336,'#aaa799')
  front.box(0,t+.661,.274,w+.8,.826,1.574,'#c8c7bf')
  for(let k of [-1,1]){
    const q=front.at(k*3.067,.082)
    q.box(0,t*.51,.368,4.013,t*1.029,.92,'#bcb5a4')
    for(let j=0;j<n;j++){
      const y=j*h+1.67
      pane(q,0,y,3.42,1.629,.85,false,3)
      q.box(0,y-1.06,1,3.928,.414,.422,'#8a9fab')
      const x=7.186*k
      pane(front,x,y,1.832,1.604,.068,false,2)
      pane(front,10.907*k,y,1.318,1.728,.064,true,2)
      pane(end,k*5.29,y,.928,1.424,.061,true,1)
      if(j%5!==2)cooler(front.at(0,.111),x-k*.78,y-1.273)
    }
    end.box(k*6.927,t/2,.216,.412,t,.583,'#dedad0')
    front.box(k*9.107,t*.508,.114,.938,t*1.016,.443,'#a7acaa')
    front.box(k*5.413,t*.51,.236,.247,t*1.02,.719,'#d6c6b5')
    for(let j=0;j<4;j++)front.box(k*9.112+j*.193-.29,t/2,.391,.075,t,.099,'#6c7377')
  }
  end.box(0,t/2,.093,7.125,t,.193,'#d3cdc1')
  end.box(0,t+.32,.112,d+.34,1.211,.404,'#c4c2b5')
  for(let j=0;j<n;j++){
    let y=(j+.549)*h
    pane(end,0,y,1.974,1.088,.208,false,2)
    end.box(0,y-.798,.348,2.411,.201,.346,'#bdb8ac')
  }
 }
}
function trackSide(){
 const q=pen.at(61.546,-53.78)
 for(let i=-4;i<=4;i++){
  const k=4.414*i
  for(let z of [0,-2.178]){
    q.box(k,1.857,z,.191,3.755,.195,'#a7a8a0')
    q.block(k,z,.21,.22,-.282,3.8)
    q.beam([k,3.044,z],[k+.64,3.687,z],.066,silver,metal,true,false)
  }
  q.box(k,3.706,-1.089,.18,.19,2.702,silver,metal)
 }
 for(let v of [.084,-.378,-1.826,-2.299])q.cyl(0,3.897,v,.092,.151,silver,metal,false)
 for(let v of [0,-.379,-1.771,-2.118])q.box(0,3.876,v,35.69,.198,.175,'#a1a9a7',metal)
 // Green parallel bars visible beyond the eastern end of the grandstand.
 for(let i=0;i<=13;i++){
  const x=-12.972+1.652*i
  q.cyl(x,1.222,1.353,.074,2.465,'#1b8f73',metal)
  q.cyl(x,2.473,1.353,.082,.093,'#a8b7a6',metal,false)
  if(i!==13)q.box(x+.826,2.364,1.353,1.652,.064,.068,'#8b9e97',metal,false)
  if(i%2===0)for(let k=0;k<6;k++)q.box(x+.826,k*.296+.319,1.353,1.654,.041,.052,'#7d9493',metal,false)
 }
 q.block(-2.22,1.353,21.64,.162,-.057,2.47)
}
export function perimeter(){
 for(let i=0;i<4;i++)residence(pen.at(66.721+i*24.96,-87.7),i)
 tallResidence()
 trackSide()
}

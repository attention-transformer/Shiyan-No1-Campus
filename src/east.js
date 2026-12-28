import {PI,random} from './site.js'
import {glass,lit,stucco,metal,stone,mat} from './geometry.js'
import {character} from './gate.js'

// C wing, the elevation seen from the plaza. Sources 4993715/6,
// 4590276 at 102.72 s and 4653857 at 81.90 s. All horizontal offsets in m.
const sand='#e3d8c9',panel='#ede6dc',accent='#c4ae97',chalk='#edebe5',seam='#a3a2a2'
const f=random(74963),iron='#374858',silver='#84969e'
function opening(p,x,h,z,w,y,stair=false,secure=false){
 p.box(x,h,z-.081,w+.14,y+.143,.174,accent,stucco,false)
 p.box(x,h,z+.021,w+.087,y+.068,.065,iron,metal,false)
 const illuminated=f()>.542,glazing=illuminated?lit:glass
 const bays=stair?2:3
 const pw=w/bays
 const dark=f()>.57?'#284960':'#33586e'
 for(let i=0;i<bays;i++){
  let s=x+pw*(i+.5-bays/2),color=f()<.2?'#316389':dark
  p.box(s,h,z+.054,pw-.04,y-.028,.042,color,glazing,false)
  if(i!==0)p.box(s-pw*.5,h,z+.091,.041,y,.061,iron,metal,false)
  if(f()<.068&&!secure){
    p.box(s,h-.10,z+.091,pw-.108,y*.614,.073,'#182a32',metal,false)
    p.box(s,h-.196,z+.134,pw-.122,.134,.051,'#536874',metal,false)
  }
 }
 p.box(x,h+y*.199,z+.109,w,.045,.064,iron,metal,false)
 p.box(x,h-y*.5-.067,z+.039,w+.242,.092,.266,'#c8bcae',stone,false)
 if(secure){
   let n=Math.floor(w/.147)
   for(let i=0;i<n;i++)p.box(x+(i+.5-n*.5)*w/n,h,z+.164,.021,y,.023,'#70716d',metal,false)
   for(let a of [-.23,.05])p.box(x,h+a*y,z+.189,w,.019,.025,silver,metal,false)
 }
}
function reddishDoors(q,x,z,w){
 q.box(x,1.364,z-.017,w+.171,2.821,.14,'#ad9984',stone)
 q.box(x,1.33,z+.034,w+.059,2.665,.084,'#392825',metal)
 q.box(x,2.502,z+.098,w,.251,.041,'#5a3025',metal,false)
 for(let s of [-1,1]){
   const a=x+s*w*.25
   q.box(a,1.182,z+.093,w*.482,2.335,.078,'#662d24',metal,false)
   for(let j=0;j<4;j++){
    q.box(a,j*.492+.41,z+.143,w*.367,.346,.056,'#824139',metal,false)
    q.box(a,j*.492+.415,z+.161,w*.307,.28,.043,'#62312b',metal,false)
   }
   q.cyl(x+s*.099,1.119,z+.232,.017,.396,'#b39757',metal,false)
   for(let y of [.96,1.277])q.box(x+s*.099,y,z+.191,.032,.029,.101,'#bfa05d',metal,false)
 }
 q.box(x,.028,z+.135,w+.206,.068,.473,'#8c7f77',stone,false)
}
// Cladding seams are recessed and remain subordinate to the mullions.
function joints(p,left,right,t,z,offset=0){
 for(let x=left+.91;x<right-.2;x+=1.214)p.box(x,(offset+t)*.5,z,.011,t-offset,.011,'#b7ac9e',stucco,false)
 for(let y=offset+.463;y<t-.04;y+=.612)p.box((left+right)*.5,y,z,right-left,.012,.011,'#b5aa9d',stucco,false)
}
export function eastElevation(q,w,count,h,depth){
 const t=count*h
 const capWidth=3.487,first=-w*.5+capWidth,step=(w-3*capWidth)/22
 const floor=3.665,second=floor+3.353,top=(t-second)/6
 const bays=(x,n,offset)=>{
   const len=step*n,mid=x+len*.5
   q.box(mid,t*.5,-depth*.5-.464,len,t,depth-.372,sand)
   q.box(mid,second*.5,-.627,len,second,.139,chalk)
   q.box(mid,(t+second)*.5,-.095,len,t-second,.197,sand)
   joints(q,x,x+len,t,.006,second)
   joints(q,x,x+len,second,-.552,0)
   for(let y of [floor,second])q.box(mid,y-.072,-.44,len,.224,.579,'#ddd4c4',stone)
   q.box(mid,second-.091,-.127,len,.283,.657,'#bcaf9b',stone)
   q.box(mid,t+.319,-.281,len,.736,.693,sand)
   q.box(mid,t+.728,-.119,len+.09,.105,.459,'#998d7c',metal,false)
   for(let k=0;k<n;k++){
     let a=x+(k+.5)*step,i=k+offset
     for(let j=0;j<6;j++)opening(q,a,second+(j+.484)*top,.007,step*.789,1.635)
     opening(q,a,floor+1.745,-.556,step*.806,1.646)
     if([0,1,4,6,9,10,13,14,16,21].includes(i)){
       reddishDoors(q,a,-.541,2.061)
       if(i===16||i===9||i===4){
         q.box(a+1.321,2.047,-.457,.307,.219,.12,'#286388',stucco,false)
         q.box(a+1.321,2.048,-.394,.241,.02,.01,'#e5e1db',metal,false)
       }
     }else opening(q,a,1.813,-.556,step*.72,1.613,false,true)
     q.box(a,.118,-.54,step,.235,.082,'#7f7466',stone,false)
     for(let s of [-.5,.5]){
       let u=a+s*step
       if(k&&s<0||k%2&&s<0||k%2===0&&s>0)continue
       q.box(u,t*.5,.121,.384,t+.723,.395,'#d7c5ac',stone)
       q.box(u,t*.5,.33,.266,t+.623,.035,'#deccb6',stone,false)
       q.box(u,second*.5,-.159,.384,second,.774,accent)
       q.box(u,.176,.172,.416,.384,.297,'#b3a28e',stone)
       q.box(u,t+.749,.117,.446,.083,.469,'#958673',metal)
       for(let j=0;j<count;j++)q.box(u,j*h+.588,.35,.27,.016,.012,seam,metal,false)
       q.block(u,.021,.346,.529,0,t)
     }
   }
   // Fixed mounting and the red backing shown in class exercise footage.
   if(offset===6){
    const center=x+step*6
    q.box(center,floor+.187,-.059,step*4-.234,1.145,.282,'#9b9893',metal)
    q.box(center,floor+.211,.093,step*4-.45,.873,.045,'#bf4a46',stucco,false)
    q.box(center,floor-.262,.107,step*4-.458,.152,.052,'#dad6d0',metal,false)
    for(let s of [-1,1])for(let x of [0,1,2])q.box(center+s*step*(.61+x*.54),floor-.424,.006,.269,.155,.283,'#989894',metal,false)
   }
 }
 bays(first,6,0);bays(first+6*step+capWidth,16,6)
 const towers=[first-capWidth*.5,first+step*6+capWidth*.5,w*.5-capWidth*.5]
 for(let i=0;i<towers.length;i++){
   const a=towers[i],u=q.at(a,0)
   u.box(0,t*.5+.647,-.303,capWidth,t+1.655,1.79,'#ded0bc',stone)
   u.box(0,t*.5+.336,.589,capWidth-.446,t+.765,.071,'#ebdfca',stone)
   u.block(0,.406,3.586,.592,0,t+1.52)
   for(let k of [-1,1])u.box(k*(capWidth*.5-.133),t*.5+.586,.646,.205,t+1.6,.231,'#cfbfa7',stone)
   for(let j=0;j<count;j++){
      const y=j===0?1.81:j===1?5.244:second+(j-1.5)*top
      opening(u,0,y,.634,1.552,1.594,true,j===0)
   }
   u.box(0,t+1.231,.19,capWidth+.206,.449,1.39,'#c5b198',stone)
   u.box(0,t+1.519,.24,capWidth+.673,.241,1.879,'#f5eddb',stone)
   u.box(0,t+1.681,.208,capWidth+.72,.137,1.97,'#97816c',metal)
   if(i===2)Array.from('习美楼').forEach((c,k)=>character(c,u.at(0,.663,0,second+(4-k)*top),.969))
 }
}

export function tallArch(end,d,t){
 // Solid gable with an inset high arched outline. The narrow windows are
 // on the face turned towards the plaza, not the side of the gable.
 const full=d+.579
 const face=end.at(-.321,.247)
 face.box(0,t*.5+.65,0,full,t+1.31,.206,'#e4d5bf',stone)
 face.box(0,t*.5+.88,.131,full-.886,t+.33,.094,'#ebddc7',stone)
 joints(face,-full*.5+.432,full*.5-.432,t+1.014,.183)
 const R=3.443,Y=t-1.749,Z=.229,base=5.48
 face.box(0,t+.983,-1.428,full+.176,.582,3.436,'#d5c5ac',stone)
 face.box(0,t+1.526,-1.546,full+.606,.492,3.978,'#f1eadb',stone)
 face.box(0,t+1.871,-1.59,full+.687,.151,4.061,'#977f68',metal)
 const c='#ad9980'
 for(let delta of [0,-.191]){
  let r=R+delta,color=delta===0?c:'#fff5df'
  for(let sign of [-1,1])face.box(sign*r,(base+Y)*.5,Z,.128,Y-base,.146,color,stone)
  face.box(0,base+delta,Z,2*r+.134,.174,.165,color,stone)
  for(let i=0;i<29;i++){
   const point=a=>[r*Math.cos(a),Y+2.077*Math.sin(a),Z]
   face.beam(point(i*PI/29),point((i+1)*PI/29),.072,color,stone,true)
  }
 }
 face.box(0,2.32,.201,11.772,4.395,.167,'#d8c7af',stone)
 face.box(0,2.163,.316,10.126,3.226,.127,'#e8dec9',stone)
 face.box(0,.239,.309,full,.478,.331,'#bba98f',stone)
}

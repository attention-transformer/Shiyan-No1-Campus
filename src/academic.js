import * as T from 'three'
import {glass,lit,stucco,metal,mat,tune,bulbs,uniforms} from './geometry.js'
import {PI,random} from './site.js'
import {doors} from './facade.js'

const china='#eeeee9',white='#fbfbf6',grey='#bcbfb9',ink='#425058',stone='#e6ded0'
const prng=random(4347),plane=new T.PlaneGeometry()
const windowScreen=tune(mat(0xffffff,{transparent:true,opacity:.336,depthWrite:false,roughness:.18}),'glass')
// Diffuse spill from the classroom lights onto the back wall of the gallery.
// Each bay carries its own light level. Use object coordinates to keep it still
// when walking, independent of screen resolution, wind and time of day.
const plaster=mat(0xffffff)
plaster.name='gallery'
plaster.onBeforeCompile=s=>{
 s.uniforms.night=uniforms.night
 s.vertexShader='varying vec3 modulePos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n modulePos=position;')
 s.fragmentShader='uniform float night; varying vec3 modulePos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float pattern=1.-smoothstep(.04,.696,length(vec2(modulePos.x*.75,.45-modulePos.y)));
   outgoingLight+=night*diffuseColor.rgb*vec3(.88,.638,.384)*(.27+.58*pattern);
   #include <opaque_fragment>`)
}

function classroom(q,x,bay,H,z,i){
 const active=prng()<.86,window=(i%3)===1
 const accent=active?'#fcf7ea':'#c4ccc6'
 q.box(x,H*.5,z-.047,bay-.008,H-.15,.185,accent,plaster,false)
 q.box(x,.489,z+.072,bay-.006,.881,.066,'#c6c9be',stucco,false)
 q.box(x,.12,z+.112,bay,.218,.084,'#837f70',stucco,false)
 if(window){
   const w=Math.min(2.46,.79*bay),y=1.92
   q.box(x,y,z+.081,w+.18,1.96,.13,grey,metal,false)
   q.box(x,y,z+.167,w,1.83,.066,prng()>.5?'#386279':'#547282',active?lit:glass,false)
   for(const k of [-1,1])q.box(x+k*w*.184,y,z+.211,.052,1.81,.053,china,metal,false)
   q.box(x,2.344,z+.222,w,.064,.066,china,metal,false)
   q.box(x,.952,z+.156,w+.25,.062,.3,white,stucco,false)
 }else{
   const side=i%3?1:-1,u=x+side*bay*.203
   q.box(u,1.32,z+.091,1.14,2.63,.162,'#506364',metal,false)
   q.box(u,1.133,z+.183,.996,2.202,.062,prng()>.36?'#165563':'#397684',metal,false)
   q.box(u,2.435,z+.185,1,.283,.064,'#607c84',active?lit:glass,false)
   q.box(u,1.819,z+.239,.759,.473,.065,'#426271',active?lit:glass,false)
   q.box(u-.354,1.13,z+.262,.157,.042,.099,'#e5dbc3',metal,false)
   const tone=prng()>.57?'#b9321d':'#637b87'
   if(tone==='#b9321d'){
     for(const f of [-1,1])q.box(u+.639*f,1.31,z+.156,.124,2.01,.055,tone,stucco,false)
   }
   q.box(u,2.747,z+.126,.702,.177,.055,tone,stucco,false)
   const v=x-side*bay*.218
   q.box(v,1.728,z+.126,1.16,.84,.081,'#817961',stucco,false)
   q.box(v,1.728,z+.176,1.064,.727,.039,'#ddcfb0',stucco,false)
 }
 if(active&&i%2===1){
   q.box(x,H-.235,z+.895,1.48,.095,.218,grey,metal,false)
   q.box(x,H-.292,z+.895,1.347,.055,.171,white,bulbs,false)
 }
}

// +Z is the outer face. The eye can see the soffits, inner wall and classroom
// doors in perspective, including behind the glazed bays of A.
export function gallery(q,w,bays,n,h,depth,style,stride=1){
 const a=w/bays,screen=style==='glazed',north=style==='north'
 const t=h*n,lip=north?1.16:1.047,trim=north?'#eeeadd':white
 for(let j=0;j<n;j++){
   const p=q.at(0,0,0,j*h)
   p.box(0,.034,-depth*.45,w+.072,.26,depth+.241,china)
   p.box(0,h-.076,-depth*.48,w+.034,.23,depth+.174,china)
   p.box(0,h-.135,.044,w+.152,.366,.362,north?china:stone)
   if(j){
    p.box(0,lip*.5,.04,w,lip,.207,trim)
    p.box(0,lip+.028,.043,w+.055,.106,.283,'#bdbeb8',metal,false)
    if(north)p.box(0,lip+.173,.123,w+.039,.072,.068,ink,metal,false)
   }else{
    p.box(0,.15,.045,w,.304,.295,'#a09d96')
   }
   for(let i=0;i<bays;i++)classroom(p,(i+.5)*a-w/2,a,h,-depth,i)
   if(screen){
     const low=j?lip+.049:.306,high=h-.287,H=high-low,y=.5*(low+high)
     for(let i=0;i<bays;i++){
       const x=(i+.5)*a-w/2,d=a-.392,frame='#dadbd4'
       p.put(plane,x,y,.064,d,H,1,'#668a92',windowScreen,false)
       for(let k=1;k<=3;k++)p.box(x+(k*.25-.5)*d,y,.077,.057,H,.078,frame,metal,false)
       p.box(x,y+H*.185,.092,d,.059,.083,frame,metal,false)
       if(screen)p.box(x,y-H*.228,.091,d,.052,.08,frame,metal,false)
     }
   }
 }
 for(let i=0;i<=bays;i+=stride){
   const x=i*a-w/2,wide=stride>1||i%3===0
   q.box(x,t*.5,.061,wide?.435:.315,t+.339,wide?.57:.396,wide?stone:china,stucco,true)
   if(north)for(let j=1;j<n;j++)q.box(x,j*h+lip+.139,.133,.084,.17,.086,grey,metal,false)
 }
 for(let s of [-1,1])q.box(s*(w/2-.094),t*.5,-depth*.5,.227,t+.14,depth+.16,stone)
 q.box(0,t+.28,.139,w+.81,.673,.924,stone)
 q.box(0,t-.114,.326,w+.64,.148,.688,'#ccc8bc')
 q.box(0,t+.676,.161,w+1.1,.194,1.055,white)
 if(screen){
    q.box(0,t+.682,.639,w+1.49,.179,1.396,'#e5decf')
    q.box(0,t+.487,.541,w+.969,.158,.784,'#b9aea3')
    for(let k=0;k<bays;k++){
      const x=(k+.5)*a-w/2
      for(let j=1;j<=n;j++)q.box(x,h*j-.32,-.933,1.221,.05,.24,'#ffefcd',bulbs,false)
    }
 }
}

export function walkway(q,l,w,h,n){
 // The 1F–4F connector is open at ground level.
 for(let j=0;j<n;j++){
   const p=q.at(0,0,0,h*j)
   p.box(0,h-.109,0,l,.249,w+.14,china)
   if(j===0)p.box(0,.042,0,l,.098,w,'#d4cebf')
   for(let s of [-1,1]){
     const f=p.at(0,s*w/2,s>0?0:PI)
     const b=l/6
     if(j){
       f.box(0,.552,0,l,1.066,.205,china)
       f.box(0,1.112,0,l,.105,.297,'#c6c1b7',stucco,false)
       f.put(plane,0,(h+.92)*.5,-.014,l,h-1.27,1,'#396870',windowScreen,false)
       f.box(0,h*.733,.029,l,.074,.128,grey,metal,false)
     }
     for(let i=-3;i<=3;i++){
       f.box(i*b,h*.5,.086,.284,h,.363,white)
       if(!j)f.block(i*b,.086,.285,.37,.02,h)
       if(i<3&&j)for(let k=1;k<=3;k++)f.box((i+.25*k)*b,(h+.92)*.5,0,.071,h-1.16,.103,grey,metal,false)
     }
   }
 }
 q.box(0,h*n+.085,0,l,.183,w+.157,'#847e7a')
 for(let s of [-1,1])q.box(0,h*n+.182,s*w*.5,l,.437,.313,china)
 q.block(0,0,l,w,h-.237,h*n,'link')
}

// Flat roofs, dark coping and short exhaust pipes. An equipment penthouse
// was conspicuously absent from A/B in the elevated 2025/26 views.
export function roofTop(p,w,d,t,options){
 const school=options.gallery,steel='#7c7974',edge=school?'#616469':'#9a9994'
 const rng=random(Math.floor(w*8))
 p.box(0,t+.121,0,w-.48,.087,d-.47,school?'#5b5b5f':'#797877')
 for(let side of [-1,1]){
   p.box(0,t+1.077,side*(d/2-.118),w+.053,.107,.328,edge)
   p.box(side*(w/2-.122),t+1.081,0,.296,.102,d-.46,edge)
   p.box(0,t+.342,side*(d/2-.249),w-.38,.393,.143,'#666a6b',stucco,false)
 }
 if(!school&&!options.bare)return
 const repeats=Math.floor((d-.5)/.89)
 for(let i=0;i<repeats;i++){
   let z=(d-.5)*((i+.5)/repeats-.5)
   p.box(0,t+.175,z,w-.58,.025,(d-.61)/repeats-.013,rng()<.38?'#626266':'#666569',stucco,false)
 }
 const count=Math.round(w/9.5)
 for(let i=0;i<count;i++){
   const x=(w-3.831)*(i/(count-1)-.5)
   for(const s of [-1,1]){
    const z=s*(d*.5-(s===-1?1.47:2.437))
    if(s===1&&i%2===0)continue
    const height=.72+.74*rng()
    p.box(x,t+.264,z,.652,.254,.642,'#777674')
    p.cyl(x,t+.296+height*.46,z,.126,height,'#b8b9b8')
    p.cyl(x,t+.293+height*.96,z,.18,.116,steel)
    p.cyl(x,t+.347+height*.96,z,.127,.019,'#222423')
   }
 }
 for(const s of [-1,1])for(let j=0;j<3;j++){
   const z=s*d*.241+.153*j
   p.cyl(-w*.43,t+.342,z,.031,.279,'#858785')
   p.beam([-w*.43,t+.439,z],[w*.387,t+.439,z],.03,'#a4a6a3',metal,false,false)
 }
}
// Open loggia on the courtyard side of the arc. The camera in the official
// traverse passes through two connected bays, below a folded grille.
export function veranda(p,i,b){
 for(let j=0;j<3;j++){
   const z=j===0?0:.416
   const h=4.045+j*4.309
   const f=p.at(0,z)
   if(j>0||i>=3){
     const x=j===0?0:((i%2)-.5)*.648
     f.box(x,h-1.832,-z+.063,1.475,1.623,.188,'#b7bcb7',stucco,false)
     f.box(x,h-1.832,-z+.175,1.322,1.48,.088,j===1?'#437768':'#4b6869',i%3?glass:lit,false)
     f.box(x,h-1.508,-z+.254,1.38,.078,.091,china,metal,false)
     f.box(x,h-1.822,-z+.25,.067,1.505,.073,china,metal,false)
     if(i%3===1&&j){
       f.box(-.976,h-1.718,-z+.089,.808,.581,.582,'#c3c4c1')
       f.cyl(-.976,h-2.02,-z+.191,.13,.023,grey)
     }
   }
   if(j<2){
      p.box(0,h+.14,.787,b-.184,.251,1.695,'#d6d2c6')
      p.box(0,h+.679,1.527,b-.142,1.097,.215,'#f4f3ed')
      p.box(0,h+1.242,1.548,b-.13,.059,.263,grey)
   }else p.box(0,h+.203,.649,b-.084,.323,1.76,china)
 }
 p.box(-b*.461,6.716,1.53,.185,11.91,.258,white)
 p.block(-b*.461,1.53,.245,.276,0,12)
}
export function threshold(p,b,d,i){
 // The architrave stays in plane with the glazing in the adjacent bays.
 p.box(0,3.957,-1.172,b+.052,.273,.421,china)
 for(let k=0;k<15;k++){
   const x=b*(k/15-.5)
   for(let s of [-1,1])p.beam([x,3.481,-1.186],[x+s*b/15,3.861,-1.186],.018,'#a8b2b3',metal,true,false)
 }
 p.box(0,3.437,-1.181,b,.064,.066,'#a9ada9',metal,false)
 p.box(0,4.038,-d*.5,.372,.063,1.965,'#fff2da',bulbs,false)
 if(i!==1){
   const s=i===2?-1:1
   const wall=p.at(s*(b/2-.473),-4.68,s*PI/2)
   wall.box(0,2.319,0,d-.94,3.534,.237,stone)
   wall.block(0,0,d-.94,.255,.38,4)
   wall.box(0,2.548,.152,5.737,1.648,.097,'#873b2b',metal,false)
   wall.box(0,2.551,.213,5.57,1.502,.057,'#d1c8b6')
   for(let k=-2;k<=2;k++){
     wall.box(k*1.103,2.561,.253,1.008,1.276,.024,'#ecebe4',stucco,false)
     wall.box(k*1.103,2.792,.271,.798,.514,.023,k%2?'#758375':'#6d8290',stucco,false)
     for(let m=0;m<4;m++)wall.box(k*1.103,2.45-m*.101,.271,m===3?.526:.768,.025,.026,'#a09b92',stucco,false)
   }
 }
}

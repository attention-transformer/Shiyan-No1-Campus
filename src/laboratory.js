import * as T from 'three'
import {PI,TAU,random,platform} from './site.js'
import {mesh,metal,stone,glass,stucco,lit,bulbs,mat,tune} from './geometry.js'
import {character} from './gate.js'
import {cooler} from './facade.js'
import AC from '../assets/academic.json'

// This front is not a uniform classroom grid. Pano 4993715/06,
// 4709802 @171.977 s and 4997701 @73.79 s give three scales of detail.
const enamel=tune(mat('#ffffff',{roughness:.747}),'roof')
enamel.userData.tiles=true
const white='#eeeee7',ceramic='#faf9ef',tin='#d4dedb',shadow='#a9b0ab',steel='#c4c9c7',black='#223438',grille='#9b9e9b'
const shade=random(9167),red=mat('#981c1e',{roughness:.519}),sheet=new T.PlaneGeometry()
const ring=new T.TorusGeometry(.757,.067,9,44),disc=new T.CircleGeometry(.717,42)
// Mix of pulled curtains, open transoms, clear panes. Curtains are behind
// the aluminum mullions, interrupted by the support between groups.
function greenBand(q,x0,x1,y,pieces,h=2.146,z=.03,green=true,frame=tin){
 const mid=.5*(x0+x1),w=x1-x0
 q.box(mid,y,z,w+.162,h+.144,.12,shadow,stucco,false)
 q.box(mid,y,z+.052,w+.031,h+.047,.076,black,metal,false)
 const step=w/pieces
 for(let i=0;i<pieces;i++){
    const x=x0+(i+.5)*step,blinds=green&&shade()>.34
    const c=blinds?shade()>.4?'#2f8e68':'#327162':(green?'#234c42':'#294053')
    q.put(sheet,x,y,z+.097,step-.033,h,1,c,shade()>.5?lit:glass,false)
    if(blinds){
      const n=3+Math.floor(shade()*3),s=shade()
      for(let k=0;k<n;k++){
        const t=(k+.51)/n-.5
        const b=(k+1)%3===2?'#297457':'#359164'
        q.put(sheet,x+t*step,y-.258,z+.107,(.38+s*.198)*step/n,h-.565,1,b,glass,false)
      }
    }else if(shade()<.133){
      q.box(x,y+.268*h,z+.104,step-.133,.179*h,.028,'#2a3634',metal,false)
      q.box(x,y+.245*h,z+.166,step-.061,.121*h,.041,'#557567',glass,false,0,-.37)
    }
    q.box(x0+i*step,y,z+.139,.043,h+.032,.067,frame,metal,false)
 }
 q.box(x1,y,z+.139,.049,h+.026,.073,frame,metal,false)
 q.box(mid,y+h*.179,z+.15,w+.021,.054,.072,frame,metal,false)
 for(let s of [-1,1])q.box(mid,y+s*h*.5,z+.143,w+.049,.056,.084,frame,metal,false)
 q.box(mid,y-h*.5-.096,z+.081,w+.296,.109,.302,'#dbd9cf',enamel,false)
}
function verticalGuard(q,x0,x1,y,h,z){
 const n=Math.ceil((x1-x0)/.135)
 for(let i=0;i<=n;i++)q.cyl(x0+(x1-x0)*i/n,y,z,.0126,h,grille,metal,false)
 for(let y1 of [y-.205*h,y+.205*h])q.box((x0+x1)*.5,y1,z+.014,x1-x0,.024,.031,'#949a98',metal,false)
}
function roof(q,x0,x1,h,span,blue,closed=false){
 const w=x1-x0,a=(x0+x1)*.5
 q.box(a,h-.272,-span*.5,w+.016,.547,span+.02,white,enamel)
 q.box(a,h-.039,-span*.5,w+.087,.14,span+.08,'#bec2bc',metal)
 if(blue){
   for(let j=0;j<2;j++){
     const z=-span*(.254+j*.494),theta=j===0?.046:-.046
     q.box(a,h+.16,z,w-.163,.13,span*.504,'#2475a9',metal,true,0,theta)
     for(let k=.3;k<w-.199;k+=.759)q.box(x0+k,h+.239,z,.047,.062,span*.503,k%.41>.22?'#337daf':'#2b7299',metal,false,0,theta)
   }
   q.box(a,h+.375,-span*.5,w-.131,.119,.326,'#6a9fac',metal,false)
 }else{
   q.box(a,h+.059,-span*.5,w-.249,.092,span-.238,'#656769',stone)
   for(let i=0;i<18;i++)q.box(a,h+.127,-(i+.5)*(span-.41)/18-.205,w-.481,.057,(span-.41)/18-.042,shade()>.54?'#77777a':'#666768',stone,false)
 }
 // Roof flashings, rear rain pipes, and vents.
 for(let x of [x0+.175,x1-.182]){
   q.box(x,h+.185,-span*.5,.276,.39,span,white,enamel)
   q.box(x,h+.401,-span*.5,.319,.069,span+.093,'#bbb9b0',metal,false)
 }
 if(!closed)for(let k=0;k<Math.floor(w/4.4);k++){
   const x=x0+2.16+k*4.45
   q.cyl(x,h+.477,-span+1.531,.095,.721,steel,metal)
   q.cyl(x,h+.867,-span+1.531,.149,.059,'#c0bdb6')
 }
}
function rear(q,x0,x1,rows,z=-AC.TD){
 const span=x1-x0,n=Math.floor(span/3.449),w=span/n
 const b=q.at((x0+x1)*.5,z,PI)
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
   const x=(i+.5-n*.5)*w,y=j*3.866+2.33
   if(j===rows-1&&i===1)continue
   greenBand(b,x-w*.327,x+w*.327,y,3,1.803,.013,j>1)
   if(j&&shade()>.45)cooler(b,x+.45,y-1.419)
 }
 for(let s of [-1,1])b.cyl((span*.5-.386)*s,rows*1.934,.194,.082,3.868*rows,steel,metal)
}
function endReturn(q){
 // Convex white tiled end with five round windows and an inset blue bay.
 // Radius chosen from the vertical return in the archived oblique.
 const cx=19.05,depth=4.48
 for(let k=0;k<14;k++){
    const dt=PI/28,t=(k+.5)*dt
    const r=depth/Math.cos(dt/2)
    q.box(cx+Math.sin(t)*(r-.413),11.12,Math.cos(t)*(r-.413)-depth,.538*2,22.65,1.02,white,enamel,true,-t)
    q.box(cx+Math.sin(t)*r,22.411,Math.cos(t)*r-depth,.653,.186,.218,steel,metal,false,-t)
 }
 q.cyl(cx,11.083,-depth,depth-.022,22.48,white,enamel)
 q.cyl(cx,22.457,-depth,depth+.026,.105,shadow,metal)
 const theta=.446,dx=cx+Math.sin(theta)*(depth+.086),dz=Math.cos(theta)*(depth+.086)-depth
 const face=q.at(dx,dz,-theta)
 for(let j=0;j<5;j++){
    const y=2.27+j*3.823
    face.put(ring,0,y,.087,1,1,1,'#a1ada7',metal,true)
    face.put(disc,0,y,.082,1,1,1,'#1b413d',glass,false)
    face.box(0,y,.118,.049,1.382,.044,'#6a806d',metal,false)
    face.box(0,y+.22,.119,1.278,.045,.039,'#607670',metal,false)
 }
 const back=q.at(0,-3.862),edge=32.697
 back.box((cx+edge)*.5,11.041,-4.622,edge-cx,22.466,9.244,white,enamel)
 back.block((cx+edge)*.5,-4.622,edge-cx,9.244,-1.68,22.45,'building')
 for(let j=0;j<5;j++)greenBand(back,24.36,32.023,2.176+j*3.807,5,1.944,.039,false,'#748595')
 back.box(32.581,11.22,.011,.268,22.428,.252,ceramic,enamel)
 roof(back,22.19,edge,22.35,9.14,false)
 const side=back.at(edge,0,-PI/2)
 for(let j=0;j<5;j++)for(let x of [1.71,5.71])greenBand(side,x-.758,x+.743,j*3.8+2.149,2,1.87,.03,false)
}

function informationWing(q){
 // In the September footage the first row of doorways is in shadow and
 // the red sign is over the entrance on the left wing.
 const s=q.at(-29.952,0)
 s.box(0,2.01,-.142,19.291,4.581,.202,white,enamel)
 for(let k=-2;k<=2;k++){
   const t=k*3.754
   s.box(t,2.029,-.007,k%2?1.696:2.238,2.85,.176,'#382a26',metal,false)
   for(let j of [-1,1])s.box(t+j*(k%2?.383:.482),1.93,.092,k%2?.703:.901,2.69,.119,'#452a28',metal,false)
   s.box(t,3.34,.054,k%2?1.438:1.817,.393,.107,'#334854',glass,false)
   s.box(t-.146,1.617,.178,.043,.37,.062,'#c1aa77',metal,false)
 }
 for(let x of [-9.63,-5.62,-1.86,1.86,5.62,9.637]){
   s.box(x,2.086,1.211,.594,4.17,.702,white,enamel)
   s.box(x,.635,1.217,.622,1.291,.73,'#c5c6bc',stone)
   s.block(x,1.211,.641,.753,0,4.34)
 }
 s.box(0,4.105,1.02,19.78,1.61,2.292,ceramic,enamel)
 s.box(0,3.324,1.03,19.836,.126,2.337,'#cecebf',stone)
 for(let [i,c] of Array.from('信息楼').entries())character(c,s.at((i-1)*2.411,2.183,0,4.12),.903,red)
 for(let k=0;k<4;k++){
   const z=3.229-k*.381
   s.box(0,.074*k+.036,z,19.654,.076,.387,'#b6aba1',stone)
   s.box(0,.074*k+.015,z+.179,19.677,.029,.051,'#807572',stone,false)
 }
 s.box(0,.149,.824,19.72,.296,1.966,'#b0a69e',stone)
 s.block(0,.485,19.631,1.648,0,.295)
 platform(s.f,0,1.662,19.69,3.518,(x,z)=>s.y+.074*Math.min(4,Math.max(0,Math.ceil((1.756-z)/.381))),'info-landing')
 for(let y of [6.573,10.345,14.149]){
   greenBand(s,-9.082,9.909,y,20,2.167,.023)
 }
 greenBand(s,-9.091,6.019,18.202,16,2.122,.023)
 greenBand(s,6.37,9.958,18.202,4,2.122,.023)
 for(let x of [-8.886,-1.619,2.624])cooler(s,x,16.375)
 cooler(s,-8.901,15.706)
 eaves(s,19.952,22.446)
 for(let [i,c] of Array.from('文明勤奋求实进取').entries())character(c,s.at(.182+(i-3.5)*2.323,.085,0,20.773),1.648)
 // Existing A stair-landing links into this wing through a round glazed corner.
 const wing=q.at(-40.29,.138)
 for(let j=0;j<4;j++){
   let y=4.063+j*3.954
   wing.cyl(0,y,-.22,2.639,.294,white,enamel)
   wing.cyl(0,y+.112,-.22,2.69,.125,'#d3d0c4',metal,false)
   for(let k=0;k<6;k++){
     const a=(k+.5)*PI/12,p=wing.at(Math.sin(a)*2.54,Math.cos(a)*2.54-.22,-a)
     p.box(0,y-3.246,0,.711,1.176,.215,white,enamel)
     p.box(0,y-1.324,-.036,.691,2.444,.105,'#628286',glass,false)
     p.box(-.33,y-1.242,.05,.062,2.388,.064,tin,metal,false)
     p.box(0,y-.82,.061,.684,.064,.066,tin,metal,false)
   }
 }
 wing.block(.231,.173,3.924,4.621,0,16.2)
}
function eaves(q,width,height){
 q.box(0,height-.047,.016,width,.201,.345,'#d9ddd7',enamel)
 q.box(0,height+.058,.039,width+.06,.066,.362,ceramic,metal)
}
function central(q){
 const mid=q.at(.156,.084)
 // The dark rectangle between window rows is an unlit display.
 mid.box(.858,8.422,.172,13.457,1.374,.438,'#293134',metal)
 mid.box(.858,8.422,.418,13.204,1.146,.081,'#273139',metal,false)
 for(let j=0;j<17;j++)mid.box(.858,7.893+.065*j,.463,13.1,.017,.019,'#373735',metal,false)
 const landing=.865
 mid.box(0,2.421,.259,10.584,3.654,.552,'#a7a89e',enamel)
 for(let i=-1;i<=1;i++){
   const x=i*3.011
   mid.box(x,2.429,.559,2.879,3.168,.105,'#3a494e',glass,false)
   const wing=mid.at(x,.626,0,landing)
   wing.box(0,2.581,.021,2.77,.11,.092,'#a9a699',metal,false)
   const n=i===1?5:24,dx=.101,w=n*dx
   for(let j=0;j<n;j++){
     const u=(j+.5)*dx-1.32
     wing.box(u,1.226,.051,.018,2.5,.039,'#a7aca5',metal,false)
     if(j%2===0)for(let s of [-1,1]){
       wing.beam([u-.083,1.634,.082],[u+s*.146,1.073,.082],.014,steel,metal,true,false)
     }
   }
   wing.box(w-1.318,1.281,.059,.058,2.501,.064,tin,metal,false)
 }
 for(let k=0;k<4;k++){
   const u=(k-1.5)*3.006
   mid.box(u,2.499,.887,.423,3.466,.612,white,enamel)
   mid.box(u,2.514,1.199,.202,.741,.03,'#3b84a6',metal,false)
   mid.block(u,.913,.47,.576,-.12,4.43)
 }
 mid.box(0,4.35,.716,10.507,.472,1.581,white,enamel)
 mid.box(0,4.602,.762,10.687,.085,1.691,'#c8c6bd',metal)
 mid.box(0,4.107,.821,10.509,.046,1.54,shadow,stucco,false)
 for(let x of [-3.086,0,3.086])mid.box(x,4.047,1.076,1.206,.106,.141,ceramic,bulbs,false)
 mid.box(0,.432,.922,10.277,.864,1.858,'#b7ab9e',stone)
 const w=10.31
 for(let j=0;j<6;j++){
   const h=(j+1)*landing/6,z=3.785-.358*j
   mid.box(0,h*.5,z,w,h,.361,'#c0afa0',stone)
   mid.box(0,h-.028,z+.027,w+.051,.056,.356,'#cdc4b6',stone)
   mid.box(0,h-.093,z+.182,w+.066,.024,.016,'#857f74',metal,false)
 }
 platform(mid.f,0,1.98,w,3.964,(_,z)=>mid.y+Math.min(6,Math.max(0,Math.ceil((1.98-z)/.358)))*landing/6,'lab-steps')
 for(let s of [-1,1]){
   let x=s*5.09
   mid.beam([x,.227,4.037],[x,1.102,1.814],.126,'#c3bcaf',stone,true)
   mid.block(x,2.707,.232,2.61,-.07,1.178)
 }
 greenBand(mid,-10.67,-5.576,2.273,5,1.923,.074)
 verticalGuard(mid,-10.67,-5.576,2.273,1.976,.326)
 for(const [a,b] of [[5.57,10.346],[11.212,15.393],[15.98,18.741]]){
   greenBand(mid,a,b,2.388,Math.ceil(b-a),2.031,.05)
   verticalGuard(mid,a,b,2.388,2.057,.294)
 }
 for(let [a,b,n] of [[-10.768,10.633,20],[10.803,18.919,8]])greenBand(q,a,b,6.655,n,2.109)
 greenBand(q,-7.413,19.01,10.285,26,2.091)
 greenBand(q,-11.003,-8.901,10.291,2,2.121)
 greenBand(q,-10.532,-6.828,13.957,4,2.047)
 greenBand(q,-1.012,19.006,13.96,20,2.053)
 greenBand(q,5.7,18.991,17.563,13,2.031)
 for(let x of [-8.36,10.82,20.504])cooler(q,x,5.071)
 for(let x of [6.254,13.961,18.471])cooler(q,x,15.746)
 eaves(q.at(9.166,0),18.919,22.487)
}

function observatory(base){
 const q=base.at(AC.DO,AC.DZ)
 const ht=24.115,span=7.454
 q.box(0,11.683,-.147,span,24.363,7.23,white,enamel)
 q.block(0,-.147,span,7.241,-1.06,25.14,'building')
 q.box(0,11.816,3.352,span-.573,23.846,.311,ceramic,enamel)
 for(let side of [-1,1]){
   q.box(side*(span*.5-.219),11.862,3.532,.517,24.245,.778,white,enamel)
   q.box(side*(span*.5-.528),11.858,3.533,.091,23.844,.115,shadow,stucco,false)
 }
 q.box(0,23.624,3.694,7.459,.653,.439,white,enamel)
 for(let y of [2.344,6.122,9.809,12.823,15.674,18.389,21.791]){
    greenBand(q,-1.376,1.386,y,4,1.715,3.507)
 }
 q.box(0,23.986,-.117,7.65,.208,7.816,white,enamel)
 q.cyl(0,24.638,0,3.317,2.357,white,enamel)
 q.cyl(0,25.645,0,3.572,.285,shadow,metal)
 q.cyl(0,25.374,0,3.669,.198,ceramic,enamel)
 for(let j=0;j<42;j++){
   const a=j*TAU/42,place=q.at(3.433*Math.sin(a),3.433*Math.cos(a),-a)
   place.cyl(0,25.821,0,.022,.675,steel,metal,false)
   for(let k of [0,1])place.box(0,25.86+k*.247,0,.522,.032,.037,'#b7b7b2',metal,false)
 }
 // A fine geodesic rainscreen over the separate Sculta dome. The base,
 // equator and edges of the shutter intentionally remain exposed.
 const pos=new T.IcosahedronGeometry(3.572,6).getAttribute('position')
 const positions=[],colors=[]
 for(let j=0;j<pos.count;j+=3){
   const center=new T.Vector3(),pts=[]
   for(let i=0;i<3;i++){
      const a=new T.Vector3().fromBufferAttribute(pos,j+i)
      pts.push(a);center.addScaledVector(a,1/3)
   }
   if(center.y< -2.04||Math.abs(center.y)<.124)continue
   const tone=.765+shade()*.225
   for(const a of pts){
    positions.push(...a.lerp(center,.031).toArray())
    colors.push(tone*.961,tone*.966,tone)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 const skin=mat('#c4cfdb',{metalness:.612,roughness:.244,vertexColors:true})
 const obj=mesh(geo,skin)
 obj.name='天文台 · 金属三角板'
 obj.position.set(q.f.x,q.y+AC.DH,q.f.z);obj.rotation.y=-q.f.a
}
export function scienceBuilding(base){
 const q=base.at(0,AC.TZ0)
 function wing(left,right,h,n,blue,span=AC.TD){
    const x=(left+right)*.5,w=right-left
    q.box(x,(h-1.746)/2,-span*.5,w,h+1.746,span,white,enamel)
    q.block(x,-span*.5,w,span,-1.747,h+.22,'building')
    roof(q,left,right,h,span,blue)
    rear(q,left,right,n,-span)
 }
 wing(-39.893,-18.771,22.482,5,true)
 wing(-18.771,-11.396,20.828,5,true)
 wing(-11.396,-.306,16.347,4,true)
 wing(-.306,19.063,22.472,5,false)
 greenBand(q.at(-.316,0,PI/2),-8.744,-4.173,19.82,5,2.154,.049,false)
 // Facing away from the court, only the roof edge is well resolved.
 rear(q,19.072,32.59,5,-13.127)
 informationWing(q)
 central(q)
 endReturn(q)
 observatory(base)
}

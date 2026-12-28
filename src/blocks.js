import * as T from 'three'
import {Pen,pen,mat,mesh,metal,glass,curtainGlass,lit,bulbs,stucco,stone,greenery,poly,paint} from './geometry.js'
import {PI,TAU,H,S,base,south,random,platform,block,buildings,lamps} from './site.js'
import {refectoryDetails,courtWindows,smallWindows,housing,classrooms} from './north.js'
import {perimeter} from './perimeter.js'
import {teachingGarden} from './teaching-garden.js'
import {bendCourtyard} from './bend-houses.js'
import {springExit} from './spring-exit.js'
import {autumnHall} from './autumn-hall.js'
import {gymLetters,character} from './gate.js'
import {cooler,doors,northEnd,finial,diningFacade,diningReturn,pipes} from './facade.js'
import {scienceBuilding} from './laboratory.js'
import {eastElevation,tallArch} from './east.js'
import {gallery,walkway,roofTop,veranda,threshold} from './academic.js'
import AC from '../assets/academic.json'
import {residences} from './residences.js'
import {westSteps,gymSoffit} from './west-terrace.js'
import {fieldEntrance} from './gym.js'
import {tableTennis,westPath} from './table-tennis.js'
import {galleryHeight} from './gym-plan.js'
import {coveredWay} from './gym-walks.js'
import {guard} from './field.js'
import {gym as gymFrame} from './site.js'
import {balustrade,flight,landing} from './stairs.js'
const rand=random(17531),ice='#f1eee4',cream='#eadbc5',beige='#ceb890',grey='#a8adb0',white='#f8f8f4',dark='#3e515a',blue='#315770',red='#c14639'
const windows=['#294657','#385762','#223d49','#476472','#385d6b','#254655','#47677e']
function pane(p,x,y,w,h,c,depth=.094,fine=true,ac=false){
 const bright=rand()>.62
 p.box(x,y,depth,w,h,.11,c||windows[Math.floor(rand()*windows.length)],bright?lit:glass,false)
 p.box(x,y-h/2-.055,depth+.01,w+.15,.115,.29,'#ceccc2',stucco,false)
 if(fine){
 const n=Math.ceil(w/1.47)
 for(let i=1;i<n;i++)p.box(x+w*(i/n-.5),y,depth+.063,.063,h,.035,'#acb8bb',metal,false)
 p.box(x,y+h*.18,depth+.07,w,.067,.051,'#a7b4b9',metal,false)
 }
 if(ac)cooler(p,x,y-h/2-.45)
}
function cladding(p,w,n,bays,style,h,back){
 const a=w/bays
 const corridor=style==='hall'&&!back
 const verde=style==='green'
 const dorm=style==='dorm'||style==='home',long=style==='ribbon'
 const warm=style==='warm'
 for(let j=0;j<n;j++){
  const yc=(j+.5)*h+.06
  if(corridor){
   p.box(0,yc+.52,.071,w-.4,2.47,.16,'#384754',stucco,false)
   p.box(0,yc+.37,.19,w-.58,1.72,.14,'#476375',glass,false)
   p.box(0,j*h+.71,.42,w,.98,.96,ice)
   p.box(0,j*h+1.28,.54,w,.18,1.26,'#d6d4c8')
   p.box(0,j*h+1.49,.87,w,.06,.09,dark,metal,false)
  }
  if(warm&&!back&&j>=2&&j<=4)p.box(0,j*h+.28,.062,w-.4,.6,.14,j===3?'#e39639':'#e6aa50')
  if(long||verde)p.box(0,yc-1.17,.07,w-.07,.48,.21,white,stucco,false)
  for(let i=0;i<bays;i++){
   const x=(i+.5)*a-w/2
   const entry=j===0&&(i===Math.floor(bays/2)||i===1&&bays>12)
   if(corridor){
    p.box(x,yc+.35,.29,.13,2.21,.18,ice,stucco,false)
    if(i%2===1)p.box(x+.53,yc-.32,.395,.79,.55,.35,grey,stucco,false)
   }else if(entry){
    pane(p,x,1.59,a*.74,3.1,'#254153',.14)
    doors(p,x,a*.74,.235,3.1)
    if(!back){
     p.box(x,3.32,.95,a*1.12,.23,2.02,'#beb9ac')
     p.box(x,.11,.85,a,.22,1.8,grey)
    }
   }else{
     pane(p,x,yc,(long?.937:verde?.88:dorm?.60:back?.64:.767)*a,verde?1.76:dorm?1.58:1.97,verde?(rand()>.5?'#1e634d':'#235746'):null,.08,!back||i%2===0,(dorm||back)&&j>=1&&rand()>.32)
   }
  }
 }
 for(let i=0;i<=bays;i++){
  let x=i*a-w/2
  if(corridor||(!back&&!verde&&!dorm&&!long)){
   const wide=i%3===0||i===bays
   p.box(x,n*h*.5,corridor?.71:.19,wide?.38:.18,n*h+.32,corridor?.68:.5,wide?(warm?beige:cream):ice,stucco,wide)
  }else if(dorm&&i%4===0)p.box(x,n*h*.5,.14,.23,h*n,.36,grey,stucco,false)
 }
 p.box(0,n*h+.06,.19,w+.23,.32,.62,style==='home'&&w<30?'#bc4035':ice)
 p.box(0,.22,.056,w,.38,.15,'#9f9b91')
}
export function building(p,w,d,n,style='school',bays=Math.round(w/3.9),options={}){
 const h=options.h||(style==='home'?3.1:style==='dorm'?3.42:3.82),t=h*n
 const col=options.color||(style==='warm'?cream:style==='dorm'?'#e2ddd0':style==='home'?'#d0d1cc':ice)
 const back=p.at(0,-d/2,PI)
 const recess=options.housing?2.182:options.gallery?(options.gallery==='east'?1.29:1.974):0
 p.box(0,t/2-1.7,-recess/2,w,t+3.4,d-recess,col)
 p.block(0,0,w+.35,d+.55,-24,t+1,'building')
 if(options.housing)housing(p.at(0,d/2),w,n,h,recess,options.housing)
 else if(options.classrooms)classrooms(p.at(0,d/2),w,n,h,options.classrooms)
 else if(options.gallery==='east')eastElevation(p.at(0,d/2),w,n,h,recess)
 else if(recess)gallery(p.at(0,d/2),w,bays,n,h,recess,options.gallery)
 else if(!options.custom)cladding(p.at(0,d/2),w,n,bays,style,h,false)
 pipes(p,t,w,d)
 if(options.housing==='front')courtWindows(back,w,n,h)
 else cladding(back,w,n,bays,style,h,true)
 for(let s of [-1,1]){
  const end=p.at(s*w/2,0,-s*PI/2)
  if(options.dining&&s===1)continue
  if(options.dining&&s===-1)diningReturn(end)
  else if(options.housing==='front'&&s===1)smallWindows(end,d,n,h)
  else if(options.slit===s){
   end.box(0,t/2,.16,d-.3,t,.34,ice)
   end.box(-d*.3,t*.54,.372,.98,t*.765,.164,'#2b4d62',glass)
   for(let j=1;j<n;j++)end.box(-d*.3,h*j,.466,1.02,.141,.121,grey)
  }else if(options.end===s){
   end.box(0,t/2,.08,d-.52,t,.2,beige)
   if(!options.arch)end.box(d*.31,t/2,.19,d*.16,t,.14,blue,glass)
   if(options.motto)northEnd(end,d,t)
   if(options.arch)tallArch(end,d,t)
  }else{
   for(let j=0;j<n;j++)for(let i=-1;i<=1;i++){
    if(options.blind||i===0&&style==='dorm')continue
    pane(end,i*d*.27,(j+.55)*h,1.46,1.8,null,.072,false)
   }
  }
  p.box(s*(w*.5-.12),t+.51,0,.24,1.04,d,cream)
  p.box(0,t+.51,s*(d*.5-.12),w-.5,1.04,.24,ice)
 }
 const roofs=!!(options.gallery||options.housing||options.classrooms||options.bare)
 p.box(0,t+.045,0,w-.5,.09,d-.5,roofs?'#686969':'#98968e')
 if(style==='home'){
  p.box(0,t+.85,0,w+.56,.36,d+.59,options.flat?'#a4a8a9':'#9d3b36')
  p.box(0,t/2,d/2+.16,2.07,t,.51,'#31526a',glass)
 }else if(roofs)roofTop(p,w,d,t,options)
 else{
  p.box(-w*.29,t+1.54,-d*.08,4.55,3.04,4.9,col)
  p.box(-w*.29,t+3.15,-d*.08,4.97,.21,5.35,grey)
  for(let k=0;k<w/8;k++)p.box(-w*.31+k*5.25,t+.42,-d*.26,1.44,.75,1.23,'#b7bdba')
 }
 if(options.pergola){
  let l=w*.58
  for(let i=0;i<=12;i++){
   const x=(i/12-.5)*l
   if(i%3===0)p.box(x,t+1.58,d/2-.75,.35,3.12,.48,col)
   p.box(x,t+3.22,d/2-1.49,.41,.29,5.8,ice)
  }
  p.box(0,t+3.04,d/2+1.15,l+.56,.53,.28,cream)
  p.box(0,t+2.99,d/2-3.51,l+.54,.44,.38,cream)
 }
 return p
}
function bridge(p,l,d,h,n=1){
 for(let i=0;i<n;i++){
  let y=h+3.8*i
  p.box(0,y+1.75,0,l,3.56,d,ice)
  for(let s of [-1,1])p.box(0,y+2,s*(d/2+.04),l-.32,1.52,.15,'#446573',glass)
 }
 p.block(0,0,l,d,h-.12,h+3.9*n,'link')
}
// North quadrangle and old dining room, following the April 2025 plan outline.
function northDining(){
 const pts=[[-163.7,13.5],[-173.1,14.4],[-181.4,13.2],[-187.3,10.9],[-192.2,6.4],[-196,1.1],[-198.2,-6.35],[-198.2,-22.4],[-174,-22.4],[-163.7,-11.8]]
 const p=pen.at(0,0,0,H)
 function shell(plan,low,top,shade){
   const shape=new T.Shape(plan.map(([x,z])=>new T.Vector2(x,-z)))
   const geo=new T.ExtrudeGeometry(shape,{depth:top-low,bevelEnabled:false});geo.rotateX(-PI/2)
   const o=mesh(geo,mat(shade))
   o.position.y=H+low
 }
 shell(pts,-3,17.93,'#d1c1a7')
 const cen=[-181,-5.4],raise=(x,z)=>19.9-.0042*(x-cen[0])**2-.0029*(z-cen[1])**2
 const vertices=[],tri=[]
 function roofPoint(x,z){return [x,H+raise(x,z),z]}
 for(let i=0;i<pts.length;i++){
   const [x,z]=pts[i],[X,Z]=pts[(i+1)%pts.length],d=Math.hypot(X-x,Z-z)
   const face=p.at((x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x)+PI)
   face.box(0,16.3,.08,d+.13,3.29,.63,'#cebfae')
   face.box(0,14.54,.118,d+.06,.35,.78,'#807970')
   face.box(0,18.01,.118,d+.26,.22,.92,'#8ba9c0',metal)
   face.block(0,-.25,d,.6,-1,18,'building')
   const n=Math.max(2,Math.round(d/3.31))
   for(let k=0;k<n;k++){
     let u=(k+.5)*d/n-d/2
     if(i<7&&!(i===0&&k===0))for(let j=0;j<4;j++)pane(face,u,1.91+j*3.53,1.64,1.78,'#475257',.094,true,j>1&&k===1)
     if(i===0||i===2||i===4)face.box(u-.71,7.51,.35,.13,14.7,.13,'#e0d9c8')
   }
   const N=12
   for(let j=0;j<N;j++){
     const v=[x+(X-x)*j/N,z+(Z-z)*j/N]
     const w=[x+(X-x)*(j+1)/N,z+(Z-z)*(j+1)/N]
     const b=vertices.length
     vertices.push(roofPoint(...v),roofPoint(...w),roofPoint(...cen),[v[0],H+17.9,v[1]],[w[0],H+17.9,w[1]])
     tri.push(b,b+1,b+2,b,b+3,b+4,b,b+4,b+1)
     if(j%3===0)pen.beam(roofPoint(...v),roofPoint(...cen),.036,'#86a2b5',metal,false,false)
   }
 }
 poly(vertices,tri,'#80afda',metal,false)
 p.block(-180.6,-4.25,35,29,-3,18,'building')
 const q=p.at(-161,-6,-PI/2)
 q.box(0,6.61,-3,36.6,13.6,6.2,'#d2c1ad')
 q.box(.1,13.5,-2.81,37,.39,6.29,'#a7a49e')
 q.block(0,-3,36.8,6.5,-2,13.6,'building')
 for(const side of [-1,1])q.box(-13+side*1.28,7.4,.18,1.1,10.59,.24,'#1c3548',glass)
 q.box(1,7.48,.132,15.94,10.95,.47,'#203d50',curtainGlass)
 q.box(-7.48,7.03,.26,1.49,13.92,1.04,'#d8a551')
 for(let i=-4;i<=4;i++)q.box(1+i*1.84,7.4,.42,.095,10.94,.115,'#718486',metal)
 for(let j=0;j<4;j++)q.box(1,2.8+j*2.95,.46,15.98,.19,.28,'#8a9591')
 q.box(13.4,6.48,.24,8.29,10.6,.29,'#183449',glass)
 q.box(11.6,3.5,1.06,6,.17,2.36,'#3480bf')
 for(let i=0;i<8;i++){
  q.box(-7+i*2.45,14.15,-1,1.11,1.31,.96,'#dcded7')
  q.box(-7+i*2.45,14.11,-.501,.88,.97,.07,'#444745')
 }
 refectoryDetails(q)
 autumnHall()
}
function north(){
 const p=pen.at(0,0,0,H)
 // Measured against the two labelled 73.10 + 32.40 m runs in the
 // planning exhibit. Preserve the passage between the five and six floors.
 building(p.at(-250.55,-83.05,-PI/2),61.36,12.6,6,'warm',16,{end:-1,motto:true,classrooms:'long',h:3.858})
 building(p.at(-226.15,-118.65),39.92,11.6,5,'warm',10,{blind:true,classrooms:'short',h:3.934})
 building(p.at(-170.264,-117.14),55.913,12.19,6,'hall',14,{housing:'inner',h:3.718})
 building(p.at(-148.32,-82.09,PI/2),57.73,12.18,6,'hall',14,{slit:1,housing:'front',h:3.751})
 for(const [x,z,h,a] of [[-243.74,-110.71,26.81,-PI/2],[-199.46,-111.26,26.28,0]]){
   const q=p.at(x,z,a)
   q.box(0,h/2,0,4.33,h,4.221,cream)
   q.box(0,h/2,2.126,1.967,h-3.1,.12,'#2a536c',glass)
   q.block(0,0,4.29,4.246,0,h)
   finial(q.at(0,2.18),h)
 }
 building(p.at(-83.487,-82.56),47.135,12.11,6,'hall',14,{end:1,h:3.814,housing:'terrace'})
 building(p.at(-112.965,-100.223,PI/2),47.446,12.11,6,'dorm',14,{h:3.814})
 bridge(p.at(-202.205,-116.434),8.066,6.24,3.95,4)
 bridge(p.at(-130.649,-117.361),23.362,11.947,0,6)
 // L-shaped refectory with curved sheet roof and glazed stairwell
 northDining()
 perimeter()
}
function front(p){
 // Five-storey glazed wing and six-storey open wing are joined across an
 // exposed court. The administrative building is a quarter ring, not a drum.
 const arc=p.at(AC.B,AC.ARC)
 const r=AC.AR,thick=AC.ARW,span=PI/2,segments=12
 const delta=span/segments,step=2*Math.tan(delta/2)*r
 const face=(a,rad=r)=>arc.at(-Math.sin(a)*rad,Math.cos(a)*rad,a)
 function band(inner,outer,bottom,top,c,begin=-span,end=0,n=segments){
   const path=[]
   const node=(t,rad)=>new T.Vector2(-Math.sin(t)*rad,-Math.cos(t)*rad)
   for(let i=0;i<=n;i++)path.push(node(begin+(end-begin)*i/n,outer/Math.cos((end-begin)/n*.5)))
   for(let i=n;i>=0;i--)path.push(node(begin+(end-begin)*i/n,inner/Math.cos((end-begin)/n*.5)))
   const geo=new T.ExtrudeGeometry(new T.Shape(path),{depth:top-bottom,bevelEnabled:false})
   geo.rotateX(-PI/2)
   const o=mesh(geo,mat(c))
   o.position.set(arc.f.x,arc.y+bottom,arc.f.z);o.rotation.y=-arc.f.a;o.name='习德楼 · 弧形墙'
 }
 // Archway and continuous courtyard passage, visible at 01:58–02:03.
 const passageStart=-span+3*delta
 const deck=.816,inner=r-thick
 band(inner,r-1.36,-1.7,4.092,'#d8cdb7',passageStart,0,9)
 band(inner,r,4.092,12.79,ice)
 band(inner-.564,r+.878,12.79,13.239,'#e3dccd')
 band(inner-.612,r+.918,13.239,13.344,'#faf8ef')
 band(inner-.401,r+.397,13.344,13.395,'#5f5c5b')
 band(inner-.408,inner-.253,13.39,13.725,'#817e77')
 band(r+.231,r+.418,13.39,13.725,'#857d76')
 for(let i=0;i<4;i++)band(inner+1.28+i*1.76,inner+1.33+i*1.76,13.393,13.411,'#756f68')
 band(inner-.478,r+1.03,-1.02,deck,'#c8b5a6')
 for(let k=0;k<6;k++){
   const radius=r+3.416-k*.399
   band(r+1.011,radius,-.057+k*.136,.136+k*.136,'#cebcae')
   band(radius-.051,radius+.036,.107+k*.136,.1363+k*.136,'#9c8d83')
 }
 // Match the polygonal chord of the stair mesh. A continuous radius alone
 // would move the foot by several centimetres at a bay boundary.
 platform(arc.f,16.33,16.33,37.63,37.63,(x,z)=>{
   const u=x+16.33,v=z+16.33
   if(u<0||v<0)return S
   const angle=Math.atan2(u,v),dist=Math.hypot(u,v)*Math.cos(angle-(Math.floor(angle/delta)+.5)*delta)
   if(dist>r+3.42)return S
   if(dist>r+1.012)return S+.136*Math.min(6,1+Math.floor((r+3.42-dist)/.399))
   if(dist>=inner-.478)return S+deck
   if(angle<PI/2-3*delta)return S
   return S+.136*Math.max(0,5-Math.floor((inner-.478-dist)/.536))
 },'arcade')
 for(let j=1;j<=5;j++)band(inner-.467-.536*j,inner-.449-.536*(j-1),-.067,deck-.136*j,'#ccc1b6',-span,passageStart,3)
 const canopy=[-span+delta*4,-span+delta*9]
 band(r-.167,r+2.62,4.04,4.277,'#b9ae94',...canopy,12)
 band(r+2.53,r+2.73,3.924,4.994,'#a69881',...canopy,12)
 band(r+2.436,r+2.83,4.994,5.064,'#e1d9c1',...canopy,12)
 for(let i=0;i<segments;i++){
  const a=(i+.5)*delta-span,q=face(a)
  q.block(0,-(thick+1.36)/2,step+.03,thick-1.28,i<3?4.033:-1.1,13.41,'building')
  for(let j=0;j<2;j++){
    const y=j*4.178+6.331
    pane(q,0,y,step*.628,2.207,'#187344',.062)
    q.box(0,y+.86,.15,step*.66,.113,.096,'#e8e9dd',metal,false)
    q.box(0,y+.498,.172,step*.636,.071,.105,'#dddeda',metal,false)
  }
  const rear=face(a,inner).at(0,0,PI)
  veranda(rear,i,2*Math.tan(delta/2)*inner)
  if(i<3)threshold(q,step,thick,i)
  else{
    q.box(0,2.356,-1.263,step*.777,3.115,.16,'#354c50',i%3?glass:lit)
    if(i>=4&&i<=8)doors(q.at(0,0,0,deck),0,step*.745,-1.132,3.063)
  }
  if(i%2===1){
   q.box(0,13.101,.967,.371,.183,.212,'#83837f',metal,false)
   q.box(0,13.101,1.088,.271,.121,.051,'#fff0dc',bulbs,false)
  }
  const c=face(a-.5*delta)
  c.box(0,6.482,.221,.611,12.879,.811,white)
  c.box(0,.374,.233,.637,.747,.881,'#baaa93')
  c.block(0,.229,.55,.769,-.1,13)
  if(i>3&&i<9)q.box(0,3.982,1.83,1.36,.064,.165,'#ffedd3',bulbs,false)
  if(i>4&&i<8)q.sign('楼德习'[i-5],0,8.382,.035,1.431,1.402,'#826138')
  // Interior of the court is a second elevation, visible from the bridge.
  rear.box(-1.423,6.42,.1,.214,12.78,.28,white)
 }
 const join=p.at(-49.022,29.048)
 join.box(0,7.498,0,4.288,15.086,8.618,cream)
 for(let i=0;i<4;i++)pane(join,0,2.171+i*3.791,2.872,1.958,'#44615f',4.361,true)
 join.block(0,0,4.341,8.71,0,15,'building')
 for(let j=1;j<4;j++)join.box(0,j*3.864,4.37,4.416,.316,.276,ice)
 join.box(0,15.133,0,4.637,.333,8.944,ice)
 const motto=Array.from('育人为本德育为先师生共进全面发展')
 for(let i=0;i<motto.length;i++){
   const a=-.733+(7.5-i)*.0734,q=face(a,r+.751)
   q.sign(motto[i],0,14.612,.11,1.934,1.959,'#b42017')
   q.box(0,14.444,-.24,.075,2.208,.071,'#766652',metal,false)
   q.beam([0,14.93,-.24],[0,13.301,-1.46],.037,'#928676',metal,false,false)
   if(i<motto.length-1)q.beam([0,13.68,-.226],[2.395,13.68,-.323],.039,'#938c83',metal,false,false)
 }
 // Spire with blue-green curtain walls, a tiled cap and a stepped pinnacle.
 const t=p.at(AC.TA,AC.TZ)
 t.box(0,11.56,0,AC.tw,23.34,AC.tw,'#e4d7bc')
 t.block(0,0,8.31,8.31,-1,40,'building')
 for(let i=0;i<4;i++){
  const e=t.at(0,0,i*PI/2)
  e.box(0,11.15,4.026,4.22,22.25,.149,'#154f53',curtainGlass)
  for(let j=1;j<13;j++)e.box(0,j*1.763,4.128,4.235,.043,.061,'#476869',metal,false)
  for(let j=-1;j<=1;j++)e.box(j*1.043,11.16,4.144,.047,22.2,.05,dark,metal,false)
  for(let side of [-1,1]){
    const k=side*3.202
    e.box(k,11.27,4.164,2.203,22.636,.543,'#ede5d7')
    e.box(k,11.267,4.451,.019,22.539,.024,'#aea498',metal,false)
    for(let j=1;j<17;j++)e.box(k,1.365*j,4.441,2.203,.022,.021,'#a89d8b',metal,false)
  }
  if(!i)Array.from('习真楼').forEach((ch,j)=>character(ch,e.at(0,4.206,0,19.318-4.975*j),1.258))
 }
 t.box(0,23.898,0,9.121,3.29,9.121,cream)
 for(let k=0;k<4;k++){
   const q=t.at(0,0,k*PI/2)
   for(let j=-3;j<=3;j++)q.box(j*1.311,23.935,4.573,.036,3.277,.035,'#968872',metal,false)
   for(let j=0;j<3;j++)q.box(0,23.078+j*.814,4.577,9.133,.037,.035,'#968872',metal,false)
   for(let u of [-4.017,4.017])q.box(u,26.069,4.017,.893,.962,.947,cream)
 }
 t.box(0,25.58,0,9.36,.185,9.36,white)
 const [x,z]=t.f()
 const cone=mesh(new T.ConeGeometry(5.433,10.109,4),mat('#1e837c',{roughness:.38}))
 cone.position.set(x,S+30.701,z);cone.rotation.y=PI/4-t.f.a
 t.box(0,30.113,0,4.479,.919,4.479,cream)
 t.cyl(0,36.151,0,.078,7.48,ice)
 for(let dx of [-3.833,3.833])for(let dz of [-3.833,3.833])t.beam([dx,25.657,dz],[0,35.76,0],.093,'#d5c59f')
 const x0=AC.B-(AC.LZ-20)*Math.sin(AC.BA)-.22,x1=AC.A-AC.AD+.265
 walkway(p.at(.5*(x0+x1),AC.LZ),x1-x0,AC.LW,AC.FA,4)
}
function southCampus(){
 bendCourtyard()
 teachingGarden()
 const p=new Pen(south,S)
 const {A,A0,A1,AD,B,B0,B1,BD,BA,FA,E,E0,E1,ED,FE}=AC
 const midB=(B0+B1)*.5-20
 const qB=p.at(B,20,BA).at(-BD*.5,midB,-PI/2)
 building(qB,B1-B0,BD,6,'school',21,{gallery:'glazed',h:FA})
 building(p.at(A-AD/2,(A1+A0)/2,-PI/2),A1-A0,AD,5,'school',17,{gallery:'glazed',h:FA})
 building(p.at(E+ED/2,(E1+E0)/2,PI/2),E1-E0,ED,8,'school',24,{end:1,arch:true,h:FE,gallery:'east'})
 front(p)
 scienceBuilding(p)
 // Red eave, triangular cutout, glass first-floor hall and separate entrance canopy.
 const dining=p.at(53.68,62.225,PI/2)
 building(dining,39.85,42.4,3,'ribbon',10,{h:4.149,custom:true,bare:true,dining:true})
 diningFacade(dining.at(0,21.2))
 springExit(p)
 residences(p)
 for(let i=1;i<3;i++)building(p.at(-15+17*i,119,PI),13,21,5,'home',4)
 // Old gym above the west road. The visible undercroft and V-braces face the teaching court.
 const gym=new Pen(gymFrame)
 gym.block(0,0,35.9,52.98,-30,16.2,'building')
 gym.box(0,-6.01,0,35.9,19.88,53,ice)
 gym.box(0,7,0,35.23,12.8,53.014,cream)
 gym.box(0,12.37,0,37.74,6.56,60.6,white)
 gym.box(0,8.035,28.28,37.74,2.115,4.02,white)
 fieldEntrance(gym)
 coveredWay(gym)
 westPath(gym)
 gymSoffit(gym)
 gymLetters(gym)
 gym.box(0,15.79,0,38.08,.4,60.76,'#b1b3ae',metal)
 const roofRand=random(168)
 for(let k=-24;k<=24;k++){
  const x=k*.749
  for(let j=-2;j<=2;j++){
    const c=roofRand()
    const color=j===0&&k>0&&k<16?'#80a3ba':c<.19?'#9c7862':c<.52?'#ba9078':c<.74?'#999891':'#c2beb1'
    gym.box(x,16.012,j*11.73,.744,.05,11.718,color,metal,false)
  }
  gym.box(x-.373,16.045,0,.061,.101,58.71,'#aaa9a2',metal,false)
 }
 for(const s of [-1,1]){
  gym.box(s*18.72,16.12,0,.236,.31,60.62,'#c4c4bd')
  gym.box(0,16.12,s*30.19,37.59,.31,.234,'#d7d8d1')
 }
 for(const z of [-23,-17,-11,-5,1,7,13,19,25])for(const x of [-17.91,17.91]){
   gym.box(x,1.14,z,1.93,13.8,.47,'#c8c4b8')
   if(x>0)gym.box(x-2,16.17,z,2.74,.29,1.32,'#72a9ce',glass,false)
 }
 for(let k=-6;k<=6;k++){
  const x=k*2.908
  gym.box(x,1.86,26.513,.32,10.3,.26,cream)
  gym.box(x,-3.06,26.91,.3,5.1,.46,'#934535')

 }
 westSteps(gym)
 gym.box(0,-3.02,26.59,9.2,5.09,.11,'#554842')
 // Two dark doorway groups under the inclined ribs in M356.
 for(const s of [-1,1]){
   const x=7.873*s
   gym.box(x,1.191,26.636,4.672,3.044,.17,'#303e3e',glass)
   for(const dx of [-2.36,-1.457,1.457,2.36])gym.box(x+dx,1.19,26.741,.107,3.134,.143,ice)
   gym.box(x,2.744,26.757,4.85,.129,.237,ice)
 }
 for(let k of [-1,1]){
  const side=gym.at(k*17.92,0,-k*PI/2)
  if(k===1)side.box(-13.194,-.012,.358,26.289,13.592,1.141,'#c0b9ab')
  for(let i=0;i<8;i++){
   const u=-21+i*6
   if(i===2||i===4||i===6)pane(side,u,11.46,1.13,2.08,'#243d4f',1.006)
   if(k>0||i>5){
    for(let j=-2;j<2;j++){
      const at=1.7+j*3.48
      if(k>0&&at<galleryHeight(-u,S)+4.319)continue
      pane(side,u,at,2.83,1.7,undefined,k>0&&u<0?1.011:.094,true,k!==1&&j===0&&i%3===1)
    }
   }
   side.box(u,9.032,.7,5.98,.155,.61,cream)
   if(i%2===1)side.cyl(u+2.64,1.21,.71,.089,15.75,'#b0ada8')
  }
  side.box(0,13.87,.96,59.77,.113,.17,'#d3d1cb')
  if(k<0){
    side.box(2,7.966,3.31,29,6.76,6.5,'#d2cdc0')
    tableTennis(gym)
    side.box(2,11.416,3.38,29.31,.2,6.76,'#a9a59b')
    side.box(2,-7.828,3.11,28.99,12.89,6.24,'#b4aea2')
    for(let k=-11;k<17;k+=4)side.box(k,-6.83,6.234,.346,10.953,.234,'#cdc9bb')
    side.block(2,3.31,29,6.53,4.55,11.7,'building')
    side.block(2,3.31,29,6.53,-14,-.071,'plinth')
    for(let j of [5.791,8.84])for(let u=-10;u<16;u+=4)pane(side,u,j,3.06,2.41,undefined,6.63,true)
    for(let i of [1,-1])side.box(2,11.731,3.41+i*3.27,29.6,.38,.161,ice)
    const end=side.at(-12.501,3.41,PI/2)
    end.box(0,7.464,.086,5.494,5.744,.177,'#294154',glass)
    for(let j=-3;j<=3;j++)end.box(j*.855,7.464,.197,.093,5.744,.176,ice)
    for(let j=1;j<=3;j++)end.box(0,1.781+j*2.857,.213,5.51,.112,.179,ice)
    side.box(-5.23,11.084,.156,8.25,17.567,.946,ice)
    for(let k=0;k<3;k++)pane(side,-7.47+2.06*k,15.39,.771,4.821,undefined,.667,true)
    side.box(-5.23,19.9,.25,8.523,.298,1.287,cream)
  }
 }
}
export function architecture(){north();southCampus()}

import * as T from 'three'
import {character} from './gate.js'
import {paint,mat,mesh,stone as concrete,tune,metal,glass,curtainGlass,stucco,lit,bulbs,greenery} from './geometry.js'
import {PI,TAU,random,lamps} from './site.js'
const stone='#e5ded0',white='#f1f0eb',alum='#cbd2d3',sill='#c4c2bb',ink='#3d4c51',trim='#abaeb0'
const plane=new T.PlaneGeometry(),r=random(66812)
let fan
function airGrill(){
 const map=paint(320,222,(g,w,h)=>{
  g.fillStyle='#dcdedb';g.fillRect(0,0,w,h)
  const grad=g.createRadialGradient(111,110,5,111,110,106)
  grad.addColorStop(.05,'#898c86');grad.addColorStop(.3,'#4b5558');grad.addColorStop(.95,'#969b9b')
  g.fillStyle=grad;g.beginPath();g.arc(111,111,100,0,TAU);g.fill()
  g.strokeStyle='#c5c7c2';g.lineWidth=2.6
  for(let j=15;j<=99;j+=6){
    g.beginPath();g.arc(111,111,j,0,TAU);g.stroke()
  }
  for(let j=0;j<12;j++){
   g.beginPath();g.moveTo(111,111);g.lineTo(111+99*Math.sin(j*PI/6),111+99*Math.cos(j*PI/6));g.stroke()
  }
  g.fillStyle='#8c9599';g.fillRect(230,4,2,219);g.fillRect(248,31,53,13)
  for(let i=0;i<11;i++)g.fillRect(248,90+6*i,51,2.8)
  for(let x of [8,312])for(let y of [8,211])g.fillRect(x-3,y-3,6,6)
 })
 return mat('#ffffff',{map})
}
export function cooler(q,x,y){
 if(!fan)fan=airGrill()
 q.box(x,y,.345,.92,.58,.55,'#e5e1d4',stucco,false)
 q.put(plane,x,y,.629,.87,.53,1,'#ffffff',fan,false)
 q.box(x,y-.318,.366,1.052,.066,.676,'#858a8a',metal,false)
 for(let s of [-1,1])q.box(x+.41*s,y-.416,.097,.043,.26,.17,'#858a89',metal,false)
}
export function doors(p,x,w,z=.24,t=2.76){
 // Mullions, transom, centre pair, pull handles, access strip.
 for(let k of [-.495,0,.495]){
   p.box(x+k*w,t*.5,z,.052,t,.081,alum,metal,false)
 }
 for(let h of [.14,t*.84,t])p.box(x,h,z,w,.089,.091,sill,metal,false)
 for(let sign of [-1,1]){
   p.box(x+sign*w*.249,.99,z+.007,w*.466,.085,.015,'#709ab3',metal,false)
   p.cyl(x+sign*.133,1.12,z+.129,.018,.739,'#e1ded4',metal,false)
   for(let y of [.813,1.427])p.box(x+sign*.133,y,z+.077,.037,.032,.091,trim,metal,false)
 }
}
export function finial(p,height=18.2){
 // Vent crown directly above each vertical stair window.
 for(let s of [-1,1])p.box(s*.93,height*.5,.134,.28,height,.401,stone)
 for(let j=0;j<6;j++)p.box(0,(j+1)*(height-2.2)/6,.193,1.96,.142,.317,alum)
 p.box(0,height-.19,.073,2.19,.52,.36,stone)
}
export function northEnd(side,d,t){
 // The two column inscription is on the elevation facing the refectory.
 side.box(-.9,t*.5,.219,d*.742,t,.133,'#dfcab2')
 // The end facing the curved dining hall carries Tao Xingzhi's couplet.
 side.sign('千教万教教人求真',.507,t*.529,.312,1.437,t*.664,'#5e483a','','bold',{vertical:true})
 side.sign('千学万学学做真人',-1.872,t*.529,.312,1.437,t*.664,'#5e483a','','bold',{vertical:true})
 side.sign('陶行知',-3.71,t*.337,.312,.743,3.17,'#574534','','normal',{vertical:true})
 for(let dir of [-1,1]){
   side.box(dir*(d*.5-.5),t+2.05,-1.04,.439,4.23,.459,stone)
   side.box(dir*(d*.5-.5),t+2.05,-5.44,.44,4.23,.459,stone)
 }
 side.box(0,t+4.33,-3.45,d,.465,7.9,stone)
 side.box(0,t+4.6,-3.45,d+.5,.11,8.22,'#ada593')
}
function triangle(p,points,c){
 const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 const geo=new T.ExtrudeGeometry(shape,{depth:.13,bevelSize:.014,bevelThickness:.009,bevelSegments:1})
 const o=mesh(geo,mat(c))
 o.rotation.y=-p.f.a;o.position.set(p.f.x,p.y,p.f.z);o.name='餐厅斜墙'
}

// The facade next to the parking aisle is seen almost square-on at 18.1 s
// in 4653857. x increases towards the running lane, z towards the aisle.
export function diningReturn(p){
 const white='#ebeee9',tile='#edeee7',frame='#466764',dark='#153134',grey='#cecac2'
 const enamel=tune(mat('#ffffff',{roughness:.724}),'roof')
 enamel.userData.tiles=true
 p.box(0,6.146,.297,42.398,12.508,.591,tile,enamel)
 p.box(0,.49,.658,42.442,1.048,.189,'#dcddd4',enamel)
 p.box(0,.106,.746,42.445,.214,.127,'#a39c87',concrete,false)
 // Recessed horizontal sheets of insulated glass, with two opaque transoms.
 for(const [a,b,n] of [[-19.61,-11.92,6],[-11.71,.926,10],[1.183,13.815,10],[13.902,20.807,6]]){
   let w=b-a,x=(a+b)*.5
   p.box(x,6.246,.63,w,9.508,.162,'#1f4846',curtainGlass,false)
   for(let j=0;j<=n;j++){
     const x=a+j*w/n
     p.box(x,6.38,.749,.043,9.167,.05,frame,metal,false)
   }
   for(let y of [4.527,8.092])p.box(x,y,.753,w,.745,.236,white,enamel)
 }
 const min=.115,max=20.953
 // Upper edge follows the slant of the facade from the base up to the roof.
 const screen=p.at(0,.824)
 triangle(screen,[[min,4.109],[max,11.719],[max,12.489],[min,12.489]],tile)
 p.beam([min,4.128,.963],[max,11.73,.963],.113,'#60605c',metal,true)
 p.beam([min,4.289,.932],[max,11.841,.932],.08,white,stucco,true)
 for(const x of [-19.783,-11.865,.977,7.081,13.111,20.949]){
   const h=x>19||x<.99?12.364:x<12?6.58:8.276
   p.box(x,h*.5,.766,.321,h,.397,white,enamel)
   p.box(x,.6,.807,.353,1.233,.407,'#d5d2c2',concrete)
 }
 p.box(-10.12,9.958,.739,21.241,4.42,.435,tile,enamel)
 for(let x of [-18.62,-15.39,-11.516,-7.726,-3.844,.648,4.948,9.329]){
   p.box(x,10.31,.974,1.927,1.766,.104,'#c8ccc6',metal,false)
   p.box(x,10.31,1.036,1.772,1.612,.043,x>1?'#324944':'#30565a',glass,false)
   p.box(x,10.662,1.096,1.772,.061,.071,alum,metal,false)
   p.box(x,10.316,1.087,.054,1.622,.072,alum,metal,false)
   p.box(x,9.482,1.056,1.994,.086,.342,grey,metal,false)
 }
 const b=p.at(14.624,.543)
 // Cylindrical bay. Each panel has a slightly different plane and reflected sky.
 b.cyl(0,.817,0,1.92,1.674,'#e9e6dd',enamel)
 b.cyl(0,1.596,0,1.939,.089,grey,metal,false)
 b.cyl(0,11.646,0,1.929,1.771,tile,enamel)
 b.cyl(0,10.777,0,1.938,.111,frame,metal)
 b.cyl(0,.124,0,1.992,.276,'#aca9a2',concrete)
 for(let k=0;k<9;k++){
   const theta=((k+.5)/9-.5)*PI
   const x=Math.sin(theta)*1.897,z=Math.cos(theta)*1.897,f=b.at(x,z,-theta)
   f.box(0,6.181,0,.671,9.059,.08,k%3===1?'#25423c':'#174646',curtainGlass,false)
   f.box(-.33,6.181,.047,.028,9.063,.059,'#213535',metal,false)
   f.box(0,6.43,.041,.667,.018,.015,dark,metal,false)
 }
 b.block(0,.176,3.851,2.912,-.3,12.49)
 b.block(0,1.417,2.781,.951,-.3,12.49)
 const cool=p.at(18.26,.735)
 cooler(cool,0,8.374);cooler(cool,0,9.003)
 cool.box(0,9.634,.282,.984,.566,.624,'#b6ab99')
 cool.box(.557,8.711,.467,.092,2.877,.065,'#d6d4d0',metal,false)
 p.box(17.844,5.91,.789,1.012,.674,.101,'#6d9a99',curtainGlass,false)
 p.box(17.692,1.372,.852,.795,.669,.166,'#834e3d',metal,false)
 p.box(18.468,1.515,.866,.388,.212,.167,'#bb2c27',metal,false)
 // We only model the visible backs of the signs.
 for(let s of [1,-1]){
   p.box(s*21.149,6.62,.817,.188,13.382,.357,white,enamel)
 }
 for(let x of [-17.5,-13.55,-9.32,-4.98])cooler(p.at(0,.713),x,7.753)
 p.box(0,12.238,1.349,42.197,.122,2.985,'#aea8a0',metal,true,0,-.837)
 p.box(0,13.344,1.211,42.752,.151,3.172,'#a49c94',metal)
 p.box(0,13.464,2.744,42.756,.157,.104,'#f7f5eb',metal,false)
}

export function diningFacade(p){
 // Front of 春华园. All distances in this routine are in the local
 // elevation. Photo 06 + plant cards 35 and 16 constrain the landmark.
 const plaster='#edeee9',oxide='#97443d',rim='#d7d9d8',black='#232c31'
 // Main gable, ribbed red metal sheets and the three splayed soffits.
 p.box(0,12.872,-21.16,40.16,.96,42.77,plaster)
 for(let i=-1;i<2;i++){
  const l=[-20.15,-8.11,11.16][i+1],e=[-8.11,11.16,20.13][i+1]
  const x=(l+e)/2,w=e-l
  p.box(x,12.122,.42,w,1.47,.817,'#9c9b90')
  p.box(x,11.698,.731,w,.171,.653,'#e5dcc8')
  p.box(x,12.403,1.613,w,.125,2.832,'#aaa9a2',metal,true,0,-.749)
  p.box(x,13.458,1.147,w,.193,3.16,'#94847b',metal)
  for(let k=1;k<w/.98;k++)p.box(l+k*.98,12.382,1.674,.026,.06,2.802,'#807f74',metal,false,0,-.749)
  p.box(l+.076,12.476,1.64,.142,.157,2.87,rim,metal,true,0,-.749)
 }
 p.box(.07,13.781,-20.587,45.4,.617,47.09,oxide,metal)
 p.box(.07,14.078,2.897,45.53,.106,.368,'#c3614f',metal)
 for(const i of [-1,1]){
  const z=-20.63+i*11.724
  p.box(.06,14.663,z,45.34,.122,23.54,'#8b4941',metal,true,0,.048*i)
  for(let k=-28;k<=28;k++){
   const x=.067+k*.8
   p.box(x,14.756,z,.079,.105,23.52,k%5?'#a75e53':'#c18678',metal,true,0,.048*i)
   if(k%7===-3||k%8===5)p.box(x+.396,14.735,z,.703,.015,23.17,'#95665c',metal,false,0,.048*i)
  }
 }
 p.box(.08,15.274,-20.61,45.46,.252,.423,'#854539',metal)
 for(let k of [-1,1]){
  p.box(k*20,12.22,-21.1,.629,2.56,42.82,plaster)
  for(const s of [-1,1])p.box(k*22.596,14.635,-20.645+s*11.762,.182,1.225,23.517,oxide,metal,true,0,.048*s)
 }
 // Recessed glazed spans. Curtain panels have no simulated roller blinds.
 p.box(0,5.807,.11,39.856,11.713,.269,plaster)
 p.box(0,.286,.231,39.889,.572,.193,'#999993')
 const spans=[[-19.61,-8.118,3.746,11.463,9],[-7.912,11.475,3.761,11.433,15],[11.681,19.88,.86,4.004,6]]
 for(const [u,v,lo,hi,n] of spans){
   const mid=(hi+lo)*.5,w=v-u,h=hi-lo
   p.box((u+v)*.5,mid,.294,w,h,.088,'#27576d',curtainGlass,false)
   for(let j=0;j<=n;j++)p.box(u+w*j/n,mid,.351,.049,h+.049,.044,'#42565f',metal,false)
   for(let k=0;k<=4;k++)p.box((u+v)*.5,lo+h*k/4,.352,w,.045,.047,'#384451',metal,false)
 }
 for(let i of [-2,4.58]){
  p.box(i,8.826,.372,.946,.651,.043,'#5285a1',curtainGlass)
  p.box(i,9.167,.415,1.048,.056,.122,'#9eaaad',metal)
 }
 p.box(15.71,7.774,.326,8.291,7.674,.294,plaster)
 p.box(-13.775,7.204,.467,11.91,.47,.476,rim)
 p.box(-13.853,5.373,.457,.328,3.412,.402,plaster)
 p.box(-13.79,3.775,.439,11.96,.463,.554,rim)
 triangle(p.at(0,.785),[[-19.914,11.73],[-8.017,11.73],[-8.017,3.22]],'#eceee9')
 triangle(p.at(0,.786),[[-19.907,11.728],[-8.017,3.225],[-10.636,3.225]],'#ebece9')
 for(let x of [-19.735,-13.895,-8.051,11.523,15.707,19.704]){
   const high=x>11.4||x===-19.735?11.695:3.83
   p.box(x,high*.5,.538,.372,high,.595,plaster)
   p.box(x,.401,.579,.397,.802,.624,'#999d9a')
   p.block(x,.487,.38,.65,0,high)
 }
 // Lower serving windows, vents and the return by the doors.
 for(const x of [-19.03,-14.932,-13.141]){
   p.box(x,1.559,.308,1.09,2.73,.126,'#294659',metal)
   p.box(x,2.99,.329,1.108,.257,.122,'#203343',glass)
 }
 for(const x of [-16.929,-11.669,-9.842,-7.104]){
  const w=x<-16?2.5:1.57
  p.box(x,1.892,.317,w,1.34,.173,'#34454d',glass,false)
  p.box(x,1.89,.432,.072,1.372,.056,rim,metal,false)
  p.box(x,2.293,.424,w,.072,.076,rim,metal,false)
  p.box(x,1.164,.412,w+.257,.087,.367,rim)
 }
 for(const x of [-16.81,-10.64])cooler(p.at(0,.267),x,2.989)
 p.box(1.782,3.588,.898,19.638,1.485,1.884,'#e6e5e0')
 p.box(1.782,2.807,1.021,19.78,.097,1.774,'#797979',metal)
 for(let k=-10;k<=10;k++)p.box(1.78+k*.911,3.568,1.843,.028,1.46,.021,'#adaeae',metal,false)
 p.box(1.8,4.361,1.626,19.816,.093,.573,'#a5a7a4',metal,false)
 Array.from('春华园').forEach((ch,k)=>{
   const x=2.315+(k-1)*2.759
   character(ch,p.at(x,1.898,0,3.585),1.03)
   p.beam([x,4.217,1.825],[x,4.616,2.537],.046,'#617076',metal,true)
   p.box(x,4.596,2.483,.539,.376,.176,'#687375',metal,true,0,.537)
   p.box(x,4.529,2.396,.422,.281,.064,'#fff4de',bulbs,false,0,.537)
 })
 p.box(3.01,1.466,.341,13.35,2.827,.213,black)
 for(let i=0;i<5;i++){
   const x=-2.35+i*2.68
   p.box(x,1.633,.462,2.396,2.544,.109,'#264457',i%2?lit:glass)
   doors(p,x,2.396,.573,2.823)
 }
 for(let i=-1;i<=2;i++){
   const x=3.001+i*5.34
   p.box(x,1.453,1.032,.316,2.899,.524,plaster)
   p.box(x,.312,1.046,.345,.624,.559,'#737674')
   p.block(x,1.02,.328,.538,0,2.91)
 }
 for(let i=0;i<3;i++)p.box(2.25,.062+i*.127,2.472-.403*i,15.83,.124,.41,'#888786')
 p.box(2.25,.196,1.01,15.824,.381,1.744,'#92918b')
 p.block(2.25,1.37,15.83,2.472,-.2,.39)
 p.box(10.547,.234,1.734,.926,.132,3.095,'#a5a49e',stucco,true,0,.127)
 for(const sign of [1,-1]){
   const point=z=>[10.547+sign*.464,1.184-.126*z,z]
   p.beam(point(.275),point(3.24),.036,'#a6aaa8',metal)
   for(let i=0;i<=8;i++){
     let z=.279+i*.37,top=point(z)
     p.beam([top[0],top[1]-.79,z],top,.022,'#a7aead',metal,false,false)
   }
 }
 for(let j=-4;j<=4;j++)p.cyl(2.38+j*1.41,2.754,1.399,.094,.049,'#f9e8ca',bulbs,false)
 cooler(p.at(0,1.234),11.845,.734)
 for(let i=0;i<2;i++){
  const x=13.47+i*2.434
  p.box(x,1.463,1.081,2.354,1.271,.135,'#9f783c',metal)
  p.box(x,1.472,1.167,2.16,1.064,.068,'#e4e2ca',stucco,false)
  p.box(x,1.901,1.213,2.015,.118,.054,'#6c9ebc',stucco,false)
  for(let j=0;j<6;j++)p.box(x,1.777-j*.125,1.217,1.86,.021,.026,'#8d998c',metal,false)
  for(let k of [-1,1])p.cyl(x+k*1.024,.462,1.087,.051,.969,'#a4aba7')
  p.block(x,1.092,2.278,.15,0,2)
 }
 lamps.push([...position(p,2,2.76,1.6)])
}
function position(p,x,y,z){const [X,Z]=p.f(x,z);return [X,p.y+y,Z]}
export function pipes(p,t,w,d){
 for(let k of [-1,1]){
   const x=k*(w*.5-.795),q=p.at(x,-d*.5-.38)
   q.cyl(0,t*.5,0,.076,t,'#b0afa2',metal,false)
   for(let i=1;i<t;i+=3.86)q.cyl(0,i,0,.101,.074,'#989b9c',metal,false)
   q.beam([0,.47,0],[0,.122,-.35],.073,'#a2a69d',metal,false,false)
   q.beam([0,t-.071,0],[0,t,.45],.073,'#a1a49f',metal,false,false)
 }
}

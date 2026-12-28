import {hedgerow} from './roadside.js'
import {random} from './site.js'
import {glass,metal,stucco,lit,bulbs,paint,mat} from './geometry.js'
import {daysToExam} from './countdown.js'
import {doors} from './facade.js'
import {gallery} from './academic.js'

const cream='#e7d6c4',ivory='#f5f3ec',concrete='#dbd6cd',line='#aca79e'
const sash='#c7d2cf',stone='#d8c7b7'
const rand=random(1427)

// Building return visible above the stairs. Width is distributed across seven
// large openings, with a continuous stair light at either end (August photo 03).
function framedLight(p,w,h,x,z,side=false){
 const q=p.at(x,z)
 q.box(0,h*.486,-.046,w+.28,h*.974,.32,cream)
 q.box(0,h*.483,.142,w,h*.946,.136,side?'#507a85':'#314c63',glass)
 for(let k=-1;k<=1;k++)q.box(k*w*.49,h*.483,.221,.055,h*.95,.05,'#9aa6a5',metal,false)
 const n=Math.round(h/1.06)
 for(let k=0;k<n;k++)q.box(0,(k+.48)*h*.946/n+.14,.226,w,.049,.066,'#929da5',metal,false)
}
function truss(q,w,t,depth,n,height,light=false){
 const roofY=t+height
 for(let i=0;i<=n;i++){
   let x=w*(i/n-.5)
   if(i%3===0||i===n)q.box(x,t+height*.5,-.097,.506,height,.641,cream)
   if(i===0||i===n)q.box(x,t+height*.5,-depth+.29,.456,height,.572,cream)
   q.box(x,roofY,-depth*.5,.367,.32,depth+.83,ivory)
   if(i<n){
    for(let k=1;k<3;k++)q.box(x+k*w/(n*3),roofY-.101,-depth*.5,.173,.185,depth+.297,ivory,stucco,false)
   }
 }
 q.box(0,roofY-.082,.124,w+.632,.522,.46,cream)
 q.box(0,roofY-.093,-depth,w+.618,.534,.446,cream)
 if(light)q.box(0,t+.83,-.04,w+.81,.253,.42,concrete)
}
// Recessed corridors and stepped roof frames. One long return has a pair of
// stair shafts, the two facing the quadrangle have a projecting central shaft.
export function housing(q,w,n,h,d,kind){
 const t=n*h,stand=kind==='terrace',short=kind==='inner'
 const border=stand?2.81:1.18,span=w-2*border
 const count=stand?7:short?6:8
 gallery(q,span,count*2,n,h,d,'north',2)
 for(const side of [-1,1]){
   const x=(w-border)*.5*side
   q.box(x,t*.5,-d*.5,border+.18,t+.43,d+.515,cream)
   if(stand||short&&side<0){
     const top=t+(stand?3.863:2.617)
     q.box(x,top*.5,-d*.516,border+.32,top,d+.926,cream)
     framedLight(q,border*.838,t+1.64,x,.477)
     q.box(x,top+.1,-d*.436,border+.488,.24,d+1.206,ivory)
     for(let i=1;i<=n;i++)q.box(x,i*h,.452,border+.33,.043,.067,line,metal,false)
   }
 }
 if(stand){
   truss(q,span,t,7.92,count*3,3.019,true)
   for(let i=0;i<=count;i++){
     const x=span*(i/count-.5)
     q.box(x,t*.5+1.495,.224,.548,t+3.133,.65,stone)
   }
   for(let k=-2;k<=2;k++){
     const z=-1.855-k*.702
     q.box(0,t-.42,z,w,.072,.046,'#aab4ba',metal,false)
   }
   // 4800245 names the wing shown in photograph 03 of the 2026 panorama set.
   ;['文','华','楼'].forEach((v,i)=>q.sign(v,(i-1)*span/7,4*h+.525,.24,1.201,1.113,'#b99658'))
 }else if(!short){
   const x=w*.239
   truss(q.at(x-3.6,0),w*.579,t,8.764,14,3.07,true)
   const shaft=q.at(x,.312)
   shaft.box(0,t*.5+.66,-.596,3.829,t+1.41,2.067,cream)
   for(const s of [-1,1])shaft.box(s*1.72,t+2.79,-.527,.38,3.23,1.76,cream)
   shaft.box(0,t+4.162,-.527,3.85,.463,1.79,cream)
   shaft.box(0,t+2.39,-.527,3.85,.376,1.79,cream)
   framedLight(shaft,2.072,t-.47,0,.421,true)
   shaft.block(0,.19,3.72,.78,0,t)
 }
}

// A narrow ribbon of multi-light windows wraps two sides of the senior court.
// Opaque piers and shallow covers separate banks of classroom windows.
export function classrooms(q,w,n,h,kind){
 const t=n*h,west=kind==='long',left=west?5.16:1.56,right=west?1.26:2.18
 const start=-w*.5+left,span=w-left-right,groups=west?5:4,step=span/groups
 q.box(0,t+.336,.129,w+.591,1.305,.562,cream)
 q.box(0,t+1.026,.091,w+.774,.134,.77,ivory)
 q.box(0,t-.261,.176,w+.472,.17,.611,'#baaea2')
 for(let j=0;j<n;j++){
   const p=q.at(0,0,0,j*h)
   let shade=j===0?'#afa9a0':j>2?'#eadaca':'#ecdfd1'
   p.box(0,.376,.085,w,.88,.24,shade)
   p.box(0,h-.245,.082,w,.51,.226,cream)
   for(let i=0;i<groups;i++){
     const x=start+(i+.5)*step
     if(!j&&(i===0||i===groups-1)){
       p.box(x,1.56,.216,step-.89,3.14,.296,'#20465d',glass,false)
       doors(p,x,step-.81,.396,3.1)
       p.box(x,3.37,.881,step+.015,.342,2.317,cream)
       p.box(x,3.485,.891,step+.127,.12,2.383,'#b6c3c6')
       for(let d=-1;d<2;d++)p.box(x+d*2.607,3.178,1.17,.948,.058,.126,'#eee9d7',bulbs,false)
     }else{
       const width=step-.602,top=h-.552,low=.927,middle=.5*(top+low),height=top-low
       const lights=12
       p.box(x,middle,.123,width+.232,height+.245,.29,'#c4c1b8')
       for(let f=0;f<4;f++){
        const u=x+width*(f/4-.375)
        p.box(u,middle,.284,width/4-.042,height,.119,rand()>.5?'#648291':'#365970',rand()>.53?glass:lit,false)
        if(rand()>.64)p.box(u,middle-.226,.345,width/4-.12,height*.655,.045,rand()>.53?'#a4b6ba':'#879ca5',metal,false)
       }
       for(let k=0;k<=lights;k++){
         let wide=k%3===0
         p.box(x+width*(k/lights-.5),middle,.385,wide?.112:.052,height+.049,wide?.141:.061,wide?ivory:sash,metal,false)
       }
       for(let y of [top,top-.693,low])p.box(x,y,.397,width+.073,.069,.084,sash,metal,false)
       p.box(x,low-.076,.296,width+.258,.133,.457,ivory,stucco,false)
     }
   }
 }
 for(let i=0;i<=groups;i++){
   let x=start+i*step
   q.box(x,t*.5,.397,.48,t+.378,.649,cream)
   for(let j=1;j<n;j++)q.box(x,j*h,.729,.479,.038,.052,line,metal,false)
 }
 // Two long textile bands in the August photo. Only the legible headings
 // are typeset. No fictional ceremony date, examination score or student name.
 const bw=west?3*step:3.56*step,bx=west?start+2.5*step:start+2*step
 for(let k of [3,4]){
   const y=(west?k:k-1)*h+.176
   q.box(bx,y,.803,bw,1.364,.102,'#c94023',stucco,false)
   q.box(bx,y+.673,.859,bw+.079,.045,.075,'#e69c4c',metal,false)
   q.box(bx,y-.672,.859,bw+.079,.045,.075,'#cb812a',metal,false)
   if(west){
    q.sign(k===4?'自强不息':'厚德载物',bx,y,.87,bw*.567,1.187,'#ffdb78')
   }else{
     q.sign(k===4?'勤奋':'进取',bx,y,.87,4.09,1.176,'#ffdb78')
   }
 }
 if(west){
   const sx=-w*.5+2.77
   truss(q.at(-8.75,.293),w*.615,t,9.73,16,4.258)
   q.box(sx,t*.5+1.91,.292,4.793,t+4.01,1.017,stone)
   framedLight(q,2.432,t-1.12,sx,.835,true)
   for(const s of [-1,1])q.box(sx+s*2.183,t+4.821,.24,.431,2.425,1.134,cream)
   q.box(sx,t+5.864,.24,4.867,.462,1.151,cream)
   q.box(sx,t+3.974,.24,4.89,.417,1.167,cream)
   q.block(sx,.51,4.91,.921,0,t)
 }else{
   const sx=w/2-1.97
   q.box(sx,t*.51,.41,4.36,t+1.4,1.26,stone)
   framedLight(q,1.91,t-.87,sx,.969,true)
   q.block(sx,.5,4.36,1.29,0,t)
 }
}

// Court-facing axis on the opposite side of the senior dormitory. The aerial
// photograph shows six isolated openings and an off-white service hood.
export function smallWindows(q,depth,n,h){
 const x=-depth*.378
 for(let j=0;j<n;j++){
   const y=(j+.531)*h
   q.box(x,y,.094,2.064,1.857,.249,ivory)
   q.box(x,y,.231,1.954,1.645,.086,j===2||j===5?'#4b674a':'#465156',j===3?lit:glass,false)
   q.box(x,y+.342,.306,1.976,.062,.076,sash,metal,false)
   q.box(x-.13,y,.299,.064,1.654,.072,sash,metal,false)
   q.box(x,y-.902,.29,2.174,.137,.45,concrete)
 }
 q.box(2.049,2.241,2.153,6.367,4.732,4.425,'#f0eee8')
 q.block(2.048,2.205,6.417,4.49,-.5,4.75,'building')
 q.box(2.05,4.633,2.194,6.664,.274,4.772,concrete)
 q.box(2.05,4.806,2.209,6.712,.102,4.799,ivory)
 q.box(2.201,2.03,4.381,3.74,3.898,.118,'#a7aaa5')
 for(let x=.463;x<4.05;x+=.248)q.box(x,2.048,4.461,.032,3.878,.044,concrete,metal,false)
 for(let x of [-1.034,5.12])q.box(x,2.103,4.45,.169,4.576,.263,ivory)
 examBanner(q.at(2.107,4.654))
}
function examBanner(q){
 // The red banner spans the louvred return beside the court entrance.
 q.box(0,2.746,0,5.782,1.824,.137,'#862329',metal)
 for(let x of [-2.803,2.803])for(let y of [2.08,3.365])q.box(x,y,-.165,.091,.124,.356,'#656864',metal)
 const fill=(g,w,h)=>{
  const c=g.createLinearGradient(0,0,0,h)
  c.addColorStop(0,'#be1920');c.addColorStop(.71,'#b60d16');c.addColorStop(1,'#9b151b')
  g.fillStyle=c;g.fillRect(0,0,w,h)
  g.strokeStyle='#e8bd6b';g.lineWidth=4;g.strokeRect(17,17,w-34,h-34)
  g.textAlign='center';g.textBaseline='middle'
  g.font='bold 128px "Microsoft YaHei","PingFang SC",sans-serif'
  g.fillStyle='#fff0b9';g.fillText('离 高 考 还 有',w*.5,113)
  const label=String(daysToExam())
  g.font='900 291px Arial,sans-serif';g.fillStyle='#fff6dd'
  g.fillText(label,w*.478,332)
  g.font='bold 132px "Microsoft YaHei",sans-serif'
  g.fillText('天',w*.478+label.length*82+117,354)
 }
 const map=paint(1536,488,fill)
 let prev=daysToExam()
 const o=q.plane(0,2.746,.074,5.728,1.785,mat(0xffffff,{map,emissive:0x431616,emissiveMap:map,roughness:.81}))
 o.name='离高考还有XXX天'
 o.onBeforeRender=()=>{
   const next=daysToExam()
   if(next===prev)return
   prev=next;fill(map.image.getContext('2d'),1536,488);map.needsUpdate=true
 }
}
export function courtWindows(q,w,n,h){
 const a=w/12
 for(let j=0;j<n;j++){
   for(let i=0;i<12;i++){
     const x=(i+.5)*a-w*.5,y=(j+.551)*h
     const view=i===3||i===9
     const width=view?1.803:a-.564
     if(view&&!j){
       q.box(x,1.53,.09,2.227,3.079,.201,'#274053',glass,false)
       doors(q,x,2.166,.205,3.034)
       continue
     }
     q.box(x,y,.127,width+.188,2.22,.292,concrete)
     q.box(x,y,.287,width,2.079,.09,rand()>.6?'#425458':'#3f5051',rand()>.49?glass:lit,false)
     q.box(x,y+.392,.371,width,.072,.087,sash,metal,false)
     q.box(x,y-1.132,.156,width+.284,.176,.561,ivory)
     const panes=view?2:4
     for(let k=1;k<panes;k++)q.box(x+width*(k/panes-.5),y,.368,.064,2.1,.07,sash,metal,false)
   }
   q.box(0,h*(j+1)-.065,.131,w+.149,.157,.459,concrete,stucco,false)
 }
 for(let k=0;k<13;k++){
  const x=k*a-w*.5
  q.box(x,n*h*.507,.22,.264,n*h+.861,.493,ivory)
  if(k===3||k===4||k===10){
    q.box(x,n*h*.5,.402,.51,n*h+3.26,.847,cream)
    q.box(x,n*h+1.689,-1.266,.64,.216,4.45,cream)
  }
 }
}
// The autumn photograph resolves the small slits, plant bed, blue doors,
// external cooling units and two separated banks of glazing.
export function refectoryDetails(q){
 q.box(-9.722,1.616,.227,2.501,3.17,.307,'#40719a',metal)
 q.box(-9.722,1.526,.411,.059,3.086,.053,'#a8becd',metal,false)
 for(let x of [-14.28,-11.72])for(let y=2.41;y<12.9;y+=1.83)q.box(x,y,.335,1.177,.059,.095,line,metal,false)
 q.box(.985,1.366,.362,15.984,1.046,.642,'#d6cdc1')
 q.box(.985,1.921,.377,16.032,.107,.713,'#a29989')
 for(let x=-6.18;x<8.73;x+=1.836)q.box(x,1.348,.733,1.609,.871,.086,'#c1b6a2')
 for(let x=9.812;x<=17;x+=1.501)q.box(x,6.384,.42,.093,10.453,.127,'#828889',metal,false)
 for(let i=1;i<=3;i++)q.box(13.491,i*2.791+1.093,.42,8.209,.141,.161,'#969895',metal,false)
 for(let k=0;k<9;k++)q.box(8.96+.667*k,3.44,1.19,.065,.146,2.41,'#79a4c1',metal,false)
 doors(q,11.742,4.158,.509,3.39)
 for(let k=0;k<8;k++){
   let x=-7+2.45*k
   q.box(x,13.693,-.206,1.63,.129,1.553,'#9a958f',metal,false)
   q.cyl(x,14.182,-.45,.304,.063,'#606361',metal,false)
 }
 for(let z of [1.55,2.588]){
   let x=-15.266,lower=z>2
   q.box(x,.21,z,8.208,.429,1.036,'#675e58')
   q.box(x,.436,z,8.259,.087,1.116,'#8e8276')
   hedgerow(q.at(x,z,0,.432),8.02,1.014,lower?.638:1.029,lower?['#602b36','#742d38','#532431']:['#365e24','#5f782f','#58742a'])
   q.block(x,z,8.237,1.041,-.16,lower?1:1.45)
 }
 const returnWall=q.at(-18.909,-2.49,-Math.PI/2)
 returnWall.box(0,.228,.036,8.364,.456,1.131,'#6f675d')
 hedgerow(returnWall.at(0,.036,0,.423),8.39,1.113,.973,['#572c37','#743540','#425626'])
 const frame=q.at(1.18,1.112)
 for(let s of [-1,1])frame.box(s*6.05,1.088,0,.075,2.294,.079,'#796946',metal,false)
 frame.box(0,1.471,0,12.45,1.48,.182,'#827453',metal,false)
 frame.box(0,2.239,.065,12.653,.141,.397,'#9f8961',metal,false)
 for(let i=-3;i<=3;i++)frame.box(i*1.761,1.48,.103,1.586,1.183,.047,i%2?'#e4deb1':'#d6dcdd',stucco,false)
 frame.block(0,0,12.56,.186,0,2.34)
}

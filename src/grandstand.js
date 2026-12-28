import * as T from 'three'
import {pen,paint,metal,glass,stucco,bulbs} from './geometry.js'
import {PI,TAU,platform,clamp} from './site.js'
import {apronFlights,linkSteps,balustrade,flight,landing} from './stairs.js'
import {ring} from './paint-field.js'

const white='#f0efe9',wall='#f1e9d6',stone='#d5d0c5',steel='#a6aeae',dark='#30373c'
const green='#148356',blue='#1991d9',red='#e22029',yellow='#ffb60e'
// 25 August, photos 04 and 05. Four *wider* blocks to the left, three
// smaller ones on the right. The two photographs are solved in qa/stadium_fit.py.
export const aisles=[-61.65,-48.83,-36.01,-23.19,-10.37,10.37,21.12,31.8,42.48]
const runs=[green,blue,red,yellow,null,yellow,red,blue].flatMap((c,i)=>c?[[aisles[i],aisles[i+1],c]]:[])
const rows=9,step=.54,tread=1.242,offset=3.223,deck=3.24,left=aisles[0]-.635,right=aisles.at(-1)+.635
const middle=(right+left)*.5,width=right-left
// The lower front wall has a projecting terrace. 4994477 images 20 & 21:
// two end doors and five blue-framed three-panel windows between them.
function opening(p,x,door=false){
 const w=door?1.24:1.816,h=door?2.34:1.082,y=door?1.17:1.798
 p.box(x,y,.045,w+.119,h+.125,.14,door?'#cdc5ad':'#546977')
 p.box(x,y,.127,w,h,.098,door?'#e3dfca':'#174568',door?stucco:glass,false)
 if(door){
  p.box(x+.418,1,.195,.063,.285,.086,steel,metal,false)
  p.box(x+.352,1.08,.26,.175,.046,.063,steel,metal,false)
 }else{
  for(let j=0;j<=3;j++)p.box(x+(j/3-.5)*w,y,.184,.042,h+.07,.063,dark,metal,false)
  for(let s of [-1,1])p.box(x,y+h*.5*s,.173,w,.06,.096,dark,metal,false)
  p.box(x,y-.22,.188,w,.047,.066,dark,metal,false)
  p.box(x,y-h*.5-.053,.158,w+.171,.071,.381,stone)
 }
}
function tiers(p){
 p.box(middle,1.481,-7.866,width,3.261,15.698,wall)
 p.block(middle,-7.866,width,15.698,-4,2.993)
 p.box(middle,3.132,-7.852,width+.021,.216,15.85,white)
 p.box(middle,5.35,-15.672,width,10.725,.58,wall)
 p.box(middle,10.762,-15.672,width+.173,.152,.713,white)
 p.block(middle,-15.672,width,.677,2,15)
 for(const [l,r,c] of runs){
  const m=(l+r)/2,s=r-l-1.26
  for(let i=0;i<rows;i++){
   const y=deck+step*(i+1),z=-offset-(i+.5)*tread
   p.box(m,y-(y-3.18)*.5,z,s,y-3.18,tread,c)
   p.box(m,y-.079,z+tread*.5,s-.038,.119,.042,c,metal,false)
   // Concrete seating surface with pale nosing and alternating drain slots.
   p.box(m,y-.012,z+tread*.5-.022,s-.03,.03,.056,'#e3e1d3',stucco,false)
   for(let k=1;k<=3;k++)p.box(m+(k/4-.5)*s,y+.004,z,.022,.009,tread-.026,'#979e96',stucco,false)
  }
  p.box(m,4.088,-14.886,s,8.19,.989,stone)
 }
 for(let s of [-1,1]){
   p.box(9.044*s,3.176,-9.19,1.388,.128,12.35,stone)
   balustrade(p.at(9.668*s,-9.177,PI/2,deck),12.206)
 }
 for(let x of aisles){
   for(let i=0;i<rows*2;i++){
    const y=deck+step*.5*(i+1),z=-offset-(i+.5)*tread*.5
    p.box(x,(y+3.205)*.5,z,1.26,y-3.205,tread*.5,'#b0b0ab')
    p.box(x,y-.022,z+tread*.25-.037,1.248,.049,.086,'#e5e1d5',stucco,false)
   }
   p.box(x,4.055,-14.886,1.26,8.1,.989,'#babcb8')
 }
 platform(p.f,middle,-7.722,width,15.444,(u,v)=>{
  const x=u+middle,d=7.722-v
  if(Math.abs(x)<8.154&&d>.825)return deck+.27*Math.min(3,Math.ceil((d-.825)/.55))
  if(Math.abs(x)<8.364)return d>2.465?4.05:deck
  if(Math.abs(x)<9.739)return deck
  let a=aisles.some(k=>Math.abs(k-x)<.633)?2:1
  return deck+step/a*clamp(Math.ceil((d-offset)*a/tread),0,rows*a)
 },'stand')
 for(const s of [-1,1]){
  if(s===1){
   const q=p.at(right+1.427,1.849)
   flight(q,2.854,deck,18,4.086,[s])
   landing(q.at(0,-9.704,0,deck),2.854,11.237,-.12,white)
   balustrade(q.at(s*1.382,-9.704,PI/2,deck),11.165)
  }else{
   // The short flight to the left of the five windows feeds both
   // the lower gallery and the switchback to the rooftop courts.
   const w=left+66.96
   landing(p.at(left-w*.5,-1.39,0,deck),w,2.78,-.12,white)
   balustrade(p.at(left-w*.5,-.019,0,deck),w)
  }
  const a=s===-1?left:right
  for(const h of [.105,.46,1.04])p.beam([a,deck+h,-offset],[a,deck+h+4.86,-14.4],.029,steel,metal,false,false)
  for(let i=0;i<=9;i++)p.cyl(a,deck+.548+i*.54,-offset-i*tread,.032,1.08,steel,metal,false)
  p.block(a,-8.85,.12,11.29,3.23,9.5)
 }
 for(let x of [-64.42,-58.64,-55.77,-50.78,-47.92])opening(p,x)
 for(let x of [-44.814,-25.5,22.3,42.3])opening(p,x,true)
 for(let [a,b] of [[left,-38.19],[-35.78,-12.09],[12.09,29.62],[32.04,right]]){
  balustrade(p.at((a+b)*.5,-.019,0,deck),b-a,1.02)
 }
 apronFlights();linkSteps()
}
function canopy(p){
 // Diffuse reflections on the cabinets of the inactive LED display.
 // Avoid a painted black rectangle or a permanent event-specific sign.
 const cabinets=new T.MeshStandardMaterial({
  roughness:.688,metalness:.038,
  map:paint(1024,640,(g,w,h)=>{
   const sky=g.createLinearGradient(0,0,0,h)
   sky.addColorStop(0,'#566271');sky.addColorStop(.51,'#47515a');sky.addColorStop(1,'#43474b')
   g.fillStyle=sky;g.fillRect(0,0,w,h)
   for(let j=0;j<10;j++)for(let i=0;i<16;i++){
    g.fillStyle=(i*7+j*3+i*j)%7===0?'#0c101618':'#a3b6c007'
    g.fillRect(i*64,j*64,63,63)
    g.strokeStyle='#1926339e';g.lineWidth=1.5;g.strokeRect(i*64,j*64,64,64)
   }
   g.fillStyle='#08132154'
   for(let y=1;y<h;y+=4)g.fillRect(0,y,w,1)
  })
 })
 // Dais, pair of side stairs, panelised soffit, strip display and sound boxes.
 p.box(0,3.064,1.019,22.43,.347,2.183,white)
 p.block(0,.85,22.43,1.831,2.5,3.116)
 platform(p.f,0,1.02,22.42,2.178,deck,'landing')
 for(let i=-2;i<=2;i++)opening(p,2.951*i)
 for(let s of [-1,1]){
   opening(p,8.641*s,true)
   let u=s*10.57
   p.box(u,2.562,.311,1.59,.618,.522,dark,metal)
   p.beam([u,2.2,.242],[u,2.837,1.935],.058,white,metal,true)
   p.box(u,2.515,1.057,.109,.689,1.88,'#849092',metal,false,0,-.287)
   p.box(s*8.371,6.09,-12.84,.304,6.18,4.91,wall)
   for(let k=0;k<7;k++){
     const y=4.05+(k+1)*.421
     p.box(s*5.488,(y+3.826)*.5,-9.14-.896*k,5.55,y-3.826,.898,'#a32629')
     p.box(s*5.518,y-.023,-8.7-.896*k,5.361,.042,.058,'#e06947',metal,false)
   }
   for(let j=0;j<3;j++){
    p.box(7.083*s,4.607+.774*j,-7.95,.707,.749,.73,'#282b2d')
    p.ball(7.083*s,4.607+.774*j,-7.574,.477,.477,.068,'#171e22')
   }
 }
 for(let j=0;j<3;j++)p.box(0,deck+.135+j*.27,-1.1-j*.55,16.29,.27,.55,stone)
 p.box(0,3.645,-8.676,16.73,.811,12.4,'#9b2a28')
 p.box(0,4.522,-2.541,16.65,.961,.213,'#a62520')
 p.box(0,4.98,-2.541,16.679,.083,.246,'#b73732')
 p.block(0,-2.541,16.7,.222,4.05,5.11)
 // Masonry and steel support behind the temporary stage frontage.
 p.box(0,4.781,-8.381,9.326,1.526,.726,'#8f2d29')
 p.box(0,5.473,-8.385,9.42,.127,.926,'#332c29',metal)
 p.block(0,-8.381,9.326,.726,4.05,5.541)
 // Keep the display off outside events. A temporary ceremony slogan is not a fixture.
 p.box(0,8.426,-8.352,9.33,5.786,.786,'#2e2c2a')
 p.box(0,8.43,-7.923,9.148,5.57,.118,'#ffffff',cabinets,false)
 p.block(0,-8.363,10.24,1.078,4.92,13.594)
 for(let s of [-1,1]){
   p.box(0,8.43+s*2.792,-7.862,9.191,.046,.034,'#6c6b65',metal,false)
   p.box(s*4.591,8.43,-7.862,.044,5.606,.037,'#545852',metal,false)
 }
 for(let x of [-8.17,8.17])for(let z of [-2.72,-12.52]){
   p.box(x,8.187,z,.697,9.378,.697,'#ddc9a2')
   for(let k=0;k<=6;k++)p.box(x,4.876+k*1.104,z,.714,.025,.71,'#a3927c',metal,false)
   p.block(x,z,.75,.75,3.2,13)
 }
 p.box(0,13.311,-7.24,22.37,.831,18.51,'#f3e4bc')
 p.box(0,13.731,-7.24,22.44,.107,18.53,white)
 p.box(0,12.319,1.482,18.94,1.043,.441,'#3b4043',metal)
 p.box(0,12.32,1.711,18.794,.941,.046,'#faf9fb',cabinets,false)
 for(let x=-11;x<=11;x++)p.box(x,12.892,-7.243,.018,.02,18.421,'#a5947a',metal,false)
 for(let z=-16;z<=2;z+=1.5)p.box(0,12.892,z,22.24,.021,.02,'#ac9d87',metal,false)
 for(let x=-10;x<=10;x+=2)p.box(x,13.311,2.027,.025,.83,.046,'#c6b798',metal,false)
 for(let x of [-7,-4,0,4,7])for(let z of [-13,-8,-3])
    p.cyl(x,12.866,z,.103,.046,'#f9f0d4',bulbs,false)
 const rail=p.at(0,2.071,0,deck)
 for(let i=-9;i<=9;i++)rail.cyl(i*1.231,.524,0,.034,1.076,steel,metal,false)
 for(let h of [.186,1.047])rail.box(0,h,0,22.34,.046,.052,steel,metal,false)
 rail.block(0,0,22.341,.08,-.17,1.05)
}
function legend(p){
 p.sign('发展体育运动',-26.96,9.548,-15.332,22.87,1.755,'#ab1817')
 p.sign('增强人民体质',25.67,9.548,-15.332,21.61,1.755,'#ab1817')
 p.plane(-48.11,9.483,-15.336,4.74,2.06,new T.MeshBasicMaterial({transparent:true,map:paint(512,224,g=>{
   ;['#167ab1','#131417','#d61b22','#edab21','#168546'].forEach((c,i)=>ring(g,i<3?99+i*157:177+(i-3)*157,i<3?76:146,65,0,TAU,10,c))
 })}))
 // Open lattice behind the first two painted sections.
 const q=p.at(-30.97,-16.221)
 for(let i=-3;i<=3;i++){
   q.box(i*2.51,11.13,-.126,.218,5.17,.301,white)
   q.box(i*2.51,13.76,-1.327,.315,.281,2.88,white)
 }
 for(let y of [10.26,11.759,13.645])q.box(0,y,-.103,15.516,.213,.359,white)
 q.box(0,13.904,-2.72,15.741,.256,.288,white)
 for(let i of [-1,1])q.beam([-11.74,10.581,-1.233+i*1.2],[-7.44,13.79,-1.233+i*1.2],.18,white,stucco,true)
}
export function grandstand(){
 const p=pen.at(0,-51.5)
 tiers(p);canopy(p);legend(p)
}

import * as T from 'three'
import {PI,H} from './site.js'
import {pen,paint,mat,metal,glass,stucco,bulbs,mesh,uniforms} from './geometry.js'
import {cooler,doors} from './facade.js'
const white='#efeee5',frame='#36454b',steel='#adb4af',cream='#eae4d7',silver='#ced2ce'

// Long-lens frames of the goal line show several portable training goals.
export function practiceGoals(){
 for(const side of [-1,1]){
  for(const z of (side>0?[-31.6,-27.9,-19,-12.98,-7.31,7.5,13.2,18.2,22.74,26.29,31.53]:[-31,-27.94,30])){
   const q=pen.at(side*(52.73+Math.sin(z)*.208),z,side*PI/2+.045*Math.cos(z))
   const big=Math.abs(z)<25||z===30
   const w=big?4.5:2.75,h=big?1.94:1.48,d=big?1.41:1.11
   for(let k of [-1,1]){
    const x=k*w/2
    q.beam([x,.046,0],[x,h,0],.046,white)
    q.beam([x,.04,-d],[x,.04,0],.04,white)
    q.beam([x,.04,-d],[x,h,-.305],.037,white)
    q.beam([x,h,-.305],[x,h,0],.037,white)
    q.block(x,-d*.5,.096,d,.01,h)
   }
   q.box(0,h,0,w,.075,.071,white,metal)
   q.box(0,.044,-d,w,.074,.071,white,metal)
   q.block(0,-d,w,.085,.01,h)
  }
 }
 // Equipment on the two different end aprons. Positions of movable items
 // are presets for the late August aerial, not permanent site fixtures.
 for(let j=0;j<6;j++){
   const f=pen.at(-58.14,-20.34+1.594*j,-.07)
   f.box(0,.44,0,1.38,.62,1.22,'#1d8269',metal)
   f.box(0,.787,0,1.372,.082,1.234,'#3b9777')
   for(const k of [-1,1])f.box(.25,.221,k*.51,1.66,.09,.108,steel,metal,false)
   for(const k of [-1,1])f.ball(-.5,.172,k*.58,.27,.26,.26,'#36403d',metal,false)
   f.block(0,0,1.47,1.19,.02,.91)
 }
 const pad=pen.at(64.68,0,PI/2)
 pad.box(0,.371,0,6.5,.74,3.67,'#1f83d3')
 pad.box(0,.739,0,6.56,.148,3.74,'#4ca0d9')
 for(let v of [-1.63,1.63])pad.box(0,.66,v,6.64,.081,.15,'#3883be',metal,false)
 for(let x of [-2.14,0,2.14])pad.box(x,.818,0,.024,.017,3.69,'#387bb3')
 pad.block(0,0,6.67,3.78,.01,.83)
 for(const z of [-19,18]){
  for(const sign of [-1,1])pen.box(60.593,.021,z+3.07*sign,3.6,.047,.071,'#d9d9c1',metal,false)
 }
}

let flagMap
export function banner(f,px,pz,h,place){
 const count=34,rows=16,w=2.4,l=1.6
 const map=flagMap??=paint(720,480,(g,width,height)=>{
   g.fillStyle='#dc171e';g.fillRect(0,0,width,height);g.scale(width/30,height/20)
   g.fillStyle='#ffdd02'
   function star(x,y,r,a){
    g.beginPath()
    for(let i=0;i<10;i++){
     const b=a+i*Math.PI/5,k=i%2===0?r:r*.381966
     g.lineTo(x+Math.cos(b)*k,y+Math.sin(b)*k)
    }
    g.closePath();g.fill()
   }
   star(5,5,3,-PI/2)
   for(let [x,y] of [[10,2],[12,4],[12,7],[10,9]])star(x,y,1,Math.atan2(5-y,5-x))
 })
 const cloth=mat('#ffffff',{map,side:T.DoubleSide,roughness:.95})
 const g=new T.PlaneGeometry(w,l,count,rows),a=g.attributes.position
 for(let i=0;i<a.count;i++){
  const s=i%(count+1)/count,t=Math.floor(i/(count+1))/rows
  a.setXYZ(i,w*s*.949,-l*t-.19*s*s+.055*Math.sin(8*s)*s,(Math.sin(9.4*s+1.77*t)*.193+Math.sin(22.4*s-t)*.044)*s)
 }
 g.computeVertexNormals()
 cloth.onBeforeCompile=p=>{
  p.uniforms.clock=uniforms.clock
  p.vertexShader='uniform float clock;\n'+p.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   transformed.z+=uv.x*(sin(uv.x*9.5-3.4*clock+uv.y*2.05)*.113+sin(uv.x*19.4-5.1*clock+uv.y*4.1)*.058);
   transformed.y+=uv.x*.041*sin(13.8*uv.x-2.4*clock);
  `)
 }
 const flag=mesh(g,cloth,false)
 const [x,z]=f.f(px,pz);flag.position.set(x,h,z)
 flag.rotation.y=-f.f.a-.12;flag.name=(place||(f.y===H?'高三部':'体育中心'))+' · 旗面'
}
function glassUnit(q,x,y,w,h,door=false,panes=8){
 q.box(x,y,.059,w+.128,h+.13,.143,'#57616a',metal,false)
 q.box(x,y,.148,w,h,.074,door?'#213341':'#203847',glass,false)
 for(let k=0;k<=panes;k++){
  const u=x+(k/panes-.5)*w
  q.box(u,y,.193,k%2===0?.055:.042,h+.048,.061,frame,metal,false)
 }
 for(let v of [-.501,.501,.166])q.box(x,y+h*v,.206,w+.07,.052,.061,frame,metal,false)
 if(!door){
  q.box(x,y-h*.502-.028,.18,w+.147,.059,.26,'#ceccc4',stucco,false)
  for(let k=0;k<panes;k++){
   const u=x+(k/panes-.5+.5/panes)*w
   if(k%3!==0)q.box(u,y-h*.239,.213,w/panes,.037,.064,frame,metal,false)
   if(k%3===1){
    q.box(u,y-h*.035,.243,w/panes-.107,h*.316,.048,'#31495b',glass,false,0,-.14)
    q.box(u,y-h*.19,.321,w/panes-.057,.04,.06,frame,metal,false)
   }
  }
 }else{
  for(let u of [-.25,0,.25])doors(q,x+u*w,w*.247,.237,h*.67)
 }
}
function flatRoof(q,x,w,y,z,d){
 q.box(x,y,z,w,.253,d,cream)
 q.box(x,y+.135,z+d*.5,w+.063,.082,.162,silver,metal,false)
 q.box(x,y-.147,z+d*.5-.044,w-.113,.097,.075,'#9da4a3')
 for(let s of [-1,1]){
   q.box(x+w*.485*s,y-.191,z-.082,.113,.172,d-.027,steel,metal)
   q.box(x+w*.41*s,y-.143,z+.25,.7,.061,.332,white,bulbs,false)
 }
}
export function sportsFront(f,W){
 // Photo 02 (25 Aug), and the Sept 1 opening ceremony close-up 4992945.
 // Eight large, three narrow, and the final reveal partly hidden by the stairs.
 // Frontage fit uses both straight white lane marks and vertical pier edges.
 const scale=1.0898,grid=x=>-54+(x+54)*scale
 const centers=[-49.47,-41.51,-32.92,-24.32,-15.72,-7.12,1.48,10.08,17.68,22.57,27.94]
 for(let i=0;i<centers.length;i++){
   const x=grid(centers[i])
   const w=scale*(i>7?(i===10?2.99:3.95):i?5.47:4.31)
   const door=[1,5,7,9].includes(i)
   glassUnit(f,x,7.25,w,3.214,false,i>=8?5:8)
   glassUnit(f,x,door?2.101:2.323,w,door?4.19:3.16,door,i>=8?5:8)
 }
 for(let [l,r] of [[-54,-45.8],[-45.8,-37.22],[-37.22,-20.02],[-20.02,-2.82],[-2.82,14.38],[14.38,25.41],[25.41,30.57]]){
  l=grid(l);r=grid(r)
  const x=(l+r)*.5
  f.box(x,9.48,.14,r-l-.337,.075,.401,'#8d9494')
  f.box(x,9.91,.16,r-l-.37,.76,.357,white)
  f.box(x,9.986,.37,r-l-.54,.098,.12,'#c1c1b7')
  f.box(l,5.17,.207,.49,10.36,.459,white)
  f.box(l+.19,5.217,.46,.041,9.73,.025,'#c2c3bd',metal,false)
  if(l<-27||l>10)f.cyl(l+.37,4.81,.258,.068,9.6,'#c4cac4')
  f.box(x,9.61,.492,.32,.14,.174,frame,metal)
 }
 for(let z of [0,.22])f.box(0,10.293+z*.55,.126,W,.16,.43,white)
 for(const [center,length] of [[-46.07,16.01],[-7.12,8.39],[16.38,18.67]])flatRoof(f,grid(center),length*scale,4.74,1.005,2.094)
 // Three poles, a four-character raised sign and condensers on the canopy.
 for(let x of [-10.16,-7.12,-4.08,7.44,13.93])cooler(f.at(0,.67),grid(x),5.216)
 for(let i=0;i<4;i++){
  const x=grid(-7.12)+(i-1.5)*1.595
  for(let offset of [-.258,.258]){
   f.box(x+offset,5.54,1.794,.043,1.427,.043,'#667073',metal,false)
   f.beam([x+offset,5.94,1.76],[x+offset,4.89,.68],.023,frame,metal,false,false)
  }
  f.sign('体育中心'[i],x+.017,5.84,1.861,1.14,1.139,'#352f22')
  f.sign('体育中心'[i],x,5.862,1.897,1.133,1.138,'#d9b679')
 }
 for(let i=-1;i<=1;i++){
  const x=grid(1.51)+i*1.836,y=14.72-.78*Math.abs(i)
  f.cyl(x,y/2,1.221,.082,y,'#acb6b7',metal)
  f.ball(x,y,1.221,.229,.267,.229,'#c5c3ad',metal)
  f.cyl(x,.09,1.221,.243,.179,steel)
  f.block(x,1.221,.37,.37)
 }
 banner(f,grid(1.58),1.229,14.471)
 for(let x of [-48,-35,-18.1,7.5,22.57,35.96]){
  const mast=f.at(grid(x),-.75,0,H)
  mast.cyl(0,3.86,0,.065,7.8,'#267263')
  for(let k of [-1,1]){
   mast.box(k*.336,7.714,.02,.401,.279,.253,'#35464b',metal,true,0,.384)
   mast.box(k*.336,7.68,-.1,.373,.236,.043,'#c2cccb',bulbs,false,0,.384)
  }
  mast.block(0,0,.19,.19)
 }
 f.box(grid(-11.84),.058,.171,84.59*scale,.115,.35,'#a7aaaa')
 f.block(0,-.42,W,1,-4,H-.04)
}

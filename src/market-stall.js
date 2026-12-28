// Image 12. One continuous fabric roof takes up the entire clear gap
// between the occupied faces, not a little freestanding kiosk.
import {streetCenter,tentSpan,tentLength} from './shelter-plan.js'
import bytes from '../assets/popUpCanopy.glb'
import {PI,random} from './site.js'
import {metal,stucco,stone,glass,bulbs,greenery,mat,tune} from './geometry.js'
import {balustrade} from './stairs.js'
const r=random(3751)
const white='#e7e4d9',black='#373936',cloth='#285883',blue='#3576a1',silver='#b8b7ab'
function drinks(q){
 for(let i=0;i<4;i++){
   const t=q.at(0,0,0,.288+i*.391)
   t.box(0,0,.206,1.241,.042,.393,white,metal)
   for(let j=0;j<8;j++){
    const x=(j-3.5)*.141,shade=['#8ab5bc','#306746','#bf4d33','#dbb957'][i]
    t.cyl(x,.172,.245,.047,.273,i?shade:'#9bc1d0',metal,false)
    t.cyl(x,.316,.246,.028,.045,i%2?'#e3c468':'#366997',metal,false)
    t.cyl(x,.152,.245,.049,.087,i%2?'#dbdda6':'#e0eceb',metal,false)
   }
 }
}
function cabinet(q){
 q.box(0,1.049,-.352,1.42,2.065,.691,'#eff1eb')
 q.box(0,1.043,.034,1.379,1.71,.087,'#325061',glass)
 q.box(0,1.976,.203,1.428,.25,.445,blue)
 q.box(0,.129,.203,1.43,.249,.459,silver,metal)
 for(let s of [-1,1]){
   q.box(s*.673,1.031,.205,.064,1.758,.415,white,metal)
   q.box(s*.071,1.018,.477,.033,.525,.052,black,metal)
   q.box(s*.633,1.019,.398,.014,1.729,.041,'#d5eeef',bulbs,false)
 }
 q.box(0,1.025,.424,.042,1.664,.045,white)
 for(let j=-6;j<7;j++)q.box(j*.074,.143,.446,.018,.149,.013,black,metal,false)
 drinks(q)
 q.block(0,-.129,1.462,1.179,-.226,2.17)
}
const eave=2.874,peak=4.317
function folding(q){
 const hx=tentSpan*.5,hz=tentLength*.5
 // Use the sag and the two asymmetric edge falls from the Sculta fabric.
 // Leave clearance below the folds, including between truss vertices.
 const elevation=(x,z)=>{
   const u=x/hx,v=z/hz,t=Math.max(Math.abs(u),Math.abs(v))
   const sag=.089*Math.sin(Math.PI*t)+.057*v*Math.cos(PI*u/2)+.046*u*Math.cos(PI*v/2)
   return peak-(peak-eave)*(t+sag/.793)
 }
 // Four continuous fabric hems. Keep the bottom edge well above eye
 // level and leave a through lane between the two walls.
 for(const [s,length,other] of [[1,tentSpan,hz],[-1,tentLength,hx]]){
  for(const k of [-1,1]){
    const a=s>0?q.at(0,k*(other-.039)):q.at(k*(other-.046),0,PI/2)
    const sag=x=>eave-.085*Math.cos(PI*x/length)
    for(let i=0;i<24;i++){
     const d=length/24,x=i*d-length*.5,v=sag(x),h=sag(x+d),t=Math.atan2(h-v,d)
     a.box(x+d/2,(h+v)*.5-.192,0,d+.005,.406,.049,cloth,stucco,true,0,0,t)
     a.box(x+d/2,(h+v)*.5-.336,0,d+.005,.036,.063,'#b2cbdb',stucco,false,0,0,t)
    }
    const n=s>0?10:12
    for(let j=0;j<n;j++){
     const u=length*(j/n-.5),v=u+length/n
     a.beam([u,2.359,0],[v,2.754,0],.021,silver,metal,true)
     a.beam([v,2.359,.006],[u,2.754,.006],.021,silver,metal,true)
     a.ball((u+v)/2,2.568,.016,.079,.069,.055,black)
    }
  }
 }
 // The cloth mesh is the Sculta asset. Fit the underside truss to
 // its ridges and hips. All structural legs run along the two walls.
 const bx=hx-.723,bz=hz-.353
 for(let i=-2;i<=2;i++){
   const z=bz*i/2,h=Math.min(elevation(0,z)-.211,eave+(peak-eave)*(1-Math.abs(z/hz))-.382)
   q.box(0,2.454,z,bx*2+.127,.082,.073,silver,metal)
   const d=Math.abs(z)*hx/hz
   for(let k of [-1,1]){
     const x=bx*k
     q.box(x,1.382,z,.098,2.72,.097,silver,metal)
     q.box(x,.063,z,.337,.126,.357,'#756e63',stone)
     q.block(x,z,.245,.264,-.104,2.793,'post')
     q.box(x,2.454,z,.157,.224,.171,'#555753',metal)
     q.beam([x,2.123,z],[x-k*.927,2.461,z],.045,silver,metal,true)
     if(d<bx)q.beam([x,2.497,z],[k*d,h,z],.039,silver,metal,true)
     if(i===0)q.beam([x,2.497,0],[0,peak-.382,0],.027,'#495665',metal)
     for(let j=0;j<6;j++){
       const u=k*j*bx/6,v=k*(j+1)*bx/6
       q.beam([u,2.481,z],[v,Math.min(elevation(v,z)-.203,h),z],.015,silver,metal)
     }
     q.box(k*3.877,2.377,z,1.364,.068,.137,'#e6efec',bulbs,false)
   }
   if(d>.01)q.box(0,h,z,Math.min(2*bx,2*d),.072,.099,silver,metal)
 }
 for(const k of [-1,1]){
   q.box(k*bx,2.596,0,.076,.092,tentLength,silver,metal)
   for(const s of [-1,1])q.beam([0,peak-.382,0],[k*bx,eave-.351,s*bz],.032,trimTone,metal)
 }
 q.box(0,2.591,hz+.011,2.452,.417,.051,cloth,stucco,false)
 q.sign('小卖部',0,2.593,hz+.049,1.954,.32,'#f5f6ee')
}
const trimTone='#657380'
function counter(q){
 q.box(0,.842,0,2.2,.081,.773,'#b5aaa0',metal)
 q.block(0,0,2.2,.798,-.134,1.18)
 for(let k of [-1,1]){
   for(let h of [-1,1])q.beam([k*.95,.018,h*.314],[k*.575,.803,-h*.31],.021,black)
   q.box(k*.819,.439,-.182,.361,.728,.346,'#a69074')
 }
 for(let j=-2;j<=2;j++){
   const x=j*.407
   q.box(x,.945,0,.393,.122,.607,j%2?'#c88553':'#a57042')
   for(let k=-2;k<3;k++){
     const c=['#ad4633','#dfbb61','#759776','#c87735','#f5e9ae'][j+2]
     q.box(x,1.051,k*.095,.281,.149+r()*.153,.099,c,stucco,false,.03,r()*.32)
     q.box(x,1.083,k*.095+.049,.121,.053,.009,'#f0ead9',stucco,false)
   }
 }
}
export async function snackShelter(asset,p){
 const canopy=p.at(...streetCenter)
 const clothShell=await asset(bytes,canopy,tune(mat('#32678d',{roughness:.91}),'roof'))
 clothShell.name='楼间小卖部 · 折叠遮阳棚'
 const sy=(peak-eave)/.793
 clothShell.scale.set(tentSpan/4.32,sy,tentLength/2.96)
 clothShell.position.y+=eave-2.583*sy
 folding(canopy)
 const q=p.at(63.556,-7.691,0,.023)
 const side=p.at(55.037,-3.12,-PI/2)
 cabinet(side.at(-3.728,0))
 cabinet(side.at(-2.133,0))
 counter(side.at(1.488,1.465))
 counter(side.at(3.884,1.465))
 cabinet(p.at(66.147,-6.761,PI/2))
 cabinet(p.at(66.147,-5.201,PI/2))
 counter(q.at(-.548,.576))
 cabinet(q.at(1.181,-.789,-.15))
 q.box(-.676,.397,-1.141,2.335,.811,.673,'#e9e8dc')
 q.box(-.676,.833,-1.132,2.391,.081,.706,'#a7b5bc',metal)
 q.block(-.666,-1.141,2.347,.693,-.2,.94)
 for(let k=0;k<4;k++){
   const t=q.at(-1.531+k*.573,-1.031)
   t.box(0,1.04,0,.531,.304,.368,'#bb9368')
   t.box(0,1.046,.183,.063,.311,.014,'#e3ce9e')
 }
 // Rebuild the edge of the residential terrace instead of letting the
 // base terrain form an artificial ramp through the shelter's floor.
 const wall=p.at(67.75,-4.202,PI/2)
 wall.box(0,2.166,-1.716,16.692,5.576,3.692,'#b3aa9c')
 wall.box(0,4.953,-1.687,16.822,.193,3.912,'#cbc5b3')
 wall.block(0,-1.765,16.713,3.808,-1,5.113)
 for(let v of [-8.12,-4.07,0,4.07,8.12])
  wall.box(v,2.437,.142,.352,4.908,.33,'#a29f92')
 balustrade(wall.at(0,.073,0,5.043),16.579,1.098,'#374740')
 for(let i=-10;i<=10;i++){
   const v=.69*i
   wall.ball(v,5.119,-.889,.975,.836,1.53,i%3?'#537231':'#3d5f27',greenery,false)
 }
 const end=p.at(68.049,-12.459,PI)
 end.box(-26.423,2.158,-1.026,52.958,5.544,2.028,'#aaa397')
 end.box(-26.423,4.919,-.948,53.014,.185,2.231,'#cec8ba')
 end.block(-26.423,-1.026,52.958,2.028,-1,4.957)
 balustrade(end.at(-26.423,0,0,5.012),52.946,1.098,'#374740')
 for(let i=0;i<15;i++)end.box(-i*3.745,2.437,.046,.311,4.908,.208,'#a29f92')
 wall.box(8.825,2.195,-.746,1.031,5.501,1.566,'#9e9589')
 wall.box(8.837,4.972,-.716,1.071,.163,1.736,'#cac8bc')
 wall.block(8.825,-.746,1.031,1.566,-1,5.108)
 balustrade(wall.at(9.32,-.761,PI/2,5.029),1.404,1.1,'#374740')
 for(let i=-1;i<=1;i++){
  const g=wall.at(i*6.15,0)
  g.box(0,.042,.217,5.894,.114,.168,'#807e75',stone)
  g.box(0,.016,.488,5.889,.045,.276,'#3d4340',metal,false)
  for(let k=-15;k<16;k++)g.box(k*.187,.039,.488,.054,.018,.279,'#727672',metal,false)
 }
}

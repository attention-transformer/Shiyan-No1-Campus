import {PI,TAU} from './site.js'
export const chalk='#f8faf7'
export function path(g,pts,w=.05,c=chalk){
 g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
export function ring(g,x,y,r,start=0,end=TAU,w=.10,c=chalk){
 g.beginPath();g.arc(x,y,r,start,end);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function oval(g,r,fill,c,w=.05){
 g.beginPath();g.arc(42.195,0,r,-PI/2,PI/2);g.arc(-42.195,0,r,PI/2,PI*1.5);g.closePath()
 if(fill){g.fillStyle=fill;g.fill()}
 if(c){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
}
// September 2026 opening and October sports meeting: eight lanes around
// the bends. Lanes 9–10 are on the home straight only. The painted
// 100 m start is offset beyond the tangent. Dimensions are modelling priors.
export const track={half:42.195,inside:36.5,lanes:8,sprint:10,lane:1.22}
export const lPitch=105,wPitch=68,greenBands=27
export function paintField(g){
 g.fillStyle='#082798';g.fillRect(-90,-52,180,100)
 g.fillStyle='#6d736c';g.fillRect(-90,38,15.4,10)
 g.fillStyle='#8a9189';g.fillRect(-90,47.05,180,.95)
 oval(g,46.35,'#0040ac')
 const {half,inside,lanes,sprint,lane}=track
 g.fillStyle='#073fa8';g.fillRect(-63,-48.79,133.2,12.29)
 for(let i=0;i<=sprint;i++){
   const r=inside+lane*i
   if(i<=lanes)oval(g,r,null,chalk,.0615)
   if(i<=lanes){
     path(g,[[-63,-r],[-half,-r]],.0615)
     path(g,[[half,-r],[70.2,-r]],.0615)
   }else path(g,[[-63,-r],[70.2,-r]],.0615)
   if(!i)continue
   const y=-r+lane/2
   g.save();g.fillStyle=chalk;g.font='bold 1px Arial';g.textBaseline='middle';g.textAlign='center'
   for(const x of [-42.82,59.58]){
    g.save();g.translate(x,y);g.rotate(PI/2);g.scale(i===10?.741:1,1.36);g.fillText(String(i),0,.06);g.restore()
   }
   for(const [x,c] of [[-39,'#fbc342'],[-22,'#34aea2'],[4,'#ff7a64'],[29,'#fac14d']])path(g,[[x,y-.54],[x,y-.253]],.082,c)
   g.restore()
   if(i>lanes)continue
   for(const sign of [0,PI]){
     g.save();g.rotate(sign);g.translate(half,0)
     const ang=i===1?0:((i-1)*lane-.1)*TAU/(r-lane+.20)
     g.rotate(ang);path(g,[[0,-r],[0,-r+lane]],.078)
     g.restore()
   }
   g.save();g.translate(-half,0)
   g.rotate(-(i-1)*lane*PI/(r-.77))
   path(g,[[0,-r],[0,-r+lane]],.072)
   g.restore()
 }
 // Offsets on the straight traced on image 05. Distinguish the dashed
 // handover marks seen from ground level from the continuous starts.
 for(const x of [-43.566,-half,54.8,64.47,67.25])path(g,[[x,-48.71],[x,-36.5]],.086)
 g.save();g.setLineDash([.176,.24])
 for(const x of [-43.098,45.68,66.84])path(g,[[x,-48.71],[x,-36.5]],.07)
 g.restore()
 for(let k=0;k<10;k++){
  const x=45.66,y=-inside-lane*k-.16
  path(g,[[x,y],[x,y+.221]],.046,'#f8bd58')
  path(g,[[x,y+.221],[x,y+.363]],.046,'#a83336')
  path(g,[[x-.115,y+.317],[x+.045,y+.317]],.024)
 }
 path(g,[[-half,36.5],[-half,46.26]],.074)
 // Curved start line and small directional markers in the bend.
 const water=[]
 for(let i=0;i<=36;i++){
  const f=i/36
  water.push([-half-7.84*f,-36.54-f*f*8.72])
 }
 path(g,water,.085)
 for(let k=0;k<8;k++){
   const r=inside+k*lane+.22
   g.save();g.translate(-half,0);g.rotate(-.038-k*.031)
   path(g,[[0,-r],[0,-r-.82],[-.19,-r-.57]],.058,'#f37984');g.restore()
 }
 g.save()
 g.setLineDash([.26,.19]);oval(g,36.26,null,'#112131',.078)
 g.setLineDash([.047,.122])
 for(let r of [-49.02,-49.15,-49.28])path(g,[[-63,r],[70.14,r]],.105,'#1b2843')
 g.restore()
 for(const x of [-60,60]){
   g.save();g.scale(x<0?-1:1,1)
   if(x<0)for(const sign of [-1,1]){
    g.save();g.scale(1,sign);g.fillStyle='#caaa73'
    g.beginPath();g.moveTo(57.94,2.06);g.lineTo(70.68,5.32);g.quadraticCurveTo(71.68,5.38,70.92,6.96);g.lineTo(61.55,22.57);g.quadraticCurveTo(60.9,23.28,60.68,21.54);g.closePath();g.fill()
    g.restore()
   }
   if(x>0){
     for(let y of [-18,18]){
       g.fillStyle='#d6b67f';g.fillRect(58.81,y-3.86,3.54,7.72)
       path(g,[[58.81,y-3.86],[58.81,y+3.86]],.094,'#b5b495')
     }
     for(let u of [58.91,60.6,62.3])path(g,[[u,-14.1],[u,14.1]],.11,'#c7d9df')
     for(let v of [-12.33,-10.54,10.54,12.33])path(g,[[58.91,v],[62.31,v]],.13)
     ring(g,66.34,0,11.803,-1.211,1.211,.09,'#8493bb')
     for(let k of [-1,1])path(g,[[66.42,k*3.15],[70.5,k*11.24]],.093,'#a4b7ce')
   }
   g.restore()
 }
 g.save();oval(g,36.095);g.clip()
 for(let i=0;i<greenBands;i++){
   const x=(i-greenBands*.5)*4
   g.fillStyle=i%2?'#486f29':'#274721'
   g.fillRect(x,-36.09,4.049,72.18)
 }
 for(const side of [-1,1]){
   g.fillStyle='#294d22';g.fillRect(side*54-(side<0?1.28:.025),-36.09,1.305,72.18)
 }
 g.restore()
 g.lineWidth=.125;g.strokeStyle=chalk;g.strokeRect(-lPitch/2,-wPitch/2,lPitch,wPitch)
 path(g,[[0,-34],[0,34]],.125)
 ring(g,0,0,9.15,0,TAU,.125);ring(g,0,0,.11,0,TAU,.19)
 for(let s of [-1,1]){
   g.save();g.scale(s,1)
   g.strokeRect(36,-20.16,16.5,40.32);g.strokeRect(47,-9.16,5.5,18.32)
   ring(g,41.5,0,9.15,2.217,4.066,.12);ring(g,41.5,0,.1,0,TAU,.16)
   ring(g,52.5,34,1,PI,1.5*PI);ring(g,52.5,-34,1,PI/2,PI)
   g.restore()
 }
}

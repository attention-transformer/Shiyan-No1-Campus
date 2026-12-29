import {frame,PI} from './coordinates.js'
// North fishpond, close to the rear of the canteen. u points along the
// pond towards the six-storey teaching block, v towards the square.
// Relative shape digitized from film 4531185, 78.42 s and 81.15 s. The
// boulder-covered back edge is inferred. See qa/pond_bundle.py.
export const fish=frame(-244,-31,-PI/2)
export const poolControl=[
 [-13.31,4.82],[-12.51,3.14],[-10.386,1.314],[-8.36,-.754],[-6.37,-2.805],[-3.51,-5.713],
 [1.084,-10.09],[4.911,-12.291],[7.43,-12.84],[9.731,-12.206],[11.263,-10.374],[12.366,-8.584],
 [13.158,-6.441],[13.239,-4.65],[12.207,-3.16],[11.31,-2.366],[9.11,-1.411],[6.615,-.196],[3.721,1.273],
 [1.69,2.623],[.244,3.666],[-1.06,5.524],[-1.909,7.43],[-3.457,8.377],
 [-5.564,8.783],[-8.12,8.211],[-10.927,6.98],[-12.78,5.773]
]
function cubic(a,b,c,d,t){
 return b+t*(.5*(c-a)+t*((a-2.5*b+2*c-.5*d)+.5*t*(-a+3*b-3*c+d)))
}
export const rim=poolControl.flatMap((b,i,list)=>{
 const a=list[(i+list.length-1)%list.length],c=list[(i+1)%list.length],d=list[(i+2)%list.length]
 return Array.from({length:4},(_,n)=>[0,1].map(j=>cubic(a[j],b[j],c[j],d[j],n*.25)))
})
// t increases uphill along the north road. The masonry already supports
// the elevated deck here. Its interpolated bedding must end behind the wall.
const along=rim.map(([u,v])=>{const [x,z]=fish(u,v);return -x-z})
export const pondSpan=[Math.min(...along),Math.max(...along)]
export const ginkgoGrove=[[-16.98,6.89,7.463],[-18.16,8.93,8.58],[-16.376,11.26,6.02],[-19.97,12.94,7.21],[-18.98,15.74,8.149],[-21.95,15.192,9.41],[-22.66,12.28,7.52],[-24.79,13.832,9.38]]
export function paintPond(g,map){
 g.save();g.translate(fish.x,fish.z);g.rotate(fish.a)
 function face(pts,c){
  g.beginPath();pts.forEach(([u,v],i)=>i?g.lineTo(u,v):g.moveTo(u,v));g.closePath();g.fillStyle=c;g.fill()
 }
 function strip(pts,d,c){
  g.strokeStyle=c;g.lineWidth=d;g.beginPath();pts.forEach(([u,v],i)=>i?g.lineTo(u,v):g.moveTo(u,v));g.stroke()
 }
 const foliage=map?'#9ab389':'#556e31',pale=map?'#e4dfd3':'#b2aba3'
 face([[-13.86,1.912],[-11.14,-.495],[-1.808,-9.1],[11.53,-19.72],[18.35,-19.87],[20.45,4.72],[8.14,14.4],[-.65,22],[-22.8,19.29],[-24.1,9.4]],foliage)
 face([[-16.989,2.2],[-11.27,2.219],[-4.66,1.5],[7.73,-.531],[17.249,-.098],[16.154,7.96],[9.12,10],[5.85,16.311],[-7.705,18.399],[-14.878,16.97],[-14.535,10.828]],pale)
 strip([[-7.93,16.05],[-12.53,17.46],[-18.964,19.66],[-23.58,20.79],[-26.009,23.71]],2.02,pale)
 strip([[-.41,14.7],[4.971,10.24],[11.498,7.42],[18.41,6.1],[25.2,5.02]],5.55,pale)
 // D63 and M3374: the blacktop runs right up to the foot of both
 // stairways, the planted bank is only behind the three planters.
 face([[-22.116,21.561],[-14.929,17.722],[-10.292,17.291],[-4.975,15.947],[-3.641,14.529],[-1.975,13.098],[1.269,11.205],[11.287,6.068],[17.189,4.897],[18.236,7.04],[13.584,10.364],[3.065,16.152],[1.18,19.035],[1.24,24.49],[-6.41,30.82],[-21.843,29.49]],map?'#cdc9bc':'#797875')
 if(!map){
   const join=[[-14.714,17.925],[-10.456,17.572],[-4.832,16.213],[-3.47,14.711],[-1.89,13.391],[1.262,11.424],[11.18,6.363],[16.943,5.241]]
   strip(join,.236,'#49453f')
   strip(join.map(([x,z])=>[x,z+.124]),.114,'#ada69d')
   for(let [x,z,a] of [[-1.15,17.5,1.862],[-2.31,15.98,.627],[2.37,13.91,-.12],[6.83,10.43,.941],[-8.27,17.11,1.253]]){
    const pts=[[x,z]]
    for(let j=0;j<14;j++){
     const t=a+.552*Math.sin(j*11.89+x)+.542*Math.cos(j*4.62)
     x+=.239*Math.cos(t);z+=.203*Math.sin(t)
     pts.push([x,z])
    }
    strip(pts,.097,'#544d47')
   }
 }
 for(let i=-3;i<=3;i++){
   const x=-10.84+i*2.611
   strip([[x,20.047-.145*x],[x+.65,24.632-.145*x]],.108,'#ebeadf')
 }
 face(rim,'#689988')
 if(map){
   strip(rim,.47,'#bac2a7')
   face([[-13.72,1.35],[-11.3,-.8],[-2.1,-6.059],[6.7,-13.28],[12.2,-9.491],[10.33,-6.033],[-.89,-2.515],[-7.2,.15]],'#b6b2a9')
 }
 g.restore()
}

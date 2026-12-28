import {fish} from './fish-plan.js'
import {flankWay,hallAxis} from './sidewalk-plan.js'
import {throughGrass} from './teaching-garden-plan.js'
import {base,south,entry,gym,roads,PI,clamp,mix,smooth,levelAt,walkable,northGate,ridge} from './site.js'
const to=(f,list)=>list.map(([u,v])=>f(u,v))
const fromRoad=(index,begin=0,end)=>(roads[index].stations??roads[index].pts).slice(begin,end).map(([x,z])=>[x,z])
const northEntry=to(northGate,[[13.29,14.98],[6.61,9.1],[2.39,4.39],[.572,.482],[.37,-3.79],[1.799,-7.28],[5.966,-10.564],[10.44,-11.39],[16.61,-12.948],[22.55,-13.54]])
const descent=[...northEntry,...ridge.sections.slice().reverse().filter((s,i,a)=>i===0||i===a.length-1||i%3===1).map(s=>{
 const [x,,z]=s.point(-1.956)
 return [x,z]
})]
const uphill=[...ridge.sections.filter((s,i,a)=>i===0||i===a.length-1||i%3===1).map(s=>{
 const [x,,z]=s.point(1.913)
 return [x,z]
}),...to(northGate,[[24.261,-17.24],[17.98,-16.974],[11.745,-15.572],[4.872,-12.676],[.067,-8.857],[-1.827,-3.716],[-1.614,2.2],[.715,7.291],[5.686,11.518],[14.449,18.321]])]
function lap(){
 const points=[],r=37.11
 for(let q of [1,-1]){
   points.push([-42.195*q,r*q])
   for(let i=0;i<=80;i++){
    const a=PI*i/80
    points.push([(42.195+Math.sin(a)*r)*q,Math.cos(a)*q*r])
   }
 }
 return points
}
// All route points lie on the same collision and elevation model as free roaming.
const specs=[
 ['南校门至雕塑',[entry(0,20),entry(0,-12),...to(south,[[-35,79],[-31,69],[-22,57],[-14,54],[-5,56],[-2.5,58.4]])],south(4.35,57.65),2.38,1.61],
 ['穿过教学广场',to(south,[[11.45,63.2],[11.1,57],[9.26,49.2],[6.5,41],[5,34],[4,26],[4,-5],[1,-13.5]]),south(-15.738,-32.419),2.48,1.14],
 ['圆窗花廊',to(south,[[20.36,86.5],[17,86.5],[14,86.5],[10,86.5],[9.13,86.5]]),south(-8,84),1.22,.32],
 ['穿行林荫坡道',[...to(south,[[-34,93],[-35,83]]),...fromRoad(1).reverse(),[11,46],[9,41],[5,37]],[-55,-12],3.43,2.89],
 ['原体育馆上行',to(gym,[[.32,61.75],[.32,45.56],[16.91,45.56],[16.91,29.7],[2,29.7]]),gym(0,10),1.75,.52],
 ['场边至屋顶球场',[[-65,-31],[-68.7,-44],[-68.7,-56.4],[-82.1,-56.4],[-82.1,-60.16],[-70.9,-60.16],[-70.9,-63.18],[-102,-63.18],[-116,-63.18]],[-111,10],1.88,.53],
 ['登上彩色看台',[[-66.5,-32],[-68.7,-46],[-68.7,-55.14],[-63.77,-55.14],[-63.77,-53.29],[-36.01,-53.29],[-36.01,-65]],[-4,23],1.79,.42],
 ['运动场至北区',[[-5,41],[-5.57,52.99],[-7.99,55.303],[-18.112,55.326],...fromRoad(0,2,8),[-152.2,36.9],...fromRoad(2,1,2),[-154,1],[-154,-27.8],[-166,-28.5],[-178.43,-28.671],[-185.296,-31.212],[-187.202,-33.871],[-190.425,-34.996],[-197.91,-35.291],[-199.633,-36.772],[-196,-42],[-196,-61]],[-213,-105],3.68,2.4],
 ['沿蓝色跑道一圈',lap(),[22,37],5.1,0],
 ['北门进校下坡',[...descent,...fromRoad(0,6,10).reverse()],[-82,-20],3.74,2.16],
 ['体育馆大台阶',to(gym.at(0,-26.5,PI),[[0,29],[0,5.77],[15.78,5.77],[15.78,3.21],[3.5,3.21]]),gym(-.5,-26.5),1.83,.39],
 ['穿过习德楼',to(south,[[-38.3,41.414],[-60.98,36.93],[-66.72,35.76]]),south(-80,33.25),1.68,.7],
 ['立石旁的林间小径',to(northGate,[[-1.4,-6.55],[-4.12,-11.75],[-3.21,-14.92],[.79,-16.285],[2.373,-17.52],[2.5,-20.16],[3.41,-23.317],[3.69,-25.32],[5.492,-27.9],[8.29,-29.21],[12.02,-28.84],[16.33,-30.37]]),northGate(1.33,-17.09),1.733,.677],
 ['春华园至生活区',to(south,[[25.32,56.72],[26.74,42.47],[32.11,38.02],[43,37.76],[66.657,35.961],[74.31,33.516],[78.71,26.71],[81.83,26.71],[90.01,26.71],[96.42,26.71],[99.6,26.71]]),south(105.3,8.98),2.31,1.38],
 ['绕南区蓝道慢跑',to(south,[[34.71,21.77],[34.71,-21.83],[31.13,-22.21],[-22.84,-22.22],[-26.51,-21.52],[-26.53,34.9],[-24.55,55.48],[-23.66,58.69],[-21.6,60.79],[-5.14,74.92],[-.219,76.66],[26.64,76.66],[26.62,44.29],[27.44,40.27],[29.08,37.14],[32.91,31.36],[34.38,27.1],[34.71,24.09],[34.71,21.77]]),south(34.71,-10),3.75,3.09],
 ['沿高三鱼池散步',to(fish,[[7.11,14.41],[6.52,8.743],[6.12,4.731],[5.287,2.138],[3.491,3.132],[1.038,5.37],[-.394,7.335],[-2.137,9.328],[-4.546,10.371],[-8.146,10.552],[-11.731,9.995]]),fish(.761,-8.221),1.45,1.225]
 ,['沿左道出北门',uphill,[-338.24,-81],3.672,2.17]
 ,['从侧门进高三部',[[-200.43,22.895],[-196.414,20.33],[-196.48,18.412],[-198.277,13.926],[-204.141,3.016],[-206.097,-14.004],[-210,-25.91],[-218.457,-34.716],[-232.88,-39.33],[-237.604,-49.34],[-238.26,-62.814],[-241.899,-62.91]],[-244.648,-62.87],2.824,1.715]
 ,['高三部篮球场',[[-154.72,-26.441],[-150.414,-36.196],[-146.375,-42.572],[-143.646,-43.924],[-139.66,-43.924],[-133.083,-43.924],[-128.164,-41.315]],[-116.191,-1.442],2.219,1.26]
 ,['秋实园上楼',[[-166.819,-28.731],[-170.967,-28.762],[-176.774,-26.213],[-180.54,-26.162],[-184.44,-26.162],[-186.2,-26.162],[-190.1,-26.162],[-190.927,-26.514]],[-194.476,-26.712],1.55,.543]
 ,['玻璃连廊到智苑',to(gym,[[21.41,-39.11],[21.137,-32.646],[21.109,12],[21.109,32.881],[20.351,36.54],[20.257,45.39],[20.343,55.74],[19.118,62.93],[9.427,64.031],[5.815,65.015]]),gym(1.251,66.918),2.545,1.32]
 ,['进乒乓球馆',to(gym,[[-22.418,-39.338],[hallAxis,-20.413],[hallAxis,-13.465],[hallAxis,-10.328],[-22.983,-9.916],[-23.264,-5.983]]),gym(hallAxis,-8.162),1.85,.47]
 ,['乒乓球馆旁小道',to(gym,flankWay),gym(1.251,66.918),2.285,.502]
 ,['从推拉门到小鱼塘',[[15.466,160.543],[14.172,151.64],[14.369,149.932],[16.457,149.65],[19.557,149.662],[22.136,149.73],[23.855,150.347],[24.614,153.787]],[21.817,143.612],1.73,.572]
 ,['小鱼塘到智苑',[[24.814,149.865],[24.422,152.01],[24.131,154.655],[24.742,156.462],[26.609,157.981],[29.992,158.011],[36.313,158.497]],[40.634,161.011],1.562,.534]
 ,['漫步楼间花园',to(south,throughGrass),south(-81,-26),1.583,0]
 ,['小卖部的棚子',to(south,[[62.52,33.37],[62.108,11.64],[62.33,1.45],[63.28,-3.72],[63.08,-5.339]]),south(63.478,-7.754),1.95,.603]
 ,['从春华园下楼',to(south,[[61.984,84.17],[32.245,84.171],[29.041,83.105],[27.96,80.22],[27.94,76.82],[27.703,68.41]]),south(32.218,64.124),1.879,2.144]
 ,['从坡道到地下车库',[[-128.4,45.05],[-123.47,46.716],[-119.3,47.76],[-115.94,47.93],[-113.41,46.783],[-111.70,44.84],[-110.70,42.21],[-110.56,38.63],[-110.66,35.02]],[-112.42,10.76],2.06,1.58]
 ,['从跑道到车库前场',[[-79,40.934],[-82.49,46.731],[-84.126,47.596],[-86.356,47.65],[-86.362,37.01],[-89.882,36.98],[-90.51,41.847],[-95.151,43.451],[-104.16,42.682],[-109.36,40.55],[-112.15,37.08]],[-112.59,16.28],1.952,.786]
]
function distance(a,b){return Math.hypot(b[0]-a[0],b[1]-a[1])}
function blend(a,b,t){return [mix(a[0],b[0],t),mix(a[1],b[1],t)]}
function easeBends(waypoints,radius){
 const pts=[waypoints[0]]
 for(let i=1;i<waypoints.length-1;i++){
  const p=waypoints[i],a=waypoints[i-1],b=waypoints[i+1]
  const r=Math.min(radius,distance(a,p)*.37,distance(p,b)*.37)
  if(r<=.05){pts.push(p);continue}
  const c=blend(p,a,r/distance(a,p)),d=blend(p,b,r/distance(p,b))
  for(let k=0;k<=10;k++)pts.push(blend(blend(c,p,k*.1),blend(p,d,k*.1),k*.1))
 }
 pts.push(waypoints.at(-1));return pts
}
export const trails=specs.map(([name,waypoints,target,speed,radius])=>{
 const points=easeBends(waypoints,radius),dist=[0]
 for(let i=1;i<points.length;i++)dist.push(dist[i-1]+distance(points[i],points[i-1]))
 const length=dist.at(-1),duration=length/speed+3
 function at(t){
  if(t<=0)return points[0]
  if(t>=length)return points.at(-1)
  let l=0,r=points.length-1
  while(r>l+1){
    const mid=l+r>>1
    if(dist[mid]<t)l=mid;else r=mid
  }
  return blend(points[l],points[r],(t-dist[l])/(dist[r]-dist[l]))
 }
 // Keep the heading independent of the surface. Only guided paths
 // use an eased look through bends, never pointer-locked exploration.
 const arriving=name==='从推拉门到小鱼塘'
 const pond=name.includes('鱼池')
 const metres=t=>clamp(t*duration-1,0,duration-3)*speed
 const turnout=t=>smooth(length-2*speed,length+1.4*speed,(t*duration-1)*speed)
 function bearing(t){
  const d=metres(t)
  const [x,z]=at(d)
  const lead=speed*.51
  const [x0,z0]=at(d-lead),[x1,z1]=at(d+lead)
  const yaw=Math.atan2(x1-x0,z0-z1),turn=Math.atan2(target[0]-x,z-target[1])
  const face=pond?mix(.39,1,smooth(2,10,d)):arriving?smooth(length-8.7,length-2.2,d):0
  // On the guided descent only, briefly turn left through the opening
  // in the canopy. Do not rotate a visitor who is walking manually.
  const glance=name==='北门进校下坡'?.635*smooth(57,76,d)*(1-smooth(83,107,d)):0
  return yaw+Math.atan2(Math.sin(turn-yaw),Math.cos(turn-yaw))*mix(face,1,turnout(t))-glance
 }
 // Unwrap before averaging so that a bend through due south cannot
 // spin the tour a full revolution. Ease sharp turns over roughly two
 // seconds. The path coordinates and ground-contact times stay exact.
 let angles
 const n=Math.ceil(duration*24)
 function directionAt(t){
   if(angles===undefined){
     const raw=new Float64Array(n+1)
     raw[0]=bearing(0)
     let peak=0
     for(let i=1;i<=n;i++){
       const a=bearing(i/n)-raw[i-1],delta=Math.atan2(Math.sin(a),Math.cos(a))
       raw[i]=raw[i-1]+delta;peak=Math.max(peak,Math.abs(delta)*n/duration)
     }
     if(peak<.982)angles=null
     else{
       function avg(data,r){
         const a=new Float64Array(n+1),get=i=>data[clamp(i,0,n)]
         let s=0
         for(let j=-r;j<=r;j++)s+=get(j)
         for(let i=0;i<=n;i++){a[i]=s/(2*r+1);s+=get(i+r+1)-get(i-r)}
         return a
       }
       angles=avg(avg(raw,23),10)
       // Easing must not shift either endpoint on a short route.
       const a=raw[0]-angles[0],b=raw[n]-angles[n]
       for(let j=0;j<=n;j++)angles[j]+=a*(1-smooth(0,41,j))+b*smooth(n-41,n,j)
     }
   }
   if(!angles)return bearing(t)
   const i=clamp(t,0,1)*n,j=Math.floor(i)
   return mix(angles[j],angles[Math.min(j+1,n)],i-j)
 }
 // Average height only over the active tread and its neighbours.
 function pose(t){
  const d=metres(t),[x,z]=at(d),end=turnout(t)
  let h=0
  for(let j=-3;j<=3;j++)h+=levelAt(...at(d+j*.108))/7
  const direction=directionAt(t)
  const grade=levelAt(...at(d+1.51))-levelAt(...at(d-.79))
  const endPitch=name.includes('看台')?-.166:name==='秋实园上楼'?.14:
    arriving?.171:name==='乒乓球馆旁小道'?.021:.088
  const pitch=pond?.015-.057*smooth(6,9,d)*(1-smooth(16,24,d)):mix(.025+clamp(grade*.279,-.224,.252),endPitch,end)
  return [x,h+1.66,z,direction,pitch,d]
 }
 function check(){
  const fails=[]
  let prev=levelAt(...at(0))
  for(let j=0;j<=Math.ceil(length/.068);j++){
   const [x,z]=at(j*.068)
   if(!walkable(x,z,prev))fails.push([j*.068,x,z,...south.back(x,z)])
   prev=levelAt(x,z)
  }
  return fails.map(a=>a.map(v=>+v.toFixed(2)))
 }
 return {name,points,pose,at,length,duration,check}
})

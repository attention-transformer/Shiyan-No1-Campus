// Original gym, teaching side. Local z points into the garden.
// Upper and lower flights are independent. The stairs in the oblique
// school photo and 4653857 at 04:09 flank the inscription wall.
import {S,PI} from './site.js'
import {copingY,copingDepth,stairHalf,stairFoot,stairRun} from './wisdom-plan.js'
import {metal,stucco,glass,mat,tune} from './geometry.js'
import {hedgerow} from './roadside.js'
import {landing,balustrade as handrail,flight as steps} from './stairs.js'
const slab='#c3b8aa',brick='#eeeeeb',anodized='#919a9e'
const purple=['#722d3b','#915552','#6e3c49','#5a2b35']
const gymWindow=mat(0xffffff,{roughness:.287,metalness:.071})
Object.assign(gymWindow.userData,{unbroken:true,gymWindow:true})
tune(gymWindow,'glass')
const forest='#304a42'
function balustrade(p,w,h){handrail(p,w,h,forest)}
function flight(p,w,h,n,d,m,b){steps(p,w,h,n,d,m,b,forest)}
// 2018 M356, both halves of the 2025 pool photo and the 2024 front
// view all show the same dark handrail. The visitor confirmed that the
// rail remains in 2026. Its two crossbars follow each change in grade.
// Keep the gate apron and the path beside the trees entirely separate.
function stairRail(q,points){
 const cap='#344a41',bars='#303d38'
 for(let i=0;i<points.length-1;i++){
   const [x,y,z]=points[i],[u,h,v]=points[i+1]
   const dx=u-x,dz=v-z,length=Math.hypot(dx,dz),count=Math.ceil(length/.183)
   // Axis-aligned in the gym frame. The thin collision strip stops
   // exactly at the last tread and never continues around the pool.
   q.block(x+.5*dx,z+.5*dz,Math.abs(dx)+.075,Math.abs(dz)+.075,Math.min(y,h)-.398,Math.max(y,h)+1.052,'stairRail')
   for(const [j,w] of [[.078,.017],[.786,.022],[1.003,.041]])
    q.beam([x,y+j,z],[u,h+j,v],w,j===1.003?cap:bars,metal,j!==1.003)
   for(let k=i?1:0;k<=count;k++){
     const t=k/count,a=x+t*dx,b=y+t*(h-y),c=z+t*dz
     const main=k===0||k===count||k%7===0,leg=main?.031:.014
     q.beam([a,b-(main?.164:.087),c],[a,b+(main?1.007:.784),c],leg,bars,metal,true,main)
   }
 }
}
export function westSteps(gym){
 const lower=-5.7,upper=-.3
 const q=gym.at(0,0,0,S),level=3.42
 // Register the side turns against the wing faces in 4590276 and
 // M356. A short forward run and two inward runs meet the central
 // flight. They leave room for the water and planting in the foreground.
 const cap=stairFoot-stairRun,sideW=3.984,head=cap-sideW,mid=cap-sideW/2
 const firstTop=38.91,firstBase=41.57,step=.18
 const outer=16.91,outerHalf=1.99,turnBase=outer-outerHalf
 const ledgeH=level+step*19
 const gardenFace=head-.045
 landing(gym.at(0,(26.5+firstTop)*.5,0,lower),37.8,firstTop-26.5,S-1.3,'#b1a796')
 landing(gym.at(0,(firstTop+head)*.5,0,lower),turnBase*2,head-firstTop,S-1.3,'#b1a796')
 const wall=q.at(0,gardenFace)
 wall.box(0,5.741,0,29.76,4.666,.168,'#bdb9af')
 wall.box(0,copingY,.083,29.84,copingDepth,.25,'#c3beb5')
 for(let j=0;j<7;j++){
  const y=level+.32+.641*j
  for(let i=0;i<8;i++){
   const x=(i-3.5)*3.706
   wall.box(x,y,.095,3.686,.622,.096,(i+j)%3?'#adaaa6':'#b5b2ae',stucco,false)
  }
 }
 for(const [line,h] of [['发展体育运动',6.846],['增强人民体质',5.234]]){
   wall.sign(line,-.14,h,.152,13.64,1.33,'#973c32')
 }
 // Planter belt above the wall, dark and yellow-green foliage in two rows.
 const garden=gym.at(0,gardenFace-1.677,0,lower)
 garden.box(0,.144,0,29.826,.306,3.352,'#b8b1a5')
 garden.block(0,0,29.831,3.355,0,.572)
 for(const z of [-1.084,-.256,.514])hedgerow(garden.at(0,z,0,.289),29.48,.815,.63,purple,false)
 hedgerow(garden.at(0,1.287,0,.294),29.61,.593,.36,['#819526','#67842b','#708d32'],false)
 stairRail(garden,[[-14.915,0,-1.705],[14.915,0,-1.705]])
 landing(q.at(0,mid,0,level),2*stairHalf,sideW,S-.57,slab)
 const w=2*stairHalf
 flight(q.at(0,stairFoot,0,.54),w,2.88,16,stairRun,[])
 q.box(0,.194,50.804,w,.692,6.398,slab)
 landing(q.at(0,56.262,0,.54),w,4.516,S-.31,slab)
 flight(q.at(0,59.96),w,.54,3,1.44,[])
 for(let s of [-1,1]){
   // Side flight. The last step enters the landing above the main
   // flight. The pond stays entirely below this route, never underfoot.
   const side=q.at(s*outer,firstBase,0,ledgeH)
   flight(side,2*outerHalf,7*step,7,firstBase-firstTop,[])
   side.box(0,-ledgeH*.5-.25,-(firstBase-firstTop)*.5,2*outerHalf,ledgeH+.5,firstBase-firstTop,slab)
   landing(q.at(s*outer,(firstBase+cap)*.5,0,ledgeH),2*outerHalf,cap-firstBase,S-.46,slab)
   const turn=q.at(s*stairHalf,mid,s*PI*.5)
   const rest=1.286,run=(turnBase-stairHalf-rest)/19
   const d1=run*9,d2=run*10
   for(const [z,h,n,span] of [[0,level,9,d1],[-d1-rest,level+9*step,10,d2]]){
      const stair=turn.at(0,z,0,h)
      flight(stair,sideW,n*step,n,span,[])
      stair.box(0,-h*.5-.194,-span*.5,sideW,h+.388,span,slab)
      const face=stair.at(s*(sideW-.094)*.5,-span*.5)
      const rise=n*step
      face.box(0,.5*rise-.042,0,.148,.692,Math.hypot(rise,span),'#b5a99a',stucco,true,0,Math.atan2(rise,span))
      face.box(0,.5*rise+.311,0,.195,.087,Math.hypot(rise,span),'#d7cec0',stucco,true,0,Math.atan2(rise,span))
   }
   landing(turn.at(0,-d1-.5*rest,0,level+9*step),sideW,rest,S-.4,slab)
   turn.box(s*(sideW-.135)*.5,level+9*step+.12,-d1-.5*rest,.171,.461,rest,'#c2b8ab')
   const front=cap-.053,rim=s*(outer+outerHalf-.074),inside=s*(turnBase+.076)
   const firstY=lower-S
   stairRail(q,[[inside,firstY,firstTop-.177],[inside,ledgeH+.081,firstBase]])
   // The coping under the final descending rail is continuous. Inset
   // its feet into the stair so pickets do not dangle below the edge.
   const railX=s*(stairHalf-.057),railHead=level+.344,railToe=.733
   const runZ=stairFoot-front,drop=railHead-railToe,angle=Math.atan2(drop,runZ)
   q.box(railX,(railHead+railToe)*.5-.176,front+runZ*.5,.169,.337,Math.hypot(drop,runZ),'#c4baaf',stucco,true,0,angle)
   stairRail(q,[
    [rim,firstY,firstTop-.177],[rim,ledgeH+.072,firstBase],
    [rim,ledgeH+.073,front],[s*turnBase,ledgeH+.344,front],
    [s*(stairHalf+d1+rest),level+9*step+.344,front],
    [s*(stairHalf+d1),level+9*step+.344,front],
    [railX,railHead,front],[railX,railToe,stairFoot]
   ])
   if(s>0)balustrade(gym.at(s*18.8,30.53,PI/2,lower),7.89)
   // The upper exterior stair has a central rest (M356). It bridges
   // the red frame, with an open passage below the landing.
   const upstairs=gym.at(s*15.8,29.7,-s*PI/2,lower)
   const flat=1.484,rise=2.7,len=(10.8-flat)*.5
   flight(upstairs,2.7,rise,15,len,[-1,1],false)
   const half=upstairs.at(0,-5.4,0,rise)
   landing(half,2.7,flat,lower+rise-.335,'#d1c5b3')
   for(const dir of [-1,1])balustrade(half.at(dir*1.29,0,PI/2),flat,1.063)
   flight(upstairs.at(0,-len-flat,0,rise),2.7,rise,15,len,[-1,1],false)
   gym.box(s*4.33,-3.01,29.35,.39,5.4,.51,'#985543')
   gym.box(s*10.22,-3.95,26.63,8,3.38,.14,'#313b3a',glass)
   gym.box(s*12.611,-.693,28.09,12.262,.696,.59,'#94412b')
   balustrade(gym.at(s*11.882,28.294,0,upper),13.62,1.037)
   balustrade(gym.at(s*18.675,27.441,PI/2,upper),1.797,1.037)
   gym.box(s*18.327,-2.971,28.034,.569,5.484,.487,'#9f412a')
 }
 landing(gym.at(0,27.405,0,upper),37.42,1.89,upper-.348)
 landing(gym.at(0,29.7,0,upper),10,2.7,upper-.38)
 balustrade(gym.at(0,30.983,0,upper),10)
}
export function gymSoffit(gym){
 // White ceramic cladding, five horizontal teal windows and deep,
 // light-coloured cantilever ribs instead of one uninterrupted blue pane.
 for(let j=-2;j<=2;j++){
   const x=j*7.34,w=6.939
   gym.box(x,11.346,30.36,w+.109,2.81,.17,'#68716c')
   gym.box(x,11.346,30.456,w,2.68,.127,j%2?'#236356':'#235753',gymWindow)
   for(let k=-3;k<=3;k++)gym.box(x+w*k/6,11.333,30.538,.075,2.738,.087,anodized,metal,false)
   for(const d of [-1.38,.43,1.38])gym.box(x,11.346+d,30.542,w+.142,.081,.099,d===.43?anodized:brick,metal,false)
 }
 // Coarse bays and transverse returns on the sloping underside, as
 // seen at 03:40 in the school tour. Keep that surface opaque.
 const angle=-Math.atan2(3.614,3.816),span=Math.hypot(3.614,3.816)
 gym.box(0,5.471,28.371,37.25,.278,span,'#d4c4af',stucco,true,0,angle)
 for(let j=-5;j<=5;j++){
   const x=j*3.671
   gym.box(x,5.162,28.567,.282,.751,span+.119,'#cdbb9e',stucco,true,0,angle)
 }
 for(let j=0;j<=5;j++){
   const t=.018+j*.19
   gym.box(0,3.396+3.614*t,26.694+3.816*t,36.76,.274,.173,'#cebea6',stucco,true,0,angle)
 }
 for(let i=-8;i<=8;i++)gym.box(i*2.12,14.23,30.326,.019,2.227,.066,'#beb7a3',metal,false)
 for(let s of [-1,1]){
   gym.box(s*18.5,6.35,28.39,.284,1.29,3.772,brick)
   gym.box(s*18.26,8.76,30.34,.73,3.32,.153,brick)
 }
}

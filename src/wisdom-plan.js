// 智苑. Local metres follow the original sports hall. The numbers here
// register photo features against the existing model, not a site survey.
// X245, upper + lower: pool under the rock, inward turn, second round
// bay following the planted side wall up to the potted cycad. D7 shows
// this same return from the opposite direction. The visitor confirmed
// both termini, the operation of the water and the relative crest height.
import {gym} from './site.js'
import {atGrade,railOffset,railCap} from './ascent-plan.js'
export const copingY=7.986,copingDepth=.214,wallTop=copingY+copingDepth*.5
// 4590276, frame study-215-016: the two inner returns are at about
// 720 and 1024 in a 1440px frame. Overall stair shoulders about
// 400..1250. Use that width fraction of the existing structure.
export const stairHalf=37.8*.5*(1024-720)/(1250-400),stairFoot=54.004,stairRun=6.4
export const lipWidth=.401,waterLevel=.205
export const poolOrigin=[-17.8,51.03]
export const palm=[-stairHalf-.765,stairFoot+.32]
export const poolLocal=([u,v])=>[u-poolOrigin[0],v-poolOrigin[1]]
export const localToGarden=([u,v])=>[u+poolOrigin[0],v+poolOrigin[1]]
// Contact is with the *inner face* of the masonry coping. The iron
// fence remains in place. There is no short-cut between iron and water.
const nearFence=s=>gym.back(...atGrade(s,railOffset-railCap*.5-lipWidth*.5))
export const railContact=nearFence(94)
const [left,near]=railContact
const rear=stairFoot-stairRun+lipWidth*.5+.094
const edge=-stairHalf-lipWidth*.5-.081
const curve=[railContact]
function bez(a,b,c,n){
 const d=curve.at(-1)
 for(let i=1;i<=n;i++){
   const t=i/n,u=1-t
   curve.push(d.map((x,k)=>x*u*u*u+3*u*t*(u*a[k]+t*b[k])+t*t*t*c[k]))
 }
}
// Plan traversed clockwise on screen. The narrow reach at the shelf
// corresponds to the pinch in both photographs, not a separate basin.
bez(nearFence(93.16),[left-.45,rear+.43],[left+.904,rear+.126],6)
bez([-21.46,rear-.104],[-13.94,rear+.052],[-12.32,rear+.047],9)
// The planted bank joins the masonry. It is not an island: only the
// stepped face and its submerged border stones touch the water.
bez([-11.596,rear+.407],[-12.142,50.019],[-11.413,50.613],6)
bez([-10.569,51.054],[-8.493,50.333],[edge-.624,51.018],8)
bez([edge+.046,51.308],[edge,52.296],[edge,52.9],6)
bez([edge,53.421],[palm[0]+.184,palm[1]-.682],[palm[0]-.292,palm[1]-.639],5)
bez([edge-4.382,54.659],[-13.965,52.482],[-15.768,52.572],16)
bez([-16.641,52.586],[-17.964,53.893],[-20.387,53.797],12)
bez([-22.373,53.741],[left+.256,near+1.523],railContact,10)
curve.pop()
export const poolPlan=curve.map(poolLocal)
export function drawWisdomPond(g){
 g.save()
 g.translate(...poolOrigin)
 g.beginPath()
 for(const [x,z] of poolPlan)g.lineTo(x,z)
 g.closePath()
 g.fillStyle='#559b9f';g.fill()
 g.strokeStyle='#8e8272';g.lineWidth=lipWidth;g.stroke()
 g.restore()
}
// A winding shore needs a winding collision boundary. The thin strips
// are tangent to the water, never a rectangle across the indentation.
export function waterRows(step=.145){
 const lo=Math.min(...poolPlan.map(a=>a[1])),hi=Math.max(...poolPlan.map(a=>a[1]))
 const rows=[]
 for(let z=lo+step*.5;z<hi;z+=step){
  const xs=[]
  for(let i=0;i<poolPlan.length;i++){
   const [x0,z0]=poolPlan[i],[x1,z1]=poolPlan[(i+1)%poolPlan.length]
   if((z0<=z)===(z1<=z))continue
   xs.push(x0+(x1-x0)*(z-z0)/(z1-z0))
  }
  xs.sort((a,b)=>a-b)
  for(let i=0;i+1<xs.length;i+=2)rows.push([.5*(xs[i]+xs[i+1]),z,xs[i+1]-xs[i],step+.003])
 }
 return rows
}


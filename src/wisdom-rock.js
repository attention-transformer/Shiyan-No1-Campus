// Orthogonal study of the *front* of the rock garden. X245 (1279 by
// 1706) is the reference plate. x0,y0,x1,y1 enclose visible faces in
// the upper photograph. The side plate and D7 distinguish projecting
// shelves from the dark recess, M356 resolves the split central summit.
// z and thickness are relief layers, not measurements of hidden faces.
import {TAU,random} from './site.js'
import {stone,greenery} from './geometry.js'
import {drawFolds} from './limestone.js'
import {copingY,waterLevel} from './wisdom-plan.js'
import {hang} from './groundcover.js'
import {thicket} from './bamboo.js'
const ash=['#93938f','#aba9a5','#82827c','#cccac1','#b9b6ad','#969899','#656967','#a19c90']
const plates=[
 // Long, shaded mass under the trees on the left of the photograph.
 [412,373,570,567,-1.28,1.76,6],[441,283,489,394,-.936,1.34,0,-.03],
 [423,352,471,474,-.686,1.27,4,-.153],[460,303,559,468,-.78,1.41,2,-.092],
 [482,277,544,382,-1.48,1.28,0],[503,254,559,329,-.932,1.76,1,.115],
 [521,235,592,370,-.843,1.594,4,-.063],[493,292,553,402,-.533,1.232,0,-.151],
 [517,328,586,448,-.284,1.662,1,-.019],[551,284,605,387,-.717,1.162,5,-.05],
 [565,299,642,541,-1.546,1.406,6],[577,318,608,374,-1.095,1.184,2],
 // Middle ridge. The thin tall piece to the left of the cleft is
 // distinct from the brightly lit fin on the right.
 [610,298,733,555,-1.49,1.497,6],[643,279,716,383,-1.027,1.665,5],
 [668,213,707,302,-1.67,1.204,1,-.051],[684,186,718,283,-1.497,1.323,4,.01],
 [656,246,710,337,-1.294,1.497,4,-.085],[625,285,657,353,-1.059,1.575,2],
 [639,291,712,352,-.716,1.587,4,-.122],[653,347,694,378,-.896,1.206,2],
 [698,271,770,366,-1.031,1.651,3,-.083],[714,267,751,335,-.64,1.587,1,-.09],
 [735,257,763,326,-.717,1.256,4],[752,246,781,331,-.90,1.27,3,.084],
 [721,329,789,458,-.416,1.555,0,.104],[710,332,768,382,-.127,1.442,3,.044],
 [733,369,781,448,-.253,1.156,5,-.106],[784,337,827,459,-.317,1.275,4,.124],
 // Split upper tip and the ledges projecting in front of the right cavity.
 [766,261,893,491,-1.601,1.412,6],[794,210,852,315,-1.253,1.549,4,.093],
 [803,194,831,262,-1.607,1.038,3,.116],[791,265,846,310,-1.043,1.435,3],
 [829,247,873,313,-1.828,1.136,1,-.037],[858,265,913,369,-1.211,1.614,4],
 [849,262,930,313,-.612,1.638,1,.089],[851,308,928,332,-.791,1.353,4,.126],
 [894,322,930,341,-.69,1.251,4,-.084],[784,310,838,356,-.618,1.325,3,.091],
 [768,327,809,385,-.132,1.517,3,.025],[797,341,895,368,-.311,1.714,3,.135],
 [809,359,887,382,-.495,1.738,1,-.105],[812,379,872,404,-.912,1.276,4,.023],
 [864,369,911,480,-.779,1.477,3,-.104],[897,364,928,456,-1.148,1.711,5],
 [929,295,978,365,-1.708,1.168,5,.097],[907,334,963,475,-1.551,1.383,0],
 [934,426,979,539,-.727,1.616,4,-.118],[891,437,944,500,-.422,1.872,3,-.04],
 [862,449,919,536,-.901,1.269,6],[923,461,970,523,-.274,1.418,4,.084],
 // Water shelf and the stone ledges which flank the open drop.
 [405,422,502,535,-.448,1.708,6],[445,439,519,503,.039,1.458,5,-.151],
 [484,430,563,489,.126,1.602,0,.012],[496,487,575,547,-.073,1.514,6],
 [519,440,565,514,.165,1.212,7,-.111],[564,395,626,504,.268,1.787,1,-.073],
 [620,410,666,484,-.644,1.401,5,.064],[583,368,720,394,-.403,1.398,2,.053],
 [598,380,734,440,-1.154,1.422,6],[590,407,720,510,-1.037,1.442,6],
 [604,466,692,494,.201,1.622,2,-.047],[689,455,758,528,.062,1.621,1,.089],
 [708,444,765,502,.254,1.411,0,.303],[760,436,824,509,-.065,1.541,1,.201],
 [747,470,806,532,.325,1.277,5,.22],[822,476,868,526,-.034,1.524,1,-.125],
 [870,507,903,544,.111,1.057,2,.308],[922,506,975,553,-.275,1.243,5],
 [448,518,572,554,.432,1.364,0],[544,523,656,548,.505,1.486,5,-.077],
 [619,519,721,547,.453,1.487,1,-.04],[699,516,786,546,.546,1.343,5],
 [772,505,854,550,.298,1.734,1,.184]
]
const rise=(copingY-waterLevel)/(579-186)
const X=p=>(p-683)*rise,Y=p=>waterLevel+(579-p)*rise
export function wisdomRock(q){
 const r=random(9122)
 const blocks=[],put=(u,v,y,w,h,d,tone,tilt=0)=>{
   blocks.push({u,v,y,w,h,d,tint:ash[tone],tilt,k:TAU*r(),twist:(r()-.5)*.163})
 }
 for(const [a,b,c,d,front,depth,tone,tilt] of plates)
   put(X(.5*(a+c)),front-depth*.5,Y(.5*(b+d)),(c-a)*rise,(d-b)*rise,depth,tone,tilt)
 // Low openings in the foot of the cascade, photographed while drained.
 // Piers actually frame open gaps. A setback dark wall receives light.
 for(const [a,b] of [[406,443],[451,495],[508,545],[551,572],[593,611],[633,670],[690,719],[748,776],[803,840],[855,891],[902,962]]){
   const x=X((a+b)*.5)
   const edge=.599-.037*x*x
   put(x,edge-.624,.423,(b-a)*rise,1.102,1.238,2,(r()-.5)*.148)
   put(x,edge-1.479,.219,(b-a+24)*rise,1.502,.975,6)
 }
 q.box(-.093,.541,-1.181,9.981,1.353,.73,'#363632',stone)
 // The lower border stones run on into the side cove in the 2016 view.
 for(const [x,z,w,h] of [[4.079,.262,.935,.774],[4.396,.704,.821,.666],[4.783,1.018,.699,.487],[5.082,1.206,.657,.614],[5.756,1.394,.753,.493]]){
   put(x,z,.216,w,h,.839,2,r()*.162)
 }
 // The 2016 side view shows separate, uneven toe stones at the
 // planted return. The 2025 record shows a heavier cover of vines.
 const toe=[[5.706,.417,.528,.782,.842],[6.126,.294,.674,.49,.586],
    [6.685,.104,.785,.659,.621],[7.297,-.016,.986,.494,.932],
    [7.919,-.089,.752,.627,.684],[8.541,-.029,.863,.908,1.071],
    [9.111,.062,.766,.532,1.264],[9.698,.246,1.017,.527,.819],
    [10.166,.434,.617,.648,.768]]
 for(const [x,z,w,h,d] of toe)put(x,z,.222+r()*.053,w,h,d,Math.floor(6*r()),(r()-.5)*.508)
 const o=drawFolds(q,blocks,r,true)
 const g=o.geometry
 // The datum is the centre of the existing wall cap. Register *the
 // actual highest vertex*, including the chipping and lean of the stone.
 g.computeBoundingBox()
 const factor=(copingY-waterLevel)/(g.boundingBox.max.y-waterLevel)
 g.translate(0,-waterLevel,0);g.scale(1,factor,1);g.translate(0,waterLevel,0)
 g.computeBoundingBox();g.computeBoundingSphere()
 // Fine bamboo in the split peak, and cover at the ends. The red vine
 // is visible on the right in both halves of the maintenance record.
 thicket(q,[[-1.552,-3.02,4.219,.422,8.971,24],[1.197,-3.026,1.516,.471,8.071,11]])
 for(let i=0;i<22;i++){
   const h=1.637+2.642*r(),v=-2.713+1.898*r()
   q.ball(-5.32-.36*r(),h*.5,v,1.127,h,1.39,i%2?'#4e692c':'#385023',greenery)
 }
 // Climbing greenery and the small tree behind it in X245. Leave the
 // stone edge continuous, with no free-floating strip of hedge.
 q.box(8.019,.046,-1.756,4.697,.417,3.225,'#534e35',stone)
 // The planted corner extends back to the wall in the lower X245 view.
 // Spread low growth along the stones and curl it into the stair return.
 const corner=random(85446)
 for(let j=0;j<56;j++){
   const t=corner(),x=10.071+corner()*.476-(j%3===0?.911:0)
   const z=-3.164+t*2.963,h=.582+(1-t)*.692+.433*corner()
   q.ball(x,.193+h*.383,z,.644+corner()*.59,h,.556+corner()*.55,['#48632a','#35522c','#556c34'][j%3],greenery,false)
   if(j%3===1)hang(q,x,h*.944,z+.172,.761,.87*h,'#527229')
 }
 for(let j=0;j<18;j++){
   const x=6.013+.228*j,z=-3.081+.084*corner()
   const h=.888+1.72*(1-j/18)+.733*corner()
   q.ball(x,.462*h,z,.991,h,.881,j%2?'#405423':'#4e7135',greenery,false)
   hang(q,x,.97*h,z+.285,.562,.711*h,'#4c6b28')
 }
 for(let i=0;i<82;i++){
   const t=r(),u=5.25+4.692*t,a=r()
   const v=-2.584+1.892*a+.251*Math.sin(4.749*t)
   const h=.488+(1-a)*(.744+2.417*(1-t))+.55*r()
   q.ball(u,.513*h,v,.752+.714*r(),h*1.226,1.041+.408*r(),['#39531f','#386026','#607c34','#365326'][i%4],greenery,false)
   if(i%3===0)hang(q,u,.912*h,v+.375,.758+r()*.436,h*(.611+.428*r()))
 }
 for(let i=0;i<13;i++){
   const h=4.591+r()*1.47,z=-2.624+.843*r()
   const x=6.004+1.201*r()
   q.beam([6.441,.191,-1.831],[x,h-.727,z],.039,'#63533d',stone,false,false)
   q.ball(x,h-.785,z,1.168+r()*.992,1.276+r()*1.226,1.555+r()*.783,i%2?'#3d642e':'#587633',greenery,false)
 }
 for(let i=0;i<48;i++){
   const t=i/47,h=5.646*(1-t)+.593,u=5.609-.427*r()
   const v=-2.491+t*3.586
   q.ball(u,h*.47,v,1.23,h*(.8+.317*r()),1.171,i%2?'#446622':'#57722f',greenery)
   if(i%2===0)hang(q,u-.308,h*.836,v+.42,.85,h*.667,i%4?'#6d8c3a':'#557430')
   if(i>12&&i<40){
     const y=(.4+.393*r())*h
     for(let k=0;k<4;k++)q.ball(u-.246-.187*r(),y+.109*r(),v+.384+.153*r(),.112,.11,.097,k%3?'#be513c':'#d74c31',greenery,false)
   }
 }
}


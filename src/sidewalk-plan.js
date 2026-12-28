// Campus walk #14, looking from the table-tennis entrance. Same datum
// as the original facade and the LEFT flight by the slogan wall.
// User-confirmed: uphill side next to the building, a wooded bank down
// to the carriageway, no fence or wall. Grades interpolate model levels.
import {gym,clamp,mix,smooth,S,ground} from './site.js'
import {atGrade} from './ascent-plan.js'
export const porchLevel=.052,galleryLevel=-5.7
export const hallAxis=-21.33,hallWidth=6.39
export const westU=-25.832,innerU=-20.052
export const backTurn=17.97,topTurn=32.553,halfWalk=1.093
export const walkStart=-21.98,walkEnd=topTurn+halfWalk
export const sideLevel=v=>mix(porchLevel,galleryLevel,clamp((v+20)/(31.38+20)))
export const sections=[
 [westU-halfWalk,-24.685,walkStart,-20],
 [westU-halfWalk,-24.685,-20,backTurn-halfWalk],
 [westU-halfWalk,innerU+halfWalk,backTurn-halfWalk,backTurn+halfWalk],
 [innerU-halfWalk,innerU+halfWalk,backTurn+halfWalk,31.38],
 [innerU-halfWalk,innerU+halfWalk,31.38,topTurn-halfWalk],
 [innerU-halfWalk,-18.891,topTurn-halfWalk,walkEnd]
]
export const flankWay=[
 [hallAxis,-16.499],[hallAxis,-20.89],[westU,-20.89],[westU,-17],[westU,-11],
 [westU,6],[westU,15.53],[westU,backTurn],[innerU,backTurn],[innerU,24.03],
 [innerU,29.6],[innerU,topTurn],[-16.91,topTurn],[-16.91,34.38],
 [-16.91,42.1],[-16.91,45.56],[-12.01,45.56],[-5.196,45.56],[-5.196,54.164],
 [-5.196,56.984],[-3.055,57.038],[-2.446,58.191],[-2.446,61.42],[-2.48,62.778]
]
// Dynamic edge of the south road in the local coordinates of the gym.
const curb=[]
for(let s=0;s<=100;s+=.5)curb.push(gym.back(...atGrade(s,-4.181)))
export function vergeLine(v){
 let a=0,b=curb.length-1
 while(b>a+1){const k=(a+b)>>1;if(curb[k][1]<v)a=k;else b=k}
 const x=curb[a],y=curb[b]
 return mix(x[0],y[0],clamp((v-x[1])/(y[1]-x[1])))
}
export const crestLine=v=>westU-halfWalk+.014+5.78*smooth(backTurn+halfWalk,25.44,v)+2.189*smooth(walkEnd,35.25,v)
function upper(v){
 if(v<38.91)return sideLevel(v)
 if(v<41.57)return mix(galleryLevel,galleryLevel-1.26,(v-38.91)/2.66)
 return mix(galleryLevel-1.26,S,smooth(46.11,47.926,v))
}
export function bankPoint(v,f){
 const l=vergeLine(v),r=crestLine(v)
 const y0=ground(...gym(l,v))
 let hi=upper(v)
 if(v< -23.01)hi=mix(y0,hi,smooth(-40.6,-23.01,v))
 const u=mix(l,r,f)
 const t=f+.036*Math.sin(v*1.73+f*4)*Math.sin(f*Math.PI)
 const b=mix(y0-.098,hi-.021,t)
 return [u,b,v]
}


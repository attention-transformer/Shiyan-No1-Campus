// Representative seasons for Shiyan (~32.65°N, 110.8°E), standard time UTC+8.
// An hour angle and a declination define the direction of daylight.
// No live geolocation, ephemeris download or claim of a particular date.
import {clamp,mix,smooth,PI} from './site.js'
const deg=PI/180,lat=32.65*deg
const sunNoon=757
const decs={spring:9.5,summer:20.2,autumn:-9.6,winter:-21.2}
export function dailyTimes(season){
 const dec=deg*decs[season]
 const span=Math.acos(-Math.tan(lat)*Math.tan(dec))*720/PI
 const rise=sunNoon-span,fall=sunNoon+span
 return {dawn:Math.round(rise+23),morning:536,noon:763,afternoon:947,dusk:Math.round(fall-17),night:1260}
}
export function clockText(minutes){
 return String(Math.floor(minutes/60)).padStart(2,'0')+'∶'+String(Math.round(minutes%60)).padStart(2,'0')
}
export function daylightAt(season,minute){
 const dec=decs[season]*deg,hour=(minute-sunNoon)/720*PI
 const e=-Math.cos(dec)*Math.sin(hour)
 const n=Math.cos(lat)*Math.sin(dec)-Math.sin(lat)*Math.cos(dec)*Math.cos(hour)
 const y=Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(hour)
 const dir=[-.968*n-.251*e,y,.251*n-.968*e]
 const t=dailyTimes(season)
 const keys=[[0,'night'],[t.dawn-68,'night'],[t.dawn,'dawn'],[t.morning,'morning'],[t.noon,'noon'],[t.afternoon,'afternoon'],[t.dusk,'dusk'],[t.dusk+62,'night'],[1441,'night']]
 const i=keys.findIndex(([m])=>m>minute)
 const [a,A]=keys[i-1],[b,B]=keys[i]
 const k=smooth(a,b,minute),night=1-smooth(-.138,.105,y)
 let lights=1-smooth(-.085,.147,y)
 const moon=y<-.065
 const light=moon?[-dir[0],-y,-dir[2]]:[dir[0],Math.max(.014,y),dir[2]]
 return {light,moon,from:A,to:B,k,night,lights,elevation:y,nearest:k<.5?A:B}
}

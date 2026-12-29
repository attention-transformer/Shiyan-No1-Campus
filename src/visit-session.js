import stations from '../assets/stations.json' with {type:'json'}
import {stops,tour} from './navigation.js'
import {trails} from './trails.js'

// Public links only describe a known start. Exact eye position, the last
// route and weather belong to this tab and never travel in a shared URL.
const matches=Object.values(stations)
const lists={place:stops,walk:trails,shot:tour,match:matches}
export function readStart(hash){
 if(!hash)return {type:'home'}
 const found=/^#(place|walk|shot|match)=(\d{1,2})$/.exec(hash)
 if(!found)return null
 const [,type,key]=found,id=Number(key)
 return lists[type][id-(type==='match'?1:0)]?{type,id}:null
}
function environmentState({season,time,weather,manual,minute}){
 return manual?{season,weather,minute}:{season,weather,time}
}
export function visitSession(nav,climate,camera){
 const key='campus:'+document.title+':'+location.pathname
 let previous=null,anchor='',restoring=false
 const capture=()=>({anchor,view:nav.snapshot(),sky:environmentState(climate.state)})
 function link(hash){
  anchor=hash
  if(hash===location.hash)return
  try{history.replaceState(null,'',location.pathname+location.search+hash)}
  catch{/* Some file viewers prohibit rewriting an address. */}
 }
 function save(){
  if(restoring)return
  const {sensitivity,fov,bob,footsteps}=nav.preferences
  const record={...capture(),hash:location.hash,previous,
   settings:{sensitivity,fov,bob,footsteps,quality:document.getElementById('quality').value}}
  try{sessionStorage.setItem(key,JSON.stringify(record))}catch{
   try{history.replaceState({campus:record},'')}catch{}
  }
 }
 function apply(record,graphics=false){
  if(!record?.sky||typeof record.anchor!=='string'||!readStart(record.anchor)||!nav.restore(record.view))return false
  climate.set(record.sky)
  if(graphics&&record.settings){
   const {sensitivity,fov,bob,footsteps,quality}=record.settings
   const p=nav.preferences
   if(Number.isInteger(sensitivity)&&sensitivity>=30&&sensitivity<=200)p.sensitivity=sensitivity
   if(Number.isInteger(fov)&&fov>=48&&fov<=88)p.fov=fov
   if(typeof bob==='boolean')p.bob=bob
   if(typeof footsteps==='boolean')p.footsteps=footsteps
   if(['auto','eco','high'].includes(quality))document.getElementById('quality').value=quality
   if(record.previous?.view?.pose)previous=record.previous
  }
  link(record.anchor||'')
  return true
 }
 function reload(){
  if(performance.getEntriesByType('navigation')[0]?.type!=='reload')return false
  restoring=true
  try{
   let record=history.state?.campus
   try{record=JSON.parse(sessionStorage.getItem(key))||record}catch{}
   return record?.hash===location.hash&&apply(record,true)
  }catch{return false}
  finally{restoring=false}
 }
 function point(type,id){
  switch(type){
   case 'home':nav.home();break
   case 'place':if(!nav.visit(id))return false;break
   case 'walk':nav.follow(id);break
   case 'shot':nav.guide(id);break
   case 'match':{
    const [eye,look,fov]=matches[id-1]
    const ratio=Math.min(1,Math.max(.49,camera.aspect/(16/9)))
    nav.view(eye,look,Math.min(94,Math.atan(Math.tan(fov*Math.PI/360)/ratio)*360/Math.PI))
    break
   }
   case 'pin':if(!nav.land(id.x,id.z,nav.s.yaw,0,0))return false;break
   default:return false
  }
  return true
 }
 function arrive(type,id,remember=true){
  if(type!=='pin'&&type!=='home'&&!readStart('#'+type+'='+id))return false
  const last=remember?capture():null
  if(!point(type,id))return false
  if(last&&!(type==='home'&&last.view.pose.home))previous=last
  link(lists[type]?'#'+type+'='+id:'')
  return true
 }
 function fromLink(initial=false){
  if(initial&&reload())return 'resumed'
  const dest=readStart(location.hash)
  if(!dest)return false
  return arrive(dest.type,dest.id,!initial)
 }
 function undo(){
  const last=previous
  previous=null
  return !!last&&apply(last)
 }
 function syncTour(){
  const {mode,route,step}=nav.s
  if(mode==='tour')link(route>=0?'#walk='+route:'#shot='+step)
 }
 function share(){
  if(!/^https?:$/.test(location.protocol)||!anchor&&!nav.s.home)return
  const {type,id}=readStart(anchor)
  const name=type==='home'?'鸟瞰全景':type==='match'?'对照机位 '+id:
    type==='shot'?tour[id][0]:lists[type][id].name
  return {name,url:location.origin+location.pathname+anchor}
 }
 return {arrive,save,fromLink,undo,syncTour,share,canUndo:()=>!!previous}
}

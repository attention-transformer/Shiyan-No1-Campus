import {choices} from './weather.js'
import {clockText} from './sun.js'
import {cameraFeedback,notify} from './hud.js'

export function photoName(state,stamp){
 const time=state.manual?clockText(state.minute).replace('∶','时')+'分':choices.time[state.time]
 return ['十堰一中',choices.season[state.season],time,choices.weather[state.weather],stamp].join('_')+'.png'
}

export function capturePhoto(renderer,climate,draw,resize){
 let busy=false
 return function shoot(){
  if(busy)return
  const name=photoName(climate.state,Date.now())
  busy=true
  cameraFeedback(true)
  function finish(blob){
   if(!busy)return
   busy=false
   cameraFeedback(false)
   if(blob){
    try{
     const link=document.createElement('a')
     link.download=name
     const url=link.href=URL.createObjectURL(blob)
     setTimeout(()=>URL.revokeObjectURL(url),20000)
     link.click()
     notify('已生成无界面照片')
     return
    }catch{/* The browser may refuse the download. */}
   }
   notify('生成照片失败，请稍后再试')
  }
  try{
   const scale=Math.min(3840/innerWidth,2160/innerHeight)
   renderer.setPixelRatio(Math.max(scale,renderer.getPixelRatio()))
   draw(0)
   renderer.domElement.toBlob(finish,'image/png')
  }catch{finish(null)}
  finally{resize();draw(0)}
 }
}

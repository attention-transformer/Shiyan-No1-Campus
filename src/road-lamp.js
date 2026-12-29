import {lamps} from './site.js'
import {metal,bulbs} from './geometry.js'

export function swanNeck(p,height=6.479){
 const grey='#9a9f9e'
 p.cyl(0,height*.5-.291,0,.055,height+.732,grey,metal)
 p.cyl(0,.277,0,.098,1.23,'#81867c',metal)
 let prev=[0,height,0]
 for(let j=1;j<=6;j++){
  const t=j*1.32/6,u=[0,height+.499*Math.sin(t),.499*(1-Math.cos(t))]
  p.beam(prev,u,.056,grey);prev=u
 }
 p.beam(prev,[0,height+.804,1.573],.052,grey)
 p.ball(0,height+.859,1.849,.344,.155,.931,'#c3c7c5',metal,true,0,-.229)
 p.ball(0,height+.821,1.864,.237,.127,.76,'#fbf5db',bulbs,false,0,-.229)
 const [x,z]=p.f(0,1.786);lamps.push([x,p.y+height+.82,z])
 p.block(0,0,.193,.193,-.34,height+.64)
}

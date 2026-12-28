() => {
 const {gym,south,roads,levelAt,walkable,obstacle,base}=campus.site
 const along=k=>route(base,campus.nav.trails[k].points)
 function route(frame,points){
   const pts=points.map(([u,v])=>frame(u,v))
   let fails=[],steps=0,worst=0,count=0
   let last=levelAt(...pts[0])
   for(let i=1;i<pts.length;i++){
    let [a,b]=pts[i-1],[c,d]=pts[i]
    const N=Math.ceil(Math.hypot(c-a,d-b)/.082)
    for(let k=1;k<=N;k++){
     count++
     let x=a+(c-a)*k/N,z=b+(d-b)*k/N,y=levelAt(x,z)
     let rise=Math.abs(last-y)
     if(rise>=.12)steps++
     if(!walkable(x,z,last)){
      let q=obstacle(x,z,y)
      if(fails.length<6)fails.push([+x.toFixed(2),+z.toFixed(2),+last.toFixed(2),+y.toFixed(2),q?.type||'edge',q?.f.x])
     }
     worst=Math.max(worst,rise);last=y
    }
   }
   return {count,steps,worst:+worst.toFixed(3),fails}
 }
 return {
  residence:route(south,[[78.3,26.71],[99.6,26.71]]),
  archway:route(south,[[-38.3,41.414],[-60.98,36.93],[-68.05,35.51]]),
  pitchGym:route(gym.at(0,-26.5,Math.PI),[[0,28],[0,5.77],[15.78,5.77],[15.78,3.21],[3.5,3.21]]),
  oldGym:route(gym,[[.32,61.75],[.32,45.56],[16.91,45.56],[16.91,29.7],[2,29.7]]),
  oldGymLeft:route(gym,[[.32,61.75],[.32,45.56],[-16.91,45.56],[-16.91,29.7],[-2,29.7]]),
  gallery:route(base,[[-68.7,-44],[-68.7,-56.4],[-82.1,-56.4],[-82.1,-60.16],[-70.9,-60.16],[-70.9,-63.18],[-116,-63.18]]),
  seats:route(base,[[-68.7,-46],[-68.7,-55.14],[-63.77,-55.14],[-63.77,-53.29],[-36.01,-53.29],[-36.01,-65]]),
  front:route(base,[[20.44,-46],[20.44,-50.38],[30.83,-50.38],[30.83,-53.3]]),
  gate:route(south,[[-34,119],[-34,89],[-35,83],[-40,76]]),
  slope:route(base,roads[1].pts),
  approach:route(base,roads[0].pts.slice(0,13)),
  upper:along(9),exit:along(16),woodland:along(12),sideEntrance:along(17),court:along(18),
  autumn:along(19),glass:along(20),pingPong:along(21),path:along(22),
  sliding:along(23),wisdom:along(24),flowers:along(25),shelter:along(26),
  spring:along(27),lot:along(28),terrace:along(29),
  deckToField:route(base,[[-90.111,36.92],[-86.414,36.92],[-86.414,47.605]]),
  canopyCrossing:route(south,[[62.08,-1.072],[59.324,-2.171],[59.124,-14.15],[64.028,-14.222]]),
  roof:route(base,[[-152.44,-43.638],[-144.776,-43.638],[-138.2,-43.638],[-133.305,-43.638],[-123,-43.638]]),
  square:route(south,[[5,45],[5,27],[5,-8],[9.37,-13.13],[9.37,-21]])}
}

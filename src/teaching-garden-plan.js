// Image 10, clarified on 27 December: one lawn with a very narrow
// winding footpath. Plant placement and bends are illustrative.
export const lawnBounds=[-78.361,-55.77,-23.866,17.956]
export const walkWidth=1.103
const control=[
 [-66.554,19.795],[-66.455,16.669],[-65.162,12.17],[-65.292,8.544],
 [-68.606,4.081],[-69.386,.62],[-68.546,-2.815],[-65.297,-7.231],
 [-64.477,-10.876],[-65.33,-14.04],[-68.734,-17.642],[-71.222,-20.666],[-72.11,-25.192]
]
// Same spline for the map, the narrow physical strip and the camera.
function trail(knots){
 const result=[]
 for(let i=0;i<knots.length-1;i++){
   const a=knots[Math.max(0,i-1)],b=knots[i],c=knots[i+1],d=knots[Math.min(i+2,knots.length-1)]
   for(let j=0;j<12;j++){
     const t=j/12
     result.push(b.map((x,k)=>x+.5*t*(c[k]-a[k]+t*(2*a[k]-5*x+4*c[k]-d[k]+t*(3*(x-c[k])+d[k]-a[k])))))
   }
 }
 return result.concat([knots.at(-1)])
}
export const throughGrass=trail(control)
export const smallTrees=[
 [-73.806,10.024,5.445,0],[-59.595,5.636,6.422,0],
 [-72.874,-7.06,5.891,0],[-60.442,-17.344,4.843,1]
]
export const flowers=[
 [-71.676,12.664,1.228],[-61.36,9.284,1.131],[-75.117,2.647,.871],[-66.442,.014,.916],
 [-59.187,-3.349,1.361],[-74.642,-10.662,1.103],[-69.227,-11.52,1.278],[-61.913,-16.229,.932],
 [-63.347,-21.364,.764],[-74.917,-18.59,.895],[-69.594,6.688,.627]
]
export function paintGarden(g,map){
 const [l,r,t,b]=lawnBounds
 g.save()
 g.fillStyle=map?'#a4c383':'#6b8b49';g.fillRect(l,t,r-l,b-t)
 g.beginPath()
 for(const [x,z] of throughGrass)g.lineTo(x,z)
 g.strokeStyle=map?'#fff4db':'#b5ada1';g.lineWidth=walkWidth;g.lineCap='round';g.lineJoin='round';g.stroke()
 g.restore()
}

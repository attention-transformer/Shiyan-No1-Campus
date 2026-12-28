// Nine oblique views of the built geometry approximate diffuse sky access.
// A shear projects a point onto the ground along the sky ray, retaining
// its altitude as depth. A point and any blocker above it on the same ray
// must therefore have exactly the same two image coordinates.
export const skyBounds={width:768,depth:672,cx:-18,cz:65,top:90,bottom:-32};
export const directions=Array.from({length:9},(_,i)=>{
  const angle=(i<6?i:2*(i-6)+.55)*Math.PI/3+.17;
  const elevation=(i<6?34:64)*Math.PI/180;
  const slope=1/Math.tan(elevation);
  return [Math.cos(angle)*slope,Math.sin(angle)*slope,i%3,Math.floor(i/3)];
});
export function domeProjection([dx,dz]){
  const {width,depth,cx,cz,top,bottom}=skyBounds;
  return [
    2/width,-2*dx/width,0,-2*cx/width,
    0,2*dz/depth,-2/depth,2*cz/depth,
    0,-2/(top-bottom),0,(top+bottom)/(top-bottom),
    0,0,0,1
  ];
}
export function skyProjection([x,y,z],[dx,dz,u,v]){
  const {width,depth,cx,cz,top,bottom}=skyBounds;
  return [(u+.5+(x-y*dx-cx)/width)/3,(v+.5-(z-y*dz-cz)/depth)/3,(top-y)/(top-bottom)];
}

// Horizontal coordinates and distances use metres. Angles use radians.
// A frame maps local (u,v) onto site (x,z). Its inverse is frame.back.
export const PI=Math.PI,TAU=2*PI, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export const mix=(a,b,t)=>a+(b-a)*t
export function smooth(a,b,v){let t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
export function random(seed){return ()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}}
export function frame(x=0,z=0,a=0){
 const c=Math.cos(a),s=Math.sin(a)
 const f=(u=0,v=0)=>[x+c*u-s*v,z+s*u+c*v]
 f.back=(u,v)=>[c*(u-x)+s*(v-z),c*(v-z)-s*(u-x)]
 f.at=(u,v,angle=0)=>frame(...f(u,v),a+angle)
 return Object.assign(f,{x,z,a,c,s})
}

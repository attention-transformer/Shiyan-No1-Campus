// Periodic density and erosion fields. One copy serves the entire atmosphere,
// with a second, differently oriented detail octave. No photographs or cubemap.
function random(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
}
export function cloudCells(size=96){
  const depth=size/2,n=size*size*depth;
  const data=new Uint8Array(n*4),acc=new Float32Array(n);
  const r=random(780512);
  const smooth=t=>t*t*(3-2*t);
  const lerp=(x,y,w)=>x+(y-x)*w;
  function noise(bands,amount) {
    const side=bands,top=bands/2;
    const grid=new Float32Array(side*side*top);
    for(let i=0;i<grid.length;i++)grid[i]=r();
    const phase=Array.from({length:size},(_,i)=>{
      const u=i*side/size,a=Math.floor(u);
      return [a,(a+1)%side,smooth(u-a)];
    });
    let k=0;
    for(let z=0;z<depth;z++){
      const a=phase[z][0]*side*side,b=(phase[z][1]%top)*side*side;
      for(let y=0;y<size;y++){
        const u=phase[y][0]*side,v=phase[y][1]*side;
        for(let x=0;x<size;x++,k++){
          const m=phase[x][0],p=phase[x][1],t=phase[x][2];
          const i=lerp(grid[a+u+m],grid[a+u+p],t),j=lerp(grid[a+v+m],grid[a+v+p],t);
          const o=lerp(grid[b+u+m],grid[b+u+p],t),s=lerp(grid[b+v+m],grid[b+v+p],t);
          acc[k]+=lerp(lerp(i,j,phase[y][2]),lerp(o,s,phase[y][2]),phase[z][2])*amount;
        }
      }
    }
  }
  function pack(channel){
    for(let i=0;i<n;i++)data[4*i+channel]=Math.max(0,Math.min(255,Math.round(acc[i]*255)));
    acc.fill(0);
  }
  // Rasterize bounded cells instead of searching 27 neighbours per sample.
  function cellLayer(g,weight){
    const unit=size/g,falloff=1/(.905*unit);
    const field=new Float32Array(n);
    for(let a=0;a<g;a++)for(let b=0;b<g;b++)for(let c=0;c<g/2;c++){
      const x=(a+r())*unit,y=(b+r())*unit,z=(c+r())*unit;
      for(let k=Math.ceil(z-unit);k<=z+unit;k++){
        const dz=(k-z)*falloff,Z=(depth+k)%depth*size*size;
        for(let j=Math.ceil(y-unit);j<=y+unit;j++){
          const dy=(j-y)*falloff,dd=dz*dz+dy*dy;
          if(dd>1)continue;
          const id=Z+(size+j)%size*size;
          for(let i=Math.ceil(x-unit);i<=x+unit;i++){
            const dx=(i-x)*falloff;
            const t=1-dd-dx*dx,idx=id+(size+i)%size;
            if(t>field[idx])field[idx]=t;
          }
        }
      }
    }
    for(let k=0;k<n;k++)acc[k]+=weight*(1-Math.sqrt(1-field[k]));
  }
  noise(6,.565);noise(12,.267);noise(24,.12);noise(48,.048);pack(0);
  cellLayer(12,.69);cellLayer(24,.31);pack(1);
  noise(24,.55);noise(48,.32);noise(72,.13);pack(2);
  cellLayer(32,.71);cellLayer(48,.29);pack(3);
  return {data,size,depth};
}

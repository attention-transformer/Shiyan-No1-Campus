import {seed} from './topography.js';

// Each cluster is generated once. R carries lightness, GB two components
// of a bent leaf normal, A the silhouette. A smaller leaf blade fills a
// larger distant twig. An atlas cell is chosen from the physical spread.
export function buildLeafField(size=384,autumn=false){
  if(!Number.isInteger(size)||size%2!==0||size<64)throw RangeError("Expected an even cell of at least 64 pixels");
  const stride=size*2,data=new Uint8Array(stride*stride*4);
  const limit=x=>Math.min(255,Math.max(0,x+.5|0));
  for(let k=0;k<4;k++){
    const r=seed(14567+k*751),cx=size*(k%2+.5),cy=size*((k>>1)+.5);
    const ratio=size/384;
    const small=k<2,heads=[42,23,14,7][k],bladeSize=[16.3,23.5,39.4,61.8][k]*ratio;
    const polar=Math.PI*2*r();
    function store(x,y,value,nx,nz,alpha){
      const i=4*((x|0)+(y|0)*stride);
      if(Math.abs(x-cx)>size*.494||Math.abs(y-cy)>size*.494)return;
      if(alpha<.98&&data[i+3]>alpha*255)return;
      data[i]=limit(value);data[i+1]=limit(128+nx*114);
      data[i+2]=limit(128+nz*114);data[i+3]=limit(alpha*255);
    }
    // Narrow twigs under the leaves, slightly kinked at each node.
    function stem(x,y,u,v,w){
      const n=Math.ceil(Math.hypot(x-u,y-v)*1.55);
      for(let i=0;i<=n;i++){
        const p=i/n,X=x+(u-x)*p,Y=y+(v-y)*p;
        const strength=.92-.29*p;
        store(X,Y,71,.18,.34,strength);
        if(w*ratio>1.2)store(X+.95,Y,80,.2,.4,strength*.8);
      }
    }
    function leaf(x,y,a,scale,tint){
      const L=scale*bladeSize,c=Math.cos(a),s=Math.sin(a);
      const W=L*((autumn?.448:.18)+r()*(autumn?.13:.152));
      const turn=(r()-.5)*.97,lean=(r()-.5)*1.46;
      const hue=tint*(.73+r()*.51),shine=r()*.42+.54;
      const endX=x+c*L,endY=y+s*L;
      const left=Math.floor(Math.min(x,endX)-Math.abs(s)*W-1);
      const top=Math.floor(Math.min(y,endY)-Math.abs(c)*W-1);
      const right=Math.max(x,endX)+Math.abs(s)*W+1,base=Math.max(y,endY)+Math.abs(c)*W+1;
      for(let j=top;j<base;j++)for(let i=left;i<right;i++){
        const dx=i+.5-x,dy=j+.5-y;
        const along=dx*c+dy*s,t=along/L;
        if(t<=0||t>=1)continue;
        const q=(dy*c-dx*s)/W,k=Math.abs(q);
        let extent=(1-t)*t*(4.62-1.27*t);
        if(autumn){
          // Serrated and lobed: broad silhouette at the shoulder.
          const lobe=Math.max(1-Math.abs(t-.58)*5.52,.70-Math.abs(t-.29)*5.14);
          extent=Math.max(lobe,Math.min(t*2.52,(1-t)*1.14))*(.91+.08*Math.cos(t*53));
        }
        const alpha=(extent-k)*W+.5;
        if(alpha<=0)continue;
        const ridge=Math.max(0,1-k*W*1.95),side=q<0?-1:1;
        const facing=lean+side*(.51-.34*k);
        const axial=turn+(t-.5)*.77;
        const lit=(.84+.25*t-.094*k+.18*ridge+side*.073)*hue;
        const nx=shine*(c*axial-s*facing),ny=shine*(s*axial+c*facing);
        store(i,j,lit,nx,ny,alpha);
      }
    }
    const tree=[];
    for(let j=0;j<heads;j++){
      const a=j*2.399963+polar,unit=Math.sqrt((j+.49)/heads);
      const offset=(small?.346:k===2?.266:.184)+.031*Math.sin(7*a+polar)+.043*Math.cos(4*a);
      const reach=size*unit*offset;
      const x=cx+Math.cos(a)*reach,y=cy+Math.sin(a)*reach*.96;
      const elbowX=cx+Math.cos(a+.22)*reach*.54,elbowY=cy+Math.sin(a+.22)*reach*.49;
      stem(cx,cy,elbowX,elbowY,1.6);stem(elbowX,elbowY,x,y,.9);
      const val=156+24*unit+35*(y-cy)/size+39*r();
      const axes=[3,3,2,1][k];
      for(let arm=0;arm<axes;arm++){
        const deg=a+.926*(arm-.5*(axes-1))+.58*(r()-.5);
        const gain=.66+r()*.438,d=Math.min(size*.193,bladeSize*(small?1.61:1.38))*gain;
        const u=x+Math.cos(deg)*d,v=y+Math.sin(deg)*d;
        stem(x,y,u,v,.83);
        tree.push([x,y,u,v,deg,val*(.86+.22*r())]);
      }
    }
    for(const [x,y,u,v,deg,tint] of tree){
      const m=[7,7,6,7][k];
      for(let j=0;j<m;j++){
        const t=(j+r()*.48)/(m-.25),a=deg+(j===m-1?.13:(j%2===0?1:-1)*(.39+1.035*r()));
        leaf(x+(u-x)*t,y+(v-y)*t,a,.61+.53*r(),tint);
      }
    }
    // Dilate RGB into the first transparent ring. Bilinear samples at
    // silhouettes must not interpolate towards a black or bent normal.
    for(let j=cy-size*.5+1;j<cy+size*.5-1;j++)for(let i=cx-size*.5+1;i<cx+size*.5-1;i++){
      const id=(i+j*stride)*4;
      if(data[id+3])continue;
      const n=data[id+7]?id+4:data[id-1]?id-4:data[id+stride*4+3]?id+stride*4:data[id-stride*4+3]?id-stride*4:0;
      if(n){data[id]=data[n];data[id+1]=data[n+1];data[id+2]=data[n+2]}
      else{data[id]=151;data[id+1]=128;data[id+2]=128}
    }
  }
  return {data,width:stride,height:stride};
}

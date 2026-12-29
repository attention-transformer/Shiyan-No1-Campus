import {drawBase} from './ground.js'
import {drawWisdomPond,poolOrigin} from './wisdom-plan.js'
import {buildings,trees,TAU,south,entry,northGate,gym,clamp,safePoint} from './site.js'
import {garage,portal,jambs} from './garage-plan.js'
import {lotRim} from './lot-plan.js'
import {area,stops} from './navigation.js'
const $=id=>document.getElementById(id)
function drawSite(){
 const c=document.createElement('canvas');c.width=2160;c.height=1920
 const g=c.getContext('2d');g.scale(3,3);g.translate(360,240)
 g.fillStyle='#cedfc5';g.fillRect(-360,-240,720,640)
 drawBase(g,true)
 for(const [x,z,h,t] of trees){
  g.fillStyle=['#83b17a','#acbf6b','#cbb79a','#729f73'][t]||'#92ad60'
  g.beginPath();g.arc(x,z,h*.34,0,TAU);g.fill()
 }
 for(const {f,w,d} of buildings){
  g.save();g.translate(f.x,f.z);g.rotate(f.a)
  g.fillStyle='#b1a188';g.fillRect(-w/2+1,-d/2+2.7,w,d)
  g.fillStyle='#fffbef';g.strokeStyle='#948b7e';g.lineWidth=.77
  g.fillRect(-w/2,-d/2,w,d);g.strokeRect(-w/2,-d/2,w,d);g.restore()
 }
 g.fillStyle='#9f755b';g.save();g.translate(...entry());g.rotate(entry.a);g.fillRect(-6.77,-.3,13.54,3.35);g.restore()
 g.save();g.translate(...northGate());g.rotate(northGate.a);g.fillRect(-7.5,-.9,3.57,1.8);g.fillRect(4.94,-.82,12.1,1.64)
 g.fillStyle='#386b83';g.fillRect(-6.91,-6.08,2.88,5.22);g.restore()
 g.fillStyle='#c9c5bc';g.strokeStyle='#aa9d88';g.beginPath()
 g.moveTo(-136,33.5);for(const [x,z] of lotRim)g.lineTo(x,z)
 g.lineTo(-88,33.5);g.closePath();g.fill()
 g.fillStyle='#efe8d5';g.fillRect(garage.west,garage.front,garage.east-garage.west,.7)
 g.fillStyle='#315462';g.fillRect(portal.left,garage.front,portal.width,1.48)
 g.fillStyle='#d1bf9d';for(const x of jambs)g.fillRect(x-garage.pier/2,garage.front,garage.pier,1.51)
 g.save();g.translate(...gym());g.rotate(gym.a);g.fillStyle='#559b9f'
 g.fillStyle='#ebe0c8';g.fillRect(-26.93,-21.98,2.241,41.03);g.fillRect(-26.91,16.93,7.968,2.146);g.fillRect(-21.148,18.94,2.185,14.68);g.fillRect(-18.974,31.567,4.049,15.81);g.fillRect(19.23,-30.57,3.836,86.11)
 drawWisdomPond(g);g.restore()
 return c
}
const labels=[
 ['北校门',...northGate()],['高三部鱼池',-242,-33],['智苑鱼塘',...gym(...poolOrigin)],['林荫坡道',9.1,108.52],
 ['南校门',...entry(0,12)],['教学广场',...south(5,0)],['北区广场',-194,-68],['足球场',0,0],['体育中心',-115,-22],['体育馆',41.75,94.65],
 ['看台',0,-61],['科技楼',...south(0,-41)],['秋实园',-184,-4],['雕塑',...south(4.35,57.65)],['水池',...south(3,87)],['春华园',...south(54,70)],
 ['高三侧入口',-196.4,18.5],['高三正入口',-152,30],['地下车库',-110.5,38.9],['北门坡道',-288.1,-74.05],['球场入口',-139.6,-43.8],
 ['连廊',...gym(21.1,6)],['乒乓球馆',...gym(-22.49,-7)],['小卖部',...south(60.59,-4.16)],['楼间花园',...south(-67.3,1.31)],['旧楼公告栏',62.94,230.22],
 ['北区教学楼',-216,-118],['阶梯',-57,-57],['网球场',-130,-93],['羽毛球场',-112,-57],['尖顶楼',...south(-43.3,30.41)],['林中红顶',-57,108],['弧形楼',...south(-64.5,49)],['生活区',...south(100,23)]
]
export function createMap(nav,onLand){
 const base=drawSite(),radar=$('radar'),mini=radar.getContext('2d'),map=$('map'),g=map.getContext('2d'),dlg=$('atlas')
 const v={x:-22,z:64,k:1,scale:1,w:0,h:0}
 let dest=null,lastMini=null
 const project=(x,z)=>[(x-v.x)*v.scale+v.w/2,(z-v.z)*v.scale+v.h/2]
 const world=(a,b)=>[(a-v.w/2)/v.scale+v.x,(b-v.h/2)/v.scale+v.z]
 function cursor(ctx,x,y,rotation,r){
   ctx.save();ctx.translate(x,y);ctx.rotate(rotation)
   const grad=ctx.createRadialGradient(0,0,1,0,0,4*r);grad.addColorStop(0,'#004fd0a0');grad.addColorStop(1,'#0056cf00')
   ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,4*r,-2.15,-.97);ctx.fill()
   ctx.fillStyle='#0053d9';ctx.strokeStyle='#fff';ctx.lineJoin='round';ctx.lineWidth=.24*r
   ctx.beginPath();ctx.moveTo(0,-r*1.3);ctx.lineTo(r*.78,r*.86);ctx.lineTo(0,r*.51);ctx.lineTo(-r*.78,r*.86);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore()
 }
 function current(){
  const s=nav.s
  return s.mode==='orbit'?[s.look[0],s.look[2]]:[s.x,s.z]
 }
 function trace(ctx,xy){
   const s=nav.s
   if(s.mode!=='tour'||s.route<0)return
   const trail=nav.trails[s.route]
   ctx.save();ctx.strokeStyle='#075ad7';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=5
   ctx.beginPath();trail.points.forEach(([a,b],i)=>i?ctx.lineTo(...xy(a,b)):ctx.moveTo(...xy(a,b)))
   ctx.stroke();ctx.restore()
 }
 function update(){
  const [x,z]=current(),k=nav.s.mode==='walk'?2.21:nav.s.mode==='fly'?1.17:.79
  const {yaw,route}=nav.s
  if(lastMini&&lastMini.x===x&&lastMini.z===z&&lastMini.yaw===yaw&&lastMini.k===k&&lastMini.route===route)return
  lastMini={x,z,yaw,k,route}
  mini.fillStyle='#c9dcbf';mini.fillRect(0,0,410,252)
  mini.drawImage(base,205-(360+x)*k,126-(240+z)*k,720*k,640*k)
  trace(mini,(a,b)=>[205+(a-x)*k,126+(b-z)*k])
  cursor(mini,205,126,nav.s.yaw,16)
  if(dlg.open)draw()
 }
 function draw(){
  const W=map.clientWidth,B=map.clientHeight,d=Math.min(2,devicePixelRatio)
  if(!W||!B)return
  v.w=W;v.h=W<460&&B>207?B-55:B;v.scale=Math.min(W/650,v.h/545)*v.k
  if(map.width!==Math.round(W*d)||map.height!==Math.round(B*d)){map.width=Math.round(W*d);map.height=Math.round(B*d)}
  g.setTransform(d,0,0,d,0,0)
  g.fillStyle='#d6e5cc';g.fillRect(0,0,W,B)
  g.drawImage(base,...project(-360,-240),720*v.scale,640*v.scale)
  trace(g,project)
  g.lineJoin='round';g.textAlign='center';g.textBaseline='middle'
  const used=[],size=W<480?11:13,northX=W<460?W-52:0
  g.font='600 '+size+'px "Microsoft YaHei",sans-serif'
  for(let [name,a,b] of labels){
    const [anchor,z]=project(a,b),w=g.measureText(name).width+8
    if(anchor<0||anchor>W||z<9||z>B-8)continue
    const x=clamp(anchor,w/2,W-w/2)
    if(x+w/2>W-154&&z>B-70||Math.abs(x-northX-25)<22+w/2&&z<47||x-w/2<106&&z>B-37)continue
    if(used.some(([X,Z,m])=>Math.abs(X-x)<(m+w)/2&&Math.abs(z-Z)<size+8))continue
    used.push([x,z,w]);g.strokeStyle='#ffffffea';g.lineWidth=3;g.strokeText(name,x,z);g.fillStyle='#16334b';g.fillText(name,x,z)
  }
  cursor(g,...project(...current()),nav.s.yaw,10)
  if(dest){
    const [x,y]=project(dest.x,dest.z);g.beginPath();g.arc(x,y,7,0,TAU);g.lineWidth=3;g.fillStyle='#d5341c';g.strokeStyle='#fff';g.fill();g.stroke()
  }
  g.save();g.translate(northX,0)
  g.fillStyle='#244d3f';g.font='600 12px "Microsoft YaHei"';g.fillText('北',26,19)
  g.beginPath();g.moveTo(12,40);g.lineTo(36,28);g.lineTo(33,39);g.closePath();g.fill();g.restore()
  const l=[1,2,5,10,20,50,100].filter(q=>q*v.scale<=89).at(-1)||1
  g.fillStyle='#142d26';g.fillRect(14,B-14,l*v.scale,2);g.textAlign='left';g.fillText(l+' m',14,B-24)
 }
 function choose(p,i){
  if(!p){
   const [x,z]=i,xy=safePoint(x,z,9)
   if(!xy)return clearSelection('此处无法步行，请选校内道路或广场')
   dest={x:xy[0],z:xy[1],name:area(...xy)+(xy[0]===x&&xy[1]===z?' · 自选位置':' · 附近可走的位置')}
  }else{
   dest={...p,index:i}
   let [a,b]=project(p.x,p.z)
   if(a<30||a>v.w-30||b<30||b>v.h-50){v.x=p.x;v.z=p.z}
  }
  $('selection').textContent=dest.name;$('land').disabled=false
  for(const b of $('list').children)b.setAttribute('aria-pressed',!!p&&Number(b.dataset.id)===i)
  draw()
 }
 function clearSelection(message='选地点，或点击地图自由落点'){
   dest=null
   $('selection').textContent=message
   $('land').disabled=true
   for(const b of $('list').querySelectorAll('[aria-pressed=true]'))b.setAttribute('aria-pressed','false')
   draw()
 }
 function filter(){
   const list=$('list'),query=$('query').value.trim().toLowerCase()
   list.replaceChildren()
   stops.forEach((p,i)=>{
    if(!(p.name+p.hint).toLowerCase().includes(query))return
    const b=document.createElement('button');b.textContent=p.name;b.dataset.id=i;b.setAttribute('aria-pressed',dest?.index===i)
    b.onclick=()=>choose(p,i);b.ondblclick=land;list.append(b)
   })
   const empty=!list.childElementCount
   if(empty)list.textContent='没有匹配地点，试试「球场」'
   if(empty||dest&&(!Number.isInteger(dest.index)||!list.querySelector('[data-id="'+dest.index+'"]')))
     clearSelection(empty?'请更换搜索词或在地图选点':'请重新选点')
   else if(!dest)$('selection').textContent=query?'请选择搜索结果':'选地点，或点击地图自由落点'
 }
 function land(){
   if(!dest)return
   if(!onLand(dest))clearSelection('这里暂时无法落脚，请另选道路或广场')
 }
 function reset(){Object.assign(v,{x:-24,z:65,k:1});draw()}
 function open(){
  nav.clear();dest=null;$('query').value='';$('selection').textContent='选地点，或点击地图自由落点';$('land').disabled=true
  fingers.clear();filter();dlg.showModal();reset()
 }
 function zoom(m,x=v.w/2,z=v.h/2){
  const [a,b]=world(x,z)
  v.k=clamp(v.k*m,1,9);v.scale=Math.min(v.w/650,v.h/545)*v.k
  const [p,q]=world(x,z);v.x+=a-p;v.z+=b-q
  if(v.k===1)return reset()
  draw()
 }
 $('mapin').onclick=()=>zoom(1.5);$('mapout').onclick=()=>zoom(1/1.5);$('mapreset').onclick=reset
 $('land').onclick=land;$('query').oninput=filter
 $('query').onkeydown=e=>{
  if(e.isComposing||e.keyCode===229)return
  if(e.key==='Escape'&&e.target.value){
   e.preventDefault();e.target.value='';filter()
  }
  if(e.key==='Enter'){
   e.preventDefault()
   const b=$('list').querySelector('button')
   if(b){b.click();$('land').focus()}
  }
 }
 const fingers=new Map()
 let drag=false,dist=0,start
 const distance=()=>{const [[x,z],[a,b]]=[...fingers.values()];return Math.hypot(x-a,z-b)}
 map.onwheel=e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-240,240)*.0023),e.offsetX,e.offsetY)}
 map.onpointerdown=e=>{
  if(fingers.size>=2)return
  map.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.offsetX,e.offsetY])
  if(fingers.size===1){drag=false;start=[e.offsetX,e.offsetY]}else{drag=true;dist=distance()}
 }
 map.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return
  const [x,z]=fingers.get(e.pointerId),a=e.offsetX,b=e.offsetY;fingers.set(e.pointerId,[a,b])
  if(fingers.size>1){
   const d=distance(),[[x1,y1],[x2,y2]]=[...fingers.values()]
   if(dist>3&&d>3){
    // Pan by the midpoint delta, then zoom around the current midpoint.
    v.x-=(a-x)*.5/v.scale;v.z-=(b-z)*.5/v.scale
    zoom(d/dist,(x1+x2)/2,(y1+y2)/2)
   }
   dist=d;return
  }
  if(!drag&&Math.hypot(a-start[0],b-start[1])<4)return
  drag=true;v.x=clamp(v.x-(a-x)/v.scale,-340,304);v.z=clamp(v.z-(b-z)/v.scale,-192,355);draw()
 }
 map.onpointerup=e=>{if(fingers.delete(e.pointerId)&&!drag)choose(null,world(e.offsetX,e.offsetY))}
 map.onlostpointercapture=map.onpointercancel=e=>{if(fingers.delete(e.pointerId))drag=true}
 dlg.addEventListener('close',()=>fingers.clear())
 addEventListener('blur',()=>fingers.clear())
 addEventListener('resize',()=>fingers.clear())
 map.onkeydown=e=>{
  if(e.key==='Enter')land()
  if(e.key==='+'||e.key==='='||e.key==='-'){e.preventDefault();zoom(e.key==='-'?1/1.5:1.5)}
  if(!e.key.startsWith('Arrow'))return
  const [x,z]=dest?[dest.x,dest.z]:current(),step=e.shiftKey?10:1
  e.preventDefault();choose(null,[x+step*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),z+step*((e.key==='ArrowDown')-(e.key==='ArrowUp'))])
 }
 return {open,update,draw}
}

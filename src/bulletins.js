// Each picture here is an interface-free shot from this reconstruction.
// D62 / M605 / M802 constrain the framed portrait format. The pages are
// campus picture captions, not purported transcriptions of the notices.
import * as T from 'three'
import {metal,mat,paint} from './geometry.js'
import a from '../assets/prints/3.jpg'
import b from '../assets/prints/6.jpg'
import c from '../assets/prints/10.jpg'
import d from '../assets/prints/15.jpg'
import e from '../assets/prints/17.jpg'
import f from '../assets/prints/20.jpg'
import g from '../assets/prints/21.jpg'
import h from '../assets/prints/25.jpg'
import i from '../assets/prints/26.jpg'
import j from '../assets/prints/28.jpg'
import k from '../assets/prints/41.jpg'
import l from '../assets/prints/43.jpg'
import m from '../assets/prints/44.jpg'
import n from '../assets/prints/main.jpg'
const names=['弧形楼','天文圆顶','园中水池','田径场','看台','体育中心','屋顶球场','北区广场','北区教学楼','北校门','高三部鱼池','浑天仪','日晷','校园全景']
const order=[[13,0,1,5,9],[5,3,4,6,13],[10,2,11,12,7],[7,8,9,10,5],[6,4,3,5,13],[1,0,11,12,2],[2,1,10,7,0],[0,2,7,13,8]]
const subjects=['走进十堰一中','青春赛场','校园一隅','漫步北区','阳光体育','仰望星空','绿荫水岸','校园风光']
let gallery,planes=[]
const noticeFaces=[]
export function culturePanel(p,id){noticeFaces.push({p,id})}
function culturePrints(photos){
 const W=1088,H=393
 // Use renders of this model in place of photographs of identifiable
 // pupils. The short headline and frame match the Aug 2025 board.
 const sheet=paint(W*3,H,(ctx,w,h)=>{
   const layouts=[
    [['校园地标',[0,1,9,8,13,11]],['绿荫水岸',[2,10,7,12,0,1]]],
    [['校园风光',[13,9,1,12,11,2]],['体育场馆',[6,3,5,4,3,6]]],
    [['校园环境',[7,2,10,12,13,8]],['学习生活',[8,11,12,9,0,1]]]
   ]
   const txt=(s,x,y,size,c,weight=400)=>{
    ctx.font=weight+' '+size+'px "Microsoft YaHei",sans-serif'
    ctx.textAlign='center'
    ctx.fillStyle=c;ctx.fillText(s,x,y)
   }
   for(let id=0;id<3;id++){
     ctx.save();ctx.translate(W*id,0)
     const bg=ctx.createLinearGradient(0,H,W,0)
     bg.addColorStop(0,'#8ecadf');bg.addColorStop(.32,'#e8edf3')
     bg.addColorStop(.6,'#f6f9f7');bg.addColorStop(1,'#e2a9a7')
     ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
     txt('共筑文明和谐风尚   齐办人民满意高中',W*.5,48,37,'#97323a',700)
     ctx.fillStyle='#f5fafa';ctx.fillRect(26,67,W-52,H-85)
     layouts[id].forEach(([label,ids],col)=>{
       const left=44+col*509
       txt(label,left+245,101,25,'#ad3a3a',700)
       for(const s of [-1,1]){
         ctx.fillStyle='#cc9588'
         ctx.fillRect(left+245+s*152-73,89,146,2)
       }
       ids.forEach((ix,j)=>{
         const x=left+(j%3)*165,y=115+Math.floor(j/3)*123
         ctx.drawImage(photos[ix],x,y,158,93)
         txt(names[ix],x+79,y+114,16,'#465863',600)
       })
     })
     ctx.restore()
   }
 })
 sheet.anisotropy=12
 const paper=mat('#f9fcff',{map:sheet,roughness:.62,metalness:.027})
 paper.name='旧楼下 · 校园文化宣传 · 模型取景'
 const sections=[0,1,2].map(col=>{
   const geo=new T.PlaneGeometry(1,1),uv=geo.attributes.uv
   for(let k=0;k<uv.count;k++)uv.setX(k,(col+.002+.996*uv.getX(k))/3)
   return geo
 })
 for(const {p,id} of noticeFaces)p.put(sections[id],0,0,.003,3.583,1.293,1,'#ffffff',paper,false)
 noticeFaces.length=0
}
export async function printBoards(){
 const photos=await Promise.all([a,b,c,d,e,f,g,h,i,j,k,l,m,n].map(url=>new Promise((resolve,reject)=>{
  const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=url
 })))
 culturePrints(photos)
 const w=384,hp=768
 const sheet=paint(w*4,hp*2,ctx=>{
  for(let id=0;id<8;id++){
   const tone=id%3===1?'#287976':'#1a6194'
   const inset=order[id]
   ctx.save()
   ctx.translate((id%4)*w,Math.floor(id/4)*hp)
   const text=(s,x,y,px,c,weight=400)=>{
    ctx.font=weight+' '+px+'px "Microsoft YaHei",sans-serif'
    ctx.fillStyle=c;ctx.fillText(s,x,y)
   }
   ctx.fillStyle='#eff5f7';ctx.fillRect(0,0,w,hp)
   ctx.drawImage(photos[inset[0]],0,0,w,224)
   ctx.fillStyle=tone+'4d';ctx.fillRect(0,0,w,224)
   text('十堰市第一中学',17,27,15,'#ffffff')
   ctx.fillStyle='#165994b0';ctx.fillRect(0,150,w,55)
   text(subjects[id],28,193,38,'#f1f7fb',700)
   text(names[inset[0]],19,258,21,tone,700)
   text('SHIYAN NO.1 HIGH SCHOOL',183,256,12,'#688798')
   ctx.fillStyle=tone;ctx.fillRect(19,274,w-38,3)
   for(let r=0;r<4;r++){
    const left=r%2===0
    const x=left?20:150,y=293+108*r
    const which=inset[r+1]
    ctx.drawImage(photos[which],x,y,172,98)
    text('0'+(r+1),left?212:41,y+33,26,tone,700)
    text(names[which],left?212:41,y+66,17,'#2e414c',500)
    ctx.fillStyle='#5f99ac';ctx.fillRect(left?211:41,y+77,78,1)
   }
   ctx.fillStyle=tone;ctx.fillRect(0,731,w,37)
   text('十堰一中  ·  校园影像',19,755,15,'#ffffff',600)
   ctx.restore()
   const plane=new T.PlaneGeometry(1,1),uv=plane.attributes.uv
   for(let p=0;p<uv.count;p++)uv.setXY(p,(id%4+.005+.99*uv.getX(p))*.25,(1-Math.floor(id/4)+.005+.99*uv.getY(p))*.5)
   planes.push(plane)
  }
 })
 sheet.anisotropy=12
 gallery=mat('#f5fbff',{map:sheet,roughness:.496,metalness:.035})
 gallery.name='林荫坡展板 · 本项目校园取景'
}
export function board(p,i,h=1.783){
 const w=h*.516
 p.box(0,0,-.046,w+.047,h+.048,.072,'#343a3c',metal)
 p.box(0,0,-.012,w+.022,h+.018,.028,'#d4d8db',metal)
 p.put(planes[i%8],0,0,.004,w-.021,h-.027,1,'#ffffff',gallery,false)
 for(let s of [-1,1]){
  p.box(s*w*.5,0,.011,.018,h+.036,.022,'#acb9b9',metal,false)
  p.box(0,s*h*.5,.013,w+.018,.022,.022,'#bfc7c5',metal,false)
  p.box(0,s*h*.393,-.102,w*.721,.042,.086,'#525752',metal,false)
 }
}

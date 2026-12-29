(()=>{
 'use strict'
 const $=id=>document.getElementById(id)
 const $$=q=>Array.from(document.querySelectorAll(q))
 const text=(id,v)=>$(id).textContent=v
 const tag=(s,t)=>{const el=document.createElement(s);el.textContent=t;return el}
 const address=location.protocol==='file:'?'./'+encodeURIComponent('十堰一中·四季漫游 {{VERSION}}.html'):new URL('../',location.href).href
 const toward=(type,id)=>address+'#'+type+'='+id
 const pad=i=>String(i).padStart(2,'0')
 const img=i=>'data:image/webp;base64,'+images[i]
 const pressed=(el,v)=>el.setAttribute('aria-pressed',String(v))
 let rows,sources,stops,trips,images,row,view='split',trip='in',choice=0,sideBySide=false,annotation=false
 const groups={1:'北校门与长坡',9:'高三部',13:'体育馆与高一楼后花园',18:'教学区与生活区'}
 const list=[]
 const hint=$('status')
 function navigation(){
   let cluster
   for(const item of rows){
     const n=item.id
     if(groups[n]){
       $('index').append(tag('h2',groups[n]))
       cluster=document.createElement('optgroup')
       cluster.label=groups[n]
       $('picker').append(cluster)
     }
     const a=tag('a','')
     a.href='#'+n
     a.append(tag('span',pad(n)),tag('span',item.name))
     a.addEventListener('click',e=>{if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey){e.preventDefault();go(n)}})
     $('index').append(a)
     list.push(a)
     const opt=tag('option',pad(n)+'   '+item.name)
     opt.value=n;cluster.append(opt)
   }
 }
 function go(n){
  if(n<1||n>rows.length)return
  if(n===numbered()){show('split');return}
  location.hash=String(n)
 }
 // The document delivers complete pairs in reading order. A fast switch
 // invalidates the old decode. Only the selected pair can change the page.
 const waiting=new Map()
 let revision=0,retry,scheduled=0
 function receive(chunk){
  for(const [key,data] of Object.entries(chunk)){
   images[key]=data
   waiting.get(key)?.resolve()
   waiting.delete(key)
  }
 }
 function ready(key){
  if(images[key])return Promise.resolve()
  if(!Object.hasOwn(images,key)||document.readyState!=='loading')return Promise.reject(Error('图片缺失'))
  if(!waiting.has(key)){
   const entry={}
   entry.promise=new Promise((resolve,reject)=>Object.assign(entry,{resolve,reject}))
   waiting.set(key,entry)
  }
  return waiting.get(key).promise
 }
 function stream(){
  window.campusImages=receive
  window.addEventListener('DOMContentLoaded',()=>{
   delete window.campusImages
   for(const task of waiting.values())task.reject(Error('图片未传送完整'))
   waiting.clear()
  },{once:true})
 }
 function numbered(){
  const hash=location.hash
  const id=Number(hash.slice(1))
  if(!hash)return 1
  if(hash==='#viewer')return row?.id||1
  if(Number.isInteger(id)&&id>0&&id<=rows.length)return id
  $('notice').hidden=false
  return 1
 }
 function jump(){
  $('notice').hidden=true
  const id=numbered()
  request(rows[id-1],view,0)
 }
 function show(mode,sub=0){request(rows[numbered()-1],mode,sub)}
 function firstDistance(id,direction){
  return (direction==='out'?21:[0,12,21,20,31,38,55,81,132][id])*10
 }
 function frameKey(direction,distance){
  const frames=trips[direction].frames
  let best=0
  for(let i=1;i<frames.length;i++)
   if(Math.abs(frames[i].d-distance/10)<Math.abs(frames[best].d-distance/10))best=i
  return direction+pad(best)
 }
 function modelKey(id,key){
  const source=sources[key],local={2:49,4:50,11:58,13:60,14:63,16:66,17:67,18:68,21:72,22:73}
  let near=local[id]
  if(id===18&&key!=='notice')near=69
  if(id===11&&key==='stairs')near=57
  if(id===16&&key==='fence')near=67
  return source.viewKey&&images['view-'+source.viewKey]?'view-'+source.viewKey:near?'p'+near:pad(id)+'-b'
 }
 function keysFor(item,mode,sub,direction,distance){
  const id=item.id
  if(mode==='foot')return {new:'p'+item.stops[sub]}
  if(mode==='ref'){
   const key=refs(item)[sub]
   return sideBySide?{new:'r-'+key,old:modelKey(id,key)}:{new:'r-'+key}
  }
  if(mode==='grade')return {new:frameKey(direction,distance)}
  const pair={}
  if(mode!=='b')pair.old=pad(id)+'-a'
  if(mode!=='a')pair.new=pad(id)+'-b'
  return pair
 }
 async function swap(keys,commit){
  const current=++revision
  clearTimeout(scheduled)
  $('no-image').hidden=true
  $('scene').setAttribute('aria-busy','true')
  scheduled=setTimeout(()=>$('pending').hidden=false,145)
  try{
   const pictures=await Promise.all(Object.entries(keys).map(async([id,key])=>{
    if($(id).dataset.image===key)return null
    await ready(key)
    if(current!==revision)return null
    const node=new Image()
    node.id=id;node.draggable=false;node.dataset.image=key;node.alt=''
    node.src=img(key)
    if(node.decode)await node.decode()
    else if(!node.complete)await new Promise((ok,fail)=>{node.onload=ok;node.onerror=fail})
    if(!node.naturalWidth)throw Error('图片读取失败')
    return node
   }))
   if(current!==revision)return
   for(const picture of pictures)if(picture)$(picture.id).replaceWith(picture)
   const retrying=document.activeElement===$('tryAgain')
   commit()
   if(retrying)$('topic').focus({preventScroll:true})
   if(!$('scene').matches('[data-mode=grade]')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const overlay=$('dimmer')
    overlay.getAnimations().forEach(a=>a.cancel())
    overlay.animate([{opacity:.13},{opacity:0}],{duration:120,easing:'cubic-bezier(.2,.75,.25,1)'})
   }
  }catch{
   if(current!==revision)return
   retry=()=>swap(keys,commit)
   $('no-image').hidden=false
  }finally{
   if(current===revision){
    clearTimeout(scheduled)
    $('pending').hidden=true
    $('scene').setAttribute('aria-busy','false')
   }
  }
 }
 function request(item,mode,sub,direction=item===row?trip:item.id===3?'out':'in'){
  if(mode==='grade'&&item.id>8||mode==='ref'&&!refs(item).length)mode='split'
  const keys=keysFor(item,mode,sub,direction,firstDistance(item.id,direction))
  swap(keys,()=>{
   if(item!==row)selectRow(item)
   trip=direction
   display(mode,sub)
  })
 }
 function selectRow(item){
   row=item
   const id=row.id
   const before=row.before||'3.0'
   const oldButton=document.querySelector('button[data-mode="a"]')
   oldButton.textContent=before
   oldButton.setAttribute('aria-label','仅看 '+before+' 模型')
   document.querySelector('.tag-a').textContent=before
   $('slider').setAttribute('aria-label','左边 '+before+' 模型所占比例')
   text('count',pad(id)+' / '+rows.length)
   text('topic',row.name)
   text('how',row.figure?'本次调整　图 '+row.figure:'本次调整')
   text('change',row.change)
   text('basis',row.basis)
   document.title=pad(id)+' '+row.name+' | 十堰一中校园对照'
   $('picker').value=id
   $('prev').disabled=id===1;$('next').disabled=id===rows.length
   list.forEach((a,j)=>{if(j===id-1)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
   $('land').href=toward('place',row.stops[0])
   $('tour').hidden=row.walk==null
   if(row.walk!=null)$('tour').href=toward('walk',row.walk)
   const links=$('refs')
   links.replaceChildren()
   const seen=new Set()
   for(const key of row.refs){
      const label=sources[key].when
      if(seen.has(label))continue
      seen.add(label)
      const entry=sources[key],li=tag('li',''),a=tag('a',entry.when)
      a.title=entry.title+'，联网查看原文'
      a.target='_blank';a.rel='noopener noreferrer';a.href=entry.url
      li.append(a);links.append(li)
   }
   const first=refs()[0]
   $('photo').hidden=!first
   if(first){
     $('thumb').src=img('r-'+first);$('thumb').alt=sources[first].title
     $('photo').setAttribute('aria-label','放大实景参考，'+sources[first].title)
   }
   document.querySelector('button[data-mode="ref"]').hidden=!first
   document.querySelector('button[data-mode="grade"]').hidden=id>8
   trip=id===3?'out':'in'
   $('slider').value=({1:20,2:20,4:22,9:22,10:14,11:20,13:24,14:20,16:19,17:20,18:17,19:21,21:30,22:29,23:23})[id]||37
   annotation=false
   const a=list[id-1],nav=$('index')
   if(a.offsetTop<nav.scrollTop+10)nav.scrollTop=Math.max(0,a.offsetTop-52)
   else if(a.offsetTop+a.offsetHeight>nav.scrollTop+nav.clientHeight-8)nav.scrollTop=a.offsetTop+a.offsetHeight-nav.clientHeight+24
   window.scrollTo(0,0)
 }
 function refs(item=row){return item.refs.filter(key=>images['r-'+key])}
 function source(id,key,description){
   if($(id).dataset.image!==key)throw Error('画面与地点不一致')
   $(id).alt=description
 }
 function split(){
   const pct=+$('slider').value
   $('scene').style.setProperty('--pct',pct+'%')
   $('slider').setAttribute('aria-valuetext','左侧 '+(row.before||'3.0')+' 占 '+pct+'%，右侧 3.2.1 占 '+(100-pct)+'%')
   document.querySelector('.tag-a').hidden=pct<13
   document.querySelector('.tag-b').hidden=pct>87
 }
 function display(v,sub=0){
   view=v;choice=sub
   const {id,name,stops:places}=row
   const refkeys=refs()
   $('scene').dataset.mode=v
   const pair=sideBySide&&v==='ref'
   const canMark=id===10&&['split','a','b'].includes(v)
   $('scene').classList.toggle('paired',pair)
   $('pair').hidden=v!=='ref'
   $('ink').hidden=!canMark
   $('detail').hidden=v!=='ref'&&!canMark
   $('marks').hidden=!(canMark&&annotation)
   pressed($('pair'),pair)
   pressed($('ink'),annotation)
   text('ink',annotation?'隐藏红黄圈':'显示红黄圈位置')
   text('pair',pair?'只看实景':'并排看模型')
   $('no-image').hidden=true
   $$('button[data-mode]').forEach(b=>pressed(b,b.dataset.mode===v))
   $('split').hidden=v!=='split'
   $('old').hidden=v!=='a'&&v!=='split'&&!pair;$('new').hidden=v==='a'
   $('profile').hidden=v!=='grade'
   $('land').href=toward('place',v==='foot'?places[sub]:places[0])
   const link=$('match')
   link.href=toward('match',id);link.textContent='同机位查看'
   const same=id<=8?'北门地形已变，前后按相同平面位置、视向和相对高度对齐。':'两版使用相同的模型机位。'
   const before=row.before||'3.0'
   const modes={split:'左为 '+before+'，右为 3.2.1。'+same,a:before+' 修改前。'+same,b:'3.2.1 修改后。'+same}
   if(v==='a'||v==='split')source('old',pad(id)+'-a',name+'，'+before+' 模型')
   if(v==='b'||v==='split')source('new',pad(id)+'-b',name+'，3.2.1 模型')
   if(v==='split')split()
   if(modes[v])text('caption',modes[v])
   if(v==='foot'){
     const p=places[sub]
     source('new','p'+p,stops[p]+'的第一人称画面')
     text('caption','3.2.1 步行视角，'+stops[p]+'。')
     link.href=toward('place',p);link.textContent='进入此处'
   }
   if(v==='ref'){
     const key=refkeys[sub],r=sources[key]
     source('new','r-'+key,r.title)
     if(pair)source('old',modelKey(id,key),name+'，3.2.1 模型')
     text('caption',(pair?'第一幅为实景，第二幅为 3.2.1 模型。'+(r.viewKey?'按相近视角取景。':'拍摄角度可能不同。'):'')+r.title+'。'+r.when+'。')
     link.href=r.url;link.textContent='查看原文'
   }
   if(v==='grade')drawGrade()
   const variants=$('variants'),items=v==='foot'?places.map(id=>stops[id]):v==='ref'?refkeys.map(r=>sources[r].title):[]
   variants.hidden=items.length<2
   if(variants.dataset.for!==id+v){
     variants.dataset.for=id+v
     variants.replaceChildren()
     items.forEach((label,i)=>{
       const b=tag('button',label)
       b.addEventListener('click',()=>show(v,i))
       variants.append(b)
     })
   }
   Array.from(variants.children).forEach((element,i)=>pressed(element,i===choice))
 }
 let low,high
 function plot(n,t){
   return [n*1000/(t.track.length-1),99-88*(t.track[n]-low)/(high-low)]
 }
 function drawGrade(){
   const path=trips[trip],inside=trip==='in'
   $$('[data-trip]').forEach(b=>pressed(b,b.dataset.trip===trip))
   low=Math.min(...path.track)
   high=Math.max(...path.track)
   let d=''
   for(let i=0;i<path.track.length;i++){
      const [x,y]=plot(i,path)
      d+=(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)
   }
   $('trace').setAttribute('d',d)
   $('area').setAttribute('d',d+'L1000 110 H0 Z')
   text('left',inside?'校门外':'立石旁')
   text('right',(inside?'高三楼旁':'校外道路')+'　'+(path.track.length-1)/10+' 米')
   $('scrub').max=path.track.length-1
   $('scrub').value=firstDistance(row.id,trip)
   $('match').textContent=inside?'自动进校':'自动出校'
   $('match').href=toward('walk',path.route)
   scrub(false)
 }
 function scrub(input){
   const p=trips[trip],n=+$('scrub').value,d=n/10
   const snapshot=frameKey(trip,n),k=Number(snapshot.slice(trip.length))
   const [x,y]=plot(n,p),h=p.track[n],delta=7
   const a=Math.max(0,n-delta),b=Math.min(p.track.length-1,n+delta)
   const grade=(p.track[b]-p.track[a])*1000/(b-a)
   const note=Math.abs(grade)<.05?'平路':(grade>0?'上坡 ':'下坡 ')+Math.abs(grade).toFixed(1)+'%'
   const info='路程 '+d.toFixed(1)+' 米，高差 '+h.toFixed(2)+' 米，'+note
   $('height').textContent=info
   $('scrub').setAttribute('aria-valuetext',info)
   $('hair').setAttribute('d','M'+x+' 0V110')
   $('marker').style.left=x/10+'%'
   $('marker').style.top=y/1.1+'%'
   const commit=()=>{
    source('new',snapshot,'3.2.1 '+(trip==='in'?'进校':'出校')+'，路线 '+p.frames[k].d+' 米处的实机画面')
    text('caption','模型沿途近景，每隔数米取一帧。当前画面在 '+p.frames[k].d+' 米处。')
   }
   if(input)swap({new:snapshot},commit)
   else commit()
 }
 function init(){
   ;({rows,sources,stops,trips,images}=JSON.parse($('data').textContent))
   $('data').remove()
   for(const id of ['old','new','thumb']){
      const picture=new Image()
      picture.id=id;picture.alt='';picture.draggable=false
      $(id==='thumb'?'photo':'scene').prepend(picture)
   }
   stream();navigation()
   $('tryAgain').onclick=()=>retry?.()
   $('picker').addEventListener('change',e=>go(+e.target.value))
   $('prev').addEventListener('click',()=>go(numbered()-1))
   $('next').addEventListener('click',()=>go(numbered()+1))
   $('photo').addEventListener('click',()=>{show('ref');$('scene').scrollIntoView({block:'nearest'})})
   $$('button[data-mode]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.mode)))
   $$('[data-trip]').forEach(b=>b.addEventListener('click',()=>request(row,'grade',0,b.dataset.trip)))
   $('ink').addEventListener('click',()=>{annotation=!annotation;show(view,choice)})
   $('pair').addEventListener('click',()=>{sideBySide=!sideBySide;show(view,choice)})
   $('slider').addEventListener('input',split)
   $('scrub').addEventListener('input',scrub)
   document.querySelector('.skip').onclick=e=>{e.preventDefault();$('viewer').focus()}
   window.addEventListener('hashchange',jump)
   window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.target.matches('input,select'))return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();go(numbered()+(e.key==='ArrowRight'?1:-1))
    }
   })
   $('app').hidden=false
   jump()
   hint.hidden=true
 }
 try{init()}catch(e){
    console.error(e)
    $('app').hidden=true
    hint.replaceChildren('无法载入对照图。')
    const a=tag('a','打开 {{VERSION}} 漫游')
    a.href=toward('place',28);hint.append(a)
 }
})()


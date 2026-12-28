from harness import *
with sync_playwright() as runner:
 b,p=start(runner,1184,666)
 p.evaluate('campus.freeze()')
 data=p.evaluate("""()=>{
 const {site,scene}=campus,{walkable,obstacle,levelAt}=site
 const rows=[]
 for(let j=95;j<118;j++){
   const z=j*.5
   let row=String(z).padStart(6,' ')+':'
   for(let i=24;i<76;i++){
    const x=i*.5,w=obstacle(x,z)
    row+=w?(w.type==='wall'?'#':'X'):walkable(x,z)?levelAt(x,z)>.08?'o':'.':'_'
   }
   rows.push(row)
 }
 return rows
}""")
 print('x=12 to 37.5\n'+'\n'.join(data),flush=True)
 b.close()
